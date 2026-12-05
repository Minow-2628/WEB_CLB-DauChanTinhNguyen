import api from './api';

// Lấy danh sách bài viết
export const getPostsAPI = async () => {
    const response = await api.get('/posts');
    return response.data;
};

// Lấy chi tiết bài viết
export const getPostByIdAPI = async (id) => {
    const response = await api.get(`/posts/${id}`);
    return response.data;
};

// Tạo bài viết mới
export const createPostAPI = async (formData) => {
    const response = await api.post('/posts', formData);
    return response.data;
};

// Cập nhật bài viết
export const updatePostAPI = async (id, formData) => {
    const response = await api.put(`/posts/${id}`, formData);
    return response.data;
};

// Xóa bài viết
export const deletePostAPI = async (id) => {
    const response = await api.delete(`/posts/${id}`);
    return response.data;
};
