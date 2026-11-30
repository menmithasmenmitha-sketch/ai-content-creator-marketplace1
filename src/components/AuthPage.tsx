import { useState, type FormEvent } from 'react';
import { Briefcase, Loader2, UserCheck } from 'lucide-react';
import { api } from '../api';
import type { CreatorType, UserAccount, UserRole } from '../types';

interface AuthPageProps {
  initialMode: 'login' | 'register';
  defaultRole?: UserRole;
  onAuthSuccess: (user: UserAccount, token: string) => void;
  onSwitchMode: (mode: 'login' | 'register') => void;
}

const CREATOR_TYPES: CreatorType[] = [
  'Video Editor',
  'Content Writer',
  'Graphic Designer',
  'Social Media Influencer',
  'Digital Content Creator',
];

export function AuthPage({
  initialMode,
  defaultRole = 'brand',
  onAuthSuccess,
  onSwitchMode,
}: AuthPageProps) {
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [role, setRole] = useState<UserRole>(defaultRole);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [creatorType, setCreatorType] = useState<CreatorType>('Video Editor');
  const [niche, setNiche] = useState('Fashion & Lifestyle');
  const [basePrice, setBasePrice] = useState(15000);

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const switchMode = (next: 'login' | 'register') => {
    setMode(next);
    setError('');
    onSwitchMode(next);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Email and password are required.');
      return;
    }

    if (mode === 'register') {
      if (!name.trim()) {
        setError('Full name is required.');
        return;
      }
      if (password.length < 6) {
        setError('Password must be at least 6 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
    }

    setLoading(true);
    try {
      if (mode === 'login') {
        const res = await api.login({ email: email.trim(), password });
        onAuthSuccess(res.user, res.token);
      } else {
        const res = await api.register({
          name: name.trim(),
          email: email.trim(),
          password,
          role,
          companyName: role === 'brand' ? companyName.trim() : undefined,
          creatorType: role === 'creator' ? creatorType : undefined,
          niche: role === 'creator' ? niche.trim() : undefined,
          basePrice: role === 'creator' ? Number(basePrice) || 15000 : undefined,
        });
        onAuthSuccess(res.user, res.token);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async (demoRole: UserRole) => {
    setError('');
    setLoading(true);
    try {
      const res = await api.demoLogin(demoRole);
      onAuthSuccess(res.user, res.token);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Demo sign-in unavailable.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto px-4 sm:px-6 py-10">
      <div className="bg-white border border-slate-200 rounded-lg p-6 sm:p-8">
        <div className="mb-6">
          <h1 className="text-2xl font-display font-bold text-[#13294B]">
            {mode === 'login' ? 'Sign in to Marketplace' : 'Create Marketplace Account'}
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            {mode === 'login'
              ? 'Access your campaigns, creator matches, and project milestones.'
              : 'Choose your role to get started as a Brand or Content Creator.'}
          </p>
        </div>

        {/* Mode Toggle */}
        <div className="grid grid-cols-2 gap-2 p-1 bg-[#F0F5FA] border border-[#D5E1EF] rounded-md mb-6">
          <button
            type="button"
            onClick={() => switchMode('login')}
            className={`min-h-[38px] rounded text-sm font-medium transition-colors cursor-pointer ${
              mode === 'login'
                ? 'bg-[#13294B] text-white'
                : 'text-[#13294B] hover:bg-white/60'
            }`}
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => switchMode('register')}
            className={`min-h-[38px] rounded text-sm font-medium transition-colors cursor-pointer ${
              mode === 'register'
                ? 'bg-[#13294B] text-white'
                : 'text-[#13294B] hover:bg-white/60'
            }`}
          >
            Register
          </button>
        </div>

        {error && (
          <div className="mb-5 p-3 rounded border border-red-200 bg-red-50 text-xs sm:text-sm text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {mode === 'register' && (
            <>
              {/* Separate Role Selection Options */}
              <div>
                <span className="block text-xs font-medium text-[#13294B] mb-2">
                  User Role
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setRole('brand')}
                    className={`p-3.5 rounded-md border text-left transition-colors cursor-pointer ${
                      role === 'brand'
                        ? 'bg-[#EEF4FB] border-[#13294B] text-[#13294B]'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-2 font-semibold text-sm">
                      <Briefcase className="w-4 h-4" />
                      <span>Brand / Business</span>
                    </div>
                    <p className="text-xs text-slate-600 mt-1">
                      Post campaigns and hire matched creators
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setRole('creator')}
                    className={`p-3.5 rounded-md border text-left transition-colors cursor-pointer ${
                      role === 'creator'
                        ? 'bg-[#EEF4FB] border-[#13294B] text-[#13294B]'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-2 font-semibold text-sm">
                      <UserCheck className="w-4 h-4" />
                      <span>Content Creator</span>
                    </div>
                    <p className="text-xs text-slate-600 mt-1">
                      Build portfolio, set pricing, and submit drafts
                    </p>
                  </button>
                </div>
              </div>

              <div>
                <label htmlFor="auth-name" className="block text-xs font-medium text-[#13294B] mb-1">
                  Full Name <span className="text-red-600">*</span>
                </label>
                <input
                  id="auth-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your full name"
                  className="w-full min-h-[42px] px-3.5 py-2 rounded border border-slate-300 text-sm text-[#13294B] focus:outline-none focus:border-[#13294B]"
                />
              </div>
            </>
          )}

          <div>
            <label htmlFor="auth-email" className="block text-xs font-medium text-[#13294B] mb-1">
              Email <span className="text-red-600">*</span>
            </label>
            <input
              id="auth-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@company.com"
              className="w-full min-h-[42px] px-3.5 py-2 rounded border border-slate-300 text-sm text-[#13294B] focus:outline-none focus:border-[#13294B]"
            />
          </div>

          <div>
            <label htmlFor="auth-password" className="block text-xs font-medium text-[#13294B] mb-1">
              Password <span className="text-red-600">*</span>
            </label>
            <input
              id="auth-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={mode === 'register' ? 'Minimum 6 characters' : 'Enter your password'}
              className="w-full min-h-[42px] px-3.5 py-2 rounded border border-slate-300 text-sm text-[#13294B] focus:outline-none focus:border-[#13294B]"
            />
          </div>

          {mode === 'register' && (
            <>
              <div>
                <label htmlFor="auth-confirm" className="block text-xs font-medium text-[#13294B] mb-1">
                  Confirm Password <span className="text-red-600">*</span>
                </label>
                <input
                  id="auth-confirm"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  className="w-full min-h-[42px] px-3.5 py-2 rounded border border-slate-300 text-sm text-[#13294B] focus:outline-none focus:border-[#13294B]"
                />
              </div>

              {role === 'brand' ? (
                <div>
                  <label htmlFor="auth-company" className="block text-xs font-medium text-[#13294B] mb-1">
                    Brand / Company Name
                  </label>
                  <input
                    id="auth-company"
                    type="text"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="e.g., Aurelia Summer Wear"
                    className="w-full min-h-[42px] px-3.5 py-2 rounded border border-slate-300 text-sm text-[#13294B]"
                  />
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                  <div>
                    <label className="block text-xs font-medium text-[#13294B] mb-1">
                      Creator Type
                    </label>
                    <select
                      value={creatorType}
                      onChange={(e) => setCreatorType(e.target.value as CreatorType)}
                      className="w-full min-h-[42px] px-2.5 py-2 rounded border border-slate-300 bg-white text-xs text-[#13294B]"
                    >
                      {CREATOR_TYPES.map((ct) => (
                        <option key={ct} value={ct}>
                          {ct}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#13294B] mb-1">
                      Primary Niche
                    </label>
                    <input
                      type="text"
                      value={niche}
                      onChange={(e) => setNiche(e.target.value)}
                      className="w-full min-h-[42px] px-3 py-2 rounded border border-slate-300 text-xs text-[#13294B]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#13294B] mb-1">
                      Base Price (₹)
                    </label>
                    <input
                      type="number"
                      min={1000}
                      step={500}
                      value={basePrice}
                      onChange={(e) => setBasePrice(Number(e.target.value))}
                      className="w-full min-h-[42px] px-3 py-2 rounded border border-slate-300 text-xs font-mono-num text-[#13294B]"
                    />
                  </div>
                </div>
              )}
            </>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full min-h-[44px] px-5 py-2.5 rounded bg-[#13294B] hover:bg-[#0D1E38] disabled:opacity-60 text-white text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>{mode === 'login' ? 'Sign In' : 'Create Account'}</span>
          </button>
        </form>

        {/* Quick Demo Access for Live Project Evaluation */}
        <div className="mt-6 pt-5 border-t border-slate-200">
          <p className="text-xs font-medium text-slate-600 mb-3">
            Prototype quick sign-in for demonstration:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              disabled={loading}
              onClick={() => void handleDemoLogin('brand')}
              className="min-h-[40px] px-3 py-2 rounded border border-[#D5E1EF] bg-[#EEF4FB] hover:bg-[#E1ECF8] text-xs font-medium text-[#13294B] transition-colors cursor-pointer"
            >
              Demo Brand (Aurelia Wear)
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={() => void handleDemoLogin('creator')}
              className="min-h-[40px] px-3 py-2 rounded border border-[#D5E1EF] bg-[#EEF4FB] hover:bg-[#E1ECF8] text-xs font-medium text-[#13294B] transition-colors cursor-pointer"
            >
              Demo Creator (Ananya Rao)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
