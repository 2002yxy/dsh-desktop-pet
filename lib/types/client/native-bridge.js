const ENDPOINT = '/api/desktop-pet-native';
/** Detect whether this Harness host owns an OS-level desktop-pet window. */
export async function detectNativePet() {
    try {
        const response = await fetch(ENDPOINT, { cache: 'no-store', credentials: 'same-origin' });
        if (!response.ok)
            return { available: false, scope: 'harness' };
        const body = await response.json();
        return body.available === true && body.scope === 'desktop'
            ? { available: true, scope: 'desktop' }
            : { available: false, scope: 'harness' };
    }
    catch {
        return { available: false, scope: 'harness' };
    }
}
/** Send one bounded preference/status snapshot to the native companion. */
export async function syncNativePet(command) {
    try {
        const response = await fetch(ENDPOINT, {
            method: 'POST',
            cache: 'no-store',
            credentials: 'same-origin',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify(command),
        });
        return response.ok;
    }
    catch {
        return false;
    }
}
/** Ask the native companion to return to the current display's lower-right. */
export function resetNativePetPosition() {
    return syncNativePet({ type: 'reset-position' });
}
//# sourceMappingURL=native-bridge.js.map