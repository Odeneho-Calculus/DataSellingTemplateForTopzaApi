import React from 'react';
import { Info, Database, TrendingUp, CheckCircle, XCircle } from 'lucide-react';
import Modal from './Modal';

export default function ViewPlanModal({ plan, isOpen, onClose }) {
  const calculateMargin = (costPrice, sellingPrice) => {
    if (costPrice <= 0) return 0;
    return (((sellingPrice - costPrice) / costPrice) * 100).toFixed(2);
  };

  const margin = plan ? calculateMargin(plan.costPrice, plan.sellingPrice) : 0;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Plan Details"
      icon={<Database className="text-blue-600" size={24} />}
      description="View full configuration and pricing for this data plan."
    >
      <div className="space-y-6">
        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-6 rounded-3xl border-2 border-blue-100">
          <p className="text-[10px] font-black text-blue-600 uppercase tracking-[0.2em] mb-2">Plan Name</p>
          <p className="text-2xl font-black text-slate-900 leading-tight">{plan?.planName}</p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <DetailItem 
            label="Network" 
            value={plan?.network} 
            subValue="Provider"
          />
          <DetailItem 
            label="Data Size" 
            value={plan?.dataSize} 
            subValue="Capacity"
          />
          <DetailItem 
            label="Validity" 
            value={plan?.validity} 
            subValue="Duration"
          />
          <DetailItem 
            label="Stock Status" 
            value={plan?.inStock ? 'In Stock' : 'Out of Stock'} 
            subValue="Availability"
            variant={plan?.inStock ? 'success' : 'danger'}
          />
        </div>

        <div className="p-6 bg-slate-50 rounded-3xl border-2 border-slate-100 space-y-4">
          <div className="flex justify-between items-end border-b-2 border-slate-100 pb-4">
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Cost Price</p>
              <p className="text-lg font-extrabold text-slate-600">GHS {plan?.costPrice.toFixed(2)}</p>
            </div>
            <div className="text-right">
              <p className="text-[10px] font-black text-blue-400 uppercase tracking-widest mb-1">Selling Price</p>
              <p className="text-3xl font-black text-blue-600">GHS {plan?.sellingPrice.toFixed(2)}</p>
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4 pt-2">
            <div className="p-4 bg-emerald-50 rounded-2xl border-2 border-emerald-100">
              <div className="flex items-center gap-2 mb-1">
                <TrendingUp size={14} className="text-emerald-600" />
                <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">Margin</p>
              </div>
              <p className="text-2xl font-black text-emerald-700">{margin}%</p>
            </div>
            <div className="p-4 bg-indigo-50 rounded-2xl border-2 border-indigo-100">
              <div className="flex items-center gap-2 mb-1">
                <Database size={14} className="text-indigo-600" />
                <p className="text-[10px] font-black text-indigo-600 uppercase tracking-widest">Profit</p>
              </div>
              <p className="text-2xl font-black text-indigo-700">GHS {(plan?.sellingPrice - plan?.costPrice).toFixed(2)}</p>
            </div>
          </div>
        </div>

        <div className="flex gap-3">
          <div className={`flex-1 px-4 py-3 rounded-2xl text-[10px] font-black text-center uppercase tracking-widest border-2 flex items-center justify-center gap-2 ${
            plan?.status === 'active'
              ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
              : 'bg-rose-50 text-rose-700 border-rose-100'
          }`}>
            {plan?.status === 'active' ? <CheckCircle size={14} /> : <XCircle size={14} />}
            {plan?.status === 'active' ? 'Active' : 'Inactive'}
          </div>
          {plan?.isEdited && (
            <div className="flex-1 px-4 py-3 rounded-2xl text-[10px] font-black text-center uppercase tracking-widest bg-amber-50 text-amber-700 border-2 border-amber-100 flex items-center justify-center gap-2">
              <Info size={14} />
              Customized
            </div>
          )}
        </div>

        <button 
          onClick={onClose}
          className="w-full py-4 bg-slate-900 text-white rounded-2xl font-black uppercase tracking-widest text-sm hover:bg-slate-800 transition-all shadow-lg shadow-slate-200"
        >
          Close Details
        </button>
      </div>
    </Modal>
  );
}

const DetailItem = ({ label, value, subValue, variant = 'default' }) => {
  const colors = {
    default: 'text-slate-900',
    success: 'text-emerald-600',
    danger: 'text-rose-600',
  };

  return (
    <div className="p-4 bg-white border-2 border-slate-100 rounded-2xl">
      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{label}</p>
      <p className={`text-sm font-black ${colors[variant]}`}>{value}</p>
      <p className="text-[10px] font-bold text-slate-300 uppercase tracking-tighter mt-0.5">{subValue}</p>
    </div>
  );
};
