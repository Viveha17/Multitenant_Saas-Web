import React, { useState, useEffect } from 'react';
import api from '../../services/api';

const EmployeeDashboard = () => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTasks = async () => {
      try {
        const { data } = await api.get('/tasks');
        setTasks(data);
      } catch (error) {
        console.error('Error fetching employee tasks', error);
      } finally {
        setLoading(false);
      }
    };
    fetchTasks();
  }, []);

  const completedCount = tasks.filter(t => t.status === 'completed').length;
  const productivityScore = tasks.length > 0 ? Math.round((completedCount / tasks.length) * 100) : 0;
  
  const upcomingTasks = tasks
    .filter(t => t.status !== 'completed')
    .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
    .slice(0, 3);

  if (loading) return <div className="p-8 text-center text-slate-500">Loading your workspace...</div>;

  return (
    <div className="animate-fade-in">
      <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">My Workspace</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Manage your assignments and track your progress.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="glass-card rounded-xl p-6 bg-gradient-to-br from-brand-600 to-purple-600 text-white border-none shadow-lg shadow-brand-500/30">
          <h2 className="text-lg font-medium opacity-90 mb-1">Productivity Score</h2>
          <div className="text-4xl font-bold mb-4">{productivityScore}%</div>
          <div className="w-full bg-white/20 rounded-full h-2">
            <div className="bg-white h-2 rounded-full transition-all duration-1000" style={{ width: `${productivityScore}%` }}></div>
          </div>
          <p className="text-sm mt-3 opacity-80">
            {productivityScore >= 80 ? "You're doing great!" : productivityScore >= 50 ? "Keep it up!" : "Focus on completing your tasks."}
          </p>
        </div>

        <div className="card p-6">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">Upcoming Deadlines</h2>
          <div className="space-y-3">
            {upcomingTasks.length > 0 ? upcomingTasks.map((task) => {
              const daysLeft = Math.ceil((new Date(task.dueDate) - new Date()) / (1000 * 60 * 60 * 24));
              return (
                <div key={task._id} className="flex items-start space-x-3">
                  <div className={`w-2 h-2 mt-1.5 rounded-full ${daysLeft <= 2 ? 'bg-red-500' : 'bg-amber-500'}`}></div>
                  <div>
                    <p className="text-sm font-medium text-slate-900 dark:text-white mb-0.5">{task.title}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Due: {new Date(task.dueDate).toLocaleDateString()} ({daysLeft < 0 ? 'Overdue' : daysLeft === 0 ? 'Today' : `${daysLeft} days left`})
                    </p>
                  </div>
                </div>
              );
            }) : <p className="text-sm text-slate-500">No upcoming deadlines.</p>}
          </div>
        </div>
      </div>

      <div className="card p-6">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">My Tasks</h2>
        
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-slate-500 uppercase bg-slate-50 dark:bg-slate-800 dark:text-slate-400 border-b border-slate-200 dark:border-dark-border">
              <tr>
                <th className="px-6 py-3">Task Name</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3">Priority</th>
                <th className="px-6 py-3 text-right">Deadline</th>
              </tr>
            </thead>
            <tbody>
              {tasks.length > 0 ? tasks.map((task) => (
                <tr key={task._id} className="bg-white dark:bg-dark-card border-b border-slate-100 dark:border-dark-border hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                  <td className="px-6 py-4 font-medium text-slate-900 dark:text-white whitespace-nowrap">
                    {task.title}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${
                      task.status === 'completed' ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' :
                      task.status === 'in-progress' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400' :
                      'bg-slate-100 text-slate-800 dark:bg-slate-800'
                    }`}>
                      {task.status.replace('-', ' ')}
                    </span>
                  </td>
                  <td className="px-6 py-4 capitalize font-medium">
                    <span className={task.priority === 'high' ? 'text-red-600' : task.priority === 'medium' ? 'text-amber-600' : 'text-slate-600'}>
                      {task.priority}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right text-slate-500">
                    {new Date(task.dueDate).toLocaleDateString()}
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan="4" className="px-6 py-8 text-center text-slate-500">No tasks assigned to you.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default EmployeeDashboard;
