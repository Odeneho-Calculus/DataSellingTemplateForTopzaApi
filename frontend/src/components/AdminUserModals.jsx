import React from 'react';
import { Info, Edit2, Ban, Clock, Trash2 } from 'lucide-react';
import Modal from './Modal';

export const UserViewModal = ({ isOpen, onClose, user, getStatusColor, getStatusText }) => {
  if (!user) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="User Information"
      icon={Info}
      footer={
        <button
          onClick={onClose}
          className="w-full px-4 py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition"
        >
          Close
        </button>
      }
    >
      <div className="space-y-4">
        <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
          <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">User Details</p>
          <div className="space-y-3 mt-2">
            <div className="flex justify-between border-b border-slate-200 pb-2">
              <span className="text-sm font-bold text-slate-600">Name:</span>
              <span className="text-sm font-extrabold text-slate-900">{user.name}</span>
            </div>
            <div className="flex justify-between border-b border-slate-200 pb-2">
              <span className="text-sm font-bold text-slate-600">Email:</span>
              <span className="text-sm font-extrabold text-slate-900">{user.email}</span>
            </div>
            <div className="flex justify-between border-b border-slate-200 pb-2">
              <span className="text-sm font-bold text-slate-600">Balance:</span>
              <span className="text-sm font-extrabold text-blue-600">GHS {user.balance?.toFixed(2) || '0.00'}</span>
            </div>
            <div className="flex justify-between border-b border-slate-200 pb-2">
              <span className="text-sm font-bold text-slate-600">Role:</span>
              <span className="text-sm font-extrabold text-slate-900 uppercase">{user.role}</span>
            </div>
            <div className="flex justify-between border-b border-slate-200 pb-2">
              <span className="text-sm font-bold text-slate-600">Status:</span>
              <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${getStatusColor(user)}`}>
                {getStatusText(user)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm font-bold text-slate-600">Joined:</span>
              <span className="text-sm font-extrabold text-slate-900">{new Date(user.createdAt).toLocaleDateString()}</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
            <p className="text-[10px] font-bold text-slate-500 uppercase">Referral Code</p>
            <p className="font-extrabold text-slate-900">{user.referralCode || 'N/A'}</p>
          </div>
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
            <p className="text-[10px] font-bold text-slate-500 uppercase">Ref Earnings</p>
            <p className="font-extrabold text-emerald-600">GHS {user.referralEarnings?.toFixed(2) || '0.00'}</p>
          </div>
        </div>

        {user.status === 'banned' && user.banReason && (
          <div className="p-4 bg-red-50 border border-red-100 rounded-xl">
            <p className="text-[10px] font-bold text-red-600 uppercase mb-1">Ban Reason</p>
            <p className="text-sm font-bold text-red-900">{user.banReason}</p>
          </div>
        )}

        {user.status === 'suspended' && user.suspendedUntil && (
          <div className="p-4 bg-amber-50 border border-amber-100 rounded-xl">
            <p className="text-[10px] font-bold text-amber-600 uppercase mb-1">Suspended Until</p>
            <p className="text-sm font-bold text-amber-900">{new Date(user.suspendedUntil).toLocaleDateString()}</p>
          </div>
        )}
      </div>
    </Modal>
  );
};

export const UserRoleModal = ({ isOpen, onClose, user, newRole, setNewRole, onUpdate }) => {
  if (!user) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Change User Role"
      icon={Edit2}
      footer={
        <>
          <button
            onClick={onClose}
            className="flex-1 px-4 py-3 border border-slate-200 text-slate-900 font-bold rounded-xl hover:bg-slate-50 transition"
          >
            Cancel
          </button>
          <button
            onClick={onUpdate}
            className="flex-1 px-4 py-3 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 transition shadow-md"
          >
            Update Role
          </button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="bg-blue-50/50 p-4 rounded-2xl border border-blue-100">
          <p className="text-[10px] font-bold text-blue-600 uppercase mb-1">Target User</p>
          <p className="font-extrabold text-slate-900">{user.name}</p>
          <p className="text-xs font-medium text-slate-500">{user.email}</p>
        </div>

        <div>
          <label className="block text-sm font-bold text-slate-700 mb-2">New Role</label>
          <select
            value={newRole}
            onChange={(e) => setNewRole(e.target.value)}
            className="w-full px-4 py-3.5 bg-white border-2 border-slate-200 rounded-xl text-slate-900 font-bold focus:border-blue-600 outline-none transition-all"
          >
            <option value="user">User (Standard Access)</option>
            <option value="admin">Admin (Full Access)</option>
          </select>
        </div>
      </div>
    </Modal>
  );
};

export const UserBanModal = ({ isOpen, onClose, user, banReason, setBanReason, onBan }) => {
  if (!user) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Ban User"
      icon={Ban}
      maxWidth="max-w-sm"
      footer={
        <>
          <button
            onClick={onClose}
            className="flex-1 px-4 py-3 border border-slate-200 text-slate-900 font-bold rounded-xl hover:bg-slate-50 transition"
          >
            Cancel
          </button>
          <button
            onClick={onBan}
            className="flex-1 px-4 py-3 bg-red-600 text-white font-bold rounded-xl hover:bg-red-700 transition shadow-md"
          >
            Ban User
          </button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="bg-red-50 p-4 rounded-2xl border border-red-100">
          <p className="text-[10px] font-bold text-red-600 uppercase mb-1">Account to Ban</p>
          <p className="font-extrabold text-red-900">{user.name}</p>
        </div>

        <div>
          <label className="block text-sm font-bold text-slate-700 mb-2">Reason for Ban (Optional)</label>
          <textarea
            value={banReason}
            onChange={(e) => setBanReason(e.target.value)}
            placeholder="e.g. Fraudulent activities, Policy violations..."
            className="w-full px-4 py-3 bg-white border-2 border-slate-200 rounded-xl text-slate-900 font-medium focus:border-red-500 outline-none transition-all"
            rows="3"
          />
        </div>
      </div>
    </Modal>
  );
};

export const UserSuspendModal = ({ isOpen, onClose, user, suspendDays, setSuspendDays, onSuspend }) => {
  if (!user) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Suspend User"
      icon={Clock}
      maxWidth="max-w-sm"
      footer={
        <>
          <button
            onClick={onClose}
            className="flex-1 px-4 py-3 border border-slate-200 text-slate-900 font-bold rounded-xl hover:bg-slate-50 transition"
          >
            Cancel
          </button>
          <button
            onClick={onSuspend}
            className="flex-1 px-4 py-3 bg-amber-600 text-white font-bold rounded-xl hover:bg-amber-700 transition shadow-md"
          >
            Suspend
          </button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="bg-amber-50 p-4 rounded-2xl border border-amber-100">
          <p className="text-[10px] font-bold text-amber-600 uppercase mb-1">Target User</p>
          <p className="font-extrabold text-amber-900">{user.name}</p>
        </div>

        <div>
          <label className="block text-sm font-bold text-slate-700 mb-2">Duration (Days)</label>
          <input
            type="number"
            min="1"
            max="365"
            value={suspendDays}
            onChange={(e) => setSuspendDays(Math.max(1, parseInt(e.target.value) || 1))}
            className="w-full px-4 py-3.5 bg-white border-2 border-slate-200 rounded-xl text-slate-900 font-black focus:border-amber-600 outline-none transition-all"
          />
        </div>
      </div>
    </Modal>
  );
};
