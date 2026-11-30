import { useState, type FormEvent } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Bookmark,
  CheckCircle2,
  Edit3,
  ExternalLink,
  Plus,
  Send,
  Trash2,
} from 'lucide-react';
import type {
  AvailabilityStatus,
  CreatorProfile,
  CreatorType,
  PortfolioItem,
  UserAccount,
} from '../types';
import { api } from '../api';
import { CreatorAvatar } from './CreatorAvatar';

interface CreatorProfilePageProps {
  creator: CreatorProfile;
  user: UserAccount | null;
  isShortlisted: boolean;
  onBack: () => void;
  onCreatorUpdated: (updated: CreatorProfile) => void;
  onToggleShortlist: (creatorId: string) => Promise<void>;
  onSendRequest: (creator: CreatorProfile) => void;
  onNavigateToLogin: () => void;
}

const CREATOR_TYPES: CreatorType[] = [
  'Video Editor',
  'Content Writer',
  'Graphic Designer',
  'Social Media Influencer',
  'Digital Content Creator',
];

export function CreatorProfilePage({
  creator,
  user,
  isShortlisted,
  onBack,
  onCreatorUpdated,
  onToggleShortlist,
  onSendRequest,
  onNavigateToLogin,
}: CreatorProfilePageProps) {
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Editable form state
  const [name, setName] = useState(creator.name);
  const [creatorType, setCreatorType] = useState<CreatorType>(creator.creatorType);
  const [niche, setNiche] = useState(creator.niche);
  const [bio, setBio] = useState(creator.bio);
  const [skillsText, setSkillsText] = useState(creator.skills.join(', '));
  const [contentTypesText, setContentTypesText] = useState(creator.contentTypes.join(', '));
  const [basePrice, setBasePrice] = useState(creator.basePrice);
  const [followers, setFollowers] = useState(creator.followers);
  const [availabilityStatus, setAvailabilityStatus] = useState<AvailabilityStatus>(
    creator.availabilityStatus
  );
  const [language, setLanguage] = useState(creator.language);
  const [portfolio, setPortfolio] = useState<PortfolioItem[]>(creator.portfolio);

  const canEdit =
    user?.role === 'creator' &&
    (!creator.userId || creator.userId === user.id || creator.id === user.creatorId);

  const startEditing = () => {
    setName(creator.name);
    setCreatorType(creator.creatorType);
    setNiche(creator.niche);
    setBio(creator.bio);
    setSkillsText(creator.skills.join(', '));
    setContentTypesText(creator.contentTypes.join(', '));
    setBasePrice(creator.basePrice);
    setFollowers(creator.followers);
    setAvailabilityStatus(creator.availabilityStatus);
    setLanguage(creator.language);
    setPortfolio(creator.portfolio);
    setError('');
    setSuccessMsg('');
    setEditing(true);
  };

  const handleAddPortfolioItem = () => {
    setPortfolio((prev) => [
      ...prev,
      {
        id: `port-new-${Date.now()}`,
        title: '',
        contentType: 'Short video (Reel)',
        description: '',
        link: '',
      },
    ]);
  };

  const handleUpdatePortfolio = (index: number, field: keyof PortfolioItem, value: string) => {
    setPortfolio((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [field]: value } : item))
    );
  };

  const handleRemovePortfolio = (index: number) => {
    setPortfolio((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    if (!name.trim() || !niche.trim() || !bio.trim()) {
      setError('Name, niche, and bio are required.');
      return;
    }

    setSaving(true);
    try {
      const res = await api.updateCreator(creator.id, {
        name: name.trim(),
        creatorType,
        niche: niche.trim(),
        bio: bio.trim(),
        skills: skillsText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        contentTypes: contentTypesText
          .split(',')
          .map((c) => c.trim())
          .filter(Boolean),
        basePrice: Number(basePrice) || creator.basePrice,
        followers: Number(followers) || creator.followers,
        availabilityStatus,
        language: language.trim(),
        portfolio: portfolio.filter((p) => p.title.trim()),
      });
      onCreatorUpdated(res.creator);
      setEditing(false);
      setSuccessMsg('Creator profile updated and saved.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save creator profile.');
    } finally {
      setSaving(false);
    }
  };

  const platformFee = Math.round(creator.basePrice * 0.08);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-5 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#13294B] hover:underline cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Creator Matches</span>
        </button>

        {!editing && (
          <div className="flex items-center gap-2">
            {canEdit ? (
              <button
                type="button"
                onClick={startEditing}
                className="min-h-[40px] px-4 py-1.5 rounded border border-[#13294B]/40 text-sm font-medium text-[#13294B] hover:bg-[#EEF4FB] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Edit3 className="w-4 h-4" />
                <span>Edit Profile</span>
              </button>
            ) : !user ? (
              <button
                type="button"
                onClick={onNavigateToLogin}
                className="text-xs font-medium text-slate-600 hover:text-[#13294B] underline cursor-pointer"
              >
                Sign in as Creator to edit profile
              </button>
            ) : null}
          </div>
        )}
      </div>

      {successMsg && (
        <div className="mb-5 p-3.5 rounded-lg bg-[#EEF4FB] border border-[#D5E1EF] text-sm text-[#13294B]">
          {successMsg}
        </div>
      )}

      {editing ? (
        <form
          onSubmit={handleSave}
          className="bg-white border border-slate-200 rounded-lg p-6 sm:p-8 space-y-6"
        >
          <div className="flex items-center justify-between border-b border-slate-200 pb-4">
            <h1 className="text-xl font-display font-bold text-[#13294B]">
              Edit Creator Profile
            </h1>
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="text-sm text-slate-600 hover:text-[#13294B] cursor-pointer"
            >
              Cancel
            </button>
          </div>

          {error && (
            <div className="p-3 rounded border border-red-200 bg-red-50 text-sm text-red-700">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#13294B] mb-1">Full Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full min-h-[40px] px-3 py-2 rounded border border-slate-300 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#13294B] mb-1">Creator Type</label>
              <select
                value={creatorType}
                onChange={(e) => setCreatorType(e.target.value as CreatorType)}
                className="w-full min-h-[40px] px-3 py-2 rounded border border-slate-300 bg-white text-sm"
              >
                {CREATOR_TYPES.map((ct) => (
                  <option key={ct} value={ct}>
                    {ct}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#13294B] mb-1">Primary Niche</label>
              <input
                type="text"
                value={niche}
                onChange={(e) => setNiche(e.target.value)}
                className="w-full min-h-[40px] px-3 py-2 rounded border border-slate-300 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#13294B] mb-1">
                Base Pricing (₹ INR)
              </label>
              <input
                type="number"
                min={1000}
                step={500}
                value={basePrice}
                onChange={(e) => setBasePrice(Number(e.target.value))}
                className="w-full min-h-[40px] px-3 py-2 rounded border border-slate-300 text-sm font-mono-num"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#13294B] mb-1">
                Availability Status
              </label>
              <select
                value={availabilityStatus}
                onChange={(e) => setAvailabilityStatus(e.target.value as AvailabilityStatus)}
                className="w-full min-h-[40px] px-3 py-2 rounded border border-slate-300 bg-white text-sm"
              >
                <option value="Available">Available</option>
                <option value="Limited">Limited</option>
                <option value="Booked">Booked</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#13294B] mb-1">
                Follower Count
              </label>
              <input
                type="number"
                min={0}
                value={followers}
                onChange={(e) => setFollowers(Number(e.target.value))}
                className="w-full min-h-[40px] px-3 py-2 rounded border border-slate-300 text-sm font-mono-num"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#13294B] mb-1">
                Skills (comma-separated)
              </label>
              <input
                type="text"
                value={skillsText}
                onChange={(e) => setSkillsText(e.target.value)}
                className="w-full min-h-[40px] px-3 py-2 rounded border border-slate-300 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#13294B] mb-1">
                Content Types (comma-separated)
              </label>
              <input
                type="text"
                value={contentTypesText}
                onChange={(e) => setContentTypesText(e.target.value)}
                className="w-full min-h-[40px] px-3 py-2 rounded border border-slate-300 text-sm"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-[#13294B] mb-1">Languages</label>
              <input
                type="text"
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="w-full min-h-[40px] px-3 py-2 rounded border border-slate-300 text-sm"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-[#13294B] mb-1">
                Professional Bio
              </label>
              <textarea
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full px-3 py-2 rounded border border-slate-300 text-sm"
              />
            </div>
          </div>

          {/* Portfolio Editor */}
          <div className="pt-4 border-t border-slate-200 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-[#13294B]">Portfolio Items</h2>
              <button
                type="button"
                onClick={handleAddPortfolioItem}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#13294B] hover:underline cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Portfolio Item</span>
              </button>
            </div>

            {portfolio.map((item, idx) => (
              <div
                key={item.id}
                className="p-4 rounded border border-slate-200 bg-[#F8FAFC] grid grid-cols-1 sm:grid-cols-2 gap-3"
              >
                <input
                  type="text"
                  placeholder="Project title"
                  value={item.title}
                  onChange={(e) => handleUpdatePortfolio(idx, 'title', e.target.value)}
                  className="px-3 py-2 rounded border border-slate-300 bg-white text-sm"
                />
                <input
                  type="text"
                  placeholder="Content type (e.g. Short video)"
                  value={item.contentType}
                  onChange={(e) => handleUpdatePortfolio(idx, 'contentType', e.target.value)}
                  className="px-3 py-2 rounded border border-slate-300 bg-white text-sm"
                />
                <input
                  type="url"
                  placeholder="https://portfolio.example.com/..."
                  value={item.link}
                  onChange={(e) => handleUpdatePortfolio(idx, 'link', e.target.value)}
                  className="px-3 py-2 rounded border border-slate-300 bg-white text-sm sm:col-span-2"
                />
                <textarea
                  rows={2}
                  placeholder="Short description..."
                  value={item.description}
                  onChange={(e) => handleUpdatePortfolio(idx, 'description', e.target.value)}
                  className="px-3 py-2 rounded border border-slate-300 bg-white text-sm sm:col-span-2"
                />
                <div className="sm:col-span-2 flex justify-end">
                  <button
                    type="button"
                    onClick={() => handleRemovePortfolio(idx)}
                    className="inline-flex items-center gap-1 text-xs text-red-600 hover:underline cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Remove</span>
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="min-h-[42px] px-5 py-2 rounded border border-slate-300 text-sm text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="min-h-[42px] px-6 py-2 rounded bg-[#13294B] hover:bg-[#0D1E38] disabled:opacity-60 text-white text-sm font-medium cursor-pointer"
            >
              {saving ? 'Saving...' : 'Save Profile Changes'}
            </button>
          </div>
        </form>
      ) : (
        <div className="space-y-6">
          {/* Profile Header Card */}
          <div className="bg-white border border-slate-200 rounded-lg p-6 sm:p-8">
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
              <div className="flex items-start gap-5">
                <CreatorAvatar
                  name={creator.name}
                  avatarUrl={creator.avatarUrl}
                  size="lg"
                />
                <div>
                  <h1 className="text-2xl font-display font-bold text-[#13294B]">
                    {creator.name}
                  </h1>
                  <p className="text-sm text-slate-600 mt-0.5">
                    {creator.codeLabel} <span className="mx-1.5 text-slate-300">·</span>{' '}
                    {creator.creatorType} <span className="mx-1.5 text-slate-300">·</span>{' '}
                    {creator.niche}
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-medium">
                    {creator.engagementCheckStatus === 'Passed' ? (
                      <span className="inline-flex items-center gap-1 text-emerald-700">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Engagement check: Passed</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-amber-700">
                        <AlertTriangle className="w-4 h-4" />
                        <span>{creator.engagementNote}</span>
                      </span>
                    )}
                    <span className="text-slate-600">
                      Availability:{' '}
                      <span className="font-semibold text-[#13294B]">
                        {creator.availabilityStatus}
                      </span>
                    </span>
                    <span className="text-slate-600">Languages: {creator.language}</span>
                  </div>
                </div>
              </div>

              {/* Brand Actions */}
              {(!user || user.role === 'brand') && (
                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      if (!user) {
                        onNavigateToLogin();
                        return;
                      }
                      void onToggleShortlist(creator.id);
                    }}
                    className={`min-h-[42px] px-4 py-2 rounded border text-sm font-medium inline-flex items-center gap-1.5 cursor-pointer ${
                      isShortlisted
                        ? 'bg-[#EEF4FB] border-[#13294B] text-[#13294B]'
                        : 'bg-white border-slate-300 text-[#13294B] hover:bg-slate-50'
                    }`}
                  >
                    <Bookmark className={`w-4 h-4 ${isShortlisted ? 'fill-[#13294B]' : ''}`} />
                    <span>{isShortlisted ? 'Shortlisted' : 'Shortlist'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onSendRequest(creator)}
                    className="min-h-[42px] px-5 py-2 rounded bg-[#13294B] hover:bg-[#0D1E38] text-white text-sm font-medium inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Send className="w-4 h-4" />
                    <span>Send Project Request</span>
                  </button>
                </div>
              )}
            </div>

            {/* Bio */}
            <div className="mt-6 pt-5 border-t border-slate-100">
              <h2 className="text-sm font-semibold text-[#13294B] mb-1.5">Professional Bio</h2>
              <p className="text-sm text-slate-700 leading-relaxed">{creator.bio}</p>
            </div>

            {/* Key Metrics Strip (tabular numerals) */}
            <div className="mt-6 grid grid-cols-2 sm:grid-cols-5 gap-4 bg-[#EEF4FB] border border-[#D5E1EF] rounded-lg p-4">
              <div>
                <div className="text-xs text-slate-600">Follower Count</div>
                <div className="text-lg font-bold text-[#13294B] font-mono-num mt-0.5">
                  {creator.followers.toLocaleString('en-IN')}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-600">Engagement Rate</div>
                <div className="text-lg font-bold text-[#13294B] font-mono-num mt-0.5">
                  {creator.engagementRate.toFixed(2)}%
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-600">Ratings</div>
                <div className="text-lg font-bold text-[#13294B] font-mono-num mt-0.5">
                  {creator.rating.toFixed(1)} / 5.0
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-600">Completed Projects</div>
                <div className="text-lg font-bold text-[#13294B] font-mono-num mt-0.5">
                  {creator.completedProjects}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-600">Base Pricing</div>
                <div className="text-lg font-bold text-[#13294B] font-mono-num mt-0.5">
                  ₹{creator.basePrice.toLocaleString('en-IN')}
                </div>
              </div>
            </div>

            {/* Skills, Content Types & Transparent Pricing */}
            <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-6 pt-5 border-t border-slate-100">
              <div>
                <h3 className="text-xs font-semibold text-slate-500 mb-2">Skills</h3>
                <p className="text-sm text-[#13294B] leading-relaxed">
                  {creator.skills.join(' · ')}
                </p>
              </div>
              <div>
                <h3 className="text-xs font-semibold text-slate-500 mb-2">Content Types</h3>
                <p className="text-sm text-[#13294B] leading-relaxed">
                  {creator.contentTypes.join(' · ')}
                </p>
              </div>
              <div>
                <h3 className="text-xs font-semibold text-slate-500 mb-2">
                  Transparent Pricing Breakdown
                </h3>
                <div className="text-xs text-slate-700 space-y-1 font-mono-num">
                  <div className="flex justify-between">
                    <span>Creator Rate:</span>
                    <span>₹{creator.basePrice.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Platform Fee (8%):</span>
                    <span>₹{platformFee.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between font-semibold text-[#13294B] pt-1 border-t border-slate-200">
                    <span>Total Estimate:</span>
                    <span>₹{(creator.basePrice + platformFee).toLocaleString('en-IN')}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Portfolio Section */}
          <div className="bg-white border border-slate-200 rounded-lg p-6">
            <h2 className="text-lg font-display font-bold text-[#13294B] mb-4">
              Portfolio Highlights
            </h2>
            {creator.portfolio.length === 0 ? (
              <p className="text-sm text-slate-600">No portfolio items added yet.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {creator.portfolio.map((item) => (
                  <div
                    key={item.id}
                    className="border border-slate-200 rounded-lg p-4 flex flex-col justify-between bg-[#F8FAFC]"
                  >
                    <div>
                      <div className="text-xs font-medium text-slate-500 mb-1">
                        {item.contentType}
                      </div>
                      <h3 className="text-base font-semibold text-[#13294B] mb-1.5">
                        {item.title}
                      </h3>
                      <p className="text-sm text-slate-600 leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                    {item.link && (
                      <a
                        href={item.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-[#13294B] hover:underline"
                      >
                        <span>View Sample Work</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
