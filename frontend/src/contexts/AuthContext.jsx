
import React, { createContext, useContext, useEffect, useState } from 'react';

import {
    loginAPI,
    registerAPI,
    getMeAPI
} from '../services/authService.js';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // Kiem tra phien đăng nhập khi mo website
    useEffect(() => {
        const checkLogin = async () => {
            const token = localStorage.getItem('token');

            if (token) {
                try {
                    const data = await getMeAPI(token);
                    setUser(data.user);
                } catch (error) {
                    localStorage.removeItem('token');
                    setUser(null);
                }
            }

            setLoading(false);
        };

        checkLogin();
    }, []);

    // Đăng nhập
    const login = async (email, password) => {
        const data = await loginAPI(email, password);

        localStorage.setItem('token', data.token);
        setUser(data.user);

        return data;
    };

    // Đăng ký
    const register = async (fullName, email, password) => {
        return await registerAPI(fullName, email, password);
    };

    // Đăng xuất
    const logout = () => {
        localStorage.removeItem('token');
        setUser(null);
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                loading,
                login,
                register,
                logout,
                isAdmin: user?.role === 'admin',
                isMember: user?.role === 'member'
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    return useContext(AuthContext);
};
