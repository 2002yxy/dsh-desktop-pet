import { afterEach, describe, expect, it, vi } from 'vitest'
import { Context } from '@deepseek-ai/cordis'
import WebServer from '@deepseek-ai/dsh-host-webserver'
import InvariantRegistry from '@deepseek-ai/dsh-invariants'
import { inject } from '../src/index.ts'
import { NativePetHost, registerNativePetRoute } from '../src/native-host.ts'
import * as PetInvariant from '../src/invariant.ts'

let context: Context | undefined

afterEach(async () => {
  await context?.fiber.dispose()
  context = undefined
})

describe('ui-pet native Host half', () => {
  it('declares the native, skill, and install-tool dependencies', () => {
    expect(inject).toEqual(['agents', 'credentials', 'webServer', 'skills', 'tools'])
  })

  it('reserves invariant ownership', async () => {
    const ctx = new Context()
    await ctx.plugin(InvariantRegistry, { enabled: true })
    const fiber = ctx.plugin(PetInvariant)
    await fiber.await()
    expect(PetInvariant.name).toBe('client-ui-pet-invariant')
    await fiber.dispose()
  })

  it('exposes capability and accepts only bounded same-origin commands', async () => {
    context = new Context()
    await context.plugin(WebServer, { host: '127.0.0.1', port: 0 }).await()
    const send = vi.fn(() => true)
    const start = vi.fn()
    const host = { available: true, send, start } as unknown as NativePetHost
    const dispose = registerNativePetRoute(context, host)
    const origin = `http://127.0.0.1:${String(context.webServer.port)}`

    const capability = await fetch(`${origin}/api/desktop-pet-native`)
    await expect(capability.json()).resolves.toEqual({ available: true, scope: 'desktop' })
    expect(start).toHaveBeenCalled()

    const accepted = await fetch(`${origin}/api/desktop-pet-native`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        origin,
        'sec-fetch-site': 'same-origin',
      },
      body: JSON.stringify({ type: 'reset-position' }),
    })
    expect(accepted.status).toBe(200)
    expect(send).toHaveBeenCalledWith({ type: 'reset-position' })

    const state = {
      type: 'state', enabled: true, size: 80, motion: 'system', activity: 'idle', activityCount: 0,
    }
    const acceptedState = await fetch(`${origin}/api/desktop-pet-native`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', origin, 'sec-fetch-site': 'same-origin' },
      body: JSON.stringify(state),
    })
    expect(acceptedState.status).toBe(200)
    expect(send).toHaveBeenCalledWith(state)

    const assetCommand = { type: 'asset', presetId: 'deepseek-whale', customSpritesheetDataUrl: 'data:image/webp;base64,UklGRg==' }
    const acceptedAsset = await fetch(`${origin}/api/desktop-pet-native`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', origin, 'sec-fetch-site': 'same-origin' },
      body: JSON.stringify(assetCommand),
    })
    expect(acceptedAsset.status).toBe(200)
    expect(send).toHaveBeenCalledWith(assetCommand)

    const asset = await fetch(`${origin}/api/desktop-pet-assets/whale-thinking-atlas.png`)
    expect(asset.status).toBe(200)
    expect(asset.headers.get('content-type')).toBe('image/png')
    const assetBytes = new Uint8Array(await asset.arrayBuffer())
    expect([...assetBytes.slice(0, 4)]).toEqual([0x89, 0x50, 0x4e, 0x47])

    const missingAsset = await fetch(`${origin}/api/desktop-pet-assets/not-a-preset.png`)
    expect(missingAsset.status).toBe(404)

    const rejected = await fetch(`${origin}/api/desktop-pet-native`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        origin: 'https://attacker.invalid',
        'sec-fetch-site': 'cross-site',
      },
      body: JSON.stringify({ type: 'reset-position' }),
    })
    expect(rejected.status).toBe(403)
    expect(send).toHaveBeenCalledTimes(3)
    dispose()
  })
})
