import type { SessionListState, SessionSummary } from '@deepseek-ai/dsh-client-runtime/client';
export type PetActivityStatus = 'idle' | 'running' | 'attention' | 'completed';
export interface PetActivity {
    status: PetActivityStatus;
    target: SessionSummary | undefined;
    sessions: SessionSummary[];
}
/** Fold the session list into the pet's priority queue and visible state. */
export declare function petActivityOf(state: SessionListState): PetActivity;
/** Return the localized key for one activity state. */
export declare function statusLocaleKey(status: PetActivityStatus): 'statusIdle' | 'statusRunning' | 'statusAttention' | 'statusCompleted';
//# sourceMappingURL=session-state.d.ts.map