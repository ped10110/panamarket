'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Wallet, ArrowDownLeft, ArrowUpRight, TrendingUp, Copy, CheckCircle,
  Shield, Eye, EyeOff, ChevronRight, Smartphone, AlertCircle, Star
} from 'lucide-react';
import { useAuth, Transaction } from '@/context/AuthContext';
import { cn } from '@/lib/utils';

const TX_ICONS: Record<Transaction['type'], { icon: string; color: string; sign: string }> = {
  deposit:    { icon: '⬇️', color: 'text-green-400 bg-green-400/10',  sign: '+' },
  withdrawal: { icon: '⬆️', color: 'text-red-400 bg-red-400/10',     sign: '-' },
  trade_buy:  { icon: '🔄', color: 'text-blue-400 bg-blue-400/10',   sign: '-' },
  trade_sell: { icon: '🔄', color: 'text-blue-400 bg-blue-400/10',   sign: '+' },
  payout:     { icon: '🏆', color: 'text-yellow-400 bg-yellow-400/10', sign: '+' },
  fee:        { icon: '💸', color: 'text-gray-400 bg-gray-400/10',   sign: '-' },
};

function formatTxDate(iso: string) {
  const d = new Date(iso);
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
}

export default function WalletPage() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [hideBalance, setHideBalance] = useState(false);
  const [copied, setCopied] = useState(false);
  const [txFilter, setTxFilter] = useState<'all' | Transaction['type']>('all');

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 text-center">
        <div>
          <Wallet size={48} className="mx-auto text-gray-600 mb-4" />
          <h2 className="text-xl font-bold text-white mb-2">Sign in to view your wallet</h2>
          <p className="text-gray-400 text-sm mb-6">Create an account to start trading on PanaMarket</p>
          <div className="flex gap-3 justify-center">
            <Link href="/auth/login" className="px-5 py-2.5 bg-[#00d4aa] text-black font-bold rounded-xl text-sm hover:opacity-90">
              Sign In
            </Link>
            <Link href="/auth/signup" className="px-5 py-2.5 bg-gray-800 text-white font-medium rounded-xl text-sm border border-gray-700 hover:bg-gray-700">
              Create Account
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const walletAddress = '0x' + user.id.replace('user_', '') + 'a3f8b2c1d4e5';
  const shortAddress = walletAddress.slice(0, 6) + '...' + walletAddress.slice(-4);

  function copyAddress() {
    navigator.clipboard.writeText(walletAddress);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  const filtered = txFilter === 'all'
    ? user.transactions
    : user.transactions.filter(t => t.type === txFilter);

  const totalDeposited = user.transactions
    .filter(t => t.type === 'deposit' && t.status === 'completed')
    .reduce((s, t) => s + t.amount, 0);
  const totalWithdrawn = user.transactions
    .filter(t => t.type === 'withdrawal' && t.status === 'completed')
    .reduce((s, t) => s + Math.abs(t.amount), 0);
  const totalPayouts = user.transactions
    .filter(t => t.type === 'payout' && t.status === 'completed')
    .reduce((s, t) => s + t.amount, 0);

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">My Wallet</h1>
          <p className="text-sm text-gray-400 mt-0.5 flex items-center gap-1.5">
            <span className="text-sm">{user.countryFlag}</span>
            {user.name} · {user.country}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {/* KYC badge */}
          <div className={cn(
            'text-xs px-2.5 py-1 rounded-full font-medium border',
            user.kycTier === 0 ? 'bg-gray-800 border-gray-700 text-gray-400' :
            user.kycTier === 1 ? 'bg-[#00d4aa]/10 border-[#00d4aa]/30 text-[#00d4aa]' :
            'bg-yellow-500/10 border-yellow-500/30 text-yellow-400'
          )}>
            {user.kycTier === 0 ? 'Tier 0' : user.kycTier === 1 ? '✓ Tier 1' : '⭐ Tier 2'}
          </div>
          <button
            onClick={() => { logout(); router.push('/'); }}
            className="text-xs text-gray-500 hover:text-gray-300 px-3 py-1.5 rounded-lg border border-gray-800 hover:border-gray-600 transition-colors"
          >
            Sign Out
          </button>
        </div>
      </div>

      {/* Balance Card */}
      <div className="relative bg-gradient-to-br from-[#00d4aa]/15 via-[#111827] to-[#f5a623]/10 border border-[#00d4aa]/20 rounded-2xl p-6 mb-5 overflow-hidden">
        {/* Background decoration */}
        <div className="absolute top-0 right-0 w-40 h-40 bg-[#00d4aa]/5 rounded-full blur-2xl pointer-events-none" />

        <div className="flex items-start justify-between mb-2">
          <p className="text-sm text-gray-400">Available Balance</p>
          <button onClick={() => setHideBalance(!hideBalance)} className="text-gray-500 hover:text-gray-300">
            {hideBalance ? <Eye size={16} /> : <EyeOff size={16} />}
          </button>
        </div>

        <div className="mb-4">
          <p className="text-4xl font-black text-white">
            {hideBalance ? '••••••' : `$${user.balance.toFixed(2)}`}
            <span className="text-lg font-normal text-gray-400 ml-2">USDC</span>
          </p>
          {!hideBalance && (
            <p className="text-sm text-gray-400 mt-1">
              ≈ ₦{(user.balance * 1580).toLocaleString('en', { maximumFractionDigits: 0 })} NGN
            </p>
          )}
        </div>

        {/* Wallet address */}
        <div className="flex items-center gap-2 bg-black/20 rounded-xl px-3 py-2 mb-5 w-fit">
          <div className="w-5 h-5 rounded-full bg-gradient-to-br from-[#00d4aa] to-[#f5a623]" />
          <span className="text-xs text-gray-300 font-mono">{shortAddress}</span>
          <button onClick={copyAddress} className="text-gray-400 hover:text-white transition-colors">
            {copied ? <CheckCircle size={13} className="text-green-400" /> : <Copy size={13} />}
          </button>
        </div>

        {/* Quick actions */}
        <div className="flex gap-3">
          <Link
            href="/deposit"
            className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-[#00d4aa] hover:bg-[#00b896] text-black font-bold rounded-xl text-sm transition-colors"
          >
            <ArrowDownLeft size={16} />
            Deposit
          </Link>
          <button className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-white/10 hover:bg-white/15 text-white font-bold rounded-xl text-sm transition-colors border border-white/10">
            <ArrowUpRight size={16} />
            Withdraw
          </button>
          <Link
            href="/markets"
            className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-white/10 hover:bg-white/15 text-white font-bold rounded-xl text-sm transition-colors border border-white/10"
          >
            <TrendingUp size={16} />
            Trade
          </Link>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-3 mb-5">
        {[
          { label: 'Total Deposited', value: `$${totalDeposited.toFixed(2)}`, color: 'text-green-400' },
          { label: 'Total Withdrawn', value: `$${totalWithdrawn.toFixed(2)}`, color: 'text-red-400' },
          { label: 'Total Payouts', value: `$${totalPayouts.toFixed(2)}`, color: 'text-yellow-400' },
        ].map(s => (
          <div key={s.label} className="bg-[#111827] border border-gray-800 rounded-xl p-3 text-center">
            <p className={`text-base font-bold ${s.color}`}>{s.value}</p>
            <p className="text-xs text-gray-500 mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      {/* KYC Upgrade prompt */}
      {user.kycTier < 2 && (
        <div className="bg-[#f5a623]/5 border border-[#f5a623]/20 rounded-xl p-4 mb-5 flex items-start gap-3">
          <AlertCircle size={18} className="text-[#f5a623] mt-0.5 shrink-0" />
          <div className="flex-1">
            <p className="text-sm font-semibold text-white">
              {user.kycTier === 0 ? 'Verify your ID to unlock higher limits' : 'Complete full KYC for unlimited trading'}
            </p>
            <p className="text-xs text-gray-400 mt-0.5">
              {user.kycTier === 0
                ? 'Current limit: $50/day. Verify ID to increase to $500/day.'
                : 'Current limit: $500/day. Full KYC removes all limits.'}
            </p>
          </div>
          <button className="shrink-0 text-xs bg-[#f5a623] text-black font-bold px-3 py-1.5 rounded-lg hover:bg-[#e6961a] transition-colors">
            Upgrade
          </button>
        </div>
      )}

      {/* Mobile Money shortcuts */}
      <div className="bg-[#111827] border border-gray-800 rounded-xl p-4 mb-5">
        <div className="flex items-center justify-between mb-3">
          <p className="text-sm font-semibold text-white flex items-center gap-1.5">
            <Smartphone size={15} className="text-[#00d4aa]" />
            Mobile Money
          </p>
          <Link href="/deposit" className="text-xs text-[#00d4aa] hover:underline flex items-center gap-0.5">
            Manage <ChevronRight size={12} />
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {[
            { name: 'M-Pesa', emoji: '🇰🇪', connected: true },
            { name: 'MTN MoMo', emoji: '🌍', connected: false },
            { name: 'OPay', emoji: '🇳🇬', connected: true },
            { name: 'Airtel Money', emoji: '🌍', connected: false },
          ].map(p => (
            <div key={p.name} className="flex items-center gap-2 p-2.5 bg-gray-900/50 rounded-lg">
              <span className="text-sm">{p.emoji}</span>
              <span className="text-xs text-gray-300 flex-1">{p.name}</span>
              <span className={cn(
                'text-xs px-1.5 py-0.5 rounded-full font-medium',
                p.connected ? 'bg-green-500/10 text-green-400' : 'bg-gray-700 text-gray-500'
              )}>
                {p.connected ? 'Active' : 'Add'}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Security */}
      <div className="bg-[#111827] border border-gray-800 rounded-xl p-4 mb-6">
        <p className="text-sm font-semibold text-white flex items-center gap-1.5 mb-3">
          <Shield size={15} className="text-[#00d4aa]" />
          Security
        </p>
        <div className="space-y-2">
          {[
            { label: '2-Factor Authentication', status: 'Enabled', ok: true },
            { label: 'Withdrawal PIN', status: 'Set', ok: true },
            { label: 'Biometric Login', status: 'Not set', ok: false },
            { label: 'Login Notifications', status: 'Enabled', ok: true },
          ].map(item => (
            <div key={item.label} className="flex items-center justify-between text-sm">
              <span className="text-gray-400">{item.label}</span>
              <span className={cn('text-xs font-medium', item.ok ? 'text-green-400' : 'text-yellow-400')}>
                {item.status}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Transaction History */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-bold text-white">Transaction History</h2>
          <span className="text-xs text-gray-500">{user.transactions.length} transactions</span>
        </div>

        {/* Filter pills */}
        <div className="flex gap-2 overflow-x-auto pb-2 mb-4">
          {([
            { value: 'all', label: 'All' },
            { value: 'deposit', label: '⬇ Deposits' },
            { value: 'withdrawal', label: '⬆ Withdrawals' },
            { value: 'trade_buy', label: '🔄 Trades' },
            { value: 'payout', label: '🏆 Payouts' },
          ] as const).map(f => (
            <button
              key={f.value}
              onClick={() => setTxFilter(f.value as typeof txFilter)}
              className={cn(
                'px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap transition-colors',
                txFilter === f.value
                  ? 'bg-[#00d4aa] text-black'
                  : 'bg-gray-800 text-gray-400 hover:text-white border border-gray-700'
              )}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Transactions list */}
        <div className="space-y-2">
          {filtered.length === 0 ? (
            <div className="text-center py-10 text-gray-500 text-sm">No transactions found</div>
          ) : (
            filtered.map(tx => {
              const meta = TX_ICONS[tx.type];
              return (
                <div key={tx.id} className="bg-[#111827] border border-gray-800 rounded-xl p-3.5 flex items-center gap-3">
                  <div className={cn('w-9 h-9 rounded-xl flex items-center justify-center text-base shrink-0', meta.color)}>
                    {meta.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-white font-medium truncate">{tx.description}</p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-xs text-gray-500">{formatTxDate(tx.timestamp)}</span>
                      {tx.provider && (
                        <>
                          <span className="text-gray-700">·</span>
                          <span className="text-xs text-gray-500">{tx.provider}</span>
                        </>
                      )}
                      <span className={cn(
                        'text-xs px-1.5 py-0.5 rounded-full ml-auto',
                        tx.status === 'completed' ? 'bg-green-500/10 text-green-400' :
                        tx.status === 'pending' ? 'bg-yellow-500/10 text-yellow-400' :
                        'bg-red-500/10 text-red-400'
                      )}>
                        {tx.status}
                      </span>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className={cn(
                      'text-sm font-bold',
                      tx.amount > 0 ? 'text-green-400' : 'text-red-400'
                    )}>
                      {tx.amount > 0 ? '+' : ''}${Math.abs(tx.amount).toFixed(2)}
                    </p>
                    <p className="text-xs text-gray-600">USDC</p>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Refer & Earn */}
      <div className="mt-8 bg-gradient-to-r from-[#00d4aa]/10 to-[#f5a623]/10 border border-[#00d4aa]/20 rounded-xl p-5 flex items-center gap-4">
        <div className="text-3xl">🎁</div>
        <div className="flex-1">
          <p className="text-sm font-bold text-white">Refer a friend, earn $5</p>
          <p className="text-xs text-gray-400 mt-0.5">Share PanaMarket. Get $5 USDC for every friend who deposits.</p>
        </div>
        <button className="shrink-0 text-xs bg-[#00d4aa] text-black font-bold px-3 py-2 rounded-lg hover:bg-[#00b896] transition-colors flex items-center gap-1">
          <Star size={12} /> Refer
        </button>
      </div>
    </div>
  );
}
