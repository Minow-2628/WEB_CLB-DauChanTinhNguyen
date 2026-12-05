import express from 'express';
import {
    getPosts,
    getPostById,
    createPost,
    updatePost,
    deletePost
} from '../controllers/postController.js';
import { protect, adminOnly } from '../middlewares/authMiddleware.js';
import { uploadPostImages } from '../middlewares/postUpload.js';

const router = express.Router();

router.use(protect);

router.get('/', getPosts);
router.get('/:id', getPostById);

router.post('/', adminOnly, uploadPostImages, createPost);
router.put('/:id', adminOnly, uploadPostImages, updatePost);
router.delete('/:id', adminOnly, deletePost);

export default router;
