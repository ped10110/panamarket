'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft, Clock, TrendingUp, Users, Info, Share2, BookmarkPlus,
  ChevronDown, ChevronUp, CheckCircle, AlertCircle, Wallet
} from 'lucide-react';
import { markets } from '@/lib/data';
import { formatCurrency, formatDate, daysUntil, getLocalCurrencyAmount } from '@/lib/utils';
import { cn } from '@/lib/utils';
import { useAuth } from '@/context/AuthContext';
import KycGuard from '@/components/ui/KycGuard';

const CURRENCIES = [
  { code: 'NGN', symbol: '₦', flag: '🇳🇬' },
  { code: 'KES', symbol: 'KSh', flag: '🇰🇪' },
  { code: 'ZAR', symbol: 'R', flag: '🇿🇦' },
  { code: 'GHS', symbol: 'GH₵', flag: '🇬🇭' },
  { code: 'USD', symbol: '$', flag: '🇺🇸' },
];

const ORDERBOOK_BIDS = [
  { price: 0.52, size: 4200 }, { price: 0.51, size: 8100 },
  { price: 0.50, size: 12400 }, { price: 0.49, size: 6800 }, { price: 0.48, size: 3200 },
];
const ORDERBOOK_ASKS = [
  { price: 0.55, size: 3100 }, { price: 0.56, size: 7200 },
  { price: 0.57, size: 5600 }, { price: 0.58, size: 9800 }, { price: 0.59, size: 2400 },
];

const RECENT_TRADES = [
  { user: '0x7f2e...3a1b', action: 'Bought YES', amount: '$240', price: '54¢', time: '2m ago' },
  { user: 'Chidi_N', action: 'Bought NO', amount: '$120', price: '46¢', time: '5m ago' },
  { user: '0x3b8a...2f9c', action: 'Bought YES', amount: '$580', price: '53¢', time: '12m ago' },
  { user: 'KenyaFX', action: 'Bought YES', amount: '$95', price: '52¢', time: '18m ago' },
  { user: '0x5e4b...9c2d', action: 'Bought NO', amount: '$340', price: '47¢', time: '31m ago' },
];

type TradeStatus = 'idle' | 'confirming' | 'success' | 'error';

