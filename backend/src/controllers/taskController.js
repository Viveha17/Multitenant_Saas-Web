import Task from '../models/Task.js';
import User from '../models/User.js';
import Notification from '../models/Notification.js';
import ActivityLog from '../models/ActivityLog.js';

// @desc    Get all tasks for current tenant (Admin/Manager see all, employee sees assigned)
// @route   GET /api/tasks
// @access  Private
export const getTasks = async (req, res) => {
    try {
        let query = { tenantId: req.user.tenantId };
        
        // If employee, only show their tasks
        if (req.user.role === 'employee') {
            query.assignedTo = req.user._id;
        }

        const tasks = await Task.find(query)
            .populate('assignedTo', 'name email')
            .populate('assignedBy', 'name email')
            .sort({ createdAt: -1 });
            
        res.json(tasks);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching tasks' });
    }
};

// @desc    Create a new task
// @route   POST /api/tasks
// @access  Private (Admin/Manager)
export const createTask = async (req, res) => {
    try {
        const { title, description, priority, dueDate, assignedTo } = req.body;

        const assignedUser = await User.findOne({ _id: assignedTo, tenantId: req.user.tenantId });
        if (!assignedUser) {
            return res.status(404).json({ message: 'Employee not found' });
        }

        const task = await Task.create({
            tenantId: req.user.tenantId,
            title,
            description,
            priority,
            dueDate,
            assignedTo,
            assignedBy: req.user._id
        });

        await Notification.create({
            tenantId: req.user.tenantId,
            userId: assignedTo,
            message: `You have been assigned a new task: ${title}`,
            type: 'task_assigned'
        });

        // Log the activity
        await ActivityLog.create({
            tenantId: req.user.tenantId,
            action: 'Task Created',
            userId: req.user._id,
            taskId: task._id,
            details: `Task "${title}" created and assigned to user ${assignedTo}`
        });

        // Emit real-time socket notification refresh to tenant room
        const io = req.app.get('socketio');
        if (io) io.to(req.user.tenantId).emit('notification_refresh', { tenantId: req.user.tenantId });

        const createdTask = await Task.findById(task._id)
            .populate('assignedTo', 'name email')
            .populate('assignedBy', 'name email');

        res.status(201).json(createdTask);
    } catch (error) {
        res.status(500).json({ message: 'Error creating task', error: error.message });
    }
};

// @desc    Update task status/progress
// @route   PUT /api/tasks/:id
// @access  Private
export const updateTask = async (req, res) => {
    try {
        const task = await Task.findById(req.params.id);

        if (!task) {
            return res.status(404).json({ message: 'Task not found' });
        }

        // Must belong to the same tenant
        if (task.tenantId !== req.user.tenantId) {
            return res.status(403).json({ message: 'Not authorized' });
        }

        // If employee, they can only update their own task's status
        if (req.user.role === 'employee' && task.assignedTo.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized to update this task' });
        }

        // Employees can only update status. Admin/Managers can update anything
        if (req.user.role === 'employee') {
            task.status = req.body.status || task.status;
        } else {
            task.title = req.body.title || task.title;
            task.description = req.body.description || task.description;
            task.status = req.body.status || task.status;
            task.priority = req.body.priority || task.priority;
            task.dueDate = req.body.dueDate || task.dueDate;
            task.assignedTo = req.body.assignedTo || task.assignedTo;
        }

        const updatedTask = await task.save();
        const populatedTask = await Task.findById(updatedTask._id)
            .populate('assignedTo', 'name email')
            .populate('assignedBy', 'name email');

        // Log the activity
        await ActivityLog.create({
            tenantId: req.user.tenantId,
            action: 'Task Updated',
            userId: req.user._id,
            taskId: task._id,
            details: `Task "${task.title}" updated by ${req.user.name}`
        });

        res.json(populatedTask);
    } catch (error) {
        res.status(500).json({ message: 'Error updating task', error: error.message });
    }
};

