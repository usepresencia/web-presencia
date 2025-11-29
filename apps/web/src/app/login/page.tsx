import { LoginCarousel } from '@/components/auth/LoginCarousel';
import { LoginForm } from '@/components/auth/LoginForm';
import { Metadata } from 'next';
import Image from 'next/image';

export const metadata: Metadata = {
    title: 'Login - NeuroFlow',
    description: 'Acesse sua conta NeuroFlow',
};

export default function LoginPage() {
    return (
        <div className="flex min-h-screen flex-col md:flex-row">
            {/* Left Side - Hero/Branding */}
            <div className="hidden w-full flex-col justify-center bg-gray-50 p-8 md:flex md:w-1/2 md:p-12 lg:p-16">
                <div className="mx-auto w-full max-w-md">
                    {/* Logo */}
                    <div className="mb-12 flex items-center gap-3">
                        <Image
                            src="/neuroflow-icon.png"
                            alt="NeuroFlow Icon"
                            width={48}
                            height={48}
                            priority
                            className="h-12 w-12"
                        />
                        <span className="text-3xl font-bold text-[#1e293b]">NeuroFlow</span>
                    </div>

                    <LoginCarousel />

                    <div className="mt-auto pt-12 text-sm text-gray-500">
                        © 2025 Inc. Todos os direitos reservados.
                    </div>
                </div>
            </div>

            {/* Right Side - Login Form */}
            <div className="flex flex-1 w-full items-center justify-center bg-white p-8 md:w-1/2 md:p-12 lg:p-16">
                <div className="w-full max-w-md">
                    <div className="mb-8 flex justify-center md:hidden">
                        <Image
                            src="/neuroflow-icon.png"
                            alt="NeuroFlow Icon"
                            width={64}
                            height={64}
                            priority
                            className="h-16 w-16"
                        />
                    </div>

                    <LoginForm />
                </div>
            </div>
        </div>
    );
}
