import Link from 'next/link';
import { ArrowRight, TrendingUp, Smartphone, Globe, Zap, ChevronRight } from 'lucide-react';
import MarketCard from '@/components/ui/MarketCard';
import { featuredMarkets, markets, platformStats } from '@/lib/data';
import { formatCurrency } from '@/lib/utils';

function StatCard({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="text-center">
      <p className="text-2xl sm:text-3xl font-bold text-white">{value}</p>
      {sub && <p className="text-xs text-[#00d4aa] font-medium">{sub}</p>}
      <p className="text-sm text-gray-400 mt-0.5">{label}</p>
    </div>
  );
}

const mobileProviders = [
  { name: 'M-Pesa', flag: '🇰🇪', countries: 'Kenya, Tanzania, DRC' },
  { name: 'MTN MoMo', flag: '🌍', countries: 'Ghana, Uganda, Rwanda' },
  { name: 'OPay', flag: '🇳🇬', countries: 'Nigeria, Egypt' },
  { name: 'Airtel Money', flag: '🌍', countries: '14 African countries' },
];

const howItWorks = [
  {
    step: '01',
    title: 'Fund via Mobile Money',
    description: 'Deposit using M-Pesa, MTN MoMo, or OPay directly from your phone. No crypto wallet or bank account required.',
    icon: Smartphone,
    color: 'text-[#00d4aa]',
  },
  {
    step: '02',
    title: 'Browse African Markets',
    description: 'Find markets on African elections, AFCON, commodity prices, economic indicators, and more.',
    icon: Globe,
    color: 'text-[#f5a623]',
  },
  {
    step: '03',
    title: 'Buy Yes or No Shares',
    description: 'Trade on outcomes you believe in. Each share is worth ¢1–100 based on the current probability.',
    icon: TrendingUp,
    color: 'text-blue-400',
  },
  {
    step: '04',
    title: 'Get Paid Instantly',
    description: 'Winning positions pay $1 per share. Withdraw to mobile money within seconds.',
    icon: Zap,
    color: 'text-purple-400',
  },
];

