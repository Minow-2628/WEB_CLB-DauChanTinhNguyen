import Post from '../models/Post.js';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const uploadDir = path.resolve(currentDir, '../../uploads/posts');

const getUploadedPaths = req =>
    (req.files || []).map(file => `/uploads/posts/${file.filename}`);

const removeImageFiles = async (imagePaths = []) => {
    for (const imagePath of imagePaths) {
        const filename = path.basename(imagePath);

        if (filename !== imagePath.replace('/uploads/posts/', '')) {
            continue;
        }

        try {
            await fs.unlink(path.join(uploadDir, filename));
        } catch (error) {
            if (error.code !== 'ENOENT') {
                console.error('Không thể xóa ảnh:', error.message);
            }
        }
    }
};

const removeNewUploads = async req => {
    await removeImageFiles(getUploadedPaths(req));
};

const populatePost = query =>
    query.populate('author', 'fullName email');

export const getPosts = async (req, res) => {
    try {
        const posts = await populatePost(
            Post.find().sort({ createdAt: -1 })
        );

        res.json({
            success: true,
            data: posts
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Không thể tải danh sách bài viết.'
        });
    }
};

export const getPostById = async (req, res) => {
    try {
        const post = await populatePost(
            Post.findById(req.params.id)
        );

        if (!post) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy bài viết.'
            });
        }

        res.json({
            success: true,
            data: post
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Không thể tải bài viết.'
        });
    }
};

export const createPost = async (req, res) => {
    try {
        const { title, content } = req.body;

        if (!title?.trim() || !content?.trim()) {
            await removeNewUploads(req);
            return res.status(400).json({
                success: false,
                message: 'Vui lòng nhập đầy đủ tiêu đề và nội dung.'
            });
        }

        const post = await Post.create({
            title: title.trim(),
            content: content.trim(),
            author: req.user.id,
            images: getUploadedPaths(req)
        });

        const result = await populatePost(
            Post.findById(post._id)
        );

        res.status(201).json({
            success: true,
            message: 'Đăng bài viết thành công.',
            data: result
        });
    } catch (error) {
        await removeNewUploads(req);
        res.status(500).json({
            success: false,
            message: 'Không thể đăng bài viết.',
            error: error.message
        });
    }
};

export const updatePost = async (req, res) => {
    try {
        const post = await Post.findById(req.params.id);

        if (!post) {
            await removeNewUploads(req);
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy bài viết.'
            });
        }

        const { title, content } = req.body;

        if (!title?.trim() || !content?.trim()) {
            await removeNewUploads(req);
            return res.status(400).json({
                success: false,
                message: 'Vui lòng nhập đầy đủ tiêu đề và nội dung.'
            });
        }

        let keepImages = post.images;

        if (req.body.keepImages !== undefined) {
            try {
                keepImages = JSON.parse(req.body.keepImages);
            } catch {
                await removeNewUploads(req);
                return res.status(400).json({
                    success: false,
                    message: 'Danh sách ảnh giữ lại không hợp lệ.'
                });
            }
        }

        if (!Array.isArray(keepImages)) {
            await removeNewUploads(req);
            return res.status(400).json({
                success: false,
                message: 'Danh sách ảnh không hợp lệ.'
            });
        }

        const validOldImages = keepImages.every(
            image => typeof image === 'string' && post.images.includes(image)
        );

        if (!validOldImages) {
            await removeNewUploads(req);
            return res.status(400).json({
                success: false,
                message: 'Danh sách ảnh không hợp lệ.'
            });
        }

        const newImages = getUploadedPaths(req);
        const finalImages = [...keepImages, ...newImages];

        if (finalImages.length > 5) {
            await removeNewUploads(req);
            return res.status(400).json({
                success: false,
                message: 'Mỗi bài viết chỉ được có tối đa 5 ảnh.'
            });
        }

        const oldImages = post.images.filter(
            image => !keepImages.includes(image)
        );

        post.title = title.trim();
        post.content = content.trim();
        post.images = finalImages;

        await post.save();
        await removeImageFiles(oldImages);

        const result = await populatePost(
            Post.findById(post._id)
        );

        res.json({
            success: true,
            message: 'Cập nhật bài viết thành công.',
            data: result
        });
    } catch (error) {
        await removeNewUploads(req);
        res.status(500).json({
            success: false,
            message: 'Không thể cập nhật bài viết.',
            error: error.message
        });
    }
};

export const deletePost = async (req, res) => {
    try {
        const post = await Post.findById(req.params.id);

        if (!post) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy bài viết.'
            });
        }

        await Post.findByIdAndDelete(req.params.id);
        await removeImageFiles(post.images);

        res.json({
            success: true,
            message: 'Đã xóa bài viết và các hình ảnh liên quan.'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Không thể xóa bài viết.'
        });
    }
};
