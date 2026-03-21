'use client';

import { useState } from 'react';
import { Trophy, TrendingUp, DollarSign, BarChart3, Star, Shield, Users, Globe2, MapPin } from 'lucide-react';
import { cn } from '@/lib/utils';

type Tab = 'traders' | 'creators' | 'countries';

const TOP_TRADERS = [
  { rank: 1, name: 'MarketKing_NG', flag: '🇳🇬', country: 'Nigeria', pnl: 48200, winRate: 84, trades: 312, volume: 1840000, badge: 'Elite Trader' },
  { rank: 2, name: 'PredictorKE', flag: '🇰🇪', country: 'Kenya', pnl: 31700, winRate: 79, trades: 218, volume: 1240000, badge: 'Top 10' },
  { rank: 3, name: 'MacroSight', flag: '🇿🇦', country: 'South Africa', pnl: 27900, winRate: 76, trades: 189, volume: 980000, badge: 'Verified' },
  { rank: 4, name: 'CocoaTrader_GH', flag: '🇬🇭', country: 'Ghana', pnl: 19400, winRate: 72, trades: 145, volume: 820000, badge: null },
  { rank: 5, name: 'AfroCrypto', flag: '🇳🇬', country: 'Nigeria', pnl: 16800, winRate: 71, trades: 203, volume: 760000, badge: null },
  { rank: 6, name: 'PoliticsNG', flag: '🇳🇬', country: 'Nigeria', pnl: 14200, winRate: 68, trades: 94, volume: 640000, badge: null },
  { rank: 7, name: 'EthioPredict', flag: '🇪🇹', country: 'Ethiopia', pnl: 12600, winRate: 67, trades: 78, volume: 580000, badge: null },
  { rank: 8, name: 'SenegalFC', flag: '🇸🇳', country: 'Senegal', pnl: 11300, winRate: 65, trades: 112, volume: 490000, badge: null },
  { rank: 9, name: 'NileWatcher', flag: '🇪🇬', country: 'Egypt', pnl: 9800, winRate: 64, trades: 87, volume: 420000, badge: null },
  { rank: 10, name: 'CryptoAnalyst_KE', flag: '🇰🇪', country: 'Kenya', pnl: 8400, winRate: 62, trades: 156, volume: 380000, badge: null },
];

const TOP_CREATORS = [
  { rank: 1, name: 'Ahmed Hassan', flag: '🇪🇬', country: 'Egypt', markets: 18, totalVolume: 4200000, earnings: 8400, avgVolume: 233333, role: 'verified_creator' },
  { rank: 2, name: 'Kwame Asante', flag: '🇬🇭', country: 'Ghana', markets: 12, totalVolume: 3100000, earnings: 6200, avgVolume: 258333, role: 'verified_creator' },
  { rank: 3, name: 'MacroSight', flag: '🇿🇦', country: 'South Africa', markets: 9, totalVolume: 2800000, earnings: 5600, avgVolume: 311111, role: 'verified_creator' },
  { rank: 4, name: 'CocoaTrader_GH', flag: '🇬🇭', country: 'Ghana', markets: 7, totalVolume: 1900000, earnings: 3800, avgVolume: 271428, role: 'community' },
  { rank: 5, name: 'TechKenya', flag: '🇰🇪', country: 'Kenya', markets: 11, totalVolume: 1600000, earnings: 2400, avgVolume: 145454, role: 'community' },
  { rank: 6, name: 'EnergyWatchNG', flag: '🇳🇬', country: 'Nigeria', markets: 5, totalVolume: 1200000, earnings: 2400, avgVolume: 240000, role: 'verified_creator' },
  { rank: 7, name: 'Biruk_ET', flag: '🇪🇹', country: 'Ethiopia', markets: 4, totalVolume: 840000, earnings: 1680, avgVolume: 210000, role: 'community' },
  { rank: 8, name: 'PetroWatch_NG', flag: '🇳🇬', country: 'Nigeria', markets: 6, totalVolume: 760000, earnings: 1520, avgVolume: 126666, role: 'community' },
];

