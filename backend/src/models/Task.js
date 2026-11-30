import mongoose from 'mongoose';

const taskSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true
    },
    owner: {
        type: String,
        required: true,
        trim: true
    },
    status: {
        type: String,
        enum: ['pending', 'in progress', 'completed'],
        default: 'pending'
    },
    description: {
        type: String,
        required: false
    }
}, { timestamps: true });

const Task = mongoose.model('Task', taskSchema, 'tasks');

export default Task;