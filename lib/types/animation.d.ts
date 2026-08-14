/** Hatch Pet v1 atlas geometry and semantic animation contract. */
export declare const PET_ATLAS: {
    readonly width: 1536;
    readonly height: 1872;
    readonly columns: 8;
    readonly rows: 9;
    readonly cellWidth: 192;
    readonly cellHeight: 208;
};
export declare const PET_ANIMATION_STATES: readonly ["idle", "running-right", "running-left", "waving", "jumping", "failed", "waiting", "running", "review"];
export type PetAnimationState = typeof PET_ANIMATION_STATES[number];
export interface PetAnimationRow {
    readonly row: number;
    readonly frames: number;
    readonly durations: readonly number[];
}
export declare const PET_ANIMATIONS: Readonly<Record<PetAnimationState, PetAnimationRow>>;
export type PetRuntimeActivity = 'idle' | 'running' | 'attention' | 'completed';
/** Map Harness activity into Hatch's semantic poses. */
export declare function animationStateForActivity(activity: PetRuntimeActivity): PetAnimationState;
//# sourceMappingURL=animation.d.ts.map