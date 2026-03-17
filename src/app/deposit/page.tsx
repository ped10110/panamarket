'use client';

import { useState } from 'react';
import { Smartphone, CheckCircle, ArrowRight, ChevronRight, Info, Shield, Zap } from 'lucide-react';
import { getLocalCurrencyAmount } from '@/lib/utils';
import { cn } from '@/lib/utils';
import { useAuth } from '@/context/AuthContext';

const PROVIDERS = [
  {
    id: 'mpesa',
    name: 'M-Pesa',
    emoji: '🇰🇪',
    currency: 'KES',
    symbol: 'KSh',
    color: 'from-green-600 to-green-700',
    borderColor: 'border-green-600/30',
    hoverBorder: 'hover:border-green-500/50',
    selectedBorder: 'border-green-500',
    countries: ['Kenya', 'Tanzania', 'Uganda', 'Ghana', 'DRC', 'Mozambique'],
    fee: '0.5%',
    time: '~30 sec',
    minAmount: 50,
    maxAmount: 150000,
    logo: '💚',
  },
  {
    id: 'mtn',
    name: 'MTN MoMo',
    emoji: '🌍',
    currency: 'GHS',
    symbol: 'GH₵',
    color: 'from-yellow-500 to-yellow-600',
    borderColor: 'border-yellow-600/30',
    hoverBorder: 'hover:border-yellow-500/50',
    selectedBorder: 'border-yellow-500',
    countries: ['Ghana', 'Uganda', 'Rwanda', 'Cameroon', 'Ivory Coast', 'Zambia'],
    fee: '0.8%',
    time: '~1 min',
    minAmount: 5,
    maxAmount: 5000,
    logo: '💛',
  },
  {
    id: 'opay',
    name: 'OPay',
    emoji: '🇳🇬',
    currency: 'NGN',
    symbol: '₦',
    color: 'from-emerald-600 to-emerald-700',
    borderColor: 'border-emerald-600/30',
    hoverBorder: 'hover:border-emerald-500/50',
    selectedBorder: 'border-emerald-500',
    countries: ['Nigeria', 'Egypt'],
    fee: '0%',
    time: '~15 sec',
    minAmount: 500,
    maxAmount: 5000000,
    logo: '💚',
  },
  {
    id: 'airtel',
    name: 'Airtel Money',
    emoji: '🌍',
    currency: 'UGX',
    symbol: 'USh',
    color: 'from-red-600 to-red-700',
    borderColor: 'border-red-600/30',
    hoverBorder: 'hover:border-red-500/50',
    selectedBorder: 'border-red-500',
    countries: ['Uganda', 'Kenya', 'Tanzania', 'Zambia', 'Malawi', 'Nigeria', '+8 more'],
    fee: '1%',
    time: '~2 min',
    minAmount: 1000,
    maxAmount: 10000000,
    logo: '❤️',
  },
];

const QUICK_AMOUNTS_USD = [5, 10, 25, 50, 100, 250];

type Step = 'provider' | 'amount' | 'phone' | 'confirm' | 'success';

