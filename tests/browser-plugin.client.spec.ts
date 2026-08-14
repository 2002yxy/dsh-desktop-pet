import { Context } from '@deepseek-ai/cordis'
import { describe, expect, it, vi } from 'vitest'
import { SlotRegistry } from '@deepseek-ai/dsh-client-runtime/client'
import { stubSettingsScope } from '@deepseek-ai/dsh-client-test-runtime'
import { apply as applyLocale, inject as localeInject } from '@deepseek-ai/dsh-client-locale/client'
import { apply, inject } from '../src/client/index.ts'
import { en, NS, zh } from '../src/client/locales.ts'
import type { PetSettingsInjected } from '../src/client/PetSettingsTab.tsx'

const { stagePetSource, readPetDraft } = vi.hoisted(() => ({
  stagePetSource: vi.fn<(...args: unknown[]) => Promise<void>>(),
  readPetDraft: vi.fn(),
}))

vi.mock('../src/client/pet-workflow.ts', () => ({ stagePetSource, readPetDraft }))

async function bench(): Promise<{
  ctx: Context
  fiber: ReturnType<Context['plugin']>
  sessions: {
    create: ReturnType<typeof vi.fn>
    open: ReturnType<typeof vi.fn>
  }
  setDraft: ReturnType<typeof vi.fn>
  conversation: { input: { for: ReturnType<typeof vi.fn> } }
}> {
  stagePetSource.mockResolvedValue(undefined)
  const ctx = new Context()
  await ctx.plugin(SlotRegistry).await()
  ctx.slots.register({
    name: 'root',
    children: {
      'shell.overlay': { kind: 'list', scope: 'root' },
      'settings.plugins.tab': { kind: 'list', scope: 'root' },
    },
  } as never, () => null)
  const setDraft = vi.fn()
  const conversation = { input: { for: vi.fn().mockReturnValue({ setDraft }) } }
  const sessions = {
    list: { getSnapshot: () => ({
      current: 'session-current',
      byId: { 'session-current': { cwd: '/workspace/deepseek-harness' } },
    }) },
    create: vi.fn().mockResolvedValue('session-pet-maker'),
    scope: vi.fn().mockReturnValue({ get: (name: string) => name === 'conversation' ? conversation : undefined }),
    open: vi.fn(),
  }
  ctx.provide('sessions', sessions as never)
  ctx.provide('workspaces', {
    list: { getSnapshot: () => ({
      items: [{
        workspaceId: 'workspace-current',
        path: '/workspace/deepseek-harness',
        sessionIds: ['session-current'],
      }],
      recentWorkspaceId: 'workspace-current',
    }) },
  } as never)
  ctx.provide('conversation', {} as never)
  ctx.provide('connection', { api: { settings: {} }, isLoopback: false } as never)
  ctx.provide('remote', { $on: () => () => {} } as never)
  ctx.provide('settingsScope', { bind: () => stubSettingsScope().scope } as never)
  await ctx.plugin({ inject: localeInject, apply: applyLocale }).await()
  const fiber = ctx.plugin({ inject: [...inject], apply })
  await fiber.await()
  return { ctx, fiber, sessions, setDraft, conversation }
}

describe('ui-pet browser half', () => {
  it('declares its service dependencies', () => {
    expect(inject).toEqual(['conversation', 'sessions', 'workspaces', 'slots', 'locale'])
  })

  it('shares one store across overlay and settings, then tears both down', async () => {
    const { ctx, fiber } = await bench()
    const overlay = ctx.slots.entries('shell.overlay').find(entry => entry.options.id === 'desktop-pet')
    const settings = ctx.slots.entries('settings.plugins.tab').find(entry => entry.options.id === 'desktop-pet')
    expect(overlay).toBeDefined()
    expect(settings).toBeDefined()
    expect(overlay?.store).toBe(settings?.store)
    expect(settings?.options.label).toEqual(expect.any(Function))

    await fiber.dispose()
    expect(ctx.slots.entries('shell.overlay')).toHaveLength(0)
    expect(ctx.slots.entries('settings.plugins.tab')).toHaveLength(0)
  })

  it('registers matching Chinese and English dictionaries', async () => {
    const { ctx, fiber } = await bench()
    const translate = ctx.locale.bind(NS)
    expect(translate('tab')).toBe(zh.tab)
    ctx.locale.setLocale('en')
    expect(translate('tab')).toBe(en.tab)
    expect(Object.keys(en).sort()).toEqual(Object.keys(zh).sort())
    await fiber.dispose()
  })

  it('inherits the current workspace and stages an unsent Skill task', async () => {
    const { ctx, fiber, sessions, conversation, setDraft } = await bench()
    const settings = ctx.slots.entries('settings.plugins.tab')
      .find(entry => entry.options.id === 'desktop-pet')
    const injected = (settings?.inject as unknown as () => PetSettingsInjected)()
    const image = { name: 'my-whale.jpg', dataUrl: 'data:image/jpeg;base64,cGV0' }

    const result = await injected.startCreator(image)

    expect(sessions.create).toHaveBeenCalledWith({ workspaceId: 'workspace-current' })
    expect(stagePetSource).toHaveBeenCalledWith(result.id, 'session-pet-maker', image)
    expect(conversation.input.for).toHaveBeenCalledOnce()
    expect(setDraft).toHaveBeenCalledWith(expect.stringContaining('/create-desktop-pet'))
    expect(sessions.open).toHaveBeenCalledWith('session-pet-maker')
    await fiber.dispose()
  })
})
