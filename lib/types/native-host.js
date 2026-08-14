import { Buffer } from 'node:buffer';
import { spawn } from 'node:child_process';
import { accessSync, constants, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { isPetPresetId, PET_PRESET_FILE_BY_ID } from "./presets.js";
const ROUTE = '/api/desktop-pet-native';
const ASSET_ROUTE = '/api/desktop-pet-assets';
const MAX_COMMAND_BYTES = 2_200_000;
const EXECUTABLE = fileURLToPath(new URL('../native/macos-universal/DeepSeekPet.app/Contents/MacOS/deepseek-pet', import.meta.url));
const DEFAULT_ARTWORK = fileURLToPath(new URL('../native/assets/deepseek-whale.svg', import.meta.url));
const PRESET_DIRECTORY = fileURLToPath(new URL('../native/assets/presets', import.meta.url));
const HARNESS_BUNDLE_ID = 'com.google.Chrome.app.hgiemfgfjhalibdoboikeiepnnjapnpc';
function json(res, status, value) {
    res.writeHead(status, {
        'content-type': 'application/json; charset=utf-8',
        'cache-control': 'no-store',
    });
    res.end(JSON.stringify(value));
}
async function readJson(req) {
    const chunks = [];
    let bytes = 0;
    for await (const value of req) {
        const chunk = value;
        if (typeof chunk !== 'string' && !(chunk instanceof Uint8Array)) {
            throw new TypeError('desktop-pet command body is not bytes');
        }
        const buffer = Buffer.from(chunk);
        bytes += buffer.length;
        if (bytes > MAX_COMMAND_BYTES)
            throw new RangeError('desktop-pet command is too large');
        chunks.push(buffer);
    }
    return JSON.parse(Buffer.concat(chunks).toString('utf8'));
}
function isState(value) {
    if (value === null || typeof value !== 'object')
        return false;
    const row = value;
    return row.type === 'state'
        && typeof row.enabled === 'boolean'
        && typeof row.size === 'number'
        && row.size >= 56
        && row.size <= 120
        && (row.motion === 'system' || row.motion === 'full' || row.motion === 'still')
        && (row.activity === 'idle' || row.activity === 'running'
            || row.activity === 'attention' || row.activity === 'completed')
        && Number.isSafeInteger(row.activityCount)
        && isPetPresetId(row.presetId)
        && (row.customImageDataUrl === undefined
            || (typeof row.customImageDataUrl === 'string'
                && /^data:image\/(?:png|webp|jpeg|jpg|gif|avif|bmp);base64,/u.test(row.customImageDataUrl)));
}
function isCommand(value) {
    return isState(value)
        || (value !== null && typeof value === 'object'
            && value.type === 'reset-position');
}
/** Own one borderless AppKit companion for the lifetime of the Host plugin. */
export class NativePetHost {
    ctx;
    child;
    constructor(ctx) {
        this.ctx = ctx;
    }
    get available() {
        return this.child !== undefined && this.child.exitCode === null && !this.child.killed;
    }
    start() {
        if (process.platform !== 'darwin' || this.child !== undefined)
            return;
        try {
            accessSync(EXECUTABLE, constants.X_OK);
            accessSync(DEFAULT_ARTWORK, constants.R_OK);
            accessSync(PRESET_DIRECTORY, constants.R_OK);
        }
        catch {
            this.ctx.logger.warn('desktop-pet: native macOS companion is not built; using the in-Harness fallback');
            return;
        }
        const child = spawn(EXECUTABLE, [
            '--artwork', DEFAULT_ARTWORK,
            '--preset-directory', PRESET_DIRECTORY,
            '--harness-bundle-id', HARNESS_BUNDLE_ID,
        ], { stdio: ['pipe', 'pipe', 'pipe'] });
        this.child = child;
        child.stderr.setEncoding('utf8');
        child.stderr.on('data', (message) => {
            const line = message.trim();
            if (line !== '')
                this.ctx.logger.warn(`desktop-pet native: ${line}`);
        });
        child.once('error', (error) => {
            this.ctx.logger.warn(`desktop-pet native process error: ${error.message}`);
            if (this.child === child)
                this.child = undefined;
        });
        child.once('exit', () => {
            if (this.child === child)
                this.child = undefined;
        });
    }
    send(command) {
        const child = this.child;
        if (child === undefined || !this.available)
            return false;
        return child.stdin.write(`${JSON.stringify(command)}\n`);
    }
    dispose() {
        const child = this.child;
        this.child = undefined;
        if (child === undefined)
            return;
        child.stdin.end();
        if (child.exitCode === null)
            child.kill('SIGTERM');
    }
}
/** Serve native capability and preference synchronization on the loopback origin. */
export function registerNativePetRoute(ctx, host) {
    const disposeNative = ctx.webServer.register({
        kind: 'exact',
        path: ROUTE,
        handler: async (req, res) => {
            if (req.method === 'GET' || req.method === 'HEAD') {
                host.start();
                json(res, 200, { available: host.available, scope: host.available ? 'desktop' : 'harness' });
                return;
            }
            if (req.method !== 'POST') {
                res.writeHead(405, { allow: 'GET, HEAD, POST' });
                res.end();
                return;
            }
            const expectedOrigin = `http://${ctx.webServer.host}:${ctx.webServer.port}`;
            if (req.headers.origin !== expectedOrigin || req.headers['sec-fetch-site'] !== 'same-origin') {
                json(res, 403, { ok: false });
                return;
            }
            let command;
            try {
                command = await readJson(req);
            }
            catch {
                json(res, 400, { ok: false });
                return;
            }
            if (!isCommand(command)) {
                json(res, 400, { ok: false });
                return;
            }
            host.start();
            json(res, host.send(command) ? 200 : 503, { ok: host.available });
        },
    });
    const disposeAssets = ctx.webServer.register({
        kind: 'prefix',
        path: ASSET_ROUTE,
        handler: (req, res) => {
            if (req.method !== 'GET' && req.method !== 'HEAD') {
                res.writeHead(405, { allow: 'GET, HEAD' });
                res.end();
                return;
            }
            const pathname = new URL(req.url ?? '', 'http://localhost').pathname;
            const filename = pathname.slice(`${ASSET_ROUTE}/`.length);
            const entry = Object.entries(PET_PRESET_FILE_BY_ID)
                .find(([, assetFilename]) => assetFilename === filename);
            if (entry === undefined) {
                res.writeHead(404);
                res.end();
                return;
            }
            const bytes = readFileSync(new URL(`../native/assets/presets/${entry[1]}`, import.meta.url));
            res.writeHead(200, {
                'content-type': 'image/png',
                'content-length': bytes.byteLength,
                'cache-control': 'public, max-age=31536000, immutable',
            });
            res.end(req.method === 'HEAD' ? undefined : bytes);
        },
    });
    return () => {
        disposeAssets();
        disposeNative();
    };
}
//# sourceMappingURL=native-host.js.map