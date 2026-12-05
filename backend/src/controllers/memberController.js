
import User from '../models/User.js';

// Lay danh sach thanh vien
export const getMembers = async (req, res) => {
    try {
        const { keyword = '', status = '' } = req.query;

        const filter = {
            role: 'member'
        };

        if (status) {
            filter.status = status;
        }

        if (keyword.trim()) {
            filter.$or = [
                { fullName: { $regex: keyword, $options: 'i' } },
                { email: { $regex: keyword, $options: 'i' } }
            ];
        }

        const members = await User.find(filter)
            .select('-password')
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            total: members.length,
            members
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Them thanh vien
export const createMember = async (req, res) => {
    try {
        const { fullName, email, password, status = 'active' } = req.body;

        if (!fullName || !email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Vui long nhap day du thong tin'
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                success: false,
                message: 'Mat khau phai co it nhat 6 ky tu'
            });
        }

        const normalizedEmail = email.toLowerCase().trim();

        const existing = await User.findOne({ email: normalizedEmail });

        if (existing) {
            return res.status(409).json({
                success: false,
                message: 'Email da ton tai'
            });
        }

        const bcrypt = await import('bcryptjs');
        const hashedPassword = await bcrypt.default.hash(password, 10);

        const member = await User.create({
            fullName: fullName.trim(),
            email: normalizedEmail,
            password: hashedPassword,
            role: 'member',
            status
        });

        res.status(201).json({
            success: true,
            message: 'Them thanh vien thanh cong',
            member: {
                id: member._id,
                fullName: member.fullName,
                email: member.email,
                role: member.role,
                status: member.status
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Cap nhat thanh vien
export const updateMember = async (req, res) => {
    try {
        const { fullName, email, status } = req.body;

        const member = await User.findOne({
            _id: req.params.id,
            role: 'member'
        });

        if (!member) {
            return res.status(404).json({
                success: false,
                message: 'Khong tim thay thanh vien'
            });
        }

        if (fullName) member.fullName = fullName.trim();

        if (email) {
            const normalizedEmail = email.toLowerCase().trim();

            const existing = await User.findOne({
                email: normalizedEmail,
                _id: { $ne: member._id }
            });

            if (existing) {
                return res.status(409).json({
                    success: false,
                    message: 'Email da duoc su dung'
                });
            }

            member.email = normalizedEmail;
        }

        if (status && ['active', 'pending', 'locked'].includes(status)) {
            member.status = status;
        }

        await member.save();

        res.json({
            success: true,
            message: 'Cap nhat thanh cong',
            member: {
                id: member._id,
                fullName: member.fullName,
                email: member.email,
                role: member.role,
                status: member.status
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Xoa thanh vien
export const deleteMember = async (req, res) => {
    try {
        const member = await User.findOneAndDelete({
            _id: req.params.id,
            role: 'member'
        });

        if (!member) {
            return res.status(404).json({
                success: false,
                message: 'Khong tim thay thanh vien'
            });
        }

        res.json({
            success: true,
            message: 'Xoa thanh vien thanh cong'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Lay danh sach tai khoan dang cho duyet
export const getPendingMembers = async (req, res) => {
    try {
        const members = await User.find({
            role: 'member',
            status: 'pending'
        })
        .select('-password')
        .sort({ createdAt: -1 });

        res.json({
            success: true,
            total: members.length,
            members
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Duyet tai khoan thanh vien
export const approveMember = async (req, res) => {
    try {
        const member = await User.findOneAndUpdate(
            {
                _id: req.params.id,
                role: 'member',
                status: 'pending'
            },
            { status: 'active' },
            { new: true, runValidators: true }
        ).select('-password');

        if (!member) {
            return res.status(404).json({
                success: false,
                message: 'Khong tim thay tai khoan dang cho duyet'
            });
        }

        res.json({
            success: true,
            message: 'Duyet thanh vien thanh cong',
            member
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Tu choi tai khoan dang cho duyet
export const rejectMember = async (req, res) => {
    try {
        const member = await User.findOneAndDelete({
            _id: req.params.id,
            role: 'member',
            status: 'pending'
        });

        if (!member) {
            return res.status(404).json({
                success: false,
                message: 'Khong tim thay tai khoan dang cho duyet'
            });
        }

        res.json({
            success: true,
            message: 'Da tu choi va xoa tai khoan dang ky'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Khoa tai khoan thanh vien
export const lockMember = async (req, res) => {
    try {
        const member = await User.findOneAndUpdate(
            {
                _id: req.params.id,
                role: 'member',
                status: 'active'
            },
            { status: 'locked' },
            { new: true }
        ).select('-password');

        if (!member) {
            return res.status(404).json({
                success: false,
                message: 'Khong tim thay thanh vien dang hoat dong'
            });
        }

        res.json({
            success: true,
            message: 'Khoa tai khoan thanh cong',
            member
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Mo khoa tai khoan thanh vien
export const unlockMember = async (req, res) => {
    try {
        const member = await User.findOneAndUpdate(
            {
                _id: req.params.id,
                role: 'member',
                status: 'locked'
            },
            { status: 'active' },
            { new: true }
        ).select('-password');

        if (!member) {
            return res.status(404).json({
                success: false,
                message: 'Khong tim thay thanh vien dang bi khoa'
            });
        }

        res.json({
            success: true,
            message: 'Mo khoa tai khoan thanh cong',
            member
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

/* Tao anh QR ca nhan cho thanh vien */
export const getMemberQR = async (req, res) => {
    try {
        const member = await User.findOne({
            _id: req.params.id,
            role: 'member'
        });

        if (!member) {
            return res.status(404).json({
                success: false,
                message: 'Khong tim thay thanh vien'
            });
        }

        // Tao ma QR cho tai khoan cu chua co ma
        if (!member.qrCode) {
            const { randomUUID } = await import('node:crypto');
            member.qrCode = randomUUID();
            await member.save();
        }

        const QRCode = await import('qrcode');

        const qrImage = await QRCode.default.toDataURL(member.qrCode, {
            errorCorrectionLevel: 'H',
            type: 'image/png',
            width: 320,
            margin: 2,
            color: {
                dark: '#173b35',
                light: '#ffffff'
            }
        });

        return res.json({
            success: true,
            member: {
                id: member._id,
                fullName: member.fullName,
                email: member.email
            },
            qrCode: member.qrCode,
            qrImage
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Lay ma QR cua chinh thanh vien dang dang nhap
export const getMyQR = async (req, res) => {
    try {
        const member = await User.findOne({
            _id: req.user.id,
            role: 'member'
        });

        if (!member) {
            return res.status(404).json({
                success: false,
                message: 'Khong tim thay tai khoan thanh vien'
            });
        }

        // Bo sung ma QR cho tai khoan cu neu chua co
        if (!member.qrCode) {
            const { randomUUID } = await import('node:crypto');
            member.qrCode = randomUUID();
            await member.save();
        }

        const QRCode = await import('qrcode');

        const qrImage = await QRCode.default.toDataURL(member.qrCode, {
            errorCorrectionLevel: 'H',
            type: 'image/png',
            width: 320,
            margin: 2,
            color: {
                dark: '#173b35',
                light: '#ffffff'
            }
        });

        return res.json({
            success: true,
            member: {
                id: member._id,
                fullName: member.fullName,
                email: member.email
            },
            qrCode: member.qrCode,
            qrImage
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
