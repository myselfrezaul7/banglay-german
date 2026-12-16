import type { ReactNode } from 'react';

/** One action in a glass dropdown menu. */
export interface GlassMenuItemDef {
    id: string;
    label: ReactNode;
    /** Optional second line under the label. */
    description?: ReactNode;
    icon?: ReactNode;
    /** Right-aligned hint (shortcut, status). */
    hint?: ReactNode;
    onSelect?: () => void;
    destructive?: boolean;
    disabled?: boolean;
    separatorBefore?: boolean;
}

/** Props shared by the CSS fallback and the lazy-loaded kit menu. */
export interface GlassDropdownMenuProps {
    /** Accessible name of the trigger button. */
    ariaLabel: string;
    /** Trigger content (label, avatar, chevron…). */
    trigger: ReactNode;
    triggerClassName?: string;
    items: GlassMenuItemDef[];
    /** Non-interactive block at the top of the menu (e.g. account identity). */
    header?: ReactNode;
    footer?: ReactNode;
    align?: 'start' | 'center' | 'end';
    /** Extra classes for the menu surface. */
    contentClassName?: string;
    /** Controlled open state (optional). */
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
}
