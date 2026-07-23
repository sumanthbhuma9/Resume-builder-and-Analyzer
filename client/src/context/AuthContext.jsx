import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || (import.meta.env.PROD ? '' : 'http://localhost:3000');

// Helper for safe JSON response parsing
const parseJsonResponse = async (response) => {
    const text = await response.text();
    try {
        return JSON.parse(text);
    } catch (e) {
        if (!response.ok) {
            throw new Error(`Server endpoint error (${response.status}). Please ensure backend API URL (VITE_API_BASE_URL) is configured in your environment.`);
        }
        return { message: text };
    }
};

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(() => localStorage.getItem('token') || '');
    const [loading, setLoading] = useState(true);

    const fetchUserData = async (authToken) => {
        try {
            const response = await fetch(`${API_BASE_URL}/api/users/data`, {
                headers: {
                    'Authorization': authToken
                }
            });
            if (response.ok) {
                const data = await parseJsonResponse(response);
                setUser(data.user);
            } else if (response.status === 401) {
                logout();
            }
        } catch (error) {
            console.error('Could not reach server to verify token:', error.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (token) {
            fetchUserData(token);
        } else {
            setUser(null);
            setLoading(false);
        }
    }, [token]);

    const login = async (email, password) => {
        const response = await fetch(`${API_BASE_URL}/api/users/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });

        const data = await parseJsonResponse(response);
        if (!response.ok) {
            throw new Error(data.message || 'Login failed');
        }
        setToken(data.token);
        localStorage.setItem('token', data.token);
        setUser(data.user);
        return data;
    };

    const register = async (name, email, password) => {
        const response = await fetch(`${API_BASE_URL}/api/users/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, email, password })
        });

        const data = await parseJsonResponse(response);
        if (!response.ok) {
            throw new Error(data.message || 'Registration failed');
        }
        setToken(data.token);
        localStorage.setItem('token', data.token);
        setUser(data.user);
        return data;
    };

    const logout = () => {
        setToken('');
        setUser(null);
        localStorage.removeItem('token');
    };

    return (
        <AuthContext.Provider value={{ user, token, loading, login, register, logout, fetchUserData }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
