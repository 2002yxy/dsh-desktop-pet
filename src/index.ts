/** Host half for the desktop-pet plugin and its optional macOS companion. */

import type { Context } from '@deepseek-ai/cordis'
import type {} from '@deepseek-ai/dsh-agent'
import type {} from '@deepseek-ai/dsh-host-webserver'
import type {} from '@deepseek-ai/dsh-credentials'
import { NativePetHost, registerNativePetRoute } from './native-host.ts'
import { registerPetWorkflow } from './pet-workflow.ts'

export const inject = ['agents', 'credentials', 'webServer', 'skills', 'tools']

/** Own the native helper and same-origin browser bridge for this Host fiber. */
export function apply(ctx: Context): void {
  const native = new NativePetHost(ctx)
  ctx.effect(() => {
    native.start()
    const disposeRoute = registerNativePetRoute(ctx, native)
    const disposeWorkflow = registerPetWorkflow(ctx)
    return () => {
      disposeWorkflow()
      disposeRoute()
      native.dispose()
    }
  }, 'ui-pet: native desktop companion')
}

export type { NativePetActivity, NativePetCapability, NativePetCommand } from './native-contract.ts'
export type { PetPresetId } from './presets.ts'
