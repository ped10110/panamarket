'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  TrendingUp, Clock, CheckCircle, XCircle, DollarSign,
  Plus, Eye, Globe2, MapPin, Shield, Star, Users, BarChart3
} from 'lucide-react';
import { mockProposals, markets, resolutionSourceLabels } from '@/lib/data';
import { useAuth } from '@/context/AuthContext';
import { cn } from '@/lib/utils';

type Tab = 'live' | 'proposals' | 'earnings';

// Demo: show community + verified creator markets as "mine"
const MY_LIVE_MARKETS = markets.filter(m =>
  m.creatorRole === 'community' || m.creatorRole === 'verified_creator'
).slice(0, 4);

const MY_PROPOSALS = mockProposals;

// Simulated earnings per market
const EARNINGS: Record<string, number> = {
  'ng-inflation-2026': 68,
  'ng-naira-2026': 52,
  'sa-load-shedding-2026': 44,
  'ethiopia-coffee-harvest': 28,
  'cocoa-price-2026': 92,
  'caf-cl-2026': 78,
  'eth-price-2026': 280,
  'oil-price-2026': 190,
};

function StatCard({ label, value, sub, icon: Icon, color }: {
  label: string; value: string; sub?: string; icon: React.ElementType; color: string;
}) {
  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl p-4">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs text-gray-500 font-medium uppercase tracking-wide">{label}</span>
        <div className={cn('w-7 h-7 rounded-lg flex items-center justify-center', color)}>
          <Icon size={13} />
        </div>
      </div>
      <div className="text-xl font-bold text-white">{value}</div>
      {sub && <div className="text-xs text-gray-500 mt-0.5">{sub}</div>}
    </div>
  );
}

