'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Clock, TrendingUp, Users, Info, Share2, BookmarkPlus, ChevronDown, ChevronUp } from 'lucide-react';
import { markets } from '@/lib/data';
import { formatCurrency, formatDate, daysUntil, getLocalCurrencyAmount } from '@/lib/utils';
import { cn } from '@/lib/utils';

const CURRENCIES = [
  { code: 'NGN', symbol: '₦', label: 'Nigerian Naira', flag: '🇳🇬' },
  { code: 'KES', symbol: 'KSh', label: 'Kenyan Shilling', flag: '🇰🇪' },
  { code: 'ZAR', symbol: 'R', label: 'South African Rand', flag: '🇿🇦' },
  { code: 'GHS', symbol: 'GH₵', label: 'Ghanaian Cedi', flag: '🇬🇭' },
  { code: 'USD', symbol: '$', label: 'US Dollar (USDC)', flag: '🇺🇸' },
];

const ORDERBOOK_BIDS = [
  { price: 0.52, size: 4200 },
  { price: 0.51, size: 8100 },
  { price: 0.50, size: 12400 },
  { price: 0.49, size: 6800 },
  { price: 0.48, size: 3200 },
];
const ORDERBOOK_ASKS = [
  { price: 0.55, size: 3100 },
  { price: 0.56, size: 7200 },
  { price: 0.57, size: 5600 },
  { price: 0.58, size: 9800 },
  { price: 0.59, size: 2400 },
];

