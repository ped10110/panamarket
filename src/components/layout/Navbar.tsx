'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';
import {
  BarChart2, TrendingUp, PlusCircle, Wallet, Menu, X,
  Bell, ChevronDown, LogOut, User, Shield, Trophy, Phone
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/context/AuthContext';

const navLinks = [
  { href: '/markets', label: 'Markets', icon: BarChart2 },
  { href: '/leaderboard', label: 'Leaderboard', icon: Trophy },
  { href: '/portfolio', label: 'Portfolio', icon: TrendingUp },
  { href: '/create', label: 'Create', icon: PlusCircle },
  { href: '/ussd', label: '*384#', icon: Phone },
];

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [walletOpen, setWalletOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  function handleLogout() {
    logout();
    setProfileOpen(false);
    router.push('/');
  }

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 border-b border-gray-800 bg-[#0a0d14]/95 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">

          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#00d4aa] to-[#f5a623] flex items-center justify-center text-black font-bold text-sm">
              P
            </div>
            <span className="font-bold text-lg tracking-tight">
              <span className="gradient-text">Pana</span>
              <span className="text-white">Market</span>
            </span>
            <span className="hidden sm:block text-xs bg-[#00d4aa]/10 text-[#00d4aa] border border-[#00d4aa]/20 px-1.5 py-0.5 rounded-full font-medium">
              AFRICA
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                className={cn(
                  'flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors',
                  pathname === href || pathname.startsWith(href + '/')
                    ? 'text-white bg-gray-800'
                    : 'text-gray-400 hover:text-white hover:bg-gray-800/50'
                )}
              >
                <Icon size={15} />
                {label}
              </Link>
            ))}
          </div>

          {/* Right side */}
          <div className="hidden md:flex items-center gap-2">
            {/* Live indicator */}
            <div className="flex items-center gap-1.5 text-xs text-gray-400">
              <span className="w-1.5 h-1.5 rounded-full bg-green-400 pulse-live inline-block" />
              <span>142 Live</span>
            </div>

            {user ? (
              <>
                {/* Notification bell */}
                <button className="relative p-2 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 transition-colors">
                  <Bell size={18} />
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-[#f5a623] rounded-full" />
                </button>

                {/* Balance / Wallet dropdown */}
                <div className="relative">
                  <button
                    onClick={() => { setWalletOpen(!walletOpen); setProfileOpen(false); }}
                    className="flex items-center gap-2 px-3 py-2 rounded-lg bg-gray-800 hover:bg-gray-700 transition-colors text-sm"
                  >
                    <Wallet size={15} className="text-[#00d4aa]" />
                    <span className="font-semibold text-white">${user.balance.toFixed(2)}</span>
                    <ChevronDown size={13} className="text-gray-400" />
                  </button>
                  {walletOpen && (
                    <div className="absolute right-0 mt-2 w-56 bg-[#111827] border border-gray-700 rounded-xl shadow-2xl overflow-hidden z-50">
                      <div className="p-3 border-b border-gray-700">
                        <p className="text-xs text-gray-400">Available Balance</p>
                        <p className="text-lg font-black text-white">${user.balance.toFixed(2)} <span className="text-xs text-gray-400 font-normal">USDC</span></p>
                        <p className="text-xs text-gray-500 mt-0.5">≈ ₦{(user.balance * 1580).toLocaleString('en', { maximumFractionDigits: 0 })} NGN</p>
                      </div>
                      <div className="p-2 space-y-1">
                        <Link
                          href="/wallet"
                          onClick={() => setWalletOpen(false)}
                          className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-gray-300 hover:text-white hover:bg-gray-800 transition-colors"
                        >
                          <Wallet size={14} /> View Wallet
                        </Link>
                        <Link
                          href="/deposit"
                          onClick={() => setWalletOpen(false)}
                          className="block w-full text-center px-3 py-2 bg-[#00d4aa] hover:bg-[#00b896] text-black text-sm font-bold rounded-lg transition-colors"
                        >
                          + Deposit via Mobile Money
                        </Link>
                        <button className="w-full text-center px-3 py-2 text-gray-300 hover:text-white text-sm rounded-lg hover:bg-gray-800 transition-colors">
                          Withdraw
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Profile dropdown */}
                <div className="relative">
                  <button
                    onClick={() => { setProfileOpen(!profileOpen); setWalletOpen(false); }}
                    className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 transition-colors"
                  >
                    <div className="w-7 h-7 rounded-full bg-gradient-to-br from-[#00d4aa] to-[#f5a623] flex items-center justify-center text-black font-bold text-xs">
                      {user.name.charAt(0).toUpperCase()}
                    </div>
                    <span className="text-sm text-white font-medium max-w-20 truncate">{user.name.split(' ')[0]}</span>
                    <ChevronDown size={13} className="text-gray-400" />
                  </button>
                  {profileOpen && (
                    <div className="absolute right-0 mt-2 w-52 bg-[#111827] border border-gray-700 rounded-xl shadow-2xl overflow-hidden z-50">
                      <div className="p-3 border-b border-gray-700">
                        <p className="text-sm font-semibold text-white">{user.name}</p>
                        <p className="text-xs text-gray-400">{user.phone || user.email}</p>
                        <div className={cn(
                          'inline-flex items-center gap-1 mt-1.5 text-xs px-2 py-0.5 rounded-full font-medium',
                          user.kycTier === 0 ? 'bg-gray-700 text-gray-400' :
                          user.kycTier === 1 ? 'bg-[#00d4aa]/10 text-[#00d4aa]' :
                          'bg-yellow-500/10 text-yellow-400'
                        )}>
                          <Shield size={10} />
                          KYC Tier {user.kycTier}
                        </div>
                      </div>
                      <div className="p-2 space-y-1">
                        <Link href="/wallet" onClick={() => setProfileOpen(false)} className="flex items-center gap-2 px-3 py-2 text-sm text-gray-300 hover:text-white hover:bg-gray-800 rounded-lg transition-colors">
                          <Wallet size={14} /> Wallet
                        </Link>
                        <Link href="/portfolio" onClick={() => setProfileOpen(false)} className="flex items-center gap-2 px-3 py-2 text-sm text-gray-300 hover:text-white hover:bg-gray-800 rounded-lg transition-colors">
                          <TrendingUp size={14} /> Portfolio
                        </Link>
                        <Link href="/my-markets" onClick={() => setProfileOpen(false)} className="flex items-center gap-2 px-3 py-2 text-sm text-gray-300 hover:text-white hover:bg-gray-800 rounded-lg transition-colors">
                          <BarChart2 size={14} /> My Markets
                        </Link>
                        {user.kycTier === 0 && (
                          <Link href="/kyc" onClick={() => setProfileOpen(false)} className="flex items-center gap-2 px-3 py-2 text-sm text-[#f5a623] hover:bg-[#f5a623]/10 rounded-lg transition-colors">
                            <Shield size={14} /> Verify Identity (KYC)
                          </Link>
                        )}
                        <Link href="/admin" onClick={() => setProfileOpen(false)} className="flex items-center gap-2 px-3 py-2 text-sm text-gray-300 hover:text-white hover:bg-gray-800 rounded-lg transition-colors">
                          <Shield size={14} /> Admin
                        </Link>
                        <div className="border-t border-gray-700 my-1" />
                        <button
                          onClick={handleLogout}
                          className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition-colors"
                        >
                          <LogOut size={14} /> Sign Out
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <>
                {/* Not logged in */}
                <Link href="/auth/login" className="px-4 py-2 text-sm font-medium text-gray-300 hover:text-white transition-colors">
                  Sign In
                </Link>
                <Link href="/auth/signup" className="px-4 py-2 rounded-lg bg-gradient-to-r from-[#00d4aa] to-[#00b896] text-black text-sm font-bold hover:opacity-90 transition-opacity">
                  Get Started
                </Link>
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <button
            className="md:hidden p-2 rounded-lg text-gray-400 hover:text-white"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-gray-800 bg-[#0a0d14] px-4 py-3 space-y-1">
          {user && (
            <div className="flex items-center gap-3 px-3 py-3 border-b border-gray-800 mb-2">
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#00d4aa] to-[#f5a623] flex items-center justify-center text-black font-bold text-sm">
                {user.name.charAt(0).toUpperCase()}
              </div>
              <div>
                <p className="text-sm font-semibold text-white">{user.name}</p>
                <p className="text-xs text-[#00d4aa] font-bold">${user.balance.toFixed(2)} USDC</p>
              </div>
              <Link href="/wallet" onClick={() => setMobileOpen(false)} className="ml-auto text-xs text-[#00d4aa] border border-[#00d4aa]/30 px-2.5 py-1 rounded-lg">
                Wallet
              </Link>
            </div>
          )}

          {navLinks.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              onClick={() => setMobileOpen(false)}
              className={cn(
                'flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                pathname === href ? 'text-white bg-gray-800' : 'text-gray-400 hover:text-white'
              )}
            >
              <Icon size={16} />
              {label}
            </Link>
          ))}

          <div className="pt-2 border-t border-gray-800 space-y-1">
            {user ? (
              <>
                <Link href="/deposit" onClick={() => setMobileOpen(false)} className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium text-[#00d4aa] hover:bg-gray-800">
                  <Wallet size={16} /> Deposit via Mobile Money
                </Link>
                <button
                  onClick={() => { handleLogout(); setMobileOpen(false); }}
                  className="w-full flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm text-red-400 hover:bg-red-500/10"
                >
                  <LogOut size={16} /> Sign Out
                </button>
              </>
            ) : (
              <>
                <Link href="/auth/login" onClick={() => setMobileOpen(false)} className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm text-gray-300 hover:text-white">
                  Sign In
                </Link>
                <Link href="/auth/signup" onClick={() => setMobileOpen(false)} className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg text-sm font-bold bg-[#00d4aa] text-black">
                  Get Started — It&apos;s Free
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
