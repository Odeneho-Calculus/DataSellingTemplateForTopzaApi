import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Copy, TrendingUp, Clock, Zap, Check } from 'lucide-react';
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

  useEffect(() => {
    fetchDashboardData();
    fetchReferralSettings();
  }, []);

  const fetchDashboardData = async () => {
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

  const fetchActiveBundles = async () => {
    try {
      const response = await dataplans.list('', 'active');
      if (response.success && response.plans) {
        setDataBundles(response.plans.slice(0, 6));
      }
    } catch (err) {
      console.error('Failed to fetch bundles:', err);
    }
  };

  const fetchTransactionsAndStats = async () => {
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
          amount: `${tx.amount > 0 ? '+' : ''}GHS ${Math.abs(tx.amount).toFixed(2)}`,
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
          amount: `-GHS ${purchase.price.toFixed(2)}`,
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
  };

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

  const fetchReferralSettings = async () => {
    try {
      const response = await publicAPI.getReferralSettings();
      if (response.success) {
        setReferralSettings(response.settings);
      }
    } catch (err) {
      console.error('Failed to fetch referral settings:', err);
    }
  };

  const copyReferralCode = () => {
    if (user?.referralCode) {
      navigator.clipboard.writeText(user.referralCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <UserLayout>
      <div className="min-h-screen bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {/* Header */}
          <div className="mb-6">
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">Dashboard</h1>
            <p className="text-sm text-slate-600 mt-1">Welcome back, {user?.name}</p>
          </div>

          {/* Account Overview Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            {/* Balance Card */}
            <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 bg-slate-50 rounded-lg">
                  <svg className="w-5 h-5 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <p className="text-xs font-medium text-slate-600 mb-0">Wallet Balance</p>
              </div>
              <p className="text-2xl font-bold text-slate-900">GHS {user?.balance?.toFixed(2) || '0.00'}</p>
            </div>

            {/* Email Card */}
            <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 bg-slate-50 rounded-lg">
                  <svg className="w-5 h-5 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                </div>
                <p className="text-xs font-medium text-slate-600 mb-0">Email</p>
              </div>
              <p className="text-sm font-semibold text-slate-900 truncate" title={user?.email}>{user?.email}</p>
            </div>

            {/* Phone Card */}
            <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 bg-slate-50 rounded-lg">
                  <svg className="w-5 h-5 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                  </svg>
                </div>
                <p className="text-xs font-medium text-slate-600 mb-0">Phone Number</p>
              </div>
              <p className="text-sm font-semibold text-slate-900">{user?.phone || 'Not set'}</p>
            </div>

            {/* Referral Card */}
            <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 bg-slate-50 rounded-lg">
                  <svg className="w-5 h-5 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                  </svg>
                </div>
                <p className="text-xs font-medium text-slate-600 mb-0">Referral Code</p>
              </div>
              <button
                onClick={copyReferralCode}
                className="flex items-center gap-2 group"
              >
                <span className="text-sm font-bold text-blue-600">{user?.referralCode}</span>
                {copied ? (
                  <Check size={16} className="text-green-600" />
                ) : (
                  <Copy size={16} className="text-slate-400 group-hover:text-blue-600 transition-colors" />
                )}
              </button>
              {copied && <p className="text-xs text-green-600 mt-1">Copied!</p>}
            </div>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-6">
              {loadingData ? (
              <div className="col-span-3 bg-white rounded-xl p-8 border border-slate-200 shadow-sm">
                <div className="flex flex-col items-center justify-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mb-3"></div>
                  <p className="text-sm text-slate-600">Loading statistics...</p>
                </div>
              </div>
            ) : (
              stats.map((stat, idx) => (
                <div key={idx} className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="p-3 bg-slate-50 rounded-xl">
                      {stat.icon === 'card' && <CreditCardIcon className="w-6 h-6 text-black" />}
                      {stat.icon === 'chart' && <ChartBarIcon className="w-6 h-6 text-black" />}
                      {stat.icon === 'users' && <UserGroupIcon className="w-6 h-6 text-black" />}
                    </div>
                    <p className="text-xs font-medium text-slate-600 mb-0">{stat.label}</p>
                  </div>
                  <p className="text-xl font-bold text-slate-900">{stat.value}</p>
                </div>
              ))
            )}
          </div>

          {/* Main Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Data Bundles Section */}
            <div className="lg:col-span-2">
              <div className="bg-white rounded-xl border border-slate-200 shadow-sm">
                <div className="p-6 border-b border-slate-200">
                  <h2 className="text-lg font-bold text-slate-900">Available Data Bundles</h2>
                  <p className="text-sm text-slate-600 mt-1">Choose from our active data plans</p>
                </div>
                <div className="p-6">
                  {loadingBundles ? (
                    <div className="flex flex-col items-center justify-center py-12">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mb-3"></div>
                      <p className="text-sm text-slate-600">Loading bundles...</p>
                    </div>
                  ) : dataBundles.length === 0 ? (
                    <div className="text-center py-12">
                      <p className="text-sm text-slate-600">No active data plans available</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-4">
                      {dataBundles.map(bundle => (
                        <Link
                          key={bundle._id}
                          to={`/buy-data?planId=${bundle._id}&planName=${encodeURIComponent(bundle.planName)}&dataSize=${encodeURIComponent(bundle.dataSize)}&price=${bundle.sellingPrice}&network=${bundle.network}`}
                          className="group relative p-4 rounded-lg border border-slate-200 hover:border-blue-500 hover:shadow-md transition-all duration-200 bg-white"
                        >
                          <div className="absolute top-3 right-3">
                            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-blue-600 text-white shadow-sm">{bundle.network}</span>
                          </div>

                          <div className="mb-4">
                            <p className="text-lg font-bold text-slate-900 group-hover:text-blue-600 transition-colors">{bundle.dataSize}</p>
                            {/* <p className="text-xs text-slate-500 mt-0.5">{bundle.validity}</p> */}
                          </div>

                          <div className="flex items-center justify-between">
                            <p className="text-lg font-bold text-blue-600">GHS {bundle.sellingPrice.toFixed(2)}</p>
                            <div className="text-slate-400 group-hover:text-blue-600 transition-colors">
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
              </div>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Quick Actions */}
              <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
                <h3 className="font-bold text-sm text-slate-900 mb-4">Quick Actions</h3>
                <div className="space-y-2">
                  <Link to="/buy-data" className="flex items-center gap-3 p-3 rounded-lg bg-slate-50 hover:bg-blue-50 hover:border-blue-200 border border-slate-200 transition-all group">
                    <div className="p-2 bg-blue-100 rounded-lg group-hover:bg-blue-600 transition-colors">
                      <Zap size={16} className="text-blue-600 group-hover:text-white transition-colors" />
                    </div>
                    <span className="text-sm font-medium text-slate-900">Buy Data</span>
                  </Link>
                  <Link to="/topup" className="flex items-center gap-3 p-3 rounded-lg bg-slate-50 hover:bg-blue-50 hover:border-blue-200 border border-slate-200 transition-all group">
                    <div className="p-2 bg-blue-100 rounded-lg group-hover:bg-blue-600 transition-colors">
                      <TrendingUp size={16} className="text-blue-600 group-hover:text-white transition-colors" />
                    </div>
                    <span className="text-sm font-medium text-slate-900">Top Up Wallet</span>
                  </Link>
                  <Link to="/transactions" className="flex items-center gap-3 p-3 rounded-lg bg-slate-50 hover:bg-blue-50 hover:border-blue-200 border border-slate-200 transition-all group">
                    <div className="p-2 bg-blue-100 rounded-lg group-hover:bg-blue-600 transition-colors">
                      <Clock size={16} className="text-blue-600 group-hover:text-white transition-colors" />
                    </div>
                    <span className="text-sm font-medium text-slate-900">View History</span>
                  </Link>
                </div>
              </div>

              {/* Referral Bonus Card */}
              <div className="bg-blue-600 rounded-xl shadow-lg p-6">
                <h3 className="font-bold text-sm text-white mb-3">Referral Rewards</h3>
                <p className="text-sm text-blue-100 mb-4">
                  {referralSettings
                    ? `Earn GHS ${referralSettings.amountPerReferral} for every friend you refer!`
                    : 'Earn rewards for every friend you refer!'}
                </p>
                <button
                  onClick={copyReferralCode}
                  className="w-full px-4 py-2.5 bg-white text-blue-600 rounded-lg font-semibold hover:bg-blue-50 transition-colors text-sm"
                >
                  Share Referral Code
                </button>
              </div>
            </div>
          </div>

          {/* Recent Transactions */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm mt-6">
            <div className="p-6 border-b border-slate-200">
              <h2 className="text-lg font-bold text-slate-900">Recent Transactions</h2>
              <p className="text-sm text-slate-600 mt-1">Your latest activity</p>
            </div>
            <div className="p-6">
              {loadingData ? (
                <div className="flex flex-col items-center justify-center py-12">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mb-3"></div>
                  <p className="text-sm text-slate-600">Loading transactions...</p>
                </div>
              ) : recentTransactions.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-sm text-slate-600">No transactions yet</p>
                </div>
              ) : (
                <>
                  {/* Desktop Table */}
                  <div className="hidden md:block overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-slate-200">
                          <th className="text-left py-3 px-4 text-xs font-semibold text-slate-600 uppercase tracking-wider">Type</th>
                          <th className="text-left py-3 px-4 text-xs font-semibold text-slate-600 uppercase tracking-wider">Amount</th>
                          <th className="text-left py-3 px-4 text-xs font-semibold text-slate-600 uppercase tracking-wider">Date</th>
                          <th className="text-left py-3 px-4 text-xs font-semibold text-slate-600 uppercase tracking-wider">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {recentTransactions.map(tx => (
                          <tr key={tx.id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                            <td className="py-4 px-4">
                              <p className="text-sm font-medium text-slate-900">{tx.type}</p>
                            </td>
                            <td className="py-4 px-4">
                              <p className={`text-sm font-bold ${tx.rawAmount < 0 ? 'text-red-600' : 'text-green-600'}`}>
                                {tx.amount}
                              </p>
                            </td>
                            <td className="py-4 px-4">
                              <p className="text-sm text-slate-600">{tx.date}</p>
                            </td>
                            <td className="py-4 px-4">
                              <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                                tx.statusRaw === 'completed' 
                                  ? 'bg-green-100 text-green-700'
                                  : tx.statusRaw === 'failed'
                                  ? 'bg-red-100 text-red-700'
                                  : 'bg-yellow-100 text-yellow-700'
                              }`}>
                                {tx.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Mobile Cards */}
                  <div className="md:hidden space-y-3">
                    {recentTransactions.map(tx => (
                      <div key={tx.id} className="p-4 rounded-lg bg-slate-50 border border-slate-200">
                        <div className="flex justify-between items-start mb-2">
                          <span className="text-sm font-medium text-slate-900">{tx.type}</span>
                          <span className={`text-sm font-bold ${tx.rawAmount < 0 ? 'text-red-600' : 'text-green-600'}`}>
                            {tx.amount}
                          </span>
                        </div>
                        <div className="flex justify-between items-center text-xs">
                          <span className="text-slate-600">{tx.date}</span>
                          <span className={`px-2 py-1 rounded-full font-medium ${
                            tx.statusRaw === 'completed' 
                              ? 'bg-green-100 text-green-700'
                              : tx.statusRaw === 'failed'
                              ? 'bg-red-100 text-red-700'
                              : 'bg-yellow-100 text-yellow-700'
                          }`}>
                            {tx.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="mt-6 text-center">
                    <Link to="/transactions" className="inline-flex items-center gap-2 text-sm font-medium text-blue-600 hover:text-blue-700 transition-colors">
                      View All Transactions
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </Link>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </UserLayout>
  );
}