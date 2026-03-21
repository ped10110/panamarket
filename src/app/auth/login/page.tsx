'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, Phone, Mail, Shield } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { cn } from '@/lib/utils';

type Method = 'phone' | 'email';

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();

  const [method, setMethod] = useState<Method>('phone');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleLogin() {
    if (!identifier || !password) {
      setError('Please fill in all fields');
      return;
    }
    setLoading(true);
    setError('');
    try {
      // Supabase auth uses email; phone users get a generated email
      const email = method === 'email'
        ? identifier
        : `${identifier.replace(/\D/g, '')}@panamarket.phone`;
      await login(email, password);
      router.push('/wallet');
    } catch {
      setError('Invalid credentials. Please try again.');
    } finally {
      setLoading(false);
    }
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
          <h1 className="text-2xl font-bold text-white">Welcome back</h1>
          <p className="text-gray-400 text-sm mt-1">
            Don&apos;t have an account?{' '}
            <Link href="/auth/signup" className="text-[#00d4aa] hover:underline">Sign up free</Link>
          </p>
        </div>

        <div className="bg-[#111827] border border-gray-800 rounded-2xl p-6 space-y-5">
          {/* Method toggle */}
          <div className="flex gap-1 bg-gray-900 p-1 rounded-xl">
            <button
              onClick={() => { setMethod('phone'); setIdentifier(''); }}
              className={cn(
                'flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-sm font-medium transition-colors',
                method === 'phone' ? 'bg-[#111827] text-white shadow' : 'text-gray-400 hover:text-white'
              )}
            >
              <Phone size={14} /> Phone
            </button>
            <button
              onClick={() => { setMethod('email'); setIdentifier(''); }}
              className={cn(
                'flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-sm font-medium transition-colors',
                method === 'email' ? 'bg-[#111827] text-white shadow' : 'text-gray-400 hover:text-white'
              )}
            >
              <Mail size={14} /> Email
            </button>
          </div>

          {/* Identifier input */}
          <div>
            <label className="text-xs font-medium text-gray-300 block mb-1.5">
              {method === 'phone' ? 'Phone Number' : 'Email Address'}
            </label>
            <input
              type={method === 'phone' ? 'tel' : 'email'}
              placeholder={method === 'phone' ? '+234 812 345 6789' : 'you@example.com'}
              value={identifier}
              onChange={e => { setIdentifier(e.target.value); setError(''); }}
              className="w-full px-4 py-2.5 bg-gray-900 border border-gray-700 focus:border-[#00d4aa] rounded-xl text-white text-sm focus:outline-none transition-colors placeholder-gray-600"
            />
          </div>

          {/* Password */}
          <div>
            <div className="flex justify-between mb-1.5">
              <label className="text-xs font-medium text-gray-300">Password</label>
              <Link href="#" className="text-xs text-[#00d4aa] hover:underline">Forgot password?</Link>
            </div>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter your password"
                value={password}
                onChange={e => { setPassword(e.target.value); setError(''); }}
                onKeyDown={e => e.key === 'Enter' && handleLogin()}
                className="w-full px-4 py-2.5 pr-10 bg-gray-900 border border-gray-700 focus:border-[#00d4aa] rounded-xl text-white text-sm focus:outline-none transition-colors placeholder-gray-600"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {/* Error */}
          {error && (
            <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
              {error}
            </p>
          )}

          {/* Demo hint */}
          <div className="bg-[#00d4aa]/5 border border-[#00d4aa]/20 rounded-lg p-3 text-xs text-gray-400">
            <span className="text-[#00d4aa] font-medium">Demo mode:</span> Enter any phone/email and any password to sign in.
          </div>

          {/* Login button */}
          <button
            onClick={handleLogin}
            disabled={loading}
            className="w-full py-3 bg-gradient-to-r from-[#00d4aa] to-[#00b896] text-black font-bold rounded-xl hover:opacity-90 transition-opacity text-sm flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin" />
                Signing in...
              </>
            ) : 'Sign In'}
          </button>

          {/* Divider */}
          <div className="flex items-center gap-3">
            <div className="flex-1 h-px bg-gray-800" />
            <span className="text-xs text-gray-500">or sign in with</span>
            <div className="flex-1 h-px bg-gray-800" />
          </div>

          {/* Social/wallet options */}
          <div className="grid grid-cols-3 gap-2">
            {[
              { label: 'Google', emoji: '🔵', disabled: false },
              { label: 'Apple', emoji: '🍎', disabled: false },
              { label: 'MetaMask', emoji: '🦊', disabled: true },
            ].map(opt => (
              <button
                key={opt.label}
                disabled={opt.disabled}
                className={cn(
                  'flex flex-col items-center gap-1 py-2.5 bg-gray-900 border border-gray-700 rounded-xl text-xs transition-colors',
                  opt.disabled ? 'opacity-40 cursor-not-allowed' : 'hover:border-gray-500 text-gray-300'
                )}
              >
                <span className="text-base">{opt.emoji}</span>
                {opt.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5 justify-center text-xs text-gray-500">
            <Shield size={12} className="text-[#00d4aa]" />
            Secured with 256-bit encryption
          </div>
        </div>

        <p className="text-center text-xs text-gray-600 mt-6">
          By signing in you agree to our{' '}
          <Link href="#" className="text-gray-400 hover:text-white">Terms</Link> and{' '}
          <Link href="#" className="text-gray-400 hover:text-white">Privacy Policy</Link>
        </p>
      </div>
    </div>
  );
}
