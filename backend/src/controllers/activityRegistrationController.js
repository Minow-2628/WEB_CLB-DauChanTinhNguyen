import mongoose from 'mongoose';
import Activity from '../models/Activity.js';
import ActivityRegistration from '../models/ActivityRegistration.js';

// Thanh vien dang ky hoat dong
export const registerActivity = async (req, res) => {
    try {
        const { activityId } = req.params;
        const memberId = req.user.id;

        if (!mongoose.Types.ObjectId.isValid(activityId)) {
            return res.status(400).json({
                success: false,
                message: 'Ma hoat dong khong hop le'
            });
        }

        const activity = await Activity.findById(activityId);

        if (!activity) {
            return res.status(404).json({
                success: false,
                message: 'Khong tim thay hoat dong'
            });
        }

        if (activity.status === 'cancelled') {
            return res.status(400).json({
                success: false,
                message: 'Hoat dong da bi huy'
            });
        }

        if (new Date() >= new Date(activity.startTime)) {
            return res.status(400).json({
                success: false,
                message: 'Hoat dong da bat dau hoac da ket thuc, khong the dang ky'
            });
        }

        let registration = await ActivityRegistration.findOne({
            activity: activityId,
            member: memberId
        });

        if (registration && registration.status === 'registered') {
            return res.status(409).json({
                success: false,
                message: 'Ban da dang ky hoat dong nay roi'
            });
        }

        if (registration) {
            registration.status = 'registered';
            registration.registeredAt = new Date();
            await registration.save();
        } else {
            registration = await ActivityRegistration.create({
                activity: activityId,
                member: memberId
            });
        }

        return res.status(201).json({
            success: true,
            message: 'Dang ky hoat dong thanh cong',
            data: registration
        });
    } catch (error) {
        console.error('Loi dang ky hoat dong:', error);

        return res.status(500).json({
            success: false,
            message: 'Loi may chu khi dang ky hoat dong'
        });
    }
};

// Thanh vien huy dang ky
export const cancelActivityRegistration = async (req, res) => {
    try {
        const { activityId } = req.params;
        const memberId = req.user.id;

        const registration = await ActivityRegistration.findOne({
            activity: activityId,
            member: memberId,
            status: 'registered'
        });

        if (!registration) {
            return res.status(404).json({
                success: false,
                message: 'Ban chua dang ky hoat dong nay'
            });
        }

        const activity = await Activity.findById(activityId);

        if (!activity || new Date() >= new Date(activity.startTime)) {
            return res.status(400).json({
                success: false,
                message: 'Khong the huy dang ky khi hoat dong da bat dau'
            });
        }

        registration.status = 'cancelled';
        await registration.save();

        return res.json({
            success: true,
            message: 'Da huy dang ky hoat dong'
        });
    } catch (error) {
        console.error('Loi huy dang ky:', error);

        return res.status(500).json({
            success: false,
            message: 'Loi may chu khi huy dang ky'
        });
    }
};

// Lay danh sach dang ky cua thanh vien dang dang nhap
export const getMyActivityRegistrations = async (req, res) => {
    try {
        const registrations = await ActivityRegistration.find({
            member: req.user.id,
            status: 'registered'
        })
        .populate('activity')
        .sort({ registeredAt: -1 });

        return res.json({
            success: true,
            data: registrations
        });
    } catch (error) {
        console.error('Loi lay danh sach dang ky:', error);

        return res.status(500).json({
            success: false,
            message: 'Khong the lay danh sach dang ky'
        });
    }
};
