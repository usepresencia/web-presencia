'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function GoogleCalendarOAuthPage() {
    const router = useRouter();

    useEffect(() => {
        router.replace('/configuracoes/calendario');
    }, [router]);

    return null;
}
