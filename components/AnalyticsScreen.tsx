import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { ConversionFunnel, AnalyticsDetail } from '../types';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell, LineChart, Line, PieChart, Pie, Legend } from 'recharts';
import { Filter, Download } from 'lucide-react';
import { Button } from './Button';

export const AnalyticsScreen: React.FC = () => {
  const [funnel, setFunnel] = useState<ConversionFunnel | null>(null);
  const [detail, setDetail] = useState<AnalyticsDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const [funnelData, detailData] = await Promise.all([
          api.getConversionFunnel(),
          api.getDetailedAnalytics(30)
        ]);
        setFunnel(funnelData);
        setDetail(detailData);
      } catch (e) {
        console.error(e);
      } finally {
        setIsLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  if (isLoading || !funnel || !detail) {
    return (
      <div className="flex items-center justify-center h-96 text-slate-500">
        Loading analytics...
      </div>
    );
  }

  const funnelData = [
    { name: 'Total Txns', value: funnel.totalTransactions, color: '#64748b' },
    { name: 'Failed', value: funnel.failed, color: '#ef4444' },
    { name: 'Attempts', value: funnel.recoveryAttempts, color: '#eab308' },
    { name: 'Recovered', value: funnel.recovered, color: '#10b981' },
  ];

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h2 className="text-2xl font-bold text-slate-900">Analytics</h2>
        <div className="flex gap-2">
          <button className="flex items-center gap-2 px-3 py-2 bg-surface border border-slate-200 rounded-lg text-sm text-slate-600 hover:text-slate-900 transition-colors">
            <Filter size={16} />
            <span>Last 30 Days</span>
          </button>
          <Button variant="secondary" className="!py-2 flex items-center gap-2">
            <Download size={16} /> Export
          </Button>
        </div>
      </div>

      {/* Top Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
         <div className="bg-surface border border-slate-200 p-6 rounded-xl flex flex-col justify-center shadow-sm">
             <span className="text-slate-500 text-sm mb-1">Avg Recovery Time</span>
             <span className="text-2xl font-bold text-slate-900">24 Hours</span>
             <span className="text-xs text-emerald-500 mt-2">-12% vs last month</span>
         </div>
         <div className="bg-surface border border-slate-200 p-6 rounded-xl flex flex-col justify-center shadow-sm">
             <span className="text-slate-500 text-sm mb-1">Best Recovery Day</span>
             <span className="text-2xl font-bold text-slate-900">Tuesday</span>
             <span className="text-xs text-slate-500 mt-2">10AM - 2PM Peak</span>
         </div>
         <div className="bg-surface border border-slate-200 p-6 rounded-xl flex flex-col justify-center shadow-sm">
             <span className="text-slate-500 text-sm mb-1">Top Failure Reason</span>
             <span className="text-xl font-bold text-slate-900 truncate">Insufficient Funds</span>
             <span className="text-xs text-red-500 mt-2">45% of failures</span>
         </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recovery Trend Line Chart */}
        <div className="bg-surface border border-slate-200 p-6 rounded-xl lg:col-span-2 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-900 mb-6">Daily Recovery Trend</h3>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={detail.dailyRecovered}>
                <XAxis dataKey="date" stroke="#64748b" fontSize={12} />
                <YAxis stroke="#64748b" fontSize={12} tickFormatter={(val) => `₹${val}`} />
                <Tooltip contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', color: '#0f172a', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                <Line type="monotone" dataKey="amount" stroke="#2563EB" strokeWidth={3} dot={{r: 4, fill: '#2563EB'}} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Conversion Funnel Bar Chart */}
        <div className="bg-surface border border-slate-200 p-6 rounded-xl shadow-sm">
          <h3 className="text-lg font-semibold text-slate-900 mb-2">Recovery Funnel</h3>
          <p className="text-sm text-slate-500 mb-6">Visualizing pipeline efficiency</p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={funnelData} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                <XAxis type="number" stroke="#64748b" fontSize={12} hide />
                <YAxis dataKey="name" type="category" stroke="#0f172a" fontSize={13} width={80} />
                <Tooltip cursor={{fill: 'rgba(0,0,0,0.05)'}} contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', color: '#0f172a', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                <Bar dataKey="value" barSize={24} radius={[0, 4, 4, 0]}>
                  {funnelData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Failure Reasons Pie Chart */}
        <div className="bg-surface border border-slate-200 p-6 rounded-xl shadow-sm">
          <h3 className="text-lg font-semibold text-slate-900 mb-2">Failure Breakdown</h3>
          <p className="text-sm text-slate-500 mb-6">Top reasons for transaction failures</p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={detail.failureReasons}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {detail.failureReasons.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', color: '#0f172a', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                <Legend verticalAlign="middle" align="right" layout="vertical" wrapperStyle={{ fontSize: '12px', color: '#0f172a' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};