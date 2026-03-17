'use client';

import { useState, useMemo } from 'react';
import { Search, SlidersHorizontal, TrendingUp, X, MapPin, Globe2, Shield, Users, Star } from 'lucide-react';
import MarketCard from '@/components/ui/MarketCard';
import { markets, platformStats } from '@/lib/data';
import { MarketCategory, MarketScope } from '@/lib/types';
import { cn } from '@/lib/utils';

const CATEGORIES: { value: MarketCategory | 'all'; label: string; emoji: string }[] = [
  { value: 'all', label: 'All', emoji: '🌍' },
  { value: 'elections', label: 'Elections', emoji: '🗳️' },
  { value: 'sports', label: 'Sports', emoji: '⚽' },
  { value: 'economics', label: 'Economics', emoji: '📈' },
  { value: 'agriculture', label: 'Agriculture', emoji: '🌾' },
  { value: 'technology', label: 'Technology', emoji: '📱' },
  { value: 'politics', label: 'Politics', emoji: '🏛️' },
  { value: 'crypto', label: 'Crypto', emoji: '₿' },
  { value: 'entertainment', label: 'Entertainment', emoji: '🎭' },
];

const SORT_OPTIONS = [
  { value: 'volume', label: 'Highest Volume' },
  { value: 'newest', label: 'Newest' },
  { value: 'ending', label: 'Ending Soon' },
  { value: 'liquidity', label: 'Most Liquid' },
];

const CREATOR_FILTERS = [
  { value: 'all', label: 'All Creators' },
  { value: 'platform', label: '✓ Platform Verified' },
  { value: 'verified_creator', label: '🏅 Verified Creators' },
  { value: 'community', label: '👥 Community' },
];

