import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { 
  Chart as ChartJS, 
  CategoryScale, 
  LinearScale, 
  BarElement, 
  PointElement,
  LineElement,
  Title, 
  Tooltip, 
  Legend,
  ArcElement
} from 'chart.js';
import { Bar, Line } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale, 
  LinearScale, 
  BarElement, 
  PointElement,
  LineElement,
  Title, 
  Tooltip, 
  Legend,
  ArcElement
);

const StatCard = ({ title, value, icon, subValue, color = "brand" }) => (
  <div className="card p-6 flex items-center justify-between overflow-hidden relative">
    <div className={`absolute top-0 right-0 w-24 h-24 -mr-8 -mt-8 rounded-full bg-${color}-500/5 dark:bg-${color}-400/5`}></div>
    <div className="relative z-10">
      <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{title}</p>
      <div className="flex items-baseline space-x-2 mt-1">
        <h3 className="text-2xl font-bold text-slate-900 dark:text-white">{value}</h3>
        {subValue && <span className="text-xs text-slate-500">{subValue}</span>}
      </div>
    </div>
    <div className={`relative z-10 w-12 h-12 rounded-xl bg-${color}-50 dark:bg-${color}-900/20 flex items-center justify-center text-2xl text-${color}-600 dark:text-${color}-400`}>
      {icon}
    </div>
  </div>
);

const AdminDashboard = () => {
  const [tenantData, setTenantData] = useState(null);
  const [taskData, setTaskData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [tenantRes, taskRes] = await Promise.all([
          api.get('/tenants/dashboard'),
          api.get('/tasks/analytics')
        ]);
        setTenantData(tenantRes.data);
        setTaskData(taskRes.data);
      } catch (error) {
        console.error('Error fetching dashboard data', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <div className="flex items-center justify-center h-64 text-slate-500">Loading company insights...</div>;
  if (!tenantData || !taskData) return <div className="text-red-500 text-center p-8">Failed to load dashboard. Please try again.</div>;

  const storagePercentage = Math.round((tenantData.storageUsed / tenantData.storageLimit) * 100) || 0;
  const formatSize = (bytes) => {
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    if (bytes === 0) return '0 Byte';
    const i = parseInt(Math.floor(Math.log(bytes) / Math.log(1024)));
    return Math.round(bytes / Math.pow(1024, i), 2) + ' ' + sizes[i];
  };

  const trendsChartData = {
    labels: taskData.trends.map(t => t.date),
    datasets: [{
      label: 'Tasks Completed',
      data: taskData.trends.map(t => t.count),
      borderColor: '#4f46e5',
      backgroundColor: 'rgba(79, 70, 229, 0.1)',
      tension: 0.4,
      fill: true
    }]
  };

  const performanceChartData = {
    labels: taskData.performance.map(p => p.name),
    datasets: [{
      label: 'Completion Score',
      data: taskData.performance.map(p => p.score),
      backgroundColor: '#7c3aed',
      borderRadius: 6
    }]
  };

  return (
    <div className="animate-fade-in space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">{tenantData.companyName} Dashboard</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">Real-time performance and resource monitoring.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Team Size" value={tenantData.userCount} icon="👥" color="blue" />
        <StatCard title="Task Throughput" value={taskData.completedTasks} icon="🎯" color="green" subValue="Completed" />
        <StatCard title="Active Tasks" value={taskData.inProgressTasks + taskData.pendingTasks} icon="⚡" color="orange" subValue="Pending" />
        <StatCard title="Plan" value={tenantData.plan || 'Starter'} icon="💎" color="purple" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Weekly Progress */}
        <div className="card p-6 lg:col-span-2">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-lg font-bold text-slate-800 dark:text-white">Productivity Trends</h2>
            <span className="text-xs font-medium text-slate-500 px-2 py-1 bg-slate-100 dark:bg-slate-800 rounded">Last 7 Days</span>
          </div>
          <div className="h-64">
            <Line data={trendsChartData} options={{ maintainAspectRatio: false, responsive: true, plugins: { legend: { display: false } } }} />
          </div>
        </div>

        {/* Storage Usage */}
        <div className="card p-6">
          <h2 className="text-lg font-bold text-slate-800 dark:text-white mb-6">Global Storage</h2>
          <div className="flex flex-col items-center justify-center space-y-4">
            <div className="relative w-32 h-32 flex items-center justify-center">
               <svg className="w-full h-full transform -rotate-90">
                 <circle cx="64" cy="64" r="58" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-slate-100 dark:text-slate-800" />
                 <circle cx="64" cy="64" r="58" stroke="currentColor" strokeWidth="8" fill="transparent" strokeDasharray={364.4} strokeDashoffset={364.4 - (364.4 * storagePercentage) / 100} className="text-brand-600 transition-all duration-1000" />
               </svg>
               <div className="absolute flex flex-col items-center">
                 <span className="text-2xl font-bold text-slate-900 dark:text-white">{storagePercentage}%</span>
                 <span className="text-[10px] text-slate-500 uppercase font-bold">Used</span>
               </div>
            </div>
            <div className="w-full space-y-2">
               <div className="flex justify-between text-xs font-medium text-slate-600 dark:text-slate-400">
                 <span>{formatSize(tenantData.storageUsed)}</span>
                 <span>{formatSize(tenantData.storageLimit)}</span>
               </div>
               <p className="text-sm text-center text-slate-500">
                 {tenantData.plan === 'starter' ? 'Upgrade for more storage' : 'Storage within limits'}
               </p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-6">
          <h2 className="text-lg font-bold text-slate-800 dark:text-white mb-6">Top Performers</h2>
          <div className="h-64">
             <Bar data={performanceChartData} options={{ maintainAspectRatio: false, indexAxis: 'y', plugins: { legend: { display: false } } }} />
          </div>
        </div>

        <div className="card p-6">
          <h2 className="text-lg font-bold text-slate-800 dark:text-white mb-4">Quick Insights</h2>
          <div className="grid grid-cols-2 gap-4">
             <div className="p-4 rounded-xl bg-slate-50 dark:bg-dark-bg border border-slate-100 dark:border-dark-border">
                <p className="text-xs text-slate-500 mb-1">Success Rate</p>
                <p className="text-xl font-bold text-brand-600">{Math.round((taskData.completedTasks / (taskData.totalTasks || 1)) * 100)}%</p>
             </div>
             <div className="p-4 rounded-xl bg-slate-50 dark:bg-dark-bg border border-slate-100 dark:border-dark-border">
                <p className="text-xs text-slate-500 mb-1">Health Score</p>
                <p className="text-xl font-bold text-green-600">92/100</p>
             </div>
             <div className="p-4 rounded-xl bg-slate-50 dark:bg-dark-bg border border-slate-100 dark:border-dark-border">
                <p className="text-xs text-slate-500 mb-1">Company Efficiency</p>
                <p className="text-xl font-bold text-purple-600">Auto</p>
             </div>
             <div className="p-4 rounded-xl bg-slate-50 dark:bg-dark-bg border border-slate-100 dark:border-dark-border">
                <p className="text-xs text-slate-500 mb-1">Active Alerts</p>
                <p className="text-xl font-bold text-red-500">0</p>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
