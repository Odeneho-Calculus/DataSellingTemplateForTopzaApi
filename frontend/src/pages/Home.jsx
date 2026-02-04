import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { publicAPI } from '../services/api';
import { useMetaTags } from '../hooks/useMetaTags';
import {
  Zap,
  TrendingDown,
  Gift,
  BarChart3,
  CreditCard,
  Smartphone,
  Radio,
  CheckCircle2,
  ArrowRight,
  Star,
  Lock,
  Shield,
  ShoppingCart
} from 'lucide-react';

export default function Home() {
  const { user } = useAuth();
  const [plans, setPlans] = useState([]);
  const [networks, setNetworks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [referralSettings, setReferralSettings] = useState(null);
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalOrdersCompleted: 0,
    successRate: 0,
    uptime: 99.9,
  });

  useMetaTags({
    title: 'Buy Data Bundles Online',
    description: 'Get instant access to MTN, Telecel, and AirtelTigo data bundles. No hidden fees, transparent pricing, guaranteed delivery.',
    url: `${import.meta.env.VITE_APP_URL || 'https://OtessData.onrender.com'}/`,
    type: 'website',
  });

  useEffect(() => {
    fetchActivePlans();
    fetchReferralSettings();
    fetchPublicStats();
  }, []);

  const fetchActivePlans = async () => {
    try {
      const response = await publicAPI.getActivePlans(50, 0);
      if (response.success && response.plans) {
        const grouped = {};
        response.plans.forEach(plan => {
          if (!grouped[plan.network]) {
            grouped[plan.network] = [];
          }
          grouped[plan.network].push(plan);
        });

        const mixed = [];
        let maxLength = Math.max(...Object.values(grouped).map(arr => arr.length));
        for (let i = 0; i < maxLength && mixed.length < 6; i++) {
          for (const network in grouped) {
            if (grouped[network][i] && mixed.length < 6) {
              mixed.push(grouped[network][i]);
            }
          }
        }

        setPlans(mixed);

        const uniqueNetworks = Object.keys(grouped);
        const networkMap = {
          'MTN': { name: 'MTN', icon: 'mtn' },
          'TELECEL': { name: 'Telecel', icon: 'phone' },
          'AIRTELTIGO': { name: 'AirtelTigo', icon: 'airtel' },
        };

        setNetworks(uniqueNetworks.map(n => networkMap[n] || { name: n, icon: 'phone' }));
      }
    } catch (err) {
      console.error('Failed to fetch plans:', err);
    } finally {
      setLoading(false);
    }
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

  const fetchPublicStats = async () => {
    try {
      const response = await publicAPI.getPublicStats();
      if (response.success && response.stats) {
        setStats(response.stats);
      }
    } catch (err) {
      console.error('Failed to fetch public stats:', err);
    }
  };

  const features = [
    { icon: Zap, title: 'Delivery Ongoing', desc: 'Data delivery is in progress' },
    { icon: TrendingDown, title: 'Best Rates', desc: 'Competitive pricing on every bundle' },
    { icon: Lock, title: 'Secure Transactions', desc: 'Bank-level security for all payments' },
    { icon: Gift, title: 'Referral Rewards', desc: referralSettings ? `Earn GHS ${referralSettings.amountPerReferral} per successful referral` : 'Refer friends and earn rewards' },
    { icon: BarChart3, title: 'Track Everything', desc: 'View purchases and wallet activity in one place' },
    { icon: CreditCard, title: 'Multiple Payments', desc: 'Support for MTN Mobile Money, Vodafone Cash, and bank transfers' },
  ];

  const faqs = [
    { q: 'How long does delivery take?', a: 'Data is delivered instantly to your phone within seconds of purchase.' },
    { q: 'Which networks are supported?', a: 'We support MTN, Vodafone, and AirtelTigo Ghana.' },
    { q: 'Can I get a refund?', a: 'Refunds are available within 24 hours if data was not received.' },
    { q: 'What payment methods do you accept?', a: 'We accept MTN Mobile Money, Vodafone Cash, and bank transfers.' },
  ];

  const heroCount = (value) => {
    if (value >= 1000000) {
      return `${(value / 1000000).toFixed(1)}M+`;
    }
    if (value >= 1000) {
      return `${Math.round(value / 1000)}K+`;
    }
    return value.toLocaleString();
  };

  const networkBadgeClass = (network) => {
    const styles = {
      MTN: 'bg-amber-100 text-amber-700 border-amber-200',
      TELECEL: 'bg-red-100 text-red-700 border-red-200',
      AIRTELTIGO: 'bg-sky-100 text-sky-700 border-sky-200',
    };
    return styles[network] || 'bg-slate-100 text-slate-700 border-slate-200';
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Hero Section */}
        <section className="bg-blue-600 rounded-2xl shadow-xl overflow-hidden mb-8">
          <div className="p-8 lg:p-12">
            {/* Content Container */}
            <div className="max-w-2xl space-y-6">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full">
                <Star className="w-4 h-4 text-amber-300" fill="currentColor" />
                <span className="text-xs font-semibold text-white uppercase tracking-wider">Delivery Ongoing</span>
              </div>
              
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white leading-tight">
                Buy Data Bundles With Confidence
              </h1>
              
              <p className="text-base sm:text-lg text-blue-100 max-w-xl">
                Purchase MTN, Telecel, and AirtelTigo bundles with transparent pricing, live availability, and guaranteed feasible delivery.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-3">
                {user ? (
                  <>
                    <Link
                      to="/dashboard"
                      className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-white text-blue-600 font-semibold hover:bg-blue-50 shadow-lg transition-all"
                    >
                      View Dashboard
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                    <Link
                      to="/buy-data"
                      className="inline-flex items-center justify-center px-6 py-3.5 rounded-xl bg-blue-700 text-white font-semibold border border-blue-500 hover:bg-blue-800 transition-all"
                    >
                      Buy Data Now
                    </Link>
                  </>
                ) : (
                  <>
                    <Link
                      to="/register"
                      className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-white text-blue-600 font-semibold hover:bg-blue-50 shadow-lg transition-all"
                    >
                      Get Started Free
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                    <Link
                      to="/login"
                      className="inline-flex items-center justify-center px-6 py-3.5 rounded-xl bg-blue-700 text-white font-semibold border border-blue-500 hover:bg-blue-800 transition-all"
                    >
                      Sign In
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Networks Section - Only for non-logged-in users */}
        {!user && networks.length > 0 && (
          <section className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 mb-8">
            <div className="mb-6">
              <h2 className="text-xl font-bold text-slate-900">Supported Networks</h2>
              <p className="text-sm text-slate-600 mt-1">Purchase data for all major networks in Ghana</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {networks.map((net) => (
                <div key={net.name} className="flex items-center gap-4 p-4 rounded-lg border border-slate-200 bg-slate-50 hover:border-blue-300 hover:bg-blue-50 transition-all">
                  <div className="w-12 h-12 rounded-xl bg-white border border-slate-200 flex items-center justify-center flex-shrink-0">
                    {net.icon === 'phone' && <Smartphone className="w-6 h-6 text-slate-600" />}
                    {net.icon === 'mtn' && <Radio className="w-6 h-6 text-amber-600" />}
                    {net.icon === 'airtel' && <Radio className="w-6 h-6 text-sky-600" />}
                  </div>
                  <div>
                    <p className="font-semibold text-slate-900">{net.name}</p>
                    <p className="text-xs text-slate-600">Fast & reliable</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Popular Plans Section */}
        <section className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 mb-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
            <div>
              <h2 className="text-xl font-bold text-slate-900">Popular Data Plans</h2>
              <p className="text-sm text-slate-600 mt-1">Best-selling bundles across all networks</p>
            </div>
            {user && (
              <Link
                to="/buy-data"
                className="inline-flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-700"
              >
                View All Plans
                <ArrowRight className="w-4 h-4" />
              </Link>
            )}
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center py-12">
              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600 mb-4"></div>
              <p className="text-sm text-slate-600">Loading available plans...</p>
            </div>
          ) : plans.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Smartphone className="w-8 h-8 text-slate-400" />
              </div>
              <p className="text-sm text-slate-600 mb-4">No active data plans are available right now.</p>
              {!user && (
                <Link
                  to="/login"
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg border border-slate-300 bg-white text-slate-900 font-medium hover:bg-slate-50 transition-colors"
                >
                  Sign In to view plans
                </Link>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2 sm:gap-3 lg:gap-4">
              {plans.map((plan) => (
                <Link
                  key={plan._id}
                  to={user ? `/buy-data?planId=${plan._id}&planName=${encodeURIComponent(plan.planName)}&dataSize=${encodeURIComponent(plan.dataSize)}&price=${plan.sellingPrice}&network=${plan.network}` : '/login'}
                  className="group relative p-3 sm:p-4 rounded-xl border border-slate-200 transition-all bg-white hover:border-blue-500 hover:shadow-md"
                >
                  <div className="absolute top-3 right-3">
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-blue-600 text-white shadow-sm">
                      {plan.network}
                    </span>
                  </div>

                  <div className="mb-2 sm:mb-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-base sm:text-lg font-bold truncate text-slate-900">{plan.dataSize}</p>
                        <p className="text-xs sm:text-sm truncate text-slate-500 mt-0.5">{plan.validity}</p>
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-between items-end gap-2">
                    <p className="text-sm sm:text-base font-bold text-blue-600 whitespace-nowrap">GHS {plan.sellingPrice.toFixed(2)}</p>
                    <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-md flex items-center justify-center flex-shrink-0 transition bg-blue-600 text-white">
                      <ShoppingCart size={16} className="sm:w-4 sm:h-4" />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* Features Section */}
        <section className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 mb-8">
          <div className="mb-6">
            <h2 className="text-xl font-bold text-slate-900">Why Choose OtessData?</h2>
            <p className="text-sm text-slate-600 mt-1">Professional service with reliable delivery</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {features.map((feature) => (
              <div key={feature.title} className="flex gap-4 p-5 rounded-lg border border-slate-200 bg-slate-50">
                <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center">
                  <feature.icon className="w-6 h-6" />
                </div>
                <div>
                  <p className="font-semibold text-slate-900 mb-1">{feature.title}</p>
                  <p className="text-sm text-slate-600">{feature.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Stats Grid */}
        <section className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 mb-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-5 rounded-lg bg-slate-50 border border-slate-200 text-center">
              <p className="text-sm text-slate-600 mb-2">Total Users</p>
              <p className="text-3xl font-bold text-slate-900">{heroCount(stats.totalUsers)}</p>
            </div>
            <div className="p-5 rounded-lg bg-slate-50 border border-slate-200 text-center">
              <p className="text-sm text-slate-600 mb-2">Transactions</p>
              <p className="text-3xl font-bold text-slate-900">{heroCount(stats.totalOrdersCompleted)}</p>
            </div>
            <div className="p-5 rounded-lg bg-slate-50 border border-slate-200 text-center">
              <p className="text-sm text-slate-600 mb-2">Uptime</p>
              <p className="text-3xl font-bold text-slate-900">{stats.uptime}%</p>
            </div>
            <div className="p-5 rounded-lg bg-slate-50 border border-slate-200 text-center">
              <p className="text-sm text-slate-600 mb-2">Support</p>
              <p className="text-3xl font-bold text-slate-900">24/7</p>
            </div>
          </div>
        </section>

        {/* FAQ Section */}
        <section className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 mb-8">
          <div className="mb-6">
            <h2 className="text-xl font-bold text-slate-900">Frequently Asked Questions</h2>
            <p className="text-sm text-slate-600 mt-1">Get answers to common questions</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {faqs.map((faq, idx) => (
              <div key={idx} className="p-5 rounded-lg border border-slate-200 bg-slate-50">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-slate-900 mb-2">{faq.q}</p>
                    <p className="text-sm text-slate-600">{faq.a}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* CTA Section - Only for non-logged-in users */}
        {!user && (
          <section className="bg-blue-600 rounded-2xl shadow-xl p-8 text-center">
            <div className="max-w-2xl mx-auto space-y-6">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-white/10 backdrop-blur-sm rounded-full mb-4">
                <Shield className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-white">Ready to Get Started?</h2>
              <p className="text-base text-blue-100 max-w-xl mx-auto">
                Create an account to track purchases, manage your wallet, and access all your data bundles in one secure platform.
              </p>
              <div className="flex flex-col sm:flex-row justify-center gap-3">
                <Link
                  to="/register"
                  className="inline-flex items-center justify-center px-6 py-3.5 rounded-xl bg-white text-blue-600 font-semibold hover:bg-blue-50 shadow-lg transition-all"
                >
                  Create Free Account
                </Link>
                <Link
                  to="/login"
                  className="inline-flex items-center justify-center px-6 py-3.5 rounded-xl bg-blue-700 text-white font-semibold border border-blue-500 hover:bg-blue-800 transition-all"
                >
                  Sign In
                </Link>
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}