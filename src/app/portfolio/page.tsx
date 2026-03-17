'use client';

import { useState } from 'react';
import Link from 'next/link';
import { TrendingUp, TrendingDown, Clock, DollarSign, Trophy, Target, ChevronRight, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { mockPositions, mockUserStats } from '@/lib/data';
import AuthGuard from '@/components/layout/AuthGuard';
import { formatCurrency } from '@/lib/utils';
import { cn } from '@/lib/utils';

const RESOLVED_HISTORY = [
  { title: 'Nigeria eNaira reaches 10M users by 2025', outcome: 'yes', bought: 'yes', shares: 200, cost: 48, payout: 200, profit: 152 },
  { title: 'AFCON 2023 winner: Ivory Coast', outcome: 'yes', bought: 'yes', shares: 150, cost: 90, payout: 150, profit: 60 },
  { title: 'USD/NGN below ₦1500 by Dec 2024', outcome: 'no', bought: 'yes', shares: 300, cost: 174, payout: 0, profit: -174 },
];

function PortfolioContent() {
  const [tab, setTab] = useState<'positions' | 'history'>('positions');
  const stats = mockUserStats;

  const totalPnlPositive = stats.totalPnl > 0;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white">Portfolio</h1>
        <p className="text-sm text-gray-400 mt-0.5">Your positions and trading history</p>
      </div>

      {/* Stats overview */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
        <div className="bg-[#111827] border border-gray-800 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <DollarSign size={16} className="text-[#00d4aa]" />
            <span className="text-xs text-gray-400">Balance</span>
          </div>
          <p className="text-xl font-bold text-white">${stats.balance.toFixed(2)}</p>
          <p className="text-xs text-gray-500">USDC</p>
        </div>
        <div className="bg-[#111827] border border-gray-800 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp size={16} className="text-blue-400" />
            <span className="text-xs text-gray-400">Portfolio Value</span>
          </div>
          <p className="text-xl font-bold text-white">${stats.totalValue.toFixed(2)}</p>
          <p className="text-xs text-gray-500">${stats.totalInvested.toFixed(2)} invested</p>
        </div>
        <div className="bg-[#111827] border border-gray-800 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-2">
            {totalPnlPositive ? (
              <ArrowUpRight size={16} className="text-green-400" />
            ) : (
              <ArrowDownRight size={16} className="text-red-400" />
            )}
            <span className="text-xs text-gray-400">Total P&L</span>
          </div>
          <p className={cn('text-xl font-bold', totalPnlPositive ? 'text-green-400' : 'text-red-400')}>
            {totalPnlPositive ? '+' : ''}{stats.totalPnl.toFixed(2)}
          </p>
          <p className={cn('text-xs', totalPnlPositive ? 'text-green-400/70' : 'text-red-400/70')}>
            {totalPnlPositive ? '+' : ''}{stats.totalPnlPercent}%
          </p>
        </div>
        <div className="bg-[#111827] border border-gray-800 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <Trophy size={16} className="text-yellow-400" />
            <span className="text-xs text-gray-400">Win Rate</span>
          </div>
          <p className="text-xl font-bold text-white">{stats.winRate}%</p>
          <p className="text-xs text-gray-500">{stats.marketsTraded} markets traded</p>
        </div>
      </div>

      {/* Deposit/Withdraw quick actions */}
      <div className="flex gap-3 mb-8">
        <Link href="/deposit" className="flex-1 py-2.5 bg-gradient-to-r from-[#00d4aa] to-[#00b896] text-black text-sm font-bold rounded-xl text-center hover:opacity-90 transition-opacity">
          + Deposit
        </Link>
        <button className="flex-1 py-2.5 bg-gray-800 text-white text-sm font-bold rounded-xl hover:bg-gray-700 transition-colors border border-gray-700">
          Withdraw
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-900 p-1 rounded-xl mb-6 w-fit">
        {(['positions', 'history'] as const).map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={cn(
              'px-4 py-2 rounded-lg text-sm font-medium capitalize transition-colors',
              tab === t ? 'bg-[#111827] text-white' : 'text-gray-400 hover:text-white'
            )}
          >
            {t === 'positions' ? `Open Positions (${mockPositions.length})` : 'Resolved History'}
          </button>
        ))}
      </div>

      {/* Open Positions */}
      {tab === 'positions' && (
        <div className="space-y-3">
          {mockPositions.map(pos => (
            <Link key={pos.marketId} href={`/market/${pos.marketId}`}>
              <div className="bg-[#111827] border border-gray-800 hover:border-gray-600 rounded-xl p-4 transition-colors group">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm">{pos.market.countryFlag}</span>
                      <span className={cn(
                        'text-xs px-2 py-0.5 rounded-full font-bold',
                        pos.outcome === 'yes' ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'
                      )}>
                        {pos.outcome.toUpperCase()}
                      </span>
                      <span className="flex items-center gap-1 text-xs text-green-400">
                        <span className="w-1.5 h-1.5 rounded-full bg-green-400 pulse-live" />
                        Live
                      </span>
                    </div>
                    <p className="text-sm font-medium text-white leading-snug line-clamp-1 group-hover:text-[#00d4aa] transition-colors">
                      {pos.market.title}
                    </p>
                    <div className="flex items-center gap-3 mt-1.5 text-xs text-gray-500">
                      <span>{pos.shares} shares @ {Math.round(pos.avgPrice * 100)}¢</span>
                      <span>·</span>
                      <span className="flex items-center gap-1">
                        <Clock size={10} />
                        {pos.market.endDate}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 sm:text-right">
                    <div>
                      <p className="text-xs text-gray-400">Current Value</p>
                      <p className="text-base font-bold text-white">${pos.currentValue}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-400">P&L</p>
                      <p className={cn(
                        'text-base font-bold',
                        pos.pnl >= 0 ? 'text-green-400' : 'text-red-400'
                      )}>
                        {pos.pnl >= 0 ? '+' : ''}{pos.pnl.toFixed(2)}
                        <span className="text-xs ml-1">({pos.pnl >= 0 ? '+' : ''}{pos.pnlPercent.toFixed(1)}%)</span>
                      </p>
                    </div>
                    <ChevronRight size={16} className="text-gray-600 hidden sm:block" />
                  </div>
                </div>

                {/* Position bar */}
                <div className="mt-3 h-1.5 bg-gray-800 rounded-full overflow-hidden">
                  <div
                    className={cn('h-full rounded-full', pos.outcome === 'yes' ? 'bg-green-500' : 'bg-red-500')}
                    style={{ width: `${pos.outcome === 'yes' ? pos.market.yesPrice * 100 : pos.market.noPrice * 100}%` }}
                  />
                </div>
                <div className="flex justify-between text-xs text-gray-600 mt-0.5">
                  <span>YES {Math.round(pos.market.yesPrice * 100)}%</span>
                  <span>NO {Math.round(pos.market.noPrice * 100)}%</span>
                </div>
              </div>
            </Link>
          ))}

          <div className="text-center pt-4">
            <Link href="/markets" className="inline-flex items-center gap-1.5 text-sm text-[#00d4aa] hover:underline">
              Find more markets to trade <ChevronRight size={14} />
            </Link>
          </div>
        </div>
      )}

      {/* Resolved History */}
      {tab === 'history' && (
        <div className="space-y-3">
          {RESOLVED_HISTORY.map((item, i) => (
            <div key={i} className="bg-[#111827] border border-gray-800 rounded-xl p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className={cn(
                      'text-xs px-2 py-0.5 rounded-full font-medium',
                      item.outcome === item.bought ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'
                    )}>
                      {item.outcome === item.bought ? '✓ Won' : '✗ Lost'}
                    </span>
                    <span className="text-xs text-gray-500">Bought {item.bought.toUpperCase()}</span>
                  </div>
                  <p className="text-sm font-medium text-white">{item.title}</p>
                  <p className="text-xs text-gray-500 mt-1">
                    {item.shares} shares · Cost: ${item.cost}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-xs text-gray-400">Payout</p>
                  <p className="text-base font-bold text-white">${item.payout}</p>
                  <p className={cn(
                    'text-xs font-semibold',
                    item.profit > 0 ? 'text-green-400' : 'text-red-400'
                  )}>
                    {item.profit > 0 ? '+' : ''}${item.profit}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function PortfolioPage() {
  return <AuthGuard><PortfolioContent /></AuthGuard>;
}
