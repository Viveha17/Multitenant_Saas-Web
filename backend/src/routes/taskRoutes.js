import express from 'express';
import {
    getTasks,
    createTask,
    updateTask,
    deleteTask,
    getAnalytics,
    getEmployeeSuggestions
} from '../controllers/taskController.js';
import { protect } from '../middleware/auth.js';
import { authorize } from '../middleware/role.js';

const router = express.Router();

// All task routes require authentication
router.use(protect);

// Task Analytics - requires manager or admin
router.get('/analytics', authorize('admin', 'manager'), getAnalytics);

// Smart suggestions - requires manager or admin
router.get('/suggestions', authorize('admin', 'manager'), getEmployeeSuggestions);

// Base route for fetching tasks (All roles) & creating tasks (Admin/Manager)
router.route('/')
    .get(getTasks)
    .post(authorize('admin', 'manager'), createTask);

// Specific Task operations (All roles can update status, but Admin/Manager can update content/delete)
router.route('/:id')
    .put(updateTask)
    .delete(authorize('admin', 'manager'), deleteTask);

export default router;
