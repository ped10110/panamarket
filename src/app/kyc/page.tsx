'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Shield, CheckCircle, ChevronRight, AlertCircle,
  User, Phone, CreditCard, Camera, ArrowLeft
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';
import { cn } from '@/lib/utils';

type Tier = 1 | 2;
type Step = 'choose' | 'form' | 'submitted';

const ID_TYPES = [
  { value: 'nin', label: 'NIN (National Identification Number)', countries: ['Nigeria'] },
  { value: 'voters_card', label: "Voter's Card", countries: ['Nigeria', 'Ghana', 'Kenya'] },
  { value: 'national_id', label: 'National ID Card', countries: ['All'] },
  { value: 'passport', label: 'International Passport', countries: ['All'] },
  { value: 'drivers_license', label: "Driver's License", countries: ['All'] },
  { value: 'huduma_namba', label: 'Huduma Namba', countries: ['Kenya'] },
  { value: 'ghana_card', label: 'Ghana Card', countries: ['Ghana'] },
  { value: 'smart_id', label: 'Smart ID Card', countries: ['South Africa'] },
];

export default function KycPage() {
  const { user, refreshUser } = useAuth();
  const router = useRouter();

  const [tier, setTier] = useState<Tier>(1);
  const [step, setStep] = useState<Step>('choose');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    fullName: user?.name ?? '',
    phone: user?.phone ?? '',
    idType: '',
    idNumber: '',
    country: user?.country ?? 'Nigeria',
  });

  function set(key: string, val: string) {
    setForm(p => ({ ...p, [key]: val }));
    setError('');
  }

  function validate(): boolean {
    if (!form.fullName.trim()) { setError('Full name is required'); return false; }
    if (!form.phone.trim()) { setError('Phone number is required'); return false; }
    if (!form.idType) { setError('Please select an ID type'); return false; }
    if (!form.idNumber.trim()) { setError('ID number is required'); return false; }
    return true;
  }

  async function handleSubmit() {
    if (!user) { router.push('/auth/login'); return; }
    if (!validate()) return;

    setSubmitting(true);
    setError('');

    const { error: err } = await supabase.from('kyc_submissions').insert({
      user_id: user.id,
      tier_requested: tier,
      full_name: form.fullName,
      phone: form.phone,
      id_type: form.idType,
      id_number: form.idNumber,
      country: form.country,
      status: 'pending',
    });

    if (err) {
      setError(err.message);
      setSubmitting(false);
      return;
    }

    // Update profile kyc_status to pending
    await supabase.from('profiles').update({ kyc_status: 'pending' }).eq('id', user.id);
    await refreshUser();

    setSubmitting(false);
    setStep('submitted');
  }

  // Already verified
  if (user?.kycTier && user.kycTier >= 1) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center">
        <div className="w-16 h-16 rounded-full bg-green-500/10 border border-green-500/30 flex items-center justify-center mx-auto mb-4">
          <CheckCircle size={28} className="text-green-400" />
        </div>
        <h1 className="text-xl font-bold text-white mb-2">Already Verified</h1>
        <p className="text-sm text-gray-400 mb-2">
          Your identity is verified (Tier {user.kycTier}).
        </p>
        <p className="text-xs text-gray-500 mb-6">
          {user.kycTier === 1
            ? 'Upgrade to Tier 2 for unlimited trading.'
            : 'You have full access to all features.'}
        </p>
        {user.kycTier === 1 && (
          <button onClick={() => { setTier(2); setStep('form'); }} className="px-6 py-2.5 bg-yellow-500/10 border border-yellow-500/20 text-yellow-400 rounded-xl text-sm font-bold hover:bg-yellow-500/20 mr-3">
            Upgrade to Tier 2
          </button>
        )}
        <Link href="/markets" className="px-6 py-2.5 bg-[#00d4aa] text-black rounded-xl text-sm font-bold hover:bg-[#00b896]">
          Start Trading
        </Link>
      </div>
    );
  }

  // Pending
  if (user?.kycStatus === 'pending') {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center">
        <div className="w-16 h-16 rounded-full bg-yellow-500/10 border border-yellow-500/30 flex items-center justify-center mx-auto mb-4 animate-pulse">
          <Shield size={28} className="text-yellow-400" />
        </div>
        <h1 className="text-xl font-bold text-white mb-2">Under Review</h1>
        <p className="text-sm text-gray-400 mb-6">
          Your KYC submission is being reviewed. You'll receive a notification once approved (usually within 24 hours).
        </p>
        <Link href="/markets" className="text-sm text-[#00d4aa] hover:underline">
          Browse markets while you wait →
        </Link>
      </div>
    );
  }

  if (step === 'submitted') {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center">
        <div className="w-20 h-20 rounded-full bg-[#00d4aa]/10 border border-[#00d4aa]/30 flex items-center justify-center mx-auto mb-6">
          <CheckCircle size={36} className="text-[#00d4aa]" />
        </div>
        <h1 className="text-2xl font-bold text-white mb-2">KYC Submitted!</h1>
        <p className="text-sm text-gray-400 leading-relaxed mb-6">
          Your Tier {tier} verification is under review.<br />
          You'll receive an SMS/email once approved.<br />
          <span className="text-gray-500">Usually within 24 hours.</span>
        </p>
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 mb-6 text-left space-y-2">
          {[
            'Moderator verifies your ID details',
            'Your account gets upgraded to Tier ' + tier,
            'You can start trading immediately after approval',
          ].map((step, i) => (
            <div key={i} className="flex items-center gap-2 text-xs text-gray-400">
              <span className="w-5 h-5 rounded-full bg-[#00d4aa]/10 text-[#00d4aa] text-xs font-bold flex items-center justify-center shrink-0">{i + 1}</span>
              {step}
            </div>
          ))}
        </div>
        <Link href="/markets" className="w-full flex items-center justify-center py-3 bg-[#00d4aa] text-black font-bold rounded-xl text-sm hover:bg-[#00b896]">
          Browse Markets
        </Link>
      </div>
    );
  }

  if (step === 'choose') {
    return (
      <div className="max-w-xl mx-auto px-4 py-8">
        <div className="flex items-center gap-3 mb-8">
          <Link href="/markets" className="p-2 bg-gray-800 rounded-lg hover:bg-gray-700 transition-colors">
            <ArrowLeft size={16} className="text-gray-400" />
          </Link>
          <div>
            <h1 className="text-xl font-bold text-white">Verify Your Identity</h1>
            <p className="text-sm text-gray-400">Required to start trading on PanaMarket</p>
          </div>
        </div>

        {/* Why KYC */}
        <div className="bg-blue-500/5 border border-blue-500/20 rounded-xl p-4 mb-6">
          <p className="text-xs text-blue-400 font-semibold mb-1">Why is KYC required?</p>
          <p className="text-xs text-gray-400 leading-relaxed">
            PanaMarket handles real money. KYC protects you from fraud, prevents money laundering,
            and keeps the platform compliant with financial regulations across Africa.
            Your data is encrypted and never shared with third parties.
          </p>
        </div>

        <div className="space-y-3 mb-6">
          {/* Tier 1 */}
          <button
            onClick={() => { setTier(1); setStep('form'); }}
            className={cn(
              'w-full text-left bg-gray-900 border rounded-xl p-5 hover:border-[#00d4aa]/40 transition-colors group',
              tier === 1 ? 'border-[#00d4aa]/40' : 'border-gray-800'
            )}
          >
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-[#00d4aa]/10 flex items-center justify-center">
                  <Shield size={16} className="text-[#00d4aa]" />
                </div>
                <div>
                  <p className="text-sm font-bold text-white">Tier 1 — Basic KYC</p>
                  <p className="text-xs text-gray-500">Recommended for most users</p>
                </div>
              </div>
              <ChevronRight size={16} className="text-gray-500 group-hover:text-[#00d4aa] mt-1 transition-colors" />
            </div>
            <div className="space-y-1.5">
              {['ID type + number only (no photo needed)', 'Deposit up to $500/month', 'Trade up to $200 per position', 'Approved within 24 hours'].map((f, i) => (
                <div key={i} className="flex items-center gap-2 text-xs text-gray-400">
                  <CheckCircle size={11} className="text-[#00d4aa] shrink-0" /> {f}
                </div>
              ))}
            </div>
          </button>

          {/* Tier 2 */}
          <button
            onClick={() => { setTier(2); setStep('form'); }}
            className="w-full text-left bg-gray-900 border border-gray-800 rounded-xl p-5 hover:border-yellow-500/40 transition-colors group"
          >
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-yellow-500/10 flex items-center justify-center">
                  <Shield size={16} className="text-yellow-400" />
                </div>
                <div>
                  <p className="text-sm font-bold text-white">Tier 2 — Full KYC</p>
                  <p className="text-xs text-gray-500">For high-volume traders</p>
                </div>
              </div>
              <ChevronRight size={16} className="text-gray-500 group-hover:text-yellow-400 mt-1 transition-colors" />
            </div>
            <div className="space-y-1.5">
              {['ID number + photo + selfie', 'Unlimited deposits & trades', 'Create verified markets', 'Apply for Verified Creator status'].map((f, i) => (
                <div key={i} className="flex items-center gap-2 text-xs text-gray-400">
                  <CheckCircle size={11} className="text-yellow-400 shrink-0" /> {f}
                </div>
              ))}
            </div>
          </button>
        </div>

        <p className="text-xs text-gray-600 text-center">
          🔒 Your data is encrypted. We never sell personal information.
        </p>
      </div>
    );
  }

  // Form step
  return (
    <div className="max-w-xl mx-auto px-4 py-8">
      <div className="flex items-center gap-3 mb-8">
        <button onClick={() => setStep('choose')} className="p-2 bg-gray-800 rounded-lg hover:bg-gray-700 transition-colors">
          <ArrowLeft size={16} className="text-gray-400" />
        </button>
        <div>
          <h1 className="text-xl font-bold text-white">
            {tier === 1 ? 'Basic KYC — Tier 1' : 'Full KYC — Tier 2'}
          </h1>
          <p className="text-sm text-gray-400">Fill in your details exactly as on your ID</p>
        </div>
      </div>

      <div className="space-y-4">
        {/* Full name */}
        <div>
          <label className="text-xs font-medium text-gray-400 block mb-1.5 flex items-center gap-1">
            <User size={11} /> Full Name (as on ID)
          </label>
          <input
            value={form.fullName}
            onChange={e => set('fullName', e.target.value)}
            placeholder="e.g. Chidi Emmanuel Okafor"
            className="w-full px-3 py-3 bg-gray-900 border border-gray-700 rounded-xl text-white text-sm placeholder-gray-600 focus:outline-none focus:border-[#00d4aa] transition-colors"
          />
        </div>

        {/* Phone */}
        <div>
          <label className="text-xs font-medium text-gray-400 block mb-1.5 flex items-center gap-1">
            <Phone size={11} /> Phone Number
          </label>
          <input
            value={form.phone}
            onChange={e => set('phone', e.target.value)}
            placeholder="+234 801 234 5678"
            className="w-full px-3 py-3 bg-gray-900 border border-gray-700 rounded-xl text-white text-sm placeholder-gray-600 focus:outline-none focus:border-[#00d4aa] transition-colors"
          />
        </div>

        {/* Country */}
        <div>
          <label className="text-xs font-medium text-gray-400 block mb-1.5">Country</label>
          <select
            value={form.country}
            onChange={e => set('country', e.target.value)}
            className="w-full px-3 py-3 bg-gray-900 border border-gray-700 rounded-xl text-white text-sm focus:outline-none focus:border-[#00d4aa] transition-colors"
          >
            {['Nigeria', 'Kenya', 'South Africa', 'Ghana', 'Ethiopia', 'Tanzania', 'Uganda', 'Rwanda', 'Senegal', 'Morocco', 'Egypt', 'Other'].map(c => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>

        {/* ID Type */}
        <div>
          <label className="text-xs font-medium text-gray-400 block mb-1.5 flex items-center gap-1">
            <CreditCard size={11} /> ID Type
          </label>
          <select
            value={form.idType}
            onChange={e => set('idType', e.target.value)}
            className="w-full px-3 py-3 bg-gray-900 border border-gray-700 rounded-xl text-white text-sm focus:outline-none focus:border-[#00d4aa] transition-colors"
          >
            <option value="">Select ID type...</option>
            {ID_TYPES.map(t => (
              <option key={t.value} value={t.value}>{t.label}</option>
            ))}
          </select>
        </div>

        {/* ID Number */}
        <div>
          <label className="text-xs font-medium text-gray-400 block mb-1.5">ID Number</label>
          <input
            value={form.idNumber}
            onChange={e => set('idNumber', e.target.value)}
            placeholder="Enter your ID number"
            className="w-full px-3 py-3 bg-gray-900 border border-gray-700 rounded-xl text-white text-sm placeholder-gray-600 focus:outline-none focus:border-[#00d4aa] transition-colors"
          />
        </div>

        {/* Tier 2 extras */}
        {tier === 2 && (
          <div className="bg-yellow-500/5 border border-yellow-500/20 rounded-xl p-4 space-y-3">
            <p className="text-xs font-semibold text-yellow-400 flex items-center gap-1">
              <Camera size={12} /> Tier 2 — Document Upload
            </p>
            <p className="text-xs text-gray-400">
              Photo upload coming soon. For now, submit your ID details and our team will contact you via email to complete the photo verification step.
            </p>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="flex items-center gap-2 bg-red-500/10 border border-red-500/20 rounded-lg p-3">
            <AlertCircle size={14} className="text-red-400 shrink-0" />
            <p className="text-xs text-red-400">{error}</p>
          </div>
        )}

        {/* Consent */}
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-3">
          <p className="text-xs text-gray-500 leading-relaxed">
            By submitting, you confirm that the information provided is accurate and agree to PanaMarket's{' '}
            <span className="text-[#00d4aa]">Terms of Service</span> and{' '}
            <span className="text-[#00d4aa]">Privacy Policy</span>.
            Your data is encrypted and stored securely.
          </p>
        </div>

        <button
          onClick={handleSubmit}
          disabled={submitting}
          className="w-full py-3.5 bg-[#f5a623] hover:bg-[#e09000] text-black font-bold rounded-xl text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          <Shield size={15} />
          {submitting ? 'Submitting...' : `Submit Tier ${tier} KYC`}
        </button>

        <p className="text-xs text-gray-600 text-center">
          🔒 256-bit encrypted · Never sold to third parties
        </p>
      </div>
    </div>
  );
}
