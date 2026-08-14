import type { NativePetCapability, NativePetCommand } from '../native-contract.ts';
/** Detect whether this Harness host owns an OS-level desktop-pet window. */
export declare function detectNativePet(): Promise<NativePetCapability>;
/** Send one bounded preference/status snapshot to the native companion. */
export declare function syncNativePet(command: NativePetCommand): Promise<boolean>;
/** Ask the native companion to return to the current display's lower-right. */
export declare function resetNativePetPosition(): Promise<boolean>;
//# sourceMappingURL=native-bridge.d.ts.map