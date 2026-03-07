/**
 * Carrossel de mensagens na tela de login com transição automática.
 *
 * @module LoginCarousel
 * @author agendaflow.com.br
 */

'use client';

import { useEffect, useState } from 'react';

export type LoginMessage = { title: string; text: string };

type LoginCarouselProps = {
    messages: LoginMessage[];
};

export function LoginCarousel({ messages }: LoginCarouselProps) {
    const [currentIndex, setCurrentIndex] = useState(0);
    const totalSlides = messages.length;

    useEffect(() => {
        if (totalSlides <= 0) return;
        const interval = setInterval(() => {
            setCurrentIndex(prevIndex => (prevIndex + 1) % totalSlides);
        }, 5000);

        return () => clearInterval(interval);
    }, [totalSlides]);

    if (totalSlides <= 0) return null;

    return (
        <div className="flex flex-col">
            <div className="relative min-h-[12rem] w-full overflow-hidden md:min-h-72">
                {messages.map((message, index) => (
                    <div
                        key={`${index}-${message.title}`}
                        className={`absolute inset-0 flex w-full flex-col transition-all duration-500 ease-in-out ${
                            index === currentIndex
                                ? 'translate-x-0 opacity-100'
                                : 'translate-x-8 opacity-0'
                        }`}
                    >
                        <h1 className="text-foreground mb-3 shrink-0 text-4xl leading-tight font-bold tracking-tight md:text-5xl md:leading-tight">
                            {message.title}
                        </h1>
                        <p className="text-muted-foreground min-h-0 flex-1 text-lg leading-snug">
                            {message.text}
                        </p>
                    </div>
                ))}
            </div>

            <div className="mt-8 flex gap-2">
                {messages.map((_, index) => (
                    <button
                        key={index}
                        onClick={() => setCurrentIndex(index)}
                        className={`h-2 rounded-full transition-all duration-300 ${
                            index === currentIndex
                                ? 'bg-primary-gradient w-8'
                                : 'bg-input hover:bg-border w-2'
                        }`}
                        aria-label={`Go to slide ${index + 1}`}
                    />
                ))}
            </div>
        </div>
    );
}
