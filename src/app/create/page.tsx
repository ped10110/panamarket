'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Globe2, MapPin, CheckCircle, Info, AlertCircle, ChevronDown,
  Shield, Users, Star, Clock, DollarSign, Lightbulb, ArrowRight
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/context/AuthContext';
import { resolutionSourceLabels } from '@/lib/data';
import { MarketScope, MarketCategory, ResolutionSource } from '@/lib/types';

// ─── DATA ─────────────────────────────────────────────────────────────────────

const LOCAL_CATEGORIES = [
  { value: 'elections', label: '🗳️ Elections', desc: 'Presidential, parliamentary, local government' },
  { value: 'politics', label: '🏛️ Politics', desc: 'Policy, governance, leadership outcomes' },
  { value: 'sports', label: '⚽ Sports', desc: 'AFCON, CAF, local leagues, athletics' },
  { value: 'economics', label: '📈 Economics', desc: 'Inflation, exchange rates, GDP, trade' },
  { value: 'agriculture', label: '🌾 Agriculture', desc: 'Harvests, commodity prices, weather' },
  { value: 'technology', label: '📱 Technology', desc: 'Fintech, startups, mobile money, adoption' },
  { value: 'entertainment', label: '🎭 Entertainment', desc: 'Nollywood, Afrobeats, awards, reality TV' },
];

const INTERNATIONAL_CATEGORIES = [
  { value: 'sports', label: '⚽ Sports', desc: 'FIFA World Cup, UEFA, Olympics, global leagues' },
  { value: 'politics', label: '🏛️ World Politics', desc: 'US, EU, UN, geopolitics' },
  { value: 'economics', label: '📈 Global Economics', desc: 'Fed rates, oil price, inflation, trade wars' },
  { value: 'crypto', label: '₿ Crypto & Web3', desc: 'Bitcoin, Ethereum, altcoins, DeFi, NFTs' },
  { value: 'technology', label: '💻 Technology', desc: 'AI, big tech, IPOs, tech regulation' },
  { value: 'elections', label: '🗳️ World Elections', desc: 'US, UK, EU, major global elections' },
];

const AFRICAN_COUNTRIES = [
  'Nigeria', 'Kenya', 'South Africa', 'Ghana', 'Ethiopia', 'Tanzania',
  'Uganda', 'Rwanda', 'Senegal', 'Ivory Coast', 'Morocco', 'Egypt',
  'Cameroon', 'Zambia', 'Zimbabwe', 'Mozambique', 'Angola', 'DRC',
  'Sudan', 'Tunisia', 'Algeria', 'Libya', 'Somalia', 'Mali',
  'Burkina Faso', 'Niger', 'Chad', 'Central African Republic',
  'Gabon', 'Congo', 'Botswana', 'Namibia', 'Lesotho', 'Eswatini',
  'All Africa', 'East Africa', 'West Africa', 'Southern Africa', 'North Africa',
];

const INTERNATIONAL_REGIONS = [
  'USA', 'European Union', 'United Kingdom', 'China', 'India',
  'Global / Worldwide', 'Middle East', 'Asia Pacific', 'Latin America',
];

const EXAMPLES = {
  local: [
    'Will Nigeria\'s naira strengthen past ₦1500 by June 2026?',
    'Will WAEC cancel the 2026 WASSCE in Nigeria?',
    'Will Kenya\'s maize harvest exceed 50M bags this season?',
    'Will Zenith Bank acquire another bank before Dec 2026?',
    'Will MTN Nigeria achieve 100M subscribers in 2026?',
  ],
  international: [
    'Will Bitcoin reach $200,000 before end of 2026?',
    'Will the US Federal Reserve cut rates in May 2026?',
    'Will a WTA player from Africa win a Grand Slam in 2026?',
    'Will OpenAI IPO before end of 2026?',
    'Will Brent crude oil cross $100/barrel in 2026?',
  ],
};

type Step = 'scope' | 'question' | 'details' | 'resolution' | 'liquidity' | 'review' | 'submitted';

