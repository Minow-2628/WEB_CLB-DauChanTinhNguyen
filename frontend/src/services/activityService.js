
const API_URL = 'http://localhost:5000/api/auth';

// Đăng nhập
export const loginAPI = async (email, password) => {
    const response = await fetch(`${API_URL}/login`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email, password })
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || 'Đăng nhập thất bại');
    }

    return data;
};

// Đăng ký
export const registerAPI = async (fullName, email, password) => {
    const response = await fetch(`${API_URL}/register`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ fullName, email, password })
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || 'Đăng ký thất bại');
    }

    return data;
};

// Lay thong tin tai khoan
export const getMeAPI = async (token) => {
    const response = await fetch(`${API_URL}/me`, {
        headers: {
            Authorization: `Bearer ${token}`
        }
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || 'Khong the lay thong tin tai khoan');
    }

    return data;
};
