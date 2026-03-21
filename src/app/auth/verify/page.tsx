'use client';

import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Mail, CheckCircle, AlertCircle, ArrowRight, RefreshCw } from 'lucide-react';
import { useState, Suspense } from 'react';
import { supabase } from '@/lib/supabase';

function VerifyContent() {
  const searchParams = useSearchParams();
  const email = searchParams.get('email');
  const error = searchParams.get('error');
  const [resending, setResending] = useState(false);
  const [resent, setResent] = useState(false);

  async function handleResend() {
    if (!email) return;
    setResending(true);
    await supabase.auth.resend({ type: 'signup', email });
    setResending(false);
    setResent(true);
  }

  // Confirmation failed
  if (error === 'confirmation_failed') {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center">
        <div className="w-16 h-16 rounded-full bg-red-500/10 border border-red-500/30 flex items-center justify-center mx-auto mb-4">
          <AlertCircle size={28} className="text-red-400" />
        </div>
        <h1 className="text-xl font-bold text-white mb-2">Link Expired</h1>
        <p className="text-sm text-gray-400 mb-6">
          This confirmation link has expired or already been used.<br />
          Request a new one below.
        </p>
        <Link href="/auth/signup" className="px-6 py-3 bg-[#00d4aa] text-black font-bold rounded-xl text-sm hover:bg-[#00b896]">
          Back to Sign Up
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto px-4 py-16 text-center">
      {/* Envelope animation */}
      <div className="relative w-20 h-20 mx-auto mb-6">
        <div className="w-20 h-20 rounded-full bg-[#00d4aa]/10 border border-[#00d4aa]/30 flex items-center justify-center">
          <Mail size={36} className="text-[#00d4aa]" />
        </div>
        <span className="absolute -top-1 -right-1 w-6 h-6 bg-[#f5a623] rounded-full flex items-center justify-center text-black text-xs font-black">
          1
        </span>
      </div>

      <h1 className="text-2xl font-bold text-white mb-2">Check your email</h1>
      <p className="text-sm text-gray-400 leading-relaxed mb-2">
        We sent a confirmation link to:
      </p>
      {email && (
        <p className="text-sm font-bold text-[#00d4aa] mb-6 bg-[#00d4aa]/5 border border-[#00d4aa]/20 rounded-lg px-4 py-2 inline-block">
          {email}
        </p>
      )}

      <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 mb-6 text-left space-y-3">
        {[
          { step: '1', text: 'Open your email inbox' },
          { step: '2', text: 'Find the email from PanaMarket' },
          { step: '3', text: 'Click "Confirm your email"' },
          { step: '4', text: 'You\'ll be redirected to verify your identity (KYC)' },
        ].map(item => (
          <div key={item.step} className="flex items-center gap-3 text-sm">
            <span className="w-6 h-6 rounded-full bg-[#00d4aa]/10 text-[#00d4aa] text-xs font-bold flex items-center justify-center shrink-0">
              {item.step}
            </span>
            <span className="text-gray-300">{item.text}</span>
          </div>
        ))}
      </div>

      {/* Resend */}
      {!resent ? (
        <div className="space-y-3">
          <p className="text-xs text-gray-500">Didn't receive the email? Check your spam folder or:</p>
          {email ? (
            <button
              onClick={handleResend}
              disabled={resending}
              className="flex items-center gap-2 mx-auto text-sm text-[#00d4aa] hover:underline disabled:opacity-50"
            >
              <RefreshCw size={13} className={resending ? 'animate-spin' : ''} />
              {resending ? 'Sending...' : 'Resend confirmation email'}
            </button>
          ) : (
            <Link href="/auth/signup" className="flex items-center gap-1 justify-center text-sm text-[#00d4aa] hover:underline">
              Back to sign up <ArrowRight size={13} />
            </Link>
          )}
        </div>
      ) : (
        <div className="flex items-center justify-center gap-2 text-sm text-green-400">
          <CheckCircle size={14} />
          Email resent! Check your inbox.
        </div>
      )}

      <p className="text-xs text-gray-600 mt-8">
        Already confirmed?{' '}
        <Link href="/auth/login" className="text-[#00d4aa] hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}

export default function VerifyPage() {
  return (
    <Suspense fallback={<div className="text-center py-20 text-gray-400 text-sm">Loading...</div>}>
      <VerifyContent />
    </Suspense>
  );
}
