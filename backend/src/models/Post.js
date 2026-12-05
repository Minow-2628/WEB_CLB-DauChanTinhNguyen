import mongoose from 'mongoose';

const postSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Vui lòng nhập tiêu đề bài viết.'],
        trim: true,
        maxlength: 200
    },
    content: {
        type: String,
        required: [true, 'Vui lòng nhập nội dung bài viết.'],
        trim: true
    },
    author: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    images: {
        type: [String],
        default: [],
        validate: {
            validator: images => images.length <= 5,
            message: 'Mỗi bài viết chỉ được có tối đa 5 ảnh.'
        }
    }
}, {
    timestamps: true
});

const Post = mongoose.model('Post', postSchema);

export default Post;
