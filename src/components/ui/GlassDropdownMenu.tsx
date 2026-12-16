'use client';

import { useEffect, useState, type ComponentType } from 'react';
import { Menu, MenuContent, MenuItem, MenuSeparator, MenuTrigger } from '@ui-sdk/react/menu';
import { useDeferredGlassMount } from '@/lib/glass-preference';
import type { GlassDropdownMenuProps } from './GlassDropdownMenu.types';

export type { GlassDropdownMenuProps, GlassMenuItemDef } from './GlassDropdownMenu.types';

/**
 * An action menu with accessible UI SDK behaviour in both states:
 *  - until the page is idle (and permanently on reduced-motion / low-end /
 *    no-WebGL2 devices) it renders a CSS frosted menu using UI SDK's Menu
 *    primitives directly, so no glass popup chunk is downloaded;
 *  - once allowed and idle, it lazy-loads `GlassDropdownMenuKit`, which is
 *    the vendored kit menu (popup swells out of its trigger, neon-less
 *    liquid glass surface) wrapping the same UI SDK behaviour.
 *
 * Items are 44px tall in both states, and the trigger defaults to a 44px
 * glass pill; pass `triggerClassName` / `className` for layout tweaks.
 */

const TRIGGER_LOOK =
    'inline-flex h-11 min-h-11 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full border border-black/10 bg-white/60 px-4 text-sm font-semibold whitespace-nowrap text-neutral-900 shadow-sm outline-none backdrop-blur-md select-none transition-transform duration-150 active:scale-[0.97] touch-manipulation focus-visible:ring-2 focus-visible:ring-[#c47e2e] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-40 dark:border-white/15 dark:bg-white/10 dark:text-white [&_svg]:size-4 [&_svg]:shrink-0';

const CONTENT_LOOK =
    'z-[90] min-w-52 rounded-3xl border border-black/10 bg-white/85 p-1.5 text-[15px] text-neutral-900 shadow-2xl shadow-black/10 outline-none backdrop-blur-xl backdrop-saturate-150 dark:border-white/15 dark:bg-neutral-900/85 dark:text-white';

const ITEM_LOOK =
    'relative flex min-h-11 cursor-pointer items-center gap-2.5 rounded-2xl px-3.5 py-2 font-medium whitespace-nowrap outline-none select-none touch-manipulation data-[disabled]:cursor-not-allowed data-[disabled]:opacity-40 data-[highlighted]:bg-black/8 dark:data-[highlighted]:bg-white/10 data-[destructive]:text-red-600 dark:data-[destructive]:text-red-400 [&_svg]:size-4 [&_svg]:shrink-0';

function FallbackMenu({
    ariaLabel,
    trigger,
    triggerClassName = '',
    items,
    header,
    footer,
    align = 'end',
    contentClassName = '',
    open,
    onOpenChange,
}: GlassDropdownMenuProps) {
    const control = open !== undefined ? { open, onOpenChange } : {};
    return (
        <Menu {...control}>
            <MenuTrigger aria-label={ariaLabel} className={`${TRIGGER_LOOK} ${triggerClassName}`}>
                {trigger}
            </MenuTrigger>
            <MenuContent align={align} sideOffset={10} className={`${CONTENT_LOOK} ${contentClassName}`}>
                {header && <div className="px-3.5 pt-2 pb-2.5 text-sm">{header}</div>}
                {items.map((item) => (
                    <div key={item.id}>
                        {item.separatorBefore && <MenuSeparator className="mx-3.5 my-1 h-px bg-black/10 dark:bg-white/15" />}
                        <MenuItem
                            disabled={item.disabled}
                            destructive={item.destructive}
                            onSelect={() => item.onSelect?.()}
                            className={ITEM_LOOK}
                        >
                            {item.icon}
                            <span className="flex min-w-0 flex-1 flex-col">
                                <span className="truncate">{item.label}</span>
                                {item.description && (
                                    <span className="truncate text-xs font-normal opacity-60">{item.description}</span>
                                )}
                            </span>
                            {item.hint && <span className="ml-3 shrink-0 text-xs opacity-50">{item.hint}</span>}
                        </MenuItem>
                    </div>
                ))}
                {footer && <div className="mt-1 border-t border-black/10 px-3.5 pt-2.5 pb-1.5 text-xs dark:border-white/15">{footer}</div>}
            </MenuContent>
        </Menu>
    );
}

export default function GlassDropdownMenu(props: GlassDropdownMenuProps) {
    const mounted = useDeferredGlassMount();
    const [KitMenu, setKitMenu] = useState<ComponentType<GlassDropdownMenuProps> | null>(null);

    useEffect(() => {
        if (!mounted) {
            setKitMenu(null);
            return;
        }
        let live = true;
        import('./GlassDropdownMenuKit').then(
            (mod) => {
                if (live) setKitMenu(() => mod.default);
            },
            () => {},
        );
        return () => {
            live = false;
        };
    }, [mounted]);

    if (!KitMenu) {
        return <FallbackMenu {...props} />;
    }
    return <KitMenu {...props} />;
}
