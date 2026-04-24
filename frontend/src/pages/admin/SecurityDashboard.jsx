import React, { useState, useEffect } from 'react';
import api from '../../services/api';

const SecurityDashboard = () => {
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchLogs();
    }, []);

    const fetchLogs = async () => {
        try {
            const { data } = await api.get('/security/logs');
            setLogs(data);
        } catch (error) {
            console.error('Failed to fetch security logs', error);
        } finally {
            setLoading(false);
        }
    };

    const getSeverityColor = (severity) => {
        switch (severity) {
            case 'critical': return 'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-400 border-red-200 dark:border-red-900/50';
            case 'high': return 'bg-orange-100 text-orange-800 dark:bg-orange-900/40 dark:text-orange-400 border-orange-200 dark:border-orange-900/50';
            case 'medium': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/40 dark:text-yellow-400 border-yellow-200 dark:border-yellow-900/50';
            default: return 'bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-400 border-blue-200 dark:border-blue-900/50';
        }
    };

    if (loading) return <div className="p-8 text-center text-slate-500">Loading security incidents...</div>;

    return (
        <div className="animate-fade-in">
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Cross-Tenant Security Monitoring</h1>
                <p className="text-slate-500 dark:text-slate-400 mt-1">Real-time alerts for suspicious activities and unauthorized access attempts.</p>
            </div>

            <div className="card overflow-hidden">
                <div className="p-4 border-b border-slate-200 dark:border-dark-border flex justify-between items-center bg-slate-50/50 dark:bg-dark-card">
                    <h2 className="font-semibold text-slate-800 dark:text-white">Incident Log</h2>
                    <button onClick={fetchLogs} className="text-sm text-brand-600 hover:text-brand-700 font-medium">Refresh</button>
                </div>
                
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="text-xs text-slate-500 uppercase bg-slate-50/50 dark:bg-slate-800/50 dark:text-slate-400 border-b border-slate-200 dark:border-dark-border">
                            <tr>
                                <th className="px-6 py-3">Timestamp</th>
                                <th className="px-6 py-3">Action</th>
                                <th className="px-6 py-3">User</th>
                                <th className="px-6 py-3">Severity</th>
                                <th className="px-6 py-3">Details</th>
                                <th className="px-6 py-3">IP Address</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-dark-border">
                            {logs.map((log) => (
                                <tr key={log._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
                                    <td className="px-6 py-4 whitespace-nowrap text-slate-500 dark:text-slate-400 font-mono text-xs">
                                        {new Date(log.timestamp).toLocaleString()}
                                    </td>
                                    <td className="px-6 py-4 font-medium text-slate-900 dark:text-white">
                                        {log.action}
                                    </td>
                                    <td className="px-6 py-4 text-slate-600 dark:text-slate-400">
                                        {log.userId?.name || 'Unknown User'}
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase border ${getSeverityColor(log.severity)}`}>
                                            {log.severity}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-slate-600 dark:text-slate-400 max-w-xs truncate">
                                        {log.details}
                                    </td>
                                    <td className="px-6 py-4 text-slate-500 dark:text-slate-500 font-mono text-xs">
                                        {log.ipAddress}
                                    </td>
                                </tr>
                            ))}
                            {logs.length === 0 && (
                                <tr>
                                    <td colSpan="6" className="px-6 py-12 text-center text-slate-400 italic">
                                        No security incidents detected. System is secure.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
                <div className="card p-6 border-l-4 border-l-red-500">
                    <h3 className="text-sm font-medium text-slate-500 mb-1">Critical Alerts</h3>
                    <p className="text-2xl font-bold text-slate-900 dark:text-white">
                        {logs.filter(l => l.severity === 'critical').length}
                    </p>
                </div>
                <div className="card p-6 border-l-4 border-l-orange-500">
                    <h3 className="text-sm font-medium text-slate-500 mb-1">High Risk Attempts</h3>
                    <p className="text-2xl font-bold text-slate-900 dark:text-white">
                        {logs.filter(l => l.severity === 'high').length}
                    </p>
                </div>
                <div className="card p-6 border-l-4 border-l-green-500">
                    <h3 className="text-sm font-medium text-slate-500 mb-1">System Status</h3>
                    <p className="text-2xl font-bold text-green-600">Monitoring Active</p>
                </div>
            </div>
        </div>
    );
};

export default SecurityDashboard;
