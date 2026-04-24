import mongoose from 'mongoose';

const taskSchema = new mongoose.Schema({
    tenantId: {
        type: String,
        required: true,
        ref: 'Tenant'
    },
    title: {
        type: String,
        required: [true, 'Please add a task title'],
        trim: true
    },
    description: {
        type: String,
        trim: true
    },
    status: {
        type: String,
        enum: ['pending', 'in-progress', 'completed'],
        default: 'pending'
    },
    priority: {
        type: String,
        enum: ['low', 'medium', 'high'],
        default: 'medium'
    },
    dueDate: {
        type: Date
    },
    assignedTo: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'Please assign the task to a user']
    },
    assignedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    attachments: [{
        url: String,
        filename: String
    }],
    createdAt: {
        type: Date,
        default: Date.now
    }
}, { timestamps: true });

const Task = mongoose.model('Task', taskSchema);
export default Task;