export default function MarketsPage() {
  const [scope, setScope] = useState<MarketScope | 'all'>('all');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<MarketCategory | 'all'>('all');
  const [creatorFilter, setCreatorFilter] = useState('all');
  const [sort, setSort] = useState('volume');
  const [showFilters, setShowFilters] = useState(false);

  const localCount = markets.filter(m => m.scope === 'local' && m.status === 'live').length;
  const intlCount = markets.filter(m => m.scope === 'international' && m.status === 'live').length;

  const filtered = useMemo(() => {
    let result = markets.filter(m => {
      if (scope !== 'all' && m.scope !== scope) return false;
      if (category !== 'all' && m.category !== category) return false;
      if (creatorFilter !== 'all' && m.creatorRole !== creatorFilter) return false;
      if (search && !m.title.toLowerCase().includes(search.toLowerCase()) &&
          !m.tags.some(t => t.toLowerCase().includes(search.toLowerCase()))) return false;
      return true;
    });
    result.sort((a, b) => {
      if (sort === 'volume') return b.volume - a.volume;
      if (sort === 'liquidity') return b.liquidity - a.liquidity;
      if (sort === 'newest') return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      if (sort === 'ending') return new Date(a.endDate).getTime() - new Date(b.endDate).getTime();
      return 0;
    });
    return result;
  }, [scope, search, category, creatorFilter, sort]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Markets</h1>
          <p className="text-sm text-gray-400 mt-0.5">
            <span className="text-green-400 font-medium">{markets.filter(m => m.status === 'live').length} live</span>
            {' '}·{' '}
            <span className="text-[#00d4aa]">{platformStats.localMarkets} African</span>
            {' '}·{' '}
            <span className="text-blue-400">{platformStats.internationalMarkets} International</span>
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative flex-1 sm:w-64">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search markets..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-9 pr-8 py-2.5 bg-gray-900 border border-gray-700 rounded-xl text-sm text-white placeholder-gray-500 focus:outline-none focus:border-[#00d4aa] transition-colors"
            />
            {search && (
              <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                <X size={13} />
              </button>
            )}
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={cn(
              'p-2.5 rounded-xl border transition-colors',
              showFilters ? 'bg-[#00d4aa]/10 border-[#00d4aa]/40 text-[#00d4aa]' : 'bg-gray-900 border-gray-700 text-gray-400 hover:text-white'
            )}
          >
            <SlidersHorizontal size={17} />
          </button>
        </div>
      </div>

      {/* Local / International Toggle */}
      <div className="flex gap-2 mb-5">
        {[
          { value: 'all', label: '🌍 All Markets', count: markets.filter(m => m.status === 'live').length },
          { value: 'local', label: '📍 African', count: localCount },
          { value: 'international', label: '🌐 International', count: intlCount },
        ].map(tab => (
          <button
            key={tab.value}
            onClick={() => setScope(tab.value as typeof scope)}
            className={cn(
              'flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium border transition-all',
              scope === tab.value
                ? tab.value === 'local'
                  ? 'bg-[#00d4aa] text-black border-[#00d4aa]'
                  : tab.value === 'international'
                  ? 'bg-blue-500 text-white border-blue-500'
                  : 'bg-white text-black border-white'
                : 'bg-gray-900 text-gray-400 border-gray-700 hover:border-gray-500'
            )}
          >
            {tab.label}
            <span className={cn(
              'text-xs px-1.5 py-0.5 rounded-full font-bold',
              scope === tab.value ? 'bg-black/20' : 'bg-gray-800'
            )}>
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* Scope info banner */}
      {scope === 'local' && (
        <div className="bg-[#00d4aa]/5 border border-[#00d4aa]/20 rounded-xl p-3 mb-5 flex items-center gap-3">
          <MapPin size={16} className="text-[#00d4aa] shrink-0" />
          <p className="text-xs text-gray-300">
            <strong className="text-white">African Markets</strong> — Questions about elections, sports, economies, agriculture and technology across 34 African countries.
            Created by PanaMarket, verified journalists, and the community.
          </p>
        </div>
      )}
      {scope === 'international' && (
        <div className="bg-blue-500/5 border border-blue-500/20 rounded-xl p-3 mb-5 flex items-center gap-3">
          <Globe2 size={16} className="text-blue-400 shrink-0" />
          <p className="text-xs text-gray-300">
            <strong className="text-white">International Markets</strong> — Global events including crypto prices, FIFA World Cup, US elections, Fed rates, and more.
          </p>
        </div>
      )}

      {/* Category pills */}
      <div className="flex gap-2 overflow-x-auto pb-2 mb-4 scrollbar-hide">
        {CATEGORIES.map(cat => (
          <button
            key={cat.value}
            onClick={() => setCategory(cat.value)}
            className={cn(
              'flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors shrink-0',
              category === cat.value
                ? 'bg-[#00d4aa] text-black'
                : 'bg-gray-900 text-gray-400 hover:text-white border border-gray-800'
            )}
          >
            <span>{cat.emoji}</span>
            {cat.label}
          </button>
        ))}
      </div>

      {/* Advanced filters */}
      {showFilters && (
        <div className="bg-[#111827] border border-gray-800 rounded-xl p-4 mb-5 grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div>
            <label className="text-xs text-gray-400 mb-1 block">Creator Type</label>
            <div className="space-y-1.5">
              {CREATOR_FILTERS.map(f => (
                <button
                  key={f.value}
                  onClick={() => setCreatorFilter(f.value)}
                  className={cn(
                    'w-full text-left text-xs px-2 py-1.5 rounded-lg transition-colors',
                    creatorFilter === f.value ? 'bg-[#00d4aa]/10 text-[#00d4aa]' : 'text-gray-400 hover:text-white hover:bg-gray-800'
                  )}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="text-xs text-gray-400 mb-1 block">Sort by</label>
            <div className="space-y-1.5">
              {SORT_OPTIONS.map(o => (
                <button
                  key={o.value}
                  onClick={() => setSort(o.value)}
                  className={cn(
                    'w-full text-left text-xs px-2 py-1.5 rounded-lg transition-colors',
                    sort === o.value ? 'bg-[#00d4aa]/10 text-[#00d4aa]' : 'text-gray-400 hover:text-white hover:bg-gray-800'
                  )}
                >
                  {o.label}
                </button>
              ))}
            </div>
          </div>
          <div className="col-span-2 flex items-end">
            <button
              onClick={() => { setCategory('all'); setCreatorFilter('all'); setSort('volume'); setSearch(''); setScope('all'); }}
              className="w-full py-2 text-sm text-gray-400 hover:text-white border border-gray-700 rounded-xl transition-colors"
            >
              Clear All Filters
            </button>
          </div>
        </div>
      )}

      {/* Creator legend */}
      <div className="flex flex-wrap gap-3 mb-4 text-xs text-gray-500">
        <span className="flex items-center gap-1"><Shield size={11} className="text-[#00d4aa]" /> Platform Verified</span>
        <span className="flex items-center gap-1"><Star size={11} className="text-yellow-400" /> Verified Creator</span>
        <span className="flex items-center gap-1"><Users size={11} className="text-blue-400" /> Community</span>
      </div>

      {/* Results count */}
      <div className="flex items-center justify-between mb-4">
        <p className="text-sm text-gray-400">
          {filtered.length} market{filtered.length !== 1 ? 's' : ''} found
        </p>
        <div className="hidden sm:flex items-center gap-1">
          {SORT_OPTIONS.map(o => (
            <button
              key={o.value}
              onClick={() => setSort(o.value)}
              className={cn(
                'text-xs px-2 py-1 rounded-lg transition-colors',
                sort === o.value ? 'bg-gray-700 text-white' : 'text-gray-500 hover:text-white'
              )}
            >
              {o.label}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(market => (
            <MarketCard key={market.id} market={market} />
          ))}
        </div>
      ) : (
        <div className="text-center py-20">
          <TrendingUp size={48} className="mx-auto text-gray-700 mb-4" />
          <p className="text-gray-400">No markets found</p>
          <p className="text-sm text-gray-600 mt-1">Try adjusting filters or create a new market</p>
        </div>
      )}
    </div>
  );
}
