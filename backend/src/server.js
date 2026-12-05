import "dotenv/config";
import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";

import connectDB from "./config/database.js";
import authRoutes from "./routes/authRoutes.js";
import memberRoutes from "./routes/memberRoutes.js";
import activityRegistrationRoutes from "./routes/activityRegistrationRoutes.js";
import activityRoutes from "./routes/activityRoutes.js";
import attendanceRoutes from "./routes/attendanceRoutes.js";
import certificateRoutes from "./routes/certificateRoutes.js";
import postRoutes from "./routes/postRoutes.js";

const app = express();

const uploadsDirectory = path.resolve(
    path.dirname(fileURLToPath(import.meta.url)),
    "../uploads"
);

// Cấu hình middleware
app.use(cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Cho phép trình duyệt truy cập hình ảnh đã tải lên
app.use("/uploads", express.static(uploadsDirectory));

// API kiểm tra Backend
app.get("/", (req, res) => {
    res.json({
        success: true,
        message: "Backend quản lý CLB đang hoạt động",
        database: "MongoDB"
    });
});

// API kiểm tra trạng thái
app.get("/api/health", (req, res) => {
    res.json({
        success: true,
        message: "Server hoạt động bình thường",
        database: "qlclb_db"
    });
});

// API đăng nhập, đăng ký
app.use("/api/auth", authRoutes);

// API quản lý thành viên
app.use("/api/members", memberRoutes);

// API quản lý hoạt động
app.use("/api/activity-registrations", activityRegistrationRoutes);
app.use("/api/activities", activityRoutes);

// API điểm danh QR
app.use("/api/attendance", attendanceRoutes);

// API chứng nhận
app.use("/api/certificates", certificateRoutes);

// API bài viết
app.use("/api/posts", postRoutes);

// Khởi động Server
const startServer = async () => {
    try {
        await connectDB();

        const PORT = process.env.PORT || 5000;

        app.listen(PORT, () => {
            console.log(`BACKEND ĐANG CHẠY: http://localhost:${PORT}`);
            console.log("API AUTH: http://localhost:5000/api/auth");
            console.log("API MEMBERS: http://localhost:5000/api/members");
            console.log("API POSTS: http://localhost:5000/api/posts");
        });

    } catch (error) {
        console.error("KHÔNG THỂ KHỞI ĐỘNG SERVER:", error.message);
        process.exit(1);
    }
};

startServer();