'use client';

import Link from 'next/link';
import { Shield, Clock, AlertTriangle, CheckCircle, Lock } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

interface KycGuardProps {
  children: React.ReactNode;
  action?: string; // e.g. "trade", "deposit", "create markets"
}

export default function KycGuard({ children, action = 'trade' }: KycGuardProps) {
  const { user } = useAuth();

  // Not logged in
  if (!user) {
    return (
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 text-center">
        <div className="w-12 h-12 rounded-full bg-[#00d4aa]/10 flex items-center justify-center mx-auto mb-3">
          <Lock size={22} className="text-[#00d4aa]" />
        </div>
        <p className="text-sm font-bold text-white mb-1">Sign in to {action}</p>
        <p className="text-xs text-gray-400 mb-4">Create a free account to start trading.</p>
        <div className="flex gap-2 justify-center">
          <Link href="/auth/signup" className="px-4 py-2 bg-[#00d4aa] text-black text-sm font-bold rounded-lg hover:bg-[#00b896]">
            Get Started
          </Link>
          <Link href="/auth/login" className="px-4 py-2 bg-gray-800 text-white text-sm rounded-lg hover:bg-gray-700">
            Sign In
          </Link>
        </div>
      </div>
    );
  }

  // KYC pending
  if (user.kycStatus === 'pending') {
    return (
      <div className="bg-yellow-500/5 border border-yellow-500/20 rounded-xl p-5">
        <div className="flex items-start gap-3">
          <Clock size={20} className="text-yellow-400 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-bold text-white mb-1">KYC verification in progress</p>
            <p className="text-xs text-gray-400 leading-relaxed mb-3">
              Your identity is being verified. This usually takes less than 24 hours.
              You'll receive an SMS/email once approved.
            </p>
            <div className="flex items-center gap-2">
              <div className="flex-1 h-1.5 bg-gray-800 rounded-full overflow-hidden">
                <div className="h-full w-2/3 bg-gradient-to-r from-yellow-500 to-yellow-400 rounded-full animate-pulse" />
              </div>
              <span className="text-xs text-yellow-400 font-medium">Under review</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // KYC rejected
  if (user.kycStatus === 'rejected') {
    return (
      <div className="bg-red-500/5 border border-red-500/20 rounded-xl p-5">
        <div className="flex items-start gap-3">
          <AlertTriangle size={20} className="text-red-400 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-bold text-white mb-1">Verification failed</p>
            <p className="text-xs text-gray-400 mb-3">
              Your KYC was not approved. Please resubmit with a clearer ID document.
            </p>
            <Link href="/kyc" className="inline-flex items-center gap-1.5 text-sm font-bold text-red-400 hover:underline">
              Resubmit KYC →
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // KYC not started (tier 0, unverified)
  if (user.kycTier === 0) {
    return (
      <div className="bg-[#f5a623]/5 border border-[#f5a623]/20 rounded-xl p-5">
        <div className="flex items-start gap-3 mb-4">
          <div className="w-10 h-10 rounded-full bg-[#f5a623]/10 flex items-center justify-center shrink-0">
            <Shield size={18} className="text-[#f5a623]" />
          </div>
          <div>
            <p className="text-sm font-bold text-white mb-1">Verify your identity to {action}</p>
            <p className="text-xs text-gray-400 leading-relaxed">
              PanaMarket requires KYC verification to protect users and comply with
              financial regulations. Takes less than 2 minutes.
            </p>
          </div>
        </div>

        {/* What you need */}
        <div className="bg-gray-800/60 rounded-lg p-3 mb-4 space-y-2">
          <p className="text-xs font-semibold text-gray-300">What you'll need:</p>
          {[
            'Government-issued ID (NIN, voter's card, passport, or driver's license)',
            'Your phone number',
            'Takes less than 2 minutes',
          ].map((item, i) => (
            <div key={i} className="flex items-center gap-2 text-xs text-gray-400">
              <CheckCircle size={11} className="text-[#00d4aa] shrink-0" />
              {item}
            </div>
          ))}
        </div>

        {/* Tiers */}
        <div className="grid grid-cols-2 gap-2 mb-4">
          <div className="bg-gray-800/60 rounded-lg p-2.5 border border-[#00d4aa]/20">
            <div className="flex items-center gap-1.5 mb-1">
              <Shield size={12} className="text-[#00d4aa]" />
              <span className="text-xs font-bold text-[#00d4aa]">Tier 1 — Basic</span>
            </div>
            <p className="text-xs text-gray-400">ID number only · $500/mo limit · Approved in ~24h</p>
          </div>
          <div className="bg-gray-800/60 rounded-lg p-2.5 border border-yellow-500/20">
            <div className="flex items-center gap-1.5 mb-1">
              <Shield size={12} className="text-yellow-400" />
              <span className="text-xs font-bold text-yellow-400">Tier 2 — Full</span>
            </div>
            <p className="text-xs text-gray-400">ID + selfie · Unlimited · Approved in ~48h</p>
          </div>
        </div>

        <Link
          href="/kyc"
          className="w-full flex items-center justify-center gap-2 py-3 bg-[#f5a623] hover:bg-[#e09000] text-black text-sm font-bold rounded-xl transition-colors"
        >
          <Shield size={15} />
          Verify Identity Now — Free
        </Link>
      </div>
    );
  }

  // KYC approved — render children
  return <>{children}</>;
}