export default function MarketPage() {
  const { id } = useParams();
  const { user, updateBalance } = useAuth();
  const market = markets.find(m => m.id === id);

  const [outcome, setOutcome] = useState<'yes' | 'no'>('yes');
  const [amount, setAmount] = useState('');
  const [currency, setCurrency] = useState('USD');
  const [showOrderbook, setShowOrderbook] = useState(false);
  const [activeTab, setActiveTab] = useState<'trades' | 'history' | 'resolution'>('trades');
  const [tradeStatus, setTradeStatus] = useState<TradeStatus>('idle');
  const [tradeError, setTradeError] = useState('');
  const [recentUserTrades, setRecentUserTrades] = useState<{ outcome: string; amount: number; shares: string; time: string }[]>([]);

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
  const sharesNum = amountNum > 0 ? amountNum / price : 0;
  const shares = sharesNum.toFixed(0);
  const potentialPayout = (sharesNum * 1).toFixed(2);
  const potentialProfit = (sharesNum * 1 - amountNum).toFixed(2);
  const days = daysUntil(market.endDate);
  const localAmount = amountNum > 0 ? getLocalCurrencyAmount(amountNum, currency === 'USD' ? 'NGN' : currency) : null;

  async function handleBuy() {
    if (!user) { setTradeError('Please sign in to trade.'); return; }
    if (!market) return;
    if (!amountNum || amountNum <= 0) return;
    if (amountNum < 1) { setTradeError('Minimum trade is $1.'); return; }
    if (amountNum > user.balance) { setTradeError(`Insufficient balance. You have $${user.balance.toFixed(2)}.`); return; }
    if (market.status !== 'live') { setTradeError('This market is not open for trading.'); return; }

    setTradeStatus('confirming');
    setTradeError('');

    // Simulate 1s network delay
    await new Promise(r => setTimeout(r, 1000));

    updateBalance(-amountNum, {
      type: 'trade_buy',
      amount: -amountNum,
      description: `Bought ${outcome.toUpperCase()} on "${market.title}"`,
      status: 'completed',
    });

    setRecentUserTrades(prev => [{
      outcome: outcome.toUpperCase(),
      amount: amountNum,
      shares,
      time: 'just now',
    }, ...prev]);

    setTradeStatus('success');
    setTimeout(() => {
      setTradeStatus('idle');
      setAmount('');
    }, 3000);
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      <Link href="/markets" className="inline-flex items-center gap-1.5 text-sm text-gray-400 hover:text-white mb-6 transition-colors">
        <ArrowLeft size={16} /> Back to Markets
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Market Info */}
        <div className="lg:col-span-2 space-y-4">

          {/* Header */}
          <div className="bg-[#111827] border border-gray-800 rounded-xl p-5">
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span className="text-xl">{market.countryFlag}</span>
              <span className="text-sm text-gray-400">{market.country}</span>
              <span className="text-gray-600">·</span>
              <span className={cn(
                'text-xs px-2 py-0.5 rounded-full font-medium',
                market.status === 'live' ? 'bg-green-400/10 text-green-400' :
                market.status === 'resolved' ? 'bg-gray-700 text-gray-300' :
                'bg-red-400/10 text-red-400'
              )}>
                {market.status === 'live' ? '🟢 Live' : market.status}
              </span>
              {market.verified && (
                <span className="text-xs bg-[#00d4aa]/10 text-[#00d4aa] border border-[#00d4aa]/20 px-2 py-0.5 rounded-full">
                  ✓ Verified
                </span>
              )}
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
                <span key={tag} className="text-xs bg-gray-800 text-gray-400 px-2 py-0.5 rounded-full">#{tag}</span>
              ))}
            </div>
          </div>

          {/* Resolved banner */}
          {market.status === 'resolved' && (
            <div className={cn(
              'rounded-xl p-4 flex items-center gap-3',
              market.resolvedOutcome === 'yes'
                ? 'bg-green-500/10 border border-green-500/20'
                : 'bg-red-500/10 border border-red-500/20'
            )}>
              <CheckCircle size={20} className={market.resolvedOutcome === 'yes' ? 'text-green-400' : 'text-red-400'} />
              <div>
                <p className="text-sm font-bold text-white">
                  Resolved {market.resolvedOutcome?.toUpperCase()} on {formatDate(market.endDate)}
                </p>
                <p className="text-xs text-gray-400">All winners have been paid out.</p>
              </div>
            </div>
          )}

          {/* Probability */}
          <div className="bg-[#111827] border border-gray-800 rounded-xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-gray-300">Current Probability</h3>
              <span className="text-xs text-gray-500">Live</span>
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
            <div className="h-3 bg-gray-800 rounded-full overflow-hidden mb-2">
              <div className="h-full bg-gradient-to-r from-green-500 to-green-400 rounded-full" style={{ width: `${Math.round(market.yesPrice * 100)}%` }} />
            </div>
            <div className="flex justify-between text-xs text-gray-500">
              <span>YES {Math.round(market.yesPrice * 100)}¢</span>
              <span>NO {Math.round(market.noPrice * 100)}¢</span>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: 'Volume', value: formatCurrency(market.volume), icon: TrendingUp },
              { label: 'Liquidity', value: formatCurrency(market.liquidity), icon: TrendingUp },
              { label: 'Traders', value: Math.round(market.volume / 47).toLocaleString(), icon: Users },
              { label: 'Ends', value: market.status === 'resolved' ? 'Resolved' : days > 0 ? `${days}d` : 'Today', icon: Clock },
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
              {(['trades', 'history', 'resolution'] as const).map(tab => (
                <button key={tab} onClick={() => setActiveTab(tab)}
                  className={cn(
                    'flex-1 py-3 text-sm font-medium capitalize transition-colors',
                    activeTab === tab ? 'text-white border-b-2 border-[#00d4aa]' : 'text-gray-400 hover:text-white'
                  )}
                >
                  {tab === 'trades' ? 'Recent Trades' : tab === 'history' ? 'Price History' : 'Resolution'}
                </button>
              ))}
            </div>
            <div className="p-5">
              {activeTab === 'trades' && (
                <div className="space-y-3">
                  {/* User's own trades at top */}
                  {recentUserTrades.map((t, i) => (
                    <div key={i} className="flex items-center justify-between text-sm bg-[#00d4aa]/5 border border-[#00d4aa]/10 rounded-lg px-3 py-2">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-[#00d4aa] text-black text-xs flex items-center justify-center font-bold">
                          {user?.name.charAt(0)}
                        </div>
                        <span className="text-[#00d4aa] font-medium">You</span>
                        <span className={t.outcome === 'YES' ? 'text-green-400' : 'text-red-400'}>
                          Bought {t.outcome}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 text-right">
                        <span className="text-white font-medium">${t.amount.toFixed(2)}</span>
                        <span className="text-gray-500">{t.shares} shares</span>
                        <span className="text-gray-600 text-xs">{t.time}</span>
                      </div>
                    </div>
                  ))}
                  {RECENT_TRADES.map((trade, i) => (
                    <div key={i} className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-gray-700 text-xs flex items-center justify-center">
                          {trade.user.slice(0, 2)}
                        </div>
                        <span className="text-gray-400">{trade.user}</span>
                        <span className={trade.action.includes('YES') ? 'text-green-400' : 'text-red-400'}>{trade.action}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-white font-medium">{trade.amount}</span>
                        <span className="text-gray-500">@ {trade.price}</span>
                        <span className="text-gray-600 text-xs">{trade.time}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              {activeTab === 'history' && (
                <div className="space-y-2">
                  <p className="text-sm text-gray-400 mb-3">YES price — last 7 days</p>
                  {[
                    { date: 'Mar 13', yes: 50 }, { date: 'Mar 14', yes: 51 },
                    { date: 'Mar 15', yes: 52 }, { date: 'Mar 16', yes: 53 },
                    { date: 'Mar 17', yes: 52 }, { date: 'Mar 18', yes: 53 },
                    { date: 'Mar 19', yes: Math.round(market.yesPrice * 100) },
                  ].map(row => (
                    <div key={row.date} className="flex items-center gap-3 text-sm">
                      <span className="text-gray-500 w-12">{row.date}</span>
                      <div className="flex-1 h-2 bg-gray-800 rounded-full overflow-hidden">
                        <div className="h-full bg-green-500/60 rounded-full transition-all" style={{ width: `${row.yes}%` }} />
                      </div>
                      <span className="text-green-400 w-8 text-xs">{row.yes}¢</span>
                    </div>
                  ))}
                </div>
              )}
              {activeTab === 'resolution' && (
                <div className="space-y-3">
                  <div className="flex items-start gap-2 p-3 bg-blue-500/5 border border-blue-500/20 rounded-lg">
                    <Info size={16} className="text-blue-400 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-sm font-medium text-white mb-1">How this market resolves</p>
                      <p className="text-xs text-gray-400 leading-relaxed">
                        {market.resolutionDetails || `This market resolves based on ${market.resolutionSource}.`}
                      </p>
                    </div>
                  </div>
                  <p className="text-xs text-gray-500">Market ends: {formatDate(market.endDate)}</p>
                </div>
              )}
            </div>
          </div>

          {/* Order Book */}
          <div className="bg-[#111827] border border-gray-800 rounded-xl overflow-hidden">
            <button onClick={() => setShowOrderbook(!showOrderbook)}
              className="w-full flex items-center justify-between p-4 text-sm font-semibold text-white hover:bg-gray-800/50 transition-colors">
              Order Book
              {showOrderbook ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </button>
            {showOrderbook && (
              <div className="px-4 pb-4 grid grid-cols-2 gap-4">
                <div>
                  <div className="flex justify-between text-xs text-gray-500 mb-2 font-medium">
                    <span className="text-green-400">YES Bids</span><span>Size ($)</span>
                  </div>
                  {ORDERBOOK_BIDS.map(b => (
                    <div key={b.price} className="flex justify-between text-xs py-1 border-b border-gray-800/50">
                      <span className="text-green-400">{Math.round(b.price * 100)}¢</span>
                      <span className="text-gray-400">${b.size.toLocaleString()}</span>
                    </div>
                  ))}
                </div>
                <div>
                  <div className="flex justify-between text-xs text-gray-500 mb-2 font-medium">
                    <span className="text-red-400">NO Asks</span><span>Size ($)</span>
                  </div>
                  {ORDERBOOK_ASKS.map(a => (
                    <div key={a.price} className="flex justify-between text-xs py-1 border-b border-gray-800/50">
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
          <KycGuard action="trade">
          <div className="bg-[#111827] border border-gray-800 rounded-xl overflow-hidden sticky top-20">

            {/* YES / NO toggle */}
            <div className="grid grid-cols-2">
              <button onClick={() => { setOutcome('yes'); setTradeStatus('idle'); }}
                className={cn(
                  'py-3.5 text-sm font-bold transition-colors',
                  outcome === 'yes'
                    ? 'bg-green-500/15 text-green-400 border-b-2 border-green-400'
                    : 'text-gray-400 hover:text-white border-b border-gray-800'
                )}>
                BUY YES · {Math.round(market.yesPrice * 100)}¢
              </button>
              <button onClick={() => { setOutcome('no'); setTradeStatus('idle'); }}
                className={cn(
                  'py-3.5 text-sm font-bold transition-colors',
                  outcome === 'no'
                    ? 'bg-red-500/15 text-red-400 border-b-2 border-red-400'
                    : 'text-gray-400 hover:text-white border-b border-gray-800'
                )}>
                BUY NO · {Math.round(market.noPrice * 100)}¢
              </button>
            </div>

            {/* Success state */}
            {tradeStatus === 'success' && (
              <div className="p-4 bg-green-500/10 border-b border-green-500/20 flex items-center gap-3">
                <CheckCircle size={18} className="text-green-400 shrink-0" />
                <div>
                  <p className="text-sm font-bold text-green-400">Trade confirmed!</p>
                  <p className="text-xs text-gray-400">
                    Bought {shares} {outcome.toUpperCase()} shares · Payout if wins: ${potentialPayout}
                  </p>
                </div>
              </div>
            )}

            <div className="p-4 space-y-4">
              {/* Currency selector */}
              <div>
                <label className="text-xs text-gray-400 block mb-1.5">Pay with</label>
                <div className="flex gap-1.5 flex-wrap">
                  {CURRENCIES.map(c => (
                    <button key={c.code} onClick={() => setCurrency(c.code)}
                      className={cn(
                        'flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium border transition-colors',
                        currency === c.code
                          ? 'bg-[#00d4aa]/10 border-[#00d4aa]/40 text-[#00d4aa]'
                          : 'border-gray-700 text-gray-400 hover:border-gray-500'
                      )}>
                      <span>{c.flag}</span>{c.code}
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
                    onChange={e => { setAmount(e.target.value); setTradeStatus('idle'); setTradeError(''); }}
                    className="w-full pl-7 pr-3 py-3 bg-gray-900 border border-gray-700 rounded-xl text-white text-base focus:outline-none focus:border-[#00d4aa] transition-colors"
                  />
                </div>
                <div className="flex gap-1.5 mt-2">
                  {['5', '10', '25', '50', '100'].map(v => (
                    <button key={v} onClick={() => { setAmount(v); setTradeStatus('idle'); setTradeError(''); }}
                      className="flex-1 py-1 text-xs bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-lg transition-colors">
                      ${v}
                    </button>
                  ))}
                </div>
                {localAmount && currency !== 'USD' && (
                  <p className="text-xs text-gray-500 mt-1.5">≈ {localAmount}</p>
                )}
              </div>

              {/* Trade summary */}
              {amountNum > 0 && tradeStatus !== 'success' && (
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
                    <span className="text-green-400 font-semibold">+${potentialProfit}</span>
                  </div>
                </div>
              )}

              {/* Error */}
              {tradeError && (
                <div className="flex items-center gap-2 bg-red-500/10 border border-red-500/20 rounded-lg p-2.5">
                  <AlertCircle size={14} className="text-red-400 shrink-0" />
                  <p className="text-xs text-red-400">{tradeError}</p>
                </div>
              )}

              {/* Buy button */}
              {market.status === 'live' ? (
                <button
                  onClick={handleBuy}
                  disabled={!amountNum || tradeStatus === 'confirming' || tradeStatus === 'success'}
                  className={cn(
                    'w-full py-3.5 rounded-xl font-bold text-sm transition-all',
                    outcome === 'yes'
                      ? 'bg-green-500 hover:bg-green-400 text-black'
                      : 'bg-red-500 hover:bg-red-400 text-white',
                    (!amountNum || tradeStatus === 'confirming' || tradeStatus === 'success') && 'opacity-50 cursor-not-allowed'
                  )}
                >
                  {tradeStatus === 'confirming'
                    ? 'Confirming...'
                    : tradeStatus === 'success'
                    ? '✓ Trade confirmed!'
                    : amountNum
                    ? `Buy ${outcome.toUpperCase()} · $${amountNum}`
                    : 'Enter amount to trade'}
                </button>
              ) : (
                <div className="w-full py-3.5 rounded-xl bg-gray-800 text-gray-500 text-sm font-medium text-center">
                  Market {market.status} — trading closed
                </div>
              )}

              {/* Auth / deposit nudge */}
              {!user ? (
                <div className="text-center">
                  <Link href="/auth/signup" className="text-sm text-[#00d4aa] hover:underline font-medium">
                    Sign up to start trading →
                  </Link>
                </div>
              ) : (
                <div className="text-center">
                  <p className="text-xs text-gray-500">No USDC?</p>
                  <Link href="/deposit" className="text-xs text-[#00d4aa] hover:underline">
                    Deposit via M-Pesa / MTN MoMo →
                  </Link>
                </div>
              )}
            </div>
          </div>

          </KycGuard>

          {/* Balance card */}
          {user && (
            <div className="bg-[#111827] border border-gray-800 rounded-xl p-4">
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-xs text-gray-400 flex items-center gap-1"><Wallet size={11} /> Your Balance</p>
                  <p className="text-lg font-bold text-white">${user.balance.toFixed(2)} <span className="text-xs text-gray-500">USDC</span></p>
                </div>
                <Link href="/deposit" className="text-xs px-3 py-1.5 bg-[#00d4aa]/10 text-[#00d4aa] border border-[#00d4aa]/20 rounded-lg hover:bg-[#00d4aa]/20 transition-colors">
                  + Add Funds
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
