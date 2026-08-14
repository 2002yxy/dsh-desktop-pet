import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { platform } from 'node:process'
import { dirname, join, resolve } from 'node:path'
import { tmpdir } from 'node:os'
import { fileURLToPath } from 'node:url'
import { spawnSync } from 'node:child_process'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const canonicalLogo = readFileSync(resolve(root, '../ui-primitives/src/FishLogo.tsx'), 'utf8')
const pathData = canonicalLogo.match(/<path d="([^"]+)" fill="currentColor"\/>/u)?.[1]
if (pathData === undefined) throw new Error('canonical DeepSeek whale path was not found')
const artwork = resolve(root, 'native/assets/deepseek-whale.svg')
mkdirSync(dirname(artwork), { recursive: true })
writeFileSync(artwork, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 23.16 17.04"><path d="${pathData}" fill="#000"/></svg>\n`)

if (platform !== 'darwin') process.exit(0)

const source = resolve(root, 'native/macos/DeepSeekPet.swift')
const app = resolve(root, 'native/macos-universal/DeepSeekPet.app')
const target = resolve(app, 'Contents/MacOS/deepseek-pet')
const plist = resolve(app, 'Contents/Info.plist')
mkdirSync(dirname(target), { recursive: true })
writeFileSync(plist, `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
<key>CFBundleDevelopmentRegion</key><string>zh_CN</string>
<key>CFBundleDisplayName</key><string>DeepSeek Pet</string>
<key>CFBundleExecutable</key><string>deepseek-pet</string>
<key>CFBundleIdentifier</key><string>ai.deepseek.harness.desktop-pet</string>
<key>CFBundleInfoDictionaryVersion</key><string>6.0</string>
<key>CFBundleName</key><string>DeepSeek Pet</string>
<key>CFBundlePackageType</key><string>APPL</string>
<key>CFBundleShortVersionString</key><string>0.1.0</string>
<key>LSMinimumSystemVersion</key><string>13.0</string>
<key>LSUIElement</key><true/>
<key>NSHighResolutionCapable</key><true/>
</dict></plist>
`)
const buildRoot = mkdtempSync(join(tmpdir(), 'deepseek-pet-'))
try {
  const binaries = []
  for (const architecture of ['arm64', 'x86_64']) {
    const binary = join(buildRoot, architecture)
    const result = spawnSync('xcrun', [
      '--sdk', 'macosx', 'swiftc', '-swift-version', '5', '-O',
      '-target', `${architecture}-apple-macos13.0`, source, '-o', binary,
    ], { stdio: 'inherit' })
    if (result.error !== undefined) throw result.error
    if (result.status !== 0) process.exit(result.status ?? 1)
    binaries.push(binary)
  }
  const lipo = spawnSync('xcrun', ['lipo', '-create', ...binaries, '-output', target], { stdio: 'inherit' })
  if (lipo.error !== undefined) throw lipo.error
  if (lipo.status !== 0) process.exit(lipo.status ?? 1)
} finally {
  rmSync(buildRoot, { recursive: true, force: true })
}
process.stdout.write('built universal macOS desktop-pet companion (arm64 + x86_64)\n')
