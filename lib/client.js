window.__ModuleLoader__.load({
	id: "dsh-desktop-pet",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
		Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
		let react = require("react");
		let _deepseek_ai_dsh_client_ui_primitives = require("@deepseek-ai/dsh-client-ui-primitives");
		let react_jsx_runtime = require("react/jsx-runtime");
		let _deepseek_ai_dsh_client_runtime_client = require("@deepseek-ai/dsh-client-runtime/client");
		//#region src/client/locales.ts
		const zh = {
			tab: "桌宠",
			petLabel: "DeepSeek 桌宠",
			activityLabel: "查看桌宠任务动态",
			trayTitle: "任务动态",
			trayEmpty: "小鲸鱼正在待命",
			statusIdle: "待命",
			statusRunning: "正在工作",
			statusAttention: "需要你处理",
			statusCompleted: "任务已完成",
			settingsTitle: "桌宠",
			enabled: "显示桌宠",
			petSettings: "设置",
			select: "选择",
			selected: "已选择",
			close: "关闭",
			done: "完成",
			defaultWhale: "deepseek",
			defaultWhaleDescription: "DeepSeek 的经典小鲸鱼",
			presetTitle: "预置角色",
			presetHint: "选择后会立即同步到桌面悬浮窗；所有角色均为透明背景。",
			presetNailong: "奶龙",
			presetNailongDescription: "温暖陪伴的黄色小伙伴",
			presetNaihuang: "奶黄",
			presetNaihuangDescription: "和小鲸鱼一起贴贴",
			presetJinglong: "鲸龙",
			presetJinglongDescription: "思考时也陪在你身边",
			presetNaijing: "奶鲸",
			presetNaijingDescription: "软乎乎的拥抱组合",
			customPet: "自定义桌宠",
			customize: "自定义",
			uploadTitle: "上传自定义桌宠",
			customHint: "上传 PNG、JPG、WebP、GIF、AVIF 或 BMP；最大 1.5 MB。",
			chooseImage: "点击选择图片",
			uploadFormats: "PNG / JPG / WebP / GIF 等 · 最大 1.5 MB",
			upload: "上传图片",
			replace: "更换图片",
			makePet: "制作桌宠",
			creating: "制作中…",
			creatingDescription: "等待你在新任务中确认并发送",
			failed: "制作失败",
			creationFailed: "无法创建桌宠制作任务，请重试",
			restored: "已恢复 deepseek",
			uploaded: "自定义桌宠已保存",
			invalidType: "支持 PNG、JPG、WebP、GIF、AVIF 或 BMP 图片",
			tooLarge: "图片不能超过 1.5 MB",
			invalidFile: "图片内容与格式不匹配",
			readFailed: "图片读取失败，请重试",
			resetPet: "恢复 deepseek",
			size: "桌宠大小",
			sizeValue: "{size} 像素",
			motion: "动态效果",
			motionSystem: "跟随系统",
			motionFull: "始终开启",
			motionStill: "关闭动态"
		};
		const en = {
			tab: "Desktop Pet",
			petLabel: "DeepSeek desktop pet",
			activityLabel: "View desktop-pet activity",
			trayTitle: "Activity",
			trayEmpty: "The whale is standing by",
			statusIdle: "Standing by",
			statusRunning: "Working",
			statusAttention: "Needs your input",
			statusCompleted: "Task completed",
			settingsTitle: "Desktop Pet",
			enabled: "Show desktop pet",
			petSettings: "Settings",
			select: "Select",
			selected: "Selected",
			close: "Close",
			done: "Done",
			defaultWhale: "deepseek",
			defaultWhaleDescription: "The classic DeepSeek whale",
			presetTitle: "Built-in characters",
			presetHint: "Selections sync instantly to the desktop overlay; every character has a transparent background.",
			presetNailong: "Nailong",
			presetNailongDescription: "A warm yellow companion",
			presetNaihuang: "Naihuang",
			presetNaihuangDescription: "A friendly whale hug",
			presetJinglong: "Jinglong",
			presetJinglongDescription: "A thoughtful desk companion",
			presetNaijing: "Naijing",
			presetNaijingDescription: "A soft and cheerful pair",
			customPet: "Custom pet",
			customize: "Customize",
			uploadTitle: "Upload a custom pet",
			customHint: "Upload a PNG, JPG, WebP, GIF, AVIF, or BMP. Maximum 1.5 MB.",
			chooseImage: "Choose an image",
			uploadFormats: "PNG / JPG / WebP / GIF and more · up to 1.5 MB",
			upload: "Upload image",
			replace: "Replace image",
			makePet: "Create pet",
			creating: "Creating…",
			creatingDescription: "Waiting for you to review and send the new task",
			failed: "Creation failed",
			creationFailed: "Could not create the desktop-pet task; try again",
			restored: "Restored deepseek",
			uploaded: "Custom pet saved",
			invalidType: "PNG, JPG, WebP, GIF, AVIF, and BMP images are supported",
			tooLarge: "The image must be 1.5 MB or smaller",
			invalidFile: "The image content does not match its format",
			readFailed: "Could not read the image; try again",
			resetPet: "Restore deepseek",
			size: "Pet size",
			sizeValue: "{size} pixels",
			motion: "Motion",
			motionSystem: "Follow system",
			motionFull: "Always on",
			motionStill: "No motion"
		};
		//#endregion
		//#region src/presets.ts
		const DEFAULT_PET_PRESET_ID = "deepseek-whale";
		const PET_PRESET_FILE_BY_ID = {
			"yellow-heart": "yellow-heart.png",
			"whale-yellow-hug": "whale-yellow-hug.png",
			"whale-thinking": "whale-thinking.png",
			"whale-white-hug": "whale-white-hug.png"
		};
		/** Same-origin URL used by browser previews and the in-Harness fallback. */
		function petPresetAssetUrl(id) {
			if (id === "deepseek-whale") return void 0;
			return `/api/desktop-pet-assets/${PET_PRESET_FILE_BY_ID[id]}`;
		}
		//#endregion
		//#region \0dsh-css:dsh-desktop-pet/src/client/PetVisual.module.css.mjs
		const css$3 = "._8_1o6G_whale{color:currentColor;display:block}._8_1o6G_raster{object-fit:contain;user-select:none;pointer-events:none;width:92%;height:92%;display:block}";
		const tagId$3 = "dsh-desktop-pet/PetVisual.module.css";
		if (typeof document !== "undefined" && document.querySelector("style[data-plugin-css=" + JSON.stringify(tagId$3) + "]") === null) {
			const tag = document.createElement("style");
			tag.dataset.plugin = "dsh-desktop-pet";
			tag.dataset.pluginCss = tagId$3;
			tag.textContent = css$3;
			document.head.appendChild(tag);
		}
		var PetVisual_module_css_default = {
			"whale": "_8_1o6G_whale",
			"raster": "_8_1o6G_raster"
		};
		//#endregion
		//#region src/client/PetVisual.tsx
		/** Render the exact shipped DeepSeek whale mark or the user's validated raster. */
		function PetVisual({ customImage, presetId = DEFAULT_PET_PRESET_ID, size }) {
			const artworkSize = Math.round(size * .62);
			if (customImage !== void 0) return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("img", {
				className: PetVisual_module_css_default.raster,
				src: customImage.dataUrl,
				alt: ""
			});
			const presetUrl = petPresetAssetUrl(presetId);
			return presetUrl === void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.FishLogo, {
				className: PetVisual_module_css_default.whale,
				size: artworkSize
			}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("img", {
				className: PetVisual_module_css_default.raster,
				src: presetUrl,
				alt: ""
			});
		}
		//#endregion
		//#region src/client/native-bridge.ts
		const ENDPOINT$1 = "/api/desktop-pet-native";
		/** Detect whether this Harness host owns an OS-level desktop-pet window. */
		async function detectNativePet() {
			try {
				const response = await fetch(ENDPOINT$1, {
					cache: "no-store",
					credentials: "same-origin"
				});
				if (!response.ok) return {
					available: false,
					scope: "harness"
				};
				const body = await response.json();
				return body.available === true && body.scope === "desktop" ? {
					available: true,
					scope: "desktop"
				} : {
					available: false,
					scope: "harness"
				};
			} catch {
				return {
					available: false,
					scope: "harness"
				};
			}
		}
		/** Send one bounded preference/status snapshot to the native companion. */
		async function syncNativePet(command) {
			try {
				return (await fetch(ENDPOINT$1, {
					method: "POST",
					cache: "no-store",
					credentials: "same-origin",
					headers: { "content-type": "application/json" },
					body: JSON.stringify(command)
				})).ok;
			} catch {
				return false;
			}
		}
		//#endregion
		//#region src/client/pet-workflow.ts
		const ENDPOINT = "/api/desktop-pet-drafts";
		/** Stage validated source bytes under an unguessable id before opening the task draft. */
		async function stagePetSource(id, sessionId, image) {
			const response = await fetch(ENDPOINT, {
				method: "POST",
				cache: "no-store",
				credentials: "same-origin",
				headers: { "content-type": "application/json" },
				body: JSON.stringify({
					id,
					sessionId,
					name: image.name,
					dataUrl: image.dataUrl
				})
			});
			if (!response.ok) throw new Error(`desktop-pet source staging failed (${response.status})`);
		}
		/** Read one task-owned draft and narrow its install result for the persisted pet store. */
		async function readPetDraft(id) {
			const response = await fetch(`${ENDPOINT}?id=${encodeURIComponent(id)}`, {
				cache: "no-store",
				credentials: "same-origin"
			});
			if (response.status === 404) return { status: "failed" };
			if (!response.ok) return { status: "pending" };
			const body = await response.json();
			if (body.status === "failed") return {
				status: "failed",
				...body.error === void 0 ? {} : { error: body.error }
			};
			const result = body.result;
			if (body.status !== "ready" || result === void 0 || result.id !== id || typeof result.name !== "string" || typeof result.description !== "string" || typeof result.dataUrl !== "string" || typeof result.size !== "number" || result.motion !== "system" && result.motion !== "full" && result.motion !== "still") return { status: "pending" };
			return {
				status: "ready",
				pet: {
					id,
					name: result.name,
					description: result.description,
					image: {
						name: `${result.name}.png`,
						dataUrl: result.dataUrl
					},
					status: "ready",
					size: result.size,
					motion: result.motion
				}
			};
		}
		//#endregion
		//#region src/client/session-state.ts
		const rank = (session) => {
			if (session.pendingInteraction !== void 0) return 3;
			if (session.completed === true) return 2;
			if (session.running) return 1;
			return 0;
		};
		/** Fold the session list into the pet's priority queue and visible state. */
		function petActivityOf(state) {
			const sessions = state.ids.map((id) => state.byId[id]).filter((session) => session !== void 0 && rank(session) > 0).sort((left, right) => rank(right) - rank(left) || right.updatedAt - left.updatedAt);
			const target = sessions[0];
			return {
				status: target?.pendingInteraction !== void 0 ? "attention" : target?.completed === true ? "completed" : target?.running === true ? "running" : "idle",
				target,
				sessions
			};
		}
		/** Return the localized key for one activity state. */
		function statusLocaleKey(status) {
			switch (status) {
				case "attention": return "statusAttention";
				case "completed": return "statusCompleted";
				case "running": return "statusRunning";
				case "idle": return "statusIdle";
			}
		}
		//#endregion
		//#region \0dsh-css:dsh-desktop-pet/src/client/PetOverlay.module.css.mjs
		const css$2 = ".qVcUga_root{position:absolute;inset:0;pointer-events:none!important}.qVcUga_anchor{width:var(--dsh-pet-size);height:var(--dsh-pet-size);pointer-events:none;color:var(--dsw-alias-label-primary);z-index:1;position:absolute;transform:translate(-50%,-50%)}.qVcUga_petCluster{pointer-events:auto;width:100%;height:100%;filter:drop-shadow(0 5px 10px color-mix(in srgb, var(--dsw-alias-label-primary) 14%, transparent));position:relative}.qVcUga_pet{width:100%;height:100%;color:inherit;cursor:grab;touch-action:none;-webkit-tap-highlight-color:transparent;transform-origin:50% 62%;background:0 0;border:0;justify-content:center;align-items:center;padding:0;transition:transform .2s cubic-bezier(.2,.8,.2,1);display:flex}.qVcUga_pet:hover{animation:1.45s ease-in-out infinite qVcUga_pet-hover}.qVcUga_pet:active{cursor:grabbing}.qVcUga_petCluster[data-drag-direction=left] .qVcUga_pet,.qVcUga_petCluster[data-drag-direction=right] .qVcUga_pet{transition-duration:80ms;animation:none}.qVcUga_petCluster[data-drag-direction=left] .qVcUga_pet{transform:translate(-4px,-2px)rotate(-9deg)scaleX(1.08)scaleY(.94)}.qVcUga_petCluster[data-drag-direction=right] .qVcUga_pet{transform:translate(4px,-2px)rotate(9deg)scaleX(1.08)scaleY(.94)}.qVcUga_petCluster[data-motion=still] .qVcUga_pet:hover,.qVcUga_petCluster[data-motion=still][data-drag-direction] .qVcUga_pet{animation:none;transform:none}.qVcUga_activity:focus-visible,.qVcUga_sessions button:focus-visible{outline:2px solid var(--dsw-alias-state-business-primary);outline-offset:2px}.qVcUga_pet:focus-visible{outline:none}.qVcUga_artwork{transform-origin:50% 60%;justify-content:center;align-items:center;width:100%;height:100%;display:flex}.qVcUga_activity{z-index:2;border:2px solid var(--dsw-alias-bg-base);background:var(--dsw-alias-state-business-primary);min-width:24px;height:24px;color:var(--dsw-alias-label-primary-foreground);box-shadow:var(--dsw-shadow-lv1);font:inherit;cursor:pointer;border-radius:999px;justify-content:center;align-items:center;padding:0 6px;font-size:11px;font-weight:600;display:inline-flex;position:absolute;top:-3px;right:-3px}.qVcUga_petCluster[data-status=attention] .qVcUga_activity{background:var(--dsw-alias-state-warn-primary)}.qVcUga_petCluster[data-status=completed] .qVcUga_activity{background:var(--dsw-alias-state-success-primary)}.qVcUga_petCluster[data-status=idle] .qVcUga_artwork{animation:4.8s ease-in-out infinite qVcUga_pet-float}.qVcUga_petCluster[data-status=running] .qVcUga_artwork{animation:1.35s ease-in-out infinite qVcUga_pet-swim}.qVcUga_petCluster[data-status=attention] .qVcUga_artwork{animation:.78s ease-in-out infinite qVcUga_pet-attention}.qVcUga_petCluster[data-status=completed] .qVcUga_artwork{animation:1.15s ease-in-out 2 qVcUga_pet-celebrate}.qVcUga_petCluster[data-motion=still] .qVcUga_artwork{animation:none}.qVcUga_tray{--dsh-scrollbar-thumb:var(--dsw-alias-scrollbar-bg-l2);--dsh-scrollbar-thumb-hover:var(--dsw-alias-scrollbar-hover-l2);border:1px solid var(--dsw-alias-border-l2-darkmode-thin);background:var(--dsw-alias-bg-layer-3);width:min(288px,100vw - 32px);box-shadow:var(--dsw-shadow-lv2);color:var(--dsw-alias-label-primary);pointer-events:auto;border-radius:14px;position:absolute;overflow:hidden}.qVcUga_anchor[data-vertical=top] .qVcUga_tray{bottom:calc(100% + 10px);right:0}.qVcUga_anchor[data-vertical=bottom] .qVcUga_tray{top:calc(100% + 10px)}.qVcUga_anchor[data-horizontal=right] .qVcUga_tray{right:0}.qVcUga_anchor[data-horizontal=left] .qVcUga_tray{left:0}.qVcUga_trayHeader{border-bottom:1px solid var(--dsw-alias-border-l2);justify-content:space-between;align-items:center;gap:12px;padding:12px 14px 10px;display:flex}.qVcUga_trayHeader strong{font-size:13px;line-height:20px}.qVcUga_trayHeader span{background:var(--dsw-alias-bg-layer-1);min-width:20px;color:var(--dsw-alias-label-tertiary);text-align:center;border-radius:999px;padding:1px 6px;font-size:11px}.qVcUga_sessions{max-height:244px;margin:0;padding:6px;list-style:none;overflow-y:auto}.qVcUga_sessions li,.qVcUga_sessions button{width:100%}.qVcUga_sessions button{color:inherit;font:inherit;text-align:left;cursor:pointer;background:0 0;border:0;border-radius:9px;align-items:center;gap:10px;padding:9px 10px;display:flex}.qVcUga_sessions button:hover{background:var(--dsw-alias-interactive-bg-hover)}.qVcUga_sessionDot{background:var(--dsw-alias-state-business-primary);border-radius:999px;flex:none;width:8px;height:8px}.qVcUga_sessionDot[data-status=attention]{background:var(--dsw-alias-state-warn-primary)}.qVcUga_sessionDot[data-status=completed]{background:var(--dsw-alias-state-success-primary)}.qVcUga_sessionText{flex-direction:column;flex:1;gap:1px;min-width:0;display:flex}.qVcUga_sessionText strong{text-overflow:ellipsis;white-space:nowrap;font-size:13px;font-weight:500;line-height:19px;overflow:hidden}.qVcUga_sessionText span,.qVcUga_empty{color:var(--dsw-alias-label-tertiary);font-size:11px;line-height:17px}.qVcUga_empty{text-align:center;margin:0;padding:18px 14px}@keyframes qVcUga_pet-float{0%,to{transform:translateY(1px)rotate(-1deg)}50%{transform:translateY(-5px)rotate(1deg)}}@keyframes qVcUga_pet-swim{0%,to{transform:translate(-2px)rotate(-3deg)}50%{transform:translate(3px)rotate(3deg)}}@keyframes qVcUga_pet-attention{0%,to{transform:translateY(0)rotate(0)}38%{transform:translateY(-7px)rotate(-4deg)}62%{transform:translateY(-2px)rotate(4deg)}}@keyframes qVcUga_pet-celebrate{0%,to{transform:scale(1)rotate(0)}35%{transform:scale(1.1)rotate(-6deg)}68%{transform:scale(1.04)rotate(6deg)}}@keyframes qVcUga_pet-hover{0%,to{transform:translateY(-2px)scale(1.055)rotate(0)}35%{transform:translateY(-4px)scale(1.08)rotate(-2.5deg)}68%{transform:translateY(-2px)scale(1.065)rotate(2deg)}}@media (prefers-reduced-motion:reduce){.qVcUga_petCluster[data-motion=system] .qVcUga_artwork,.qVcUga_petCluster[data-motion=system] .qVcUga_pet{animation:none;transform:none}}";
		const tagId$2 = "dsh-desktop-pet/PetOverlay.module.css";
		if (typeof document !== "undefined" && document.querySelector("style[data-plugin-css=" + JSON.stringify(tagId$2) + "]") === null) {
			const tag = document.createElement("style");
			tag.dataset.plugin = "dsh-desktop-pet";
			tag.dataset.pluginCss = tagId$2;
			tag.textContent = css$2;
			document.head.appendChild(tag);
		}
		var PetOverlay_module_css_default = {
			"pet-celebrate": "qVcUga_pet-celebrate",
			"pet-float": "qVcUga_pet-float",
			"anchor": "qVcUga_anchor",
			"pet-attention": "qVcUga_pet-attention",
			"trayHeader": "qVcUga_trayHeader",
			"sessionDot": "qVcUga_sessionDot",
			"pet-hover": "qVcUga_pet-hover",
			"activity": "qVcUga_activity",
			"pet-swim": "qVcUga_pet-swim",
			"pet": "qVcUga_pet",
			"sessionText": "qVcUga_sessionText",
			"artwork": "qVcUga_artwork",
			"tray": "qVcUga_tray",
			"empty": "qVcUga_empty",
			"petCluster": "qVcUga_petCluster",
			"root": "qVcUga_root",
			"sessions": "qVcUga_sessions"
		};
		//#endregion
		//#region src/client/PetOverlay.tsx
		function rowStatus(session) {
			if (session.pendingInteraction !== void 0) return "attention";
			if (session.completed === true) return "completed";
			return session.running ? "running" : "idle";
		}
		/** Frame-wide draggable desktop pet and its compact task tray. */
		function PetOverlay({ actions, openSession, t, useSessions, useStore }) {
			const rootRef = (0, react.useRef)(null);
			const movedRef = (0, react.useRef)(false);
			const dragRef = (0, react.useRef)();
			const stopDragListenersRef = (0, react.useRef)(() => void 0);
			const sessions = useSessions((state) => state);
			const activity = (0, react.useMemo)(() => petActivityOf(sessions), [sessions]);
			const settings = useStore((state) => state);
			const [drag, setDrag] = (0, react.useState)();
			const [dragDirection, setDragDirection] = (0, react.useState)();
			const [trayOpen, setTrayOpen] = (0, react.useState)(false);
			const [nativeMode, setNativeMode] = (0, react.useState)("checking");
			const position = drag ?? {
				x: settings.x,
				y: settings.y
			};
			(0, react.useEffect)(() => {
				const pending = settings.customPets.filter((pet) => pet.status === "creating");
				if (pending.length === 0) return;
				let live = true;
				const poll = async () => {
					for (const draft of pending) {
						const result = await readPetDraft(draft.id);
						if (!live) return;
						if (result.status === "ready" && result.pet !== void 0) actions.completeCustomPet(result.pet);
						else if (result.status === "failed") actions.failCustomPet(draft.id, result.error ?? t("creationFailed"));
					}
				};
				poll();
				const timer = window.setInterval(() => {
					poll();
				}, 1500);
				return () => {
					live = false;
					window.clearInterval(timer);
				};
			}, [
				actions,
				settings.customPets,
				t
			]);
			(0, react.useEffect)(() => {
				let live = true;
				detectNativePet().then((capability) => {
					if (live) setNativeMode(capability.available ? "native" : "web");
				});
				return () => {
					live = false;
				};
			}, []);
			(0, react.useEffect)(() => {
				if (nativeMode !== "native") return;
				syncNativePet({
					type: "state",
					enabled: settings.enabled,
					size: settings.size,
					motion: settings.motion,
					activity: activity.status,
					activityCount: activity.sessions.length,
					presetId: settings.presetId ?? "deepseek-whale",
					...settings.customImage === void 0 ? {} : { customImageDataUrl: settings.customImage.dataUrl }
				});
			}, [
				activity.sessions.length,
				activity.status,
				nativeMode,
				settings
			]);
			(0, react.useEffect)(() => {
				if (!trayOpen) return;
				const close = (event) => {
					if (!rootRef.current?.contains(event.target)) setTrayOpen(false);
				};
				const keydown = (event) => {
					if (event.key === "Escape") setTrayOpen(false);
				};
				window.addEventListener("pointerdown", close);
				window.addEventListener("keydown", keydown);
				return () => {
					window.removeEventListener("pointerdown", close);
					window.removeEventListener("keydown", keydown);
				};
			}, [trayOpen]);
			(0, react.useEffect)(() => () => {
				stopDragListenersRef.current();
			}, []);
			if (!settings.enabled || nativeMode !== "web") return null;
			const onPointerDown = (event) => {
				const bounds = rootRef.current?.getBoundingClientRect();
				if (bounds === void 0 || bounds.width === 0 || bounds.height === 0) return;
				const origin = {
					pointerId: event.pointerId,
					pointerX: event.clientX,
					pointerY: event.clientY,
					x: settings.x,
					y: settings.y,
					width: bounds.width,
					height: bounds.height
				};
				movedRef.current = false;
				dragRef.current = void 0;
				setDragDirection(void 0);
				stopDragListenersRef.current();
				const move = (pointerEvent) => {
					if (pointerEvent.pointerId !== origin.pointerId) return;
					const dx = pointerEvent.clientX - origin.pointerX;
					const dy = pointerEvent.clientY - origin.pointerY;
					if (Math.hypot(dx, dy) > 4) movedRef.current = true;
					if (Math.abs(dx) > 3) setDragDirection(dx < 0 ? "left" : "right");
					const halfX = settings.size / (2 * origin.width);
					const halfY = settings.size / (2 * origin.height);
					const next = {
						x: Math.min(1 - halfX, Math.max(halfX, origin.x + dx / origin.width)),
						y: Math.min(1 - halfY, Math.max(halfY, origin.y + dy / origin.height))
					};
					dragRef.current = next;
					setDrag(next);
				};
				const finish = (pointerEvent) => {
					if (pointerEvent.pointerId !== origin.pointerId) return;
					const finalPosition = dragRef.current;
					if (finalPosition !== void 0) actions.setPosition(finalPosition.x, finalPosition.y);
					dragRef.current = void 0;
					setDrag(void 0);
					setDragDirection(void 0);
					stopDragListenersRef.current();
				};
				stopDragListenersRef.current = () => {
					window.removeEventListener("pointermove", move);
					window.removeEventListener("pointerup", finish);
					window.removeEventListener("pointercancel", finish);
					stopDragListenersRef.current = () => void 0;
				};
				window.addEventListener("pointermove", move);
				window.addEventListener("pointerup", finish);
				window.addEventListener("pointercancel", finish);
			};
			const onPetClick = () => {
				if (movedRef.current) return;
				if (activity.target !== void 0) openSession(activity.target.id);
				else setTrayOpen((value) => !value);
			};
			const statusLabel = t(statusLocaleKey(activity.status));
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				ref: rootRef,
				className: PetOverlay_module_css_default.root,
				"data-pet-root": true,
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: PetOverlay_module_css_default.anchor,
					"data-horizontal": position.x > .5 ? "right" : "left",
					"data-vertical": position.y > .5 ? "top" : "bottom",
					style: {
						left: `${position.x * 100}%`,
						top: `${position.y * 100}%`,
						"--dsh-pet-size": `${settings.size}px`
					},
					children: [trayOpen ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
						className: PetOverlay_module_css_default.tray,
						"aria-label": t("trayTitle"),
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: PetOverlay_module_css_default.trayHeader,
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", { children: t("trayTitle") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: activity.sessions.length })]
						}), activity.sessions.length === 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
							className: PetOverlay_module_css_default.empty,
							children: t("trayEmpty")
						}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("ul", {
							className: PetOverlay_module_css_default.sessions,
							children: activity.sessions.map((session) => {
								const status = rowStatus(session);
								return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => {
										openSession(session.id);
										setTrayOpen(false);
									},
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: PetOverlay_module_css_default.sessionDot,
										"data-status": status
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
										className: PetOverlay_module_css_default.sessionText,
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", { children: session.displayTitle }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t(statusLocaleKey(status)) })]
									})]
								}) }, session.id);
							})
						})]
					}) : null, /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: PetOverlay_module_css_default.petCluster,
						"data-status": activity.status,
						"data-motion": settings.motion,
						"data-drag-direction": dragDirection ?? "none",
						children: [activity.sessions.length > 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							className: PetOverlay_module_css_default.activity,
							"aria-label": `${t("activityLabel")}: ${statusLabel}`,
							title: statusLabel,
							onClick: () => {
								setTrayOpen((value) => !value);
							},
							children: activity.status === "completed" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.IconCheckOutline14, { size: 12 }) : activity.sessions.length
						}) : null, /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							className: PetOverlay_module_css_default.pet,
							"aria-label": `${t("petLabel")}: ${statusLabel}`,
							title: statusLabel,
							onPointerDown,
							onClick: onPetClick,
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: PetOverlay_module_css_default.artwork,
								children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(PetVisual, {
									customImage: settings.customImage,
									presetId: settings.presetId ?? "deepseek-whale",
									size: settings.size
								})
							})
						})]
					})]
				})
			});
		}
		/** Validation error translated by the settings surface. */
		var PetImageError = class extends Error {
			code;
			constructor(code) {
				super(code);
				this.code = code;
			}
		};
		function isPng(bytes) {
			return [
				137,
				80,
				78,
				71,
				13,
				10,
				26,
				10
			].every((byte, index) => bytes[index] === byte);
		}
		function isWebp(bytes) {
			return bytes.length >= 12 && String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" && String.fromCharCode(...bytes.slice(8, 12)) === "WEBP";
		}
		function isJpeg(bytes) {
			return bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255;
		}
		function isGif(bytes) {
			const signature = String.fromCharCode(...bytes.slice(0, 6));
			return signature === "GIF87a" || signature === "GIF89a";
		}
		function isAvif(bytes) {
			if (bytes.length < 12 || String.fromCharCode(...bytes.slice(4, 8)) !== "ftyp") return false;
			const brand = String.fromCharCode(...bytes.slice(8, 12));
			return brand === "avif" || brand === "avis";
		}
		function isBmp(bytes) {
			return bytes[0] === 66 && bytes[1] === 77;
		}
		const PET_IMAGE_VALIDATORS = {
			"image/png": isPng,
			"image/webp": isWebp,
			"image/jpeg": isJpeg,
			"image/jpg": isJpeg,
			"image/gif": isGif,
			"image/avif": isAvif,
			"image/bmp": isBmp
		};
		/** Validate MIME, size, and file signature before the browser decodes an upload. */
		async function validatePetImage(file) {
			const validate = PET_IMAGE_VALIDATORS[file.type];
			if (validate === void 0) throw new PetImageError("invalidType");
			if (file.size > 1572864) throw new PetImageError("tooLarge");
			if (!validate(new Uint8Array(await file.slice(0, 16).arrayBuffer()))) throw new PetImageError("invalidFile");
		}
		/** Read one validated image into the persisted store payload. */
		async function readPetImage(file) {
			await validatePetImage(file);
			const dataUrl = await new Promise((resolve, reject) => {
				const reader = new FileReader();
				reader.addEventListener("load", () => {
					if (typeof reader.result === "string") resolve(reader.result);
					else reject(new PetImageError("readFailed"));
				}, { once: true });
				reader.addEventListener("error", () => {
					reject(new PetImageError("readFailed"));
				}, { once: true });
				reader.readAsDataURL(file);
			});
			return {
				name: file.name,
				dataUrl
			};
		}
		//#endregion
		//#region \0dsh-css:dsh-desktop-pet/src/client/PetSettingsTab.module.css.mjs
		const css$1 = ".PK16TW_section{width:100%;max-width:760px;color:var(--dsw-alias-label-primary);flex-direction:column;gap:16px;display:flex}.PK16TW_heading{justify-content:space-between;align-items:center;gap:24px;display:flex}.PK16TW_heading h3,.PK16TW_presetCopy strong,.PK16TW_presetCopy span,.PK16TW_notice{margin:0}.PK16TW_heading h3{font-size:16px;line-height:24px}.PK16TW_headingTitle{align-items:center;gap:10px;display:flex}.PK16TW_headingActions{flex:none;align-items:center;gap:2px;display:flex}.PK16TW_iconButton{width:28px;padding:0}.PK16TW_presetCard{border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-3);border-radius:14px;min-width:0;overflow:hidden}.PK16TW_presetList{flex-direction:column;padding:0 20px;display:flex}.PK16TW_presetRow{border-bottom:1px solid var(--dsw-alias-border-l3);grid-template-columns:72px minmax(0,1fr) auto;align-items:center;gap:16px;min-height:98px;display:grid}.PK16TW_presetRow:last-child{border-bottom:0}.PK16TW_presetArtwork{justify-content:center;align-items:center;width:72px;height:72px;display:flex}.PK16TW_presetCopy{flex-direction:column;gap:3px;min-width:0;display:flex}.PK16TW_presetCopy strong{color:var(--dsw-alias-label-primary);text-overflow:ellipsis;white-space:nowrap;font-size:14px;line-height:22px;overflow:hidden}.PK16TW_presetCopy span{color:var(--dsw-alias-label-tertiary);text-overflow:ellipsis;white-space:nowrap;font-size:12px;line-height:18px;overflow:hidden}.PK16TW_presetRow[data-selected=true] .PK16TW_presetCopy strong{color:var(--dsw-alias-state-business-primary)}.PK16TW_status{color:var(--dsw-alias-state-business-primary);white-space:nowrap;font-size:12px;line-height:18px}.PK16TW_status[data-error=true]{color:var(--dsw-alias-state-error-primary)}.PK16TW_fileInput{clip:rect(0 0 0 0);width:1px;height:1px;position:absolute;overflow:hidden}.PK16TW_modal{width:min(420px,100%)}.PK16TW_uploadZone{border:1px dashed var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-1);width:100%;min-height:210px;color:var(--dsw-alias-label-primary);font:inherit;cursor:pointer;border-radius:14px;flex-direction:column;justify-content:center;align-items:center;gap:6px;transition:border-color .16s,background .16s;display:flex}.PK16TW_uploadZone:hover{border-color:var(--dsw-alias-state-business-primary);background:var(--dsw-alias-interactive-bg-hover)}.PK16TW_uploadZone:focus-visible{outline:2px solid var(--dsw-alias-state-business-primary);outline-offset:2px}.PK16TW_uploadZone>strong{font-size:14px;line-height:22px}.PK16TW_uploadZone>span:last-child{color:var(--dsw-alias-label-tertiary);font-size:12px;line-height:18px}.PK16TW_uploadPreview{justify-content:center;align-items:center;width:92px;height:92px;margin-bottom:8px;display:flex}.PK16TW_notice{min-height:18px;color:var(--dsw-alias-state-success-primary);margin-top:8px;font-size:12px;line-height:18px}.PK16TW_notice[data-error=true]{color:var(--dsw-alias-state-error-primary)}.PK16TW_settingsBody{flex-direction:column;gap:18px;display:flex}.PK16TW_compactSwitch{cursor:pointer;align-items:center;display:flex}.PK16TW_compactSwitch input{clip:rect(0 0 0 0);width:1px;height:1px;position:absolute;overflow:hidden}.PK16TW_switch{background:var(--dsw-alias-border-l3);border-radius:999px;flex:none;width:34px;height:20px;transition:background .16s;position:relative}.PK16TW_switch:after{background:var(--dsw-alias-bg-layer-3);width:14px;height:14px;box-shadow:var(--dsw-shadow-lv1);content:\"\";border-radius:50%;transition:transform .16s;position:absolute;top:3px;left:3px}.PK16TW_compactSwitch input:checked+.PK16TW_switch{background:var(--dsw-alias-state-business-primary)}.PK16TW_compactSwitch input:checked+.PK16TW_switch:after{transform:translate(14px)}.PK16TW_compactSwitch input:focus-visible+.PK16TW_switch{outline:2px solid var(--dsw-alias-state-business-primary);outline-offset:2px}.PK16TW_field{flex-direction:column;gap:8px;display:flex}.PK16TW_field+.PK16TW_field{border-top:1px solid var(--dsw-alias-border-l2);padding-top:18px}.PK16TW_fieldHeading{justify-content:space-between;align-items:center;gap:12px;display:flex}.PK16TW_fieldHeading strong{font-size:13px;line-height:20px}.PK16TW_fieldHeading>span{color:var(--dsw-alias-label-tertiary);font-size:11px}.PK16TW_field input[type=range]{width:100%;accent-color:var(--dsw-alias-state-business-primary)}.PK16TW_field select{border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-1);width:100%;height:34px;color:var(--dsw-alias-label-primary);font:inherit;border-radius:8px;padding:0 10px;font-size:12px}.PK16TW_field select:focus-visible{outline:2px solid var(--dsw-alias-state-business-primary);outline-offset:1px}@media (width<=620px){.PK16TW_heading{flex-direction:column;align-items:flex-start;gap:12px}.PK16TW_headingActions{flex-wrap:wrap;width:100%}.PK16TW_presetList{padding:0 14px}.PK16TW_presetRow{grid-template-columns:62px minmax(0,1fr) auto;gap:10px;min-height:88px}.PK16TW_presetArtwork{width:62px;height:62px}.PK16TW_presetCopy span{display:none}}";
		const tagId$1 = "dsh-desktop-pet/PetSettingsTab.module.css";
		if (typeof document !== "undefined" && document.querySelector("style[data-plugin-css=" + JSON.stringify(tagId$1) + "]") === null) {
			const tag = document.createElement("style");
			tag.dataset.plugin = "dsh-desktop-pet";
			tag.dataset.pluginCss = tagId$1;
			tag.textContent = css$1;
			document.head.appendChild(tag);
		}
		var PetSettingsTab_module_css_default = {
			"section": "PK16TW_section",
			"presetCopy": "PK16TW_presetCopy",
			"presetArtwork": "PK16TW_presetArtwork",
			"status": "PK16TW_status",
			"modal": "PK16TW_modal",
			"headingActions": "PK16TW_headingActions",
			"uploadPreview": "PK16TW_uploadPreview",
			"switch": "PK16TW_switch",
			"field": "PK16TW_field",
			"headingTitle": "PK16TW_headingTitle",
			"compactSwitch": "PK16TW_compactSwitch",
			"fileInput": "PK16TW_fileInput",
			"fieldHeading": "PK16TW_fieldHeading",
			"notice": "PK16TW_notice",
			"iconButton": "PK16TW_iconButton",
			"presetCard": "PK16TW_presetCard",
			"presetList": "PK16TW_presetList",
			"uploadZone": "PK16TW_uploadZone",
			"heading": "PK16TW_heading",
			"presetRow": "PK16TW_presetRow",
			"settingsBody": "PK16TW_settingsBody"
		};
		//#endregion
		//#region \0dsh-css:dsh-desktop-pet/src/client/PetModal.module.css.mjs
		const css = ".nqZ4_W_dialog::backdrop{background:var(--dsw-alias-bg-mask-1);backdrop-filter:var(--dsw-mask-blur)}.nqZ4_W_dialog{border:1px solid var(--dsw-alias-border-inverted);background:var(--dsw-alias-bg-layer-2);width:min(380px,100%);max-height:calc(100vh - 48px);box-shadow:var(--dsw-shadow-lv3);border-radius:24px;flex-direction:column;gap:20px;margin:auto;padding-bottom:24px;display:none;position:fixed;inset:0;overflow:hidden}.nqZ4_W_dialog[open]{display:flex}.nqZ4_W_content{flex-direction:column;width:100%;display:flex}.nqZ4_W_header{justify-content:space-between;align-items:center;gap:8px;padding:22px 14px 12px 24px;display:flex}.nqZ4_W_header h2{color:var(--dsw-alias-label-primary);margin:0;font-size:16px;font-weight:500;line-height:24px}.nqZ4_W_header button{width:28px;height:28px;color:var(--dsw-alias-label-secondary);cursor:pointer;background:0 0;border:none;border-radius:8px;justify-content:center;align-items:center;display:inline-flex}.nqZ4_W_header button:hover{background:var(--dsw-alias-interactive-bg-hover)}.nqZ4_W_body{flex-direction:column;min-width:0;margin-top:20px;padding:0 24px;display:flex}.nqZ4_W_footer{justify-content:flex-end;align-items:center;gap:8px;padding:0 24px;display:flex}";
		const tagId = "dsh-desktop-pet/PetModal.module.css";
		if (typeof document !== "undefined" && document.querySelector("style[data-plugin-css=" + JSON.stringify(tagId) + "]") === null) {
			const tag = document.createElement("style");
			tag.dataset.plugin = "dsh-desktop-pet";
			tag.dataset.pluginCss = tagId;
			tag.textContent = css;
			document.head.appendChild(tag);
		}
		var PetModal_module_css_default = {
			"content": "nqZ4_W_content",
			"body": "nqZ4_W_body",
			"footer": "nqZ4_W_footer",
			"header": "nqZ4_W_header",
			"dialog": "nqZ4_W_dialog"
		};
		//#endregion
		//#region src/client/PetModal.tsx
		/** Community-plugin-owned modal that stays above the Harness Settings surface. */
		function PetModal({ open, onClose, title, closeLabel, children, footer, className = "" }) {
			const dialogRef = (0, react.useRef)(null);
			(0, react.useEffect)(() => {
				if (!open) return;
				const dialog = dialogRef.current;
				if (dialog === null) return;
				if (typeof dialog.showModal === "function") dialog.showModal();
				else dialog.setAttribute("open", "");
				const onKeyDown = (event) => {
					if (event.key === "Escape") onClose();
				};
				document.addEventListener("keydown", onKeyDown);
				return () => {
					document.removeEventListener("keydown", onKeyDown);
					if (typeof dialog.close === "function" && dialog.open) dialog.close();
				};
			}, [open, onClose]);
			if (!open) return null;
			const closeFromBackdrop = (event) => {
				if (event.target === event.currentTarget) onClose();
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("dialog", {
				ref: dialogRef,
				className: `${PetModal_module_css_default.dialog} ${className}`,
				"aria-label": title,
				onCancel: (event) => {
					event.preventDefault();
					onClose();
				},
				onClick: closeFromBackdrop,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: PetModal_module_css_default.content,
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: PetModal_module_css_default.header,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h2", { children: title }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							"aria-label": closeLabel,
							onClick: onClose,
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.IconCloseOutline16, { size: 14 })
						})]
					}), children === void 0 ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: PetModal_module_css_default.body,
						children
					})]
				}), footer === void 0 ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: PetModal_module_css_default.footer,
					children: footer
				})]
			});
		}
		//#endregion
		//#region src/client/PetSettingsTab.tsx
		const PRESETS = Object.entries({
			"deepseek-whale": "defaultWhale",
			"yellow-heart": "presetNailong",
			"whale-yellow-hug": "presetNaihuang",
			"whale-thinking": "presetJinglong",
			"whale-white-hug": "presetNaijing"
		});
		const PRESET_DESCRIPTION_BY_ID = {
			"deepseek-whale": "defaultWhaleDescription",
			"yellow-heart": "presetNailongDescription",
			"whale-yellow-hug": "presetNaihuangDescription",
			"whale-thinking": "presetJinglongDescription",
			"whale-white-hug": "presetNaijingDescription"
		};
		/** Desktop-pet settings page contributed to Settings > Plugins. */
		function PetSettingsTab({ actions, startCreator, t, useStore }) {
			const state = useStore((value) => value);
			const activePresetId = state.presetId ?? "deepseek-whale";
			const inputRef = (0, react.useRef)(null);
			const [notice, setNotice] = (0, react.useState)();
			const [uploadOpen, setUploadOpen] = (0, react.useState)(false);
			const [settingsOpen, setSettingsOpen] = (0, react.useState)(false);
			const [draftImage, setDraftImage] = (0, react.useState)();
			const [creating, setCreating] = (0, react.useState)(false);
			const upload = async (file) => {
				if (file === void 0) return;
				try {
					setDraftImage(await readPetImage(file));
					setNotice(void 0);
				} catch (error) {
					setNotice({
						key: error instanceof PetImageError ? error.code : "readFailed",
						error: true
					});
				} finally {
					if (inputRef.current !== null) inputRef.current.value = "";
				}
			};
			const create = async () => {
				if (draftImage === void 0 || creating) return;
				setCreating(true);
				setNotice(void 0);
				try {
					const result = await startCreator(draftImage);
					const pet = {
						id: result.id,
						name: draftImage.name.replace(/\.[^.]+$/u, "") || t("customPet"),
						description: t("creatingDescription"),
						image: draftImage,
						status: "creating",
						size: state.size,
						motion: state.motion,
						taskSessionId: result.sessionId
					};
					actions.addCustomPet(pet);
					setUploadOpen(false);
					setDraftImage(void 0);
				} catch {
					setNotice({
						key: "creationFailed",
						error: true
					});
				} finally {
					setCreating(false);
				}
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: PetSettingsTab_module_css_default.section,
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: PetSettingsTab_module_css_default.heading,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: PetSettingsTab_module_css_default.headingTitle,
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", { children: t("settingsTitle") }), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
								className: PetSettingsTab_module_css_default.compactSwitch,
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
									type: "checkbox",
									"aria-label": t("enabled"),
									checked: state.enabled,
									onChange: (event) => {
										actions.setEnabled(event.currentTarget.checked);
									}
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: PetSettingsTab_module_css_default.switch,
									"aria-hidden": "true"
								})]
							})]
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: PetSettingsTab_module_css_default.headingActions,
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
								variant: "ghost",
								size: "sm",
								"aria-label": t("customPet"),
								title: t("customPet"),
								onClick: () => {
									setUploadOpen(true);
									setNotice(void 0);
								},
								children: t("customize")
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
								variant: "ghost",
								size: "sm",
								className: PetSettingsTab_module_css_default.iconButton,
								icon: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.IconSettingsOutline16, { size: 14 }),
								"aria-label": t("petSettings"),
								title: t("petSettings"),
								onClick: () => {
									setSettingsOpen(true);
								}
							})]
						})]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("section", {
						className: PetSettingsTab_module_css_default.presetCard,
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: PetSettingsTab_module_css_default.presetList,
							children: [PRESETS.map(([presetId, label]) => {
								const selected = state.customImage === void 0 && presetId === activePresetId;
								return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: PetSettingsTab_module_css_default.presetRow,
									"data-selected": selected ? "true" : void 0,
									children: [
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											className: PetSettingsTab_module_css_default.presetArtwork,
											children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(PetVisual, {
												customImage: void 0,
												presetId,
												size: 64
											})
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
											className: PetSettingsTab_module_css_default.presetCopy,
											children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", { children: t(label) }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t(PRESET_DESCRIPTION_BY_ID[presetId]) })]
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
											variant: selected ? "primary" : "ghost",
											size: "sm",
											disabled: selected,
											"aria-pressed": selected,
											onClick: () => {
												actions.setPreset(presetId);
												setNotice(void 0);
											},
											children: t(selected ? "selected" : "select")
										})
									]
								}, presetId);
							}), state.customPets.map((pet) => {
								const selected = pet.status === "ready" && state.activeCustomPetId === pet.id;
								return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: PetSettingsTab_module_css_default.presetRow,
									"data-selected": selected ? "true" : void 0,
									children: [
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											className: PetSettingsTab_module_css_default.presetArtwork,
											children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(PetVisual, {
												customImage: pet.image,
												size: 64
											})
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
											className: PetSettingsTab_module_css_default.presetCopy,
											children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", { children: pet.name }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: pet.status === "creating" ? t("creatingDescription") : pet.status === "failed" ? pet.error ?? t("creationFailed") : pet.description })]
										}),
										pet.status === "creating" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											className: PetSettingsTab_module_css_default.status,
											children: t("creating")
										}) : pet.status === "failed" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											className: PetSettingsTab_module_css_default.status,
											"data-error": "true",
											children: t("failed")
										}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
											variant: selected ? "primary" : "ghost",
											size: "sm",
											disabled: selected,
											"aria-pressed": selected,
											onClick: () => {
												actions.selectCustomPet(pet.id);
												setNotice(void 0);
											},
											children: t(selected ? "selected" : "select")
										})
									]
								}, pet.id);
							})]
						})
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
						ref: inputRef,
						id: "dsh-pet-upload",
						className: PetSettingsTab_module_css_default.fileInput,
						type: "file",
						accept: "image/png,image/jpeg,image/gif,image/webp,image/avif,image/bmp",
						onChange: (event) => {
							upload(event.currentTarget.files?.[0]);
						}
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)(PetModal, {
						open: uploadOpen,
						onClose: () => {
							setUploadOpen(false);
						},
						title: t("uploadTitle"),
						closeLabel: t("close"),
						className: PetSettingsTab_module_css_default.modal ?? "",
						footer: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
							variant: "outline",
							disabled: creating,
							onClick: () => {
								inputRef.current?.click();
							},
							children: t(draftImage === void 0 ? "chooseImage" : "replace")
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
							variant: "primary",
							disabled: draftImage === void 0 || creating,
							onClick: () => {
								create();
							},
							children: t(creating ? "creating" : "makePet")
						})] }),
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
							type: "button",
							className: PetSettingsTab_module_css_default.uploadZone,
							onClick: () => {
								inputRef.current?.click();
							},
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: PetSettingsTab_module_css_default.uploadPreview,
									children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(PetVisual, {
										customImage: draftImage,
										presetId: activePresetId,
										size: 80
									})
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", { children: t("chooseImage") }),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("uploadFormats") })
							]
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
							className: PetSettingsTab_module_css_default.notice,
							"data-error": notice?.error ? "true" : void 0,
							"aria-live": "polite",
							children: notice === void 0 ? "" : t(notice.key)
						})]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)(PetModal, {
						open: settingsOpen,
						onClose: () => {
							setSettingsOpen(false);
						},
						title: t("petSettings"),
						closeLabel: t("close"),
						className: PetSettingsTab_module_css_default.modal ?? "",
						footer: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
							variant: "primary",
							onClick: () => {
								setSettingsOpen(false);
							},
							children: t("done")
						}),
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: PetSettingsTab_module_css_default.settingsBody,
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
								className: PetSettingsTab_module_css_default.field,
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
									className: PetSettingsTab_module_css_default.fieldHeading,
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", { children: t("size") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("sizeValue", { size: state.size }) })]
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
									type: "range",
									min: "56",
									max: "120",
									step: "4",
									value: state.size,
									onChange: (event) => {
										actions.setSize(Number(event.currentTarget.value));
									}
								})]
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
								className: PetSettingsTab_module_css_default.field,
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: PetSettingsTab_module_css_default.fieldHeading,
									children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", { children: t("motion") })
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("select", {
									value: state.motion,
									onChange: (event) => {
										actions.setMotion(event.currentTarget.value);
									},
									children: [
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
											value: "system",
											children: t("motionSystem")
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
											value: "full",
											children: t("motionFull")
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
											value: "still",
											children: t("motionStill")
										})
									]
								})]
							})]
						})
					})
				]
			});
		}
		//#endregion
		//#region src/client/store.ts
		const DEFAULT_X = .92;
		const DEFAULT_Y = .86;
		/** Clamp a normalized viewport coordinate. */
		const normalized = (value) => Math.min(1, Math.max(0, value));
		/** Declare the shared settings/overlay store. */
		function createPetStore() {
			return (0, _deepseek_ai_dsh_client_runtime_client.defineStore)({
				init: () => ({
					schemaVersion: 2,
					enabled: true,
					size: 80,
					x: DEFAULT_X,
					y: DEFAULT_Y,
					motion: "system",
					presetId: DEFAULT_PET_PRESET_ID,
					customPets: []
				}),
				persist: "dsh.ui.pet.v1",
				actions: {
					setEnabled: (draft, enabled) => {
						draft.enabled = enabled;
					},
					setSize: (draft, size) => {
						draft.size = Math.min(120, Math.max(56, Math.round(size)));
						const active = draft.customPets.find((pet) => pet.id === draft.activeCustomPetId);
						if (active !== void 0) active.size = draft.size;
					},
					setPosition: (draft, x, y) => {
						draft.x = normalized(x);
						draft.y = normalized(y);
					},
					setMotion: (draft, motion) => {
						draft.motion = motion;
						const active = draft.customPets.find((pet) => pet.id === draft.activeCustomPetId);
						if (active !== void 0) active.motion = motion;
					},
					setPreset: (draft, presetId) => {
						draft.presetId = presetId;
						delete draft.activeCustomPetId;
						delete draft.customImage;
					},
					setCustomImage: (draft, image) => {
						draft.customImage = image;
						delete draft.activeCustomPetId;
					},
					addCustomPet: (draft, pet) => {
						draft.customPets = [...draft.customPets.filter((item) => item.id !== pet.id), pet];
					},
					completeCustomPet: (draft, pet) => {
						draft.customPets = [...draft.customPets.filter((item) => item.id !== pet.id), pet];
						draft.activeCustomPetId = pet.id;
						draft.customImage = pet.image;
						draft.size = pet.size;
						draft.motion = pet.motion;
					},
					failCustomPet: (draft, id, error) => {
						const pet = draft.customPets.find((item) => item.id === id);
						if (pet === void 0) return;
						pet.status = "failed";
						pet.error = error;
					},
					selectCustomPet: (draft, id) => {
						const pet = draft.customPets.find((item) => item.id === id && item.status === "ready");
						if (pet === void 0) return;
						draft.activeCustomPetId = pet.id;
						draft.customImage = pet.image;
						draft.size = pet.size;
						draft.motion = pet.motion;
					},
					resetPet: (draft) => {
						draft.presetId = DEFAULT_PET_PRESET_ID;
						delete draft.activeCustomPetId;
						delete draft.customImage;
					}
				}
			});
		}
		//#endregion
		//#region src/client/index.ts
		/** Services required by the two slot contributions. */
		const inject = [
			"conversation",
			"sessions",
			"workspaces",
			"slots",
			"locale"
		];
		/** Register the desktop pet and its feature-owned settings page. */
		function apply(ctx) {
			const store = createPetStore();
			const t = ctx.locale.bind("pet");
			ctx.effect(() => ctx.locale.register("pet", {
				zh,
				en
			}), "ui-pet: dictionaries");
			ctx.slots.inject("shell.overlay", () => ctx.slots.register({
				name: "shell.overlay",
				id: "desktop-pet",
				order: 30,
				locale: "pet",
				store,
				inject: () => ({ openSession: (id) => {
					ctx.sessions.open(id);
				} })
			}, PetOverlay));
			ctx.slots.inject("settings.plugins.tab", () => ctx.slots.register({
				name: "settings.plugins.tab",
				id: "desktop-pet",
				order: 20,
				label: () => t("tab"),
				locale: "pet",
				store,
				inject: () => ({ startCreator: async (image) => {
					const id = crypto.randomUUID();
					const sessions = ctx.sessions.list.getSnapshot();
					const workspaces = ctx.workspaces.list.getSnapshot();
					const current = sessions.current;
					const workspaceId = (current === void 0 ? void 0 : workspaces.items.find((workspace) => workspace.sessionIds.includes(current)))?.workspaceId ?? workspaces.recentWorkspaceId;
					const cwd = current === void 0 ? void 0 : sessions.byId[current]?.cwd;
					const sessionCreator = ctx.sessions;
					if (typeof sessionCreator.create !== "function") throw new Error("ui-pet: this DeepSeek Harness build cannot create a desktop-pet task");
					const sessionId = await sessionCreator.create(workspaceId !== void 0 ? { workspaceId } : cwd === void 0 ? {} : { cwd });
					await stagePetSource(id, sessionId, image);
					const scope = ctx.sessions.scope(sessionId);
					if (scope === void 0) throw new Error(`ui-pet: session "${sessionId}" resolved no scope`);
					const conversation = scope.get("conversation");
					if (conversation === void 0) throw new Error("ui-pet: conversation service unavailable");
					conversation.input.for(scope).setDraft([
						"/create-desktop-pet",
						"",
						"请把我上传的角色图片制作成一个完整的 DeepSeek 桌宠。",
						`draftId: ${id}`,
						"原图已由桌宠插件安全暂存。请先读取图片分析结果，再处理透明背景、主体裁切、安全留白和默认展示参数；制作完成后安装并回流到桌宠列表。"
					].join("\n"));
					ctx.sessions.open(sessionId);
					return {
						id,
						sessionId
					};
				} })
			}, PetSettingsTab));
		}
		//#endregion
		exports.apply = apply;
		exports.inject = inject;
		return module.exports;
	}
});

//# sourceMappingURL=client.js.map
