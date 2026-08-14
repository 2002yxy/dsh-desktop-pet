/** Browser desktop-pet plugin: shell overlay plus a Plugins settings tab. */
import type {} from '@deepseek-ai/dsh-client-locale/client'
import type { ClientContext } from '@deepseek-ai/dsh-client-runtime/client'
import type {} from '@deepseek-ai/dsh-client-ui-layout/client'
import type {} from '@deepseek-ai/dsh-client-ui-settings/client'
import type {} from '@deepseek-ai/dsh-client-ui-settings-plugins/client'
import type {} from '@deepseek-ai/dsh-client-ui-conversation/client'
import { en, NS, zh, type PetLocaleKey } from './locales.ts'
import { PetOverlay, type PetOverlayInjected } from './PetOverlay.tsx'
import { PetSettingsTab, type PetSettingsInjected } from './PetSettingsTab.tsx'
import { stagePetSource } from './pet-workflow.ts'
import { createPetStore } from './store.ts'

declare module '@deepseek-ai/dsh-client-ui-slots' {
  interface LocaleNamespaceMap {
    /** Desktop-pet settings, state, and accessibility copy. */
    pet: PetLocaleKey
  }
}

/** Services required by the two slot contributions. */
export const inject = ['conversation', 'sessions', 'workspaces', 'slots', 'locale']

/** Register the desktop pet and its feature-owned settings page. */
export function apply(ctx: ClientContext): void {
  const store = createPetStore()
  const t = ctx.locale.bind(NS)
  ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'ui-pet: dictionaries')

  ctx.slots.inject('shell.overlay', () => ctx.slots.register({
    name: 'shell.overlay',
    id: 'desktop-pet',
    order: 30,
    locale: NS,
    store,
    inject: (): PetOverlayInjected => ({
      openSession: (id) => { ctx.sessions.open(id) },
    }),
  }, PetOverlay))

  ctx.slots.inject('settings.plugins.tab', () => ctx.slots.register({
    name: 'settings.plugins.tab',
    id: 'desktop-pet',
    order: 20,
    label: () => t('tab'),
    locale: NS,
    store,
    inject: (): PetSettingsInjected => ({
      startCreator: async (image) => {
        const id = crypto.randomUUID()
        const sessions = ctx.sessions.list.getSnapshot()
        const workspaces = ctx.workspaces.list.getSnapshot()
        const current = sessions.current
        const currentWorkspace = current === undefined
          ? undefined
          : workspaces.items.find(workspace => workspace.sessionIds.includes(current))
        const workspaceId = currentWorkspace?.workspaceId ?? workspaces.recentWorkspaceId
        const cwd = current === undefined ? undefined : sessions.byId[current]?.cwd
        // SessionRuntime has supported host-backed creation since before the
        // public ISessions type exposed it. Keep the community bundle usable
        // across both type generations while retaining the runtime check.
        const sessionCreator = ctx.sessions as typeof ctx.sessions & {
          create: (options: { workspaceId?: string; cwd?: string }) => Promise<string>
        }
        if (typeof sessionCreator.create !== 'function') {
          throw new Error('ui-pet: this DeepSeek Harness build cannot create a desktop-pet task')
        }
        const sessionId = await sessionCreator.create(workspaceId !== undefined
          ? { workspaceId }
          : cwd === undefined ? {} : { cwd })
        await stagePetSource(id, sessionId, image)
        const scope = ctx.sessions.scope(sessionId)
        if (scope === undefined) throw new Error(`ui-pet: session "${sessionId}" resolved no scope`)
        const conversation = scope.get('conversation')
        if (conversation === undefined) throw new Error('ui-pet: conversation service unavailable')
        conversation.input.for(scope).setDraft([
          '/create-desktop-pet',
          '',
          '请把我上传的角色图片制作成一个完整的 DeepSeek 桌宠。',
          `draftId: ${id}`,
          '原图已由桌宠插件安全暂存。请先读取图片分析结果，再处理透明背景、主体裁切、安全留白和默认展示参数；制作完成后安装并回流到桌宠列表。',
        ].join('\n'))
        ctx.sessions.open(sessionId)
        return { id, sessionId }
      },
    }),
  }, PetSettingsTab))
}

export type { PetActivity, PetActivityStatus } from './session-state.ts'
export type { CustomPetImage, PetMotion, PetState } from './store.ts'
export type { PetPresetId } from '../presets.ts'
