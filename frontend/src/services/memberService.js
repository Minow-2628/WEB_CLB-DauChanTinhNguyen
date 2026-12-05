import api from './api.js';

// Lay danh sách thành viên
export const getMembersAPI = async (params = {}) => {
    const response = await api.get('/members', { params });
    return response.data;
};

// Them thành viên
export const createMemberAPI = async (memberData) => {
    const response = await api.post('/members', memberData);
    return response.data;
};

// Cập nhật thành viên
export const updateMemberAPI = async (id, memberData) => {
    const response = await api.put(`/members/${id}`, memberData);
    return response.data;
};

// Xóa thành viên
export const deleteMemberAPI = async (id) => {
    const response = await api.delete(`/members/${id}`);
    return response.data;
};

// Khoa tai khoan thành viên
export const lockMemberAPI = async (id) => {
    const response = await api.patch(`/members/${id}/lock`);
    return response.data;
};

// Mo khoa tai khoan thành viên
export const unlockMemberAPI = async (id) => {
    const response = await api.patch(`/members/${id}/unlock`);
    return response.data;
};

// Lay ma QR ca nhan cua thành viên
export const getMemberQRAPI = async (id) => {
    const response = await api.get(`/members/${id}/qr`);
    return response.data;
};

// Lay QR cua tai khoan dang đăng nhập
export const getMyQRAPI = async () => {
    const response = await api.get('/members/my-qr');
    return response.data;
};


