'use client';

import Link from 'next/link';
import { Clock, TrendingUp, Shield, Star, Users } from 'lucide-react';
import { Market } from '@/lib/types';
import { formatCurrency, daysUntil, categoryColors, categoryLabels } from '@/lib/utils-exports';
import { cn } from '@/lib/utils';

function CreatorBadge({ role }: { role: Market['creatorRole'] }) {
  if (role === 'platform') return (
    <span className="flex items-center gap-0.5 text-[10px] text-[#00d4aa] font-semibold">
      <Shield size={9} /> Verified
    </span>
  );
  if (role === 'verified_creator') return (
    <span className="flex items-center gap-0.5 text-[10px] text-yellow-400 font-semibold">
      <Star size={9} /> Creator
    </span>
  );
  return (
    <span className="flex items-center gap-0.5 text-[10px] text-blue-400 font-semibold">
      <Users size={9} /> Community
    </span>
  );
}

interface MarketCardProps {
  market: Market;
  compact?: boolean;
}

export default function MarketCard({ market, compact = false }: MarketCardProps) {
  const days = daysUntil(market.endDate);
  const yesPercent = Math.round(market.yesPrice * 100);
  const noPercent = 100 - yesPercent;

  return (
    <Link href={`/market/${market.id}`}>
      <div className={cn(
        'market-card bg-[#111827] border border-gray-800 rounded-xl overflow-hidden cursor-pointer',
        compact ? 'p-3' : 'p-4'
      )}>
        {/* Header */}
        <div className="flex items-start justify-between gap-2 mb-3">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-base">{market.countryFlag}</span>
            <span className={cn(
              'text-xs px-2 py-0.5 rounded-full font-medium',
              categoryColors[market.category] || 'text-gray-400 bg-gray-400/10'
            )}>
              {categoryLabels[market.category] || market.category}
            </span>
            {/* Scope badge */}
            <span className={cn(
              'text-[10px] px-1.5 py-0.5 rounded-full font-medium border',
              market.scope === 'local'
                ? 'text-[#00d4aa] border-[#00d4aa]/20 bg-[#00d4aa]/5'
                : 'text-blue-400 border-blue-400/20 bg-blue-400/5'
            )}>
              {market.scope === 'local' ? '📍 Africa' : '🌐 Global'}
            </span>
            {market.status === 'live' && (
              <span className="flex items-center gap-1 text-[10px] text-green-400">
                <span className="w-1.5 h-1.5 rounded-full bg-green-400 pulse-live" />
                Live
              </span>
            )}
            {market.status === 'resolved' && (
              <span className="text-[10px] text-gray-400 bg-gray-800 px-1.5 py-0.5 rounded-full">
                Resolved
              </span>
            )}
          </div>
          {!compact && (
            <div className="text-right shrink-0">
              <p className="text-[10px] text-gray-500">Volume</p>
              <p className="text-sm font-semibold text-white">{formatCurrency(market.volume)}</p>
            </div>
          )}
        </div>

        {/* Title */}
        <h3 className={cn(
          'font-semibold text-white leading-snug mb-3',
          compact ? 'text-sm line-clamp-2' : 'text-base line-clamp-2'
        )}>
          {market.title}
        </h3>

        {/* Probability bar */}
        <div className="mb-3">
          <div className="flex justify-between text-xs mb-1">
            <span className="text-green-400 font-semibold">Yes {yesPercent}%</span>
            <span className="text-red-400 font-semibold">No {noPercent}%</span>
          </div>
          <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-green-500 to-green-400 rounded-full progress-bar"
              style={{ width: `${yesPercent}%` }}
            />
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between text-xs text-gray-500">
          <div className="flex items-center gap-2">
            <span className="flex items-center gap-1">
              <TrendingUp size={11} />
              {formatCurrency(market.liquidity)}
            </span>
            <CreatorBadge role={market.creatorRole} />
          </div>
          <span className={cn(
            'flex items-center gap-1',
            days <= 7 ? 'text-orange-400' : 'text-gray-600'
          )}>
            <Clock size={11} />
            {market.status === 'resolved' ? 'Ended' : days === 0 ? 'Today' : `${days}d`}
          </span>
        </div>

        {/* Resolved banner */}
        {market.status === 'resolved' && market.resolvedOutcome && (
          <div className={cn(
            'mt-3 px-3 py-1.5 rounded-lg text-xs font-semibold text-center',
            market.resolvedOutcome === 'yes'
              ? 'bg-green-500/10 text-green-400 border border-green-500/20'
              : 'bg-red-500/10 text-red-400 border border-red-500/20'
          )}>
            Resolved: {market.resolvedOutcome.toUpperCase()}
          </div>
        )}
      </div>
    </Link>
  );
}
