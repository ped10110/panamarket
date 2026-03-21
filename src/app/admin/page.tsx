'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  BarChart3, CheckCircle, Clock, XCircle, TrendingUp, Users,
  Globe2, MapPin, DollarSign, AlertTriangle, Shield, Star,
  ArrowRight, RefreshCw, Eye, Plus, Zap
} from 'lucide-react';
import { markets, mockProposals, platformStats } from '@/lib/data';
import { cn } from '@/lib/utils';

const PENDING = mockProposals.filter(p => p.status === 'pending');
const APPROVED = mockProposals.filter(p => p.status === 'approved');
const REJECTED = mockProposals.filter(p => p.status === 'rejected');
const LIVE_MARKETS = markets.filter(m => m.status === 'live');
const RESOLVED_MARKETS = markets.filter(m => m.status === 'resolved');
const DISPUTED_MARKETS = markets.filter(m => m.status === 'disputed');

function StatCard({ label, value, sub, color, icon: Icon }: {
  label: string; value: string | number; sub?: string;
  color: string; icon: React.ElementType;
}) {
  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs text-gray-500 font-medium uppercase tracking-wide">{label}</span>
        <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center', color)}>
          <Icon size={15} />
        </div>
      </div>
      <div className="text-2xl font-bold text-white">{value}</div>
      {sub && <div className="text-xs text-gray-500 mt-1">{sub}</div>}
    </div>
  );
}

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState<'overview' | 'markets' | 'activity'>('overview');

  const totalVolume = (platformStats.totalVolume / 1_000_000).toFixed(1);
  const openInterest = (platformStats.openInterest / 1_000_000).toFixed(1);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">

      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Shield size={20} className="text-[#00d4aa]" />
            <h1 className="text-2xl font-bold text-white">Admin Dashboard</h1>
          </div>
          <p className="text-sm text-gray-400">PanaMarket platform management</p>
        </div>
        <div className="flex gap-2">
          <Link
            href="/admin/kyc"
            className="flex items-center gap-2 px-4 py-2 bg-blue-500/10 border border-blue-500/30 text-blue-400 rounded-lg text-sm font-medium hover:bg-blue-500/20 transition-colors"
          >
            <Shield size={14} />
            KYC Review
          </Link>
          <Link
            href="/admin/proposals"
            className="flex items-center gap-2 px-4 py-2 bg-[#f5a623]/10 border border-[#f5a623]/30 text-[#f5a623] rounded-lg text-sm font-medium hover:bg-[#f5a623]/20 transition-colors"
          >
            <Clock size={14} />
            Review Proposals
            {PENDING.length > 0 && (
              <span className="bg-[#f5a623] text-black text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                {PENDING.length}
              </span>
            )}
          </Link>
          <Link
            href="/admin/resolve"
            className="flex items-center gap-2 px-4 py-2 bg-purple-500/10 border border-purple-500/30 text-purple-400 rounded-lg text-sm font-medium hover:bg-purple-500/20 transition-colors"
          >
            <Zap size={14} />
            Resolve Markets
          </Link>
          <Link
            href="/create"
            className="flex items-center gap-2 px-4 py-2 bg-[#00d4aa] text-black rounded-lg text-sm font-bold hover:bg-[#00b896] transition-colors"
          >
            <Plus size={14} />
            Create Market
          </Link>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        <StatCard label="Total Volume" value={`$${totalVolume}M`} sub="All-time trading volume" color="bg-[#00d4aa]/10 text-[#00d4aa]" icon={TrendingUp} />
        <StatCard label="Open Interest" value={`$${openInterest}M`} sub="Active market value" color="bg-blue-500/10 text-blue-400" icon={BarChart3} />
        <StatCard label="Active Traders" value={platformStats.activeTraders.toLocaleString()} sub={`${platformStats.countriesActive} countries`} color="bg-purple-500/10 text-purple-400" icon={Users} />
        <StatCard label="Live Markets" value={LIVE_MARKETS.length} sub={`${RESOLVED_MARKETS.length} resolved`} color="bg-green-500/10 text-green-400" icon={CheckCircle} />
      </div>

      {/* Proposal Queue Alert */}
      {PENDING.length > 0 && (
        <div className="bg-[#f5a623]/5 border border-[#f5a623]/20 rounded-xl p-4 mb-6 flex items-center gap-4">
          <AlertTriangle size={20} className="text-[#f5a623] shrink-0" />
          <div className="flex-1">
            <p className="text-sm font-semibold text-white">
              {PENDING.length} proposal{PENDING.length > 1 ? 's' : ''} waiting for review
            </p>
            <p className="text-xs text-gray-400">Community-submitted markets need approval before going live.</p>
          </div>
          <Link href="/admin/proposals" className="shrink-0 flex items-center gap-1.5 text-sm font-bold text-[#f5a623] hover:underline">
            Review now <ArrowRight size={14} />
          </Link>
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-1 mb-6 bg-gray-900 p-1 rounded-lg w-fit border border-gray-800">
        {(['overview', 'markets', 'activity'] as const).map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={cn(
              'px-4 py-1.5 rounded-md text-sm font-medium capitalize transition-colors',
              activeTab === tab ? 'bg-[#00d4aa] text-black' : 'text-gray-400 hover:text-white'
            )}
          >
            {tab}
          </button>
        ))}
      </div>

      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          {/* Market Breakdown */}
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
            <h2 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
              <Globe2 size={15} className="text-[#00d4aa]" /> Market Breakdown
            </h2>
            <div className="space-y-3">
              <div className="flex items-center justify-between py-2 border-b border-gray-800">
                <div className="flex items-center gap-2 text-sm">
                  <MapPin size={14} className="text-[#00d4aa]" />
                  <span className="text-gray-300">Local African Markets</span>
                </div>
                <div className="text-right">
                  <span className="text-white font-semibold">{markets.filter(m => m.scope === 'local').length}</span>
                  <span className="text-gray-500 text-xs ml-1">markets</span>
                </div>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-gray-800">
                <div className="flex items-center gap-2 text-sm">
                  <Globe2 size={14} className="text-blue-400" />
                  <span className="text-gray-300">International Markets</span>
                </div>
                <div className="text-right">
                  <span className="text-white font-semibold">{markets.filter(m => m.scope === 'international').length}</span>
                  <span className="text-gray-500 text-xs ml-1">markets</span>
                </div>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-gray-800">
                <div className="flex items-center gap-2 text-sm">
                  <Shield size={14} className="text-[#00d4aa]" />
                  <span className="text-gray-300">Platform Verified</span>
                </div>
                <span className="text-white font-semibold">{markets.filter(m => m.verified).length}</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-gray-800">
                <div className="flex items-center gap-2 text-sm">
                  <Star size={14} className="text-yellow-400" />
                  <span className="text-gray-300">Verified Creator</span>
                </div>
                <span className="text-white font-semibold">{markets.filter(m => m.creatorRole === 'verified_creator').length}</span>
              </div>
              <div className="flex items-center justify-between py-2">
                <div className="flex items-center gap-2 text-sm">
                  <Users size={14} className="text-purple-400" />
                  <span className="text-gray-300">Community Created</span>
                </div>
                <span className="text-white font-semibold">{markets.filter(m => m.creatorRole === 'community').length}</span>
              </div>
            </div>
          </div>

          {/* Proposals Summary */}
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
            <h2 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
              <Clock size={15} className="text-[#f5a623]" /> Proposal Queue
            </h2>
            <div className="space-y-3 mb-4">
              <div className="flex items-center justify-between py-2 border-b border-gray-800">
                <div className="flex items-center gap-2 text-sm">
                  <div className="w-2 h-2 rounded-full bg-yellow-400" />
                  <span className="text-gray-300">Pending Review</span>
                </div>
                <span className="text-yellow-400 font-semibold">{PENDING.length}</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-gray-800">
                <div className="flex items-center gap-2 text-sm">
                  <div className="w-2 h-2 rounded-full bg-green-400" />
                  <span className="text-gray-300">Approved (going live)</span>
                </div>
                <span className="text-green-400 font-semibold">{APPROVED.length}</span>
              </div>
              <div className="flex items-center justify-between py-2">
                <div className="flex items-center gap-2 text-sm">
                  <div className="w-2 h-2 rounded-full bg-red-400" />
                  <span className="text-gray-300">Rejected</span>
                </div>
                <span className="text-red-400 font-semibold">{REJECTED.length}</span>
              </div>
            </div>
            <Link
              href="/admin/proposals"
              className="w-full flex items-center justify-center gap-2 py-2.5 bg-[#f5a623]/10 border border-[#f5a623]/20 text-[#f5a623] rounded-lg text-sm font-medium hover:bg-[#f5a623]/20 transition-colors"
            >
              Manage Proposals <ArrowRight size={14} />
            </Link>
          </div>

          {/* Markets Needing Resolution */}
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 lg:col-span-2">
            <h2 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
              <RefreshCw size={15} className="text-purple-400" /> Expiring Markets (need resolution)
            </h2>
            <div className="space-y-2">
              {LIVE_MARKETS
                .filter(m => new Date(m.endDate) <= new Date('2026-06-30'))
                .slice(0, 5)
                .map(m => (
                  <div key={m.id} className="flex items-center gap-3 py-2.5 border-b border-gray-800 last:border-0">
                    <span className="text-lg">{m.countryFlag}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-white truncate">{m.title}</p>
                      <p className="text-xs text-gray-500">Ends {m.endDate} · Vol ${(m.volume / 1000).toFixed(0)}K</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className={cn(
                        'text-xs px-2 py-0.5 rounded-full',
                        m.scope === 'local' ? 'bg-[#00d4aa]/10 text-[#00d4aa]' : 'bg-blue-500/10 text-blue-400'
                      )}>
                        {m.scope === 'local' ? 'African' : 'Intl'}
                      </span>
                      <Link href={`/market/${m.id}`} className="p-1.5 bg-gray-800 rounded-lg hover:bg-gray-700 transition-colors">
                        <Eye size={13} className="text-gray-400" />
                      </Link>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'markets' && (
        <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
          <div className="p-4 border-b border-gray-800 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-white">All Markets ({markets.length})</h2>
            <div className="flex gap-2">
              <span className="text-xs text-[#00d4aa] bg-[#00d4aa]/10 px-2 py-1 rounded">
                {LIVE_MARKETS.length} live
              </span>
              <span className="text-xs text-gray-400 bg-gray-800 px-2 py-1 rounded">
                {RESOLVED_MARKETS.length} resolved
              </span>
            </div>
          </div>
          <div className="divide-y divide-gray-800">
            {markets.map(m => (
              <div key={m.id} className="flex items-center gap-3 px-4 py-3 hover:bg-gray-800/50 transition-colors">
                <span className="text-lg">{m.countryFlag}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-white truncate">{m.title}</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className={cn(
                      'text-xs px-1.5 py-0.5 rounded',
                      m.scope === 'local' ? 'bg-[#00d4aa]/10 text-[#00d4aa]' : 'bg-blue-500/10 text-blue-400'
                    )}>
                      {m.scope === 'local' ? '🌍 Africa' : '🌐 Intl'}
                    </span>
                    <span className="text-xs text-gray-500 capitalize">{m.category}</span>
                    <span className="text-xs text-gray-500">·</span>
                    <span className="text-xs text-gray-500">${(m.volume / 1000).toFixed(0)}K vol</span>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className={cn(
                    'text-xs px-2 py-0.5 rounded-full font-medium',
                    m.status === 'live' ? 'bg-green-500/10 text-green-400' :
                    m.status === 'resolved' ? 'bg-gray-700 text-gray-400' :
                    'bg-red-500/10 text-red-400'
                  )}>
                    {m.status}
                  </span>
                  {m.verified && <Shield size={12} className="text-[#00d4aa]" />}
                  <Link href={`/market/${m.id}`} className="p-1.5 bg-gray-800 rounded-lg hover:bg-gray-700 transition-colors">
                    <Eye size={13} className="text-gray-400" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'activity' && (
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
          <h2 className="text-sm font-semibold text-white mb-4">Recent Activity</h2>
          <div className="space-y-4">
            {[
              { icon: CheckCircle, color: 'text-green-400', msg: 'Proposal "Senegal World Cup" approved', time: '2 hours ago' },
              { icon: XCircle, color: 'text-red-400', msg: 'Proposal "Stablecoin DEX Volume" rejected — resolution ambiguous', time: '6 hours ago' },
              { icon: TrendingUp, color: 'text-[#00d4aa]', msg: 'AFCON 2027 market crossed $2M volume', time: '1 day ago' },
              { icon: Users, color: 'text-purple-400', msg: '142 new traders joined this week', time: '2 days ago' },
              { icon: DollarSign, color: 'text-yellow-400', msg: 'BTC $150K market crossed $8M volume', time: '3 days ago' },
              { icon: Plus, color: 'text-blue-400', msg: 'Platform created: "Morocco World Cup semi-finals"', time: '5 days ago' },
            ].map((item, i) => (
              <div key={i} className="flex items-start gap-3">
                <item.icon size={16} className={cn(item.color, 'mt-0.5 shrink-0')} />
                <div className="flex-1">
                  <p className="text-sm text-gray-300">{item.msg}</p>
                  <p className="text-xs text-gray-600 mt-0.5">{item.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
