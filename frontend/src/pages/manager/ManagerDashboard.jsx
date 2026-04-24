import React, { useState, useEffect } from 'react';
import api from '../../services/api';

const ManagerDashboard = () => {
  const [analytics, setAnalytics] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [analyticsRes, tasksRes] = await Promise.all([
          api.get('/tasks/analytics'),
          api.get('/tasks')
        ]);
        setAnalytics(analyticsRes.data);
        setTasks(tasksRes.data.slice(0, 5)); // Just show latest 5
      } catch (error) {
        console.error('Error fetching manager dashboard data', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <div className="p-8 text-center text-slate-500">Loading team analytics...</div>;

  return (
    <div className="animate-fade-in">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Team Dashboard</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">Overview of your team's performance and active tasks.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="card p-6 flex flex-col items-center justify-center py-8">
          <div className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-brand-600 to-purple-600">
            {analytics?.totalTasks || 0}
          </div>
          <p className="text-slate-500 dark:text-slate-400 font-medium mt-2">Total Tasks</p>
        </div>
        <div className="card p-6 flex flex-col items-center justify-center py-8">
          <div className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-green-500 to-emerald-600">
            {analytics?.completedTasks || 0}
          </div>
          <p className="text-slate-500 dark:text-slate-400 font-medium mt-2">Completed</p>
        </div>
        <div className="card p-6 flex flex-col items-center justify-center py-8">
          <div className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-amber-500 to-orange-600">
            {analytics?.inProgressTasks || 0}
          </div>
          <p className="text-slate-500 dark:text-slate-400 font-medium mt-2">In Progress</p>
        </div>
      </div>

      <div className="card p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Recent Team Activity</h2>
          <button className="text-sm text-brand-600 hover:text-brand-700 dark:text-brand-400 dark:hover:text-brand-300 font-medium">
            View All Tasks
          </button>
        </div>
        
        <div className="space-y-6 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-slate-200 dark:before:via-dark-border before:to-transparent">
          {tasks.length > 0 ? tasks.map((task, i) => (
            <div key={task._id} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group">
              {/* Timeline dot */}
              <div className="flex items-center justify-center w-10 h-10 rounded-full border border-white dark:border-slate-900 bg-brand-100 text-brand-500 shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10">
                {task.status === 'completed' ? '✅' : '📝'}
              </div>
              
              <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] card p-4 hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-semibold text-slate-900 dark:text-white">{task.title}</span>
                  <span className="text-xs text-slate-400">{new Date(task.updatedAt).toLocaleDateString()}</span>
                </div>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Assigned to <span className="font-medium">{task.assignedTo?.name}</span> - Status: <span className="capitalize">{task.status.replace('-', ' ')}</span>
                </p>
              </div>
            </div>
          )) : (
            <div className="text-center py-8 text-slate-500">No recent activity found.</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ManagerDashboard;
