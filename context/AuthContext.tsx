'use client';

import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { logout as apiLogout } from '@/lib/api';

// User type - token is no longer stored (handled by HttpOnly cookies)
interface User {
    _id: string;
    name: string;
    email: string;
    role: string;
    avatar?: string;
    lastLogin?: string;
}

interface AuthContextType {
    user: User | null;
    login: (userData: User) => void;
    logout: () => void;
    clearSession: () => void;
    loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        // Check for stored user data on mount
        // Note: We only store non-sensitive user info (name, email, role)
        // The auth token is in an HttpOnly cookie managed by the browser
        const storedUser = localStorage.getItem('userInfo');
        if (storedUser) {
            try {
                const parsed = JSON.parse(storedUser);
                // Remove token from old stored data if present
                const { token, ...userWithoutToken } = parsed;
                setUser(userWithoutToken);
            } catch (error) {
                console.error('Failed to parse user info', error);
                localStorage.removeItem('userInfo');
            }
        }
        setLoading(false);
    }, []);

    const login = useCallback((userData: User) => {
        // Don't store token - it's in HttpOnly cookie
        const { ...userWithoutToken } = userData;
        setUser(userWithoutToken);
        localStorage.setItem('userInfo', JSON.stringify(userWithoutToken));
    }, []);

    const logout = useCallback(async () => {
        setUser(null);
        localStorage.removeItem('userInfo');
        localStorage.removeItem('restaurantId');

        // Call API logout to clear the HttpOnly cookie
        await apiLogout();
    }, []);

    // Force clear session (used by 401/403 interceptor)
    const clearSession = useCallback(() => {
        setUser(null);
        localStorage.removeItem('userInfo');
        localStorage.removeItem('restaurantId');
    }, []);

    return (
        <AuthContext.Provider value={{ user, login, logout, clearSession, loading }}>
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
