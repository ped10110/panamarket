'use client';

import { useState } from 'react';
import { Phone, ArrowLeft, RefreshCw, Wifi, WifiOff, MessageSquare } from 'lucide-react';
import { cn } from '@/lib/utils';

// USSD menu tree
type Screen = {
  title: string;
  body: string;
  options?: { key: string; label: string; next: string }[];
  isEnd?: boolean;
};

const SCREENS: Record<string, Screen> = {
  home: {
    title: 'PanaMarket *384#',
    body: 'Welcome to PanaMarket\nAfrica\'s Prediction Market\n\nEnter option:',
    options: [
      { key: '1', label: 'Browse Markets', next: 'browse' },
      { key: '2', label: 'My Portfolio', next: 'portfolio' },
      { key: '3', label: 'Deposit / Withdraw', next: 'wallet' },
      { key: '4', label: 'My Balance', next: 'balance' },
      { key: '0', label: 'Exit', next: 'exit' },
    ],
  },
  browse: {
    title: 'Markets',
    body: 'Select category:',
    options: [
      { key: '1', label: 'Elections', next: 'markets_elections' },
      { key: '2', label: 'Sports', next: 'markets_sports' },
      { key: '3', label: 'Economy', next: 'markets_economy' },
      { key: '4', label: 'Crypto', next: 'markets_crypto' },
      { key: '0', label: 'Back', next: 'home' },
    ],
  },
  markets_elections: {
    title: 'Elections',
    body: 'Select market:',
    options: [
      { key: '1', label: 'APC win 2027 Nig? 54¢ YES', next: 'market_detail_1' },
      { key: '2', label: 'Ruto win Kenya 27? 61¢ YES', next: 'market_detail_2' },
      { key: '3', label: 'ANC majority 26? 18¢ YES', next: 'market_detail_3' },
      { key: '0', label: 'Back', next: 'browse' },
    ],
  },
  markets_sports: {
    title: 'Sports',
    body: 'Select market:',
    options: [
      { key: '1', label: 'Nigeria win AFCON? 22¢ YES', next: 'market_detail_afcon' },
      { key: '2', label: 'Morocco WC semis? 38¢ YES', next: 'market_detail_morocco' },
      { key: '3', label: 'Egypt win CAF CL? 45¢ YES', next: 'market_detail_caf' },
      { key: '0', label: 'Back', next: 'browse' },
    ],
  },
  markets_economy: {
    title: 'Economy',
    body: 'Select market:',
    options: [
      { key: '1', label: 'Naira<1800 Q4 26? 35¢ YES', next: 'market_detail_naira' },
      { key: '2', label: 'NG infltn<20% Dec? 49¢ YES', next: 'market_detail_inflation' },
      { key: '3', label: 'Cocoa>$8K Q3 26? 58¢ YES', next: 'market_detail_cocoa' },
      { key: '0', label: 'Back', next: 'browse' },
    ],
  },
  markets_crypto: {
    title: 'Crypto',
    body: 'Select market:',
    options: [
      { key: '1', label: 'BTC>$150K 2026? 44¢ YES', next: 'market_detail_btc' },
      { key: '2', label: 'ETH>$10K 2026? 29¢ YES', next: 'market_detail_eth' },
      { key: '0', label: 'Back', next: 'browse' },
    ],
  },
  market_detail_1: {
    title: 'APC 2027 Election',
    body: 'Will APC win 2027 Nigeria\nPresidential Election?\n\nYES: 54¢ | NO: 46¢\nVolume: $1.84M\nEnds: 28 Feb 2027\n\nSelect:',
    options: [
      { key: '1', label: 'Buy YES (54¢/share)', next: 'buy_yes_1' },
      { key: '2', label: 'Buy NO (46¢/share)', next: 'buy_no_1' },
      { key: '0', label: 'Back', next: 'markets_elections' },
    ],
  },
  market_detail_afcon: {
    title: 'Nigeria AFCON 2027',
    body: 'Will Nigeria win AFCON 2027?\n\nYES: 22¢ | NO: 78¢\nVolume: $2.1M | 8,400 traders\nEnds: 15 Feb 2027\n\nPotential: 4.5x on YES\n\nSelect:',
    options: [
      { key: '1', label: 'Buy YES (22¢/share)', next: 'buy_yes_afcon' },
      { key: '2', label: 'Buy NO (78¢/share)', next: 'buy_no_afcon' },
      { key: '0', label: 'Back', next: 'markets_sports' },
    ],
  },
  market_detail_naira: {
    title: 'Naira vs USD Q4',
    body: 'Will USD/NGN stay below\n₦1,800 by Q4 2026?\n\nYES: 35¢ | NO: 65¢\nVolume: $520K\nEnds: 31 Dec 2026\n\nSelect:',
    options: [
      { key: '1', label: 'Buy YES (35¢/share)', next: 'buy_yes_naira' },
      { key: '2', label: 'Buy NO (65¢/share)', next: 'buy_no_naira' },
      { key: '0', label: 'Back', next: 'markets_economy' },
    ],
  },
  market_detail_btc: {
    title: 'Bitcoin $150K 2026',
    body: 'Will BTC reach $150,000\nby end of 2026?\n\nYES: 44¢ | NO: 56¢\nVolume: $8.2M\nEnds: 31 Dec 2026\n\nSelect:',
    options: [
      { key: '1', label: 'Buy YES (44¢/share)', next: 'buy_yes_btc' },
      { key: '2', label: 'Buy NO (56¢/share)', next: 'buy_no_btc' },
      { key: '0', label: 'Back', next: 'markets_crypto' },
    ],
  },
  buy_yes_1: {
    title: 'Buy YES',
    body: 'APC win 2027 Election\nBuying: YES @ 54¢\n\nEnter amount in USDC\nor type NGN amount:\n(e.g. 500 for $0.50 USDC)\n\nBalance: $248.50 USDC',
    options: [
      { key: '1', label: '$5 → 9.3 YES shares', next: 'confirm_buy' },
      { key: '2', label: '$10 → 18.5 YES shares', next: 'confirm_buy' },
      { key: '3', label: '$25 → 46.3 YES shares', next: 'confirm_buy' },
      { key: '0', label: 'Cancel', next: 'market_detail_1' },
    ],
  },
  buy_yes_afcon: {
    title: 'Buy YES — AFCON',
    body: 'Nigeria win AFCON 2027\nBuying: YES @ 22¢\n\nBalance: $248.50 USDC\nPotential return: 4.5x',
    options: [
      { key: '1', label: '$5 → 22.7 YES shares', next: 'confirm_buy' },
      { key: '2', label: '$10 → 45.5 YES shares', next: 'confirm_buy' },
      { key: '3', label: '$25 → 113.6 YES shares', next: 'confirm_buy' },
      { key: '0', label: 'Cancel', next: 'market_detail_afcon' },
    ],
  },
  buy_no_1: {
    title: 'Buy NO',
    body: 'APC win 2027 Election\nBuying: NO @ 46¢\n\nBalance: $248.50 USDC',
    options: [
      { key: '1', label: '$5 → 10.9 NO shares', next: 'confirm_buy' },
      { key: '2', label: '$10 → 21.7 NO shares', next: 'confirm_buy' },
      { key: '3', label: '$25 → 54.3 NO shares', next: 'confirm_buy' },
      { key: '0', label: 'Cancel', next: 'market_detail_1' },
    ],
  },
  buy_yes_naira: { title: 'Buy YES', body: 'Naira < ₦1800 Q4 2026\nBuying: YES @ 35¢\n\nBalance: $248.50 USDC', options: [{ key: '1', label: '$5 → 14.3 YES shares', next: 'confirm_buy' }, { key: '2', label: '$10 → 28.6 YES shares', next: 'confirm_buy' }, { key: '0', label: 'Cancel', next: 'market_detail_naira' }] },
  buy_no_naira: { title: 'Buy NO', body: 'Naira < ₦1800 Q4 2026\nBuying: NO @ 65¢\n\nBalance: $248.50 USDC', options: [{ key: '1', label: '$5 → 7.7 NO shares', next: 'confirm_buy' }, { key: '2', label: '$10 → 15.4 NO shares', next: 'confirm_buy' }, { key: '0', label: 'Cancel', next: 'market_detail_naira' }] },
  buy_yes_btc: { title: 'Buy YES', body: 'BTC > $150K 2026\nBuying: YES @ 44¢\n\nBalance: $248.50 USDC', options: [{ key: '1', label: '$5 → 11.4 YES shares', next: 'confirm_buy' }, { key: '2', label: '$10 → 22.7 YES shares', next: 'confirm_buy' }, { key: '0', label: 'Cancel', next: 'market_detail_btc' }] },
  buy_no_btc: { title: 'Buy NO', body: 'BTC > $150K 2026\nBuying: NO @ 56¢\n\nBalance: $248.50 USDC', options: [{ key: '1', label: '$5 → 8.9 NO shares', next: 'confirm_buy' }, { key: '2', label: '$10 → 17.9 NO shares', next: 'confirm_buy' }, { key: '0', label: 'Cancel', next: 'market_detail_btc' }] },
  buy_no_afcon: { title: 'Buy NO — AFCON', body: 'Nigeria win AFCON 2027\nBuying: NO @ 78¢\n\nBalance: $248.50 USDC', options: [{ key: '1', label: '$5 → 6.4 NO shares', next: 'confirm_buy' }, { key: '2', label: '$10 → 12.8 NO shares', next: 'confirm_buy' }, { key: '0', label: 'Cancel', next: 'market_detail_afcon' }] },
  confirm_buy: {
    title: 'Confirm Trade',
    body: 'Confirm your trade?\n\nFunds will be deducted\nfrom your wallet.\n\nYou will receive an SMS\nconfirmation.\n\nPress 1 to confirm.',
    options: [
      { key: '1', label: 'Confirm Trade', next: 'trade_success' },
      { key: '0', label: 'Cancel', next: 'browse' },
    ],
  },
  trade_success: {
    title: 'Trade Confirmed!',
    body: 'SUCCESS!\nYour trade has been placed.\n\nYou will receive an SMS\nwith your trade details.\n\nTrack position:\npanamarket.vercel.app\nor dial *384# anytime.',
    isEnd: true,
    options: [{ key: '0', label: 'Main Menu', next: 'home' }],
  },
  portfolio: {
    title: 'My Portfolio',
    body: 'Your open positions:\n\n1. APC YES x500 @ 48¢\n   Current: $270 (+12.5%)\n2. AFCON YES x1000 @ 19¢\n   Current: $220 (+15.8%)\n3. BTC YES x300 @ 42¢\n   Current: $132 (+4.8%)\n\nTotal P&L: +$66',
    options: [
      { key: '1', label: 'View market 1', next: 'market_detail_1' },
      { key: '0', label: 'Main Menu', next: 'home' },
    ],
  },
  wallet: {
    title: 'Deposit / Withdraw',
    body: 'Choose option:',
    options: [
      { key: '1', label: 'Deposit via M-Pesa', next: 'deposit_mpesa' },
      { key: '2', label: 'Deposit via MTN MoMo', next: 'deposit_mtn' },
      { key: '3', label: 'Withdraw to M-Pesa', next: 'withdraw' },
      { key: '0', label: 'Back', next: 'home' },
    ],
  },
  deposit_mpesa: {
    title: 'M-Pesa Deposit',
    body: 'Deposit via M-Pesa:\n\n1. Go to M-Pesa menu\n2. Select Lipa na M-Pesa\n3. Pay Bill: 400200\n4. Account: Your phone no.\n5. Amount: Min KES 100\n\nFunds added in <2 min.',
    options: [
      { key: '1', label: 'I have deposited', next: 'deposit_confirm' },
      { key: '0', label: 'Back', next: 'wallet' },
    ],
  },
  deposit_mtn: {
    title: 'MTN MoMo Deposit',
    body: 'Deposit via MTN MoMo:\n\n1. Dial *165# on MTN\n2. Select Transfer\n3. Send to: 0800-PANA\n4. Reference: your phone\n5. Amount: Min ₦500\n\nFunds added in <2 min.',
    options: [
      { key: '1', label: 'I have deposited', next: 'deposit_confirm' },
      { key: '0', label: 'Back', next: 'wallet' },
    ],
  },
  deposit_confirm: {
    title: 'Processing...',
    body: 'Checking your payment...\n\nYou will receive an SMS\nonce funds are credited.\n\nThis usually takes\nless than 2 minutes.',
    isEnd: true,
    options: [{ key: '0', label: 'Main Menu', next: 'home' }],
  },
  withdraw: {
    title: 'Withdraw',
    body: 'Withdraw to mobile money:\n\nBalance: $248.50 USDC\n≈ KES 32,400\n≈ NGN 392,630\n\nSelect amount:',
    options: [
      { key: '1', label: '$10 (KES 1,300)', next: 'withdraw_confirm' },
      { key: '2', label: '$50 (KES 6,500)', next: 'withdraw_confirm' },
      { key: '3', label: '$100 (KES 13,000)', next: 'withdraw_confirm' },
      { key: '0', label: 'Back', next: 'wallet' },
    ],
  },
  withdraw_confirm: {
    title: 'Withdraw Sent!',
    body: 'Withdrawal initiated!\n\nFunds will arrive in your\nM-Pesa in 2-5 minutes.\n\nSMS confirmation sent.',
    isEnd: true,
    options: [{ key: '0', label: 'Main Menu', next: 'home' }],
  },
  balance: {
    title: 'My Balance',
    body: 'Balance: $248.50 USDC\n\nIn local currencies:\n• ₦392,630 Nigerian Naira\n• KES 32,400 Kenyan Sh.\n• GH₵ 3,480 Ghanaian Cedi\n• R 4,640 South African Rand\n\nPortfolio value: $622.00\nTotal P&L: +$66.00 (+11.9%)',
    options: [
      { key: '1', label: 'Deposit', next: 'wallet' },
      { key: '2', label: 'Withdraw', next: 'withdraw' },
      { key: '0', label: 'Main Menu', next: 'home' },
    ],
  },
  exit: {
    title: 'Goodbye!',
    body: 'Thank you for using\nPanaMarket!\n\nDial *384# anytime to\nreturn to the market.\n\npanamarket.vercel.app',
    isEnd: true,
  },
  market_detail_2: { title: 'Ruto 2027 Kenya', body: 'Will Ruto win the 2027\nKenyan Presidential Election?\n\nYES: 61¢ | NO: 39¢\nVolume: $920K\nEnds: 9 Aug 2027', options: [{ key: '1', label: 'Buy YES (61¢)', next: 'confirm_buy' }, { key: '2', label: 'Buy NO (39¢)', next: 'confirm_buy' }, { key: '0', label: 'Back', next: 'markets_elections' }] },
  market_detail_3: { title: 'ANC Majority 2026', body: 'Will ANC regain majority\nby end of 2026?\n\nYES: 18¢ | NO: 82¢\nVolume: $540K', options: [{ key: '1', label: 'Buy YES (18¢)', next: 'confirm_buy' }, { key: '2', label: 'Buy NO (82¢)', next: 'confirm_buy' }, { key: '0', label: 'Back', next: 'markets_elections' }] },
  market_detail_morocco: { title: 'Morocco WC Semis', body: 'Will Morocco reach WC 2026\nsemi-finals?\n\nYES: 38¢ | NO: 62¢\nVolume: $3.4M', options: [{ key: '1', label: 'Buy YES (38¢)', next: 'confirm_buy' }, { key: '2', label: 'Buy NO (62¢)', next: 'confirm_buy' }, { key: '0', label: 'Back', next: 'markets_sports' }] },
  market_detail_caf: { title: 'Egypt CAF CL 2026', body: 'Will Egyptian club win\nCAF Champions League 2026?\n\nYES: 45¢ | NO: 55¢\nVolume: $780K', options: [{ key: '1', label: 'Buy YES (45¢)', next: 'confirm_buy' }, { key: '2', label: 'Buy NO (55¢)', next: 'confirm_buy' }, { key: '0', label: 'Back', next: 'markets_sports' }] },
  market_detail_inflation: { title: 'NG Inflation 2026', body: 'Will NG inflation drop\nbelow 20% by Dec 2026?\n\nYES: 49¢ | NO: 51¢\nVolume: $680K', options: [{ key: '1', label: 'Buy YES (49¢)', next: 'confirm_buy' }, { key: '2', label: 'Buy NO (51¢)', next: 'confirm_buy' }, { key: '0', label: 'Back', next: 'markets_economy' }] },
  market_detail_cocoa: { title: 'Cocoa Price Q3 2026', body: 'Will cocoa stay above\n$8,000/ton through Q3 2026?\n\nYES: 58¢ | NO: 42¢\nVolume: $920K', options: [{ key: '1', label: 'Buy YES (58¢)', next: 'confirm_buy' }, { key: '2', label: 'Buy NO (42¢)', next: 'confirm_buy' }, { key: '0', label: 'Back', next: 'markets_economy' }] },
  market_detail_eth: { title: 'ETH $10K 2026', body: 'Will ETH reach $10,000\nby end of 2026?\n\nYES: 29¢ | NO: 71¢\nVolume: $2.8M', options: [{ key: '1', label: 'Buy YES (29¢)', next: 'confirm_buy' }, { key: '2', label: 'Buy NO (71¢)', next: 'confirm_buy' }, { key: '0', label: 'Back', next: 'markets_crypto' }] },
};