const COUNTRIES = [
  { rank: 1, name: 'Nigeria', flag: '🇳🇬', traders: 12400, volume: 18200000, markets: 34, topTrader: 'MarketKing_NG' },
  { rank: 2, name: 'Kenya', flag: '🇰🇪', traders: 8900, volume: 11400000, markets: 22, topTrader: 'PredictorKE' },
  { rank: 3, name: 'South Africa', flag: '🇿🇦', traders: 6200, volume: 8800000, markets: 18, topTrader: 'MacroSight' },
  { rank: 4, name: 'Ghana', flag: '🇬🇭', traders: 4100, volume: 6200000, markets: 14, topTrader: 'CocoaTrader_GH' },
  { rank: 5, name: 'Egypt', flag: '🇪🇬', traders: 3800, volume: 5400000, markets: 12, topTrader: 'NileWatcher' },
  { rank: 6, name: 'Ethiopia', flag: '🇪🇹', traders: 1400, volume: 2100000, markets: 8, topTrader: 'EthioPredict' },
  { rank: 7, name: 'Senegal', flag: '🇸🇳', traders: 980, volume: 1400000, markets: 6, topTrader: 'SenegalFC' },
  { rank: 8, name: 'Morocco', flag: '🇲🇦', traders: 840, volume: 1200000, markets: 5, topTrader: 'Maroc_Predict' },
];

function RankBadge({ rank }: { rank: number }) {
  if (rank === 1) return <span className="text-yellow-400 text-lg font-black">🥇</span>;
  if (rank === 2) return <span className="text-gray-300 text-lg font-black">🥈</span>;
  if (rank === 3) return <span className="text-amber-600 text-lg font-black">🥉</span>;
  return <span className="text-gray-500 font-bold text-sm w-8 text-center">#{rank}</span>;
}

function RoleBadge({ role }: { role: string }) {
  if (role === 'verified_creator') return (
    <span className="flex items-center gap-1 text-xs text-yellow-400 bg-yellow-400/10 px-1.5 py-0.5 rounded">
      <Star size={10} /> Verified
    </span>
  );
  return (
    <span className="flex items-center gap-1 text-xs text-purple-400 bg-purple-400/10 px-1.5 py-0.5 rounded">
      <Users size={10} /> Community
    </span>
  );
}

