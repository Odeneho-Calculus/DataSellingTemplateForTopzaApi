import { useState, useEffect, useCallback } from 'react';
import { 
  Search, 
  Settings, 
  AlertCircle, 
  CheckCircle, 
  Users, 
  TrendingUp, 
  DollarSign, 
  Award, 
  Database, 
  Clock, 
  CheckCircle2, 
  XCircle,
  MoreVertical
} from 'lucide-react';
import AdminSidebar from '../components/AdminSidebar';
import { useSidebar } from '../hooks/useSidebar';
import { admin as adminAPI } from '../services/api';

export default function AdminReferrals() {
  const { sidebarOpen, closeSidebar } = useSidebar();
  const [referrals, setReferrals] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState('events');

  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [settingsForm, setSettingsForm] = useState({
    amountPerReferral: 1,
    description: 'Earn GHS per successful referral',
    isEnabled: true
  });
  const [updateLoading, setUpdateLoading] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const [referralsRes, settingsRes] = await Promise.all([
        adminAPI.getAllReferrals(),
        adminAPI.getReferralSettings(),
      ]);

      if (referralsRes.success) {
        setReferrals(referralsRes.data);
      }

      if (settingsRes.success) {
        setSettingsForm(settingsRes.data);
      }

      // Basic stats calculation from the list
      const totalEarnings = referralsRes.data
        .filter(r => r.status === 'paid')
        .reduce((acc, curr) => acc + curr.amount, 0);
      
      setStats({
        totalReferrals: referralsRes.data.length,
        pendingReferrals: referralsRes.data.filter(r => r.status === 'pending').length,
        paidEarnings: totalEarnings,
        activeReferrers: new Set(referralsRes.data.map(r => r.referrer?._id)).size
      });

    } catch (err) {
      setError(err?.message || 'Failed to fetch referral data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleUpdateStatus = async (id, status) => {
    try {
      setUpdateLoading(true);
      const res = await adminAPI.updateReferralStatus(id, status);
      if (res.success) {
        setSuccess(`Referral marked as ${status}`);
        fetchData();
        setTimeout(() => setSuccess(''), 3000);
      }
    } catch (err) {
      setError(err.message);
      setTimeout(() => setError(''), 3000);
    } finally {
      setUpdateLoading(false);
    }
  };

  const handleUpdateSettings = async () => {
    try {
      setUpdateLoading(true);
      await adminAPI.updateReferralSettings(settingsForm);
      setShowSettingsModal(false);
      setSuccess('Settings updated successfully');
      fetchData();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdateLoading(false);
    }
  };

  const filteredReferrals = referrals.filter(ref => 
    ref.referrer?.name.toLowerCase().includes(search.toLowerCase()) ||
    ref.referredUser?.name.toLowerCase().includes(search.toLowerCase()) ||
    ref.referrer?.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex h-screen bg-slate-50">
      <AdminSidebar isOpen={sidebarOpen} onClose={closeSidebar} />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-white border-b border-slate-200 p-4 flex justify-between items-center">
          <h1 className="text-xl font-bold text-slate-800">Referral Management</h1>
          <button 
            onClick={() => setShowSettingsModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 rounded-lg text-slate-700 font-medium transition-colors"
          >
            <Settings size={18} />
            Settings
          </button>
        </header>

        <main className="flex-1 overflow-auto p-6">
          <div className="max-w-7xl mx-auto space-y-6">
            {/* Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                <p className="text-sm font-medium text-slate-500 mb-1">Total Referrals</p>
                <p className="text-2xl font-bold text-slate-900">{stats?.totalReferrals || 0}</p>
              </div>
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                <p className="text-sm font-medium text-slate-500 mb-1">Pending</p>
                <p className="text-2xl font-bold text-yellow-600">{stats?.pendingReferrals || 0}</p>
              </div>
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                <p className="text-sm font-medium text-slate-500 mb-1">Total Paid</p>
                <p className="text-2xl font-bold text-green-600">GHS {stats?.paidEarnings?.toFixed(2) || '0.00'}</p>
              </div>
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                <p className="text-sm font-medium text-slate-500 mb-1">Active Referrers</p>
                <p className="text-2xl font-bold text-blue-600">{stats?.activeReferrers || 0}</p>
              </div>
            </div>

            {/* Notifications */}
            {success && (
              <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-xl flex items-center gap-2">
                <CheckCircle size={18} />
                {success}
              </div>
            )}
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl flex items-center gap-2">
                <AlertCircle size={18} />
                {error}
              </div>
            )}

            {/* List */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row justify-between gap-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                  <input 
                    type="text" 
                    placeholder="Search referrers or referred users..."
                    className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-slate-50 text-slate-600 text-xs uppercase tracking-wider">
                    <tr>
                      <th className="px-6 py-4 font-bold">Referrer</th>
                      <th className="px-6 py-4 font-bold">Referred User</th>
                      <th className="px-6 py-4 font-bold">Amount</th>
                      <th className="px-6 py-4 font-bold">Status</th>
                      <th className="px-6 py-4 font-bold">Date</th>
                      <th className="px-6 py-4 font-bold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {loading ? (
                      <tr>
                        <td colSpan="6" className="px-6 py-12 text-center">
                          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                        </td>
                      </tr>
                    ) : filteredReferrals.length === 0 ? (
                      <tr>
                        <td colSpan="6" className="px-6 py-12 text-center text-slate-500">
                          No referrals found
                        </td>
                      </tr>
                    ) : (
                      filteredReferrals.map((ref) => (
                        <tr key={ref._id} className="hover:bg-slate-50 transition-colors">
                          <td className="px-6 py-4">
                            <div className="font-semibold text-slate-900">{ref.referrer?.name}</div>
                            <div className="text-xs text-slate-500">{ref.referrer?.email}</div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="font-semibold text-slate-900">{ref.referredUser?.name}</div>
                            <div className="text-xs text-slate-500">{ref.referredUser?.email}</div>
                          </td>
                          <td className="px-6 py-4 font-bold text-slate-900">
                            GHS {ref.amount.toFixed(2)}
                          </td>
                          <td className="px-6 py-4">
                            <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${
                              ref.status === 'paid' ? 'bg-green-100 text-green-700' :
                              ref.status === 'approved' ? 'bg-blue-100 text-blue-700' :
                              ref.status === 'rejected' ? 'bg-red-100 text-red-700' :
                              'bg-yellow-100 text-yellow-700'
                            }`}>
                              {ref.status.toUpperCase()}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-sm text-slate-500">
                            {new Date(ref.createdAt).toLocaleDateString()}
                          </td>
                          <td className="px-6 py-4 text-right">
                            <div className="flex justify-end gap-2">
                              {ref.status === 'pending' && (
                                <>
                                  <button 
                                    onClick={() => handleUpdateStatus(ref._id, 'approved')}
                                    className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg"
                                    title="Approve"
                                  >
                                    <CheckCircle2 size={18} />
                                  </button>
                                  <button 
                                    onClick={() => handleUpdateStatus(ref._id, 'rejected')}
                                    className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg"
                                    title="Reject"
                                  >
                                    <XCircle size={18} />
                                  </button>
                                </>
                              )}
                              {(ref.status === 'approved' || ref.status === 'pending') && (
                                <button 
                                  onClick={() => handleUpdateStatus(ref._id, 'paid')}
                                  className="p-1.5 text-green-600 hover:bg-green-50 rounded-lg"
                                  title="Mark as Paid"
                                >
                                  <DollarSign size={18} />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* Settings Modal */}
      {showSettingsModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden">
            <div className="p-6 border-b border-slate-200">
              <h2 className="text-xl font-bold text-slate-900">Referral Settings</h2>
              <p className="text-sm text-slate-500">Configure your referral program</p>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Amount per Referral (GHS)</label>
                <input 
                  type="number"
                  className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={isNaN(settingsForm.amountPerReferral) ? '' : settingsForm.amountPerReferral}
                  onChange={(e) => {
                    const val = e.target.value;
                    setSettingsForm({
                      ...settingsForm, 
                      amountPerReferral: val === '' ? 0 : parseFloat(val)
                    });
                  }}
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Description</label>
                <textarea 
                  className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  rows="3"
                  value={settingsForm.description}
                  onChange={(e) => setSettingsForm({...settingsForm, description: e.target.value})}
                ></textarea>
              </div>
              <div className="flex items-center gap-2">
                <input 
                  type="checkbox"
                  id="isEnabled"
                  checked={settingsForm.isEnabled}
                  onChange={(e) => setSettingsForm({...settingsForm, isEnabled: e.target.checked})}
                />
                <label htmlFor="isEnabled" className="text-sm font-medium text-slate-700">Enable Referral Program</label>
              </div>
            </div>
            <div className="p-6 bg-slate-50 flex justify-end gap-3">
              <button 
                onClick={() => setShowSettingsModal(false)}
                className="px-4 py-2 text-slate-600 font-medium hover:text-slate-800"
              >
                Cancel
              </button>
              <button 
                onClick={handleUpdateSettings}
                disabled={updateLoading}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50"
              >
                {updateLoading ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
