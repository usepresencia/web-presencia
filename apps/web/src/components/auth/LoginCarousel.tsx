'use client';

import messages from '@/data/login-messages.json';
import { useEffect, useState } from 'react';

export function LoginCarousel() {
    const [currentIndex, setCurrentIndex] = useState(0);

    useEffect(() => {
        const interval = setInterval(() => {
            setCurrentIndex(prevIndex => (prevIndex + 1) % messages.length);
        }, 5000); // Rotate every 5 seconds

        return () => clearInterval(interval);
    }, []);

    return (
        <div className="flex flex-col">
            <div className="relative h-48 w-full overflow-hidden">
                {messages.map((message, index) => (
                    <div
                        key={index}
                        className={`absolute top-0 left-0 w-full transition-all duration-500 ease-in-out ${
                            index === currentIndex
                                ? 'opacity-100 translate-x-0'
                                : 'opacity-0 translate-x-8'
                        }`}
                    >
                        <h1 className="mb-6 text-4xl font-bold tracking-tight text-gray-900 md:text-5xl">
                            {message.title}
                        </h1>
                        <p className="text-lg text-gray-600">{message.text}</p>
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
                                ? 'w-8 bg-gradient-to-r from-[#fab81c] to-[#ea5643]'
                                : 'w-2 bg-gray-300 hover:bg-gray-400'
                        }`}
                        aria-label={`Go to slide ${index + 1}`}
                    />
                ))}
            </div>
        </div>
    );
}
