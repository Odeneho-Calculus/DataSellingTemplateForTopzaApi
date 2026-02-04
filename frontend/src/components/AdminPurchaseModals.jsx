import React from 'react';
import { ShoppingBag, User, Briefcase } from 'lucide-react';
import Modal from './Modal';

export const PurchaseDetailsModal = ({ isOpen, onClose, purchase }) => {
  if (!purchase) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Purchase Details"
      icon={ShoppingBag}
      maxWidth="max-w-2xl"
      footer={
        <button
          onClick={onClose}
          className="w-full px-4 py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition shadow-md"
        >
          Close Details
        </button>
      }
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Purchase ID</p>
            <p className="font-mono font-bold text-slate-900">{purchase.id || purchase._id}</p>
          </div>
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between">
            <div>
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Status</p>
              <span className={`inline-block px-3 py-1 rounded-full text-[10px] font-black uppercase ${
                purchase.status === 'completed'
                  ? 'bg-emerald-100 text-emerald-700'
                  : purchase.status === 'pending'
                  ? 'bg-amber-100 text-amber-700'
                  : 'bg-red-100 text-red-700'
              }`}>
                {purchase.status || 'N/A'}
              </span>
            </div>
            <div className="text-right">
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Date</p>
              <p className="text-sm font-bold text-slate-900">{new Date(purchase.date || purchase.createdAt).toLocaleDateString()}</p>
            </div>
          </div>
        </div>

        <div>
          <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest mb-3 flex items-center gap-2">
            <User size={16} className="text-blue-600" />
            Customer Info
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="p-3 bg-white border-2 border-slate-100 rounded-xl">
              <p className="text-[10px] font-bold text-slate-400 uppercase">Full Name</p>
              <p className="font-extrabold text-slate-900">{purchase.user?.name || purchase.userId?.name || 'Unknown'}</p>
            </div>
            <div className="p-3 bg-white border-2 border-slate-100 rounded-xl md:col-span-2">
              <p className="text-[10px] font-bold text-slate-400 uppercase">Email Address</p>
              <p className="font-extrabold text-slate-900">{purchase.user?.email || purchase.userId?.email || 'N/A'}</p>
            </div>
            <div className="p-3 bg-white border-2 border-slate-100 rounded-xl md:col-span-3">
              <p className="text-[10px] font-bold text-slate-400 uppercase">Phone Number</p>
              <p className="font-extrabold text-slate-900">{purchase.phoneNumber || purchase.phone || 'N/A'}</p>
            </div>
          </div>
        </div>

        <div>
          <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest mb-3 flex items-center gap-2">
            <Briefcase size={16} className="text-blue-600" />
            Product Details
          </h3>
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 bg-white border-2 border-slate-100 rounded-xl">
              <p className="text-[10px] font-bold text-slate-400 uppercase">Network</p>
              <p className="font-extrabold text-slate-900">{purchase.network || 'N/A'}</p>
            </div>
            <div className="p-3 bg-white border-2 border-slate-100 rounded-xl">
              <p className="text-[10px] font-bold text-slate-400 uppercase">Plan Type</p>
              <p className="font-extrabold text-slate-900">{purchase.planName || 'N/A'}</p>
            </div>
            <div className="p-4 bg-blue-50 border border-blue-100 rounded-2xl col-span-2 flex justify-between items-center">
              <p className="text-sm font-bold text-blue-600 uppercase">Purchase Amount</p>
              <p className="text-2xl font-black text-blue-700">GHS {purchase.amount?.toFixed(2) || '0.00'}</p>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
};
