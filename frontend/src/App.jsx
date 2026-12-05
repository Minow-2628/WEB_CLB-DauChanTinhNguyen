import React from 'react';
import {
    Routes,
    Route,
    Navigate,
    NavLink,
    useNavigate
} from 'react-router-dom';

import { useAuth } from './contexts/AuthContext.jsx';
import Login from './Login.jsx';
import Register from './pages/auth/Register.jsx';

import MemberList from './pages/members/MemberList.jsx';
import MemberForm from './pages/members/MemberForm.jsx';
import MemberDetail from './pages/members/MemberDetail.jsx';
import PendingMembers from './pages/members/PendingMembers.jsx';
import MyQR from './pages/members/MyQR.jsx';
import ActivityList from './pages/activities/ActivityList.jsx';
import MemberActivities from './pages/activities/MemberActivities.jsx';
import Attendance from './pages/attendance/Attendance.jsx';
import CertificateList from './pages/certificates/CertificateList.jsx';
import PostList from './pages/posts/PostList.jsx';

import './App.css';

function Loading() {
    return (
        <div className="app-loading">
            Dang tai he thong...
        </div>
    );
}

function ProtectedRoute({ children, adminOnly = false, memberOnly = false }) {
    const { user, loading, isAdmin } = useAuth();

    if (loading) return <Loading />;

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    if (adminOnly && !isAdmin) {
        return <Navigate to="/" replace />;
    }

    return children;
}

function AdminLayout() {
    const { user, logout, isAdmin } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <div className="app">
            <aside className="sidebar">
                <div className="brand">
                    <div className="brand-logo">CLB</div>
                    <div>
                        <h2>DẤU CHÂN TÌNH NGUYỆN</h2>
                        <p>HỆ THỐNG QUẢN LÝ</p>
                    </div>
                </div>

                <nav className="sidebar-nav">
                    <NavLink to="/" end>
                        ▦ Tổng quan
                    </NavLink>

                    {isAdmin && (
                        <>
                            <NavLink to="/members">
                                ♙ Quản lý thành viên
                            </NavLink>

                            <NavLink to="/members/pending">
                                ✓ Duyệt thành viên
                            </NavLink>

                            <NavLink to="/activities">
                                ▣ Hoạt động
                            </NavLink>

                            <NavLink to="/attendance">
                                ▤ Quản lý điểm danh
                            </NavLink>

                            <NavLink to="/certificates">
                                ▧ Chứng nhận
                            </NavLink>
                        </>
                    )}

                    {!isAdmin && (
                        <>
                            <NavLink to="/activities">
                                ▣ Hoạt động
                            </NavLink>

                            <NavLink to="/my-qr">
                                ▦ Mã QR của tôi
                            </NavLink>

                            <NavLink to="/certificates">
                                ▧ Chứng nhận của tôi
                            </NavLink>
                        </>
                    )}
                    <NavLink to="/posts">
                        ▤ Bài viết
                    </NavLink>
                </nav>

                <div className="sidebar-bottom">
                    <div className="user-info">
                        <div className="user-avatar">
                            {user?.fullName?.charAt(0)?.toUpperCase() || 'U'}
                        </div>

                        <div>
                            <strong>{user?.fullName}</strong>
                            <p>{isAdmin ? 'Quản trị viên' : 'Thành viên'}</p>
                        </div>
                    </div>

                    <button
                        className="logout-button"
                        onClick={handleLogout}
                    >
                        Đăng xuất
                    </button>
                </div>
            </aside>

            <main className="main-content">
                <header className="top-header">
                    <div>
                        <h2>Hệ thống quản lý CLB</h2>
                        <p>Dấu Chân Tình Nguyện</p>
                    </div>

                    <div className="header-user">
                        Xin chào, {user?.fullName}
                    </div>
                </header>

                <Routes>
                    <Route
                        path="/"
                        element={
                            <div className="dashboard-content">
                                <section className="welcome-banner">
                                    <div>
                                        <h1>DẤU CHÂN TÌNH NGUYỆN</h1>
                                        <p>
                                            Kết nối yêu thương – Lan tỏa hành động –
                                            Cống hiến cộng đồng.
                                        </p>
                                    </div>

                                    <div className="welcome-icon">♥</div>
                                </section>

                                <section className="stats">
                                    <div className="stat-card">
                                        <span>Tổng thành viên</span>
                                        <h2>--</h2>
                                        <p>Thành viên trong CLB</p>
                                    </div>

                                    <div className="stat-card">
                                        <span>Hoạt động</span>
                                        <h2>--</h2>
                                        <p>Hoạt động của CLB</p>
                                    </div>

                                    <div className="stat-card">
                                        <span>Lượt tham gia</span>
                                        <h2>--</h2>
                                        <p>Lượt điểm danh</p>
                                    </div>

                                    <div className="stat-card">
                                        <span>Chứng nhận</span>
                                        <h2>--</h2>
                                        <p>Thành viên đủ điều kiện</p>
                                    </div>
                                </section>

                                <section className="panel">
                                    <h3>Chào mừng bạn đến với hệ thống</h3>
                                    <p>
                                        Sử dụng thanh menu bên trái để truy cập
                                        các chức năng quản lý câu lạc bộ.
                                    </p>
                                </section>
                            </div>
                        }
                    />

                    <Route
                        path="/my-qr"
                        element={
                            <ProtectedRoute>
                                <MyQR />
                            </ProtectedRoute>
                        }
                    />

                    <Route
    path="/activities"
    element={
        <ProtectedRoute>
            {isAdmin ? <ActivityList /> : <MemberActivities />}
        </ProtectedRoute>
    }
/>
                    <Route
                        path="/attendance"
                        element={
                            <ProtectedRoute adminOnly>
                                <Attendance />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/certificates"
                        element={
                            <ProtectedRoute>
                                <CertificateList />
                            </ProtectedRoute>
                        }
                    />

                    
                    <Route
                        path="/members"
                        element={
                            <ProtectedRoute adminOnly>
                                <MemberList />
                            </ProtectedRoute>
                        }
                    />

                    <Route
                        path="/members/pending"
                        element={
                            <ProtectedRoute adminOnly>
                                <PendingMembers />
                            </ProtectedRoute>
                        }
                    />

                    <Route
                        path="/members/create"
                        element={
                            <ProtectedRoute adminOnly>
                                <MemberForm />
                            </ProtectedRoute>
                        }
                    />

                    <Route
                        path="/members/edit/:id"
                        element={
                            <ProtectedRoute adminOnly>
                                <MemberForm />
                            </ProtectedRoute>
                        }
                    />

                    <Route
                        path="/members/:id"
                        element={
                            <ProtectedRoute adminOnly>
                                <MemberDetail />
                            </ProtectedRoute>
                        }
                    />

                    <Route
                        path="/posts"
                        element={
                            <ProtectedRoute>
                                <PostList />
                            </ProtectedRoute>
                        }
                    />

                    <Route
                        path="*"
                        element={<Navigate to="/" replace />}
                    />
                </Routes>
            </main>
        </div>
    );
}

export default function App() {
    const { user, loading } = useAuth();

    if (loading) return <Loading />;

    return (
        <Routes>
            <Route
                path="/register"
                element={<Register />}
            />

            <Route
                path="/login"
                element={
                    user
                        ? <Navigate to="/" replace />
                        : <Login />
                }
            />

            <Route
                path="/*"
                element={
                    <ProtectedRoute>
                        <AdminLayout />
                    </ProtectedRoute>
                }
            />
        </Routes>
    );
}










