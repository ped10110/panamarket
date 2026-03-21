'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  ChevronLeft, CheckCircle, XCircle, Clock, AlertTriangle,
  DollarSign, Users, TrendingUp, Shield, Eye, Zap
} from 'lucide-react';
import { markets } from '@/lib/data';
import { Market } from '@/lib/types';
import { cn } from '@/lib/utils';

type ResolveOutcome = 'yes' | 'no';
type ResolutionState = 'idle' | 'confirming' | 'processing' | 'resolved';

interface ResolvedMarket {
  id: string;
  outcome: ResolveOutcome;
  payoutTotal: number;
  winnersCount: number;
  resolvedAt: string;
}

// Markets that are live and past or near their end date — eligible for resolution
const RESOLVABLE = markets.filter(m =>
  m.status === 'live' && new Date(m.endDate) <= new Date('2026-12-31')
);

function ResolutionCard({
  market,
  onResolve,
  resolved,
}: {
  market: Market;
  onResolve: (id: string, outcome: ResolveOutcome) => Promise<void>;
  resolved?: ResolvedMarket;
}) {
  const [outcome, setOutcome] = useState<ResolveOutcome>('yes');
  const [state, setState] = useState<ResolutionState>('idle');
  const [showConfirm, setShowConfirm] = useState(false);

  const estimatedWinners = Math.round(market.volume * (outcome === 'yes' ? market.yesPrice : market.noPrice) / 100);
  const payoutPool = market.volume * (outcome === 'yes' ? market.yesPrice : market.noPrice);

  async function handleResolve() {
    setState('processing');
    await onResolve(market.id, outcome);
    setState('resolved');
    setShowConfirm(false);
  }

  if (resolved) {
    return (
      <div className={cn(
        'bg-gray-900 border rounded-xl p-4',
        resolved.outcome === 'yes' ? 'border-green-500/30' : 'border-red-500/30'
      )}>
        <div className="flex items-center gap-3">
          <span className="text-2xl">{market.countryFlag}</span>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-white truncate">{market.title}</p>
            <div className="flex items-center gap-2 mt-1">
              <span className={cn(
                'text-xs px-2 py-0.5 rounded-full font-bold',
                resolved.outcome === 'yes' ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'
              )}>
                ✓ Resolved {resolved.outcome.toUpperCase()}
              </span>
              <span className="text-xs text-gray-500">
                ${resolved.payoutTotal.toLocaleString()} paid to {resolved.winnersCount} winners
              </span>
            </div>
          </div>
          <CheckCircle size={18} className={resolved.outcome === 'yes' ? 'text-green-400' : 'text-red-400'} />
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
      <div className="p-4">
        <div className="flex items-start gap-3 mb-4">
          <span className="text-2xl mt-0.5">{market.countryFlag}</span>
          <div className="flex-1 min-w-0">
            <h3 className="text-sm font-semibold text-white mb-1">{market.title}</h3>
            <div className="flex flex-wrap items-center gap-2 text-xs text-gray-400">
              <span className={cn(
                'px-1.5 py-0.5 rounded',
                market.scope === 'local' ? 'bg-[#00d4aa]/10 text-[#00d4aa]' : 'bg-blue-500/10 text-blue-400'
              )}>
                {market.scope === 'local' ? '🌍 Africa' : '🌐 International'}
              </span>
              <span className="capitalize">{market.category}</span>
              <span>· Ended {market.endDate}</span>
            </div>
          </div>
          <Link href={`/market/${market.id}`} className="p-1.5 bg-gray-800 rounded-lg hover:bg-gray-700 transition-colors shrink-0">
            <Eye size={13} className="text-gray-400" />
          </Link>
        </div>

        {/* Market stats */}
        <div className="grid grid-cols-3 gap-2 mb-4">
          <div className="bg-gray-800/60 rounded-lg p-2 text-center">
            <div className="text-sm font-bold text-white">${(market.volume / 1000).toFixed(0)}K</div>
            <div className="text-xs text-gray-500">Volume</div>
          </div>
          <div className="bg-gray-800/60 rounded-lg p-2 text-center">
            <div className="text-sm font-bold text-green-400">{Math.round(market.yesPrice * 100)}¢</div>
            <div className="text-xs text-gray-500">YES price</div>
          </div>
          <div className="bg-gray-800/60 rounded-lg p-2 text-center">
            <div className="text-sm font-bold text-red-400">{Math.round(market.noPrice * 100)}¢</div>
            <div className="text-xs text-gray-500">NO price</div>
          </div>
        </div>

        {/* Resolution source */}
        <div className="bg-blue-500/5 border border-blue-500/20 rounded-lg p-3 mb-4">
          <p className="text-xs font-semibold text-blue-400 mb-1">Resolution criteria</p>
          <p className="text-xs text-gray-400 leading-relaxed">
            {market.resolutionDetails || `Resolves based on ${market.resolutionSource}`}
          </p>
        </div>

        {!showConfirm ? (
          <div className="space-y-3">
            {/* Outcome selector */}
            <div>
              <p className="text-xs text-gray-400 mb-2 font-medium">Select outcome:</p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setOutcome('yes')}
                  className={cn(
                    'py-3 rounded-xl text-sm font-bold transition-all border',
                    outcome === 'yes'
                      ? 'bg-green-500/15 border-green-500/40 text-green-400'
                      : 'bg-gray-800 border-gray-700 text-gray-400 hover:border-green-500/20'
                  )}
                >
                  ✓ YES Wins
                </button>
                <button
                  onClick={() => setOutcome('no')}
                  className={cn(
                    'py-3 rounded-xl text-sm font-bold transition-all border',
                    outcome === 'no'
                      ? 'bg-red-500/15 border-red-500/40 text-red-400'
                      : 'bg-gray-800 border-gray-700 text-gray-400 hover:border-red-500/20'
                  )}
                >
                  ✗ NO Wins
                </button>
              </div>
            </div>

            {/* Payout preview */}
            <div className="bg-gray-800/60 rounded-lg p-3 space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="text-gray-400 flex items-center gap-1"><Users size={11} /> Estimated winners</span>
                <span className="text-white font-medium">~{Math.round(market.volume / 180)} traders</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400 flex items-center gap-1"><DollarSign size={11} /> Total payout pool</span>
                <span className="text-white font-medium">${(market.volume * 0.99).toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400 flex items-center gap-1"><Zap size={11} /> Platform fee (1%)</span>
                <span className="text-yellow-400 font-medium">${(market.volume * 0.01).toLocaleString()}</span>
              </div>
            </div>

            <button
              onClick={() => setShowConfirm(true)}
              className="w-full py-3 bg-[#f5a623]/10 border border-[#f5a623]/20 text-[#f5a623] rounded-xl text-sm font-bold hover:bg-[#f5a623]/20 transition-colors"
            >
              Resolve Market →
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="bg-red-500/5 border border-red-500/20 rounded-lg p-3 flex items-start gap-2">
              <AlertTriangle size={16} className="text-red-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-bold text-white">Confirm resolution</p>
                <p className="text-xs text-gray-400 mt-1">
                  You are resolving <span className="text-white font-medium">"{market.title}"</span> as{' '}
                  <span className={cn('font-bold', outcome === 'yes' ? 'text-green-400' : 'text-red-400')}>
                    {outcome.toUpperCase()}
                  </span>.{' '}
                  This will trigger <span className="text-white font-medium">${(market.volume * 0.99).toLocaleString()}</span> in payouts.
                  <br /><br />
                  <span className="text-red-400">This action cannot be undone.</span>
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={handleResolve}
                disabled={state === 'processing'}
                className={cn(
                  'flex-1 py-3 rounded-xl text-sm font-bold transition-all',
                  outcome === 'yes'
                    ? 'bg-green-500 hover:bg-green-400 text-black'
                    : 'bg-red-500 hover:bg-red-400 text-white',
                  state === 'processing' && 'opacity-60 cursor-not-allowed'
                )}
              >
                {state === 'processing' ? '⏳ Processing payouts...' : `Confirm: ${outcome.toUpperCase()} wins`}
              </button>
              <button
                onClick={() => setShowConfirm(false)}
                className="px-4 py-3 bg-gray-800 text-gray-400 rounded-xl text-sm hover:bg-gray-700 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function ResolvePage() {
  const [resolvedMarkets, setResolvedMarkets] = useState<ResolvedMarket[]>([]);

  async function handleResolve(id: string, outcome: ResolveOutcome) {
    await new Promise(r => setTimeout(r, 2000)); // Simulate blockchain tx
    const market = markets.find(m => m.id === id)!;
    setResolvedMarkets(prev => [...prev, {
      id,
      outcome,
      payoutTotal: Math.round(market.volume * 0.99),
      winnersCount: Math.round(market.volume / 180),
      resolvedAt: new Date().toISOString(),
    }]);
  }

  const pendingResolution = RESOLVABLE.filter(m => !resolvedMarkets.find(r => r.id === m.id));
  const totalPayouts = resolvedMarkets.reduce((a, r) => a + r.payoutTotal, 0);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">

      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <Link href="/admin" className="p-2 bg-gray-800 rounded-lg hover:bg-gray-700 transition-colors">
          <ChevronLeft size={16} className="text-gray-400" />
        </Link>
        <div>
          <h1 className="text-xl font-bold text-white">Market Resolution</h1>
          <p className="text-sm text-gray-400">Resolve expired markets and trigger winner payouts</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 text-center">
          <div className="text-2xl font-bold text-yellow-400">{pendingResolution.length}</div>
          <div className="text-xs text-gray-500">Pending resolution</div>
        </div>
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 text-center">
          <div className="text-2xl font-bold text-green-400">{resolvedMarkets.length}</div>
          <div className="text-xs text-gray-500">Resolved today</div>
        </div>
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 text-center">
          <div className="text-2xl font-bold text-[#00d4aa]">${(totalPayouts / 1000).toFixed(0)}K</div>
          <div className="text-xs text-gray-500">Total payouts sent</div>
        </div>
      </div>

      {/* How resolution works */}
      <div className="bg-blue-500/5 border border-blue-500/20 rounded-xl p-4 mb-6">
        <p className="text-sm font-bold text-blue-400 mb-2 flex items-center gap-2">
          <Shield size={14} /> How resolution works
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-gray-400">
          <div className="flex gap-2">
            <span className="text-[#00d4aa] font-bold shrink-0">1.</span>
            Admin verifies outcome against resolution source (Reuters, INEC, CAF, etc.)
          </div>
          <div className="flex gap-2">
            <span className="text-[#00d4aa] font-bold shrink-0">2.</span>
            Select YES or NO, confirm — smart contract executes payouts automatically
          </div>
          <div className="flex gap-2">
            <span className="text-[#00d4aa] font-bold shrink-0">3.</span>
            Winners receive USDC instantly. Losers' stakes go to winner pool (1% platform fee)
          </div>
        </div>
      </div>

      {/* Resolved markets */}
      {resolvedMarkets.length > 0 && (
        <div className="mb-6">
          <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wide mb-3">Just Resolved</h2>
          <div className="space-y-2">
            {resolvedMarkets.map(r => {
              const m = markets.find(mkt => mkt.id === r.id)!;
              return <ResolutionCard key={r.id} market={m} onResolve={handleResolve} resolved={r} />;
            })}
          </div>
        </div>
      )}

      {/* Pending markets */}
      <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wide mb-3">
        Pending Resolution ({pendingResolution.length})
      </h2>

      {pendingResolution.length === 0 ? (
        <div className="text-center py-16">
          <CheckCircle size={40} className="text-[#00d4aa] mx-auto mb-3 opacity-40" />
          <p className="text-gray-400 text-sm">All markets have been resolved!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {pendingResolution.map(market => (
            <ResolutionCard key={market.id} market={market} onResolve={handleResolve} />
          ))}
        </div>
      )}
    </div>
  );
}
