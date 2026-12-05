import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Save } from 'lucide-react';

import {
    createMemberAPI,
    updateMemberAPI,
    getMembersAPI
} from '../../services/memberService.js';

export default function MemberForm() {
    const navigate = useNavigate();
    const { id } = useParams();
    const isEdit = Boolean(id);

    const [form, setForm] = useState({
        fullName: '',
        email: '',
        password: '',
        status: 'active'
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        const loadMember = async () => {
            if (!isEdit) return;

            try {
                const data = await getMembersAPI();
                const member = data.members?.find(item => item._id === id);

                if (!member) {
                    setError('Không tìm thấy thành viên.');
                    return;
                }

                setForm({
                    fullName: member.fullName || '',
                    email: member.email || '',
                    password: '',
                    status: member.status || 'active'
                });
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    'Khong the tai thông tin thành viên.'
                );
            }
        };

        loadMember();
    }, [id, isEdit]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm(previous => ({
            ...previous,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (!form.fullName.trim() || !form.email.trim()) {
            setError('Vui lòng nhap ho ten va email.');
            return;
        }

        if (!isEdit && form.password.length < 6) {
            setError('Mật khẩu phai co it nhat 6 ky tu.');
            return;
        }

        try {
            setLoading(true);

            if (isEdit) {
                await updateMemberAPI(id, {
                    fullName: form.fullName,
                    email: form.email,
                    status: form.status
                });
                alert('Cập nhật thành viên thành công!');
            } else {
                await createMemberAPI(form);
                alert('Them thành viên thành công!');
            }

            navigate('/members');
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Khong the lưu thông tin thành viên.'
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="member-page">
            <button
                className="member-back-button"
                onClick={() => navigate('/members')}
            >
                <ArrowLeft size={18} />
                Quay lại danh sach
            </button>

            <div className="member-form-card">
                <h1>{isEdit ? 'Cập nhật thành viên' : 'Them thành viên moi'}</h1>
                <p>Nhap thong tin tai khoan thành viên CLB</p>

                {error && <div className="member-error">{error}</div>}

                <form onSubmit={handleSubmit}>
                    <div className="member-form-group">
                        <label>Họ và tên *</label>
                        <input
                            name="fullName"
                            value={form.fullName}
                            onChange={handleChange}
                            placeholder="Nhap họ và tên"
                            required
                        />
                    </div>

                    <div className="member-form-group">
                        <label>Email *</label>
                        <input
                            type="email"
                            name="email"
                            value={form.email}
                            onChange={handleChange}
                            placeholder="example@gmail.com"
                            required
                        />
                    </div>

                    {!isEdit && (
                        <div className="member-form-group">
                            <label>Mật khẩu *</label>
                            <input
                                type="password"
                                name="password"
                                value={form.password}
                                onChange={handleChange}
                                placeholder="Toi thieu 6 ky tu"
                                minLength={6}
                                required
                            />
                        </div>
                    )}

                    <div className="member-form-group">
                        <label>Trang thai</label>
                        <select
                            name="status"
                            value={form.status}
                            onChange={handleChange}
                        >
                            <option value="active">Dang hoạt động</option>
                            <option value="pending">Chờ duyệt</option>
                            <option value="locked">Da khoa</option>
                        </select>
                    </div>

                    <div className="member-form-actions">
                        <button
                            type="button"
                            className="member-cancel-button"
                            onClick={() => navigate('/members')}
                        >
                            Hủy
                        </button>

                        <button
                            type="submit"
                            className="member-add-button"
                            disabled={loading}
                        >
                            <Save size={18} />
                            {loading ? 'Dang lưu...' : 'Lưu thong tin'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