export default function DepositPage() {
  const { user, updateBalance } = useAuth();
  const [step, setStep] = useState<Step>('provider');
  const [provider, setProvider] = useState(PROVIDERS[0]);
  const [usdcAmount, setUsdcAmount] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);

  const usdcNum = parseFloat(usdcAmount) || 0;
  const localAmount = usdcNum > 0 ? getLocalCurrencyAmount(usdcNum, provider.currency) : null;
  const feeAmount = provider.fee === '0%' ? 0 : usdcNum * (parseFloat(provider.fee) / 100);
  const finalUSDC = usdcNum - feeAmount;

  function handleConfirm() {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      // Credit user balance if logged in
      if (user) {
        updateBalance(finalUSDC, {
          type: 'deposit',
          amount: finalUSDC,
          description: `Deposit via ${provider.name}`,
          provider: provider.name,
          status: 'completed',
        });
      }
      setStep('success');
    }, 2500);
  }

  const steps: { id: Step; label: string }[] = [
    { id: 'provider', label: 'Provider' },
    { id: 'amount', label: 'Amount' },
    { id: 'phone', label: 'Phone' },
    { id: 'confirm', label: 'Confirm' },
  ];
  const stepIndex = steps.findIndex(s => s.id === step);

  if (step === 'success') {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center">
        <div className="w-20 h-20 rounded-full bg-green-500/10 border border-green-500/30 flex items-center justify-center mx-auto mb-6">
          <CheckCircle size={40} className="text-green-400" />
        </div>
        <h1 className="text-2xl font-bold text-white mb-2">Deposit Successful!</h1>
        <p className="text-gray-400 mb-2">
          <strong className="text-white">${finalUSDC.toFixed(2)} USDC</strong> has been added to your account.
        </p>
        <p className="text-sm text-gray-500 mb-8">
          Confirmed via {provider.name} • {localAmount} charged
        </p>
        <div className="bg-[#111827] border border-gray-800 rounded-xl p-4 mb-6 text-left">
          <div className="flex justify-between text-sm mb-2">
            <span className="text-gray-400">Transaction ID</span>
            <span className="text-white font-mono text-xs">PM{Date.now().toString().slice(-8)}</span>
          </div>
          <div className="flex justify-between text-sm mb-2">
            <span className="text-gray-400">New Balance</span>
            <span className="text-green-400 font-bold">${user ? user.balance.toFixed(2) : (248.50 + finalUSDC).toFixed(2)} USDC</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-400">Provider</span>
            <span className="text-white">{provider.name}</span>
          </div>
        </div>
        <a
          href="/markets"
          className="block w-full py-3 bg-gradient-to-r from-[#00d4aa] to-[#00b896] text-black font-bold rounded-xl text-center hover:opacity-90 transition-opacity"
        >
          Start Trading →
        </a>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white mb-1">Deposit Funds</h1>
        <p className="text-gray-400 text-sm">Fund your account using African mobile money — no bank account required.</p>
      </div>

      {/* Progress Steps */}
      <div className="flex items-center gap-2 mb-8">
        {steps.map((s, i) => (
          <div key={s.id} className="flex items-center">
            <div className={cn(
              'flex items-center gap-1.5 text-sm font-medium',
              i < stepIndex ? 'text-green-400' : i === stepIndex ? 'text-white' : 'text-gray-600'
            )}>
              <div className={cn(
                'w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold',
                i < stepIndex ? 'bg-green-500 text-black' : i === stepIndex ? 'bg-[#00d4aa] text-black' : 'bg-gray-800 text-gray-500'
              )}>
                {i < stepIndex ? '✓' : i + 1}
              </div>
              <span className="hidden sm:block">{s.label}</span>
            </div>
            {i < steps.length - 1 && (
              <div className={cn('w-8 h-px mx-2', i < stepIndex ? 'bg-green-500' : 'bg-gray-700')} />
            )}
          </div>
        ))}
      </div>

      {/* Step 1: Select Provider */}
      {step === 'provider' && (
        <div className="space-y-3">
          <h2 className="text-base font-semibold text-white mb-4">Choose your mobile money provider</h2>
          {PROVIDERS.map(p => (
            <button
              key={p.id}
              onClick={() => { setProvider(p); setStep('amount'); }}
              className={cn(
                'w-full bg-[#111827] border rounded-xl p-4 text-left transition-all',
                p.borderColor, p.hoverBorder
              )}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={cn('w-10 h-10 rounded-xl bg-gradient-to-br flex items-center justify-center text-xl', p.color)}>
                    {p.logo}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-white">{p.name}</span>
                      <span className="text-sm">{p.emoji}</span>
                    </div>
                    <p className="text-xs text-gray-400">{p.countries.slice(0, 3).join(', ')}{p.countries.length > 3 && ` +${p.countries.length - 3} more`}</p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="flex items-center gap-2">
                    <div className={cn('text-xs px-2 py-0.5 rounded-full font-medium', p.fee === '0%' ? 'bg-green-500/10 text-green-400' : 'bg-gray-800 text-gray-300')}>
                      Fee: {p.fee}
                    </div>
                    <div className="bg-blue-500/10 text-blue-400 text-xs px-2 py-0.5 rounded-full">
                      <Zap size={10} className="inline mr-0.5" />
                      {p.time}
                    </div>
                  </div>
                  <ChevronRight size={16} className="text-gray-400 ml-auto mt-1" />
                </div>
              </div>
            </button>
          ))}

          {/* USDC direct */}
          <div className="border border-dashed border-gray-700 rounded-xl p-4 text-center">
            <p className="text-sm text-gray-400">Already have USDC or crypto?</p>
            <button className="text-sm text-[#00d4aa] hover:underline mt-1">Connect Wallet instead →</button>
          </div>
        </div>
      )}

      {/* Step 2: Amount */}
      {step === 'amount' && (
        <div className="space-y-5">
          <div className="flex items-center gap-3">
            <button onClick={() => setStep('provider')} className="text-gray-400 hover:text-white text-sm">← Back</button>
            <div className={cn('w-8 h-8 rounded-xl bg-gradient-to-br flex items-center justify-center text-lg', provider.color)}>
              {provider.logo}
            </div>
            <div>
              <p className="text-sm font-semibold text-white">{provider.name}</p>
              <p className="text-xs text-gray-400">Fee: {provider.fee} · {provider.time}</p>
            </div>
          </div>

          <div>
            <label className="text-xs text-gray-400 block mb-2">How much USDC to deposit?</label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-lg">$</span>
              <input
                type="number"
                placeholder="0.00"
                value={usdcAmount}
                onChange={e => setUsdcAmount(e.target.value)}
                className="w-full pl-8 pr-16 py-4 bg-gray-900 border border-gray-700 rounded-xl text-white text-2xl font-bold focus:outline-none focus:border-[#00d4aa] transition-colors"
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 text-sm">USDC</span>
            </div>

            {localAmount && (
              <div className="mt-3 p-3 bg-gray-900/50 rounded-xl flex items-center justify-between">
                <span className="text-sm text-gray-400">You pay ({provider.currency})</span>
                <span className="text-white font-bold">{localAmount}</span>
              </div>
            )}

            {usdcNum > 0 && provider.fee !== '0%' && (
              <div className="mt-2 p-3 bg-gray-900/50 rounded-xl space-y-1.5">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">Amount</span>
                  <span className="text-white">${usdcNum.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">Fee ({provider.fee})</span>
                  <span className="text-orange-400">-${feeAmount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm font-bold border-t border-gray-700 pt-1.5">
                  <span className="text-white">You receive</span>
                  <span className="text-green-400">${finalUSDC.toFixed(2)} USDC</span>
                </div>
              </div>
            )}
          </div>

          <div>
            <p className="text-xs text-gray-500 mb-2">Quick amounts</p>
            <div className="grid grid-cols-3 gap-2">
              {QUICK_AMOUNTS_USD.map(a => (
                <button
                  key={a}
                  onClick={() => setUsdcAmount(a.toString())}
                  className={cn(
                    'py-2.5 rounded-xl text-sm font-medium border transition-colors',
                    usdcAmount === a.toString()
                      ? 'bg-[#00d4aa]/10 border-[#00d4aa]/40 text-[#00d4aa]'
                      : 'bg-gray-800 border-gray-700 text-gray-300 hover:border-gray-500'
                  )}
                >
                  <div>${a}</div>
                  <div className="text-xs opacity-60">{getLocalCurrencyAmount(a, provider.currency)}</div>
                </button>
              ))}
            </div>
          </div>

          <p className="text-xs text-gray-500 flex items-start gap-1.5">
            <Info size={12} className="mt-0.5 shrink-0" />
            Min: {provider.symbol}{provider.minAmount.toLocaleString()} · Max: {provider.symbol}{provider.maxAmount.toLocaleString()} per transaction
          </p>

          <button
            onClick={() => setStep('phone')}
            disabled={!usdcNum || usdcNum < 1}
            className={cn(
              'w-full py-3.5 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2',
              usdcNum >= 1
                ? 'bg-gradient-to-r from-[#00d4aa] to-[#00b896] text-black hover:opacity-90'
                : 'bg-gray-800 text-gray-500 cursor-not-allowed'
            )}
          >
            Continue <ArrowRight size={16} />
          </button>
        </div>
      )}

      {/* Step 3: Phone */}
      {step === 'phone' && (
        <div className="space-y-5">
          <button onClick={() => setStep('amount')} className="text-gray-400 hover:text-white text-sm">← Back</button>

          <div>
            <h2 className="text-base font-semibold text-white mb-1">Enter your {provider.name} number</h2>
            <p className="text-sm text-gray-400">We&apos;ll send a payment prompt to this number</p>
          </div>

          <div>
            <label className="text-xs text-gray-400 block mb-1.5">Phone number</label>
            <div className="flex gap-2">
              <div className="px-3 py-3 bg-gray-900 border border-gray-700 rounded-xl text-white text-sm w-20 text-center">
                {provider.id === 'mpesa' ? '+254' : provider.id === 'opay' ? '+234' : provider.id === 'mtn' ? '+233' : '+256'}
              </div>
              <input
                type="tel"
                placeholder="712 345 678"
                value={phone}
                onChange={e => setPhone(e.target.value.replace(/\D/g, ''))}
                className="flex-1 px-4 py-3 bg-gray-900 border border-gray-700 rounded-xl text-white text-base focus:outline-none focus:border-[#00d4aa] transition-colors placeholder-gray-600"
                maxLength={12}
              />
            </div>
          </div>

          {/* What happens next */}
          <div className="bg-blue-500/5 border border-blue-500/20 rounded-xl p-4 space-y-2">
            <p className="text-sm font-semibold text-white">What happens next:</p>
            <ol className="space-y-1.5 text-sm text-gray-400">
              <li className="flex items-start gap-2"><span className="text-[#00d4aa] font-bold shrink-0">1.</span>You&apos;ll receive a push notification on your phone</li>
              <li className="flex items-start gap-2"><span className="text-[#00d4aa] font-bold shrink-0">2.</span>Enter your {provider.name} PIN to confirm</li>
              <li className="flex items-start gap-2"><span className="text-[#00d4aa] font-bold shrink-0">3.</span>USDC is credited to your PanaMarket account instantly</li>
            </ol>
          </div>

          <div className="flex items-center gap-2 text-xs text-gray-500">
            <Shield size={12} className="text-[#00d4aa]" />
            256-bit encrypted · Your PIN is never shared with PanaMarket
          </div>

          <button
            onClick={() => setStep('confirm')}
            disabled={phone.length < 9}
            className={cn(
              'w-full py-3.5 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2',
              phone.length >= 9
                ? 'bg-gradient-to-r from-[#00d4aa] to-[#00b896] text-black hover:opacity-90'
                : 'bg-gray-800 text-gray-500 cursor-not-allowed'
            )}
          >
            Continue <ArrowRight size={16} />
          </button>
        </div>
      )}

      {/* Step 4: Confirm */}
      {step === 'confirm' && (
        <div className="space-y-5">
          <button onClick={() => setStep('phone')} className="text-gray-400 hover:text-white text-sm">← Back</button>

          <div>
            <h2 className="text-base font-semibold text-white mb-1">Confirm your deposit</h2>
            <p className="text-sm text-gray-400">Review the details before confirming</p>
          </div>

          <div className="bg-[#111827] border border-gray-800 rounded-xl divide-y divide-gray-800">
            {[
              { label: 'Provider', value: `${provider.emoji} ${provider.name}` },
              { label: 'Phone', value: `...${phone.slice(-4)}` },
              { label: 'Local amount', value: localAmount || '' },
              { label: 'Fee', value: provider.fee === '0%' ? 'Free 🎉' : `${provider.fee} (-$${feeAmount.toFixed(2)})` },
              { label: 'USDC received', value: `$${finalUSDC.toFixed(2)} USDC`, bold: true },
            ].map(row => (
              <div key={row.label} className="flex justify-between items-center px-4 py-3 text-sm">
                <span className="text-gray-400">{row.label}</span>
                <span className={row.bold ? 'text-green-400 font-bold text-base' : 'text-white'}>{row.value}</span>
              </div>
            ))}
          </div>

          <button
            onClick={handleConfirm}
            disabled={loading}
            className="w-full py-4 bg-gradient-to-r from-[#00d4aa] to-[#00b896] text-black font-bold rounded-xl hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin" />
                Waiting for {provider.name} confirmation...
              </>
            ) : (
              <>
                <Smartphone size={18} />
                Confirm & Send Payment Prompt
              </>
            )}
          </button>

          {loading && (
            <div className="text-center">
              <p className="text-sm text-[#00d4aa] animate-pulse">📱 Check your phone for the {provider.name} prompt...</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
