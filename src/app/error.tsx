'use client';

import { useEffect } from 'react';
import ScrollReveal from '@/components/animations/ScrollReveal';
import GlassButtonAction from '@/components/ui/GlassButtonAction';
import GlassButtonLink from '@/components/ui/GlassButtonLink';

export default function Error({
    error,
    reset,
}: {
    error: Error & { digest?: string };
    reset: () => void;
}) {
    useEffect(() => {
        // Log the error to an error reporting service
        console.error(error);
    }, [error]);

    return (
        <div className="min-h-screen flex flex-col items-center justify-center p-4 text-center bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white">
            <ScrollReveal direction="up" delay={0.1}>
                <div>
                    <div className="text-6xl mb-6">⚠️</div>
                    <h2 className="text-3xl md:text-5xl font-bold mb-4">কিছু একটা সমস্যা হয়েছে!</h2>
                    <p className="text-lg text-slate-600 dark:text-slate-400 mb-2">Something went wrong.</p>
                    <p className="text-sm text-slate-400 dark:text-slate-500 mb-8 max-w-md mx-auto">
                        আমরা এই বিষয়ে অবগত এবং সমাধান করার চেষ্টা করছি।
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                        <GlassButtonAction
                            onClick={() => reset()}
                            className="glass-control-primary min-h-[48px] px-6"
                        >
                            <span className="font-bengali text-base font-bold leading-relaxed tracking-normal py-1">আবার চেষ্টা করুন</span>
                        </GlassButtonAction>
                        <GlassButtonLink href="/" material="clear" className="min-h-[48px]">
                            <span className="font-bengali text-base font-semibold leading-relaxed tracking-normal py-1">হোম পেজে যান</span>
                        </GlassButtonLink>
                    </div>
                </div>
            </ScrollReveal>
        </div>
    );
}
