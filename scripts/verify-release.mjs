import { accessSync, constants, existsSync, readFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { platform } from 'node:process'
import { resolve } from 'node:path'
import sharp from 'sharp'

const root = resolve(import.meta.dirname, '..')
const manifest = JSON.parse(readFileSync(resolve(root, 'package.json'), 'utf8'))
const stable = typeof manifest.version === 'string' && !manifest.version.includes('-')
const app = resolve(root, 'native/macos-universal/DeepSeekPet.app')
const required = [
  'cordis.patch.yml',
  'lib/index.js',
  'lib/client.js',
  'native/macos-universal/DeepSeekPet.app/Contents/Info.plist',
  'native/macos-universal/DeepSeekPet.app/Contents/MacOS/deepseek-pet',
  'skills/create-desktop-pet/SKILL.md',
  'skills/create-desktop-pet/agents/openai.yaml',
  'scripts/build-preset-sprites.mjs',
  'scripts/sign-and-notarize.mjs',
  'SIGNING.md',
]

const atlasIds = [
  'deepseek-whale',
  'yellow-heart',
  'whale-yellow-hug',
  'whale-thinking',
  'whale-white-hug',
]

for (const id of atlasIds) required.push(`native/assets/presets/${id}-atlas.png`)

for (const path of required) {
  if (!existsSync(resolve(root, path))) throw new Error(`release file missing: ${path}`)
}
accessSync(
  resolve(root, 'native/macos-universal/DeepSeekPet.app/Contents/MacOS/deepseek-pet'),
  constants.X_OK,
)

const client = readFileSync(resolve(root, 'lib/client.js'), 'utf8')
if (!client.includes('id: "dsh-desktop-pet"')) {
  throw new Error('browser bundle is not stamped with the community package id')
}
if (client.includes('@deepseek-ai/dsh-client-ui-pet')) {
  throw new Error('browser bundle still contains the internal monorepo package id')
}
if (client.includes('/Users/') || client.includes('bytedance')) {
  throw new Error('browser bundle contains a local development path')
}

const patch = readFileSync(resolve(root, 'cordis.patch.yml'), 'utf8')
if (!patch.includes('name: dsh-desktop-pet')) throw new Error('bundle patch points at the wrong package')

for (const id of atlasIds) {
  const file = resolve(root, `native/assets/presets/${id}-atlas.png`)
  const image = sharp(file)
  const metadata = await image.metadata()
  if (metadata.format !== 'png' || metadata.width !== 1536 || metadata.height !== 1872 || !metadata.hasAlpha) {
    throw new Error(`invalid Hatch v1 atlas geometry: ${id}`)
  }
  const { data } = await image.ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  for (let offset = 0; offset < data.length; offset += 4) {
    if ((data[offset + 3] ?? 0) !== 0) continue
    if ((data[offset] ?? 0) !== 0 || (data[offset + 1] ?? 0) !== 0 || (data[offset + 2] ?? 0) !== 0) {
      throw new Error(`transparent RGB residue in Hatch v1 atlas: ${id}`)
    }
  }
}

function verifyCommand(command, args) {
  const result = spawnSync(command, args, { encoding: 'utf8' })
  if (result.status === 0) return `${result.stdout}${result.stderr}`
  throw new Error(`${command} ${args.join(' ')} failed:\n${result.stdout}${result.stderr}`)
}

if (stable) {
  if (platform !== 'darwin') throw new Error('stable release signing must be verified on macOS')
  verifyCommand('codesign', ['--verify', '--deep', '--strict', '--verbose=2', app])
  const signature = verifyCommand('codesign', ['--display', '--verbose=4', app])
  if (!signature.includes('Authority=Developer ID Application:')) {
    throw new Error('stable release is not signed with Developer ID Application')
  }
  if (!/flags=.*runtime/u.test(signature)) throw new Error('stable release does not enable Hardened Runtime')
  if (!signature.includes('Timestamp=')) throw new Error('stable release has no secure signing timestamp')
  verifyCommand('xcrun', ['stapler', 'validate', app])
  verifyCommand('spctl', ['--assess', '--type', 'execute', '--verbose=4', app])
}

process.stdout.write('release payload verified\n')
