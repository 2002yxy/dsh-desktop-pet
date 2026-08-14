import { readFile } from 'node:fs/promises'
import { describe, expect, it } from 'vitest'
import { Context } from '@deepseek-ai/cordis'
import SkillRegistry from '@deepseek-ai/dsh-skill'
import Tools from '@deepseek-ai/dsh-tools'
import SystemPrompt from '@deepseek-ai/dsh-system-prompt'
import WebServer from '@deepseek-ai/dsh-host-webserver'
import { registerPetWorkflow } from '../src/pet-workflow.ts'

describe('desktop-pet creation workflow', () => {
  it('ships the skill and turns one staged image into an installed PNG', async () => {
    const ctx = new Context()
    await ctx.plugin(WebServer, { host: '127.0.0.1', port: 0 }).await()
    await ctx.plugin(SkillRegistry).await()
    await ctx.plugin(SystemPrompt).await()
    await ctx.plugin(Tools).await()
    const dispose = registerPetWorkflow(ctx, () => ctx)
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

    const installTool = ctx.tools.get('install_desktop_pet')
    if (installTool === undefined) throw new Error('install_desktop_pet was not registered in the staged task scope')
    const value = await installTool.execute({
      draftId: id,
      name: '鲸龙',
      description: '思考时陪在你身边',
      removeBackground: false,
      backgroundTolerance: 32,
      defaultSize: 88,
      motion: 'system',
    }, { signal: new AbortController().signal } as never)
    expect(value).toMatchObject({ id, name: '鲸龙', status: 'ready', size: 88, motion: 'system' })

    const completed = await fetch(`${origin}/api/desktop-pet-drafts?id=${id}`)
    const completedBody = await completed.json() as {
      status: string
      result: { id: string; name: string; dataUrl: string }
    }
    expect(completedBody).toMatchObject({ status: 'ready', result: { id, name: '鲸龙' } })
    expect(completedBody.result.dataUrl).toMatch(/^data:image\/png;base64,/u)
    await Promise.resolve()
    expect(ctx.tools.get('inspect_desktop_pet_draft')).toBeUndefined()
    expect(ctx.tools.get('install_desktop_pet')).toBeUndefined()
    dispose()
    await ctx.fiber.dispose()
  })
})