// @desc    Delete a task
// @route   DELETE /api/tasks/:id
// @access  Private (Admin/Manager)
export const deleteTask = async (req, res) => {
    try {
        const task = await Task.findById(req.params.id);

        if (!task) {
            return res.status(404).json({ message: 'Task not found' });
        }

        if (task.tenantId !== req.user.tenantId) {
            return res.status(403).json({ message: 'Not authorized' });
        }

        const taskTitle = task.title;
        const taskId = task._id;
        await task.deleteOne();

        // Log the activity
        await ActivityLog.create({
            tenantId: req.user.tenantId,
            action: 'Task Deleted',
            userId: req.user._id,
            taskId: taskId,
            details: `Task "${taskTitle}" was deleted by ${req.user.name}`
        });

        res.json({ message: 'Task removed' });
    } catch (error) {
        res.status(500).json({ message: 'Error deleting task' });
    }
};

// @desc    Get dashboard analytics with trends and performance
// @route   GET /api/tasks/analytics
// @access  Private
export const getAnalytics = async (req, res) => {
    try {
        const tenantId = req.user.tenantId;

        const totalTasks = await Task.countDocuments({ tenantId });
        const pendingTasks = await Task.countDocuments({ tenantId, status: 'pending' });
        const inProgressTasks = await Task.countDocuments({ tenantId, status: 'in-progress' });
        const completedTasks = await Task.countDocuments({ tenantId, status: 'completed' });

        // Get completion trends for last 7 days
        const last7Days = [];
        for (let i = 6; i >= 0; i--) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            date.setHours(0, 0, 0, 0);
            
            const nextDate = new Date(date);
            nextDate.setDate(nextDate.getDate() + 1);

            const count = await Task.countDocuments({
                tenantId,
                status: 'completed',
                updatedAt: { $gte: date, $lt: nextDate }
            });

            last7Days.push({
                date: date.toLocaleDateString('en-US', { weekday: 'short' }),
                count
            });
        }

        // Get performance by employee
        const employees = await User.find({ tenantId, role: 'employee' }).select('name');
        const performance = await Promise.all(employees.map(async (emp) => {
            const completed = await Task.countDocuments({ tenantId, assignedTo: emp._id, status: 'completed' });
            const total = await Task.countDocuments({ tenantId, assignedTo: emp._id });
            const score = total > 0 ? Math.round((completed / total) * 100) : 0;
            return { name: emp.name, score };
        }));

        res.json({
            totalTasks,
            pendingTasks,
            inProgressTasks,
            completedTasks,
            trends: last7Days,
            performance: performance.sort((a,b) => b.score - a.score).slice(0, 5)
        });
    } catch (error) {
        res.status(500).json({ message: 'Error fetching analytics' });
    }
};

// @desc    Suggest best employees for a task based on workload and performance
// @route   GET /api/tasks/suggestions
// @access  Private (Admin/Manager)
export const getEmployeeSuggestions = async (req, res) => {
    try {
        const tenantId = req.user.tenantId;
        const employees = await User.find({ tenantId, role: 'employee' }).select('name email');

        const suggestions = await Promise.all(employees.map(async (emp) => {
            const pendingCount = await Task.countDocuments({ 
                tenantId, 
                assignedTo: emp._id, 
                status: { $in: ['pending', 'in-progress'] } 
            });
            
            const completedCount = await Task.countDocuments({ 
                tenantId, 
                assignedTo: emp._id, 
                status: 'completed' 
            });

            // Calculate score: lower workload and higher completion history is better
            // Score = (10 - pendingCount) + (completedCount * 0.5)
            // Cap pending influence at 10
            const workloadScore = Math.max(0, 10 - pendingCount);
            const reliabilityScore = completedCount * 0.5;
            const totalScore = workloadScore + reliabilityScore;

            return {
                _id: emp._id,
                name: emp.name,
                email: emp.email,
                pendingTasks: pendingCount,
                completedTasks: completedCount,
                score: totalScore
            };
        }));

        // Sort by score descending
        suggestions.sort((a, b) => b.score - a.score);

        res.json(suggestions.slice(0, 5));
    } catch (error) {
        res.status(500).json({ message: 'Error fetching suggestions' });
    }
};
