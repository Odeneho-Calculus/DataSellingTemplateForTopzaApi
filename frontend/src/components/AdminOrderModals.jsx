import React from 'react';
import { ShoppingCart, Edit2 } from 'lucide-react';
import Modal from './Modal';

export const OrderDetailsModal = ({ isOpen, onClose, order }) => {
  if (!order) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Order Details"
      icon={ShoppingCart}
      maxWidth="max-w-2xl"
      footer={
        <button
          onClick={onClose}
          className="w-full px-4 py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition"
        >
          Close Details
        </button>
      }
    >
      <div className="space-y-6">
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Order ID</p>
            <p className="font-extrabold text-slate-900">{order.orderNumber || 'N/A'}</p>
          </div>
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Status</p>
            <span className={`inline-block px-3 py-1 rounded-full text-[10px] font-black uppercase ${
              order.status === 'completed'
                ? 'bg-emerald-100 text-emerald-700'
                : order.status === 'pending'
                ? 'bg-amber-100 text-amber-700'
                : order.status === 'processing'
                ? 'bg-blue-100 text-blue-700'
                : 'bg-red-100 text-red-700'
            }`}>
              {order.status || 'N/A'}
            </span>
          </div>
        </div>

        <div>
          <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest mb-3 flex items-center gap-2">
            <div className="w-1.5 h-1.5 bg-blue-600 rounded-full"></div>
            Customer Info
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="p-3 bg-white border-2 border-slate-100 rounded-xl">
              <p className="text-[10px] font-bold text-slate-400 uppercase">Name</p>
              <p className="font-extrabold text-slate-900">{order.user?.name || order.userId?.name || 'Unknown'}</p>
            </div>
            <div className="p-3 bg-white border-2 border-slate-100 rounded-xl">
              <p className="text-[10px] font-bold text-slate-400 uppercase">Email</p>
              <p className="font-extrabold text-slate-900 truncate">{order.user?.email || order.userId?.email || 'N/A'}</p>
            </div>
            <div className="p-3 bg-white border-2 border-slate-100 rounded-xl md:col-span-2">
              <p className="text-[10px] font-bold text-slate-400 uppercase">Phone Number</p>
              <p className="font-extrabold text-slate-900">{order.phoneNumber || 'N/A'}</p>
            </div>
          </div>
        </div>

        <div>
          <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest mb-3 flex items-center gap-2">
            <div className="w-1.5 h-1.5 bg-blue-600 rounded-full"></div>
            Plan Information
          </h3>
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 bg-white border-2 border-slate-100 rounded-xl">
              <p className="text-[10px] font-bold text-slate-400 uppercase">Network</p>
              <p className="font-extrabold text-slate-900">{order.network || 'N/A'}</p>
            </div>
            <div className="p-3 bg-white border-2 border-slate-100 rounded-xl">
              <p className="text-[10px] font-bold text-slate-400 uppercase">Data Size</p>
              <p className="font-extrabold text-slate-900">{order.dataAmount || 'N/A'}</p>
            </div>
            <div className="p-3 bg-white border-2 border-slate-100 rounded-xl col-span-2">
              <p className="text-[10px] font-bold text-slate-400 uppercase">Plan Name</p>
              <p className="font-extrabold text-slate-900">{order.planName || 'N/A'}</p>
            </div>
            <div className="p-4 bg-blue-50 border border-blue-100 rounded-2xl col-span-2 flex justify-between items-center">
              <p className="text-sm font-bold text-blue-600 uppercase">Total Amount</p>
              <p className="text-2xl font-black text-blue-700">GHS {order.amount?.toFixed(2) || '0.00'}</p>
            </div>
          </div>
        </div>

        {(order.providerMessage || order.errorMessage || order.adminNotes) && (
          <div className="space-y-3 pt-2">
             <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest mb-3 flex items-center gap-2">
              <div className="w-1.5 h-1.5 bg-amber-500 rounded-full"></div>
              System Logs & Notes
            </h3>
            {order.providerMessage && (
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
                <p className="text-[10px] font-bold text-slate-500 uppercase mb-1">Provider Message</p>
                <p className="text-sm font-bold text-slate-700">{order.providerMessage}</p>
              </div>
            )}
            {order.errorMessage && (
              <div className="p-3 bg-red-50 border border-red-100 rounded-xl">
                <p className="text-[10px] font-bold text-red-600 uppercase mb-1">Error Message</p>
                <p className="text-sm font-bold text-red-700">{order.errorMessage}</p>
              </div>
            )}
            {order.adminNotes && (
              <div className="p-3 bg-amber-50 border border-amber-100 rounded-xl">
                <p className="text-[10px] font-bold text-amber-600 uppercase mb-1">Admin Notes</p>
                <p className="text-sm font-bold text-amber-700">{order.adminNotes}</p>
              </div>
            )}
          </div>
        )}

        <div className="pt-2">
          <p className="text-[10px] font-bold text-slate-400 uppercase">Created On</p>
          <p className="text-xs font-extrabold text-slate-600">
            {new Date(order.date || order.createdAt).toLocaleString()}
          </p>
        </div>
      </div>
    </Modal>
  );
};

export const OrderStatusModal = ({ isOpen, onClose, order, newStatus, setNewStatus, adminNotes, setAdminNotes, updateLoading, onUpdate }) => {
  if (!order) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Update Order Status"
      icon={Edit2}
      footer={
        <>
          <button
            onClick={onClose}
            disabled={updateLoading}
            className="flex-1 px-4 py-3 border border-slate-200 text-slate-900 font-bold rounded-xl hover:bg-slate-50 transition"
          >
            Cancel
          </button>
          <button
            onClick={onUpdate}
            disabled={updateLoading}
            className="flex-1 px-4 py-3 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 transition shadow-md flex items-center justify-center gap-2"
          >
            {updateLoading ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                Updating...
              </>
            ) : (
              'Update Status'
            )}
          </button>
        </>
      }
    >
      <div className="space-y-5">
        <div className="bg-blue-50/50 p-4 rounded-2xl border border-blue-100">
          <p className="text-[10px] font-bold text-blue-600 uppercase mb-1">Update Order</p>
          <p className="font-extrabold text-slate-900">#{order.orderNumber || 'N/A'}</p>
          <p className="text-xs font-medium text-slate-500">{order.planName}</p>
        </div>

        <div>
          <label className="block text-sm font-bold text-slate-700 mb-2">New Status</label>
          <select
            value={newStatus}
            onChange={(e) => setNewStatus(e.target.value)}
            disabled={updateLoading}
            className="w-full px-4 py-3.5 bg-white border-2 border-slate-200 rounded-xl text-slate-900 font-bold focus:border-blue-600 outline-none transition-all"
          >
            <option value="pending">Pending</option>
            <option value="processing">Processing</option>
            <option value="completed">Completed</option>
            <option value="failed">Failed</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-bold text-slate-700 mb-2">Admin Notes (Optional)</label>
          <textarea
            value={adminNotes}
            onChange={(e) => setAdminNotes(e.target.value)}
            placeholder="Add internal notes about this status change..."
            disabled={updateLoading}
            rows="3"
            className="w-full px-4 py-3 bg-white border-2 border-slate-200 rounded-xl text-slate-900 font-medium focus:border-blue-600 outline-none transition-all"
          />
        </div>
      </div>
    </Modal>
  );
};
