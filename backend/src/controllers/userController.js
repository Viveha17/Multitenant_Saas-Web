import User from '../models/User.js';
import Notification from '../models/Notification.js';

// @desc    Get all users for current tenant
// @route   GET /api/users
// @access  Private (Admin/Manager)
export const getUsers = async (req, res) => {
    try {
        const users = await User.find({ tenantId: req.user.tenantId }).select('-password');
        res.json(users);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching users' });
    }
};

// @desc    Create new user for current tenant
// @route   POST /api/users
// @access  Private (Admin only)
export const createUser = async (req, res) => {
    try {
        const { name, email, password, role } = req.body;

        const userExists = await User.findOne({ email });
        if (userExists) {
            return res.status(400).json({ message: 'User already exists' });
        }

        const user = await User.create({
            tenantId: req.user.tenantId,
            name,
            email,
            password,
            role: role || 'employee'
        });

        // Notify admins and managers
        try {
            const notifyUsers = await User.find({ 
                tenantId: req.user.tenantId, 
                role: { $in: ['admin', 'manager'] } 
            });

            const notifications = notifyUsers.map(u => ({
                tenantId: req.user.tenantId,
                userId: u._id,
                message: `New employee ${user.name} was added.`,
                type: 'employee_created'
            }));
            await Notification.insertMany(notifications);

            // Emit real-time socket notification refresh to tenant room
            const io = req.app.get('socketio');
            if (io) io.to(req.user.tenantId).emit('notification_refresh', { tenantId: req.user.tenantId });
        } catch(e) {
            console.error('Failed to dispatch notification', e);
        }

        res.status(201).json({
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role
        });
    } catch (error) {
        res.status(500).json({ message: 'Error creating user' });
    }
};

// @desc    Update user role
// @route   PUT /api/users/:id/role
// @access  Private (Admin only)
export const updateUserRole = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Ensure user belongs to same tenant
        if (user.tenantId !== req.user.tenantId) {
            return res.status(403).json({ message: 'Not authorized' });
        }

        user.role = req.body.role || user.role;
        const updatedUser = await user.save();

        res.json({
            _id: updatedUser._id,
            name: updatedUser.name,
            role: updatedUser.role
        });
    } catch (error) {
        res.status(500).json({ message: 'Error updating user' });
    }
};

// @desc    Delete user
// @route   DELETE /api/users/:id
// @access  Private (Admin only)
export const deleteUser = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        if (user.tenantId !== req.user.tenantId) {
            return res.status(403).json({ message: 'Not authorized' });
        }

        if (user._id.toString() === req.user._id.toString()) {
            return res.status(400).json({ message: 'Cannot delete yourself' });
        }

        await user.deleteOne();
        res.json({ message: 'User removed' });
    } catch (error) {
        res.status(500).json({ message: 'Error deleting user' });
    }
};
