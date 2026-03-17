import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number, currency = 'USD'): string {
  if (amount >= 1_000_000) {
    return `$${(amount / 1_000_000).toFixed(1)}M`;
  }
  if (amount >= 1_000) {
    return `$${(amount / 1_000).toFixed(1)}K`;
  }
  return `$${amount.toFixed(2)}`;
}

export function formatPercent(value: number): string {
  return `${(value * 100).toFixed(0)}%`;
}

export function formatPrice(price: number): string {
  return `${(price * 100).toFixed(1)}¢`;
}

export function daysUntil(dateStr: string): number {
  const now = new Date();
  const target = new Date(dateStr);
  const diff = target.getTime() - now.getTime();
  return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
}

export function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function getPriceColor(price: number): string {
  if (price >= 0.6) return 'text-green-400';
  if (price >= 0.4) return 'text-yellow-400';
  return 'text-red-400';
}

export function getMobileMoneyRate(provider: string): { fee: string; time: string } {
  const rates: Record<string, { fee: string; time: string }> = {
    mpesa: { fee: '0.5%', time: '~30 sec' },
    mtn: { fee: '0.8%', time: '~1 min' },
    opay: { fee: '0%', time: '~15 sec' },
    airtel: { fee: '1%', time: '~2 min' },
  };
  return rates[provider] || { fee: '1%', time: '~2 min' };
}

export function getLocalCurrencyAmount(usdcAmount: number, currency: string): string {
  const rates: Record<string, { rate: number; symbol: string }> = {
    NGN: { rate: 1580, symbol: '₦' },
    KES: { rate: 132, symbol: 'KSh' },
    ZAR: { rate: 18.4, symbol: 'R' },
    GHS: { rate: 15.2, symbol: 'GH₵' },
    ETB: { rate: 57.3, symbol: 'Br' },
    UGX: { rate: 3750, symbol: 'USh' },
    TZS: { rate: 2680, symbol: 'TSh' },
  };
  const r = rates[currency];
  if (!r) return `$${usdcAmount.toFixed(2)}`;
  const local = (usdcAmount * r.rate).toLocaleString('en', { maximumFractionDigits: 0 });
  return `${r.symbol}${local}`;
}
