import React from 'react';
import Modal from './Modal';
import { Settings, Save, X } from 'lucide-react';

export const ReferralSettingsModal = ({ 
  isOpen, 
  onClose, 
  settingsForm, 
  setSettingsForm, 
  onSave, 
  loading 
}) => {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Referral Program Settings"
      icon={<Settings className="text-indigo-600" size={24} />}
      description="Configure referral rewards and program visibility."
    >
      <div className="space-y-6">
        <div>
          <label className="block text-sm font-black text-slate-700 uppercase tracking-wider mb-2">
            Reward Amount (GHS)
          </label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 font-bold text-slate-400">GHS</span>
            <input 
              type="number"
              className="w-full pl-14 pr-4 py-3 bg-slate-50 border-2 border-slate-200 rounded-xl focus:border-indigo-500 focus:ring-0 transition-all font-bold text-lg"
              value={isNaN(settingsForm.amountPerReferral) ? '' : settingsForm.amountPerReferral}
              onChange={(e) => {
                const val = e.target.value;
                setSettingsForm({
                  ...settingsForm, 
                  amountPerReferral: val === '' ? 0 : parseFloat(val)
                });
              }}
              placeholder="0.00"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-black text-slate-700 uppercase tracking-wider mb-2">
            Program Description
          </label>
          <textarea 
            className="w-full px-4 py-3 bg-slate-50 border-2 border-slate-200 rounded-xl focus:border-indigo-500 focus:ring-0 transition-all font-medium min-h-[100px]"
            rows="3"
            value={settingsForm.description}
            onChange={(e) => setSettingsForm({...settingsForm, description: e.target.value})}
            placeholder="Describe the referral program to users..."
          ></textarea>
        </div>

        <div className="p-4 bg-indigo-50 rounded-2xl border-2 border-indigo-100">
          <label className="flex items-center gap-3 cursor-pointer group">
            <div className="relative flex items-center">
              <input 
                type="checkbox"
                id="isEnabled"
                className="peer h-6 w-6 cursor-pointer appearance-none rounded-md border-2 border-indigo-300 transition-all checked:bg-indigo-600 checked:border-indigo-600"
                checked={settingsForm.isEnabled}
                onChange={(e) => setSettingsForm({...settingsForm, isEnabled: e.target.checked})}
              />
              <CheckIcon className="absolute h-4 w-4 text-white opacity-0 peer-checked:opacity-100 top-1 left-1 pointer-events-none" />
            </div>
            <span className="text-sm font-extrabold text-indigo-900 uppercase tracking-tight">
              Enable Referral Program
            </span>
          </label>
          <p className="mt-2 text-xs text-indigo-600 font-bold ml-9">
            When disabled, users won't see referral options or earn rewards.
          </p>
        </div>

        <div className="flex gap-3 pt-2">
          <button 
            onClick={onClose}
            className="flex-1 px-6 py-4 border-2 border-slate-200 rounded-2xl font-black text-slate-600 hover:bg-slate-50 transition-all uppercase tracking-widest text-sm"
          >
            Cancel
          </button>
          <button 
            onClick={onSave}
            disabled={loading}
            className="flex-[2] px-6 py-4 bg-indigo-600 text-white rounded-2xl font-black hover:bg-indigo-700 disabled:opacity-50 transition-all shadow-lg shadow-indigo-200 flex items-center justify-center gap-2 uppercase tracking-widest text-sm"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                <Save size={18} />
                Save Settings
              </>
            )}
          </button>
        </div>
      </div>
    </Modal>
  );
};

const CheckIcon = ({ className }) => (
  <svg 
    className={className} 
    fill="none" 
    viewBox="0 0 24 24" 
    stroke="currentColor" 
    strokeWidth={4}
  >
    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
  </svg>
);
