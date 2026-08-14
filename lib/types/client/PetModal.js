import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useRef } from 'react';
import { IconCloseOutline16 } from '@deepseek-ai/dsh-client-ui-primitives';
import css from './PetModal.module.css';
/** Community-plugin-owned modal that stays above the Harness Settings surface. */
export function PetModal({ open, onClose, title, closeLabel, children, footer, className = '', }) {
    const dialogRef = useRef(null);
    useEffect(() => {
        if (!open)
            return;
        const dialog = dialogRef.current;
        if (dialog === null)
            return;
        if (typeof dialog.showModal === 'function')
            dialog.showModal();
        else
            dialog.setAttribute('open', '');
        const onKeyDown = (event) => {
            if (event.key === 'Escape')
                onClose();
        };
        document.addEventListener('keydown', onKeyDown);
        return () => {
            document.removeEventListener('keydown', onKeyDown);
            if (typeof dialog.close === 'function' && dialog.open)
                dialog.close();
        };
    }, [open, onClose]);
    if (!open)
        return null;
    const closeFromBackdrop = (event) => {
        if (event.target === event.currentTarget)
            onClose();
    };
    return (_jsxs("dialog", { ref: dialogRef, className: `${css.dialog} ${className}`, "aria-label": title, onCancel: (event) => { event.preventDefault(); onClose(); }, onClick: closeFromBackdrop, children: [_jsxs("div", { className: css.content, children: [_jsxs("div", { className: css.header, children: [_jsx("h2", { children: title }), _jsx("button", { type: "button", "aria-label": closeLabel, onClick: onClose, children: _jsx(IconCloseOutline16, { size: 14 }) })] }), children === undefined ? null : _jsx("div", { className: css.body, children: children })] }), footer === undefined ? null : _jsx("div", { className: css.footer, children: footer })] }));
}
//# sourceMappingURL=PetModal.js.map