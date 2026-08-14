import { accessSync, constants, existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const root = resolve(import.meta.dirname, '..')
const required = [
  'cordis.patch.yml',
  'lib/index.js',
  'lib/client.js',
  'native/macos-universal/DeepSeekPet.app/Contents/Info.plist',
  'native/macos-universal/DeepSeekPet.app/Contents/MacOS/deepseek-pet',
  'skills/create-desktop-pet/SKILL.md',
  'skills/create-desktop-pet/agents/openai.yaml',
]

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

process.stdout.write('release payload verified\n')