export default function USSDPage() {
  const [currentScreen, setCurrentScreen] = useState('home');
  const [history, setHistory] = useState<string[]>([]);
  const [inputLog, setInputLog] = useState<{ key: string; label: string }[]>([]);
  const [isOnline, setIsOnline] = useState(true);

  const screen = SCREENS[currentScreen] || SCREENS.home;

  function navigate(next: string, key: string, label: string) {
    setHistory(h => [...h, currentScreen]);
    setInputLog(l => [...l, { key, label }]);
    setCurrentScreen(next);
  }

  function goBack() {
    if (history.length === 0) return;
    const prev = history[history.length - 1];
    setHistory(h => h.slice(0, -1));
    setInputLog(l => l.slice(0, -1));
    setCurrentScreen(prev);
  }

  function reset() {
    setCurrentScreen('home');
    setHistory([]);
    setInputLog([]);
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">

      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-1">
          <Phone size={22} className="text-[#00d4aa]" />
          <h1 className="text-2xl font-bold text-white">USSD Interface</h1>
        </div>
        <p className="text-sm text-gray-400">Dial *384# on any mobile phone — no internet needed</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

        {/* Phone simulator */}
        <div>
          <h2 className="text-sm font-semibold text-gray-400 mb-3 uppercase tracking-wide">Live Demo — *384#</h2>

          {/* Phone frame */}
          <div className="relative mx-auto" style={{ maxWidth: '300px' }}>
            {/* Phone body */}
            <div className="bg-gray-900 rounded-3xl border-4 border-gray-700 shadow-2xl overflow-hidden">

              {/* Status bar */}
              <div className="bg-gray-800 px-4 py-2 flex items-center justify-between">
                <span className="text-xs text-gray-400 font-mono">MTN Nigeria</span>
                <div className="flex items-center gap-2">
                  {isOnline
                    ? <Wifi size={12} className="text-green-400" />
                    : <WifiOff size={12} className="text-red-400" />}
                  <span className="text-xs text-gray-400">100%</span>
                </div>
              </div>

              {/* USSD screen */}
              <div className="bg-[#001a12] min-h-64 p-4 font-mono">
                {/* Screen title */}
                <div className="text-[#00d4aa] text-xs font-bold mb-3 border-b border-[#00d4aa]/20 pb-2">
                  *384# — {screen.title}
                </div>

                {/* Body text */}
                <div className="text-green-300 text-xs leading-relaxed mb-4 whitespace-pre-wrap">
                  {screen.body}
                </div>

                {/* Options */}
                {screen.options && (
                  <div className="space-y-1">
                    {screen.options.map(opt => (
                      <button
                        key={opt.key}
                        onClick={() => navigate(opt.next, opt.key, opt.label)}
                        className="w-full text-left text-xs text-green-400 hover:text-[#00d4aa] transition-colors py-0.5"
                      >
                        {opt.key}. {opt.label}
                      </button>
                    ))}
                  </div>
                )}

                {screen.isEnd && !screen.options && (
                  <button onClick={reset} className="mt-3 text-xs text-[#00d4aa] hover:underline">
                    0. Back to main menu
                  </button>
                )}
              </div>

              {/* Input bar */}
              <div className="bg-gray-800 px-3 py-2 flex items-center gap-2 border-t border-gray-700">
                <span className="text-xs text-gray-500 font-mono">
                  {inputLog.map(l => l.key).join('*') || 'Type or tap option'}
                </span>
                {history.length > 0 && (
                  <button onClick={goBack} className="ml-auto text-xs text-gray-400 hover:text-white">
                    Back
                  </button>
                )}
              </div>

              {/* Action buttons */}
              <div className="bg-gray-900 px-4 py-3 flex justify-between items-center">
                <button onClick={reset} className="flex items-center gap-1 text-xs text-gray-500 hover:text-white transition-colors">
                  <RefreshCw size={12} /> Reset
                </button>
                <button onClick={() => setIsOnline(!isOnline)} className="flex items-center gap-1 text-xs text-gray-500 hover:text-white transition-colors">
                  {isOnline ? <Wifi size={12} /> : <WifiOff size={12} />}
                  {isOnline ? 'Online' : 'Offline'}
                </button>
              </div>
            </div>
          </div>

          {/* Navigation breadcrumb */}
          {inputLog.length > 0 && (
            <div className="mt-4 max-w-xs mx-auto">
              <p className="text-xs text-gray-500 mb-2">Your path:</p>
              <div className="flex flex-wrap gap-1">
                {inputLog.map((item, i) => (
                  <span key={i} className="text-xs bg-gray-800 text-gray-400 px-2 py-0.5 rounded">
                    {item.key}. {item.label.slice(0, 20)}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* How it works */}
        <div className="space-y-6">
          <div>
            <h2 className="text-sm font-semibold text-gray-400 mb-4 uppercase tracking-wide">Why USSD?</h2>
            <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 space-y-3">
              {[
                { icon: '📵', title: 'No smartphone needed', desc: 'Works on any mobile phone — even ₦3,000 feature phones' },
                { icon: '📶', title: 'No internet required', desc: 'USSD works on basic 2G network — reaches rural Africa' },
                { icon: '⚡', title: 'Instant response', desc: 'Real-time menu navigation, trades confirm in seconds' },
                { icon: '🔒', title: 'Secure by default', desc: 'Session encrypted by telecom carrier — same as mobile banking' },
              ].map(item => (
                <div key={item.icon} className="flex gap-3">
                  <span className="text-xl shrink-0">{item.icon}</span>
                  <div>
                    <p className="text-sm font-semibold text-white">{item.title}</p>
                    <p className="text-xs text-gray-400">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-gray-400 mb-4 uppercase tracking-wide">SMS Notifications</h2>
            <div className="space-y-3">
              {[
                { type: 'Trade confirmed', msg: 'PanaMarket: You bought 45 YES shares on "Nigeria AFCON 2027" at 22¢. If YES wins you get $45.00 USDC. Ref: PM-8472', time: '14:32' },
                { type: 'Deposit received', msg: 'PanaMarket: M-Pesa deposit of KES 500 confirmed. $3.20 USDC added to your wallet. Balance: $251.70. Trade at *384#', time: '09:15' },
                { type: 'Market resolved', msg: 'PanaMarket: Market "Nigeria eNaira 10M users" resolved YES. You won $200.00 USDC! Withdraw via *384# or panamarket.vercel.app', time: 'Yesterday' },
              ].map(sms => (
                <div key={sms.type} className="bg-gray-900 border border-gray-800 rounded-xl p-3">
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2">
                      <MessageSquare size={13} className="text-[#00d4aa]" />
                      <span className="text-xs font-semibold text-[#00d4aa]">PanaMarket</span>
                    </div>
                    <span className="text-xs text-gray-500">{sms.time}</span>
                  </div>
                  <p className="text-xs text-gray-300 leading-relaxed font-mono">{sms.msg}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-[#00d4aa]/5 border border-[#00d4aa]/20 rounded-xl p-4">
            <p className="text-sm font-bold text-[#00d4aa] mb-2">Coverage</p>
            <div className="grid grid-cols-2 gap-2 text-xs text-gray-400">
              {[
                { carrier: 'MTN Nigeria', code: '*384#' },
                { carrier: 'Safaricom Kenya', code: '*384#' },
                { carrier: 'Airtel Africa', code: '*384#' },
                { carrier: 'MTN Ghana', code: '*384#' },
                { carrier: 'Vodacom SA', code: '*384#' },
                { carrier: 'Ethio Telecom', code: '*384#' },
              ].map(c => (
                <div key={c.carrier} className="flex items-center justify-between bg-gray-900 rounded-lg px-2 py-1.5">
                  <span>{c.carrier}</span>
                  <span className="text-[#00d4aa] font-mono font-bold">{c.code}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