export default function MyMarketsPage() {
  const { user } = useAuth();
  const [tab, setTab] = useState<Tab>('live');

  const totalEarnings = Object.values(EARNINGS).reduce((a, b) => a + b, 0);
  const totalVolume = MY_LIVE_MARKETS.reduce((a, m) => a + m.volume, 0);
  const pendingCount = MY_PROPOSALS.filter(p => p.status === 'pending').length;

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center">
        <div className="w-16 h-16 rounded-full bg-[#00d4aa]/10 border border-[#00d4aa]/30 flex items-center justify-center mx-auto mb-4">
          <BarChart3 size={28} className="text-[#00d4aa]" />
        </div>
        <h1 className="text-xl font-bold text-white mb-2">My Markets</h1>
        <p className="text-sm text-gray-400 mb-6">Sign in to view your created markets and earnings.</p>
        <Link href="/auth/login" className="px-6 py-3 bg-[#00d4aa] text-black font-bold rounded-xl text-sm hover:bg-[#00b896]">
          Sign In
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">

      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">My Markets</h1>
          <p className="text-sm text-gray-400 mt-0.5">Markets you created · Track performance & earnings</p>
        </div>
        <Link
          href="/create"
          className="flex items-center gap-2 px-4 py-2 bg-[#00d4aa] text-black font-bold rounded-xl text-sm hover:bg-[#00b896] transition-colors"
        >
          <Plus size={14} /> Create Market
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
        <StatCard label="Live Markets" value={String(MY_LIVE_MARKETS.length)} sub="actively trading" icon={TrendingUp} color="bg-green-500/10 text-green-400" />
        <StatCard label="Total Volume" value={`$${(totalVolume / 1000).toFixed(0)}K`} sub="across all markets" icon={BarChart3} color="bg-blue-500/10 text-blue-400" />
        <StatCard label="Fee Earnings" value={`$${totalEarnings}`} sub="USDC earned" icon={DollarSign} color="bg-[#00d4aa]/10 text-[#00d4aa]" />
        <StatCard label="Proposals" value={String(MY_PROPOSALS.length)} sub={`${pendingCount} pending review`} icon={Clock} color="bg-yellow-500/10 text-yellow-400" />
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-6 bg-gray-900 p-1 rounded-lg w-fit border border-gray-800">
        {([
          { value: 'live', label: `Live Markets (${MY_LIVE_MARKETS.length})` },
          { value: 'proposals', label: `Proposals (${MY_PROPOSALS.length})` },
          { value: 'earnings', label: 'Earnings' },
        ] as { value: Tab; label: string }[]).map(t => (
          <button
            key={t.value}
            onClick={() => setTab(t.value)}
            className={cn(
              'px-4 py-1.5 rounded-md text-sm font-medium transition-colors',
              tab === t.value ? 'bg-[#00d4aa] text-black' : 'text-gray-400 hover:text-white'
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Live Markets Tab */}
      {tab === 'live' && (
        <div className="space-y-3">
          {MY_LIVE_MARKETS.map(m => {
            const earned = EARNINGS[m.id] ?? 0;
            return (
              <div key={m.id} className="bg-gray-900 border border-gray-800 rounded-xl p-4">
                <div className="flex items-start gap-3">
                  <span className="text-2xl mt-0.5">{m.countryFlag}</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-semibold text-white leading-snug">{m.title}</h3>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {m.creatorRole === 'verified_creator' && <Star size={13} className="text-yellow-400" />}
                        {m.creatorRole === 'community' && <Users size={13} className="text-purple-400" />}
                        <span className={cn(
                          'text-xs px-2 py-0.5 rounded-full',
                          m.status === 'live' ? 'bg-green-500/10 text-green-400' : 'bg-gray-700 text-gray-400'
                        )}>
                          {m.status}
                        </span>
                      </div>
                    </div>

                    {/* Scope + category */}
                    <div className="flex items-center gap-2 mt-1 mb-3">
                      {m.scope === 'local'
                        ? <span className="text-xs flex items-center gap-1 text-[#00d4aa]"><MapPin size={10} />Africa</span>
                        : <span className="text-xs flex items-center gap-1 text-blue-400"><Globe2 size={10} />International</span>}
                      <span className="text-xs text-gray-500 capitalize">{m.category}</span>
                      <span className="text-xs text-gray-500">· Ends {m.endDate}</span>
                    </div>

                    {/* Market stats */}
                    <div className="grid grid-cols-4 gap-2">
                      <div className="bg-gray-800/60 rounded-lg p-2 text-center">
                        <div className="text-xs font-bold text-white">${(m.volume / 1000).toFixed(0)}K</div>
                        <div className="text-xs text-gray-500">Volume</div>
                      </div>
                      <div className="bg-gray-800/60 rounded-lg p-2 text-center">
                        <div className="text-xs font-bold text-white">${(m.liquidity / 1000).toFixed(0)}K</div>
                        <div className="text-xs text-gray-500">Liquidity</div>
                      </div>
                      <div className="bg-gray-800/60 rounded-lg p-2 text-center">
                        <div className="text-xs font-bold text-[#00d4aa]">{Math.round(m.yesPrice * 100)}¢</div>
                        <div className="text-xs text-gray-500">YES price</div>
                      </div>
                      <div className="bg-gray-800/60 rounded-lg p-2 text-center">
                        <div className="text-xs font-bold text-yellow-400">${earned}</div>
                        <div className="text-xs text-gray-500">Earned</div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 mt-3">
                      <Link
                        href={`/market/${m.id}`}
                        className="flex items-center gap-1.5 text-xs text-[#00d4aa] hover:underline"
                      >
                        <Eye size={11} /> View Market
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Proposals Tab */}
      {tab === 'proposals' && (
        <div className="space-y-3">
          {MY_PROPOSALS.map(p => {
            const statusConfig = {
              pending: { color: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20', icon: Clock, label: 'Under Review' },
              approved: { color: 'bg-green-500/10 text-green-400 border-green-500/20', icon: CheckCircle, label: 'Approved' },
              rejected: { color: 'bg-red-500/10 text-red-400 border-red-500/20', icon: XCircle, label: 'Rejected' },
              live: { color: 'bg-[#00d4aa]/10 text-[#00d4aa] border-[#00d4aa]/20', icon: TrendingUp, label: 'Live' },
            }[p.status];

            return (
              <div key={p.id} className="bg-gray-900 border border-gray-800 rounded-xl p-4">
                <div className="flex items-start gap-3">
                  <span className="text-xl mt-0.5">{p.countryFlag}</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <h3 className="text-sm font-semibold text-white leading-snug">{p.title}</h3>
                      <span className={cn('shrink-0 text-xs px-2 py-0.5 rounded-full border font-medium flex items-center gap-1', statusConfig.color)}>
                        <statusConfig.icon size={10} />
                        {statusConfig.label}
                      </span>
                    </div>
                    <p className="text-xs text-gray-400 mb-3 leading-relaxed line-clamp-2">{p.description}</p>

                    <div className="flex flex-wrap gap-3 text-xs text-gray-500">
                      <span className="flex items-center gap-1">
                        <DollarSign size={10} className="text-green-400" />
                        ${p.initialLiquidity} staked · {p.creatorFee}% fee
                      </span>
                      <span className="flex items-center gap-1">
                        <Calendar size={10} />
                        Ends {p.endDate}
                      </span>
                      <span>Submitted {new Date(p.submittedAt).toLocaleDateString()}</span>
                    </div>

                    {/* Rejection note */}
                    {p.status === 'rejected' && p.reviewNote && (
                      <div className="mt-3 bg-red-500/5 border border-red-500/20 rounded-lg p-2.5">
                        <p className="text-xs text-red-400 font-semibold mb-0.5">Rejection note:</p>
                        <p className="text-xs text-gray-400">{p.reviewNote}</p>
                        <Link href="/create" className="inline-block mt-2 text-xs text-[#00d4aa] hover:underline">
                          Resubmit with changes →
                        </Link>
                      </div>
                    )}

                    {p.status === 'approved' && (
                      <div className="mt-3 bg-green-500/5 border border-green-500/20 rounded-lg p-2.5">
                        <p className="text-xs text-green-400">
                          ✓ Approved on {new Date(p.reviewedAt!).toLocaleDateString()} — going live soon
                        </p>
                      </div>
                    )}

                    {p.status === 'pending' && (
                      <div className="mt-3 bg-yellow-500/5 border border-yellow-500/20 rounded-lg p-2.5">
                        <p className="text-xs text-yellow-400">
                          ⏳ Under review — typically 24 hours
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Earnings Tab */}
      {tab === 'earnings' && (
        <div className="space-y-4">
          <div className="bg-gradient-to-r from-[#00d4aa]/10 to-[#f5a623]/10 border border-[#00d4aa]/20 rounded-xl p-5">
            <p className="text-sm text-gray-400 mb-1">Total Fee Earnings</p>
            <p className="text-3xl font-bold text-white">${totalEarnings} <span className="text-lg text-gray-400 font-normal">USDC</span></p>
            <p className="text-xs text-gray-500 mt-1">
              From {MY_LIVE_MARKETS.length} active markets · Fee rate: 1–1.5% per trade
            </p>
          </div>

          <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
            <div className="px-4 py-3 border-b border-gray-800">
              <h3 className="text-sm font-semibold text-white">Earnings by Market</h3>
            </div>
            <div className="divide-y divide-gray-800">
              {MY_LIVE_MARKETS.map(m => {
                const earned = EARNINGS[m.id] ?? 0;
                const pct = Math.round((earned / totalEarnings) * 100);
                return (
                  <div key={m.id} className="px-4 py-3">
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-base">{m.countryFlag}</span>
                        <span className="text-sm text-gray-300 truncate">{m.title}</span>
                      </div>
                      <span className="text-sm font-bold text-[#00d4aa] shrink-0 ml-2">${earned}</span>
                    </div>
                    <div className="h-1.5 bg-gray-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-[#00d4aa] to-[#f5a623] rounded-full"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between mt-1">
                      <span className="text-xs text-gray-500">{pct}% of total earnings</span>
                      <span className="text-xs text-gray-500">${(m.volume / 1000).toFixed(0)}K volume</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-gray-900 border border-gray-800 rounded-xl p-4">
            <h3 className="text-sm font-semibold text-white mb-3">How Creator Earnings Work</h3>
            <div className="space-y-2 text-xs text-gray-400">
              <div className="flex gap-2">
                <span className="text-[#00d4aa] font-bold shrink-0">1.</span>
                Every trade in your market generates a fee (set by you: 0.5%–2%)
              </div>
              <div className="flex gap-2">
                <span className="text-[#00d4aa] font-bold shrink-0">2.</span>
                Earnings accumulate in USDC and can be withdrawn anytime
              </div>
              <div className="flex gap-2">
                <span className="text-[#00d4aa] font-bold shrink-0">3.</span>
                Higher volume = more earnings. Share your market to drive traffic!
              </div>
              <div className="flex gap-2">
                <span className="text-[#00d4aa] font-bold shrink-0">4.</span>
                Your staked liquidity is returned when the market resolves
              </div>
            </div>
            <Link
              href="/wallet"
              className="mt-3 flex items-center gap-1.5 text-xs text-[#00d4aa] hover:underline font-medium"
            >
              <DollarSign size={11} /> Withdraw earnings to wallet →
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

// tiny icon import fix
function Calendar({ size, className }: { size: number; className?: string }) {
  return (
    <svg width={size} height={size} className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  );
}
