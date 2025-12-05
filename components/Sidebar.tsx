import React from 'react';
import { ViewState } from '../types';
import { LayoutDashboard, CreditCard, BarChart2, Settings, LogOut, ShieldAlert } from 'lucide-react';

interface SidebarProps {
  currentView: ViewState;
  onNavigate: (view: ViewState) => void;
  onLogout: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentView, onNavigate, onLogout }) => {
  const navItems: { view: ViewState; label: string; icon: React.ReactNode }[] = [
    { view: 'DASHBOARD', label: 'Dashboard', icon: <LayoutDashboard size={20} /> },
    { view: 'PAYMENTS', label: 'Payments', icon: <CreditCard size={20} /> },
    { view: 'ANALYTICS', label: 'Analytics', icon: <BarChart2 size={20} /> },
    { view: 'SETTINGS', label: 'Settings', icon: <Settings size={20} /> },
  ];

  return (
    <div className="w-64 bg-surface border-r border-slate-200 flex flex-col h-screen fixed left-0 top-0 hidden md:flex z-50">
      <div className="p-6 border-b border-slate-200 flex items-center gap-3">
        <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center shadow-lg shadow-blue-900/10">
          <span className="text-white font-bold">T</span>
        </div>
        <span className="text-xl font-bold text-slate-900 tracking-tight">Tinko</span>
      </div>

      <nav className="flex-1 p-4 space-y-2">
        {navItems.map((item) => (
          <button
            key={item.view}
            onClick={() => onNavigate(item.view)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
              currentView === item.view
                ? 'bg-primary text-white shadow-lg shadow-blue-500/20'
                : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            {item.icon}
            <span className="font-medium">{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="p-4 border-t border-slate-200">
        <div className="bg-slate-50 p-3 rounded-lg mb-4 flex items-center gap-3 border border-slate-200">
          <div className="p-2 bg-yellow-500/10 rounded-full text-yellow-600">
            <ShieldAlert size={16} />
          </div>
          <div>
            <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Plan</p>
            <p className="text-xs font-bold text-slate-900">Pro Plan</p>
          </div>
        </div>
        <button 
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-4 py-3 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors"
        >
          <LogOut size={20} />
          <span className="font-medium">Sign Out</span>
        </button>
      </div>
    </div>
  );
};