export default function MarketPage() {
  const { id } = useParams();
  const market = markets.find(m => m.id === id);

  const [outcome, setOutcome] = useState<'yes' | 'no'>('yes');
  const [amount, setAmount] = useState('');
  const [currency, setCurrency] = useState('USD');
  const [showOrderbook, setShowOrderbook] = useState(false);
  const [activeTab, setActiveTab] = useState<'trade' | 'activity' | 'resolution'>('trade');

  if (!market) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <p className="text-gray-400">Market not found</p>
        <Link href="/markets" className="text-[#00d4aa] mt-4 inline-block hover:underline">← Back to markets</Link>
      </div>
    );
  }

  const price = outcome === 'yes' ? market.yesPrice : market.noPrice;
  const amountNum = parseFloat(amount) || 0;
  const shares = amountNum > 0 ? (amountNum / price).toFixed(0) : '0';
  const potentialPayout = amountNum > 0 ? (parseFloat(shares) * 1).toFixed(2) : '0.00';
  const potentialProfit = amountNum > 0 ? (parseFloat(potentialPayout) - amountNum).toFixed(2) : '0.00';
  const days = daysUntil(market.endDate);

  const localAmount = amountNum > 0 ? getLocalCurrencyAmount(amountNum, currency === 'USD' ? 'NGN' : currency) : null;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      {/* Back nav */}
      <Link href="/markets" className="inline-flex items-center gap-1.5 text-sm text-gray-400 hover:text-white mb-6 transition-colors">
        <ArrowLeft size={16} />
        Back to Markets
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Market Info */}
        <div className="lg:col-span-2 space-y-4">
          {/* Market header */}
          <div className="bg-[#111827] border border-gray-800 rounded-xl p-5">
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span className="text-xl">{market.countryFlag}</span>
              <span className="text-sm text-gray-400">{market.country}</span>
              <span className="text-gray-600">·</span>
              <span className={cn(
                'text-xs px-2 py-0.5 rounded-full font-medium',
                market.status === 'live' ? 'bg-green-400/10 text-green-400' : 'bg-gray-700 text-gray-400'
              )}>
                {market.status === 'live' ? '🟢 Live' : market.status}
              </span>
              <div className="ml-auto flex items-center gap-2">
                <button className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 transition-colors">
                  <BookmarkPlus size={16} />
                </button>
                <button className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 transition-colors">
                  <Share2 size={16} />
                </button>
              </div>
            </div>

            <h1 className="text-xl font-bold text-white mb-3">{market.title}</h1>
            <p className="text-sm text-gray-400 leading-relaxed mb-4">{market.description}</p>

            <div className="flex flex-wrap gap-2">
              {market.tags.map(tag => (
                <span key={tag} className="text-xs bg-gray-800 text-gray-400 px-2 py-0.5 rounded-full">
                  #{tag}
                </span>
              ))}
            </div>
          </div>

          {/* Probability display */}
          <div className="bg-[#111827] border border-gray-800 rounded-xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-gray-300">Current Probability</h3>
              <span className="text-xs text-gray-500">Last updated: live</span>
            </div>

            <div className="flex items-end gap-6 mb-4">
              <div>
                <p className="text-4xl font-black text-green-400">{Math.round(market.yesPrice * 100)}%</p>
                <p className="text-sm text-gray-400">Chance of YES</p>
              </div>
              <div className="text-gray-600 text-2xl pb-1">/</div>
              <div>
                <p className="text-4xl font-black text-red-400">{Math.round(market.noPrice * 100)}%</p>
                <p className="text-sm text-gray-400">Chance of NO</p>
              </div>
            </div>

            {/* Probability bar */}
            <div className="h-3 bg-gray-800 rounded-full overflow-hidden mb-3">
              <div
                className="h-full bg-gradient-to-r from-green-500 to-green-400 rounded-full"
                style={{ width: `${Math.round(market.yesPrice * 100)}%` }}
              />
            </div>
            <div className="flex justify-between text-xs text-gray-500">
              <span>YES {Math.round(market.yesPrice * 100)}¢</span>
              <span>NO {Math.round(market.noPrice * 100)}¢</span>
            </div>
          </div>

          {/* Stats grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: 'Volume', value: formatCurrency(market.volume), icon: TrendingUp },
              { label: 'Liquidity', value: formatCurrency(market.liquidity), icon: TrendingUp },
              { label: 'Traders', value: `${Math.round(market.volume / 47).toLocaleString()}`, icon: Users },
              { label: 'Ends', value: days > 0 ? `${days}d` : 'Today', icon: Clock },
            ].map(stat => (
              <div key={stat.label} className="bg-[#111827] border border-gray-800 rounded-xl p-3">
                <p className="text-xs text-gray-500 mb-1">{stat.label}</p>
                <p className="text-base font-bold text-white">{stat.value}</p>
              </div>
            ))}
          </div>

          {/* Tabs */}
          <div className="bg-[#111827] border border-gray-800 rounded-xl overflow-hidden">
            <div className="flex border-b border-gray-800">
              {(['trade', 'activity', 'resolution'] as const).map(tab => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={cn(
                    'flex-1 py-3 text-sm font-medium capitalize transition-colors',
                    activeTab === tab ? 'text-white border-b-2 border-[#00d4aa]' : 'text-gray-400 hover:text-white'
                  )}
                >
                  {tab}
                </button>
              ))}
            </div>

            <div className="p-5">
              {activeTab === 'trade' && (
                <div className="space-y-4">
                  <p className="text-sm text-gray-400">Recent trades</p>
                  {[
                    { user: '0x7f2e...3a1b', action: 'Bought YES', amount: '$240', price: '54¢', time: '2m ago' },
                    { user: '0x9c1f...8d4e', action: 'Bought NO', amount: '$120', price: '46¢', time: '5m ago' },
                    { user: '0x3b8a...2f9c', action: 'Bought YES', amount: '$580', price: '53¢', time: '12m ago' },
                    { user: '0x1d6c...7e5a', action: 'Bought YES', amount: '$95', price: '52¢', time: '18m ago' },
                    { user: '0x5e4b...9c2d', action: 'Bought NO', amount: '$340', price: '47¢', time: '31m ago' },
                  ].map((trade, i) => (
                    <div key={i} className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-gray-700 text-xs flex items-center justify-center">
                          {trade.user.slice(2, 4)}
                        </div>
                        <span className="text-gray-400">{trade.user}</span>
                        <span className={trade.action.includes('YES') ? 'text-green-400' : 'text-red-400'}>
                          {trade.action}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 text-right">
                        <span className="text-white font-medium">{trade.amount}</span>
                        <span className="text-gray-500">@ {trade.price}</span>
                        <span className="text-gray-600 text-xs">{trade.time}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === 'activity' && (
                <div className="space-y-3">
                  <p className="text-sm text-gray-400">Price history (last 7 days)</p>
                  <div className="space-y-2">
                    {[
                      { date: 'Mar 9', yes: 48, no: 52 },
                      { date: 'Mar 10', yes: 50, no: 50 },
                      { date: 'Mar 11', yes: 51, no: 49 },
                      { date: 'Mar 12', yes: 53, no: 47 },
                      { date: 'Mar 13', yes: 52, no: 48 },
                      { date: 'Mar 14', yes: 53, no: 47 },
                      { date: 'Mar 15', yes: 54, no: 46 },
                    ].map(row => (
                      <div key={row.date} className="flex items-center gap-3 text-sm">
                        <span className="text-gray-500 w-12">{row.date}</span>
                        <div className="flex-1 h-2 bg-gray-800 rounded-full overflow-hidden">
                          <div className="h-full bg-green-500/60 rounded-full" style={{ width: `${row.yes}%` }} />
                        </div>
                        <span className="text-green-400 w-8">{row.yes}¢</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'resolution' && (
                <div className="space-y-3">
                  <div className="flex items-start gap-2 p-3 bg-blue-500/5 border border-blue-500/20 rounded-lg">
                    <Info size={16} className="text-blue-400 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-sm font-medium text-white mb-1">How this market resolves</p>
                      <p className="text-xs text-gray-400 leading-relaxed">
                        This market will resolve YES if official election results confirm APC wins the 2027 Nigerian Presidential Election. Resolution uses a combination of community reporters, verified journalists, and on-chain UMA oracle verification.
                      </p>
                    </div>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white mb-2">Resolution Sources</p>
                    <ul className="space-y-1.5">
                      {['INEC official results portal', 'Reuters Africa bureau', 'PanaMarket community reporters (Nigeria)', 'UMA Optimistic Oracle'].map(s => (
                        <li key={s} className="text-xs text-gray-400 flex items-center gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#00d4aa]" />
                          {s}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <p className="text-xs text-gray-500">Market ends: {formatDate(market.endDate)}</p>
                </div>
              )}
            </div>
          </div>

          {/* Order Book */}
          <div className="bg-[#111827] border border-gray-800 rounded-xl overflow-hidden">
            <button
              onClick={() => setShowOrderbook(!showOrderbook)}
              className="w-full flex items-center justify-between p-4 text-sm font-semibold text-white hover:bg-gray-800/50 transition-colors"
            >
              Order Book
              {showOrderbook ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </button>
            {showOrderbook && (
              <div className="px-4 pb-4 grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-green-400 mb-2 font-medium">YES Bids</p>
                  {ORDERBOOK_BIDS.map(b => (
                    <div key={b.price} className="flex justify-between text-xs py-0.5">
                      <span className="text-green-400">{Math.round(b.price * 100)}¢</span>
                      <span className="text-gray-400">${b.size.toLocaleString()}</span>
                    </div>
                  ))}
                </div>
                <div>
                  <p className="text-xs text-red-400 mb-2 font-medium">NO Asks</p>
                  {ORDERBOOK_ASKS.map(a => (
                    <div key={a.price} className="flex justify-between text-xs py-0.5">
                      <span className="text-red-400">{Math.round(a.price * 100)}¢</span>
                      <span className="text-gray-400">${a.size.toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right: Trade Panel */}
        <div className="space-y-4">
          <div className="bg-[#111827] border border-gray-800 rounded-xl overflow-hidden sticky top-20">
            {/* Yes/No toggle */}
            <div className="grid grid-cols-2">
              <button
                onClick={() => setOutcome('yes')}
                className={cn(
                  'py-3.5 text-sm font-bold transition-colors',
                  outcome === 'yes'
                    ? 'bg-green-500/15 text-green-400 border-b-2 border-green-400'
                    : 'text-gray-400 hover:text-white border-b border-gray-800'
                )}
              >
                BUY YES · {Math.round(market.yesPrice * 100)}¢
              </button>
              <button
                onClick={() => setOutcome('no')}
                className={cn(
                  'py-3.5 text-sm font-bold transition-colors',
                  outcome === 'no'
                    ? 'bg-red-500/15 text-red-400 border-b-2 border-red-400'
                    : 'text-gray-400 hover:text-white border-b border-gray-800'
                )}
              >
                BUY NO · {Math.round(market.noPrice * 100)}¢
              </button>
            </div>

            <div className="p-4 space-y-4">
              {/* Currency selector */}
              <div>
                <label className="text-xs text-gray-400 block mb-1.5">Pay with</label>
                <div className="flex gap-1.5 flex-wrap">
                  {CURRENCIES.map(c => (
                    <button
                      key={c.code}
                      onClick={() => setCurrency(c.code)}
                      className={cn(
                        'flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium border transition-colors',
                        currency === c.code
                          ? 'bg-[#00d4aa]/10 border-[#00d4aa]/40 text-[#00d4aa]'
                          : 'border-gray-700 text-gray-400 hover:border-gray-500'
                      )}
                    >
                      <span>{c.flag}</span>
                      {c.code}
                    </button>
                  ))}
                </div>
              </div>

              {/* Amount input */}
              <div>
                <label className="text-xs text-gray-400 block mb-1.5">Amount (USDC)</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">$</span>
                  <input
                    type="number"
                    placeholder="0.00"
                    value={amount}
                    onChange={e => setAmount(e.target.value)}
                    className="w-full pl-7 pr-3 py-3 bg-gray-900 border border-gray-700 rounded-xl text-white text-base focus:outline-none focus:border-[#00d4aa] transition-colors"
                  />
                </div>
                {/* Quick amounts */}
                <div className="flex gap-1.5 mt-2">
                  {['5', '10', '25', '50', '100'].map(v => (
                    <button
                      key={v}
                      onClick={() => setAmount(v)}
                      className="flex-1 py-1 text-xs bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-lg transition-colors"
                    >
                      ${v}
                    </button>
                  ))}
                </div>
                {localAmount && currency !== 'USD' && (
                  <p className="text-xs text-gray-500 mt-1.5">≈ {localAmount}</p>
                )}
              </div>

              {/* Trade summary */}
              {amountNum > 0 && (
                <div className="bg-gray-900/50 rounded-xl p-3 space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Shares</span>
                    <span className="text-white font-medium">{shares} {outcome.toUpperCase()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Price per share</span>
                    <span className="text-white">{Math.round(price * 100)}¢</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Potential payout</span>
                    <span className="text-white font-medium">${potentialPayout}</span>
                  </div>
                  <div className="flex justify-between border-t border-gray-700 pt-2">
                    <span className="text-gray-400">Potential profit</span>
                    <span className={parseFloat(potentialProfit) >= 0 ? 'text-green-400 font-semibold' : 'text-red-400'}>
                      +${potentialProfit}
                    </span>
                  </div>
                </div>
              )}

              {/* Buy button */}
              <button
                className={cn(
                  'w-full py-3.5 rounded-xl font-bold text-sm transition-all',
                  outcome === 'yes'
                    ? 'bg-green-500 hover:bg-green-400 text-black'
                    : 'bg-red-500 hover:bg-red-400 text-white',
                  !amountNum && 'opacity-50 cursor-not-allowed'
                )}
                disabled={!amountNum}
              >
                {amountNum ? `Buy ${outcome.toUpperCase()} for $${amountNum}` : `Enter amount to trade`}
              </button>

              {/* Mobile Money shortcut */}
              <div className="text-center">
                <p className="text-xs text-gray-500">No USDC?</p>
                <Link href="/deposit" className="text-xs text-[#00d4aa] hover:underline">
                  Deposit via M-Pesa / MTN MoMo →
                </Link>
              </div>
            </div>
          </div>

          {/* Balance card */}
          <div className="bg-[#111827] border border-gray-800 rounded-xl p-4">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-xs text-gray-400">Your Balance</p>
                <p className="text-lg font-bold text-white">$248.50 <span className="text-xs text-gray-500">USDC</span></p>
              </div>
              <Link href="/deposit" className="text-xs px-3 py-1.5 bg-[#00d4aa]/10 text-[#00d4aa] border border-[#00d4aa]/20 rounded-lg hover:bg-[#00d4aa]/20 transition-colors">
                + Add Funds
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
