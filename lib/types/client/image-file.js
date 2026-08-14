/** Browser-storage limit keeps the base64 payload safely below common quotas. */
export const MAX_PET_IMAGE_BYTES = 1_572_864;
/** Validation error translated by the settings surface. */
export class PetImageError extends Error {
    code;
    constructor(code) {
        super(code);
        this.code = code;
    }
}
function isPng(bytes) {
    const signature = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
    return signature.every((byte, index) => bytes[index] === byte);
}
function isWebp(bytes) {
    return bytes.length >= 12
        && String.fromCharCode(...bytes.slice(0, 4)) === 'RIFF'
        && String.fromCharCode(...bytes.slice(8, 12)) === 'WEBP';
}
function isJpeg(bytes) {
    return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
}
function isGif(bytes) {
    const signature = String.fromCharCode(...bytes.slice(0, 6));
    return signature === 'GIF87a' || signature === 'GIF89a';
}
function isAvif(bytes) {
    if (bytes.length < 12 || String.fromCharCode(...bytes.slice(4, 8)) !== 'ftyp')
        return false;
    const brand = String.fromCharCode(...bytes.slice(8, 12));
    return brand === 'avif' || brand === 'avis';
}
function isBmp(bytes) {
    return bytes[0] === 0x42 && bytes[1] === 0x4d;
}
const PET_IMAGE_VALIDATORS = {
    'image/png': isPng,
    'image/webp': isWebp,
    'image/jpeg': isJpeg,
    'image/jpg': isJpeg,
    'image/gif': isGif,
    'image/avif': isAvif,
    'image/bmp': isBmp,
};
/** Validate MIME, size, and file signature before the browser decodes an upload. */
export async function validatePetImage(file) {
    const validate = PET_IMAGE_VALIDATORS[file.type];
    if (validate === undefined)
        throw new PetImageError('invalidType');
    if (file.size > MAX_PET_IMAGE_BYTES)
        throw new PetImageError('tooLarge');
    const bytes = new Uint8Array(await file.slice(0, 16).arrayBuffer());
    if (!validate(bytes))
        throw new PetImageError('invalidFile');
}
/** Read one validated image into the persisted store payload. */
export async function readPetImage(file) {
    await validatePetImage(file);
    const dataUrl = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.addEventListener('load', () => {
            if (typeof reader.result === 'string')
                resolve(reader.result);
            else
                reject(new PetImageError('readFailed'));
        }, { once: true });
        reader.addEventListener('error', () => { reject(new PetImageError('readFailed')); }, { once: true });
        reader.readAsDataURL(file);
    });
    return { name: file.name, dataUrl };
}
//# sourceMappingURL=image-file.js.map