import express from 'express';
import {
    getUsers,
    createUser,
    updateUserRole,
    deleteUser
} from '../controllers/userController.js';
import { protect } from '../middleware/auth.js';
import { authorize } from '../middleware/role.js';

const router = express.Router();

// All routes require authentication
router.use(protect);

// GET is accessible to Admin & Manager
router.route('/')
    .get(authorize('admin', 'manager'), getUsers)
    .post(authorize('admin'), createUser);

// Modification is Admin only
router.route('/:id/role').put(authorize('admin'), updateUserRole);
router.route('/:id').delete(authorize('admin'), deleteUser);

export default router;
