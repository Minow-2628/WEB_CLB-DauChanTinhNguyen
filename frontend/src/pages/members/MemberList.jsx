import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Search, Plus, Pencil, Trash2, RefreshCw, Users,
    Eye, Lock, Unlock, CalendarDays, UserCheck,
    Clock, UserX, Filter, ChevronLeft, ChevronRight
} from 'lucide-react';

import {
    getMembersAPI,
    deleteMemberAPI,
    lockMemberAPI,
    unlockMemberAPI
} from '../../services/memberService.js';

import './MemberManagement.css';

const PAGE_SIZE = 8;

export default function MemberList() {
    const navigate = useNavigate();

    const [members, setMembers] = useState([]);
    const [allMembers, setAllMembers] = useState([]);
    const [keyword, setKeyword] = useState('');
    const [debouncedKeyword, setDebouncedKeyword] = useState('');
    const [status, setStatus] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState('');
    const [processingId, setProcessingId] = useState('');

    // Tri hoan tìm kiếm de tranh goi API lien tuc
    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedKeyword(keyword.trim());
        }, 400);

        return () => clearTimeout(timer);
    }, [keyword]);

    const loadMembers = async () => {
        try {
            setLoading(true);
            setError('');

            const data = await getMembersAPI({
                keyword: debouncedKeyword,
                status
            });

            setMembers(data.members || []);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Không thể tải danh sách thành viên.'
            );
        } finally {
            setLoading(false);
        }
    };

    const loadStats = async () => {
        try {
            const data = await getMembersAPI();
            setAllMembers(data.members || []);
        } catch (err) {
            console.error('Không thể tải thống kê:', err);
        }
    };

    useEffect(() => {
        setCurrentPage(1);
        loadMembers();
    }, [debouncedKeyword, status]);

    useEffect(() => {
        loadStats();
    }, []);

    const refreshAll = async () => {
        setRefreshing(true);
        await Promise.all([loadMembers(), loadStats()]);
        setRefreshing(false);
    };

    const handleDelete = async (member) => {
        const confirmed = window.confirm(
            `Bạn có chắc chắn muốn xóa thành viên ${member.fullName}?`
        );

        if (!confirmed) return;

        try {
            setProcessingId(member._id);
            await deleteMemberAPI(member._id);
            alert('Xóa thành viên thành công!');
            await refreshAll();
        } catch (err) {
            alert(err.response?.data?.message || 'Không thể xóa thành viên.');
        } finally {
            setProcessingId('');
        }
    };

    const handleLock = async (member) => {
        if (!window.confirm(`Bạn muốn khóa tài khoản ${member.fullName}?`)) return;

        try {
            setProcessingId(member._id);
            await lockMemberAPI(member._id);
            alert('Đã khóa tài khoản thành công!');
            await refreshAll();
        } catch (err) {
            alert(err.response?.data?.message || 'Không thể khóa tài khoản.');
        } finally {
            setProcessingId('');
        }
    };

    const handleUnlock = async (member) => {
        if (!window.confirm(`Bạn muốn mở khóa tài khoản ${member.fullName}?`)) return;

        try {
            setProcessingId(member._id);
            await unlockMemberAPI(member._id);
            alert('Đã mở khóa tài khoản thành công!');
            await refreshAll();
        } catch (err) {
            alert(err.response?.data?.message || 'Không thể mở khóa tài khoản.');
        } finally {
            setProcessingId('');
        }
    };

    const stats = [
        {
            label: 'Tổng thành viên',
            value: allMembers.length,
            icon: Users,
            color: 'blue',
            detail: 'Tất cả tài khoản thành viên'
        },
        {
            label: 'Đang hoạt động',
            value: allMembers.filter(m => m.status === 'active').length,
            icon: UserCheck,
            color: 'green',
            detail: 'Có thể đăng nhập'
        },
        {
            label: 'Chờ duyệt',
            value: allMembers.filter(m => m.status === 'pending').length,
            icon: Clock,
            color: 'orange',
            detail: 'Đang chờ Ban Chủ nhiệm'
        },
        {
            label: 'Đã khóa',
            value: allMembers.filter(m => m.status === 'locked').length,
            icon: UserX,
            color: 'red',
            detail: 'Tài khoản tạm khóa'
        }
    ];

    const statusInfo = {
        active: { label: 'Đang hoạt động', className: 'active' },
        pending: { label: 'Chờ duyệt', className: 'pending' },
        locked: { label: 'Đã khóa', className: 'locked' }
    };

    const totalPages = Math.max(1, Math.ceil(members.length / PAGE_SIZE));
    const safePage = Math.min(currentPage, totalPages);
    const startIndex = (safePage - 1) * PAGE_SIZE;
    const displayedMembers = members.slice(startIndex, startIndex + PAGE_SIZE);

    return (
        <div className="mm-page">
            <div className="mm-heading">
                <div>
                    <div className="mm-eyebrow">QUẢN TRỊ HỆ THỐNG</div>
                    <h1>Quản lý thành viên</h1>
                    <p>Theo dõi, quản lý và cập nhật thông tin thành viên câu lạc bộ.</p>
                </div>

                <button
                    className="mm-add-button"
                    onClick={() => navigate('/members/create')}
                >
                    <Plus size={19} />
                    Thêm thành viên
                </button>
            </div>

            <div className="mm-stats">
                {stats.map((item) => {
                    const Icon = item.icon;

                    return (
                        <div className="mm-stat-card" key={item.label}>
                            <div className={`mm-stat-icon ${item.color}`}>
                                <Icon size={22} />
                            </div>
                            <div className="mm-stat-info">
                                <span>{item.label}</span>
                                <strong>{item.value}</strong>
                                <small>{item.detail}</small>
                            </div>
                        </div>
                    );
                })}
            </div>

            <section className="mm-content-card">
                <div className="mm-content-heading">
                    <div>
                        <h2>Danh sách thành viên</h2>
                        <p>Tìm kiếm và quản lý tài khoản trong câu lạc bộ</p>
                    </div>

                    <div className="mm-total">
                        {members.length} kết quả
                    </div>
                </div>

                <div className="mm-toolbar">
                    <div className="mm-search">
                        <Search size={19} />
                        <input
                            type="text"
                            placeholder="Tìm theo họ tên hoặc email..."
                            value={keyword}
                            onChange={(e) => setKeyword(e.target.value)}
                        />
                    </div>

                    <div className="mm-filter">
                        <Filter size={17} />
                        <select
                            value={status}
                            onChange={(e) => setStatus(e.target.value)}
                        >
                            <option value="">Tất cả trạng thái</option>
                            <option value="active">Đang hoạt động</option>
                            <option value="pending">Chờ duyệt</option>
                            <option value="locked">Đã khóa</option>
                        </select>
                    </div>

                    <button
                        className="mm-refresh"
                        onClick={refreshAll}
                        disabled={refreshing}
                        title="Làm mới dữ liệu"
                    >
                        <RefreshCw
                            size={18}
                            className={refreshing ? 'mm-spinner' : ''}
                        />
                    </button>
                </div>

                {error && <div className="mm-error">{error}</div>}

                {loading ? (
                    <div className="mm-empty">
                        <RefreshCw className="mm-spinner" size={28} />
                        <p>Đang tải danh sách thành viên...</p>
                    </div>
                ) : members.length === 0 ? (
                    <div className="mm-empty">
                        <Users size={42} />
                        <h3>Chưa tìm thấy thành viên</h3>
                        <p>Hãy thử thay đổi từ khóa hoặc bộ lọc trạng thái.</p>
                    </div>
                ) : (
                    <>
                        <div className="mm-table-wrap">
                            <table className="mm-table">
                                <thead>
                                    <tr>
                                        <th>THÀNH VIÊN</th>
                                        <th>EMAIL</th>
                                        <th>NGÀY THAM GIA</th>
                                        <th>TRẠNG THÁI</th>
                                        <th className="mm-action-heading">THAO TÁC</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {displayedMembers.map((member) => {
                                        const info = statusInfo[member.status] || {
                                            label: member.status || 'Không rõ',
                                            className: ''
                                        };

                                        const busy = processingId === member._id;

                                        return (
                                            <tr key={member._id}>
                                                <td>
                                                    <div className="mm-member">
                                                        <div className="mm-avatar">
                                                            {member.fullName?.charAt(0)?.toUpperCase() || 'M'}
                                                        </div>
                                                        <div className="mm-member-name">
                                                            <strong>{member.fullName}</strong>
                                                            <span>Thành viên CLB</span>
                                                        </div>
                                                    </div>
                                                </td>

                                                <td className="mm-email">{member.email}</td>

                                                <td>
                                                    <span className="mm-date">
                                                        <CalendarDays size={15} />
                                                        {member.createdAt
                                                            ? new Date(member.createdAt).toLocaleDateString('vi-VN')
                                                            : '--'}
                                                    </span>
                                                </td>

                                                <td>
                                                    <span className={`mm-status ${info.className}`}>
                                                        <span className="mm-status-dot"></span>
                                                        {info.label}
                                                    </span>
                                                </td>

                                                <td>
                                                    <div className="mm-actions">
                                                        <button
                                                            className="view"
                                                            title="Xem chi tiết"
                                                            disabled={busy}
                                                            onClick={() => navigate(`/members/${member._id}`)}
                                                        >
                                                            <Eye size={17} />
                                                        </button>

                                                        <button
                                                            className="edit"
                                                            title="Chỉnh sửa"
                                                            disabled={busy}
                                                            onClick={() => navigate(`/members/edit/${member._id}`)}
                                                        >
                                                            <Pencil size={17} />
                                                        </button>

                                                        {member.status === 'active' && (
                                                            <button
                                                                className="lock"
                                                                title="Khóa tài khoản"
                                                                disabled={busy}
                                                                onClick={() => handleLock(member)}
                                                            >
                                                                <Lock size={17} />
                                                            </button>
                                                        )}

                                                        {member.status === 'locked' && (
                                                            <button
                                                                className="unlock"
                                                                title="Mở khóa tài khoản"
                                                                disabled={busy}
                                                                onClick={() => handleUnlock(member)}
                                                            >
                                                                <Unlock size={17} />
                                                            </button>
                                                        )}

                                                        <button
                                                            className="delete"
                                                            title="Xóa thành viên"
                                                            disabled={busy}
                                                            onClick={() => handleDelete(member)}
                                                        >
                                                            <Trash2 size={17} />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>

                        <div className="mm-pagination">
                            <span>
                                Hiển thị {startIndex + 1}–{Math.min(startIndex + PAGE_SIZE, members.length)}
                                {' '}trên tổng số {members.length} thành viên
                            </span>

                            <div className="mm-page-controls">
                                <button
                                    type="button"
                                    disabled={safePage <= 1}
                                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                                    title="Trang trước"
                                >
                                    <ChevronLeft size={18} />
                                </button>

                                <span>Trang {safePage} / {totalPages}</span>

                                <button
                                    type="button"
                                    disabled={safePage >= totalPages}
                                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                                    title="Trang sau"
                                >
                                    <ChevronRight size={18} />
                                </button>
                            </div>
                        </div>
                    </>
                )}
            </section>
        </div>
    );
}
