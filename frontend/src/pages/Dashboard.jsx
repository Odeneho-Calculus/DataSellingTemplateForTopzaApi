import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { Check, Copy, TrendingUp, Clock, Zap, Share2 } from 'lucide-react';
import { CreditCardIcon, ChartBarIcon, UserGroupIcon } from '@heroicons/react/24/outline';
import { dataplans, wallet, purchases, publicAPI } from '../services/api';
import UserLayout from '../components/UserLayout';

export default function Dashboard() {
  const { user } = useAuth();
  const [copied, setCopied] = useState(false);
  const [dataBundles, setDataBundles] = useState([]);
  const [loadingBundles, setLoadingBundles] = useState(true);
  const [recentTransactions, setRecentTransactions] = useState([]);
  const [stats, setStats] = useState([]);
  const [loadingData, setLoadingData] = useState(true);
  const [referralSettings, setReferralSettings] = useState(null);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showDetails, setShowDetails] = useState(false);

  const fetchActiveBundles = useCallback(async () => {
    try {
      const response = await dataplans.list('', 'active');
      if (response.success && response.plans) {
        setDataBundles(response.plans.slice(0, 6));
      }
    } catch (err) {
      console.error('Failed to fetch bundles:', err);
    }
  }, []);

  const fetchTransactionsAndStats = useCallback(async () => {
    try {
      const [transactionsRes, purchasesRes] = await Promise.all([
        wallet.getTransactions(10, 0),
        purchases.list(10, 0),
      ]);

      const walletTransactions = transactionsRes.success ? transactionsRes.transactions || [] : [];
      const purchasesList = purchasesRes.success ? purchasesRes.purchases || [] : [];

      const getTransactionType = (tx) => {
        if (tx.type === 'wallet_topup') return 'Wallet Top-up';
        if (tx.type === 'referral_bonus') return 'Referral Bonus';
        if (tx.type === 'wallet_funding') {
          const desc = tx.description?.toLowerCase() || '';
          if (desc.includes('data purchase')) return 'Data Purchase';
          if (desc.includes('top-up') || desc.includes('topup')) return 'Wallet Top-up';
          return 'Wallet Transaction';
        }
        return 'Transaction';
      };

      const combined = [
        ...walletTransactions.map(tx => ({
          id: tx._id,
          type: getTransactionType(tx),
          description: tx.description || 'Transaction',
          amount: tx.amount,
          date: new Date(tx.createdAt),
          dateStr: formatDate(new Date(tx.createdAt)),
          status: tx.status.charAt(0).toUpperCase() + tx.status.slice(1),
          statusRaw: tx.status,
          rawAmount: tx.amount,
        })),
        ...purchasesList.map(purchase => ({
          id: purchase._id,
          type: 'Data Purchase',
          description: `${purchase.gb}GB ${purchase.network} to ${purchase.recipient}`,
          amount: -purchase.price,
          date: new Date(purchase.createdAt),
          dateStr: formatDate(new Date(purchase.createdAt)),
          status: purchase.status.charAt(0).toUpperCase() + purchase.status.slice(1),
          statusRaw: purchase.status,
          rawAmount: -purchase.price,
        })),
      ]
        .sort((a, b) => b.date - a.date)
        .slice(0, 6)
        .map(({ dateStr, ...rest }) => ({ ...rest, date: dateStr }));

      setRecentTransactions(combined);

      const newStats = [
        { label: 'Total Spent', value: `GHS ${(user?.totalSpent || 0).toFixed(2)}`, icon: 'card' },
        { label: 'Data Used', value: `${user?.dataUsed || 0}GB`, icon: 'chart' },
        { label: 'Referral Earnings', value: `GHS ${(user?.referralEarnings || 0).toFixed(2)}`, icon: 'users' },
      ];

      setStats(newStats);
    } catch (err) {
      console.error('Failed to fetch transactions and stats:', err);
      setRecentTransactions([]);
      setStats([
        { label: 'Total Spent', value: `GHS ${(user?.totalSpent || 0).toFixed(2)}`, icon: 'card' },
        { label: 'Data Used', value: `${user?.dataUsed || 0}GB`, icon: 'chart' },
        { label: 'Referral Earnings', value: `GHS ${(user?.referralEarnings || 0).toFixed(2)}`, icon: 'users' },
      ]);
    }
  }, [user]);

  const fetchReferralSettings = useCallback(async () => {
    try {
      const response = await publicAPI.getReferralSettings();
      if (response.success) {
        setReferralSettings(response.settings);
      }
    } catch (err) {
      console.error('Failed to fetch referral settings:', err);
    }
  }, []);

  const formatDate = (date) => {
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    const diffHours = Math.floor(diffTime / (1000 * 60 * 60));
    const diffMinutes = Math.floor(diffTime / (1000 * 60));

    if (diffMinutes < 60) return `${diffMinutes}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;

    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  useEffect(() => {
    const initializeDashboard = async () => {
      try {
        setLoadingData(true);
        await Promise.all([
          fetchActiveBundles(),
          fetchTransactionsAndStats(),
        ]);
      } catch (err) {
        console.error('Failed to fetch dashboard data:', err);
      } finally {
        setLoadingData(false);
        setLoadingBundles(false);
      }
    };

    initializeDashboard();
    fetchReferralSettings();
  }, [fetchActiveBundles, fetchTransactionsAndStats, fetchReferralSettings]);

  const copyReferralCode = () => {
    if (user?.referralCode) {
      navigator.clipboard.writeText(user.referralCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'completed':
        return 'bg-green-100 text-green-700';
      case 'failed':
        return 'bg-red-100 text-red-700';
      default:
        return 'bg-yellow-100 text-yellow-700';
    }
  };

  return (
    <UserLayout>
      <div className="min-h-screen bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">Dashboard</h1>
            <p className="text-sm text-slate-500 mt-1">Welcome back, {user?.name}</p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="panel-tight p-5">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-slate-100 rounded-lg">
                  <CreditCardIcon className="w-5 h-5 text-slate-900" />
                </div>
                <p className="text-xs font-medium text-slate-600 mb-0">Wallet Balance</p>
              </div>
              <p className="text-2xl font-bold text-slate-900">GHS {user?.balance?.toFixed(2) || '0.00'}</p>
            </div>
            <div className="panel-tight p-5">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-slate-100 rounded-lg">
                  <svg className="w-5 h-5 text-slate-900" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                </div>
                <p className="text-xs font-medium text-slate-600 mb-0">Email</p>
              </div>
              <p className="text-sm font-semibold text-slate-900 truncate" title={user?.email}>{user?.email}</p>
            </div>
            <div className="panel-tight p-5">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-slate-100 rounded-lg">
                  <svg className="w-5 h-5 text-slate-900" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                  </svg>
                </div>
                <p className="text-xs font-medium text-slate-600 mb-0">Phone Number</p>
              </div>
              <p className="text-sm font-semibold text-slate-900">{user?.phone || 'Not set'}</p>
            </div>
            <div className="panel-tight p-5">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-slate-100 rounded-lg">
                  <svg className="w-5 h-5 text-slate-900" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                  </svg>
                </div>
                <p className="text-xs font-medium text-slate-600 mb-0">Referral Code</p>
              </div>
              <button
                onClick={copyReferralCode}
                className="flex items-center gap-2 text-left w-full text-sm font-bold text-blue-600"
              >
                <span>{user?.referralCode}</span>
                {copied ? <Check className="text-green-600" /> : <Copy className="text-slate-400" />}
              </button>
              {copied && <p className="text-xs text-green-600 mt-1">Copied!</p>}
            </div>
          </div>

          {loadingData ? (
            <div className="panel-tight col-span-2 p-6 flex flex-col items-center justify-center text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-slate-400 mb-3"></div>
              <p className="text-sm text-slate-500">Loading statistics...</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4">
              {stats.map((stat, idx) => (
                <div key={idx} className="panel-tight p-5">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="p-3 bg-slate-100 rounded-xl">
                      {stat.icon === 'card' && <CreditCardIcon className="w-6 h-6 text-slate-900" />}
                      {stat.icon === 'chart' && <ChartBarIcon className="w-6 h-6 text-slate-900" />}
                      {stat.icon === 'users' && <UserGroupIcon className="w-6 h-6 text-slate-900" />}
                    </div>
                    <p className="text-xs font-medium text-slate-600 mb-0">{stat.label}</p>
                  </div>
                  <p className="text-xl font-bold text-slate-900">{stat.value}</p>
                </div>
              ))}
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-sm">
            <div className="panel-tight p-6 lg:col-span-2">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-lg font-semibold text-slate-900">Available Data Bundles</h2>
                  <p className="text-xs text-slate-500">Choose from our active data plans</p>
                </div>
                <Link
                  to="/buy-data"
                  className="text-xs font-semibold text-blue-600 hover:text-blue-700"
                >
                  View all bundles
                </Link>
              </div>
              {loadingBundles ? (
                <div className="flex flex-col items-center justify-center py-12">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-slate-400 mb-3"></div>
                  <p className="text-sm text-slate-500">Loading bundles...</p>
                </div>
              ) : dataBundles.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-sm text-slate-500">No active data plans available.</p>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-4">
                  {dataBundles.map(bundle => (
                    <Link
                      key={bundle._id}
                      to={`/buy-data?planId=${bundle._id}&planName=${encodeURIComponent(bundle.planName)}&dataSize=${encodeURIComponent(bundle.dataSize)}&price=${bundle.sellingPrice}&network=${bundle.network}`}
                      className="group relative block rounded-xl border border-slate-200 bg-white p-4 hover:border-blue-500 hover:shadow-lg transition"
                    >
                      <div className="absolute top-3 right-3">
                        <span className="inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold text-slate-700 border-slate-200 bg-slate-50">
                          {bundle.network}
                        </span>
                      </div>
                      <div className="mb-4">
                        <p className="text-lg font-bold text-slate-900 group-hover:text-blue-600 truncate">{bundle.dataSize}</p>
                        <p className="text-xs text-slate-500 mt-0.5 truncate">{bundle.validity}</p>
                      </div>
                      <div className="flex items-center justify-between">
                        <p className="text-lg font-bold text-blue-600">GHS {bundle.sellingPrice.toFixed(2)}</p>
                        <div className="text-slate-400 group-hover:text-blue-600 transition">
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                          </svg>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
            <div className="space-y-4">
              <div className="panel-tight p-6">
                <h3 className="text-sm font-semibold text-slate-900 mb-3">Quick Actions</h3>
                <div className="grid grid-cols-2 gap-3">
                  <Link to="/buy-data" className="flex items-center gap-3 p-3 rounded-lg border border-slate-200 bg-slate-50 text-sm font-medium text-slate-900 hover:border-blue-300">
                    <div className="p-2 bg-white rounded-lg shadow-sm">
                      <Zap size={16} className="text-slate-900" />
                    </div>
                    Buy Data
                  </Link>
                  <Link to="/topup" className="flex items-center gap-3 p-3 rounded-lg border border-slate-200 bg-slate-50 text-sm font-medium text-slate-900 hover:border-blue-300">
                    <div className="p-2 bg-white rounded-lg shadow-sm">
                      <TrendingUp size={16} className="text-slate-900" />
                    </div>
                    Top Up Wallet
                  </Link>
                  <Link to="/transactions" className="flex items-center gap-3 p-3 rounded-lg border border-slate-200 bg-slate-50 text-sm font-medium text-slate-900 hover:border-blue-300">
                    <div className="p-2 bg-white rounded-lg shadow-sm">
                      <Clock size={16} className="text-slate-900" />
                    </div>
                    View History
                  </Link>
                  <Link to="/orders" className="flex items-center gap-3 p-3 rounded-lg border border-slate-200 bg-slate-50 text-sm font-medium text-slate-900 hover:border-blue-300">
                    <div className="p-2 bg-white rounded-lg shadow-sm">
                      <CreditCardIcon className="w-4 h-4" />
                    </div>
                    My Orders
                  </Link>
                </div>
              </div>
              <div className="panel-tight p-6 border-slate-200">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-semibold text-slate-900">Referral Rewards</h3>
                  <span className="text-xs text-slate-500">{referralSettings ? `GHS ${referralSettings.amountPerReferral}` : 'Pending'}</span>
                </div>
                <p className="text-sm text-slate-600 mb-4">
                  {referralSettings
                    ? `Earn GHS ${referralSettings.amountPerReferral} for every friend you refer.`
                    : 'Earn rewards for every referral once the program is active.'}
                </p>
                <div className="space-y-2">
                  <button
                    onClick={() => {
                      const link = `${window.location.origin}/register?ref=${user?.referralCode}`;
                      navigator.clipboard.writeText(link);
                      setCopied(true);
                      setTimeout(() => setCopied(false), 2000);
                    }}
                    className="w-full px-4 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition-all flex items-center justify-center gap-2"
                  >
                    {copied ? <Check size={16} /> : <Share2 className="w-4 h-4" />}
                    {copied ? 'Link Copied!' : 'Share Referral Code'}
                  </button>
                  <Link 
                    to="/referrals"
                    className="block w-full text-center px-4 py-2 rounded-lg border border-slate-200 text-slate-600 text-sm font-semibold hover:bg-slate-50"
                  >
                    View Referral Stats
                  </Link>
                </div>
              </div>
            </div>
          </div>

          <section className="panel p-6">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-4">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">Recent Transactions</h2>
                <p className="text-sm text-slate-500">Your latest activity</p>
              </div>
              <div className="flex items-center gap-2"></div>
            </div>

            <style>{`
              .scrollbar-hide::-webkit-scrollbar {
                display: none;
              }
              .scrollbar-hide {
                -ms-overflow-style: none;
                scrollbar-width: none;
              }
            `}</style>

            {loadingData ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-slate-400 mx-auto mb-2"></div>
                <p className="text-sm text-slate-500">Loading transactions...</p>
              </div>
            ) : recentTransactions.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-sm text-slate-500">No transactions yet</p>
              </div>
            ) : (
              <div className="space-y-3 sm:space-y-4">
                <div className="hidden md:block overflow-x-auto scrollbar-hide">
                  <table className="w-full text-sm min-w-[800px]">
                    <thead>
                      <tr className="border-b border-slate-200">
                        <th className="text-left py-3 px-3 font-medium text-slate-600">Type</th>
                        <th className="text-left py-3 px-3 font-medium text-slate-600">Amount</th>
                        <th className="text-left py-3 px-3 font-medium text-slate-600">Date</th>
                        <th className="text-left py-3 px-3 font-medium text-slate-600">Status</th>
                        <th className="text-left py-3 px-3 font-medium text-slate-600">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentTransactions.map(tx => (
                        <tr key={tx.id} className="border-b border-slate-100 hover:bg-slate-50">
                          <td className="py-4 px-3">
                            <p className="text-sm font-medium text-slate-900">{tx.type}</p>
                          </td>
                          <td className="py-4 px-3">
                            <p className={`text-sm font-bold ${tx.rawAmount < 0 ? 'text-red-600' : 'text-green-600'}`}>
                              {tx.rawAmount < 0 ? '-' : '+'}GHS {Math.abs(tx.rawAmount).toFixed(2)}
                            </p>
                          </td>
                          <td className="py-4 px-3">
                            <p className="text-sm text-slate-600">{tx.date}</p>
                          </td>
                          <td className="py-4 px-3">
                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(tx.statusRaw)}`}>
                              {tx.status}
                            </span>
                          </td>
                          <td className="py-4 px-3">
                            <button
                              onClick={() => {
                                setSelectedOrder(tx);
                                setShowDetails(true);
                              }}
                              className="p-1.5 hover:bg-slate-100 rounded-lg transition"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12H9m3-3v6" />
                              </svg>
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="md:hidden space-y-3">
                  {recentTransactions.map(tx => (
                    <div key={tx.id} className="p-4 rounded-xl border border-slate-200 bg-white">
                      <div className="flex justify-between items-start gap-2 mb-2">
                        <div>
                          <p className="text-xs text-slate-600">{tx.type}</p>
                          <p className="text-sm font-semibold text-slate-900">{tx.description}</p>
                        </div>
                        <p className={`text-sm font-bold ${tx.rawAmount < 0 ? 'text-red-600' : 'text-green-600'}`}>
                          {tx.rawAmount < 0 ? '-' : '+'}GHS {Math.abs(tx.rawAmount).toFixed(2)}
                        </p>
                      </div>
                      <div className="flex justify-between text-xs text-slate-500">
                        <span>{tx.date}</span>
                        <span className={`px-2 py-0.5 rounded-full ${getStatusColor(tx.statusRaw)}`}>
                          {tx.status}
                        </span>
                      </div>
                      <div className="flex justify-end mt-3">
                        <button
                          onClick={() => {
                            setSelectedOrder(tx);
                            setShowDetails(true);
                          }}
                          className="text-blue-600 text-xs font-semibold"
                        >
                          View details
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>

          {showDetails && selectedOrder && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-3 sm:p-4">
              <div className="bg-white rounded-2xl shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto border border-slate-200">
                <div className="flex items-center justify-between p-4 border-b border-slate-200 sticky top-0 bg-white">
                  <h2 className="text-lg font-bold text-slate-900">Transaction Details</h2>
                  <button
                    onClick={() => setShowDetails(false)}
                    className="p-1 hover:bg-slate-100 rounded-lg"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
                <div className="p-6 space-y-4">
                  <div className="flex justify-between text-sm text-slate-600">
                    <span>Type</span>
                    <span className="text-slate-900 font-semibold">{selectedOrder.type}</span>
                  </div>
                  <div className="flex justify-between text-sm text-slate-600">
                    <span>Description</span>
                    <span className="text-slate-900 font-semibold break-words max-w-[65%]">{selectedOrder.description}</span>
                  </div>
                  <div className="flex justify-between text-sm text-slate-600">
                    <span>Amount</span>
                    <span className={`font-semibold ${selectedOrder.rawAmount < 0 ? 'text-red-600' : 'text-green-600'}`}>
                      {selectedOrder.rawAmount < 0 ? '-' : '+'}GHS {Math.abs(selectedOrder.rawAmount).toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm text-slate-600">
                    <span>Status</span>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(selectedOrder.statusRaw)}`}>
                      {selectedOrder.status}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm text-slate-600">
                    <span>Date</span>
                    <span className="text-slate-900 font-semibold">{selectedOrder.date}</span>
                  </div>
                  <div className="flex justify-between text-sm text-slate-600">
                    <span>Balance After</span>
                    <span className="text-slate-900 font-semibold">GHS {selectedOrder.balanceAfter?.toFixed(2)}</span>
                  </div>
                </div>
                <div className="p-4 border-t border-slate-200 bg-white sticky bottom-0">
                  <button
                    onClick={() => setShowDetails(false)}
                    className="w-full px-4 py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </UserLayout>
  );
}
