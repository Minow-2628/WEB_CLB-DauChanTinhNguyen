import mongoose from 'mongoose';

import User from '../models/User.js';
import Activity from '../models/Activity.js';
import Attendance from '../models/Attendance.js';
import Certificate from '../models/Certificate.js';

// Tinh so buoi tham gia va dieu kien chung nhan
const calculateParticipation = async (memberId) => {
    const now = new Date();

    const activities = await Activity.find({
        status: { $ne: 'cancelled' },
        endTime: { $lte: now }
    }).select('_id');

    const totalActivities = activities.length;

    let attendedActivities = 0;

    if (totalActivities > 0) {
        attendedActivities = await Attendance.countDocuments({
            member: memberId,
            activity: { $in: activities.map(item => item._id) },
            status: 'present'
        });
    }

    const participationRate = totalActivities > 0
        ? Math.round((attendedActivities / totalActivities) * 10000) / 100
        : 0;

    const eligible = totalActivities > 0 &&
        attendedActivities * 2 >= totalActivities;

    return {
        totalActivities,
        attendedActivities,
        participationRate,
        eligible
    };
};

// Admin xem danh sach va thong ke chung nhan
export const getCertificateSummary = async (req, res) => {
    try {
        const members = await User.find({
            role: 'member',
            status: 'active'
        }).select('fullName email');

        const certificates = await Certificate.find({
            member: { $in: members.map(member => member._id) }
        });

        const certificateMap = new Map(
            certificates.map(item => [
                String(item.member),
                item
            ])
        );

        const results = await Promise.all(
            members.map(async (member) => {
                const statistics = await calculateParticipation(member._id);

                return {
                    member: {
                        _id: member._id,
                        fullName: member.fullName,
                        email: member.email
                    },
                    ...statistics,
                    certificate: certificateMap.get(String(member._id)) || null
                };
            })
        );

        return res.status(200).json({
            success: true,
            totalActivities: await Activity.countDocuments({
                status: { $ne: 'cancelled' },
                endTime: { $lte: new Date() }
            }),
            totalMembers: members.length,
            eligibleMembers: results.filter(item => item.eligible).length,
            issuedCertificates: certificates.length,
            members: results
        });
    } catch (error) {
        console.error('GET CERTIFICATE SUMMARY ERROR:', error);

        return res.status(500).json({
            success: false,
            message: 'Khong the lay danh sach chung nhan',
            error: error.message
        });
    }
};

// Thanh vien xem thong tin chung nhan cua minh
export const getMyCertificate = async (req, res) => {
    try {
        const member = await User.findOne({
            _id: req.user.id,
            role: 'member',
            status: 'active'
        }).select('fullName email');

        if (!member) {
            return res.status(404).json({
                success: false,
                message: 'Khong tim thay tai khoan thanh vien'
            });
        }

        const statistics = await calculateParticipation(member._id);

        const certificate = await Certificate.findOne({
            member: member._id
        });

        return res.status(200).json({
            success: true,
            member,
            ...statistics,
            certificate
        });
    } catch (error) {
        console.error('GET MY CERTIFICATE ERROR:', error);

        return res.status(500).json({
            success: false,
            message: 'Khong the lay thong tin chung nhan',
            error: error.message
        });
    }
};

// Admin cap chung nhan cho thanh vien du dieu kien
export const issueCertificate = async (req, res) => {
    try {
        const { memberId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(memberId)) {
            return res.status(400).json({
                success: false,
                message: 'Ma thanh vien khong hop le'
            });
        }

        const member = await User.findOne({
            _id: memberId,
            role: 'member',
            status: 'active'
        });

        if (!member) {
            return res.status(404).json({
                success: false,
                message: 'Khong tim thay thanh vien hop le'
            });
        }

        const statistics = await calculateParticipation(member._id);

        if (!statistics.eligible) {
            return res.status(400).json({
                success: false,
                message: 'Thanh vien chua du dieu kien cap chung nhan',
                ...statistics
            });
        }

        const existingCertificate = await Certificate.findOne({
            member: member._id
        });

        if (existingCertificate) {
            return res.status(409).json({
                success: false,
                message: 'Thanh vien da duoc cap chung nhan',
                certificate: existingCertificate
            });
        }

        const certificate = await Certificate.create({
            member: member._id,
            totalActivities: statistics.totalActivities,
            attendedActivities: statistics.attendedActivities,
            participationRate: statistics.participationRate,
            issuedBy: req.user.id
        });

        return res.status(201).json({
            success: true,
            message: 'Cap chung nhan thanh cong',
            certificate
        });
    } catch (error) {
        console.error('ISSUE CERTIFICATE ERROR:', error);

        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: 'Chung nhan da ton tai'
            });
        }

        return res.status(500).json({
            success: false,
            message: 'Khong the cap chung nhan',
            error: error.message
        });
    }
};
