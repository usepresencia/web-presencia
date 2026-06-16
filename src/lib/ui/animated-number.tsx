'use client';

import { useEffect, useRef, useState } from 'react';

interface AnimatedNumberProps {
    value: number;
    options?: Intl.NumberFormatOptions;
    locale?: string;
}

export function AnimatedNumber({ value, options, locale = 'pt-BR' }: AnimatedNumberProps) {
    const [displayValue, setDisplayValue] = useState(value);
    const displayRef = useRef(value);

    useEffect(() => {
        const startValue = displayRef.current;
        if (startValue === value) return;

        let startTime: number | undefined;
        let frameId: number;
        const duration = 800;

        const animate = (timestamp: number) => {
            if (startTime === undefined) startTime = timestamp;
            const progress = Math.min((timestamp - startTime) / duration, 1);
            const ease = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
            const current = startValue + (value - startValue) * ease;
            displayRef.current = current;
            setDisplayValue(current);
            if (progress < 1) {
                frameId = requestAnimationFrame(animate);
            } else {
                displayRef.current = value;
                setDisplayValue(value);
            }
        };

        frameId = requestAnimationFrame(animate);

        return () => {
            cancelAnimationFrame(frameId);
        };
    }, [value]);

    return <>{displayValue.toLocaleString(locale, options)}</>;
}
