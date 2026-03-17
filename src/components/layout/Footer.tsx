import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="border-t border-gray-800 bg-[#0a0d14] mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="col-span-2 md:col-span-1">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#00d4aa] to-[#f5a623] flex items-center justify-center text-black font-bold text-xs">
                P
              </div>
              <span className="font-bold">
                <span className="gradient-text">Pana</span>
                <span className="text-white">Market</span>
              </span>
            </div>
            <p className="text-sm text-gray-400 leading-relaxed">
              Africa&apos;s first prediction market. Trade on the outcomes that matter to you — from elections to harvests.
            </p>
            <div className="flex gap-3 mt-4">
              {['🇳🇬', '🇰🇪', '🇿🇦', '🇬🇭', '🇪🇹'].map((flag, i) => (
                <span key={i} className="text-lg">{flag}</span>
              ))}
            </div>
          </div>

          {/* Markets */}
          <div>
            <h4 className="text-sm font-semibold text-white mb-3">Markets</h4>
            <ul className="space-y-2 text-sm text-gray-400">
              {['Elections', 'Sports', 'Economics', 'Agriculture', 'Technology'].map(cat => (
                <li key={cat}>
                  <Link href={`/markets?category=${cat.toLowerCase()}`} className="hover:text-white transition-colors">
                    {cat}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Payments */}
          <div>
            <h4 className="text-sm font-semibold text-white mb-3">Payments</h4>
            <ul className="space-y-2 text-sm text-gray-400">
              {['M-Pesa', 'MTN MoMo', 'OPay', 'Airtel Money', 'USDC'].map(p => (
                <li key={p} className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#00d4aa]" />
                  {p}
                </li>
              ))}
            </ul>
          </div>

          {/* About */}
          <div>
            <h4 className="text-sm font-semibold text-white mb-3">About</h4>
            <ul className="space-y-2 text-sm text-gray-400">
              {['How it works', 'Create a market', 'Documentation', 'Blog', 'Twitter / X'].map(item => (
                <li key={item}>
                  <Link href="#" className="hover:text-white transition-colors">{item}</Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-gray-800 flex flex-col sm:flex-row justify-between items-center gap-3 text-xs text-gray-500">
          <span>© 2026 PanaMarket. Built on Polygon. Powered by the African community.</span>
          <div className="flex gap-4">
            <Link href="#" className="hover:text-gray-300">Privacy Policy</Link>
            <Link href="#" className="hover:text-gray-300">Terms of Service</Link>
            <Link href="#" className="hover:text-gray-300">Risk Disclosure</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
