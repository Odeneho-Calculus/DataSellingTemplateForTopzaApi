import React, { useState } from 'react';
import { DollarSign, TrendingUp, Save, X, AlertTriangle } from 'lucide-react';
import Modal from './Modal';

export default function EditPricesModal({ plan, isOpen, onClose, onSave, loading = false }) {
  const [costPrice] = useState(Number(plan?.costPrice) || 0);
  const [sellingPrice, setSellingPrice] = useState(Number(plan?.sellingPrice) || 0);

  const calculateMargin = () => {
    const cost = isNaN(costPrice) ? 0 : Number(costPrice);
    const selling = isNaN(sellingPrice) ? 0 : Number(sellingPrice);
    if (cost <= 0) return 0;
    return (((selling - cost) / cost) * 100).toFixed(2);
  };

  const profit = (isNaN(sellingPrice) ? 0 : Number(sellingPrice)) - (isNaN(costPrice) ? 0 : Number(costPrice));
  const margin = calculateMargin();

  const handleSave = () => {
    const cost = isNaN(costPrice) ? 0 : Number(costPrice);
    const selling = isNaN(sellingPrice) ? 0 : Number(sellingPrice);
    onSave(cost, selling);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Update Pricing"
      icon={<DollarSign className="text-emerald-600" size={24} />}
      description="Manually adjust the selling price for this data plan."
    >
      <div className="space-y-6">
        <div className="bg-slate-50 p-5 rounded-3xl border-2 border-slate-100">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2">Selected Plan</p>
          <p className="text-xl font-black text-slate-900 leading-tight">{plan?.planName}</p>
          <div className="flex items-center gap-2 mt-2">
            <span className="px-2 py-0.5 bg-white border-2 border-slate-200 rounded-lg text-[10px] font-black text-slate-600 uppercase">
              {plan?.network}
            </span>
            <span className="text-xs font-bold text-slate-400">•</span>
            <span className="text-xs font-bold text-slate-500">{plan?.dataSize} • {plan?.validity}</span>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-xs font-black text-slate-700 uppercase tracking-widest mb-2">
              Cost Price (Synced)
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 font-black">GHS</span>
              <input
                type="number"
                value={isNaN(costPrice) ? 0 : costPrice}
                disabled
                className="w-full pl-14 pr-4 py-4 rounded-2xl border-2 border-slate-100 bg-slate-50 text-slate-400 font-black cursor-not-allowed transition-all"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-black text-slate-700 uppercase tracking-widest mb-2">
              Selling Price (Admin)
            </label>
            <div className="relative group">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-900 font-black">GHS</span>
              <input
                type="number"
                value={isNaN(sellingPrice) ? 0 : sellingPrice}
                onChange={(e) => setSellingPrice(e.target.value === '' ? 0 : parseFloat(e.target.value))}
                step="0.01"
                disabled={loading}
                className="w-full pl-14 pr-4 py-4 rounded-2xl border-2 border-slate-200 bg-white text-slate-900 font-black text-xl focus:border-emerald-600 focus:ring-0 transition-all placeholder:text-slate-200"
                placeholder="0.00"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="p-4 bg-emerald-50 rounded-2xl border-2 border-emerald-100 text-center">
            <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest mb-1">Margin</p>
            <p className="text-2xl font-black text-emerald-700">{margin}%</p>
          </div>
          <div className={`p-4 rounded-2xl border-2 text-center ${profit >= 0 ? 'bg-indigo-50 border-indigo-100' : 'bg-rose-50 border-rose-100'}`}>
            <p className={`text-[10px] font-black uppercase tracking-widest mb-1 ${profit >= 0 ? 'text-indigo-600' : 'text-rose-600'}`}>
              Profit
            </p>
            <p className={`text-2xl font-black ${profit >= 0 ? 'text-indigo-700' : 'text-rose-700'}`}>
              GHS {profit.toFixed(2)}
            </p>
          </div>
        </div>

        {margin < 0 && (
          <div className="p-4 bg-rose-50 border-2 border-rose-100 rounded-2xl flex items-start gap-3">
            <AlertTriangle className="text-rose-600 mt-1 flex-shrink-0" size={20} />
            <p className="text-xs text-rose-900 font-black uppercase tracking-tight leading-tight">
              Alert: Selling below cost price! Loss of GHS {Math.abs(profit).toFixed(2)} per sale.
            </p>
          </div>
        )}

        <div className="flex gap-3 pt-2">
          <button
            onClick={onClose}
            disabled={loading}
            className="flex-1 px-6 py-4 rounded-2xl border-2 border-slate-200 text-slate-600 font-black uppercase tracking-widest text-xs hover:bg-slate-50 transition-all disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={loading}
            className="flex-[2] px-6 py-4 bg-emerald-600 text-white rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-100 disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
            ) : (
              <>
                <Save size={18} />
                Save Changes
              </>
            )}
          </button>
        </div>
      </div>
    </Modal>
  );
}