export default function LeaderboardPage() {
  const [tab, setTab] = useState<Tab>('traders');
  const [period, setPeriod] = useState<'all' | '30d' | '7d'>('all');

  const maxPnl = TOP_TRADERS[0].pnl;
  const maxVolume = COUNTRIES[0].volume;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">

      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-1">
          <Trophy size={22} className="text-yellow-400" />
          <h1 className="text-2xl font-bold text-white">Leaderboard</h1>
        </div>
        <p className="text-sm text-gray-400">Africa's top prediction market traders, creators, and countries</p>
      </div>

      {/* Summary stats */}
      <div className="grid grid-cols-3 gap-3 mb-8">
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 text-center">
          <div className="text-2xl font-black text-yellow-400 mb-1">38,400</div>
          <div className="text-xs text-gray-500">Active Traders</div>
        </div>
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 text-center">
          <div className="text-2xl font-black text-[#00d4aa] mb-1">$48.2M</div>
          <div className="text-xs text-gray-500">Total Volume</div>
        </div>
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 text-center">
          <div className="text-2xl font-black text-purple-400 mb-1">34</div>
          <div className="text-xs text-gray-500">Countries</div>
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        {/* Tab switcher */}
        <div className="flex gap-1 bg-gray-900 p-1 rounded-lg border border-gray-800">
          {([
            { value: 'traders', label: '🏆 Traders', icon: TrendingUp },
            { value: 'creators', label: '⚡ Creators', icon: BarChart3 },
            { value: 'countries', label: '🌍 Countries', icon: Globe2 },
          ] as { value: Tab; label: string; icon: React.ElementType }[]).map(t => (
            <button key={t.value} onClick={() => setTab(t.value)}
              className={cn(
                'flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-colors',
                tab === t.value ? 'bg-[#00d4aa] text-black' : 'text-gray-400 hover:text-white'
              )}>
              {t.label}
            </button>
          ))}
        </div>

        {/* Period filter */}
        <div className="flex gap-1 bg-gray-900 p-1 rounded-lg border border-gray-800 ml-auto">
          {(['all', '30d', '7d'] as const).map(p => (
            <button key={p} onClick={() => setPeriod(p)}
              className={cn(
                'px-3 py-1.5 rounded-md text-xs font-medium transition-colors',
                period === p ? 'bg-gray-700 text-white' : 'text-gray-500 hover:text-white'
              )}>
              {p === 'all' ? 'All time' : p}
            </button>
          ))}
        </div>
      </div>

      {/* TRADERS TAB */}
      {tab === 'traders' && (
        <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-800 grid grid-cols-12 gap-2 text-xs text-gray-500 font-medium uppercase tracking-wide">
            <div className="col-span-1">#</div>
            <div className="col-span-4">Trader</div>
            <div className="col-span-2 text-right">P&L</div>
            <div className="col-span-2 text-right">Win Rate</div>
            <div className="col-span-2 text-right">Volume</div>
            <div className="col-span-1 text-right">Trades</div>
          </div>
          <div className="divide-y divide-gray-800">
            {TOP_TRADERS.map(trader => (
              <div key={trader.rank} className={cn(
                'px-4 py-3.5 grid grid-cols-12 gap-2 items-center hover:bg-gray-800/40 transition-colors',
                trader.rank <= 3 && 'bg-yellow-500/3'
              )}>
                <div className="col-span-1 flex justify-center">
                  <RankBadge rank={trader.rank} />
                </div>
                <div className="col-span-4 flex items-center gap-2 min-w-0">
                  <span className="text-lg">{trader.flag}</span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm font-semibold text-white truncate">{trader.name}</span>
                      {trader.badge && (
                        <span className="text-xs text-[#00d4aa] bg-[#00d4aa]/10 px-1.5 py-0.5 rounded shrink-0 hidden sm:block">
                          {trader.badge}
                        </span>
                      )}
                    </div>
                    <span className="text-xs text-gray-500">{trader.country}</span>
                  </div>
                </div>
                <div className="col-span-2 text-right">
                  <span className="text-sm font-bold text-green-400">+${(trader.pnl / 1000).toFixed(1)}K</span>
                  {/* Mini bar */}
                  <div className="h-1 bg-gray-800 rounded-full mt-1 ml-auto" style={{ width: '60px' }}>
                    <div className="h-full bg-green-500/60 rounded-full" style={{ width: `${(trader.pnl / maxPnl) * 100}%` }} />
                  </div>
                </div>
                <div className="col-span-2 text-right">
                  <span className={cn(
                    'text-sm font-bold',
                    trader.winRate >= 75 ? 'text-green-400' : trader.winRate >= 65 ? 'text-yellow-400' : 'text-gray-300'
                  )}>
                    {trader.winRate}%
                  </span>
                </div>
                <div className="col-span-2 text-right text-sm text-gray-300">
                  ${(trader.volume / 1000000).toFixed(1)}M
                </div>
                <div className="col-span-1 text-right text-sm text-gray-400">
                  {trader.trades}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* CREATORS TAB */}
      {tab === 'creators' && (
        <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-800 grid grid-cols-12 gap-2 text-xs text-gray-500 font-medium uppercase tracking-wide">
            <div className="col-span-1">#</div>
            <div className="col-span-4">Creator</div>
            <div className="col-span-2 text-right">Markets</div>
            <div className="col-span-2 text-right">Total Vol</div>
            <div className="col-span-2 text-right">Earnings</div>
            <div className="col-span-1 text-right">Avg Vol</div>
          </div>
          <div className="divide-y divide-gray-800">
            {TOP_CREATORS.map(creator => (
              <div key={creator.rank} className="px-4 py-3.5 grid grid-cols-12 gap-2 items-center hover:bg-gray-800/40 transition-colors">
                <div className="col-span-1 flex justify-center">
                  <RankBadge rank={creator.rank} />
                </div>
                <div className="col-span-4 flex items-center gap-2 min-w-0">
                  <span className="text-lg">{creator.flag}</span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 mb-0.5">
                      <span className="text-sm font-semibold text-white truncate">{creator.name}</span>
                    </div>
                    <RoleBadge role={creator.role} />
                  </div>
                </div>
                <div className="col-span-2 text-right">
                  <span className="text-sm font-bold text-white">{creator.markets}</span>
                  <div className="text-xs text-gray-500">markets</div>
                </div>
                <div className="col-span-2 text-right">
                  <span className="text-sm font-bold text-blue-400">${(creator.totalVolume / 1000000).toFixed(1)}M</span>
                </div>
                <div className="col-span-2 text-right">
                  <span className="text-sm font-bold text-[#00d4aa]">${creator.earnings.toLocaleString()}</span>
                  <div className="text-xs text-gray-500">USDC</div>
                </div>
                <div className="col-span-1 text-right text-xs text-gray-400">
                  ${(creator.avgVolume / 1000).toFixed(0)}K
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* COUNTRIES TAB */}
      {tab === 'countries' && (
        <div className="space-y-3">
          {COUNTRIES.map(country => (
            <div key={country.rank} className="bg-gray-900 border border-gray-800 rounded-xl p-4">
              <div className="flex items-center gap-3 mb-3">
                <RankBadge rank={country.rank} />
                <span className="text-2xl">{country.flag}</span>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-bold text-white">{country.name}</h3>
                    <span className="text-sm font-bold text-[#00d4aa]">${(country.volume / 1000000).toFixed(1)}M vol</span>
                  </div>
                  <div className="text-xs text-gray-500">Top trader: {country.topTrader}</div>
                </div>
              </div>
              <div className="h-2 bg-gray-800 rounded-full overflow-hidden mb-3">
                <div
                  className="h-full bg-gradient-to-r from-[#00d4aa] to-[#f5a623] rounded-full"
                  style={{ width: `${(country.volume / maxVolume) * 100}%` }}
                />
              </div>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div>
                  <div className="text-sm font-bold text-white">{country.traders.toLocaleString()}</div>
                  <div className="text-xs text-gray-500">Traders</div>
                </div>
                <div>
                  <div className="text-sm font-bold text-white">{country.markets}</div>
                  <div className="text-xs text-gray-500">Markets</div>
                </div>
                <div>
                  <div className="text-sm font-bold text-white">
                    {country.rank === 1 ? '🥇' : country.rank === 2 ? '🥈' : country.rank === 3 ? '🥉' : `#${country.rank}`}
                  </div>
                  <div className="text-xs text-gray-500">Africa rank</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* How to climb */}
      <div className="mt-8 bg-gradient-to-r from-[#00d4aa]/5 to-[#f5a623]/5 border border-[#00d4aa]/20 rounded-xl p-5">
        <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
          <TrendingUp size={15} className="text-[#00d4aa]" /> How to climb the leaderboard
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-gray-400">
          <div className="flex gap-2">
            <span className="text-[#00d4aa] font-bold shrink-0">1.</span>
            Trade on more markets — every winning trade increases your rank score
          </div>
          <div className="flex gap-2">
            <span className="text-[#00d4aa] font-bold shrink-0">2.</span>
            Create popular markets — high-volume markets earn you creator XP
          </div>
          <div className="flex gap-2">
            <span className="text-[#00d4aa] font-bold shrink-0">3.</span>
            Apply for Verified Creator status to unlock boosted visibility
          </div>
        </div>
      </div>
    </div>
  );
}
