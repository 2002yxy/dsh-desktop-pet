import type { CustomPetImage } from './store.ts';
/** Browser-storage limit keeps the base64 payload safely below common quotas. */
export declare const MAX_PET_IMAGE_BYTES = 1572864;
export type PetImageErrorCode = 'invalidType' | 'tooLarge' | 'invalidFile' | 'readFailed';
/** Validation error translated by the settings surface. */
export declare class PetImageError extends Error {
    readonly code: PetImageErrorCode;
    constructor(code: PetImageErrorCode);
}
/** Validate MIME, size, and file signature before the browser decodes an upload. */
export declare function validatePetImage(file: File): Promise<void>;
/** Read one validated image into the persisted store payload. */
export declare function readPetImage(file: File): Promise<CustomPetImage>;
//# sourceMappingURL=image-file.d.ts.map