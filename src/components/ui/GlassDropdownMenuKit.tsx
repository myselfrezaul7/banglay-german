'use client';

import {
    GlassDropdownMenu,
    GlassDropdownMenuContent,
    GlassDropdownMenuItem,
    GlassDropdownMenuSeparator,
    GlassDropdownMenuTrigger,
} from '@/components/liquid-glass/glass-dropdown-menu';
import type { GlassDropdownMenuProps } from './GlassDropdownMenu.types';

/**
 * The lazy-loaded kit menu: vendored `GlassDropdownMenu` + friends, with the
 * app's 44px touch floor bumped over the kit's 40px items/trigger. Loaded
 * only after `useDeferredGlassMount` passes (see `GlassDropdownMenu.tsx`).
 */

const TRIGGER_BUMP = 'h-11! min-h-11 touch-manipulation focus-visible:ring-[#c47e2e]! [&_svg]:size-4 [&_svg]:shrink-0';
const ITEM_BUMP = 'h-11! min-h-11 touch-manipulation';
const HEADER_CLASS = 'px-3.5 pt-2 pb-2.5 text-sm font-normal text-neutral-900 dark:text-white';
const FOOTER_CLASS = 'mt-1 border-t border-black/10 px-3.5 pt-2.5 pb-1.5 text-xs dark:border-white/15';

export default function GlassDropdownMenuKit({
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
        <GlassDropdownMenu {...control} tempo="quick">
            <GlassDropdownMenuTrigger aria-label={ariaLabel} className={`${TRIGGER_BUMP} ${triggerClassName}`}>
                {trigger}
            </GlassDropdownMenuTrigger>
            <GlassDropdownMenuContent align={align} sideOffset={10} className={`min-w-52! ${contentClassName}`}>
                {header && (
                    <div role="presentation" data-glass-item="" className={HEADER_CLASS}>
                        {header}
                    </div>
                )}
                {items.flatMap((item) => {
                    const nodes = [];
                    if (item.separatorBefore) {
                        nodes.push(<GlassDropdownMenuSeparator key={`${item.id}-sep`} />);
                    }
                    nodes.push(
                        <GlassDropdownMenuItem
                            key={item.id}
                            disabled={item.disabled}
                            destructive={item.destructive}
                            onSelect={() => item.onSelect?.()}
                            className={ITEM_BUMP}
                        >
                            {item.icon}
                            <span className="flex min-w-0 flex-1 flex-col">
                                <span className="truncate">{item.label}</span>
                                {item.description && (
                                    <span className="truncate text-xs font-normal opacity-60">{item.description}</span>
                                )}
                            </span>
                            {item.hint && <span className="ml-3 shrink-0 text-xs opacity-50">{item.hint}</span>}
                        </GlassDropdownMenuItem>,
                    );
                    return nodes;
                })}
                {footer && (
                    <div role="presentation" data-glass-item="" className={FOOTER_CLASS}>
                        {footer}
                    </div>
                )}
            </GlassDropdownMenuContent>
        </GlassDropdownMenu>
    );
}
