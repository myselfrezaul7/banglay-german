'use client';

import { Suspense, useEffect, useRef } from 'react';
import { useSearchParams } from 'next/navigation';

/**
 * Reports one URL query parameter to a client page (e.g. `?q=` on the
 * vocabulary page, `?open=` on sentences). Used by the global search palette
 * for deep links that prefill or expand the target content.
 *
 * `useSearchParams()` requires a Suspense boundary on statically rendered
 * routes, so the reader lives inside this tiny boundary and pages render it
 * only after their `mounted` gate. Updates on same-route navigations (the
 * palette pushing a new `?q=` while the page stays mounted) flow through the
 * `value` dependency.
 */
interface SearchParamSyncProps {
    name: string;
    onValue: (value: string | null) => void;
}

function ParamReader({ name, onValue }: SearchParamSyncProps) {
    const params = useSearchParams();
    const value = params.get(name);
    const callback = useRef(onValue);

    useEffect(() => {
        callback.current = onValue;
    });

    useEffect(() => {
        callback.current(value);
    }, [value]);

    return null;
}

export default function SearchParamSync(props: SearchParamSyncProps) {
    return (
        <Suspense fallback={null}>
            <ParamReader {...props} />
        </Suspense>
    );
}
