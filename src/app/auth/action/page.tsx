import { Suspense } from 'react';
import { ActionHandler } from './_components/ActionHandler';

export default function AuthActionPage() {
    return (
        <Suspense
            fallback={
                <div className="flex min-h-screen items-center justify-center">
                    <div className="border-primary h-10 w-10 animate-spin rounded-full border-2 border-t-transparent" />
                </div>
            }
        >
            <ActionHandler />
        </Suspense>
    );
}
