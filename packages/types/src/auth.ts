export interface User {
    id: string;
    email: string;
    username: string;
    role: 'admin' | 'user';
    name?: string;
    avatar?: string;
}

export interface Session {
    user: User;
    token: string;
    expiresAt: number;
}

export interface AuthState {
    user: User | null;
    isAuthenticated: boolean;
    isLoading: boolean;
}
