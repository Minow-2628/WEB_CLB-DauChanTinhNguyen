import mongoose from 'mongoose';
import User from '../models/User.js';
import Activity from '../models/Activity.js';
import Attendance from '../models/Attendance.js';

// Quet QR va ghi nhan diem danh
export const scanAttendance = async (req, res) => {
    try {
        const { activityId, qrCode } = req.body;

        if (!activityId || !qrCode) {
            return res.status(400).json({
                success: false,
                message: 'Thieu ma hoat dong hoac ma QR'
            });
        }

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

        const now = new Date();

        if (
            activity.status === 'cancelled' ||
            now < activity.startTime ||
            now > activity.endTime
        ) {
            return res.status(400).json({
                success: false,
                message: 'Hoat dong chua dien ra, da ket thuc hoac da bi huy'
            });
        }

        const member = await User.findOne({
            qrCode: String(qrCode).trim(),
            role: 'member',
            status: 'active'
        }).select('_id fullName email qrCode');

        if (!member) {
            return res.status(404).json({
                success: false,
                message: 'QR khong hop le hoac thanh vien khong hoat dong'
            });
        }

        const attendance = await Attendance.create({
            activity: activity._id,
            member: member._id,
            checkedBy: req.user.id
        });

        return res.status(201).json({
            success: true,
            message: 'Diem danh thanh cong',
            attendance: {
                _id: attendance._id,
                checkedAt: attendance.checkedAt,
                member: {
                    id: member._id,
                    fullName: member.fullName,
                    email: member.email
                },
                activity: {
                    id: activity._id,
                    title: activity.title
                }
            }
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: 'Thanh vien nay da duoc diem danh trong hoat dong'
            });
        }

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Lay danh sach diem danh cua mot hoat dong
export const getAttendanceByActivity = async (req, res) => {
    try {
        const { activityId } = req.params;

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

        const attendanceList = await Attendance.find({
            activity: activityId
        })
            .populate('member', 'fullName email')
            .populate('checkedBy', 'fullName')
            .sort({ checkedAt: -1 });

        return res.json({
            success: true,
            activity: {
                id: activity._id,
                title: activity.title
            },
            total: attendanceList.length,
            attendance: attendanceList
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
