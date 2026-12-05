import mongoose from 'mongoose';
import Activity from '../models/Activity.js';
import Attendance from '../models/Attendance.js';

// Xac dinh trang thai hoat dong theo thoi gian
const getActivityStatus = (activity) => {
    const now = new Date();

    if (activity.status === 'cancelled') {
        return 'cancelled';
    }

    if (now < new Date(activity.startTime)) {
        return 'upcoming';
    }

    if (now <= new Date(activity.endTime)) {
        return 'ongoing';
    }

    return 'completed';
};

// Lay danh sach hoat dong
export const getActivities = async (req, res) => {
    try {
        const activities = await Activity.find()
            .populate('createdBy', 'fullName email')
            .sort({ startTime: -1 });

        const result = activities.map(activity => ({
            ...activity.toObject(),
            status: getActivityStatus(activity)
        }));

        return res.json({
            success: true,
            activities: result
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Lay chi tiet mot hoat dong
export const getActivityById = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: 'Ma hoat dong khong hop le'
            });
        }

        const activity = await Activity.findById(req.params.id)
            .populate('createdBy', 'fullName email');

        if (!activity) {
            return res.status(404).json({
                success: false,
                message: 'Khong tim thay hoat dong'
            });
        }

        return res.json({
            success: true,
            activity: {
                ...activity.toObject(),
                status: getActivityStatus(activity)
            }
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Tao hoat dong moi
export const createActivity = async (req, res) => {
    try {
        const { title, description, location, startTime, endTime } = req.body;

        if (!title || !startTime || !endTime) {
            return res.status(400).json({
                success: false,
                message: 'Vui long nhap ten, thoi gian bat dau va ket thuc'
            });
        }

        const start = new Date(startTime);
        const end = new Date(endTime);

        if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
            return res.status(400).json({
                success: false,
                message: 'Thoi gian khong hop le'
            });
        }

        if (end <= start) {
            return res.status(400).json({
                success: false,
                message: 'Thoi gian ket thuc phai sau thoi gian bat dau'
            });
        }

        const activity = await Activity.create({
            title: title.trim(),
            description: description || '',
            location: location || '',
            startTime: start,
            endTime: end,
            createdBy: req.user.id
        });

        return res.status(201).json({
            success: true,
            message: 'Tao hoat dong thanh cong',
            activity
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Cap nhat hoat dong
export const updateActivity = async (req, res) => {
    try {
        const { title, description, location, startTime, endTime, status } = req.body;

        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: 'Ma hoat dong khong hop le'
            });
        }

        const activity = await Activity.findById(req.params.id);

        if (!activity) {
            return res.status(404).json({
                success: false,
                message: 'Khong tim thay hoat dong'
            });
        }

        const nextStart = startTime !== undefined
            ? new Date(startTime)
            : activity.startTime;

        const nextEnd = endTime !== undefined
            ? new Date(endTime)
            : activity.endTime;

        if (
            Number.isNaN(nextStart.getTime()) ||
            Number.isNaN(nextEnd.getTime()) ||
            nextEnd <= nextStart
        ) {
            return res.status(400).json({
                success: false,
                message: 'Thoi gian hoat dong khong hop le'
            });
        }

        if (title !== undefined) {
            if (!title.trim()) {
                return res.status(400).json({
                    success: false,
                    message: 'Ten hoat dong khong duoc de trong'
                });
            }
            activity.title = title.trim();
        }

        if (description !== undefined) activity.description = description;
        if (location !== undefined) activity.location = location;
        if (startTime !== undefined) activity.startTime = nextStart;
        if (endTime !== undefined) activity.endTime = nextEnd;

        if (status !== undefined) {
            if (!['upcoming', 'ongoing', 'completed', 'cancelled'].includes(status)) {
                return res.status(400).json({
                    success: false,
                    message: 'Trang thai hoat dong khong hop le'
                });
            }
            activity.status = status;
        }

        await activity.save();

        return res.json({
            success: true,
            message: 'Cap nhat hoat dong thanh cong',
            activity: {
                ...activity.toObject(),
                status: getActivityStatus(activity)
            }
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Xoa hoat dong neu chua co diem danh
export const deleteActivity = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: 'Ma hoat dong khong hop le'
            });
        }

        const activity = await Activity.findById(req.params.id);

        if (!activity) {
            return res.status(404).json({
                success: false,
                message: 'Khong tim thay hoat dong'
            });
        }

        const attendanceCount = await Attendance.countDocuments({
            activity: activity._id
        });

        if (attendanceCount > 0) {
            return res.status(400).json({
                success: false,
                message: 'Hoat dong da co diem danh, khong the xoa'
            });
        }

        await activity.deleteOne();

        return res.json({
            success: true,
            message: 'Xoa hoat dong thanh cong'
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
