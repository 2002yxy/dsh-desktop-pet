import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useMemo, useRef, useState, } from 'react';
import { IconCheckOutline14 } from '@deepseek-ai/dsh-client-ui-primitives';
import { PetVisual } from "./PetVisual.js";
import { detectNativePet, syncNativePet } from "./native-bridge.js";
import { readPetDraft } from "./pet-workflow.js";
import { DEFAULT_PET_PRESET_ID } from "../presets.js";
import { animationStateForActivity } from "../animation.js";
import { petActivityOf, statusLocaleKey } from "./session-state.js";
import { customPetsOf } from "./store.js";
import css from './PetOverlay.module.css';
function rowStatus(session) {
    if (session.pendingInteraction !== undefined)
        return 'attention';
    if (session.completed === true)
        return 'completed';
    return session.running ? 'running' : 'idle';
}
/** Frame-wide draggable desktop pet and its compact task tray. */
export function PetOverlay({ actions, openSession, t, useSessions, useStore }) {
    const rootRef = useRef(null);
    const movedRef = useRef(false);
    const dragRef = useRef();
    const stopDragListenersRef = useRef(() => undefined);
    const sessions = useSessions(state => state);
    const activity = useMemo(() => petActivityOf(sessions), [sessions]);
    const settings = useStore(state => state);
    const [drag, setDrag] = useState();
    const [dragDirection, setDragDirection] = useState();
    const [hovering, setHovering] = useState(false);
    const [trayOpen, setTrayOpen] = useState(false);
    const [nativeMode, setNativeMode] = useState('checking');
    const position = drag ?? { x: settings.x, y: settings.y };
    useEffect(() => {
        const pending = customPetsOf(settings).filter(pet => pet.status === 'creating');
        if (pending.length === 0)
            return;
        let live = true;
        const poll = async () => {
            for (const draft of pending) {
                const result = await readPetDraft(draft.id);
                if (!live)
                    return;
                if (result.status === 'ready' && result.pet !== undefined)
                    actions.completeCustomPet(result.pet);
                else if (result.status === 'failed')
                    actions.failCustomPet(draft.id, result.error ?? t('creationFailed'));
            }
        };
        void poll();
        const timer = window.setInterval(() => { void poll(); }, 1500);
        return () => {
            live = false;
            window.clearInterval(timer);
        };
    }, [actions, settings.customPets, t]);
    useEffect(() => {
        let live = true;
        void detectNativePet().then((capability) => {
            if (live)
                setNativeMode(capability.available ? 'native' : 'web');
        });
        return () => { live = false; };
    }, []);
    useEffect(() => {
        if (nativeMode !== 'native')
            return;
        void syncNativePet({
            type: 'asset',
            presetId: settings.presetId ?? DEFAULT_PET_PRESET_ID,
            ...(settings.customSprite === undefined ? {} : { customSpritesheetDataUrl: settings.customSprite.dataUrl }),
        });
    }, [nativeMode, settings.customSprite, settings.presetId]);
    useEffect(() => {
        if (nativeMode !== 'native')
            return;
        void syncNativePet({
            type: 'state',
            enabled: settings.enabled,
            size: settings.size,
            motion: settings.motion,
            activity: activity.status,
            activityCount: activity.sessions.length,
        });
    }, [activity.sessions.length, activity.status, nativeMode, settings.enabled, settings.motion, settings.size]);
    useEffect(() => {
        if (!trayOpen)
            return;
        const close = (event) => {
            if (!rootRef.current?.contains(event.target))
                setTrayOpen(false);
        };
        const keydown = (event) => {
            if (event.key === 'Escape')
                setTrayOpen(false);
        };
        window.addEventListener('pointerdown', close);
        window.addEventListener('keydown', keydown);
        return () => {
            window.removeEventListener('pointerdown', close);
            window.removeEventListener('keydown', keydown);
        };
    }, [trayOpen]);
    useEffect(() => () => { stopDragListenersRef.current(); }, []);
    if (!settings.enabled || nativeMode !== 'web')
        return null;
    const onPointerDown = (event) => {
        const bounds = rootRef.current?.getBoundingClientRect();
        if (bounds === undefined || bounds.width === 0 || bounds.height === 0)
            return;
        const origin = {
            pointerId: event.pointerId,
            pointerX: event.clientX,
            pointerY: event.clientY,
            x: settings.x,
            y: settings.y,
            width: bounds.width,
            height: bounds.height,
        };
        movedRef.current = false;
        dragRef.current = undefined;
        setDragDirection(undefined);
        stopDragListenersRef.current();
        const move = (pointerEvent) => {
            if (pointerEvent.pointerId !== origin.pointerId)
                return;
            const dx = pointerEvent.clientX - origin.pointerX;
            const dy = pointerEvent.clientY - origin.pointerY;
            if (Math.hypot(dx, dy) > 4)
                movedRef.current = true;
            if (Math.abs(dx) > 3)
                setDragDirection(dx < 0 ? 'left' : 'right');
            const halfX = settings.size / (2 * origin.width);
            const halfY = settings.size / (2 * origin.height);
            const next = {
                x: Math.min(1 - halfX, Math.max(halfX, origin.x + dx / origin.width)),
                y: Math.min(1 - halfY, Math.max(halfY, origin.y + dy / origin.height)),
            };
            dragRef.current = next;
            setDrag(next);
        };
        const finish = (pointerEvent) => {
            if (pointerEvent.pointerId !== origin.pointerId)
                return;
            const finalPosition = dragRef.current;
            if (finalPosition !== undefined)
                actions.setPosition(finalPosition.x, finalPosition.y);
            dragRef.current = undefined;
            setDrag(undefined);
            setDragDirection(undefined);
            stopDragListenersRef.current();
        };
        stopDragListenersRef.current = () => {
            window.removeEventListener('pointermove', move);
            window.removeEventListener('pointerup', finish);
            window.removeEventListener('pointercancel', finish);
            stopDragListenersRef.current = () => undefined;
        };
        window.addEventListener('pointermove', move);
        window.addEventListener('pointerup', finish);
        window.addEventListener('pointercancel', finish);
    };
    const onPetClick = () => {
        if (movedRef.current)
            return;
        if (activity.target !== undefined)
            openSession(activity.target.id);
        else
            setTrayOpen(value => !value);
    };
    const statusLabel = t(statusLocaleKey(activity.status));
    const visualState = dragDirection === 'left'
        ? 'running-left'
        : dragDirection === 'right' ? 'running-right' : hovering ? 'waving' : animationStateForActivity(activity.status);
    return (_jsx("div", { ref: rootRef, className: css.root, "data-pet-root": true, children: _jsxs("div", { className: css.anchor, "data-horizontal": position.x > 0.5 ? 'right' : 'left', "data-vertical": position.y > 0.5 ? 'top' : 'bottom', style: { left: `${position.x * 100}%`, top: `${position.y * 100}%`, '--dsh-pet-size': `${settings.size}px` }, children: [trayOpen ? (_jsxs("section", { className: css.tray, "aria-label": t('trayTitle'), children: [_jsxs("div", { className: css.trayHeader, children: [_jsx("strong", { children: t('trayTitle') }), _jsx("span", { children: activity.sessions.length })] }), activity.sessions.length === 0 ? _jsx("p", { className: css.empty, children: t('trayEmpty') }) : (_jsx("ul", { className: css.sessions, children: activity.sessions.map((session) => {
                                const status = rowStatus(session);
                                return (_jsx("li", { children: _jsxs("button", { type: "button", onClick: () => { openSession(session.id); setTrayOpen(false); }, children: [_jsx("span", { className: css.sessionDot, "data-status": status }), _jsxs("span", { className: css.sessionText, children: [_jsx("strong", { children: session.displayTitle }), _jsx("span", { children: t(statusLocaleKey(status)) })] })] }) }, session.id));
                            }) }))] })) : null, _jsxs("div", { className: css.petCluster, "data-status": activity.status, "data-motion": settings.motion, "data-drag-direction": dragDirection ?? 'none', children: [activity.sessions.length > 0 ? (_jsx("button", { type: "button", className: css.activity, "aria-label": `${t('activityLabel')}: ${statusLabel}`, title: statusLabel, onClick: () => { setTrayOpen(value => !value); }, children: activity.status === 'completed'
                                ? _jsx(IconCheckOutline14, { size: 12 })
                                : activity.sessions.length })) : null, _jsx("button", { type: "button", className: css.pet, "aria-label": `${t('petLabel')}: ${statusLabel}`, title: statusLabel, onPointerDown: onPointerDown, onClick: onPetClick, onMouseEnter: () => { setHovering(true); }, onMouseLeave: () => { setHovering(false); }, children: _jsx("span", { className: css.artwork, children: _jsx(PetVisual, { customSprite: settings.customSprite, presetId: settings.presetId ?? DEFAULT_PET_PRESET_ID, state: visualState, motion: settings.motion }) }) })] })] }) }));
}
//# sourceMappingURL=PetOverlay.js.map