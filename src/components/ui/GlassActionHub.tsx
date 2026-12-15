'use client';

import { RefreshCcw, HelpCircle } from 'lucide-react';
import { GlassButtonGroup, GlassButtonGroupItem } from '@/components/liquid-glass/glass-button-group';

/**
 * Sentence Builder action hub as one body of liquid glass: Reset and Hint
 * share a single lens at `size="lg"` (48px), with the item's word revealed
 * beside its icon on hover/focus/touch. Loaded via `next/dynamic` from
 * the sentence-builder page only after the deferred-glass gate passes, so
 * the button-group/popup code never downloads on glass-less devices.
 */

interface GlassActionHubProps {
    onReset: () => void;
    onHint: () => void;
    resetDisabled: boolean;
    hintDisabled: boolean;
}

export default function GlassActionHub({ onReset, onHint, resetDisabled, hintDisabled }: GlassActionHubProps) {
    return (
        <GlassButtonGroup
            size="lg"
            material="tinted"
            aria-label="Sentence actions"
            className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm"
        >
            <GlassButtonGroupItem
                reveal="Reset blocks"
                aria-label="Reset blocks"
                title="Reset Blocks"
                onClick={onReset}
                disabled={resetDisabled}
                className="text-slate-500 dark:text-slate-400 touch-manipulation min-h-[44px] min-w-[44px]"
            >
                <RefreshCcw className="w-5 h-5" aria-hidden />
            </GlassButtonGroupItem>
            <GlassButtonGroupItem
                reveal="Show hint"
                aria-label="Show hint"
                title="Show Hint"
                onClick={onHint}
                disabled={hintDisabled}
                className="text-slate-500 dark:text-slate-400 touch-manipulation min-h-[44px] min-w-[44px]"
            >
                <HelpCircle className="w-5 h-5" aria-hidden />
            </GlassButtonGroupItem>
        </GlassButtonGroup>
    );
}
