import express from 'express';

import {
    scanAttendance,
    getAttendanceByActivity
} from '../controllers/attendanceController.js';

import {
    protect,
    adminOnly
} from '../middlewares/authMiddleware.js';

const router = express.Router();

// Yeu cau dang nhap va quyen admin
router.use(protect);
router.use(adminOnly);

// Quet ma QR diem danh
router.post('/scan', scanAttendance);

// Lay danh sach diem danh theo hoat dong
router.get('/activity/:activityId', getAttendanceByActivity);

export default router;
