import express from 'express';

import {
    getCertificateSummary,
    getMyCertificate,
    issueCertificate
} from '../controllers/certificateController.js';

import {
    protect,
    adminOnly
} from '../middlewares/authMiddleware.js';

const router = express.Router();

// Tat ca API deu yeu cau dang nhap
router.use(protect);

// Thanh vien xem chung nhan cua minh
router.get('/my', getMyCertificate);

// Admin xem danh sach va thong ke
router.get('/', adminOnly, getCertificateSummary);

// Admin cap chung nhan
router.post('/issue/:memberId', adminOnly, issueCertificate);

export default router;
