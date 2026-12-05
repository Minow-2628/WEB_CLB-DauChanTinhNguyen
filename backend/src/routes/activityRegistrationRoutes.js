import express from 'express';

import {
    registerActivity,
    cancelActivityRegistration,
    getMyActivityRegistrations
} from '../controllers/activityRegistrationController.js';

import {
    protect
} from '../middlewares/authMiddleware.js';

const router = express.Router();

router.use(protect);

// Thanh vien xem cac hoat dong da dang ky
router.get('/my', getMyActivityRegistrations);

// Dang ky hoat dong
router.post('/:activityId/register', registerActivity);

// Huy dang ky
router.delete('/:activityId/register', cancelActivityRegistration);

export default router;
