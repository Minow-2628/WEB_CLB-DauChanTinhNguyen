
import api from './api.js';

// Đăng nhập
export const loginAPI = async (email, password) => {
    const response = await api.post('/auth/login', {
        email,
        password
    });

    return response.data;
};

// Đăng ký
export const registerAPI = async (fullName, email, password) => {
    const response = await api.post('/auth/register', {
        fullName,
        email,
        password
    });

    return response.data;
};

// Lay thong tin tai khoan
export const getMeAPI = async (token) => {
    const response = await api.get('/auth/me', {
        headers: {
            Authorization: `Bearer ${token}`
        }
    });

    return response.data;
};
