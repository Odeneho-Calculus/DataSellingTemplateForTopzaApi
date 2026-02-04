import React from 'react';
import { AlertCircle, HelpCircle, AlertTriangle } from 'lucide-react';
import Modal from './Modal';

export default function ConfirmDialog({ 
  isOpen, 
  title = 'Confirm Action', 
  message = 'Are you sure you want to proceed?', 
  confirmText = 'Yes, Proceed',
  cancelText = 'Cancel',
  onConfirm, 
  onCancel,
  isDangerous = false 
}) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onCancel}
      title={title}
      icon={isDangerous ? (
        <AlertTriangle className="text-rose-600" size={24} />
      ) : (
        <HelpCircle className="text-amber-600" size={24} />
      )}
      description="Please confirm your action before proceeding."
    >
      <div className="space-y-6">
        <div className={`p-6 rounded-3xl border-2 flex flex-col items-center text-center ${
          isDangerous ? 'bg-rose-50 border-rose-100' : 'bg-amber-50 border-amber-100'
        }`}>
          {isDangerous ? (
            <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mb-4 shadow-sm border-2 border-rose-200">
              <AlertCircle size={32} className="text-rose-600" />
            </div>
          ) : (
            <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mb-4 shadow-sm border-2 border-amber-200">
              <HelpCircle size={32} className="text-amber-600" />
            </div>
          )}
          <p className={`text-lg font-black leading-tight uppercase tracking-tight ${
            isDangerous ? 'text-rose-900' : 'text-amber-900'
          }`}>
            {message}
          </p>
        </div>

        <div className="flex gap-3">
          <button
            onClick={onCancel}
            className="flex-1 px-6 py-4 rounded-2xl border-2 border-slate-200 text-slate-600 font-black uppercase tracking-widest text-xs hover:bg-slate-50 transition-all"
          >
            {cancelText}
          </button>
          <button
            onClick={onConfirm}
            className={`flex-[1.5] px-6 py-4 rounded-2xl text-white font-black uppercase tracking-widest text-xs transition-all shadow-lg ${
              isDangerous
                ? 'bg-rose-600 hover:bg-rose-700 shadow-rose-200'
                : 'bg-slate-900 hover:bg-slate-800 shadow-slate-200'
            }`}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </Modal>
  );
}
