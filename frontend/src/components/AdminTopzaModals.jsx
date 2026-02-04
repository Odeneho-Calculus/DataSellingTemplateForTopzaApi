import React from 'react';
import Modal from './Modal';
import { Database, Calendar, CreditCard, Tag, Info, Hash } from 'lucide-react';

export const TopzaTransactionDetailsModal = ({ isOpen, onClose, transaction }) => {
  if (!transaction) return null;

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  const statusColors = {
    completed: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    successful: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    pending: 'bg-amber-100 text-amber-700 border-amber-200',
    failed: 'bg-rose-100 text-rose-700 border-rose-200',
    processing: 'bg-blue-100 text-blue-700 border-blue-200',
  };

  const metadata = transaction.metadata || {};
  const datamartData = metadata.datamartResponse?.data || {};

  const reference = metadata.providerReference || metadata.datamartReference || transaction.reference || transaction._id || 'N/A';
  const transactionId = datamartData.transactionReference || metadata.datamartTransactionId || transaction.transactionId || 'N/A';
  const balanceBefore = datamartData.balanceBefore ?? transaction.oldBalance ?? 0;
  const balanceAfter = datamartData.balanceAfter ?? transaction.newBalance ?? 0;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Transaction Details"
      icon={<Database className="text-cyan-600" size={24} />}
      description="Detailed information about this Topza wallet activity."
    >
      <div className="space-y-6">
        {/* Main Status & Amount */}
        <div className="flex flex-col items-center justify-center p-6 bg-slate-50 rounded-3xl border-2 border-slate-100">
          <span className={`px-4 py-1 rounded-full text-xs font-black uppercase tracking-widest border-2 mb-3 ${statusColors[transaction.status] || 'bg-slate-100 text-slate-700 border-slate-200'}`}>
            {transaction.status}
          </span>
          <div className="text-4xl font-black text-slate-900 flex items-baseline gap-2">
            <span className="text-xl text-slate-400">GHS</span>
            {typeof transaction.amount === 'number' ? transaction.amount.toFixed(2) : '0.00'}
          </div>
          <p className="text-sm font-bold text-slate-500 mt-2 uppercase tracking-tighter">
            {transaction.transactionType?.replace('_', ' ') || 'TRANSACTION'}
          </p>
        </div>

        {/* Info Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <DetailItem 
            icon={<Calendar size={18} className="text-slate-400" />}
            label="Date & Time"
            value={formatDate(transaction.date || transaction.createdAt)}
          />
          <DetailItem 
            icon={<Hash size={18} className="text-slate-400" />}
            label="Reference"
            value={reference}
          />
          <DetailItem 
            icon={<Tag size={18} className="text-slate-400" />}
            label="Transaction ID"
            value={transactionId}
          />
          <DetailItem 
            icon={<CreditCard size={18} className="text-slate-400" />}
            label="Balance Before"
            value={`GHS ${Number(balanceBefore).toFixed(2)}`}
          />
          <DetailItem 
            icon={<CreditCard size={18} className="text-slate-400" />}
            label="Balance After"
            value={`GHS ${Number(balanceAfter).toFixed(2)}`}
          />
        </div>

        {transaction.description && (
          <div className="p-4 bg-slate-50 rounded-2xl border-2 border-slate-100">
            <label className="flex items-center gap-2 text-xs font-black text-slate-400 uppercase tracking-widest mb-2">
              <Info size={14} />
              Description
            </label>
            <p className="text-sm font-bold text-slate-700 leading-relaxed">
              {transaction.description}
            </p>
          </div>
        )}

        {/* Action Button */}
        <button 
          onClick={onClose}
          className="w-full py-4 bg-slate-900 text-white rounded-2xl font-black uppercase tracking-widest text-sm hover:bg-slate-800 transition-all"
        >
          Close Details
        </button>
      </div>
    </Modal>
  );
};

const DetailItem = ({ icon, label, value }) => (
  <div className="p-4 bg-white border-2 border-slate-100 rounded-2xl">
    <div className="flex items-center gap-2 mb-1">
      {icon}
      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{label}</span>
    </div>
    <div className="text-sm font-bold text-slate-900 break-all">{value}</div>
  </div>
);
