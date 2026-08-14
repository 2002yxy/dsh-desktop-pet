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
}
export interface NativePetAssetCommand {
    readonly type: 'asset';
    readonly presetId: PetPresetId;
    readonly customSpritesheetDataUrl?: string;
}
export interface NativePetResetPositionCommand {
    readonly type: 'reset-position';
}
export type NativePetCommand = NativePetStateCommand | NativePetAssetCommand | NativePetResetPositionCommand;
export interface NativePetCapability {
    readonly available: boolean;
    readonly scope: 'desktop' | 'harness';
}
//# sourceMappingURL=native-contract.d.ts.map