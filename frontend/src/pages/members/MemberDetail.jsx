import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
    ArrowLeft,
    Mail,
    Calendar,
    User,
    Download,
    QrCode,
    ShieldCheck,
    LoaderCircle,
    RefreshCw
} from 'lucide-react';

import {
    getMembersAPI,
    getMemberQRAPI
} from '../../services/memberService.js';

export default function MemberDetail() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [member, setMember] = useState(null);
    const [qrData, setQrData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [qrLoading, setQrLoading] = useState(true);
    const [error, setError] = useState('');
    const [qrError, setQrError] = useState('');

    useEffect(() => {
        const loadMember = async () => {
            try {
                const data = await getMembersAPI();
                const found = data.members?.find(item => item._id === id);

                if (!found) {
                    setError('Không tìm thấy thành viên.');
                } else {
                    setMember(found);
                }
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    'Khong the tai thông tin thành viên.'
                );
            } finally {
                setLoading(false);
            }
        };

        loadMember();
    }, [id]);

    const loadQR = async () => {
        setQrLoading(true);
        setQrError('');

        try {
            const data = await getMemberQRAPI(id);
            setQrData(data);
        } catch (err) {
            setQrError(
                err.response?.data?.message ||
                'Khong the tao ma QR. Vui lòng thu lai.'
            );
        } finally {
            setQrLoading(false);
        }
    };

    useEffect(() => {
        loadQR();
    }, [id]);

    const statusLabel = (status) => {
        if (status === 'active') return 'Dang hoạt động';
        if (status === 'pending') return 'Chờ duyệt';
        if (status === 'locked') return 'Da khoa';
        return status;
    };

    const downloadQR = () => {
        if (!qrData?.qrImage) return;

        const link = document.createElement('a');
        link.href = qrData.qrImage;
        link.download = `QR-${member?.fullName || 'thanh-vien'}.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    if (loading) {
        return (
            <div className="member-page">
                Dang tai thông tin thành viên...
            </div>
        );
    }

    if (error || !member) {
        return (
            <div className="member-page">
                <p className="member-error">
                    {error || 'Không tìm thấy thành viên.'}
                </p>
                <button
                    className="member-back-button"
                    onClick={() => navigate('/members')}
                >
                    <ArrowLeft size={18} />
                    Quay lại danh sach
                </button>
            </div>
        );
    }

    return (
        <div className="member-page">
            <button
                className="member-back-button"
                onClick={() => navigate('/members')}
            >
                <ArrowLeft size={18} />
                Quay lại danh sach
            </button>

            <div className="member-detail-card">
                <div className="member-avatar">
                    {member.fullName?.charAt(0)?.toUpperCase()}
                </div>

                <h1>{member.fullName}</h1>
                <p>Hồ sơ thành viên Cau lac bo Dau Chan Tinh Nguyen</p>

                <div className="member-detail-row">
                    <User size={19} />
                    <span>
                        Họ và tên: <strong>{member.fullName}</strong>
                    </span>
                </div>

                <div className="member-detail-row">
                    <Mail size={19} />
                    <span>
                        Email: <strong>{member.email}</strong>
                    </span>
                </div>

                <div className="member-detail-row">
                    <Calendar size={19} />
                    <span>
                        Ngay tao tai khoan:{' '}
                        <strong>
                            {member.createdAt
                                ? new Date(member.createdAt).toLocaleDateString('vi-VN')
                                : 'Chua co thong tin'}
                        </strong>
                    </span>
                </div>

                <div className="member-detail-row">
                    <ShieldCheck size={19} />
                    <span>
                        Trang thai: <strong>{statusLabel(member.status)}</strong>
                    </span>
                </div>

                <div className="member-qr-section">
                    <div className="member-qr-heading">
                        <div className="member-qr-title-icon">
                            <QrCode size={21} />
                        </div>
                        <div>
                            <h2>Ma QR ca nhan</h2>
                            <p>Ma dinh danh rieng cua thành viên</p>
                        </div>
                    </div>

                    {qrLoading ? (
                        <div className="member-qr-loading">
                            <LoaderCircle className="member-qr-spinner" size={28} />
                            <span>Dang tao ma QR...</span>
                        </div>
                    ) : qrError ? (
                        <div className="member-error">
                            {qrError}
                            <button
                                className="member-qr-retry"
                                onClick={loadQR}
                            >
                                <RefreshCw size={15} />
                                Thu lai
                            </button>
                        </div>
                    ) : qrData?.qrImage ? (
                        <div className="member-qr-content">
                            <div className="member-qr-image-wrap">
                                <img
                                    src={qrData.qrImage}
                                    alt={`Ma QR cua ${member.fullName}`}
                                />
                            </div>

                            <p className="member-qr-note">
                                Ma QR nay duoc gan rieng cho tai khoan thành viên.
                                Vui lòng khong chia se ma QR cho nguoi khac.
                            </p>

                            <div className="member-qr-code">
                                <span>Ma dinh danh</span>
                                <strong>{qrData.qrCode}</strong>
                            </div>

                            <button
                                className="member-qr-download"
                                onClick={downloadQR}
                            >
                                <Download size={17} />
                                Tai ma QR xuong
                            </button>
                        </div>
                    ) : null}
                </div>

                <button
                    className="member-add-button"
                    onClick={() => navigate(`/members/edit/${member._id}`)}
                >
                    Cập nhật thong tin
                </button>
            </div>
        </div>
    );
}
