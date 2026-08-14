import { Buffer } from "node:buffer";
import { spawn } from "node:child_process";
import { accessSync, constants, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { credentialRef } from "@deepseek-ai/dsh-credentials";
import { defineTool } from "@deepseek-ai/dsh-tools";
import sharp from "sharp";
//#region lib/types/presets.js
/** Built-in desktop-pet characters shared by the browser and native host. */
const PET_PRESET_IDS = [
	"deepseek-whale",
	"yellow-heart",
	"whale-yellow-hug",
	"whale-thinking",
	"whale-white-hug"
];
const PET_PRESET_FILE_BY_ID = {
	"deepseek-whale": "deepseek-whale-atlas.png",
	"yellow-heart": "yellow-heart-atlas.png",
	"whale-yellow-hug": "whale-yellow-hug-atlas.png",
	"whale-thinking": "whale-thinking-atlas.png",
	"whale-white-hug": "whale-white-hug-atlas.png"
};
/** Narrow untrusted bridge and route input to one packaged preset. */
function isPetPresetId(value) {
	return typeof value === "string" && PET_PRESET_IDS.includes(value);
}
//#endregion
//#region lib/types/native-host.js
const ROUTE = "/api/desktop-pet-native";
const ASSET_ROUTE = "/api/desktop-pet-assets";
const MAX_COMMAND_BYTES = 22e5;
const EXECUTABLE = fileURLToPath(new URL("../native/macos-universal/DeepSeekPet.app/Contents/MacOS/deepseek-pet", import.meta.url));
const PRESET_DIRECTORY = fileURLToPath(new URL("../native/assets/presets", import.meta.url));
const HARNESS_BUNDLE_ID = "com.google.Chrome.app.hgiemfgfjhalibdoboikeiepnnjapnpc";
function json$1(res, status, value) {
	res.writeHead(status, {
		"content-type": "application/json; charset=utf-8",
		"cache-control": "no-store"
	});
	res.end(JSON.stringify(value));
}
async function readJson(req) {
	const chunks = [];
	let bytes = 0;
	for await (const value of req) {
		const chunk = value;
		if (typeof chunk !== "string" && !(chunk instanceof Uint8Array)) throw new TypeError("desktop-pet command body is not bytes");
		const buffer = Buffer.from(chunk);
		bytes += buffer.length;
		if (bytes > MAX_COMMAND_BYTES) throw new RangeError("desktop-pet command is too large");
		chunks.push(buffer);
	}
	return JSON.parse(Buffer.concat(chunks).toString("utf8"));
}
function isState(value) {
	if (value === null || typeof value !== "object") return false;
	const row = value;
	return row.type === "state" && typeof row.enabled === "boolean" && typeof row.size === "number" && row.size >= 56 && row.size <= 120 && (row.motion === "system" || row.motion === "full" || row.motion === "still") && (row.activity === "idle" || row.activity === "running" || row.activity === "attention" || row.activity === "completed") && Number.isSafeInteger(row.activityCount);
}
function isAsset(value) {
	if (value === null || typeof value !== "object") return false;
	const row = value;
	return row.type === "asset" && isPetPresetId(row.presetId) && (row.customSpritesheetDataUrl === void 0 || typeof row.customSpritesheetDataUrl === "string" && /^data:image\/(?:png|webp);base64,/u.test(row.customSpritesheetDataUrl));
}
function isCommand(value) {
	return isState(value) || isAsset(value) || value !== null && typeof value === "object" && value.type === "reset-position";
}
/** Own one borderless AppKit companion for the lifetime of the Host plugin. */
var NativePetHost = class {
	ctx;
	child;
	constructor(ctx) {
		this.ctx = ctx;
	}
	get available() {
		return this.child !== void 0 && this.child.exitCode === null && !this.child.killed;
	}
	start() {
		if (process.platform !== "darwin" || this.child !== void 0) return;
		try {
			accessSync(EXECUTABLE, constants.X_OK);
			accessSync(PRESET_DIRECTORY, constants.R_OK);
		} catch {
			this.ctx.logger.warn("desktop-pet: native macOS companion is not built; using the in-Harness fallback");
			return;
		}
		const child = spawn(EXECUTABLE, [
			"--preset-directory",
			PRESET_DIRECTORY,
			"--harness-bundle-id",
			HARNESS_BUNDLE_ID
		], { stdio: [
			"pipe",
			"pipe",
			"pipe"
		] });
		this.child = child;
		child.stderr.setEncoding("utf8");
		child.stderr.on("data", (message) => {
			const line = message.trim();
			if (line !== "") this.ctx.logger.warn(`desktop-pet native: ${line}`);
		});
		child.once("error", (error) => {
			this.ctx.logger.warn(`desktop-pet native process error: ${error.message}`);
			if (this.child === child) this.child = void 0;
		});
		child.once("exit", () => {
			if (this.child === child) this.child = void 0;
		});
	}
	send(command) {
		const child = this.child;
		if (child === void 0 || !this.available) return false;
		return child.stdin.write(`${JSON.stringify(command)}\n`);
	}
	dispose() {
		const child = this.child;
		this.child = void 0;
		if (child === void 0) return;
		child.stdin.end();
		if (child.exitCode === null) child.kill("SIGTERM");
	}
};
/** Serve native capability and preference synchronization on the loopback origin. */
function registerNativePetRoute(ctx, host) {
	const disposeNative = ctx.webServer.register({
		kind: "exact",
		path: ROUTE,
		handler: async (req, res) => {
			if (req.method === "GET" || req.method === "HEAD") {
				host.start();
				json$1(res, 200, {
					available: host.available,
					scope: host.available ? "desktop" : "harness"
				});
				return;
			}
			if (req.method !== "POST") {
				res.writeHead(405, { allow: "GET, HEAD, POST" });
				res.end();
				return;
			}
			const expectedOrigin = `http://${ctx.webServer.host}:${ctx.webServer.port}`;
			if (req.headers.origin !== expectedOrigin || req.headers["sec-fetch-site"] !== "same-origin") {
				json$1(res, 403, { ok: false });
				return;
			}
			let command;
			try {
				command = await readJson(req);
			} catch {
				json$1(res, 400, { ok: false });
				return;
			}
			if (!isCommand(command)) {
				json$1(res, 400, { ok: false });
				return;
			}
			host.start();
			json$1(res, host.send(command) ? 200 : 503, { ok: host.available });
		}
	});
	const disposeAssets = ctx.webServer.register({
		kind: "prefix",
		path: ASSET_ROUTE,
		handler: (req, res) => {
			if (req.method !== "GET" && req.method !== "HEAD") {
				res.writeHead(405, { allow: "GET, HEAD" });
				res.end();
				return;
			}
			const filename = new URL(req.url ?? "", "http://localhost").pathname.slice(`${ASSET_ROUTE}/`.length);
			const entry = Object.entries(PET_PRESET_FILE_BY_ID).find(([, assetFilename]) => assetFilename === filename);
			if (entry === void 0) {
				res.writeHead(404);
				res.end();
				return;
			}
			const bytes = readFileSync(new URL(`../native/assets/presets/${entry[1]}`, import.meta.url));
			res.writeHead(200, {
				"content-type": "image/png",
				"content-length": bytes.byteLength,
				"cache-control": "public, max-age=31536000, immutable"
			});
			res.end(req.method === "HEAD" ? void 0 : bytes);
		}
	});
	return () => {
		disposeAssets();
		disposeNative();
	};
}
//#endregion
//#region lib/types/animation.js
/** Hatch Pet v1 atlas geometry and semantic animation contract. */
const PET_ATLAS = {
	width: 1536,
	height: 1872,
	columns: 8,
	rows: 9,
	cellWidth: 192,
	cellHeight: 208
};
const PET_ANIMATION_STATES = [
	"idle",
	"running-right",
	"running-left",
	"waving",
	"jumping",
	"failed",
	"waiting",
	"running",
	"review"
];
const PET_ANIMATIONS = {
	idle: {
		row: 0,
		frames: 6,
		durations: [
			280,
			110,
			110,
			140,
			140,
			320
		]
	},
	"running-right": {
		row: 1,
		frames: 8,
		durations: [
			120,
			120,
			120,
			120,
			120,
			120,
			120,
			220
		]
	},
	"running-left": {
		row: 2,
		frames: 8,
		durations: [
			120,
			120,
			120,
			120,
			120,
			120,
			120,
			220
		]
	},
	waving: {
		row: 3,
		frames: 4,
		durations: [
			140,
			140,
			140,
			280
		]
	},
	jumping: {
		row: 4,
		frames: 5,
		durations: [
			140,
			140,
			140,
			140,
			280
		]
	},
	failed: {
		row: 5,
		frames: 8,
		durations: [
			140,
			140,
			140,
			140,
			140,
			140,
			140,
			240
		]
	},
	waiting: {
		row: 6,
		frames: 6,
		durations: [
			150,
			150,
			150,
			150,
			150,
			260
		]
	},
	running: {
		row: 7,
		frames: 6,
		durations: [
			120,
			120,
			120,
			120,
			120,
			220
		]
	},
	review: {
		row: 8,
		frames: 6,
		durations: [
			150,
			150,
			150,
			150,
			150,
			280
		]
	}
};
//#endregion
//#region lib/types/pet-workflow.js
/** Host-owned custom-pet staging, image processing, and model-facing installation tool. */
const DRAFT_ROUTE = "/api/desktop-pet-drafts";
const MAX_BODY_BYTES = 22e5;
const SKILL_URL = new URL("../skills/create-desktop-pet/SKILL.md", import.meta.url);
const SKILL_NAME = "create-desktop-pet";
const DATA_URL = /^data:(image\/(?:png|webp|jpeg|jpg|gif|avif|bmp));base64,([A-Za-z0-9+/=]+)$/u;
function json(res, status, value) {
	res.writeHead(status, {
		"content-type": "application/json; charset=utf-8",
		"cache-control": "no-store"
	});
	res.end(JSON.stringify(value));
}
async function readBody(req) {
	const chunks = [];
	let bytes = 0;
	for await (const value of req) {
		const buffer = Buffer.from(value);
		bytes += buffer.byteLength;
		if (bytes > MAX_BODY_BYTES) throw new RangeError("desktop-pet draft is too large");
		chunks.push(buffer);
	}
	return JSON.parse(Buffer.concat(chunks).toString("utf8"));
}
function stageBody(value) {
	if (value === null || typeof value !== "object") return void 0;
	const row = value;
	return typeof row.id === "string" && /^[0-9a-f-]{20,64}$/iu.test(row.id) && typeof row.sessionId === "string" && row.sessionId.length >= 20 && row.sessionId.length <= 128 && typeof row.name === "string" && row.name.length > 0 && row.name.length <= 180 && typeof row.dataUrl === "string" && DATA_URL.test(row.dataUrl) ? {
		id: row.id,
		sessionId: row.sessionId,
		name: row.name,
		dataUrl: row.dataUrl
	} : void 0;
}
function sameOrigin(ctx, req) {
	return req.headers.origin === `http://${ctx.webServer.host}:${ctx.webServer.port}` && req.headers["sec-fetch-site"] === "same-origin";
}
function cornerBackground(data, width, height) {
	const points = [
		0,
		width - 1,
		(height - 1) * width,
		height * width - 1
	];
	const channels = [
		0,
		1,
		2
	].map((channel) => Math.round(points.reduce((sum, point) => sum + (data[point * 4 + channel] ?? 0), 0) / points.length));
	return [
		channels[0] ?? 0,
		channels[1] ?? 0,
		channels[2] ?? 0
	];
}
function suggestedPetName(sourceName) {
	const stem = sourceName.replace(/\.[^.]+$/u, "").trim();
	if (stem.length === 0 || stem.length > 24 || /^(?:img|image|screenshot|screen\s*shot|wx_camera)[-_\s]/iu.test(stem) || /[0-9a-f]{8}-[0-9a-f-]{20,}/iu.test(stem)) return "自定义桌宠";
	return stem.replace(/[_-]+/gu, " ").slice(0, 24);
}
/** Extract deterministic visual facts a text-only model can use safely. */
async function inspectImage(draft) {
	if (draft.inspection !== void 0) return draft.inspection;
	const metadata = await sharp(draft.source, { animated: false }).metadata();
	const decoded = await sharp(draft.source, { animated: false }).rotate().resize({
		width: 256,
		height: 256,
		fit: "inside",
		withoutEnlargement: true
	}).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
	const { data } = decoded;
	const { width, height } = decoded.info;
	const [br, bg, bb] = cornerBackground(data, width, height);
	const threshold = 1296 * 3;
	let transparentPixels = 0;
	for (let point = 0; point < width * height; point++) if ((data[point * 4 + 3] ?? 255) < 245) transparentPixels++;
	let edgePixels = 0;
	let matchingEdgePixels = 0;
	const inspectEdgePoint = (point) => {
		edgePixels++;
		const offset = point * 4;
		const dr = (data[offset] ?? 0) - br;
		const dg = (data[offset + 1] ?? 0) - bg;
		const db = (data[offset + 2] ?? 0) - bb;
		if (dr * dr + dg * dg + db * db <= threshold) matchingEdgePixels++;
	};
	for (let x = 0; x < width; x++) {
		inspectEdgePoint(x);
		if (height > 1) inspectEdgePoint((height - 1) * width + x);
	}
	for (let y = 1; y < height - 1; y++) {
		inspectEdgePoint(y * width);
		if (width > 1) inspectEdgePoint(y * width + width - 1);
	}
	const hasTransparency = transparentPixels / (width * height) >= .005;
	const edgeBackgroundUniformity = edgePixels === 0 ? 0 : Math.round(matchingEdgePixels / edgePixels * 100);
	const suggestedRemoveBackground = !hasTransparency && edgeBackgroundUniformity >= 70;
	const suggestedBackgroundTolerance = edgeBackgroundUniformity >= 90 ? 40 : edgeBackgroundUniformity >= 70 ? 32 : 24;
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
		suggestedDescription: suggestedName === "自定义桌宠" ? "由你的图片制作的专属桌宠" : `由「${suggestedName}」制作的专属桌宠`
	};
	draft.inspection = inspection;
	return inspection;
}
function disposeDraftTools(draft) {
	draft.disposeTools?.();
	delete draft.disposeTools;
}
const OPENAI_KEY = credentialRef("OPENAI_API_KEY");
const PHASES = [
	[
		0,
		0,
		1
	],
	[
		0,
		-3,
		1.02
	],
	[
		2,
		-5,
		1.035
	],
	[
		0,
		-2,
		1.01
	],
	[
		-2,
		-4,
		1.025
	],
	[
		0,
		1,
		.99
	],
	[
		3,
		-2,
		1.02
	],
	[
		-3,
		0,
		1
	]
];
async function removeChroma(input) {
	const decoded = await sharp(input).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
	const data = Buffer.from(decoded.data);
	for (let offset = 0; offset < data.length; offset += 4) {
		const r = data[offset] ?? 0;
		const g = data[offset + 1] ?? 0;
		const b = data[offset + 2] ?? 0;
		const chroma = (r + b) / 2 - g * 1.25;
		if (r > 175 && b > 145 && chroma > 75) data[offset + 3] = Math.max(0, 255 - Math.round((chroma - 70) * 3.3));
	}
	return sharp(data, { raw: decoded.info }).png().toBuffer();
}
function localPose(state, frame, frames) {
	const phase = frame / frames * Math.PI * 2;
	const wave = Math.sin(phase);
	const bounce = Math.abs(wave);
	if (state === "running-right" || state === "running-left") return {
		x: Math.round(wave * 5),
		y: -Math.round(bounce * 5),
		scaleX: 1.02,
		scaleY: .98 + bounce * .04,
		rotate: wave * 4,
		flip: state === "running-left"
	};
	if (state === "waving") return {
		x: Math.round(wave * 2),
		y: -2,
		scaleX: 1,
		scaleY: 1,
		rotate: wave * 7,
		flip: false
	};
	if (state === "jumping") {
		const progress = frames <= 1 ? 0 : frame / (frames - 1);
		const height = Math.sin(progress * Math.PI);
		return {
			x: 0,
			y: -Math.round(height * 24),
			scaleX: 1 + height * .025,
			scaleY: 1 + height * .04,
			rotate: wave * 2,
			flip: false
		};
	}
	if (state === "failed") return {
		x: -3,
		y: 8 + Math.round(bounce * 2),
		scaleX: 1.04,
		scaleY: .9 + bounce * .025,
		rotate: -8 + wave * 2,
		flip: false
	};
	if (state === "waiting") return {
		x: Math.round(wave * 2),
		y: -Math.round(bounce * 3),
		scaleX: 1 - bounce * .015,
		scaleY: 1 + bounce * .02,
		rotate: wave * 2.5,
		flip: false
	};
	if (state === "running") return {
		x: Math.round(wave * 3),
		y: -Math.round(bounce * 5),
		scaleX: 1.01,
		scaleY: .985 + bounce * .035,
		rotate: wave * 3,
		flip: false
	};
	if (state === "review") return {
		x: 3 + Math.round(wave),
		y: -1 - Math.round(bounce * 2),
		scaleX: .99,
		scaleY: 1.015,
		rotate: 4 + wave * 1.5,
		flip: false
	};
	return {
		x: 0,
		y: -Math.round(bounce * 3),
		scaleX: 1 - bounce * .01,
		scaleY: 1 + bounce * .018,
		rotate: wave * 1.2,
		flip: false
	};
}
function localBackgroundPalette(data, width, height) {
	const bins = /* @__PURE__ */ new Map();
	const band = Math.max(2, Math.round(Math.min(width, height) * .045));
	const add = (x, y) => {
		const offset = (y * width + x) * 4;
		const r = data[offset] ?? 0;
		const g = data[offset + 1] ?? 0;
		const b = data[offset + 2] ?? 0;
		const key = r >> 5 << 6 | g >> 5 << 3 | b >> 5;
		const bin = bins.get(key) ?? {
			count: 0,
			r: 0,
			g: 0,
			b: 0
		};
		bin.count++;
		bin.r += r;
		bin.g += g;
		bin.b += b;
		bins.set(key, bin);
	};
	const outerX = Math.max(1, Math.round(width * .32));
	const outerY = Math.max(1, Math.round(height * .32));
	for (let y = 0; y < band; y++) for (let x = 0; x < width; x++) if (x < outerX || x >= width - outerX) add(x, y);
	for (let x = 0; x < band; x++) for (let y = band; y < outerY; y++) {
		add(x, y);
		if (width - x - 1 !== x) add(width - x - 1, y);
	}
	return [...bins.values()].sort((a, b) => b.count - a.count).slice(0, 18).map((bin) => [
		Math.round(bin.r / bin.count),
		Math.round(bin.g / bin.count),
		Math.round(bin.b / bin.count)
	]);
}
function paletteDistanceSquared(data, point, palette) {
	const offset = point * 4;
	const r = data[offset] ?? 0;
	const g = data[offset + 1] ?? 0;
	const b = data[offset + 2] ?? 0;
	let nearest = Number.POSITIVE_INFINITY;
	for (const [pr, pg, pb] of palette) {
		const dr = r - pr;
		const dg = g - pg;
		const db = b - pb;
		nearest = Math.min(nearest, (dr * dr + dg * dg + db * db) / 3);
	}
	return nearest;
}
function pixelDistanceSquared(data, left, right) {
	const lo = left * 4;
	const ro = right * 4;
	const dr = (data[lo] ?? 0) - (data[ro] ?? 0);
	const dg = (data[lo + 1] ?? 0) - (data[ro + 1] ?? 0);
	const db = (data[lo + 2] ?? 0) - (data[ro + 2] ?? 0);
	return (dr * dr + dg * dg + db * db) / 3;
}
function subjectCentrality(point, width, height) {
	const x = point % width;
	const y = Math.floor(point / width);
	const dx = (x - (width - 1) / 2) / Math.max(1, width * .54);
	const dy = (y - (height - 1) / 2) / Math.max(1, height * .58);
	return Math.max(0, 1 - Math.sqrt(dx * dx + dy * dy));
}
function keepMainSubjectComponent(data, width, height) {
	const labels = new Int32Array(width * height);
	const queue = new Int32Array(width * height);
	const components = [];
	let label = 0;
	for (let start = 0; start < labels.length; start++) {
		if (labels[start] !== 0 || (data[start * 4 + 3] ?? 0) < 32) continue;
		label++;
		let read = 0;
		let write = 0;
		let area = 0;
		let border = 0;
		let centrality = 0;
		labels[start] = label;
		queue[write++] = start;
		while (read < write) {
			const point = queue[read++] ?? 0;
			const x = point % width;
			const y = Math.floor(point / width);
			area++;
			centrality += subjectCentrality(point, width, height);
			if (x === 0 || y === 0 || x + 1 === width || y + 1 === height) border++;
			const visit = (next) => {
				if (labels[next] !== 0 || (data[next * 4 + 3] ?? 0) < 32) return;
				labels[next] = label;
				queue[write++] = next;
			};
			if (x > 0) visit(point - 1);
			if (x + 1 < width) visit(point + 1);
			if (y > 0) visit(point - width);
			if (y + 1 < height) visit(point + width);
		}
		components.push({
			area,
			border,
			centrality: centrality / area
		});
	}
	let selected = 0;
	let bestScore = 0;
	for (let index = 0; index < components.length; index++) {
		const component = components[index];
		if (component === void 0) continue;
		const borderPenalty = 1 / (1 + component.border * 7 / Math.sqrt(component.area));
		const score = component.area * (.42 + component.centrality) * borderPenalty;
		if (score <= bestScore) continue;
		selected = index + 1;
		bestScore = score;
	}
	for (let point = 0; point < labels.length; point++) {
		if (labels[point] === selected) continue;
		const offset = point * 4;
		data[offset] = 0;
		data[offset + 1] = 0;
		data[offset + 2] = 0;
		data[offset + 3] = 0;
	}
}
function clearAdaptiveBackground(data, width, height) {
	const palette = localBackgroundPalette(data, width, height);
	const background = new Uint8Array(width * height);
	const queue = new Int32Array(width * height);
	let read = 0;
	let write = 0;
	const enqueue = (point, parent) => {
		if (background[point] === 1) return;
		const alpha = data[point * 4 + 3] ?? 255;
		const centrality = subjectCentrality(point, width, height);
		const paletteLimit = parent === void 0 ? 44 : 62 - centrality * 20;
		const paletteDistance = paletteDistanceSquared(data, point, palette);
		const followsBackground = parent !== void 0 && pixelDistanceSquared(data, point, parent) <= 484 && paletteDistance <= paletteLimit * paletteLimit;
		if (alpha >= 24 && paletteDistance > 1444 && !followsBackground) return;
		background[point] = 1;
		queue[write++] = point;
	};
	for (let x = 0; x < width; x++) {
		enqueue(x);
		enqueue((height - 1) * width + x);
	}
	for (let y = 1; y < height - 1; y++) {
		enqueue(y * width);
		enqueue(y * width + width - 1);
	}
	while (read < write) {
		const point = queue[read++] ?? 0;
		const x = point % width;
		const y = Math.floor(point / width);
		if (x > 0) enqueue(point - 1, point);
		if (x + 1 < width) enqueue(point + 1, point);
		if (y > 0) enqueue(point - width, point);
		if (y + 1 < height) enqueue(point + width, point);
	}
	for (let point = 0; point < background.length; point++) {
		const offset = point * 4;
		const distance = Math.sqrt(paletteDistanceSquared(data, point, palette));
		const centrality = subjectCentrality(point, width, height);
		if (background[point] === 1 || distance < 24 || centrality < .16 && distance < 48) {
			data[offset] = 0;
			data[offset + 1] = 0;
			data[offset + 2] = 0;
			data[offset + 3] = 0;
		}
	}
	keepMainSubjectComponent(data, width, height);
	const alpha = Buffer.alloc(width * height);
	for (let point = 0; point < alpha.length; point++) alpha[point] = data[point * 4 + 3] ?? 0;
	for (let point = 0; point < alpha.length; point++) {
		if ((alpha[point] ?? 0) < 32) continue;
		const x = point % width;
		const y = Math.floor(point / width);
		let transparentNeighbours = 0;
		if (x > 0 && (alpha[point - 1] ?? 0) < 32) transparentNeighbours++;
		if (x + 1 < width && (alpha[point + 1] ?? 0) < 32) transparentNeighbours++;
		if (y > 0 && (alpha[point - width] ?? 0) < 32) transparentNeighbours++;
		if (y + 1 < height && (alpha[point + width] ?? 0) < 32) transparentNeighbours++;
		if (transparentNeighbours === 0) continue;
		const distance = Math.sqrt(paletteDistanceSquared(data, point, palette));
		data[point * 4 + 3] = distance < 30 ? 0 : Math.min(data[point * 4 + 3] ?? 255, distance < 46 ? 176 : 224);
	}
}
async function prepareLocalSubject(source) {
	const decoded = await sharp(source, { animated: false }).rotate().resize({
		width: 320,
		height: 320,
		fit: "inside"
	}).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
	const data = Buffer.from(decoded.data);
	let hasTransparency = false;
	for (let offset = 3; offset < data.length; offset += 4) if ((data[offset] ?? 255) < 245) {
		hasTransparency = true;
		break;
	}
	if (!hasTransparency) clearAdaptiveBackground(data, decoded.info.width, decoded.info.height);
	else keepMainSubjectComponent(data, decoded.info.width, decoded.info.height);
	return sharp(data, { raw: decoded.info }).trim({
		background: {
			r: 0,
			g: 0,
			b: 0,
			alpha: 0
		},
		threshold: 2
	}).png().toBuffer();
}
async function depthLayer(input) {
	const decoded = await sharp(input).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
	const data = Buffer.alloc(decoded.data.length);
	for (let offset = 0; offset < data.length; offset += 4) {
		data[offset] = 24;
		data[offset + 1] = 35;
		data[offset + 2] = 62;
		data[offset + 3] = Math.round((decoded.data[offset + 3] ?? 0) * .48);
	}
	return sharp(data, { raw: decoded.info }).png().toBuffer();
}
/** Compile one uploaded image into a deterministic nine-state 2.5D Hatch atlas without a remote image model. */
async function composeLocalPetAtlas(source) {
	const subject = await prepareLocalSubject(source);
	const composites = [];
	for (const state of PET_ANIMATION_STATES) {
		const spec = PET_ANIMATIONS[state];
		for (let frame = 0; frame < spec.frames; frame++) {
			const pose = localPose(state, frame, spec.frames);
			let pipeline = sharp(subject).resize({
				width: Math.round(156 * pose.scaleX),
				height: Math.round(176 * pose.scaleY),
				fit: "contain",
				background: {
					r: 0,
					g: 0,
					b: 0,
					alpha: 0
				}
			});
			if (pose.flip) pipeline = pipeline.flop();
			const rendered = await pipeline.rotate(pose.rotate, { background: {
				r: 0,
				g: 0,
				b: 0,
				alpha: 0
			} }).resize({
				width: 174,
				height: 188,
				fit: "inside",
				withoutEnlargement: true
			}).png().toBuffer();
			const metadata = await sharp(rendered).metadata();
			const width = metadata.width;
			const height = metadata.height;
			const left = frame * PET_ATLAS.cellWidth + Math.round((PET_ATLAS.cellWidth - width) / 2 + pose.x);
			const top = state === "jumping" ? spec.row * PET_ATLAS.cellHeight + Math.max(4, Math.round((PET_ATLAS.cellHeight - height) / 2 + pose.y)) : spec.row * PET_ATLAS.cellHeight + Math.round((PET_ATLAS.cellHeight - height) / 2 + pose.y);
			const depth = await depthLayer(rendered);
			composites.push({
				input: depth,
				left: left + 1,
				top: top + 1
			});
			composites.push({
				input: depth,
				left: left + 2,
				top: top + 2
			});
			composites.push({
				input: depth,
				left: left + 3,
				top: top + 3
			});
			composites.push({
				input: rendered,
				left,
				top
			});
		}
	}
	return sharp({ create: {
		width: PET_ATLAS.width,
		height: PET_ATLAS.height,
		channels: 4,
		background: {
			r: 0,
			g: 0,
			b: 0,
			alpha: 0
		}
	} }).composite(composites).png({ compressionLevel: 9 }).toBuffer();
}
/** Deterministically turn a 3x3 semantic pose sheet into Hatch's exact 8x9 atlas. */
async function composeHatchAtlas(poseSheet) {
	const metadata = await sharp(poseSheet).metadata();
	const slotWidth = Math.floor(metadata.width / 3);
	const slotHeight = Math.floor(metadata.height / 3);
	const composites = [];
	for (const state of PET_ANIMATION_STATES) {
		const spec = PET_ANIMATIONS[state];
		const pose = await removeChroma(await sharp(poseSheet).extract({
			left: spec.row % 3 * slotWidth,
			top: Math.floor(spec.row / 3) * slotHeight,
			width: slotWidth,
			height: slotHeight
		}).toBuffer());
		for (let frame = 0; frame < spec.frames; frame++) {
			const [dx, dy, scale] = PHASES[frame] ?? [
				0,
				0,
				1
			];
			const width = Math.round(174 * scale);
			const height = Math.round(188 * scale);
			const rendered = await sharp(pose).trim({
				background: {
					r: 255,
					g: 0,
					b: 255,
					alpha: 0
				},
				threshold: 8
			}).resize({
				width,
				height,
				fit: "contain",
				background: {
					r: 0,
					g: 0,
					b: 0,
					alpha: 0
				}
			}).png().toBuffer();
			composites.push({
				input: rendered,
				left: frame * 192 + Math.round((192 - width) / 2 + dx),
				top: spec.row * 208 + Math.round((208 - height) / 2 + dy)
			});
		}
	}
	return sharp({ create: {
		width: 1536,
		height: 1872,
		channels: 4,
		background: {
			r: 0,
			g: 0,
			b: 0,
			alpha: 0
		}
	} }).composite(composites).png({ compressionLevel: 9 }).toBuffer();
}
/** Reject blank active frames or painted unused cells before a pet can be installed. */
async function validateHatchAtlas(atlas) {
	const metadata = await sharp(atlas).metadata();
	if (metadata.width !== 1536 || metadata.height !== 1872 || metadata.format !== "png" || !metadata.hasAlpha) throw new Error("generated desktop-pet atlas failed Hatch v1 geometry validation");
	const decoded = await sharp(atlas).ensureAlpha().raw().toBuffer();
	for (let offset = 0; offset < decoded.length; offset += 4) {
		if ((decoded[offset + 3] ?? 0) !== 0) continue;
		if ((decoded[offset] ?? 0) !== 0 || (decoded[offset + 1] ?? 0) !== 0 || (decoded[offset + 2] ?? 0) !== 0) throw new Error("generated desktop-pet atlas has RGB residue in fully transparent pixels");
	}
	for (const state of PET_ANIMATION_STATES) {
		const spec = PET_ANIMATIONS[state];
		for (let frame = 0; frame < 8; frame++) {
			const { data } = await sharp(atlas).extract({
				left: frame * 192,
				top: spec.row * 208,
				width: 192,
				height: 208
			}).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
			let opaque = 0;
			for (let offset = 3; offset < data.length; offset += 4) if ((data[offset] ?? 0) >= 32) opaque++;
			if (frame < spec.frames && opaque < 700) throw new Error(`generated desktop-pet atlas has a blank ${state} frame`);
			if (frame >= spec.frames && opaque !== 0) throw new Error(`generated desktop-pet atlas paints an unused ${state} cell`);
		}
	}
}
function poseSheetPrompt() {
	return "Transform the attached character into a polished cute stylized 3D toy desktop pet. Preserve identity, colors, face, proportions and accessories. Output one exact 3 by 3 contact sheet with equal square panels and one centered full-body pose in each. Left-to-right, top-to-bottom: idle breathing; moving right; moving left; friendly waving; joyful jump; tired sad failure; patiently waiting; focused task work; careful review. Keep the same character and camera in all panels. Flat vivid magenta #FF00FF background, generous edge clearance, no text, labels, borders, grid lines, cast shadows, ground plane, cropping or extra characters.";
}
/** Select remote 3D-style generation when configured, otherwise compile a local 2.5D atlas. */
function createPetAtlasGenerator(ctx) {
	return { async generate(source, sourceName) {
		const resolved = await ctx.credentials.resolve(OPENAI_KEY);
		if (resolved === void 0) return {
			atlas: await composeLocalPetAtlas(source),
			renderMode: "local-2.5d"
		};
		const normalized = await sharp(source).rotate().resize({
			width: 1024,
			height: 1024,
			fit: "contain"
		}).png().toBuffer();
		const form = new FormData();
		form.set("model", "gpt-image-2");
		form.set("prompt", poseSheetPrompt());
		form.set("size", "1024x1024");
		form.set("quality", "high");
		form.set("image", new Blob([normalized], { type: "image/png" }), sourceName.replace(/\.[^.]+$/u, ".png"));
		const response = await fetch("https://api.openai.com/v1/images/edits", {
			method: "POST",
			headers: { authorization: `Bearer ${resolved.value}` },
			body: form
		});
		const body = await response.json();
		const encoded = body.data?.[0]?.b64_json;
		if (!response.ok || encoded === void 0) throw new Error(body.error?.message ?? `3D 动作母姿生成失败（${String(response.status)}）`);
		return {
			atlas: await composeHatchAtlas(Buffer.from(encoded, "base64")),
			renderMode: "generated-3d"
		};
	} };
}
/** Register the packaged skill, staging route, and task-scoped inspection/install tools. */
function registerPetWorkflow(ctx, resolveTaskContext = (sessionId) => ctx.agents.get(sessionId)?.ctx, generator = createPetAtlasGenerator(ctx)) {
	const drafts = /* @__PURE__ */ new Map();
	const disposeSkill = ctx.skills.register({
		name: SKILL_NAME,
		description: "Generate a nine-state, multi-frame, 3D-look Hatch v1 desktop pet from a plugin-staged image and install it into the pet list.",
		source: "bundled",
		provider: "desktop-pet-plugin",
		resourceBase: {
			kind: "directory",
			path: fileURLToPath(new URL("../skills/create-desktop-pet/", import.meta.url))
		},
		content: readFileSync(SKILL_URL, "utf8"),
		invocation: {
			modelInvocable: false,
			userInvocable: true
		}
	});
	const inspectTool = defineTool({
		name: "inspect_desktop_pet_draft",
		description: "Inspect one plugin-staged desktop-pet image without sending image content to the text-only model. Returns dimensions, transparency and edge-background analysis plus safe defaults.",
		parameters: { draftId: {
			type: "string",
			required: true,
			description: "Exact draftId from the user message."
		} },
		output: {
			schema: {
				type: "object",
				additionalProperties: false,
				properties: {
					id: {
						type: "string",
						required: true
					},
					sourceName: {
						type: "string",
						required: true
					},
					format: {
						type: "string",
						required: true
					},
					width: {
						type: "integer",
						required: true
					},
					height: {
						type: "integer",
						required: true
					},
					hasTransparency: {
						type: "boolean",
						required: true
					},
					edgeBackgroundUniformity: {
						type: "integer",
						required: true
					},
					suggestedRemoveBackground: {
						type: "boolean",
						required: true
					},
					suggestedBackgroundTolerance: {
						type: "integer",
						required: true
					},
					suggestedName: {
						type: "string",
						required: true
					},
					suggestedDescription: {
						type: "string",
						required: true
					}
				}
			},
			render: (_args, value) => [{
				type: "text",
				text: `已检查 ${value.sourceName}：${String(value.width)}×${String(value.height)} ${value.format}，${value.hasTransparency ? "含透明通道" : "不含透明通道"}，边缘背景一致度 ${String(value.edgeBackgroundUniformity)}%。`
			}]
		},
		execute(args) {
			const draft = drafts.get(args.draftId);
			if (draft === void 0) throw new Error("desktop-pet draft is missing or expired");
			if (draft.status === "processing") throw new Error("desktop-pet draft is already processing");
			return inspectImage(draft);
		}
	});
	const hatchTool = defineTool({
		name: "hatch_desktop_pet_draft",
		description: "Generate a consistent 3D-look nine-state Hatch Pet pose sheet from the staged source and compile it into a validated 72-cell animated atlas.",
		parameters: { draftId: {
			type: "string",
			required: true,
			description: "Exact draftId from the user message."
		} },
		output: {
			schema: {
				type: "object",
				additionalProperties: false,
				properties: {
					id: {
						type: "string",
						required: true
					},
					status: {
						type: "string",
						required: true,
						enum: ["rendered"]
					},
					states: {
						type: "integer",
						required: true
					},
					frames: {
						type: "integer",
						required: true
					},
					renderMode: {
						type: "string",
						required: true,
						enum: ["generated-3d", "local-2.5d"]
					}
				}
			},
			render: (_args, value) => [{
				type: "text",
				text: value.renderMode === "generated-3d" ? "3D 风格动作母姿与 72 格 Hatch 动画图集已生成，正在安装。" : "未配置图像生成服务，已在本地生成 2.5D 多帧 Hatch 动画图集，正在安装。"
			}]
		},
		async execute(args) {
			const draft = drafts.get(args.draftId);
			if (draft === void 0) throw new Error("desktop-pet draft is missing or expired");
			if (draft.inspection === void 0) throw new Error("desktop-pet draft must be inspected before hatching");
			if (draft.atlas !== void 0 && draft.renderMode !== void 0) return {
				id: draft.id,
				status: "rendered",
				states: 9,
				frames: 57,
				renderMode: draft.renderMode
			};
			if (draft.status === "processing") throw new Error("desktop-pet draft is already processing");
			draft.status = "processing";
			try {
				const generated = await generator.generate(draft.source, draft.sourceName);
				draft.atlas = generated.atlas;
				draft.renderMode = generated.renderMode;
				await validateHatchAtlas(draft.atlas);
				draft.status = "rendered";
				delete draft.error;
				return {
					id: draft.id,
					status: "rendered",
					states: 9,
					frames: 57,
					renderMode: generated.renderMode
				};
			} catch (error) {
				draft.status = "failed";
				draft.error = error instanceof Error ? error.message : String(error);
				throw error;
			}
		}
	});
	const installTool = defineTool({
		name: "install_desktop_pet",
		description: "Install a rendered Hatch v1 animated desktop pet after inspect_desktop_pet_draft and hatch_desktop_pet_draft.",
		parameters: {
			draftId: {
				type: "string",
				required: true,
				description: "Exact draftId from the user message."
			},
			name: {
				type: "string",
				required: true,
				description: "Concise display name for the pet."
			},
			description: {
				type: "string",
				required: true,
				description: "One-line description shown in the pet list."
			},
			defaultSize: {
				type: "integer",
				required: true,
				description: "Default rendered size from 56 to 120 pixels."
			},
			motion: {
				type: "string",
				required: true,
				enum: [
					"system",
					"full",
					"still"
				],
				description: "Default motion preference."
			}
		},
		output: {
			schema: {
				type: "object",
				additionalProperties: false,
				properties: {
					id: {
						type: "string",
						required: true
					},
					name: {
						type: "string",
						required: true
					},
					status: {
						type: "string",
						required: true,
						enum: ["ready"]
					},
					size: {
						type: "integer",
						required: true
					},
					motion: {
						type: "string",
						required: true,
						enum: [
							"system",
							"full",
							"still"
						]
					},
					renderMode: {
						type: "string",
						required: true,
						enum: ["generated-3d", "local-2.5d"]
					}
				}
			},
			render: (_args, value) => [{
				type: "text",
				text: `桌宠「${value.name}」已制作并安装（${value.renderMode === "generated-3d" ? "3D 风格生成" : "本地 2.5D"}），正在回流到桌宠列表。`
			}]
		},
		execute(args) {
			const draft = drafts.get(args.draftId);
			if (draft === void 0) throw new Error("desktop-pet draft is missing or expired");
			if (draft.status === "processing") throw new Error("desktop-pet draft is already processing");
			if (draft.status === "ready" && draft.result !== void 0) return Promise.resolve({
				id: draft.result.id,
				name: draft.result.name,
				status: "ready",
				size: draft.result.size,
				motion: draft.result.motion,
				renderMode: draft.result.renderMode
			});
			if (draft.inspection === void 0 || draft.atlas === void 0 || draft.renderMode === void 0 || draft.status !== "rendered") throw new Error("desktop-pet draft must be inspected and hatched before installation");
			const size = Math.min(120, Math.max(56, Math.round(args.defaultSize)));
			draft.status = "processing";
			try {
				const result = {
					id: draft.id,
					name: args.name.trim().slice(0, 40) || draft.sourceName,
					description: args.description.trim().slice(0, 120),
					spritesheetDataUrl: `data:image/png;base64,${draft.atlas.toString("base64")}`,
					size,
					motion: args.motion,
					renderMode: draft.renderMode
				};
				draft.result = result;
				draft.status = "ready";
				queueMicrotask(() => {
					disposeDraftTools(draft);
				});
				return Promise.resolve({
					id: result.id,
					name: result.name,
					status: "ready",
					size,
					motion: result.motion,
					renderMode: result.renderMode
				});
			} catch (error) {
				draft.status = "failed";
				draft.error = error instanceof Error ? error.message : String(error);
				queueMicrotask(() => {
					disposeDraftTools(draft);
				});
				throw error;
			}
		}
	});
	const disposeRoute = ctx.webServer.register({
		kind: "exact",
		path: DRAFT_ROUTE,
		handler: async (req, res) => {
			if (req.method === "GET" || req.method === "HEAD") {
				const id = new URL(req.url ?? "", "http://localhost").searchParams.get("id");
				const draft = id === null ? void 0 : drafts.get(id);
				if (draft === void 0) {
					json(res, 404, { status: "missing" });
					return;
				}
				json(res, 200, {
					id: draft.id,
					status: draft.status,
					...draft.result === void 0 ? {} : { result: draft.result },
					...draft.error === void 0 ? {} : { error: draft.error }
				});
				return;
			}
			if (req.method !== "POST") {
				res.writeHead(405, { allow: "GET, HEAD, POST" });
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
			} catch {
				parsed = void 0;
			}
			if (parsed === void 0) {
				json(res, 400, { ok: false });
				return;
			}
			const match = DATA_URL.exec(parsed.dataUrl);
			if (match === null) {
				json(res, 400, { ok: false });
				return;
			}
			const source = Buffer.from(match[2] ?? "", "base64");
			if (source.byteLength === 0 || source.byteLength > 1572864) {
				json(res, 413, { ok: false });
				return;
			}
			const taskContext = resolveTaskContext(parsed.sessionId);
			if (taskContext === void 0) {
				json(res, 409, {
					ok: false,
					error: "desktop-pet task session is unavailable"
				});
				return;
			}
			const previous = drafts.get(parsed.id);
			if (previous !== void 0) disposeDraftTools(previous);
			const draft = {
				id: parsed.id,
				sourceName: parsed.name,
				mediaType: match[1] ?? "image/png",
				source,
				status: "staged"
			};
			drafts.set(parsed.id, draft);
			const toolDisposers = [taskContext.tools.register(inspectTool)];
			try {
				toolDisposers.push(taskContext.tools.register(hatchTool));
				toolDisposers.push(taskContext.tools.register(installTool));
				draft.disposeTools = () => {
					for (const dispose of toolDisposers.reverse()) dispose();
				};
			} catch (error) {
				for (const dispose of toolDisposers.reverse()) dispose();
				drafts.delete(parsed.id);
				throw error;
			}
			json(res, 201, {
				ok: true,
				id: parsed.id,
				status: "staged"
			});
		}
	});
	return () => {
		disposeRoute();
		disposeSkill();
		for (const draft of drafts.values()) disposeDraftTools(draft);
		drafts.clear();
	};
}
//#endregion
//#region lib/types/index.js
/** Host half for the desktop-pet plugin and its optional macOS companion. */
const inject = [
	"agents",
	"credentials",
	"webServer",
	"skills",
	"tools"
];
/** Own the native helper and same-origin browser bridge for this Host fiber. */
function apply(ctx) {
	const native = new NativePetHost(ctx);
	ctx.effect(() => {
		native.start();
		const disposeRoute = registerNativePetRoute(ctx, native);
		const disposeWorkflow = registerPetWorkflow(ctx);
		return () => {
			disposeWorkflow();
			disposeRoute();
			native.dispose();
		};
	}, "ui-pet: native desktop companion");
}
//#endregion
export { apply, inject };
