import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useRef, useState } from 'react';
import { Button, IconSettingsOutline16 } from '@deepseek-ai/dsh-client-ui-primitives';
import { PetImageError, readPetImage } from "./image-file.js";
import { PetVisual } from "./PetVisual.js";
import { customPetsOf } from "./store.js";
import { DEFAULT_PET_PRESET_ID } from "../presets.js";
import css from './PetSettingsTab.module.css';
import { PetModal } from "./PetModal.js";
const PRESET_LABEL_BY_ID = {
    'deepseek-whale': 'defaultWhale',
    'yellow-heart': 'presetNailong',
    'whale-yellow-hug': 'presetNaihuang',
    'whale-thinking': 'presetJinglong',
    'whale-white-hug': 'presetNaijing',
};
const PRESETS = Object.entries(PRESET_LABEL_BY_ID);
const PRESET_DESCRIPTION_BY_ID = {
    'deepseek-whale': 'defaultWhaleDescription',
    'yellow-heart': 'presetNailongDescription',
    'whale-yellow-hug': 'presetNaihuangDescription',
    'whale-thinking': 'presetJinglongDescription',
    'whale-white-hug': 'presetNaijingDescription',
};
/** Desktop-pet settings page contributed to Settings > Plugins. */
export function PetSettingsTab({ actions, close, startCreator, t, useStore }) {
    const state = useStore(value => value);
    const activePresetId = state.presetId ?? DEFAULT_PET_PRESET_ID;
    const inputRef = useRef(null);
    const [notice, setNotice] = useState();
    const [uploadOpen, setUploadOpen] = useState(false);
    const [settingsOpen, setSettingsOpen] = useState(false);
    const [draftImage, setDraftImage] = useState();
    const [creating, setCreating] = useState(false);
    const upload = async (file) => {
        if (file === undefined)
            return;
        try {
            setDraftImage(await readPetImage(file));
            setNotice(undefined);
        }
        catch (error) {
            const key = error instanceof PetImageError ? error.code : 'readFailed';
            setNotice({ key, error: true });
        }
        finally {
            if (inputRef.current !== null)
                inputRef.current.value = '';
        }
    };
    const create = async () => {
        if (draftImage === undefined || creating)
            return;
        setCreating(true);
        setNotice(undefined);
        try {
            const result = await startCreator(draftImage);
            const pet = {
                id: result.id,
                name: draftImage.name.replace(/\.[^.]+$/u, '') || t('customPet'),
                description: t('creatingDescription'),
                sourceImage: draftImage,
                status: 'creating',
                size: state.size,
                motion: state.motion,
                taskSessionId: result.sessionId,
            };
            actions.addCustomPet(pet);
            setUploadOpen(false);
            setDraftImage(undefined);
            close?.();
        }
        catch {
            setNotice({ key: 'creationFailed', error: true });
        }
        finally {
            setCreating(false);
        }
    };
    return (_jsxs("div", { className: css.section, children: [_jsxs("div", { className: css.heading, children: [_jsxs("div", { className: css.headingTitle, children: [_jsx("h3", { children: t('settingsTitle') }), _jsxs("label", { className: css.compactSwitch, children: [_jsx("input", { type: "checkbox", "aria-label": t('enabled'), checked: state.enabled, onChange: (event) => { actions.setEnabled(event.currentTarget.checked); } }), _jsx("span", { className: css.switch, "aria-hidden": "true" })] })] }), _jsxs("div", { className: css.headingActions, children: [_jsx(Button, { variant: "ghost", size: "sm", "aria-label": t('customPet'), title: t('customPet'), onClick: () => { setUploadOpen(true); setNotice(undefined); }, children: t('customize') }), _jsx(Button, { variant: "ghost", size: "sm", className: css.iconButton, icon: _jsx(IconSettingsOutline16, { size: 14 }), "aria-label": t('petSettings'), title: t('petSettings'), onClick: () => { setSettingsOpen(true); } })] })] }), _jsx("section", { className: css.presetCard, children: _jsxs("div", { className: css.presetList, children: [PRESETS.map(([presetId, label]) => {
                            const selected = state.customSprite === undefined && presetId === activePresetId;
                            return (_jsxs("div", { className: css.presetRow, "data-selected": selected ? 'true' : undefined, children: [_jsx("span", { className: css.presetArtwork, children: _jsx(PetVisual, { presetId: presetId, motion: state.motion }) }), _jsxs("span", { className: css.presetCopy, children: [_jsx("strong", { children: t(label) }), _jsx("span", { children: t(PRESET_DESCRIPTION_BY_ID[presetId]) })] }), _jsx(Button, { variant: selected ? 'primary' : 'ghost', size: "sm", disabled: selected, "aria-pressed": selected, onClick: () => { actions.setPreset(presetId); setNotice(undefined); }, children: t(selected ? 'selected' : 'select') })] }, presetId));
                        }), customPetsOf(state).map((pet) => {
                            const selected = pet.status === 'ready' && state.activeCustomPetId === pet.id;
                            return (_jsxs("div", { className: css.presetRow, "data-selected": selected ? 'true' : undefined, children: [_jsx("span", { className: css.presetArtwork, children: _jsx(PetVisual, { customSprite: pet.sprite, previewImage: pet.status === 'ready' ? undefined : pet.sourceImage, motion: state.motion }) }), _jsxs("span", { className: css.presetCopy, children: [_jsx("strong", { children: pet.name }), _jsx("span", { children: pet.status === 'creating' ? t('creatingDescription') : pet.status === 'failed' ? pet.error ?? t('creationFailed') : pet.description })] }), pet.status === 'creating' ? _jsx("span", { className: css.status, children: t('creating') }) : pet.status === 'failed' ? _jsx("span", { className: css.status, "data-error": "true", children: t('failed') }) : (_jsx(Button, { variant: selected ? 'primary' : 'ghost', size: "sm", disabled: selected, "aria-pressed": selected, onClick: () => { actions.selectCustomPet(pet.id); setNotice(undefined); }, children: t(selected ? 'selected' : 'select') }))] }, pet.id));
                        })] }) }), _jsx("input", { ref: inputRef, id: "dsh-pet-upload", className: css.fileInput, type: "file", accept: "image/png,image/jpeg,image/gif,image/webp,image/avif,image/bmp", onChange: (event) => { void upload(event.currentTarget.files?.[0]); } }), _jsxs(PetModal, { open: uploadOpen, onClose: () => { setUploadOpen(false); }, title: t('uploadTitle'), closeLabel: t('close'), className: css.modal ?? '', footer: (_jsxs(_Fragment, { children: [_jsx(Button, { variant: "outline", disabled: creating, onClick: () => { inputRef.current?.click(); }, children: t(draftImage === undefined ? 'chooseImage' : 'replace') }), _jsx(Button, { variant: "primary", disabled: draftImage === undefined || creating, onClick: () => { void create(); }, children: t(creating ? 'creating' : 'makePet') })] })), children: [_jsxs("button", { type: "button", className: css.uploadZone, onClick: () => { inputRef.current?.click(); }, children: [_jsx("span", { className: css.uploadPreview, children: _jsx(PetVisual, { previewImage: draftImage, presetId: activePresetId }) }), _jsx("strong", { children: t('chooseImage') }), _jsx("span", { children: t('uploadFormats') })] }), _jsx("p", { className: css.notice, "data-error": notice?.error ? 'true' : undefined, "aria-live": "polite", children: notice === undefined ? '' : t(notice.key) })] }), _jsx(PetModal, { open: settingsOpen, onClose: () => { setSettingsOpen(false); }, title: t('petSettings'), closeLabel: t('close'), className: css.modal ?? '', footer: _jsx(Button, { variant: "primary", onClick: () => { setSettingsOpen(false); }, children: t('done') }), children: _jsxs("div", { className: css.settingsBody, children: [_jsxs("label", { className: css.field, children: [_jsxs("span", { className: css.fieldHeading, children: [_jsx("strong", { children: t('size') }), _jsx("span", { children: t('sizeValue', { size: state.size }) })] }), _jsx("input", { type: "range", min: "56", max: "120", step: "4", value: state.size, onChange: (event) => { actions.setSize(Number(event.currentTarget.value)); } })] }), _jsxs("label", { className: css.field, children: [_jsx("span", { className: css.fieldHeading, children: _jsx("strong", { children: t('motion') }) }), _jsxs("select", { value: state.motion, onChange: (event) => { actions.setMotion(event.currentTarget.value); }, children: [_jsx("option", { value: "system", children: t('motionSystem') }), _jsx("option", { value: "full", children: t('motionFull') }), _jsx("option", { value: "still", children: t('motionStill') })] })] })] }) })] }));
}
//# sourceMappingURL=PetSettingsTab.js.map