import React, { useState, useEffect } from 'react';
import { Transaction, PaymentStatus } from '../types';
import { Button } from './Button';
import { Search, Filter, RefreshCw, MoreHorizontal, Loader2 } from 'lucide-react';
import { RecoveryModal } from './RecoveryModal';
import { api } from '../services/api';

interface PaymentsScreenProps {
  businessName: string;
}

export const PaymentsScreen: React.FC<PaymentsScreenProps> = ({ businessName }) => {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<PaymentStatus | 'ALL'>('ALL');
  const [search, setSearch] = useState('');
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);

  useEffect(() => {
    const fetchPayments = async () => {
      try {
        const data = await api.getFailedPayments();
        setTransactions(data);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchPayments();
  }, []);

  const filteredData = transactions.filter(t => {
    const matchesFilter = filter === 'ALL' || t.status === filter;
    const matchesSearch = t.customerName.toLowerCase().includes(search.toLowerCase()) || 
                          t.customerEmail.toLowerCase().includes(search.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const getStatusColor = (status: PaymentStatus) => {
    switch (status) {
      case PaymentStatus.RECOVERED: return 'bg-emerald-50 text-emerald-600 border-emerald-200';
      case PaymentStatus.FAILED: return 'bg-red-50 text-red-600 border-red-200';
      case PaymentStatus.PENDING: return 'bg-amber-50 text-amber-600 border-amber-200';
    }
  };

  const handleSendRecovery = async (transactionRef: string) => {
    // In a real app, we would call the API here to actually trigger the send
    // For now, the modal handles the UI feedback
    setSelectedTransaction(null);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="animate-spin text-primary" size={32} />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h2 className="text-2xl font-bold text-slate-900">Payments</h2>
        
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="Search customers..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10 pr-4 py-2 bg-surface border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary w-64"
            />
          </div>
          <Button variant="ghost" className="!px-3 text-slate-500 border-slate-200">
            <Filter size={18} />
          </Button>
        </div>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2">
        {(['ALL', 'FAILED', 'PENDING', 'RECOVERED'] as const).map((status) => (
          <button
            key={status}
            onClick={() => setFilter(status as any)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors whitespace-nowrap ${
              filter === status 
                ? 'bg-primary text-white shadow-sm' 
                : 'bg-surface border border-slate-200 text-slate-500 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            {status.charAt(0) + status.slice(1).toLowerCase()}
          </button>
        ))}
      </div>

      <div className="bg-surface border border-slate-200 rounded-xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-6 py-4 font-semibold text-slate-600">Customer</th>
                <th className="px-6 py-4 font-semibold text-slate-600">Date</th>
                <th className="px-6 py-4 font-semibold text-slate-600">Amount</th>
                <th className="px-6 py-4 font-semibold text-slate-600">Status</th>
                <th className="px-6 py-4 font-semibold text-slate-600">Reason</th>
                <th className="px-6 py-4 font-semibold text-slate-600 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredData.map((t) => (
                <tr key={t.transactionRef} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4">
                    <div>
                      <div className="font-medium text-slate-900">{t.customerName}</div>
                      <div className="text-xs text-slate-500">{t.customerEmail}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-slate-600">
                    {new Date(t.failedAt).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 font-medium text-slate-900">
                    {t.currency} {t.amount.toFixed(2)}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${getStatusColor(t.status)}`}>
                      {t.status.toUpperCase()}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-slate-500 max-w-xs truncate">
                    {t.failureReason}
                  </td>
                  <td className="px-6 py-4 text-right">
                    {t.status === PaymentStatus.FAILED ? (
                      <Button 
                        variant="secondary" 
                        className="!py-1.5 !text-xs inline-flex items-center gap-1.5"
                        onClick={() => setSelectedTransaction(t)}
                      >
                        <RefreshCw size={12} />
                        Recover
                      </Button>
                    ) : (
                      <button className="text-slate-400 hover:text-slate-600 p-2">
                        <MoreHorizontal size={18} />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {filteredData.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-slate-500">
                    No payments found matching your filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selectedTransaction && (
        <RecoveryModal 
          transaction={selectedTransaction}
          businessName={businessName}
          onClose={() => setSelectedTransaction(null)}
          onSend={() => handleSendRecovery(selectedTransaction.transactionRef)}
        />
      )}
    </div>
  );
};