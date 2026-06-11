'use client';

import { useRouter } from 'next/navigation';

export default function NotFound() {
    const router = useRouter();

    return (
        <section className="bg-card flex min-h-screen items-center justify-center p-6">
            <div className="w-full max-w-lg text-center">
                <div
                    className="h-62.5 bg-contain bg-center bg-no-repeat sm:h-87.5"
                    style={{
                        backgroundImage:
                            'url(https://cdn.dribbble.com/users/285475/screenshots/2083086/dribbble_1.gif)',
                    }}
                    aria-hidden="true"
                >
                    <h1 className="text-foreground pt-2 text-6xl font-bold sm:text-8xl">404</h1>
                </div>

                <div className="-mt-10">
                    <h2 className="text-foreground mb-2 text-2xl font-bold">
                        Página não encontrada
                    </h2>
                    <p className="text-muted-foreground mb-8 text-sm">
                        A página que você está procurando não existe ou foi movida.
                    </p>
                    <button
                        onClick={() => router.push('/login')}
                        className="bg-primary-gradient text-primary-foreground inline-flex justify-center rounded-md px-6 py-2.5 text-sm font-semibold shadow-sm transition-all hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2"
                    >
                        Voltar ao início
                    </button>
                </div>
            </div>
        </section>
    );
}
