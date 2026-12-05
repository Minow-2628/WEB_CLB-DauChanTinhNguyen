import mongoose from 'mongoose';

const attendanceSchema = new mongoose.Schema({
    activity: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Activity',
        required: true
    },

    member: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },

    checkedAt: {
        type: Date,
        default: Date.now
    },

    checkedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },

    status: {
        type: String,
        enum: ['present'],
        default: 'present'
    }
}, {
    timestamps: true
});

// Moi thanh vien chi duoc diem danh mot lan trong mot hoat dong
attendanceSchema.index(
    { activity: 1, member: 1 },
    { unique: true }
);

const Attendance = mongoose.model('Attendance', attendanceSchema);

export default Attendance;
