'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, Phone, Mail, CheckCircle, ChevronDown, ArrowRight, Shield } from 'lucide-react';
import { useAuth, SignupData } from '@/context/AuthContext';
import { cn } from '@/lib/utils';

const COUNTRIES = [
  'Nigeria', 'Kenya', 'South Africa', 'Ghana', 'Ethiopia', 'Tanzania',
  'Uganda', 'Rwanda', 'Senegal', 'Morocco', 'Egypt', 'Ivory Coast',
  'Cameroon', 'Zambia', 'Other',
];

const PHONE_PREFIXES: Record<string, string> = {
  Nigeria: '+234', Kenya: '+254', 'South Africa': '+27', Ghana: '+233',
  Ethiopia: '+251', Tanzania: '+255', Uganda: '+256', Rwanda: '+250',
  Senegal: '+221', Morocco: '+212', Egypt: '+20', 'Ivory Coast': '+225',
  Cameroon: '+237', Zambia: '+260', Other: '+',
};

type Method = 'phone' | 'email';
type Step = 'method' | 'details' | 'otp' | 'done';

export default function SignupPage() {
  const { signup } = useAuth();
  const router = useRouter();

  const [method, setMethod] = useState<Method>('phone');
  const [step, setStep] = useState<Step>('method');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [otp, setOtp] = useState(['', '', '', '', '', '']);

  const [form, setForm] = useState({
    name: '',
    identifier: '',
    password: '',
    confirmPassword: '',
    country: 'Nigeria',
    agree: false,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  function update(key: string, val: string | boolean) {
    setForm(p => ({ ...p, [key]: val }));
    setErrors(p => ({ ...p, [key]: '' }));
  }

  function validate(): boolean {
    const e: Record<string, string> = {};
    if (!form.name.trim()) e.name = 'Name is required';
    if (!form.identifier.trim()) e.identifier = method === 'phone' ? 'Phone number is required' : 'Email is required';
    if (method === 'email' && !/\S+@\S+\.\S+/.test(form.identifier)) e.identifier = 'Enter a valid email';
    if (method === 'phone' && form.identifier.replace(/\D/g, '').length < 9) e.identifier = 'Enter a valid phone number';
    if (form.password.length < 8) e.password = 'Password must be at least 8 characters';
    if (form.password !== form.confirmPassword) e.confirmPassword = 'Passwords do not match';
    if (!form.agree) e.agree = 'You must accept the terms';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleSubmit() {
    if (!validate()) return;
    if (method === 'email') {
      setLoading(true);
      try {
        await signup({ name: form.name, identifier: form.identifier, password: form.password, country: form.country, method });
        router.push(`/auth/verify?email=${encodeURIComponent(form.identifier)}`);
      } catch (err: unknown) {
        setErrors({ identifier: err instanceof Error ? err.message : 'Signup failed. Please try again.' });
      } finally {
        setLoading(false);
      }
    } else {
      setStep('otp');
    }
  }

  async function handleOtp() {
    const code = otp.join('');
    if (code.length < 6) return;
    setLoading(true);
    try {
      const data: SignupData = {
        name: form.name,
        identifier: form.identifier,
        password: form.password,
        country: form.country,
        method,
      };
      await signup(data);
      // Redirect to verify page — user must confirm email before trading
      const email = method === 'email'
        ? form.identifier
        : `${form.identifier.replace(/\D/g, '')}@panamarket.phone`;
      router.push(`/auth/verify?email=${encodeURIComponent(email)}`);
    } finally {
      setLoading(false);
    }
  }

  function handleOtpInput(idx: number, val: string) {
    if (!/^\d*$/.test(val)) return;
    const next = [...otp];
    next[idx] = val.slice(-1);
    setOtp(next);
    if (val && idx < 5) {
      document.getElementById(`otp-${idx + 1}`)?.focus();
    }
  }

  if (step === 'done') {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="text-center">
          <div className="w-20 h-20 rounded-full bg-green-500/10 border border-green-500/30 flex items-center justify-center mx-auto mb-6">
            <CheckCircle size={40} className="text-green-400" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">Welcome to PanaMarket!</h2>
          <p className="text-gray-400">Taking you to your wallet...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 mb-6">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#00d4aa] to-[#f5a623] flex items-center justify-center text-black font-bold">
              P
            </div>
            <span className="font-bold text-xl">
              <span className="gradient-text">Pana</span>
              <span className="text-white">Market</span>
            </span>
          </Link>
          <h1 className="text-2xl font-bold text-white">Create your account</h1>
          <p className="text-gray-400 text-sm mt-1">
            Already have an account?{' '}
            <Link href="/auth/login" className="text-[#00d4aa] hover:underline">Sign in</Link>
          </p>
        </div>

        <div className="bg-[#111827] border border-gray-800 rounded-2xl p-6">

          {/* Step: Choose method */}
          {step === 'method' && (
            <div className="space-y-4">
              <p className="text-sm font-semibold text-white mb-3">How would you like to sign up?</p>

              <button
                onClick={() => { setMethod('phone'); setStep('details'); }}
                className="w-full flex items-center gap-4 p-4 bg-gray-900 border border-gray-700 hover:border-[#00d4aa]/50 rounded-xl transition-colors group"
              >
                <div className="w-10 h-10 rounded-xl bg-green-500/10 flex items-center justify-center">
                  <Phone size={20} className="text-green-400" />
                </div>
                <div className="text-left flex-1">
                  <p className="text-sm font-semibold text-white">Phone Number</p>
                  <p className="text-xs text-gray-400">Recommended · Works with M-Pesa, MTN MoMo, OPay</p>
                </div>
                <ArrowRight size={16} className="text-gray-500 group-hover:text-[#00d4aa] transition-colors" />
              </button>

              <button
                onClick={() => { setMethod('email'); setStep('details'); }}
                className="w-full flex items-center gap-4 p-4 bg-gray-900 border border-gray-700 hover:border-[#00d4aa]/50 rounded-xl transition-colors group"
              >
                <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center">
                  <Mail size={20} className="text-blue-400" />
                </div>
                <div className="text-left flex-1">
                  <p className="text-sm font-semibold text-white">Email Address</p>
                  <p className="text-xs text-gray-400">Sign up with your email</p>
                </div>
                <ArrowRight size={16} className="text-gray-500 group-hover:text-[#00d4aa] transition-colors" />
              </button>

              {/* Divider */}
              <div className="flex items-center gap-3 my-2">
                <div className="flex-1 h-px bg-gray-800" />
                <span className="text-xs text-gray-500">or connect</span>
                <div className="flex-1 h-px bg-gray-800" />
              </div>

              <button className="w-full flex items-center gap-4 p-4 bg-gray-900 border border-gray-700 hover:border-gray-600 rounded-xl transition-colors opacity-60 cursor-not-allowed">
                <div className="w-10 h-10 rounded-xl bg-purple-500/10 flex items-center justify-center text-base">
                  🦊
                </div>
                <div className="text-left">
                  <p className="text-sm font-semibold text-white">Crypto Wallet</p>
                  <p className="text-xs text-gray-400">MetaMask, WalletConnect — coming soon</p>
                </div>
              </button>
            </div>
          )}

          {/* Step: Fill details */}
          {step === 'details' && (
            <div className="space-y-4">
              <button onClick={() => setStep('method')} className="text-xs text-gray-400 hover:text-white flex items-center gap-1 mb-2">
                ← Back
              </button>

              {/* Method indicator */}
              <div className="flex items-center gap-2 p-2 bg-gray-900/50 rounded-lg mb-1">
                {method === 'phone' ? <Phone size={14} className="text-green-400" /> : <Mail size={14} className="text-blue-400" />}
                <span className="text-xs text-gray-300">Signing up with {method === 'phone' ? 'phone number' : 'email'}</span>
                <button onClick={() => setStep('method')} className="ml-auto text-xs text-[#00d4aa] hover:underline">change</button>
              </div>

              {/* Full name */}
              <div>
                <label className="text-xs font-medium text-gray-300 block mb-1.5">Full Name</label>
                <input
                  type="text"
                  placeholder="e.g. Amara Okafor"
                  value={form.name}
                  onChange={e => update('name', e.target.value)}
                  className={cn(
                    'w-full px-4 py-2.5 bg-gray-900 border rounded-xl text-white text-sm focus:outline-none transition-colors placeholder-gray-600',
                    errors.name ? 'border-red-500' : 'border-gray-700 focus:border-[#00d4aa]'
                  )}
                />
                {errors.name && <p className="text-xs text-red-400 mt-1">{errors.name}</p>}
              </div>

              {/* Country */}
              <div>
                <label className="text-xs font-medium text-gray-300 block mb-1.5">Country</label>
                <div className="relative">
                  <select
                    value={form.country}
                    onChange={e => update('country', e.target.value)}
                    className="w-full px-4 py-2.5 bg-gray-900 border border-gray-700 rounded-xl text-white text-sm focus:outline-none focus:border-[#00d4aa] appearance-none cursor-pointer"
                  >
                    {COUNTRIES.map(c => <option key={c}>{c}</option>)}
                  </select>
                  <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                </div>
              </div>

              {/* Phone or Email */}
              <div>
                <label className="text-xs font-medium text-gray-300 block mb-1.5">
                  {method === 'phone' ? 'Phone Number' : 'Email Address'}
                </label>
                {method === 'phone' ? (
                  <div className="flex gap-2">
                    <div className="px-3 py-2.5 bg-gray-900 border border-gray-700 rounded-xl text-white text-sm w-20 text-center shrink-0">
                      {PHONE_PREFIXES[form.country] || '+'}
                    </div>
                    <input
                      type="tel"
                      placeholder="812 345 6789"
                      value={form.identifier}
                      onChange={e => update('identifier', e.target.value.replace(/\D/g, ''))}
                      className={cn(
                        'flex-1 px-4 py-2.5 bg-gray-900 border rounded-xl text-white text-sm focus:outline-none transition-colors placeholder-gray-600',
                        errors.identifier ? 'border-red-500' : 'border-gray-700 focus:border-[#00d4aa]'
                      )}
                    />
                  </div>
                ) : (
                  <input
                    type="email"
                    placeholder="amara@example.com"
                    value={form.identifier}
                    onChange={e => update('identifier', e.target.value)}
                    className={cn(
                      'w-full px-4 py-2.5 bg-gray-900 border rounded-xl text-white text-sm focus:outline-none transition-colors placeholder-gray-600',
                      errors.identifier ? 'border-red-500' : 'border-gray-700 focus:border-[#00d4aa]'
                    )}
                  />
                )}
                {errors.identifier && <p className="text-xs text-red-400 mt-1">{errors.identifier}</p>}
              </div>

              {/* Password */}
              <div>
                <label className="text-xs font-medium text-gray-300 block mb-1.5">Password</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="At least 8 characters"
                    value={form.password}
                    onChange={e => update('password', e.target.value)}
                    className={cn(
                      'w-full px-4 py-2.5 pr-10 bg-gray-900 border rounded-xl text-white text-sm focus:outline-none transition-colors placeholder-gray-600',
                      errors.password ? 'border-red-500' : 'border-gray-700 focus:border-[#00d4aa]'
                    )}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                {errors.password && <p className="text-xs text-red-400 mt-1">{errors.password}</p>}
                {/* Password strength */}
                {form.password && (
                  <div className="flex gap-1 mt-1.5">
                    {[1, 2, 3, 4].map(i => (
                      <div key={i} className={cn('flex-1 h-1 rounded-full transition-colors', {
                        'bg-red-500': form.password.length >= i * 2 && form.password.length < 8,
                        'bg-yellow-500': form.password.length >= 8 && i <= 2,
                        'bg-green-500': form.password.length >= 8 && /[A-Z]/.test(form.password) && /\d/.test(form.password) && i <= 4,
                        'bg-gray-700': form.password.length < i * 2,
                      })} />
                    ))}
                  </div>
                )}
              </div>

              {/* Confirm password */}
              <div>
                <label className="text-xs font-medium text-gray-300 block mb-1.5">Confirm Password</label>
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Repeat your password"
                  value={form.confirmPassword}
                  onChange={e => update('confirmPassword', e.target.value)}
                  className={cn(
                    'w-full px-4 py-2.5 bg-gray-900 border rounded-xl text-white text-sm focus:outline-none transition-colors placeholder-gray-600',
                    errors.confirmPassword ? 'border-red-500' : form.confirmPassword && form.confirmPassword === form.password ? 'border-green-500' : 'border-gray-700 focus:border-[#00d4aa]'
                  )}
                />
                {errors.confirmPassword && <p className="text-xs text-red-400 mt-1">{errors.confirmPassword}</p>}
              </div>

              {/* Terms */}
              <div>
                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.agree}
                    onChange={e => update('agree', e.target.checked)}
                    className="mt-0.5 w-4 h-4 accent-[#00d4aa]"
                  />
                  <span className="text-xs text-gray-400 leading-relaxed">
                    I agree to the{' '}
                    <Link href="#" className="text-[#00d4aa] hover:underline">Terms of Service</Link>
                    {' '}and{' '}
                    <Link href="#" className="text-[#00d4aa] hover:underline">Privacy Policy</Link>.
                    I confirm I am 18+ and not from a restricted jurisdiction.
                  </span>
                </label>
                {errors.agree && <p className="text-xs text-red-400 mt-1">{errors.agree}</p>}
              </div>

              <button
                onClick={handleSubmit}
                disabled={loading}
                className="w-full py-3 bg-gradient-to-r from-[#00d4aa] to-[#00b896] text-black font-bold rounded-xl hover:opacity-90 transition-opacity text-sm disabled:opacity-60 flex items-center justify-center gap-2"
              >
                {loading ? (
                  <><div className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin" /> Creating account...</>
                ) : (
                  method === 'email' ? 'Create Account' : 'Continue — Verify Phone'
                )}
              </button>

              <div className="flex items-center gap-1.5 justify-center text-xs text-gray-500">
                <Shield size={12} className="text-[#00d4aa]" />
                Your data is encrypted and never sold
              </div>
            </div>
          )}

          {/* Step: OTP verification */}
          {step === 'otp' && (
            <div className="space-y-5">
              <div className="text-center">
                <div className="w-14 h-14 rounded-full bg-[#00d4aa]/10 border border-[#00d4aa]/30 flex items-center justify-center mx-auto mb-4">
                  {method === 'phone' ? <Phone size={24} className="text-[#00d4aa]" /> : <Mail size={24} className="text-[#00d4aa]" />}
                </div>
                <h3 className="text-base font-bold text-white mb-1">Verify your {method === 'phone' ? 'phone' : 'email'}</h3>
                <p className="text-sm text-gray-400">
                  We sent a 6-digit code to{' '}
                  <span className="text-white">
                    {method === 'phone' ? `${PHONE_PREFIXES[form.country]} ${form.identifier}` : form.identifier}
                  </span>
                </p>
              </div>

              {/* OTP inputs */}
              <div className="flex gap-2 justify-center">
                {otp.map((digit, i) => (
                  <input
                    key={i}
                    id={`otp-${i}`}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={e => handleOtpInput(i, e.target.value)}
                    onKeyDown={e => {
                      if (e.key === 'Backspace' && !digit && i > 0) {
                        document.getElementById(`otp-${i - 1}`)?.focus();
                      }
                    }}
                    className={cn(
                      'w-11 h-12 text-center text-lg font-bold bg-gray-900 border rounded-xl text-white focus:outline-none transition-colors',
                      digit ? 'border-[#00d4aa]' : 'border-gray-700 focus:border-[#00d4aa]'
                    )}
                  />
                ))}
              </div>

              {/* Demo hint */}
              <p className="text-center text-xs text-gray-500">
                Demo mode: enter any 6 digits (e.g. <button onClick={() => setOtp(['1','2','3','4','5','6'])} className="text-[#00d4aa] hover:underline">123456</button>)
              </p>

              <button
                onClick={handleOtp}
                disabled={otp.join('').length < 6 || loading}
                className={cn(
                  'w-full py-3 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2',
                  otp.join('').length === 6 && !loading
                    ? 'bg-gradient-to-r from-[#00d4aa] to-[#00b896] text-black hover:opacity-90'
                    : 'bg-gray-800 text-gray-500 cursor-not-allowed'
                )}
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-gray-500 border-t-white rounded-full animate-spin" />
                    Creating account...
                  </>
                ) : 'Verify & Create Account'}
              </button>

              <p className="text-center text-xs text-gray-500">
                Didn&apos;t receive the code?{' '}
                <button className="text-[#00d4aa] hover:underline">Resend in 30s</button>
              </p>
            </div>
          )}
        </div>

        {/* KYC tiers info */}
        <div className="mt-6 p-4 bg-[#111827]/60 border border-gray-800 rounded-xl">
          <p className="text-xs font-semibold text-white mb-2">Account tiers:</p>
          <div className="space-y-1.5">
            {[
              { tier: 'Tier 0', label: 'Phone only', limit: 'Up to $50/day', color: 'text-gray-400' },
              { tier: 'Tier 1', label: 'ID verified', limit: 'Up to $500/day', color: 'text-[#00d4aa]' },
              { tier: 'Tier 2', label: 'Full KYC', limit: 'Unlimited', color: 'text-[#f5a623]' },
            ].map(t => (
              <div key={t.tier} className="flex items-center justify-between text-xs">
                <span className={t.color}>{t.tier} — {t.label}</span>
                <span className="text-gray-500">{t.limit}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
