import React, { useState, useEffect, useRef, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import api from '../../services/api';
import { io } from 'socket.io-client';

const NotificationDropdown = () => {
    const { user } = useContext(AuthContext);
    const [notifications, setNotifications] = useState([]);
    const [isOpen, setIsOpen] = useState(false);
    const [unreadCount, setUnreadCount] = useState(0);
    const dropdownRef = useRef(null);
    const socketRef = useRef(null);

    useEffect(() => {
        fetchNotifications();

        // Initialize Socket.io
        const socketUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
        socketRef.current = io(socketUrl);

        socketRef.current.emit('join_tenant', user.tenantId);

        socketRef.current.on('notification_refresh', (data) => {
            fetchNotifications(); // Refresh list on new notification
        });

        // Close dropdown when clicking outside
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);

        return () => {
            if (socketRef.current) socketRef.current.disconnect();
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [user.tenantId]);

    const fetchNotifications = async () => {
        try {
            const { data } = await api.get('/notifications');
            setNotifications(data);
            setUnreadCount(data.filter(n => !n.isRead).length);
        } catch (error) {
            console.error('Failed to fetch notifications', error);
        }
    };

    const handleMarkAsRead = async (id) => {
        try {
            await api.put(`/notifications/${id}/read`);
            setNotifications(notifications.map(n => n._id === id ? { ...n, isRead: true } : n));
            setUnreadCount(prev => Math.max(0, prev - 1));
        } catch (error) {
            console.error('Failed to mark notification as read', error);
        }
    };

    const handleMarkAllAsRead = async () => {
        try {
            await api.put('/notifications/read-all');
            setNotifications(notifications.map(n => ({ ...n, isRead: true })));
            setUnreadCount(0);
        } catch (error) {
            console.error('Failed to mark all as read', error);
        }
    };

    return (
        <div className="relative" ref={dropdownRef}>
            <button 
                onClick={() => setIsOpen(!isOpen)}
                className="relative p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition-colors"
                aria-label="Notifications"
            >
                🔔
                {unreadCount > 0 && (
                    <span className="absolute top-0 right-0 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-red-100 transform translate-x-1/4 -translate-y-1/4 bg-red-600 rounded-full">
                        {unreadCount}
                    </span>
                )}
            </button>

            {isOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-dark-card rounded-lg shadow-xl overflow-hidden z-50 border border-slate-200 dark:border-dark-border">
                    <div className="flex justify-between items-center p-4 border-b border-slate-200 dark:border-dark-border bg-slate-50 dark:bg-slate-800">
                        <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Notifications</h3>
                        {unreadCount > 0 && (
                            <button 
                                onClick={handleMarkAllAsRead}
                                className="text-xs text-brand-600 hover:text-brand-700 dark:text-brand-400 font-medium"
                            >
                                Mark all read
                            </button>
                        )}
                    </div>
                    
                    <div className="max-h-96 overflow-y-auto">
                        {notifications.length === 0 ? (
                            <div className="p-4 text-center text-slate-500 text-sm">
                                No notifications found.
                            </div>
                        ) : (
                            <div className="divide-y divide-slate-100 dark:divide-dark-border">
                                {notifications.map(notification => (
                                    <div 
                                        key={notification._id} 
                                        className={`p-4 transition-colors ${!notification.isRead ? 'bg-brand-50/50 dark:bg-brand-900/10' : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'}`}
                                    >
                                        <div className="flex justify-between items-start">
                                            <p className={`text-sm ${!notification.isRead ? 'font-semibold text-slate-900 dark:text-white' : 'text-slate-600 dark:text-slate-300'}`}>
                                                {notification.message}
                                            </p>
                                            {!notification.isRead && (
                                                <button 
                                                    onClick={() => handleMarkAsRead(notification._id)}
                                                    className="w-2 h-2 mt-1.5 ml-2 rounded-full bg-brand-500 flex-shrink-0"
                                                    title="Mark as read"
                                                />
                                            )}
                                        </div>
                                        <p className="text-xs text-slate-400 mt-1">
                                            {new Date(notification.createdAt).toLocaleString()}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default NotificationDropdown;
