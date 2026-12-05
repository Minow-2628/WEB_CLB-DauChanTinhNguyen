
import api from './api.js';

// Lay danh sach thanh vien
export const getMembersAPI = async (params = {}) => {
    const response = await api.get('/members', { params });
    return response.data;
};

// Them thanh vien
export const createMemberAPI = async (memberData) => {
    const response = await api.post('/members', memberData);
    return response.data;
};

// Cap nhat thanh vien
export const updateMemberAPI = async (id, memberData) => {
    const response = await api.put(`/members/${id}`, memberData);
    return response.data;
};

// Xoa thanh vien
export const deleteMemberAPI = async (id) => {
    const response = await api.delete(`/members/${id}`);
    return response.data;
};
