import { readFile } from 'node:fs/promises'
import { describe, expect, it } from 'vitest'
import { Context } from '@deepseek-ai/cordis'
import sharp from 'sharp'
import SkillRegistry from '@deepseek-ai/dsh-skill'
import Tools from '@deepseek-ai/dsh-tools'
import SystemPrompt from '@deepseek-ai/dsh-system-prompt'
import WebServer from '@deepseek-ai/dsh-host-webserver'
import { composeLocalPetAtlas, createPetAtlasGenerator, registerPetWorkflow, validateHatchAtlas } from '../src/pet-workflow.ts'

describe('desktop-pet creation workflow', () => {
  it('ships the skill and turns one staged image into an installed Hatch atlas', async () => {
    const ctx = new Context()
    await ctx.plugin(WebServer, { host: '127.0.0.1', port: 0 }).await()
    await ctx.plugin(SkillRegistry).await()
    await ctx.plugin(SystemPrompt).await()
    await ctx.plugin(Tools).await()
    const atlas = await readFile(new URL('../native/assets/presets/deepseek-whale-atlas.png', import.meta.url))
    const dispose = registerPetWorkflow(ctx, () => ctx, {
      generate: async () => ({ atlas, renderMode: 'generated-3d' }),
    })
    const origin = `http://127.0.0.1:${String(ctx.webServer.port)}`
    const bytes = await readFile(new URL('../native/assets/presets/whale-thinking.png', import.meta.url))
    const id = '019fff2e-83b1-7270-964f-6a3bb5f63f94'

    const staged = await fetch(`${origin}/api/desktop-pet-drafts`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', origin, 'sec-fetch-site': 'same-origin' },
      body: JSON.stringify({ id, sessionId: '019fff2e-83b1-7270-964f-6a3bb5f63f95', name: 'whale.png', dataUrl: `data:image/png;base64,${bytes.toString('base64')}` }),
    })
    expect(staged.status).toBe(201)
    await expect(ctx.skills.get('create-desktop-pet')).resolves.toMatchObject({
      name: 'create-desktop-pet',
      invocation: { modelInvocable: false, userInvocable: true },
    })

    const inspectTool = ctx.tools.get('inspect_desktop_pet_draft')
    if (inspectTool === undefined) throw new Error('inspect_desktop_pet_draft was not registered in the staged task scope')
    const inspection = await inspectTool.execute({ draftId: id }, { signal: new AbortController().signal } as never)
    expect(inspection).toMatchObject({
      id,
      sourceName: 'whale.png',
      format: 'png',
      width: 512,
      height: 512,
      hasTransparency: true,
      suggestedRemoveBackground: false,
    })

    const hatchTool = ctx.tools.get('hatch_desktop_pet_draft')
    if (hatchTool === undefined) throw new Error('hatch_desktop_pet_draft was not registered in the staged task scope')
    await expect(hatchTool.execute({ draftId: id }, { signal: new AbortController().signal } as never))
      .resolves.toMatchObject({ id, status: 'rendered', states: 9, frames: 57, renderMode: 'generated-3d' })

    const installTool = ctx.tools.get('install_desktop_pet')
    if (installTool === undefined) throw new Error('install_desktop_pet was not registered in the staged task scope')
    const value = await installTool.execute({
      draftId: id,
      name: '鲸龙',
      description: '思考时陪在你身边',
      defaultSize: 88,
      motion: 'system',
    }, { signal: new AbortController().signal } as never)
    expect(value).toMatchObject({ id, name: '鲸龙', status: 'ready', size: 88, motion: 'system', renderMode: 'generated-3d' })

    const completed = await fetch(`${origin}/api/desktop-pet-drafts?id=${id}`)
    const completedBody = await completed.json() as {
      status: string
      result: { id: string; name: string; spritesheetDataUrl: string }
    }
    expect(completedBody).toMatchObject({ status: 'ready', result: { id, name: '鲸龙' } })
    expect(completedBody.result.spritesheetDataUrl).toMatch(/^data:image\/png;base64,/u)
    await Promise.resolve()
    expect(ctx.tools.get('inspect_desktop_pet_draft')).toBeUndefined()
    expect(ctx.tools.get('hatch_desktop_pet_draft')).toBeUndefined()
    expect(ctx.tools.get('install_desktop_pet')).toBeUndefined()
    dispose()
    await ctx.fiber.dispose()
  })

  it('compiles a validated local 2.5D atlas when no image-generation credential is configured', async () => {
    const bytes = await readFile(new URL('../native/assets/presets/whale-thinking.png', import.meta.url))
    const ctx = {
      credentials: { resolve: async () => undefined },
    } as unknown as Context
    const generated = await createPetAtlasGenerator(ctx).generate(bytes, 'whale.png')

    expect(generated.renderMode).toBe('local-2.5d')
    await expect(validateHatchAtlas(generated.atlas)).resolves.toBeUndefined()

    const first = await sharp(generated.atlas).extract({ left: 0, top: 0, width: 192, height: 208 }).raw().toBuffer()
    const second = await sharp(generated.atlas).extract({ left: 192, top: 0, width: 192, height: 208 }).raw().toBuffer()
    expect(first.equals(second)).toBe(false)
  }, 15_000)

  it('isolates the central subject from textured background and unrelated objects', async () => {
    const width = 320
    const height = 320
    const source = Buffer.alloc(width * height * 4)
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const offset = (y * width + x) * 4
        const texture = (x * 7 + y * 11) % 13
        source[offset] = 202 + Math.round(x / width * 18) + texture
        source[offset + 1] = 191 + Math.round(y / height * 15) + texture
        source[offset + 2] = 167 + texture
        source[offset + 3] = 255
        const body = ((x - 160) / 72) ** 2 + ((y - 225) / 118) ** 2 <= 1
        const head = ((x - 160) / 58) ** 2 + ((y - 105) / 56) ** 2 <= 1
        if (body || head) {
          source[offset] = 242
          source[offset + 1] = 174 + Math.round(y / height * 24)
          source[offset + 2] = 28
        }
        if (head && y < 83 + Math.abs(x - 160) * 0.18) {
          source[offset] = 43
          source[offset + 1] = 31
          source[offset + 2] = 24
        }
        if (x >= 24 && x < 54 && y >= 28 && y < 58) {
          source[offset] = 32
          source[offset + 1] = 98
          source[offset + 2] = 232
        }
      }
    }
    const input = await sharp(source, { raw: { width, height, channels: 4 } }).png().toBuffer()
    const atlas = await composeLocalPetAtlas(input)
    await expect(validateHatchAtlas(atlas)).resolves.toBeUndefined()
    const { data } = await sharp(atlas)
      .extract({ left: 0, top: 0, width: 192, height: 208 })
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true })
    let yellow = 0
    let blue = 0
    let beige = 0
    for (let offset = 0; offset < data.length; offset += 4) {
      if ((data[offset + 3] ?? 0) < 64) continue
      const r = data[offset] ?? 0
      const g = data[offset + 1] ?? 0
      const b = data[offset + 2] ?? 0
      if (r > 210 && g > 125 && g < 225 && b < 80) yellow++
      if (b > 160 && b > r * 1.8) blue++
      if (r > 170 && g > 160 && b > 130 && Math.max(r, g, b) - Math.min(r, g, b) < 75) beige++
    }
    expect(yellow).toBeGreaterThan(1_000)
    expect(blue).toBeLessThan(20)
    expect(beige).toBeLessThan(80)
  }, 15_000)
})
