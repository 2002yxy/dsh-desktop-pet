import { type ReactNode } from 'react';
/** Community-plugin-owned modal that stays above the Harness Settings surface. */
export declare function PetModal({ open, onClose, title, closeLabel, children, footer, className, }: {
    open: boolean;
    onClose: () => void;
    title: string;
    closeLabel: string;
    children?: ReactNode;
    footer?: ReactNode;
    className?: string;
}): import("react").JSX.Element | null;
//# sourceMappingURL=PetModal.d.ts.map