export default function HomePage() {
  const liveMarkets = markets.filter(m => m.status === 'live').slice(0, 6);

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden px-4 sm:px-6 pt-16 pb-20">
        <div className="absolute inset-0 bg-gradient-to-b from-[#00d4aa]/5 via-transparent to-transparent pointer-events-none" />
        <div className="absolute top-20 left-1/2 -translate-x-1/2 w-96 h-96 bg-[#00d4aa]/5 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#00d4aa]/10 border border-[#00d4aa]/20 text-sm text-[#00d4aa] font-medium mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-[#00d4aa] pulse-live" />
            Africa&apos;s First Prediction Market — Now Live
          </div>

          <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold text-white leading-tight mb-6">
            Bet on Africa&apos;s
            <br />
            <span className="gradient-text">Future with Confidence</span>
          </h1>

          <p className="text-lg sm:text-xl text-gray-400 max-w-2xl mx-auto mb-8 leading-relaxed">
            Trade on African elections, football, commodity prices, and economic outcomes.
            Deposit via <strong className="text-white">M-Pesa, MTN MoMo, or OPay</strong> — no bank account needed.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 justify-center mb-12">
            <Link
              href="/markets"
              className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-[#00d4aa] to-[#00b896] text-black font-semibold rounded-xl hover:opacity-90 transition-opacity text-base"
            >
              Explore Markets
              <ArrowRight size={18} />
            </Link>
            <Link
              href="/deposit"
              className="inline-flex items-center gap-2 px-6 py-3 bg-gray-800 text-white font-semibold rounded-xl hover:bg-gray-700 transition-colors text-base border border-gray-700"
            >
              <Smartphone size={18} className="text-[#00d4aa]" />
              Deposit via Mobile Money
            </Link>
          </div>

          {/* Platform Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-6 max-w-4xl mx-auto py-8 border-t border-b border-gray-800">
            <StatCard label="Total Volume" value={formatCurrency(platformStats.totalVolume)} sub="+24% this month" />
            <StatCard label="Open Interest" value={formatCurrency(platformStats.openInterest)} />
            <StatCard label="Live Markets" value={platformStats.activeMarkets.toString()} sub="across 34 countries" />
            <StatCard label="Active Traders" value={`${(platformStats.activeTraders / 1000).toFixed(1)}K`} />
            <StatCard label="Countries" value={platformStats.countriesActive.toString()} sub="and growing" />
          </div>
        </div>
      </section>

      {/* Mobile Money Section */}
      <section className="px-4 sm:px-6 py-12 bg-gradient-to-r from-[#111827] to-[#0f1623]">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="md:w-1/2">
              <div className="inline-block text-xs font-semibold text-[#00d4aa] bg-[#00d4aa]/10 px-3 py-1 rounded-full mb-3">
                MOBILE FIRST
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-white mb-4">
                Trade with the money you already have
              </h2>
              <p className="text-gray-400 mb-6 leading-relaxed">
                74% of global mobile money transactions happen in Africa. We built PanaMarket to work with this infrastructure — not against it.
              </p>
              <ul className="space-y-2 text-sm text-gray-300">
                {[
                  'Instant deposits from your mobile wallet',
                  'Withdraw winnings back to M-Pesa in seconds',
                  'Minimum trade: KSh 50 / ₦500 / R 5',
                  'No crypto knowledge required',
                  'Works on 2G networks & basic phones',
                ].map(item => (
                  <li key={item} className="flex items-center gap-2">
                    <span className="w-4 h-4 rounded-full bg-[#00d4aa]/20 text-[#00d4aa] flex items-center justify-center text-xs">✓</span>
                    {item}
                  </li>
                ))}
              </ul>
              <Link href="/deposit" className="inline-flex items-center gap-1.5 mt-6 text-[#00d4aa] text-sm font-medium hover:underline">
                Try a deposit <ChevronRight size={16} />
              </Link>
            </div>

            <div className="md:w-1/2 grid grid-cols-2 gap-3">
              {mobileProviders.map(provider => (
                <div key={provider.name} className="bg-[#0a0d14] border border-gray-800 rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-2xl">{provider.flag}</span>
                    <span className="font-semibold text-white text-sm">{provider.name}</span>
                  </div>
                  <p className="text-xs text-gray-400">{provider.countries}</p>
                  <div className="mt-2 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-green-400" />
                    <span className="text-xs text-green-400">Connected</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Featured Markets */}
      <section className="px-4 sm:px-6 py-16">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl font-bold text-white">Featured Markets</h2>
              <p className="text-gray-400 text-sm mt-1">The biggest markets trending right now</p>
            </div>
            <Link href="/markets" className="text-sm text-[#00d4aa] hover:underline flex items-center gap-1">
              View all <ChevronRight size={16} />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {featuredMarkets.map(market => (
              <MarketCard key={market.id} market={market} />
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="px-4 sm:px-6 py-16 bg-[#0d1117]">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-white mb-3">How PanaMarket Works</h2>
            <p className="text-gray-400 max-w-xl mx-auto">
              A prediction market lets you bet on the probability of real-world events. The more people agree, the higher the price.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {howItWorks.map(step => (
              <div key={step.step} className="relative bg-[#111827] border border-gray-800 rounded-xl p-5">
                <div className={`text-4xl font-black opacity-10 ${step.color} mb-2`}>{step.step}</div>
                <step.icon size={24} className={`${step.color} mb-3`} />
                <h3 className="font-semibold text-white mb-2">{step.title}</h3>
                <p className="text-sm text-gray-400 leading-relaxed">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Live Markets Grid */}
      <section className="px-4 sm:px-6 py-16">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="w-2 h-2 rounded-full bg-green-400 pulse-live" />
                <h2 className="text-2xl font-bold text-white">Live Markets</h2>
              </div>
              <p className="text-gray-400 text-sm">Active markets open for trading now</p>
            </div>
            <Link href="/markets" className="text-sm text-[#00d4aa] hover:underline flex items-center gap-1">
              All markets <ChevronRight size={16} />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {liveMarkets.map(market => (
              <MarketCard key={market.id} market={market} />
            ))}
          </div>
        </div>
      </section>

      {/* Built Different */}
      <section className="px-4 sm:px-6 py-16 bg-[#0d1117]">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-white mb-3">Built Different for Africa</h2>
            <p className="text-gray-400 max-w-xl mx-auto">
              Polymarket is built for Wall Street. PanaMarket is built for Lagos, Nairobi, Accra, and Cape Town.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                icon: '📱',
                title: 'USSD & SMS Trading',
                desc: 'Place trades via SMS without a smartphone. Works on any phone, even on 2G networks.',
                tag: 'Unique to PanaMarket',
              },
              {
                icon: '🗳️',
                title: 'Africa-Only Market Categories',
                desc: 'Elections, AFCON, CAF Champions League, cocoa prices, Eskom outages, naira exchange rates.',
                tag: 'Africa-Focused',
              },
              {
                icon: '👥',
                title: 'Community Resolution',
                desc: 'Local journalists and verified community members resolve African events — not just Western oracles.',
                tag: 'Community-Powered',
              },
              {
                icon: '🏦',
                title: 'Local Stablecoins',
                desc: 'Trade in cNGN (Nigerian naira), ZARP (South African rand), and other local stablecoins.',
                tag: 'Local Currencies',
              },
              {
                icon: '🤏',
                title: 'Micro-Betting',
                desc: 'Minimum bet of $0.05. Pooled transactions keep gas fees near zero for small trades.',
                tag: 'Accessible',
              },
              {
                icon: '🔐',
                title: 'Tiered KYC',
                desc: 'Start with just a phone number. Higher tiers unlock larger positions. No bank account needed.',
                tag: 'Inclusive',
              },
            ].map(feature => (
              <div key={feature.title} className="bg-[#111827] border border-gray-800 rounded-xl p-5 hover:border-gray-600 transition-colors">
                <div className="text-3xl mb-3">{feature.icon}</div>
                <div className="text-xs text-[#00d4aa] font-medium mb-1">{feature.tag}</div>
                <h3 className="font-semibold text-white mb-2">{feature.title}</h3>
                <p className="text-sm text-gray-400 leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="px-4 sm:px-6 py-16">
        <div className="max-w-3xl mx-auto text-center">
          <div className="bg-gradient-to-r from-[#00d4aa]/10 to-[#f5a623]/10 border border-[#00d4aa]/20 rounded-2xl p-10">
            <div className="text-4xl mb-4">🌍</div>
            <h2 className="text-2xl sm:text-3xl font-bold text-white mb-3">
              Join 38,000+ African traders
            </h2>
            <p className="text-gray-400 mb-8">
              Start with as little as KSh 50. No crypto wallet. No bank account. Just your mobile phone.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link
                href="/markets"
                className="px-6 py-3 bg-gradient-to-r from-[#00d4aa] to-[#00b896] text-black font-semibold rounded-xl hover:opacity-90 transition-opacity"
              >
                Start Trading
              </Link>
              <Link
                href="/create"
                className="px-6 py-3 bg-gray-800 text-white font-semibold rounded-xl hover:bg-gray-700 transition-colors border border-gray-700"
              >
                Create a Market
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