// ─── COMPONENT ────────────────────────────────────────────────────────────────
export default function CreatePage() {
  const { user } = useAuth();
  const router = useRouter();

  const [scope, setScope] = useState<MarketScope>('local');
  const [step, setStep] = useState<Step>('scope');
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    title: '',
    description: '',
    category: '' as MarketCategory | '',
    country: '',
    endDate: '',
    resolutionSource: '' as ResolutionSource | '',
    resolutionDetails: '',
    initialLiquidity: '100',
    creatorFee: '1',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  function set(key: string, val: string) {
    setForm(p => ({ ...p, [key]: val }));
    setErrors(p => ({ ...p, [key]: '' }));
  }

  function validate(fields: string[]): boolean {
    const e: Record<string, string> = {};
    fields.forEach(f => {
      if (!form[f as keyof typeof form]) e[f] = 'This field is required';
    });
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleSubmit() {
    setSubmitting(true);
    await new Promise(r => setTimeout(r, 1800));
    setSubmitting(false);
    setStep('submitted');
  }

  const categories = scope === 'local' ? LOCAL_CATEGORIES : INTERNATIONAL_CATEGORIES;
  const countries = scope === 'local' ? AFRICAN_COUNTRIES : INTERNATIONAL_REGIONS;

  const stepOrder: Step[] = ['scope', 'question', 'details', 'resolution', 'liquidity', 'review'];
  const stepIdx = stepOrder.indexOf(step);

  const creatorEarnings = (vol: number) =>
    (vol * parseFloat(form.creatorFee || '1') / 100).toFixed(0);

  if (step === 'submitted') {
    const isVerified = user?.kycTier && user.kycTier >= 1;
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center">
        <div className="w-20 h-20 rounded-full bg-[#00d4aa]/10 border border-[#00d4aa]/30 flex items-center justify-center mx-auto mb-6">
          <CheckCircle size={40} className="text-[#00d4aa]" />
        </div>
        <h1 className="text-2xl font-bold text-white mb-2">
          {isVerified ? 'Market Published!' : 'Proposal Submitted!'}
        </h1>
        <p className="text-gray-400 mb-6 text-sm leading-relaxed">
          {isVerified
            ? `"${form.title}" is now live and open for trading.`
            : `"${form.title}" has been submitted for review. Our team will approve or request changes within 24 hours.`}
        </p>

        {!isVerified && (
          <div className="bg-[#f5a623]/5 border border-[#f5a623]/20 rounded-xl p-4 mb-6 text-left">
            <p className="text-sm font-semibold text-white mb-1 flex items-center gap-1.5">
              <Clock size={14} className="text-[#f5a623]" /> What happens next
            </p>
            <ol className="space-y-1.5 text-xs text-gray-400">
              <li className="flex gap-2"><span className="text-[#00d4aa] font-bold">1.</span>Moderator reviews your question for clarity and fairness</li>
              <li className="flex gap-2"><span className="text-[#00d4aa] font-bold">2.</span>You receive a notification: Approved / Changes needed</li>
              <li className="flex gap-2"><span className="text-[#00d4aa] font-bold">3.</span>Your ${form.initialLiquidity} USDC is locked as initial liquidity</li>
              <li className="flex gap-2"><span className="text-[#00d4aa] font-bold">4.</span>Market goes live — you start earning {form.creatorFee}% on every trade</li>
            </ol>
          </div>
        )}

        <div className="flex flex-col gap-3">
          <Link href="/markets" className="py-3 bg-gradient-to-r from-[#00d4aa] to-[#00b896] text-black font-bold rounded-xl text-sm hover:opacity-90">
            Browse Markets
          </Link>
          <button
            onClick={() => { setStep('scope'); setForm({ title: '', description: '', category: '', country: '', endDate: '', resolutionSource: '', resolutionDetails: '', initialLiquidity: '100', creatorFee: '1' }); }}
            className="py-3 bg-gray-800 text-white font-medium rounded-xl text-sm border border-gray-700 hover:bg-gray-700"
          >
            Create Another Market
          </button>
          {user && (
            <Link href="/my-markets" className="text-sm text-[#00d4aa] hover:underline text-center">
              View My Submissions →
            </Link>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white mb-1">Create a Market</h1>
        <p className="text-sm text-gray-400">
          Ask a question about the future. Earn fees when traders participate.
        </p>
      </div>

      {/* Auth check */}
      {!user && (
        <div className="bg-[#f5a623]/5 border border-[#f5a623]/20 rounded-xl p-4 mb-6 flex items-center gap-3">
          <AlertCircle size={18} className="text-[#f5a623] shrink-0" />
          <div className="flex-1">
            <p className="text-sm font-semibold text-white">Sign in to create markets</p>
            <p className="text-xs text-gray-400">You need an account to submit market proposals.</p>
          </div>
          <Link href="/auth/signup" className="shrink-0 text-xs bg-[#00d4aa] text-black font-bold px-3 py-1.5 rounded-lg">
            Sign Up
          </Link>
        </div>
      )}

      {/* Progress bar */}
      {step !== 'scope' && (
        <div className="mb-8">
          <div className="flex items-center justify-between text-xs text-gray-500 mb-2">
            <span>Step {stepIdx} of {stepOrder.length - 1}</span>
            <span className="capitalize">{step}</span>
          </div>
          <div className="h-1.5 bg-gray-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#00d4aa] to-[#f5a623] rounded-full transition-all duration-300"
              style={{ width: `${(stepIdx / (stepOrder.length - 1)) * 100}%` }}
            />
          </div>
        </div>
      )}

      {/* ── STEP: Scope ───────────────────────────────────────────────────── */}
      {step === 'scope' && (
        <div className="space-y-4">
          <p className="text-base font-semibold text-white mb-2">What kind of market do you want to create?</p>

          <button
            onClick={() => { setScope('local'); setStep('question'); }}
            className="w-full group bg-[#111827] border border-gray-800 hover:border-[#00d4aa]/50 rounded-xl p-5 text-left transition-all"
          >
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#00d4aa]/20 to-[#f5a623]/20 flex items-center justify-center text-2xl shrink-0">
                🌍
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <p className="font-bold text-white">Local African Market</p>
                  <span className="text-xs bg-[#00d4aa]/10 text-[#00d4aa] px-2 py-0.5 rounded-full font-medium">Recommended</span>
                </div>
                <p className="text-sm text-gray-400 mb-3">
                  Predict outcomes specific to Africa — elections, sports, economics, agriculture, tech
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {['🗳️ Elections', '⚽ AFCON', '📈 Naira rate', '🌾 Cocoa harvest', '📱 M-Pesa'].map(tag => (
                    <span key={tag} className="text-xs bg-gray-800 text-gray-400 px-2 py-0.5 rounded-full">{tag}</span>
                  ))}
                </div>
              </div>
              <ArrowRight size={18} className="text-gray-600 group-hover:text-[#00d4aa] transition-colors mt-1 shrink-0" />
            </div>
            <div className="mt-4 pt-4 border-t border-gray-800 grid grid-cols-3 gap-3 text-center text-xs">
              <div>
                <p className="font-bold text-white">89</p>
                <p className="text-gray-500">Live markets</p>
              </div>
              <div>
                <p className="font-bold text-[#00d4aa]">$25</p>
                <p className="text-gray-500">Min liquidity</p>
              </div>
              <div>
                <p className="font-bold text-white">All tiers</p>
                <p className="text-gray-500">Who can create</p>
              </div>
            </div>
          </button>

          <button
            onClick={() => { setScope('international'); setStep('question'); }}
            className="w-full group bg-[#111827] border border-gray-800 hover:border-blue-500/50 rounded-xl p-5 text-left transition-all"
          >
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-blue-500/10 flex items-center justify-center text-2xl shrink-0">
                🌐
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <p className="font-bold text-white">International Market</p>
                  <span className="text-xs bg-blue-500/10 text-blue-400 px-2 py-0.5 rounded-full font-medium">Global</span>
                </div>
                <p className="text-sm text-gray-400 mb-3">
                  Predict global outcomes — World Cup, crypto prices, US elections, Fed rates, oil price
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {['₿ Bitcoin', '🇺🇸 US Election', '⚽ World Cup', '📊 Fed Rates', '🛢️ Oil Price'].map(tag => (
                    <span key={tag} className="text-xs bg-gray-800 text-gray-400 px-2 py-0.5 rounded-full">{tag}</span>
                  ))}
                </div>
              </div>
              <ArrowRight size={18} className="text-gray-600 group-hover:text-blue-400 transition-colors mt-1 shrink-0" />
            </div>
            <div className="mt-4 pt-4 border-t border-gray-800 grid grid-cols-3 gap-3 text-center text-xs">
              <div>
                <p className="font-bold text-white">53</p>
                <p className="text-gray-500">Live markets</p>
              </div>
              <div>
                <p className="font-bold text-white">$50</p>
                <p className="text-gray-500">Min liquidity</p>
              </div>
              <div>
                <p className="font-bold text-white">Tier 1+</p>
                <p className="text-gray-500">Who can create</p>
              </div>
            </div>
          </button>

          {/* How creation works */}
          <div className="bg-[#111827] border border-gray-800 rounded-xl p-4 mt-2">
            <p className="text-sm font-semibold text-white mb-3 flex items-center gap-1.5">
              <Lightbulb size={15} className="text-[#f5a623]" /> How market creation works
            </p>
            <div className="space-y-2.5">
              {[
                { icon: Users, color: 'text-blue-400', title: 'Community creates', desc: 'You write the question, set the resolution date and source' },
                { icon: Shield, color: 'text-[#00d4aa]', title: 'Review (24h for new creators)', desc: 'Moderators check clarity — Verified Creators skip this' },
                { icon: DollarSign, color: 'text-green-400', title: 'You earn fees', desc: 'Earn 0.5–2% on every trade in your market, forever' },
                { icon: Star, color: 'text-yellow-400', title: 'Build reputation', desc: 'Good creators get Verified status and higher visibility' },
              ].map(item => (
                <div key={item.title} className="flex items-start gap-3">
                  <item.icon size={15} className={`${item.color} mt-0.5 shrink-0`} />
                  <div>
                    <p className="text-xs font-semibold text-white">{item.title}</p>
                    <p className="text-xs text-gray-400">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── STEP: Question ────────────────────────────────────────────────── */}
      {step === 'question' && (
        <div className="space-y-5">
          <div className="flex items-center gap-2">
            <button onClick={() => setStep('scope')} className="text-xs text-gray-400 hover:text-white">← Back</button>
            <div className={cn(
              'flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full font-medium',
              scope === 'local' ? 'bg-[#00d4aa]/10 text-[#00d4aa]' : 'bg-blue-500/10 text-blue-400'
            )}>
              {scope === 'local' ? <MapPin size={11} /> : <Globe2 size={11} />}
              {scope === 'local' ? 'Local African' : 'International'} Market
            </div>
          </div>

          {/* Example questions */}
          <div className="bg-[#111827] border border-gray-800 rounded-xl p-4">
            <p className="text-xs text-gray-400 mb-2 flex items-center gap-1"><Lightbulb size={12} className="text-[#f5a623]" /> Example questions</p>
            <div className="space-y-1.5">
              {EXAMPLES[scope].map(ex => (
                <button
                  key={ex}
                  onClick={() => set('title', ex)}
                  className="block w-full text-left text-xs text-gray-300 hover:text-white py-1 px-2 rounded-lg hover:bg-gray-800 transition-colors"
                >
                  → {ex}
                </button>
              ))}
            </div>
          </div>

          {/* Title input */}
          <div>
            <label className="text-sm font-medium text-white block mb-1.5">Your Market Question *</label>
            <textarea
              rows={3}
              placeholder={scope === 'local'
                ? "e.g. Will Nigeria's inflation fall below 20% by December 2026?"
                : "e.g. Will Bitcoin reach $150,000 before end of 2026?"}
              value={form.title}
              onChange={e => set('title', e.target.value)}
              className={cn(
                'w-full px-4 py-3 bg-gray-900 border rounded-xl text-white text-sm focus:outline-none transition-colors placeholder-gray-600 resize-none',
                errors.title ? 'border-red-500' : 'border-gray-700 focus:border-[#00d4aa]'
              )}
            />
            <div className="flex justify-between mt-1">
              {errors.title ? <p className="text-xs text-red-400">{errors.title}</p> : <span />}
              <p className="text-xs text-gray-600">{form.title.length}/200</p>
            </div>

            {/* Tips */}
            <div className="mt-2 space-y-1">
              {[
                { ok: form.title.includes('?'), text: 'Ends with a question mark' },
                { ok: form.title.length >= 20, text: 'At least 20 characters' },
                { ok: /\b(2026|2027|Q[1-4]|Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\b/i.test(form.title), text: 'Contains a specific date or timeframe' },
              ].map(tip => (
                <p key={tip.text} className={cn('text-xs flex items-center gap-1.5', tip.ok ? 'text-green-400' : 'text-gray-600')}>
                  <span>{tip.ok ? '✓' : '○'}</span> {tip.text}
                </p>
              ))}
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="text-sm font-medium text-white block mb-1.5">Additional Context <span className="text-gray-500 font-normal">(optional)</span></label>
            <textarea
              rows={2}
              placeholder="Add any background context traders should know..."
              value={form.description}
              onChange={e => set('description', e.target.value)}
              className="w-full px-4 py-3 bg-gray-900 border border-gray-700 focus:border-[#00d4aa] rounded-xl text-white text-sm focus:outline-none transition-colors placeholder-gray-600 resize-none"
            />
          </div>

          <button
            onClick={() => { if (validate(['title'])) setStep('details'); }}
            className={cn(
              'w-full py-3.5 rounded-xl font-bold text-sm transition-all',
              form.title.length >= 10
                ? 'bg-gradient-to-r from-[#00d4aa] to-[#00b896] text-black hover:opacity-90'
                : 'bg-gray-800 text-gray-500 cursor-not-allowed'
            )}
          >
            Continue — Set Details →
          </button>
        </div>
      )}

      {/* ── STEP: Details ─────────────────────────────────────────────────── */}
      {step === 'details' && (
        <div className="space-y-5">
          <button onClick={() => setStep('question')} className="text-xs text-gray-400 hover:text-white">← Back</button>

          <div className="grid grid-cols-2 gap-3">
            {/* Category */}
            <div className="col-span-2">
              <label className="text-sm font-medium text-white block mb-2">Category *</label>
              <div className="grid grid-cols-2 gap-2">
                {categories.map(cat => (
                  <button
                    key={cat.value}
                    onClick={() => set('category', cat.value)}
                    className={cn(
                      'text-left p-3 rounded-xl border transition-all',
                      form.category === cat.value
                        ? 'bg-[#00d4aa]/10 border-[#00d4aa]/50 text-white'
                        : 'bg-gray-900 border-gray-700 text-gray-400 hover:border-gray-500'
                    )}
                  >
                    <p className="text-sm font-medium">{cat.label}</p>
                    <p className="text-xs text-gray-500 mt-0.5 leading-tight">{cat.desc}</p>
                  </button>
                ))}
              </div>
              {errors.category && <p className="text-xs text-red-400 mt-1">{errors.category}</p>}
            </div>

            {/* Country/Region */}
            <div className="col-span-2 sm:col-span-1">
              <label className="text-sm font-medium text-white block mb-1.5">
                {scope === 'local' ? 'Country / Region *' : 'Region *'}
              </label>
              <div className="relative">
                <select
                  value={form.country}
                  onChange={e => set('country', e.target.value)}
                  className={cn(
                    'w-full px-4 py-2.5 bg-gray-900 border rounded-xl text-white text-sm focus:outline-none appearance-none cursor-pointer',
                    errors.country ? 'border-red-500' : 'border-gray-700 focus:border-[#00d4aa]'
                  )}
                >
                  <option value="">Select...</option>
                  {countries.map(c => <option key={c}>{c}</option>)}
                </select>
                <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
              </div>
              {errors.country && <p className="text-xs text-red-400 mt-1">{errors.country}</p>}
            </div>

            {/* End date */}
            <div className="col-span-2 sm:col-span-1">
              <label className="text-sm font-medium text-white block mb-1.5">Resolution Date *</label>
              <input
                type="date"
                value={form.endDate}
                onChange={e => set('endDate', e.target.value)}
                min={new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0]}
                className={cn(
                  'w-full px-4 py-2.5 bg-gray-900 border rounded-xl text-white text-sm focus:outline-none transition-colors',
                  errors.endDate ? 'border-red-500' : 'border-gray-700 focus:border-[#00d4aa]'
                )}
              />
              {errors.endDate && <p className="text-xs text-red-400 mt-1">{errors.endDate}</p>}
              <p className="text-xs text-gray-500 mt-1">Must be at least 7 days from today</p>
            </div>
          </div>

          <button
            onClick={() => { if (validate(['category', 'country', 'endDate'])) setStep('resolution'); }}
            className={cn(
              'w-full py-3.5 rounded-xl font-bold text-sm transition-all',
              form.category && form.country && form.endDate
                ? 'bg-gradient-to-r from-[#00d4aa] to-[#00b896] text-black hover:opacity-90'
                : 'bg-gray-800 text-gray-500 cursor-not-allowed'
            )}
          >
            Continue — Resolution →
          </button>
        </div>
      )}

      {/* ── STEP: Resolution ──────────────────────────────────────────────── */}
      {step === 'resolution' && (
        <div className="space-y-5">
          <button onClick={() => setStep('details')} className="text-xs text-gray-400 hover:text-white">← Back</button>

          <div className="bg-yellow-500/5 border border-yellow-500/20 rounded-xl p-4 flex items-start gap-2">
            <AlertCircle size={16} className="text-yellow-400 mt-0.5 shrink-0" />
            <div>
              <p className="text-sm font-semibold text-white mb-0.5">Resolution determines payouts</p>
              <p className="text-xs text-gray-400">Be very specific. Ambiguous markets will be disputed, costing you your staked liquidity.</p>
            </div>
          </div>

          {/* Resolution source */}
          <div>
            <label className="text-sm font-medium text-white block mb-2">Official Resolution Source *</label>
            <div className="space-y-2">
              {Object.entries(resolutionSourceLabels)
                .filter(([key]) => {
                  if (scope === 'local') return !['chainlink'].includes(key);
                  return !['community_reporters'].includes(key);
                })
                .map(([key, label]) => (
                  <button
                    key={key}
                    onClick={() => set('resolutionSource', key)}
                    className={cn(
                      'w-full text-left px-4 py-3 rounded-xl border transition-all text-sm',
                      form.resolutionSource === key
                        ? 'bg-[#00d4aa]/10 border-[#00d4aa]/50 text-white'
                        : 'bg-gray-900 border-gray-700 text-gray-400 hover:border-gray-500'
                    )}
                  >
                    {label}
                  </button>
                ))}
            </div>
            {errors.resolutionSource && <p className="text-xs text-red-400 mt-1">{errors.resolutionSource}</p>}
          </div>

          {/* Resolution criteria */}
          <div>
            <label className="text-sm font-medium text-white block mb-1.5">Exact Resolution Criteria *</label>
            <textarea
              rows={4}
              placeholder={scope === 'local'
                ? "e.g. Resolves YES if the Central Bank of Nigeria officially reports CPI inflation below 20% for December 2026 in their monthly release."
                : "e.g. Resolves YES if CoinMarketCap shows BTC/USD closing price at or above $150,000 on any single day before Dec 31, 2026 23:59 UTC."}
              value={form.resolutionDetails}
              onChange={e => set('resolutionDetails', e.target.value)}
              className={cn(
                'w-full px-4 py-3 bg-gray-900 border rounded-xl text-white text-sm focus:outline-none transition-colors placeholder-gray-600 resize-none',
                errors.resolutionDetails ? 'border-red-500' : 'border-gray-700 focus:border-[#00d4aa]'
              )}
            />
            {errors.resolutionDetails && <p className="text-xs text-red-400 mt-1">{errors.resolutionDetails}</p>}
          </div>

          {/* Resolution process info */}
          <div className="bg-[#111827] border border-gray-800 rounded-xl p-4">
            <p className="text-xs font-semibold text-white mb-2 flex items-center gap-1.5">
              <Info size={12} className="text-[#00d4aa]" /> Resolution process
            </p>
            <ol className="space-y-1.5 text-xs text-gray-400">
              <li className="flex gap-2"><span className="text-[#00d4aa] font-bold shrink-0">1.</span>On resolution date, you submit the outcome (YES or NO)</li>
              <li className="flex gap-2"><span className="text-[#00d4aa] font-bold shrink-0">2.</span>72-hour challenge window opens for traders to dispute</li>
              <li className="flex gap-2"><span className="text-[#00d4aa] font-bold shrink-0">3.</span>If challenged: community vote + UMA oracle verification</li>
              <li className="flex gap-2"><span className="text-[#00d4aa] font-bold shrink-0">4.</span>Winning YES or NO shares pay out $1 each</li>
            </ol>
          </div>

          <button
            onClick={() => { if (validate(['resolutionSource', 'resolutionDetails'])) setStep('liquidity'); }}
            className={cn(
              'w-full py-3.5 rounded-xl font-bold text-sm transition-all',
              form.resolutionSource && form.resolutionDetails
                ? 'bg-gradient-to-r from-[#00d4aa] to-[#00b896] text-black hover:opacity-90'
                : 'bg-gray-800 text-gray-500 cursor-not-allowed'
            )}
          >
            Continue — Set Liquidity →
          </button>
        </div>
      )}

      {/* ── STEP: Liquidity ───────────────────────────────────────────────── */}
      {step === 'liquidity' && (
        <div className="space-y-5">
          <button onClick={() => setStep('resolution')} className="text-xs text-gray-400 hover:text-white">← Back</button>

          <div>
            <label className="text-sm font-medium text-white block mb-1">Initial Liquidity (USDC) *</label>
            <p className="text-xs text-gray-400 mb-2">
              This seeds the market so traders can buy/sell immediately. You earn back fees over time.
              Minimum: ${scope === 'local' ? '25' : '50'} USDC.
            </p>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">$</span>
              <input
                type="number"
                value={form.initialLiquidity}
                onChange={e => set('initialLiquidity', e.target.value)}
                className="w-full pl-8 pr-16 py-3 bg-gray-900 border border-gray-700 focus:border-[#00d4aa] rounded-xl text-white text-base focus:outline-none transition-colors"
                min={scope === 'local' ? '25' : '50'}
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 text-sm">USDC</span>
            </div>
            <div className="flex gap-2 mt-2">
              {(scope === 'local' ? ['25', '50', '100', '250', '500'] : ['50', '100', '250', '500', '1000']).map(v => (
                <button
                  key={v}
                  onClick={() => set('initialLiquidity', v)}
                  className={cn(
                    'flex-1 py-1.5 text-xs rounded-lg border transition-colors',
                    form.initialLiquidity === v
                      ? 'bg-[#00d4aa]/10 border-[#00d4aa]/40 text-[#00d4aa]'
                      : 'bg-gray-800 border-gray-700 text-gray-400 hover:border-gray-500'
                  )}
                >
                  ${v}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-sm font-medium text-white block mb-1">Creator Fee per Trade</label>
            <p className="text-xs text-gray-400 mb-2">You earn this % of every trade. Higher fee = more earnings, but fewer traders.</p>
            <div className="flex gap-2">
              {['0.5', '1', '1.5', '2'].map(v => (
                <button
                  key={v}
                  onClick={() => set('creatorFee', v)}
                  className={cn(
                    'flex-1 py-3 text-sm rounded-xl border font-medium transition-colors',
                    form.creatorFee === v
                      ? 'bg-[#00d4aa]/10 border-[#00d4aa]/40 text-[#00d4aa]'
                      : 'bg-gray-800 border-gray-700 text-gray-400 hover:border-gray-500'
                  )}
                >
                  {v}%
                </button>
              ))}
            </div>
          </div>

          {/* Earnings estimate */}
          <div className="bg-green-500/5 border border-green-500/20 rounded-xl p-4">
            <p className="text-sm font-semibold text-white mb-1">Your Potential Creator Earnings</p>
            <p className="text-xs text-gray-400 mb-3">At {form.creatorFee}% fee — if your market gets:</p>
            <div className="grid grid-cols-3 gap-2 text-center">
              {[
                { label: 'Small ($10K vol)', vol: 10000 },
                { label: 'Medium ($100K vol)', vol: 100000 },
                { label: 'Large ($1M vol)', vol: 1000000 },
              ].map(s => (
                <div key={s.label} className="bg-black/20 rounded-xl p-2.5">
                  <p className="text-[#00d4aa] font-black text-base">${creatorEarnings(s.vol)}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{s.label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Current balance */}
          {user && (
            <div className="flex items-center justify-between text-sm bg-[#111827] border border-gray-800 rounded-xl px-4 py-3">
              <span className="text-gray-400">Your balance</span>
              <span className={cn(
                'font-bold',
                user.balance >= parseFloat(form.initialLiquidity) ? 'text-green-400' : 'text-red-400'
              )}>
                ${user.balance.toFixed(2)} USDC
                {user.balance < parseFloat(form.initialLiquidity) && (
                  <Link href="/deposit" className="ml-2 text-xs text-[#00d4aa] hover:underline">+ Add funds</Link>
                )}
              </span>
            </div>
          )}

          <button
            onClick={() => setStep('review')}
            className="w-full py-3.5 bg-gradient-to-r from-[#00d4aa] to-[#00b896] text-black font-bold rounded-xl hover:opacity-90 transition-opacity text-sm"
          >
            Review & Submit →
          </button>
        </div>
      )}

      {/* ── STEP: Review ──────────────────────────────────────────────────── */}
      {step === 'review' && (
        <div className="space-y-5">
          <button onClick={() => setStep('liquidity')} className="text-xs text-gray-400 hover:text-white">← Back</button>

          <h2 className="text-base font-bold text-white">Review your market</h2>

          {/* Scope badge */}
          <div className={cn(
            'inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full font-medium',
            scope === 'local' ? 'bg-[#00d4aa]/10 text-[#00d4aa] border border-[#00d4aa]/20' : 'bg-blue-500/10 text-blue-400 border border-blue-500/20'
          )}>
            {scope === 'local' ? <MapPin size={11} /> : <Globe2 size={11} />}
            {scope === 'local' ? 'Local African Market' : 'International Market'}
          </div>

          <div className="bg-[#111827] border border-gray-800 rounded-xl divide-y divide-gray-800">
            {[
              { label: 'Question', value: form.title, bold: true },
              { label: 'Category', value: categories.find(c => c.value === form.category)?.label || form.category },
              { label: 'Country / Region', value: form.country },
              { label: 'Resolves', value: form.endDate },
              { label: 'Resolution Source', value: resolutionSourceLabels[form.resolutionSource as ResolutionSource] || form.resolutionSource },
              { label: 'Resolution Criteria', value: form.resolutionDetails, small: true },
              { label: 'Initial Liquidity', value: `$${form.initialLiquidity} USDC` },
              { label: 'Creator Fee', value: `${form.creatorFee}% per trade` },
            ].map(row => (
              <div key={row.label} className="px-4 py-3">
                <p className="text-xs text-gray-500 mb-0.5">{row.label}</p>
                <p className={cn(
                  'text-white',
                  row.bold ? 'text-sm font-semibold' : row.small ? 'text-xs text-gray-300' : 'text-sm'
                )}>
                  {row.value}
                </p>
              </div>
            ))}
          </div>

          {/* Cost summary */}
          <div className="bg-[#111827] border border-gray-800 rounded-xl p-4">
            <p className="text-sm font-semibold text-white mb-3">Cost to publish</p>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-400">Initial liquidity</span>
                <span className="text-white">${form.initialLiquidity}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Market creation fee</span>
                <span className="text-white">$5.00</span>
              </div>
              <div className="flex justify-between font-bold border-t border-gray-700 pt-2">
                <span className="text-white">Total deducted</span>
                <span className="text-[#00d4aa]">${(parseFloat(form.initialLiquidity) + 5).toFixed(2)} USDC</span>
              </div>
            </div>
          </div>

          {/* Creator type info */}
          <div className={cn(
            'rounded-xl p-4 text-sm',
            user?.kycTier && user.kycTier >= 1
              ? 'bg-green-500/5 border border-green-500/20'
              : 'bg-[#f5a623]/5 border border-[#f5a623]/20'
          )}>
            {user?.kycTier && user.kycTier >= 1 ? (
              <p className="text-green-400 flex items-center gap-1.5 text-xs">
                <CheckCircle size={13} /> Verified creator — your market will go live immediately
              </p>
            ) : (
              <p className="text-[#f5a623] flex items-center gap-1.5 text-xs">
                <Clock size={13} /> Community creator — your market enters a 24h review queue before going live
              </p>
            )}
          </div>

          <button
            onClick={handleSubmit}
            disabled={submitting}
            className="w-full py-4 bg-gradient-to-r from-[#00d4aa] to-[#00b896] text-black font-bold rounded-xl hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
          >
            {submitting ? (
              <>
                <div className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin" />
                Submitting...
              </>
            ) : (
              <>🚀 Submit Market</>
            )}
          </button>
          <p className="text-xs text-gray-500 text-center">
            By submitting you agree to the{' '}
            <Link href="#" className="text-gray-400 hover:text-white">Market Creator Terms</Link>
          </p>
        </div>
      )}
    </div>
  );
}
