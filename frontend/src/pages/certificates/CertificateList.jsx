import React, { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext.jsx';

import {
    getCertificateSummaryAPI,
    getMyCertificateAPI,
    issueCertificateAPI
} from '../../services/certificateService.js';

const CertificateList = () => {
    const { isAdmin } = useAuth();

    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [issuingId, setIssuingId] = useState(null);
    const [message, setMessage] = useState('');

    const loadData = async () => {
        try {
            setLoading(true);
            setError('');

            const result = isAdmin
                ? await getCertificateSummaryAPI()
                : await getMyCertificateAPI();

            setData(result);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Khong the tai du lieu chứng nhận. Vui lòng thu lai.'
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, [isAdmin]);

    const handleIssue = async (memberId) => {
        if (!window.confirm('Ban co chac muon cap chứng nhận cho thành viên nay?')) {
            return;
        }

        try {
            setIssuingId(memberId);
            setMessage('');
            await issueCertificateAPI(memberId);
            setMessage('Cap chứng nhận thành công!');
            await loadData();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Khong the cap chứng nhận. Vui lòng thu lai.'
            );
        } finally {
            setIssuingId(null);
        }
    };

    const formatDate = (date) => {
        if (!date) return 'Chưa cấp';

        return new Date(date).toLocaleDateString('vi-VN');
    };

    const cardStyle = {
        background: '#fff',
        border: '1px solid #e5e7eb',
        borderRadius: '12px',
        padding: '20px'
    };

    const statNumberStyle = {
        fontSize: '28px',
        fontWeight: '700',
        marginTop: '8px',
        color: '#1e293b'
    };

    if (loading) {
        return <div className="certificate-page">Dang tai du lieu chứng nhận...</div>;
    }

    if (error && !data) {
        return (
            <div className="certificate-page">
                <h2>Chứng nhận</h2>
                <p style={{ color: '#dc2626' }}>{error}</p>
                <button onClick={loadData}>Thu lai</button>
            </div>
        );
    }

    // Giao dien danh cho Admin
    if (isAdmin) {
        const members = data?.members || [];

        return (
            <div className="certificate-page">
                <div style={{ marginBottom: '24px' }}>
                    <h2 style={{ margin: 0, color: '#1e293b' }}>
                        Quan ly chứng nhận
                    </h2>
                    <p style={{ color: '#64748b', marginTop: '8px' }}>
                        Theo doi ket qua tham gia va cap chứng nhận cho thành viên CLB.
                    </p>
                </div>

                {error && (
                    <div style={{ color: '#dc2626', marginBottom: '16px' }}>
                        {error}
                    </div>
                )}

                {message && (
                    <div style={{ color: '#15803d', marginBottom: '16px' }}>
                        {message}
                    </div>
                )}

                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                    gap: '16px',
                    marginBottom: '24px'
                }}>
                    <div style={cardStyle}>
                        <div style={{ color: '#64748b' }}>Tong thành viên</div>
                        <div style={statNumberStyle}>{data?.totalMembers ?? members.length}</div>
                    </div>

                    <div style={cardStyle}>
                        <div style={{ color: '#64748b' }}>Đủ điều kiện</div>
                        <div style={{ ...statNumberStyle, color: '#16a34a' }}>
                            {data?.eligibleMembers ?? 0}
                        </div>
                    </div>

                    <div style={cardStyle}>
                        <div style={{ color: '#64748b' }}>Đã cấp chứng nhận</div>
                        <div style={{ ...statNumberStyle, color: '#2563eb' }}>
                            {data?.issuedCertificates ?? 0}
                        </div>
                    </div>

                    <div style={cardStyle}>
                        <div style={{ color: '#64748b' }}>Hoạt động hoan thanh</div>
                        <div style={statNumberStyle}>{data?.totalActivities ?? 0}</div>
                    </div>
                </div>

                <div style={{
                    ...cardStyle,
                    padding: '0',
                    overflowX: 'auto'
                }}>
                    <div style={{ padding: '20px 20px 12px' }}>
                        <h3 style={{ margin: 0 }}>Danh sách thành viên</h3>
                    </div>

                    <table style={{
                        width: '100%',
                        borderCollapse: 'collapse',
                        minWidth: '850px'
                    }}>
                        <thead>
                            <tr style={{ background: '#f8fafc', textAlign: 'left' }}>
                                <th style={thStyle}>Thành viên</th>
                                <th style={thStyle}>Số buổi tham gia</th>
                                <th style={thStyle}>Ty le</th>
                                <th style={thStyle}>Dieu kien</th>
                                <th style={thStyle}>Chứng nhận</th>
                                <th style={thStyle}>Thao tac</th>
                            </tr>
                        </thead>

                        <tbody>
                            {members.map((item) => {
                                const member = item.member || {};
                                const stats = item.stats || item;
                                const certificate = item.certificate;
                                const eligible = stats.eligible ??
                                    (stats.totalActivities > 0 &&
                                    stats.attendedActivities * 2 >= stats.totalActivities);

                                return (
                                    <tr key={member._id} style={{ borderTop: '1px solid #e5e7eb' }}>
                                        <td style={tdStyle}>
                                            <strong>{member.fullName || 'Chua co ten'}</strong>
                                            <div style={{ color: '#64748b', fontSize: '13px' }}>
                                                {member.email || ''}
                                            </div>
                                        </td>

                                        <td style={tdStyle}>
                                            {stats.attendedActivities ?? 0}/
                                            {stats.totalActivities ?? 0}
                                        </td>

                                        <td style={tdStyle}>
                                            {stats.participationRate ?? 0}%
                                        </td>

                                        <td style={tdStyle}>
                                            <span style={{
                                                color: eligible ? '#15803d' : '#dc2626',
                                                fontWeight: '600'
                                            }}>
                                                {eligible ? 'Đủ điều kiện' : 'Chua du'}
                                            </span>
                                        </td>

                                        <td style={tdStyle}>
                                            {certificate ? (
                                                <div>
                                                    <span style={{ color: '#15803d', fontWeight: '600' }}>
                                                        Đã cấp
                                                    </span>
                                                    <div style={{ fontSize: '12px', color: '#64748b' }}>
                                                        {certificate.certificateCode}
                                                    </div>
                                                </div>
                                            ) : (
                                                <span style={{ color: '#64748b' }}>Chưa cấp</span>
                                            )}
                                        </td>

                                        <td style={tdStyle}>
                                            {certificate ? (
                                                <span style={{ color: '#64748b' }}>
                                                    Da hoan tat
                                                </span>
                                            ) : (
                                                <button
                                                    disabled={!eligible || issuingId === member._id}
                                                    onClick={() => handleIssue(member._id)}
                                                    style={{
                                                        border: 'none',
                                                        borderRadius: '7px',
                                                        padding: '9px 12px',
                                                        background: eligible ? '#2563eb' : '#cbd5e1',
                                                        color: '#fff',
                                                        cursor: eligible ? 'pointer' : 'not-allowed'
                                                    }}
                                                >
                                                    {issuingId === member._id
                                                        ? 'Dang cap...'
                                                        : 'Cap chứng nhận'}
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                );
                            })}

                            {members.length === 0 && (
                                <tr>
                                    <td colSpan="6" style={{ ...tdStyle, textAlign: 'center' }}>
                                        Chua co thành viên nao de thong ke.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        );
    }

    // Giao dien danh cho thành viên
    const stats = data?.stats || data || {};
    const certificate = data?.certificate;
    const eligible = stats.eligible ??
        (stats.totalActivities > 0 &&
        stats.attendedActivities * 2 >= stats.totalActivities);

    return (
        <div className="certificate-page">
            <h2 style={{ color: '#1e293b' }}>Chứng nhận cua toi</h2>
            <p style={{ color: '#64748b' }}>
                Theo doi ket qua tham gia cac hoạt động cua CLB.
            </p>

            <div style={{
                ...cardStyle,
                marginTop: '20px',
                maxWidth: '650px'
            }}>
                <h3>Ket qua tham gia</h3>

                <div style={{ margin: '20px 0' }}>
                    <div style={{ color: '#64748b' }}>So buoi da tham gia</div>
                    <div style={statNumberStyle}>
                        {stats.attendedActivities ?? 0}/{stats.totalActivities ?? 0}
                    </div>
                </div>

                <div style={{ margin: '20px 0' }}>
                    <div style={{ color: '#64748b' }}>Tỷ lệ tham gia</div>
                    <div style={statNumberStyle}>
                        {stats.participationRate ?? 0}%
                    </div>
                </div>

                <div style={{
                    padding: '14px',
                    borderRadius: '8px',
                    background: eligible ? '#f0fdf4' : '#fff7ed',
                    color: eligible ? '#15803d' : '#c2410c',
                    fontWeight: '600'
                }}>
                    {eligible
                        ? 'Ban da du dieu kien nhan chứng nhận.'
                        : 'Ban chua du dieu kien. Can tham gia it nhat 50% so hoạt động da hoan thanh.'}
                </div>
            </div>

            <div style={{
                ...cardStyle,
                marginTop: '20px',
                maxWidth: '650px'
            }}>
                <h3>Thong tin chứng nhận</h3>

                {certificate ? (
                    <>
                        <p>
                            <strong>Ma chứng nhận:</strong>{' '}
                            {certificate.certificateCode}
                        </p>
                        <p>
                            <strong>Ngay cap:</strong>{' '}
                            {formatDate(certificate.issuedAt)}
                        </p>
                        <p style={{ color: '#15803d', fontWeight: '600' }}>
                            Chứng nhận da duoc cap.
                        </p>
                    </>
                ) : (
                    <p style={{ color: '#64748b' }}>
                        {eligible
                            ? 'Ban da du dieu kien. Vui lòng cho Ban Chu nhiem cap chứng nhận.'
                            : 'Hien tai ban chua duoc cap chứng nhận.'}
                    </p>
                )}
            </div>
        </div>
    );
};

const thStyle = {
    padding: '14px 16px',
    color: '#475569',
    fontSize: '13px',
    whiteSpace: 'nowrap'
};

const tdStyle = {
    padding: '14px 16px',
    color: '#334155',
    fontSize: '14px',
    verticalAlign: 'middle'
};

export default CertificateList;
