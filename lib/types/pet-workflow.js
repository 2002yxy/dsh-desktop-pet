/** Host-owned custom-pet staging, image processing, and model-facing installation tool. */
import { Buffer } from 'node:buffer';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineTool } from '@deepseek-ai/dsh-tools';
import sharp from 'sharp';
const DRAFT_ROUTE = '/api/desktop-pet-drafts';
const MAX_BODY_BYTES = 2_200_000;
const SKILL_URL = new URL('../skills/create-desktop-pet/SKILL.md', import.meta.url);
const SKILL_NAME = 'create-desktop-pet';
const DATA_URL = /^data:(image\/(?:png|webp|jpeg|jpg|gif|avif|bmp));base64,([A-Za-z0-9+/=]+)$/u;
function json(res, status, value) {
    res.writeHead(status, {
        'content-type': 'application/json; charset=utf-8',
        'cache-control': 'no-store',
    });
    res.end(JSON.stringify(value));
}
async function readBody(req) {
    const chunks = [];
    let bytes = 0;
    for await (const value of req) {
        const buffer = Buffer.from(value);
        bytes += buffer.byteLength;
        if (bytes > MAX_BODY_BYTES)
            throw new RangeError('desktop-pet draft is too large');
        chunks.push(buffer);
    }
    return JSON.parse(Buffer.concat(chunks).toString('utf8'));
}
function stageBody(value) {
    if (value === null || typeof value !== 'object')
        return undefined;
    const row = value;
    return typeof row.id === 'string' && /^[0-9a-f-]{20,64}$/iu.test(row.id)
        && typeof row.sessionId === 'string' && row.sessionId.length >= 20 && row.sessionId.length <= 128
        && typeof row.name === 'string' && row.name.length > 0 && row.name.length <= 180
        && typeof row.dataUrl === 'string' && DATA_URL.test(row.dataUrl)
        ? { id: row.id, sessionId: row.sessionId, name: row.name, dataUrl: row.dataUrl }
        : undefined;
}
function sameOrigin(ctx, req) {
    return req.headers.origin === `http://${ctx.webServer.host}:${ctx.webServer.port}`
        && req.headers['sec-fetch-site'] === 'same-origin';
}
function cornerBackground(data, width, height) {
    const points = [0, width - 1, (height - 1) * width, height * width - 1];
    const channels = [0, 1, 2].map(channel => Math.round(points.reduce((sum, point) => sum + (data[point * 4 + channel] ?? 0), 0) / points.length));
    return [channels[0] ?? 0, channels[1] ?? 0, channels[2] ?? 0];
}
function suggestedPetName(sourceName) {
    const stem = sourceName.replace(/\.[^.]+$/u, '').trim();
    if (stem.length === 0 || stem.length > 24
        || /^(?:img|image|screenshot|screen\s*shot|wx_camera)[-_\s]/iu.test(stem)
        || /[0-9a-f]{8}-[0-9a-f-]{20,}/iu.test(stem))
        return '自定义桌宠';
    return stem.replace(/[_-]+/gu, ' ').slice(0, 24);
}
/** Extract deterministic visual facts a text-only model can use safely. */
async function inspectImage(draft) {
    if (draft.inspection !== undefined)
        return draft.inspection;
    const metadata = await sharp(draft.source, { animated: false }).metadata();
    const decoded = await sharp(draft.source, { animated: false })
        .rotate()
        .resize({ width: 256, height: 256, fit: 'inside', withoutEnlargement: true })
        .ensureAlpha()
        .raw()
        .toBuffer({ resolveWithObject: true });
    const { data } = decoded;
    const { width, height } = decoded.info;
    const [br, bg, bb] = cornerBackground(data, width, height);
    const threshold = 36 * 36 * 3;
    let transparentPixels = 0;
    for (let point = 0; point < width * height; point++) {
        if ((data[point * 4 + 3] ?? 255) < 245)
            transparentPixels++;
    }
    let edgePixels = 0;
    let matchingEdgePixels = 0;
    const inspectEdgePoint = (point) => {
        edgePixels++;
        const offset = point * 4;
        const dr = (data[offset] ?? 0) - br;
        const dg = (data[offset + 1] ?? 0) - bg;
        const db = (data[offset + 2] ?? 0) - bb;
        if (dr * dr + dg * dg + db * db <= threshold)
            matchingEdgePixels++;
    };
    for (let x = 0; x < width; x++) {
        inspectEdgePoint(x);
        if (height > 1)
            inspectEdgePoint((height - 1) * width + x);
    }
    for (let y = 1; y < height - 1; y++) {
        inspectEdgePoint(y * width);
        if (width > 1)
            inspectEdgePoint(y * width + width - 1);
    }
    const hasTransparency = transparentPixels / (width * height) >= 0.005;
    const edgeBackgroundUniformity = edgePixels === 0
        ? 0
        : Math.round(matchingEdgePixels / edgePixels * 100);
    const suggestedRemoveBackground = !hasTransparency && edgeBackgroundUniformity >= 70;
    const suggestedBackgroundTolerance = edgeBackgroundUniformity >= 90
        ? 40
        : edgeBackgroundUniformity >= 70 ? 32 : 24;
    const suggestedName = suggestedPetName(draft.sourceName);
    const inspection = {
        id: draft.id,
        sourceName: draft.sourceName,
        format: metadata.format,
        width: metadata.width,
        height: metadata.height,
        hasTransparency,
        edgeBackgroundUniformity,
        suggestedRemoveBackground,
        suggestedBackgroundTolerance,
        suggestedName,
        suggestedDescription: suggestedName === '自定义桌宠'
            ? '由你的图片制作的专属桌宠'
            : `由「${suggestedName}」制作的专属桌宠`,
    };
    draft.inspection = inspection;
    return inspection;
}
function disposeDraftTools(draft) {
    draft.disposeTools?.();
    delete draft.disposeTools;
}
/** Remove only background-colored pixels connected to an image edge. */
function isolateEdgeBackground(data, width, height, tolerance) {
    const output = Buffer.from(data);
    const [br, bg, bb] = cornerBackground(output, width, height);
    const seen = new Uint8Array(width * height);
    const queue = new Int32Array(width * height);
    let head = 0;
    let tail = 0;
    const add = (point) => {
        if (seen[point] !== 0)
            return;
        seen[point] = 1;
        queue[tail++] = point;
    };
    for (let x = 0; x < width; x++) {
        add(x);
        add((height - 1) * width + x);
    }
    for (let y = 1; y < height - 1; y++) {
        add(y * width);
        add(y * width + width - 1);
    }
    const threshold = tolerance * tolerance * 3;
    while (head < tail) {
        const point = queue[head++] ?? 0;
        const offset = point * 4;
        const dr = (output[offset] ?? 0) - br;
        const dg = (output[offset + 1] ?? 0) - bg;
        const db = (output[offset + 2] ?? 0) - bb;
        if (dr * dr + dg * dg + db * db > threshold)
            continue;
        output[offset + 3] = 0;
        const x = point % width;
        const y = Math.floor(point / width);
        if (x > 0)
            add(point - 1);
        if (x + 1 < width)
            add(point + 1);
        if (y > 0)
            add(point - width);
        if (y + 1 < height)
            add(point + width);
    }
    return output;
}
async function processImage(source, removeBackground, tolerance) {
    const decoded = await sharp(source, { animated: false })
        .rotate()
        .resize({ width: 640, height: 640, fit: 'inside', withoutEnlargement: true })
        .ensureAlpha()
        .raw()
        .toBuffer({ resolveWithObject: true });
    const isolated = removeBackground
        ? isolateEdgeBackground(decoded.data, decoded.info.width, decoded.info.height, tolerance)
        : decoded.data;
    return sharp(isolated, {
        raw: { width: decoded.info.width, height: decoded.info.height, channels: 4 },
    })
        .trim({ background: { r: 0, g: 0, b: 0, alpha: 0 }, threshold: 2 })
        .resize({ width: 448, height: 448, fit: 'inside', withoutEnlargement: true })
        .extend({ top: 32, bottom: 32, left: 32, right: 32, background: { r: 0, g: 0, b: 0, alpha: 0 } })
        .resize({ width: 512, height: 512, fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
        .png({ compressionLevel: 9 })
        .toBuffer();
}
/** Register the packaged skill, staging route, and task-scoped inspection/install tools. */
export function registerPetWorkflow(ctx, resolveTaskContext = sessionId => ctx.agents.get(sessionId)?.ctx) {
    const drafts = new Map();
    const disposeSkill = ctx.skills.register({
        name: SKILL_NAME,
        description: 'Process a plugin-staged character image into a transparent, normalized, configurable DeepSeek Harness desktop pet and install it into the pet list.',
        source: 'bundled',
        provider: 'desktop-pet-plugin',
        resourceBase: { kind: 'directory', path: fileURLToPath(new URL('../skills/create-desktop-pet/', import.meta.url)) },
        content: readFileSync(SKILL_URL, 'utf8'),
        invocation: { modelInvocable: false, userInvocable: true },
    });
    const inspectTool = defineTool({
        name: 'inspect_desktop_pet_draft',
        description: 'Inspect one plugin-staged desktop-pet image without sending image content to the text-only model. Returns dimensions, transparency and edge-background analysis plus safe defaults.',
        parameters: {
            draftId: { type: 'string', required: true, description: 'Exact draftId from the user message.' },
        },
        output: {
            schema: {
                type: 'object',
                additionalProperties: false,
                properties: {
                    id: { type: 'string', required: true },
                    sourceName: { type: 'string', required: true },
                    format: { type: 'string', required: true },
                    width: { type: 'integer', required: true },
                    height: { type: 'integer', required: true },
                    hasTransparency: { type: 'boolean', required: true },
                    edgeBackgroundUniformity: { type: 'integer', required: true },
                    suggestedRemoveBackground: { type: 'boolean', required: true },
                    suggestedBackgroundTolerance: { type: 'integer', required: true },
                    suggestedName: { type: 'string', required: true },
                    suggestedDescription: { type: 'string', required: true },
                },
            },
            render: (_args, value) => [{
                    type: 'text',
                    text: `已检查 ${value.sourceName}：${String(value.width)}×${String(value.height)} ${value.format}，`
                        + `${value.hasTransparency ? '含透明通道' : '不含透明通道'}，边缘背景一致度 ${String(value.edgeBackgroundUniformity)}%。`,
                }],
        },
        async execute(args) {
            const draft = drafts.get(args.draftId);
            if (draft === undefined)
                throw new Error('desktop-pet draft is missing or expired');
            if (draft.status === 'processing')
                throw new Error('desktop-pet draft is already processing');
            return inspectImage(draft);
        },
    });
    const installTool = defineTool({
        name: 'install_desktop_pet',
        description: 'Finalize one staged desktop-pet draft after inspect_desktop_pet_draft. This processes and installs the pet so it flows back into the Desktop Pet list.',
        parameters: {
            draftId: { type: 'string', required: true, description: 'Exact draftId from the user message.' },
            name: { type: 'string', required: true, description: 'Concise display name for the pet.' },
            description: { type: 'string', required: true, description: 'One-line description shown in the pet list.' },
            removeBackground: { type: 'boolean', required: true, description: 'Remove the edge-connected background before normalization.' },
            backgroundTolerance: { type: 'integer', required: true, description: 'Background color tolerance from 12 to 96.' },
            defaultSize: { type: 'integer', required: true, description: 'Default rendered size from 56 to 120 pixels.' },
            motion: { type: 'string', required: true, enum: ['system', 'full', 'still'], description: 'Default motion preference.' },
        },
        output: {
            schema: {
                type: 'object',
                additionalProperties: false,
                properties: {
                    id: { type: 'string', required: true },
                    name: { type: 'string', required: true },
                    status: { type: 'string', required: true, enum: ['ready'] },
                    size: { type: 'integer', required: true },
                    motion: { type: 'string', required: true, enum: ['system', 'full', 'still'] },
                },
            },
            render: (_args, value) => [{
                    type: 'text',
                    text: `桌宠「${value.name}」已制作并安装，正在回流到桌宠列表。`,
                }],
        },
        async execute(args) {
            const draft = drafts.get(args.draftId);
            if (draft === undefined)
                throw new Error('desktop-pet draft is missing or expired');
            if (draft.status === 'processing')
                throw new Error('desktop-pet draft is already processing');
            if (draft.status === 'ready' && draft.result !== undefined) {
                return { id: draft.result.id, name: draft.result.name, status: 'ready', size: draft.result.size, motion: draft.result.motion };
            }
            if (draft.inspection === undefined) {
                throw new Error('desktop-pet draft must be inspected before installation');
            }
            const size = Math.min(120, Math.max(56, Math.round(args.defaultSize)));
            const tolerance = Math.min(96, Math.max(12, Math.round(args.backgroundTolerance)));
            draft.status = 'processing';
            try {
                const png = await processImage(draft.source, args.removeBackground, tolerance);
                const result = {
                    id: draft.id,
                    name: args.name.trim().slice(0, 40) || draft.sourceName,
                    description: args.description.trim().slice(0, 120),
                    dataUrl: `data:image/png;base64,${png.toString('base64')}`,
                    size,
                    motion: args.motion,
                };
                draft.result = result;
                draft.status = 'ready';
                queueMicrotask(() => {
                    disposeDraftTools(draft);
                });
                return { id: result.id, name: result.name, status: 'ready', size, motion: result.motion };
            }
            catch (error) {
                draft.status = 'failed';
                draft.error = error instanceof Error ? error.message : String(error);
                queueMicrotask(() => {
                    disposeDraftTools(draft);
                });
                throw error;
            }
        },
    });
    const disposeRoute = ctx.webServer.register({
        kind: 'exact',
        path: DRAFT_ROUTE,
        handler: async (req, res) => {
            if (req.method === 'GET' || req.method === 'HEAD') {
                const id = new URL(req.url ?? '', 'http://localhost').searchParams.get('id');
                const draft = id === null ? undefined : drafts.get(id);
                if (draft === undefined) {
                    json(res, 404, { status: 'missing' });
                    return;
                }
                json(res, 200, {
                    id: draft.id,
                    status: draft.status,
                    ...(draft.result === undefined ? {} : { result: draft.result }),
                    ...(draft.error === undefined ? {} : { error: draft.error }),
                });
                return;
            }
            if (req.method !== 'POST') {
                res.writeHead(405, { allow: 'GET, HEAD, POST' });
                res.end();
                return;
            }
            if (!sameOrigin(ctx, req)) {
                json(res, 403, { ok: false });
                return;
            }
            let parsed;
            try {
                parsed = stageBody(await readBody(req));
            }
            catch {
                parsed = undefined;
            }
            if (parsed === undefined) {
                json(res, 400, { ok: false });
                return;
            }
            const match = DATA_URL.exec(parsed.dataUrl);
            if (match === null) {
                json(res, 400, { ok: false });
                return;
            }
            const source = Buffer.from(match[2] ?? '', 'base64');
            if (source.byteLength === 0 || source.byteLength > 1_572_864) {
                json(res, 413, { ok: false });
                return;
            }
            const taskContext = resolveTaskContext(parsed.sessionId);
            if (taskContext === undefined) {
                json(res, 409, { ok: false, error: 'desktop-pet task session is unavailable' });
                return;
            }
            const previous = drafts.get(parsed.id);
            if (previous !== undefined)
                disposeDraftTools(previous);
            const draft = {
                id: parsed.id,
                sourceName: parsed.name,
                mediaType: match[1] ?? 'image/png',
                source,
                status: 'staged',
            };
            drafts.set(parsed.id, draft);
            const disposeInspect = taskContext.tools.register(inspectTool);
            try {
                const disposeInstall = taskContext.tools.register(installTool);
                draft.disposeTools = () => {
                    disposeInstall();
                    disposeInspect();
                };
            }
            catch (error) {
                disposeInspect();
                drafts.delete(parsed.id);
                throw error;
            }
            json(res, 201, { ok: true, id: parsed.id, status: 'staged' });
        },
    });
    return () => {
        disposeRoute();
        disposeSkill();
        for (const draft of drafts.values())
            disposeDraftTools(draft);
        drafts.clear();
    };
}
//# sourceMappingURL=pet-workflow.js.map