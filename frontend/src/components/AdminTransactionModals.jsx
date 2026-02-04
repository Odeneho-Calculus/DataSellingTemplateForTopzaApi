import React from 'react';
import { Database, User, Tag, Calendar, ShieldCheck } from 'lucide-react';
import Modal from './Modal';

export const TransactionDetailsModal = ({ isOpen, onClose, transaction, typeLabels, statusColors }) => {
  if (!transaction) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Transaction Details"
      icon={Database}
      footer={
        <button
          onClick={onClose}
          className="w-full px-4 py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition shadow-md"
        >
          Close Details
        </button>
      }
    >
      <div className="space-y-5">
        <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
          <div>
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-0.5">Reference ID</p>
            <p className="text-xs font-mono font-bold text-slate-900">{transaction.reference || transaction._id}</p>
          </div>
          <div className="text-right">
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-0.5">Status</p>
            <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-black uppercase ${statusColors[transaction.status]}`}>
              {transaction.status}
            </span>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-start gap-3">
            <div className="p-2 bg-blue-50 rounded-lg text-blue-600">
              <User size={18} />
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Customer</p>
              <p className="font-extrabold text-slate-900">{transaction.userId?.name || 'Unknown User'}</p>
              <p className="text-xs font-medium text-slate-500">{transaction.userId?.email || 'N/A'}</p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="p-2 bg-purple-50 rounded-lg text-purple-600">
              <Tag size={18} />
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Transaction Type</p>
              <p className="font-extrabold text-slate-900">{typeLabels[transaction.type] || transaction.type}</p>
              <p className="text-xs font-medium text-slate-500">{transaction.description || 'No description provided'}</p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="p-2 bg-emerald-50 rounded-lg text-emerald-600">
              <ShieldCheck size={18} />
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Financials</p>
              <p className="text-xl font-black text-emerald-700">
                {transaction.currency || 'GHS'} {transaction.amount?.toFixed(2)}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="p-2 bg-amber-50 rounded-lg text-amber-600">
              <Calendar size={18} />
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Timestamp</p>
              <p className="font-extrabold text-slate-900">
                {new Date(transaction.createdAt).toLocaleString()}
              </p>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
};
