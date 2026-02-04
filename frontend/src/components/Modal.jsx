import React, { useEffect } from 'react';
import { X } from 'lucide-react';

/**
 * A reusable Modal component with a solid, clear, and bold design.
 */
export default function Modal({ 
  isOpen, 
  onClose, 
  title, 
  children, 
  footer, 
  maxWidth = 'max-w-md',
  icon: Icon
}) {
  // Prevent scrolling when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  // Handle click outside to close
  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div 
      className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-[100] p-4 animate-in fade-in duration-200"
      onClick={handleBackdropClick}
    >
      <div 
        className={`bg-white rounded-3xl shadow-2xl ${maxWidth} w-full border border-slate-200 overflow-hidden flex flex-col animate-in zoom-in-95 duration-200`}
      >
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b border-slate-100 bg-slate-50/50">
          <div className="flex items-center gap-3">
            {Icon && (
              <div className="p-2 bg-blue-100 rounded-xl text-blue-600">
                {React.isValidElement(Icon) ? Icon : <Icon size={20} strokeWidth={2.5} />}
              </div>
            )}
            <h2 className="text-xl font-bold text-slate-900 tracking-tight">
              {title}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-200/60 rounded-full transition-all text-slate-500 hover:text-slate-900"
            aria-label="Close modal"
          >
            <X size={20} strokeWidth={2.5} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(100vh-200px)]">
          {children}
        </div>

        {/* Footer */}
        {footer && (
          <div className="p-6 border-t border-slate-100 bg-slate-50/50 flex gap-3">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
