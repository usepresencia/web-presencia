// src/lib/ui/animated-number.tsx
'use client';

import { useEffect, useState } from 'react';

interface AnimatedNumberProps {
    value: number;
    options?: Intl.NumberFormatOptions;
    locale?: string;
}

export function AnimatedNumber({ value, options, locale = 'pt-BR' }: AnimatedNumberProps) {
    const [displayValue, setDisplayValue] = useState(value);

    useEffect(() => {
        if (displayValue === value) return;

        let startTime: number;
        let frameId: number;
        const duration = 800;
        const startValue = displayValue;

        const animate = (timestamp: number) => {
            if (!startTime) startTime = timestamp;
            const progress = Math.min((timestamp - startTime) / duration, 1);
            const ease = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
            setDisplayValue(startValue + (value - startValue) * ease);
            if (progress < 1) {
                frameId = requestAnimationFrame(animate);
            } else {
                setDisplayValue(value);
            }
        };

        frameId = requestAnimationFrame(animate);

        return () => {
            cancelAnimationFrame(frameId);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [value]);

    return <>{displayValue.toLocaleString(locale, options)}</>;
}
