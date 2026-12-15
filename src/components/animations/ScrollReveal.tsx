'use client';

import { motion, useInView } from 'framer-motion';
import { useEffect, useRef, useState, ReactNode } from 'react';

interface ScrollRevealProps {
    children: ReactNode;
    className?: string;
    delay?: number;
    direction?: 'up' | 'down' | 'left' | 'right';
    duration?: number;
}

export default function ScrollReveal({
    children,
    className = '',
    delay = 0,
    direction = 'up',
    duration = 0.6
}: ScrollRevealProps) {
    const ref = useRef(null);
    const isInView = useInView(ref, { once: true, margin: "-50px" });

    // Travel distance scales down on small screens so reveals feel like a
    // gentle rise on phones and a fuller sweep on desktop.
    const [travel, setTravel] = useState(24);
    useEffect(() => {
        const update = () => setTravel(window.innerWidth >= 1024 ? 48 : window.innerWidth >= 768 ? 36 : 24);
        update();
        window.addEventListener('resize', update);
        return () => window.removeEventListener('resize', update);
    }, []);

    const directions = {
        up: { y: travel },
        down: { y: -travel },
        left: { x: travel },
        right: { x: -travel }
    };

    return (
        <motion.div
            ref={ref}
            className={className}
            initial={{
                opacity: 0,
                ...directions[direction]
            }}
            animate={isInView ? {
                opacity: 1,
                x: 0,
                y: 0
            } : {}}
            transition={{
                duration,
                delay,
                ease: [0.25, 0.4, 0.25, 1]
            }}
        >
            {children}
        </motion.div>
    );
}
