import { Session, User } from '@eiaction/types';

export interface LoginCredentials {
    emailOrUsername: string;
    password: string;
}

export interface AuthResponse {
    success: boolean;
    session?: Session;
    error?: string;
}

export interface AuthContextType {
    user: User | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    login: (credentials: LoginCredentials) => Promise<AuthResponse>;
    logout: () => void;
}

export interface AdminUserData {
    id: string;
    email: string;
    username: string;
    password: string;
    role: 'admin' | 'user' | 'common';
    name?: string;
}
