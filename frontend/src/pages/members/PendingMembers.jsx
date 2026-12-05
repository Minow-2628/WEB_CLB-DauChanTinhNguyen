import React, { useEffect, useState } from 'react';
import './PendingMembers.css';

const API_URL = 'http://localhost:5000/api/members';

export default function PendingMembers() {
    const [members, setMembers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [processingId, setProcessingId] = useState('');

    const getToken = () => localStorage.getItem('token');

    const loadMembers = async () => {
        setLoading(true);
        setError('');

        try {
            const response = await fetch(`${API_URL}/pending`, {
                headers: {
                    Authorization: `Bearer ${getToken()}`
                }
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Khong the tai danh sach chờ duyệt');
            }

            setMembers(data.members || []);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadMembers();
    }, []);

    const handleApprove = async (id) => {
        if (!window.confirm('Ban co chac chan muon duyet tai khoan nay?')) return;

        setProcessingId(id);
        setMessage('');
        setError('');

        try {
            const response = await fetch(`${API_URL}/${id}/approve`, {
                method: 'PATCH',
                headers: {
                    Authorization: `Bearer ${getToken()}`
                }
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Duyet thành viên thất bại');
            }

            setMessage('Duyet thành viên thành công!');
            await loadMembers();
        } catch (err) {
            setError(err.message);
        } finally {
            setProcessingId('');
        }
    };

    const handleReject = async (id) => {
        if (!window.confirm('Từ chối se xóa tai khoan đăng ký nay. Ban co chac chan?')) return;

        setProcessingId(id);
        setMessage('');
        setError('');

        try {
            const response = await fetch(`${API_URL}/${id}/reject`, {
                method: 'DELETE',
                headers: {
                    Authorization: `Bearer ${getToken()}`
                }
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Từ chối thành viên thất bại');
            }

            setMessage('Da từ chối va xóa tai khoan đăng ký.');
            await loadMembers();
        } catch (err) {
            setError(err.message);
        } finally {
            setProcessingId('');
        }
    };

    return (
        <div className="pending-page">
            <div className="pending-heading">
                <div>
                    <h1>Duyệt thành viên</h1>
                    <p>Quản lý các tài khoản mới đăng ký đang chờ Ban Chủ nhiệm xét duyệt.</p>
                </div>

                <button className="pending-refresh" onClick={loadMembers}>
                    ↻ Làm mới
                </button>
            </div>

            <div className="pending-summary">
                <span>Tài khoản đang chờ duyệt</span>
                <strong>{members.length}</strong>
            </div>

            {message && <div className="pending-success">{message}</div>}
            {error && <div className="pending-error">{error}</div>}

            {loading ? (
                <div className="pending-empty">Đang tải danh sách...</div>
            ) : members.length === 0 ? (
                <div className="pending-empty">
                    <h3>Không có tài khoản chờ duyệt</h3>
                    <p>Khi có người đăng ký tài khoản mới, thông tin sẽ xuất hiện tại đây.</p>
                </div>
            ) : (
                <div className="pending-table-wrap">
                    <table className="pending-table">
                        <thead>
                            <tr>
                                <th>STT</th>
                                <th>Họ và tên</th>
                                <th>Email</th>
                                <th>Ngày đăng ký</th>
                                <th>Trạng thái</th>
                                <th>Thao tác</th>
                            </tr>
                        </thead>

                        <tbody>
                            {members.map((member, index) => (
                                <tr key={member._id}>
                                    <td>{index + 1}</td>
                                    <td>{member.fullName}</td>
                                    <td>{member.email}</td>
                                    <td>
                                        {member.createdAt
                                            ? new Date(member.createdAt).toLocaleDateString('vi-VN')
                                            : '--'}
                                    </td>
                                    <td>
                                        <span className="pending-status">Chờ duyệt</span>
                                    </td>
                                    <td>
                                        <div className="pending-actions">
                                            <button
                                                className="approve-button"
                                                disabled={processingId === member._id}
                                                onClick={() => handleApprove(member._id)}
                                            >
                                                {processingId === member._id ? 'Đang xử lý...' : 'Duyệt'}
                                            </button>

                                            <button
                                                className="reject-button"
                                                disabled={processingId === member._id}
                                                onClick={() => handleReject(member._id)}
                                            >
                                                Từ chối
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}
