import { createContext, useContext, useEffect, useState } from 'react';
import { authAPI } from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const token = localStorage.getItem('access_token');
        if (token) {
            authAPI.me()
                .then((res) => setUser(res.data))
                .catch(() => localStorage.clear())
                .finally(() => setLoading(false));
        } else {
            setLoading(false);
        }
    }, []);

    const login = async (credentials) => {
        const { data } = await authAPI.login(credentials);
        localStorage.setItem('access_token', data.access_token);
        localStorage.setItem('refresh_token', data.refresh_token);
        setUser(data.user);
        return data.user;
    };

    const register = async (payload) => {
        const { data } = await authAPI.register(payload);
        localStorage.setItem('access_token', data.access_token);
        localStorage.setItem('refresh_token', data.refresh_token);
        setUser(data.user);
        return data.user;
    };

    const logout = async () => {
        const refresh = localStorage.getItem('refresh_token');
        try { await authAPI.logout(refresh); } catch { /* ignore */ }
        localStorage.clear();
        setUser(null);
    };

    const isAdmin = user?.role === 'admin';
    const isEditor = ['editor', 'admin'].includes(user?.role);
    const isAuthor = ['author', 'admin'].includes(user?.role);

    return (
        <AuthContext.Provider value={{ user, loading, login, register, logout, isAdmin, isEditor, isAuthor }}>
            {children}
        </AuthContext.Provider>
    );
}

export const useAuth = () => useContext(AuthContext);
