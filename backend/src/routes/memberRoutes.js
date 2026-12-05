import express from 'express';

import {
    getMembers,
    createMember,
    updateMember,
    deleteMember,
    getPendingMembers,
    approveMember,
    rejectMember,
    lockMember,
    unlockMember,
    getMemberQR,
    getMyQR
} from '../controllers/memberController.js';

import {
    protect,
    adminOnly
} from '../middlewares/authMiddleware.js';

const router = express.Router();

// Tat ca API deu yeu cau dang nhap
router.use(protect);

// Thanh vien chi duoc xem QR cua chinh minh
router.get('/my-qr', getMyQR);

// Cac API ben duoi chi danh cho Admin
router.use(adminOnly);

// Danh sach va them thanh vien
router.get('/', getMembers);
router.post('/', createMember);

// Danh sach cho duyet
router.get('/pending', getPendingMembers);

// Duyet va tu choi
router.patch('/:id/approve', approveMember);
router.delete('/:id/reject', rejectMember);

// Khoa va mo khoa
router.patch('/:id/lock', lockMember);
router.patch('/:id/unlock', unlockMember);

// Admin xem QR cua thanh vien
router.get('/:id/qr', getMemberQR);

// Cap nhat va xoa thanh vien
router.put('/:id', updateMember);
router.delete('/:id', deleteMember);

export default router;
