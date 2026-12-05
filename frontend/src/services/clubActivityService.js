import api from './api';

// Lay danh sach hoạt động
export const getActivitiesAPI = async () => {
    const response = await api.get('/activities');
    return response.data;
};

// Lay chi tiết hoạt động
export const getActivityDetailAPI = async (id) => {
    const response = await api.get(`/activities/${id}`);
    return response.data;
};

// Tao hoạt động
export const createActivityAPI = async (activityData) => {
    const response = await api.post('/activities', activityData);
    return response.data;
};

// Cập nhật hoạt động
export const updateActivityAPI = async (id, activityData) => {
    const response = await api.put(`/activities/${id}`, activityData);
    return response.data;
};

// Xóa hoạt động
export const deleteActivityAPI = async (id) => {
    const response = await api.delete(`/activities/${id}`);
    return response.data;
};

// Quet QR điểm danh
export const scanAttendanceAPI = async (activityId, qrCode) => {
    const response = await api.post('/attendance/scan', {
        activityId,
        qrCode
    });
    return response.data;
};

// Lay danh sach điểm danh
export const getAttendanceAPI = async (activityId) => {
    const response = await api.get(`/attendance/activity/${activityId}`);
    return response.data;
};
// Đăng ký hoạt động
export const registerActivityAPI = async (activityId) => {
    const response = await api.post(
        `/activity-registrations/${activityId}/register`
    );
    return response.data;
};

// Hủy đăng ký hoạt động
export const cancelActivityRegistrationAPI = async (activityId) => {
    const response = await api.delete(
        `/activity-registrations/${activityId}/register`
    );
    return response.data;
};

// Lay danh sach hoạt động da đăng ký
export const getMyActivityRegistrationsAPI = async () => {
    const response = await api.get('/activity-registrations/my');
    return response.data;
};
