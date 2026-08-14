/** Host half for the desktop-pet plugin and its optional macOS companion. */
import { NativePetHost, registerNativePetRoute } from "./native-host.js";
import { registerPetWorkflow } from "./pet-workflow.js";
export const inject = ['agents', 'credentials', 'webServer', 'skills', 'tools'];
/** Own the native helper and same-origin browser bridge for this Host fiber. */
export function apply(ctx) {
    const native = new NativePetHost(ctx);
    ctx.effect(() => {
        native.start();
        const disposeRoute = registerNativePetRoute(ctx, native);
        const disposeWorkflow = registerPetWorkflow(ctx);
        return () => {
            disposeWorkflow();
            disposeRoute();
            native.dispose();
        };
    }, 'ui-pet: native desktop companion');
}
//# sourceMappingURL=index.js.map