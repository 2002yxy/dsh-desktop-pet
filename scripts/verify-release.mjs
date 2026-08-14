import { accessSync, constants, existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import sharp from 'sharp'

const root = resolve(import.meta.dirname, '..')
const required = [
  'cordis.patch.yml',
  'lib/index.js',
  'lib/client.js',
  'native/macos-universal/DeepSeekPet.app/Contents/Info.plist',
  'native/macos-universal/DeepSeekPet.app/Contents/MacOS/deepseek-pet',
  'skills/create-desktop-pet/SKILL.md',
  'skills/create-desktop-pet/agents/openai.yaml',
  'scripts/build-preset-sprites.mjs',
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

process.stdout.write('release payload verified\n')
