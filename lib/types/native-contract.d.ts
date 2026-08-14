/** Wire contract shared by the browser settings surface and native pet host. */
import type { PetPresetId } from './presets.ts';
export type NativePetMotion = 'system' | 'full' | 'still';
export type NativePetActivity = 'idle' | 'running' | 'attention' | 'completed';
export interface NativePetStateCommand {
    readonly type: 'state';
    readonly enabled: boolean;
    readonly size: number;
    readonly motion: NativePetMotion;
    readonly activity: NativePetActivity;
    readonly activityCount: number;
    readonly presetId: PetPresetId;
    readonly customImageDataUrl?: string;
}
export interface NativePetResetPositionCommand {
    readonly type: 'reset-position';
}
export type NativePetCommand = NativePetStateCommand | NativePetResetPositionCommand;
export interface NativePetCapability {
    readonly available: boolean;
    readonly scope: 'desktop' | 'harness';
}
//# sourceMappingURL=native-contract.d.ts.map