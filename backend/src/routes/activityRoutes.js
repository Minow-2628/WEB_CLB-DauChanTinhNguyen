import express from 'express';

import {
    getActivities,
    getActivityById,
    createActivity,
    updateActivity,
    deleteActivity
} from '../controllers/activityController.js';

import {
    protect,
    adminOnly
} from '../middlewares/authMiddleware.js';

const router = express.Router();

router.use(protect);

// Admin va thanh vien deu duoc xem hoat dong
router.get('/', getActivities);
router.get('/:id', getActivityById);

// Chi Admin duoc quan ly hoat dong
router.post('/', adminOnly, createActivity);
router.put('/:id', adminOnly, updateActivity);
router.delete('/:id', adminOnly, deleteActivity);

export default router;
