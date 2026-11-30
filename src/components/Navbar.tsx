import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { UserAccount } from '../types';

export type AppPage =
  | 'home'
  | 'find-creators'
  | 'campaign-setup'
  | 'matching-results'
  | 'creator-profile'
  | 'ai-studio'
  | 'dashboard'
  | 'login'
  | 'register';

interface NavbarProps {
  currentPage: AppPage;
  user: UserAccount | null;
  onNavigate: (page: AppPage) => void;
  onLogout: () => void;
}

export function Navbar({ currentPage, user, onNavigate, onLogout }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (page: AppPage) => {
    setMobileOpen(false);
    onNavigate(page);
  };

  const navItems: Array<{ label: string; page: AppPage; activeMatches: AppPage[] }> = [
    {
      label: 'Find Creators',
      page: 'matching-results',
      activeMatches: ['find-creators', 'matching-results', 'creator-profile'],
    },
    {
      label: 'Campaigns',
      page: 'campaign-setup',
      activeMatches: ['campaign-setup'],
    },
    {
      label: 'AI Content Studio',
      page: 'ai-studio',
      activeMatches: ['ai-studio'],
    },
    {
      label: 'Dashboard',
      page: 'dashboard',
      activeMatches: ['dashboard'],
    },
  ];

  return (
    <header className="bg-[#13294B] text-white border-b border-[#0E1F3A] sticky top-0 z-40">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="text-base sm:text-lg font-display font-semibold tracking-tight text-white hover:text-slate-200 transition-colors whitespace-nowrap shrink-0 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-white"
        >
          AI Content Creator Marketplace
        </button>

        {/* Zone 2: Desktop Navigation Links */}
        <nav className="hidden md:flex items-center gap-6 text-sm" aria-label="Primary Navigation">
          {navItems.map((item) => {
            const isActive = item.activeMatches.includes(currentPage);
            return (
              <button
                key={item.page}
                type="button"
                onClick={() => handleNav(item.page)}
                className={`whitespace-nowrap shrink-0 py-1 transition-colors cursor-pointer border-b-2 ${
                  isActive
                    ? 'border-white font-semibold text-white'
                    : 'border-transparent text-slate-200 hover:text-white hover:border-slate-400'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Auth / Primary Action */}
        <div className="hidden md:flex items-center gap-5 shrink-0 text-sm">
          {user ? (
            <>
              <button
                type="button"
                onClick={() => handleNav('dashboard')}
                className="text-slate-200 hover:text-white whitespace-nowrap shrink-0 max-w-[160px] truncate cursor-pointer"
                title={`${user.name} (${user.role})`}
              >
                {user.name} · {user.role === 'brand' ? 'Brand' : 'Creator'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onLogout();
                }}
                className="px-3.5 py-1.5 rounded border border-slate-400/60 text-white hover:bg-white/10 transition-colors whitespace-nowrap shrink-0 text-xs font-medium cursor-pointer"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => handleNav('login')}
                className={`whitespace-nowrap shrink-0 py-1 transition-colors cursor-pointer ${
                  currentPage === 'login' ? 'font-semibold text-white underline underline-offset-4' : 'text-slate-200 hover:text-white'
                }`}
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => handleNav('register')}
                className={`px-3.5 py-1.5 rounded border transition-colors whitespace-nowrap shrink-0 font-medium cursor-pointer ${
                  currentPage === 'register'
                    ? 'bg-white text-[#13294B] border-white'
                    : 'border-slate-300/70 text-white hover:bg-white hover:text-[#13294B]'
                }`}
              >
                Register
              </button>
            </>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
          className="md:hidden min-h-[44px] min-w-[44px] flex items-center justify-center rounded hover:bg-white/10 transition-colors cursor-pointer"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Collapsible Navigation */}
      {mobileOpen && (
        <div className="md:hidden bg-[#0F213E] border-t border-white/10 px-4 py-3 space-y-1">
          {navItems.map((item) => {
            const isActive = item.activeMatches.includes(currentPage);
            return (
              <button
                key={item.page}
                type="button"
                onClick={() => handleNav(item.page)}
                className={`w-full text-left px-3 py-2.5 min-h-[44px] rounded text-sm flex items-center justify-between cursor-pointer ${
                  isActive ? 'bg-white/15 font-semibold text-white' : 'text-slate-200 hover:bg-white/10'
                }`}
              >
                <span>{item.label}</span>
              </button>
            );
          })}
          <div className="pt-2 mt-2 border-t border-white/10 flex flex-col gap-2">
            {user ? (
              <>
                <div className="px-3 py-1.5 text-xs text-slate-300">
                  Signed in as {user.name} ({user.role === 'brand' ? 'Brand' : 'Creator'})
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onLogout();
                  }}
                  className="w-full min-h-[44px] px-3 py-2 rounded border border-slate-400/50 text-sm text-white text-center hover:bg-white/10 cursor-pointer"
                >
                  Logout
                </button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleNav('login')}
                  className="min-h-[44px] px-3 py-2 rounded border border-slate-400/50 text-sm text-white text-center hover:bg-white/10 cursor-pointer"
                >
                  Login
                </button>
                <button
                  type="button"
                  onClick={() => handleNav('register')}
                  className="min-h-[44px] px-3 py-2 rounded bg-white text-[#13294B] text-sm font-semibold text-center hover:bg-slate-100 cursor-pointer"
                >
                  Register
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
