'use client';

import { authService } from '@/lib/auth/auth.service';
import { AuthContextType, AuthResponse, LoginCredentials } from '@/lib/auth/auth.types';
import { User } from '@eiaction/types';
import { useRouter } from 'next/navigation';
import React, { createContext, useContext, useEffect, useState } from 'react';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        const initAuth = () => {
            const session = authService.checkSession();
            if (session) {
                setUser(session.user);
            } else {
                setUser(null);
            }
            setIsLoading(false);
        };

        initAuth();
    }, []);

    const login = async (credentials: LoginCredentials): Promise<AuthResponse> => {
        setIsLoading(true);
        try {
            const response = await authService.login(credentials);
            if (response.success && response.session) {
                setUser(response.session.user);
                router.push('/'); // Redirect to dashboard after login
            }
            return response;
        } finally {
            setIsLoading(false);
        }
    };

    const logout = async () => {
        setIsLoading(true);
        await authService.logout();
        setUser(null);
        setIsLoading(false);
        router.push('/login');
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                isAuthenticated: !!user,
                isLoading,
                login,
                logout,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
