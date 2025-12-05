import React, { useEffect, useState } from 'react';
import { DashboardStats, MonthlyTrend } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { ArrowUpRight, TrendingUp, AlertTriangle, CheckCircle, Loader2 } from 'lucide-react';
import { api } from '../services/api';

interface StatCardProps {
  title: string;
  value: string;
  subtitle: string;
  icon: React.ReactNode;
  colorClass: string;
}

const StatCard: React.FC<StatCardProps> = ({ title, value, subtitle, icon, colorClass }) => (
  <div className="bg-surface border border-slate-200 p-6 rounded-xl shadow-sm">
    <div className="flex justify-between items-start mb-4">
      <div>
        <p className="text-slate-500 text-sm font-medium">{title}</p>
        <h3 className="text-2xl font-bold text-slate-900 mt-1">{value}</h3>
      </div>
      <div className={`p-2 rounded-lg ${colorClass} bg-opacity-10`}>
        {icon}
      </div>
    </div>
    <div className="flex items-center text-sm">
      <ArrowUpRight size={16} className="text-emerald-500 mr-1" />
      <span className="text-emerald-500 font-medium">{subtitle}</span>
      <span className="text-slate-400 ml-2">vs last month</span>
    </div>
  </div>
);

export const DashboardScreen: React.FC = () => {
  const [data, setData] = useState<{ stats: DashboardStats, trends: MonthlyTrend[] } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const result = await api.getDashboardStats();
        setData(result);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading || !data) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="animate-spin text-primary" size={32} />
      </div>
    );
  }

  const { stats, trends } = data;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-slate-900">Overview</h2>
        <div className="flex gap-2">
           <span className="px-3 py-1 bg-surface border border-slate-200 rounded-full text-xs text-slate-500 font-medium">Last 6 Months</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard 
          title="Total Recovered" 
          value={`₹${stats.totalRevenueRecovered.toLocaleString()}`}
          subtitle="+12.5%"
          icon={<TrendingUp className="text-emerald-500" size={24} />}
          colorClass="bg-emerald-500"
        />
        <StatCard 
          title="Failed Payments" 
          value={stats.failedPaymentsCount.toString()}
          subtitle="-4.2%"
          icon={<AlertTriangle className="text-danger" size={24} />}
          colorClass="bg-danger"
        />
        <StatCard 
          title="Recovery Rate" 
          value={`${stats.recoveryRate}%`}
          subtitle="+2.1%"
          icon={<CheckCircle className="text-blue-500" size={24} />}
          colorClass="bg-blue-500"
        />
        <StatCard 
          title="Active Recoveries" 
          value={stats.activeRecoveries.toString()}
          subtitle="+8"
          icon={<TrendingUp className="text-purple-500" size={24} />}
          colorClass="bg-purple-500"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-surface border border-slate-200 p-6 rounded-xl shadow-sm">
          <h3 className="text-lg font-semibold text-slate-900 mb-6">Recovery Performance</h3>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={trends}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="month" stroke="#64748b" tick={{fontSize: 12}} />
                <YAxis stroke="#64748b" tick={{fontSize: 12}} tickFormatter={(val) => `₹${val/1000}k`} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', color: '#0f172a', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  cursor={{fill: '#f1f5f9'}}
                />
                <Bar dataKey="recovered" name="Recovered" fill="#10B981" radius={[4, 4, 0, 0]} />
                <Bar dataKey="failed" name="Failed" fill="#EF4444" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-surface border border-slate-200 p-6 rounded-xl shadow-sm">
           <h3 className="text-lg font-semibold text-slate-900 mb-6">Success Trend</h3>
           <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trends}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="month" stroke="#64748b" tick={{fontSize: 12}} />
                <YAxis stroke="#64748b" tick={{fontSize: 12}} hide />
                <Tooltip 
                   contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', color: '#0f172a', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Line type="monotone" dataKey="recovered" stroke="#2563EB" strokeWidth={3} dot={{r: 4, fill: '#2563EB'}} />
              </LineChart>
            </ResponsiveContainer>
           </div>
        </div>
      </div>
    </div>
  );
};