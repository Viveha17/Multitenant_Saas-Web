import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import morgan from 'morgan';
import connectDB from './config/db.js';

import http from 'http';
import { Server } from 'socket.io';

dotenv.config();

// Connect to database
connectDB();

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"]
    }
});

// Socket logic for real-time updates
io.on('connection', (socket) => {
    console.log('User connected:', socket.id);

    socket.on('join_tenant', (tenantId) => {
        socket.join(tenantId);
        console.log(`User ${socket.id} joined tenant: ${tenantId}`);
    });

    socket.on('task_updated', (data) => {
        // data should contain tenantId
        socket.to(data.tenantId).emit('task_refresh', data);
    });

    socket.on('notification_updated', (data) => {
        socket.to(data.tenantId).emit('notification_refresh', data);
    });

    socket.on('disconnect', () => {
        console.log('User disconnected');
    });
});

// Make io accessible in routes
app.set('socketio', io);

// Middleware
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// Basic route for testing
app.get('/api/health', (req, res) => {
    res.status(200).json({ status: 'success', message: 'API is running' });
});

// Import Routes
import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';
import taskRoutes from './routes/taskRoutes.js';
import tenantRoutes from './routes/tenantRoutes.js';
import roleRoutes from './routes/roleRoutes.js';
import securityRoutes from './routes/securityRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import logRoutes from './routes/logRoutes.js';

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/tenants', tenantRoutes);
app.use('/api/roles', roleRoutes);
app.use('/api/security', securityRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/logs', logRoutes);

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
