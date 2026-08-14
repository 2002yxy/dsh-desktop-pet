import type { Context } from '@deepseek-ai/cordis';
import type { NativePetCommand } from './native-contract.ts';
/** Own one borderless AppKit companion for the lifetime of the Host plugin. */
export declare class NativePetHost {
    private readonly ctx;
    private child;
    constructor(ctx: Context);
    get available(): boolean;
    start(): void;
    send(command: NativePetCommand): boolean;
    dispose(): void;
}
/** Serve native capability and preference synchronization on the loopback origin. */
export declare function registerNativePetRoute(ctx: Context, host: NativePetHost): () => void;
//# sourceMappingURL=native-host.d.ts.map