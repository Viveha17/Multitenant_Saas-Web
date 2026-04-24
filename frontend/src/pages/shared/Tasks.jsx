import React, { useState, useEffect, useContext, useRef } from 'react';
import { AuthContext } from '../../context/AuthContext';
import api from '../../services/api';
import { io } from 'socket.io-client';

const Tasks = () => {
  const { user } = useContext(AuthContext);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedStatus, setSelectedStatus] = useState('all');
  const socketRef = useRef();

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newTask, setNewTask] = useState({ title: '', description: '', priority: 'medium', dueDate: '', assignedTo: '' });
  const [error, setError] = useState('');
  const [employees, setEmployees] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);

  useEffect(() => {
    fetchTasks();
    if (user?.role === 'admin' || user?.role === 'manager') {
      fetchEmployees();
      fetchSuggestions();
    }

    // Initialize Socket.io
    const socketUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
    socketRef.current = io(socketUrl);

    socketRef.current.emit('join_tenant', user.tenantId);

    socketRef.current.on('task_refresh', (data) => {
        console.log('Real-time update received:', data);
        fetchTasks(); // Refresh list on change
    });

    return () => {
        if (socketRef.current) socketRef.current.disconnect();
    };
  }, [user.tenantId]);

  const fetchTasks = async () => {
    try {
      const { data } = await api.get('/tasks');
      setTasks(data);
    } catch (error) {
      console.error('Failed to fetch tasks', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchEmployees = async () => {
    try {
      const { data } = await api.get('/users');
      setEmployees(data.filter(u => u.role === 'employee'));
    } catch (error) {
      console.error('Failed to fetch employees', error);
    }
  };

  const fetchSuggestions = async () => {
    setLoadingSuggestions(true);
    try {
      const { data } = await api.get('/tasks/suggestions');
      setSuggestions(data);
    } catch (error) {
      console.error('Failed to fetch suggestions', error);
    } finally {
      setLoadingSuggestions(false);
    }
  };

  const handleUpdateStatus = async (taskId, newStatus) => {
    try {
      const { data } = await api.put(`/tasks/${taskId}`, { status: newStatus });
      setTasks(tasks.map(t => (t._id === taskId ? data : t)));
      
      // Notify other users in the same tenant
      socketRef.current.emit('task_updated', { tenantId: user.tenantId, taskId });
    } catch (error) {
      console.error('Failed to update task status', error);
    }
  };

  const handleDeleteTask = async (taskId) => {
    if (!window.confirm('Are you sure you want to delete this task?')) return;
    try {
      await api.delete(`/tasks/${taskId}`);
      setTasks(tasks.filter(t => t._id !== taskId));
      socketRef.current.emit('task_updated', { tenantId: user.tenantId, taskId });
    } catch (error) {
      console.error('Failed to delete task', error);
    }
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const { data } = await api.post('/tasks', newTask);
      setTasks([data, ...tasks]);
      setIsModalOpen(false);
      setNewTask({ title: '', description: '', priority: 'medium', dueDate: '', assignedTo: '' });
      socketRef.current.emit('task_updated', { tenantId: user.tenantId, taskId: data._id });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create task');
      console.error('Failed to create task', err);
    }
  };

  const filteredTasks = selectedStatus === 'all' ? tasks : tasks.filter(t => t.status === selectedStatus);

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400';
      case 'in-progress': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400';
      default: return 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300';
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return 'text-red-600 dark:text-red-400 font-medium';
      case 'medium': return 'text-amber-600 dark:text-amber-400 font-medium';
      default: return 'text-slate-500 dark:text-slate-400';
    }
  };

  if (loading) return <div className="p-8 text-center text-slate-500">Loading tasks...</div>;

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Task Management</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Track and manage project deliverables.</p>
        </div>
        <div className="mt-4 sm:mt-0 flex space-x-3">
          <select 
            value={selectedStatus} 
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="input-field py-2 w-auto"
          >
            <option value="all">All Tasks</option>
            <option value="pending">Pending</option>
            <option value="in-progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>
          {(user?.role === 'admin' || user?.role === 'manager') && (
            <button onClick={() => {setIsModalOpen(true); fetchSuggestions();}} className="btn-primary flex items-center space-x-2">
              <span>+</span>
              <span>New Task</span>
            </button>
          )}
        </div>
      </div>

      {/* Task List */}
      <div className="space-y-4">
        {filteredTasks.length === 0 ? (
          <div className="card p-8 text-center text-slate-500 dark:text-slate-400">No tasks found.</div>
        ) : (
          filteredTasks.map(task => (
            <div key={task._id} className="card p-5 hover:shadow-md transition-all flex flex-col md:flex-row md:items-center justify-between group border-l-4" style={{borderLeftColor: task.priority === 'high' ? '#ef4444' : task.priority === 'medium' ? '#f59e0b' : '#3b82f6'}}>
              <div className="flex-1 mb-4 md:mb-0">
                <div className="flex items-center space-x-3 mb-1">
                  <h3 className="text-lg font-semibold text-slate-900 dark:text-white">{task.title}</h3>
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(task.status)} capitalize`}>
                    {task.status.replace('-', ' ')}
                  </span>
                </div>
                <p className="text-sm text-slate-500 dark:text-slate-400 line-clamp-2 max-w-3xl mb-3">{task.description}</p>
                <div className="flex items-center space-x-4 text-xs font-medium">
                  {task.assignedTo && (
                    <span className="flex items-center text-slate-600 dark:text-slate-300">
                      <span className="mr-1 opacity-70">👤</span> {task.assignedTo.name}
                    </span>
                  )}
                  <span className="flex items-center text-slate-600 dark:text-slate-300">
                    <span className="mr-1 opacity-70">📅</span> {new Date(task.dueDate).toLocaleDateString()}
                  </span>
                  <span className={`capitalize ${getPriorityColor(task.priority)}`}>
                    ⚡ {task.priority}
                  </span>
                </div>
              </div>

              <div className="flex items-center space-x-3 md:ml-6">
                <select 
                  value={task.status} 
                  onChange={(e) => handleUpdateStatus(task._id, e.target.value)}
                  className="input-field py-1.5 text-sm w-36 bg-slate-50 dark:bg-slate-800"
                >
                  <option value="pending">Pending</option>
                  <option value="in-progress">In Progress</option>
                  <option value="completed">Completed</option>
                </select>
                
                {(user?.role === 'admin' || user?.role === 'manager') && (
                  <button 
                    onClick={() => handleDeleteTask(task._id)}
                    className="p-2 text-slate-400 hover:text-red-500 transition-colors rounded hover:bg-red-50 dark:hover:bg-red-900/20"
                    title="Delete Task"
                  >
                    🗑️
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Create Task Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="card w-full max-w-2xl p-6 max-h-[90vh] overflow-y-auto animate-scale-in">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6">Create New Task</h2>
            {error && (
              <div className="bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 p-3 rounded-lg mb-4 text-sm font-medium">
                {error}
              </div>
            )}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <form onSubmit={handleCreateTask} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Title</label>
                  <input required type="text" className="input-field" value={newTask.title} onChange={e => setNewTask({...newTask, title: e.target.value})} placeholder="e.g., Update Landing Page" />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Description</label>
                  <textarea required className="input-field min-h-[80px]" value={newTask.description} onChange={e => setNewTask({...newTask, description: e.target.value})} placeholder="Task details..."></textarea>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Priority</label>
                    <select className="input-field" value={newTask.priority} onChange={e => setNewTask({...newTask, priority: e.target.value})}>
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Due Date</label>
                    <input required type="date" className="input-field" value={newTask.dueDate} onChange={e => setNewTask({...newTask, dueDate: e.target.value})} />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Assign To</label>
                  <select required className="input-field" value={newTask.assignedTo} onChange={e => setNewTask({...newTask, assignedTo: e.target.value})}>
                    <option value="">Select manual...</option>
                    {employees.map(emp => (
                      <option key={emp._id} value={emp._id}>{emp.name}</option>
                    ))}
                  </select>
                </div>

                <div className="pt-4 flex justify-end space-x-3 border-t border-slate-100 dark:border-dark-border mt-6">
                  <button type="button" onClick={() => setIsModalOpen(false)} className="btn-secondary">Cancel</button>
                  <button type="submit" className="btn-primary">Create Task</button>
                </div>
              </form>

              <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-5 border border-slate-100 dark:border-dark-border">
                <h3 className="text-sm font-bold text-slate-800 dark:text-white mb-4 flex items-center">
                  <span className="mr-2">💡</span> Smart Suggestions
                </h3>
                <div className="space-y-3">
                  {loadingSuggestions ? (
                    <p className="text-xs text-slate-500 animate-pulse">Analyzing employee performance...</p>
                  ) : suggestions.length > 0 ? (
                    suggestions.map((suggestion) => (
                      <button 
                        key={suggestion._id}
                        type="button"
                        onClick={() => setNewTask({...newTask, assignedTo: suggestion._id})}
                        className={`w-full text-left p-3 rounded-lg border transition-all ${
                          newTask.assignedTo === suggestion._id 
                            ? 'bg-brand-50 border-brand-200 ring-2 ring-brand-500 ring-opacity-50' 
                            : 'bg-white dark:bg-dark-card border-slate-100 dark:border-dark-border hover:border-brand-300'
                        }`}
                      >
                        <div className="flex justify-between items-start mb-1">
                          <span className="text-sm font-bold text-slate-900 dark:text-white">{suggestion.name}</span>
                          <span className="text-[10px] font-bold text-brand-600 bg-brand-50 px-1.5 py-0.5 rounded">Score: {suggestion.score.toFixed(1)}</span>
                        </div>
                        <div className="flex items-center space-x-3 text-[10px] text-slate-500">
                          <span>Pending: {suggestion.pendingTasks}</span>
                          <span>Completed: {suggestion.completedTasks}</span>
                        </div>
                      </button>
                    ))
                  ) : (
                    <p className="text-xs text-slate-500">No suggestions available at this time.</p>
                  )}
                </div>
                <p className="mt-4 text-[10px] text-slate-400 italic">
                  Suggestions are based on current workload and past task completion rates.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Tasks;
