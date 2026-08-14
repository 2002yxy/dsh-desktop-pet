import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { spawnSync } from 'node:child_process'

const root = resolve(import.meta.dirname, '..')
const app = resolve(root, 'native/macos-universal/DeepSeekPet.app')
const executable = resolve(app, 'Contents/MacOS/deepseek-pet')
const identity = process.env.APPLE_SIGNING_IDENTITY
const keychainProfile = process.env.APPLE_NOTARY_PROFILE ?? 'dsh-nailong-notary'

if (process.platform !== 'darwin') throw new Error('signing and notarization must run on macOS')
if (identity === undefined || identity.trim() === '') {
  throw new Error('APPLE_SIGNING_IDENTITY must name an installed Developer ID Application identity')
}

function run(command, args, options = {}) {
  const result = spawnSync(command, args, { stdio: 'inherit', ...options })
  if (result.error !== undefined) throw result.error
  if (result.status !== 0) throw new Error(`${command} exited with status ${String(result.status)}`)
}

const identities = spawnSync('security', ['find-identity', '-v', '-p', 'codesigning'], { encoding: 'utf8' })
if (identities.error !== undefined) throw identities.error
if (identities.status !== 0 || !identities.stdout.includes(identity)) {
  throw new Error(`Developer ID Application identity is not available in the current keychain: ${identity}`)
}

run('codesign', ['--force', '--sign', identity, '--options', 'runtime', '--timestamp', executable])
run('codesign', ['--force', '--sign', identity, '--options', 'runtime', '--timestamp', app])
run('codesign', ['--verify', '--deep', '--strict', '--verbose=2', app])

const work = mkdtempSync(join(tmpdir(), 'nailong-notary-'))
const archive = join(work, 'NailongDesktopPet.zip')
try {
  run('ditto', ['-c', '-k', '--keepParent', app, archive])
  const submission = spawnSync('xcrun', [
    'notarytool', 'submit', archive,
    '--keychain-profile', keychainProfile,
    '--wait',
    '--output-format', 'json',
  ], { encoding: 'utf8' })
  if (submission.stdout !== '') process.stdout.write(submission.stdout)
  if (submission.stderr !== '') process.stderr.write(submission.stderr)
  if (submission.error !== undefined) throw submission.error
  let response
  try {
    response = JSON.parse(submission.stdout)
  } catch {
    throw new Error('notarytool returned an unreadable response')
  }
  if (submission.status !== 0 || response.status !== 'Accepted') {
    if (typeof response.id === 'string') {
      run('xcrun', ['notarytool', 'log', response.id, '--keychain-profile', keychainProfile])
    }
    throw new Error(`Apple notarization was not accepted: ${String(response.status ?? 'unknown')}`)
  }
  run('xcrun', ['stapler', 'staple', app])
  run('xcrun', ['stapler', 'validate', app])
  run('spctl', ['--assess', '--type', 'execute', '--verbose=4', app])
} finally {
  rmSync(work, { recursive: true, force: true })
}

process.stdout.write('signed, notarized, stapled, and Gatekeeper-verified Nailong Desktop Pet\n')
