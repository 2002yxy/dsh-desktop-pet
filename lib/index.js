import { Buffer } from "node:buffer";
import { spawn } from "node:child_process";
import { accessSync, constants, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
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
	"yellow-heart": "yellow-heart.png",
	"whale-yellow-hug": "whale-yellow-hug.png",
	"whale-thinking": "whale-thinking.png",
	"whale-white-hug": "whale-white-hug.png"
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
const DEFAULT_ARTWORK = fileURLToPath(new URL("../native/assets/deepseek-whale.svg", import.meta.url));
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
	return row.type === "state" && typeof row.enabled === "boolean" && typeof row.size === "number" && row.size >= 56 && row.size <= 120 && (row.motion === "system" || row.motion === "full" || row.motion === "still") && (row.activity === "idle" || row.activity === "running" || row.activity === "attention" || row.activity === "completed") && Number.isSafeInteger(row.activityCount) && isPetPresetId(row.presetId) && (row.customImageDataUrl === void 0 || typeof row.customImageDataUrl === "string" && /^data:image\/(?:png|webp|jpeg|jpg|gif|avif|bmp);base64,/u.test(row.customImageDataUrl));
}
function isCommand(value) {
	return isState(value) || value !== null && typeof value === "object" && value.type === "reset-position";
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
			accessSync(DEFAULT_ARTWORK, constants.R_OK);
			accessSync(PRESET_DIRECTORY, constants.R_OK);
		} catch {
			this.ctx.logger.warn("desktop-pet: native macOS companion is not built; using the in-Harness fallback");
			return;
		}
		const child = spawn(EXECUTABLE, [
			"--artwork",
			DEFAULT_ARTWORK,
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
/** Remove only background-colored pixels connected to an image edge. */
function isolateEdgeBackground(data, width, height, tolerance) {
	const output = Buffer.from(data);
	const [br, bg, bb] = cornerBackground(output, width, height);
	const seen = new Uint8Array(width * height);
	const queue = new Int32Array(width * height);
	let head = 0;
	let tail = 0;
	const add = (point) => {
		if (seen[point] !== 0) return;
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
		if (dr * dr + dg * dg + db * db > threshold) continue;
		output[offset + 3] = 0;
		const x = point % width;
		const y = Math.floor(point / width);
		if (x > 0) add(point - 1);
		if (x + 1 < width) add(point + 1);
		if (y > 0) add(point - width);
		if (y + 1 < height) add(point + width);
	}
	return output;
}
async function processImage(source, removeBackground, tolerance) {
	const decoded = await sharp(source, { animated: false }).rotate().resize({
		width: 640,
		height: 640,
		fit: "inside",
		withoutEnlargement: true
	}).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
	return sharp(removeBackground ? isolateEdgeBackground(decoded.data, decoded.info.width, decoded.info.height, tolerance) : decoded.data, { raw: {
		width: decoded.info.width,
		height: decoded.info.height,
		channels: 4
	} }).trim({
		background: {
			r: 0,
			g: 0,
			b: 0,
			alpha: 0
		},
		threshold: 2
	}).resize({
		width: 448,
		height: 448,
		fit: "inside",
		withoutEnlargement: true
	}).extend({
		top: 32,
		bottom: 32,
		left: 32,
		right: 32,
		background: {
			r: 0,
			g: 0,
			b: 0,
			alpha: 0
		}
	}).resize({
		width: 512,
		height: 512,
		fit: "contain",
		background: {
			r: 0,
			g: 0,
			b: 0,
			alpha: 0
		}
	}).png({ compressionLevel: 9 }).toBuffer();
}
/** Register the packaged skill, staging route, and task-scoped inspection/install tools. */
function registerPetWorkflow(ctx, resolveTaskContext = (sessionId) => ctx.agents.get(sessionId)?.ctx) {
	const drafts = /* @__PURE__ */ new Map();
	const disposeSkill = ctx.skills.register({
		name: SKILL_NAME,
		description: "Process a plugin-staged character image into a transparent, normalized, configurable DeepSeek Harness desktop pet and install it into the pet list.",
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
		async execute(args) {
			const draft = drafts.get(args.draftId);
			if (draft === void 0) throw new Error("desktop-pet draft is missing or expired");
			if (draft.status === "processing") throw new Error("desktop-pet draft is already processing");
			return inspectImage(draft);
		}
	});
	const installTool = defineTool({
		name: "install_desktop_pet",
		description: "Finalize one staged desktop-pet draft after inspect_desktop_pet_draft. This processes and installs the pet so it flows back into the Desktop Pet list.",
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
			removeBackground: {
				type: "boolean",
				required: true,
				description: "Remove the edge-connected background before normalization."
			},
			backgroundTolerance: {
				type: "integer",
				required: true,
				description: "Background color tolerance from 12 to 96."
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
					}
				}
			},
			render: (_args, value) => [{
				type: "text",
				text: `桌宠「${value.name}」已制作并安装，正在回流到桌宠列表。`
			}]
		},
		async execute(args) {
			const draft = drafts.get(args.draftId);
			if (draft === void 0) throw new Error("desktop-pet draft is missing or expired");
			if (draft.status === "processing") throw new Error("desktop-pet draft is already processing");
			if (draft.status === "ready" && draft.result !== void 0) return {
				id: draft.result.id,
				name: draft.result.name,
				status: "ready",
				size: draft.result.size,
				motion: draft.result.motion
			};
			if (draft.inspection === void 0) throw new Error("desktop-pet draft must be inspected before installation");
			const size = Math.min(120, Math.max(56, Math.round(args.defaultSize)));
			const tolerance = Math.min(96, Math.max(12, Math.round(args.backgroundTolerance)));
			draft.status = "processing";
			try {
				const png = await processImage(draft.source, args.removeBackground, tolerance);
				const result = {
					id: draft.id,
					name: args.name.trim().slice(0, 40) || draft.sourceName,
					description: args.description.trim().slice(0, 120),
					dataUrl: `data:image/png;base64,${png.toString("base64")}`,
					size,
					motion: args.motion
				};
				draft.result = result;
				draft.status = "ready";
				queueMicrotask(() => {
					disposeDraftTools(draft);
				});
				return {
					id: result.id,
					name: result.name,
					status: "ready",
					size,
					motion: result.motion
				};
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
			const disposeInspect = taskContext.tools.register(inspectTool);
			try {
				const disposeInstall = taskContext.tools.register(installTool);
				draft.disposeTools = () => {
					disposeInstall();
					disposeInspect();
				};
			} catch (error) {
				disposeInspect();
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
