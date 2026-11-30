import { useState, type FormEvent } from 'react';
import { ArrowRight, Loader2 } from 'lucide-react';
import type { Campaign, CreatorMatchResult } from '../types';
import { api } from '../api';

interface CampaignSetupPageProps {
  onCampaignCreated: (campaign: Campaign, matches: CreatorMatchResult[]) => void;
}

const CONTENT_TYPES = [
  'Short video (Reel)',
  'YouTube Video',
  'Blog Article',
  'Social Media Poster',
  'Product Launch Video',
  'Influencer Collaboration',
];

const CREATOR_TYPE_OPTIONS = [
  'Video editor / influencer',
  'Video Editor',
  'Content Writer',
  'Graphic Designer',
  'Social Media Influencer',
  'Digital Content Creator',
  'Any Creator Type',
];

const PRESET_TEMPLATES = [
  {
    label: 'Summer Fashion Reel',
    title: 'Summer product launch video',
    contentType: 'Short video (Reel)',
    budgetDisplay: 'Rs. 15,000 - Rs. 25,000',
    deadline: '2026-12-15',
    niche: 'Fashion and lifestyle, ages 18-30',
    preferredCreatorType: 'Video editor / influencer',
    brief: 'Short product video showing the new summer collection with a friendly, energetic tone.',
  },
  {
    label: 'Tech YouTube Review',
    title: 'Wireless earbuds hands-on review',
    contentType: 'YouTube Video',
    budgetDisplay: 'Rs. 22,000 - Rs. 32,000',
    deadline: '2026-12-20',
    niche: 'Tech, Gadgets & Consumer Electronics',
    preferredCreatorType: 'Digital Content Creator',
    brief: 'In-depth 5-minute product demo highlighting battery life, call clarity, and everyday travel usability.',
  },
  {
    label: 'Skincare Editorial Blog',
    title: 'Summer skincare routine guide',
    contentType: 'Blog Article',
    budgetDisplay: 'Rs. 10,000 - Rs. 15,000',
    deadline: '2026-12-10',
    niche: 'Beauty, Skincare & Lifestyle',
    preferredCreatorType: 'Content Writer',
    brief: 'Research-backed 1,200-word article explaining lightweight hydration and daily sun care for urban readers.',
  },
];

export function CampaignSetupPage({ onCampaignCreated }: CampaignSetupPageProps) {
  const [title, setTitle] = useState('Summer product launch video');
  const [contentType, setContentType] = useState('Short video (Reel)');
  const [budgetDisplay, setBudgetDisplay] = useState('Rs. 15,000 - Rs. 25,000');
  const [deadline, setDeadline] = useState('2026-12-15');
  const [niche, setNiche] = useState('Fashion and lifestyle, ages 18-30');
  const [preferredCreatorType, setPreferredCreatorType] = useState('Video editor / influencer');
  const [brief, setBrief] = useState(
    'Short product video showing the new summer collection with a friendly, energetic tone.'
  );

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const applyPreset = (preset: (typeof PRESET_TEMPLATES)[number]) => {
    setTitle(preset.title);
    setContentType(preset.contentType);
    setBudgetDisplay(preset.budgetDisplay);
    setDeadline(preset.deadline);
    setNiche(preset.niche);
    setPreferredCreatorType(preset.preferredCreatorType);
    setBrief(preset.brief);
    setErrors({});
    setSubmitError('');
  };

  const validate = (): boolean => {
    const next: Record<string, string> = {};
    if (!title.trim()) next.title = 'Campaign title is required.';
    if (!contentType.trim()) next.contentType = 'Select a content type.';
    if (!budgetDisplay.trim() || !/\d/.test(budgetDisplay)) {
      next.budgetDisplay = 'Enter a budget amount or range (e.g., Rs. 15,000 - Rs. 25,000).';
    }
    if (!deadline.trim()) next.deadline = 'Select a target deadline.';
    if (!niche.trim()) next.niche = 'Enter a niche or target audience.';
    if (!brief.trim() || brief.trim().length < 10) {
      next.brief = 'Provide a campaign brief (at least 10 characters).';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      const res = await api.createCampaign({
        title,
        contentType,
        budgetDisplay,
        deadline,
        niche,
        preferredCreatorType,
        brief,
      });
      onCampaignCreated(res.campaign, res.matches);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Unable to submit campaign.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-display font-bold text-[#13294B]">
            Brand Campaign Setup
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Describe the campaign so the AI can rank best-fit creators.
          </p>
        </div>

        {/* Quick Preset Scenarios for Demonstration */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-slate-500">Load sample:</span>
          {PRESET_TEMPLATES.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => applyPreset(preset)}
              className="px-2.5 py-1.5 text-xs font-medium rounded border border-slate-200 bg-white hover:bg-[#EEF4FB] hover:border-[#13294B]/30 text-[#13294B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="bg-white border border-slate-200 rounded-lg p-6 sm:p-8"
      >
        {submitError && (
          <div className="mb-5 p-3 rounded border border-red-200 bg-red-50 text-sm text-red-700">
            {submitError}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Campaign Title */}
          <div>
            <label htmlFor="campaign-title" className="block text-sm font-medium text-[#13294B] mb-1.5">
              Campaign title <span className="text-red-600">*</span>
            </label>
            <input
              id="campaign-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Summer product launch video"
              className="w-full min-h-[42px] px-3.5 py-2 rounded border border-slate-300 text-sm text-[#13294B] focus:outline-none focus:border-[#13294B]"
            />
            {errors.title && <p className="text-xs text-red-600 mt-1">{errors.title}</p>}
          </div>

          {/* Content Type */}
          <div>
            <label htmlFor="content-type" className="block text-sm font-medium text-[#13294B] mb-1.5">
              Content type <span className="text-red-600">*</span>
            </label>
            <select
              id="content-type"
              value={contentType}
              onChange={(e) => setContentType(e.target.value)}
              className="w-full min-h-[42px] px-3.5 py-2 rounded border border-slate-300 bg-white text-sm text-[#13294B] focus:outline-none focus:border-[#13294B]"
            >
              {CONTENT_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
            {errors.contentType && <p className="text-xs text-red-600 mt-1">{errors.contentType}</p>}
          </div>

          {/* Budget */}
          <div>
            <label htmlFor="campaign-budget" className="block text-sm font-medium text-[#13294B] mb-1.5">
              Budget <span className="text-red-600">*</span>
            </label>
            <input
              id="campaign-budget"
              type="text"
              value={budgetDisplay}
              onChange={(e) => setBudgetDisplay(e.target.value)}
              placeholder="e.g., Rs. 15,000 - Rs. 25,000"
              className="w-full min-h-[42px] px-3.5 py-2 rounded border border-slate-300 text-sm text-[#13294B] focus:outline-none focus:border-[#13294B]"
            />
            {errors.budgetDisplay && (
              <p className="text-xs text-red-600 mt-1">{errors.budgetDisplay}</p>
            )}
          </div>

          {/* Deadline */}
          <div>
            <label htmlFor="campaign-deadline" className="block text-sm font-medium text-[#13294B] mb-1.5">
              Deadline <span className="text-red-600">*</span>
            </label>
            <input
              id="campaign-deadline"
              type="date"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              className="w-full min-h-[42px] px-3.5 py-2 rounded border border-slate-300 text-sm text-[#13294B] focus:outline-none focus:border-[#13294B]"
            />
            {errors.deadline && <p className="text-xs text-red-600 mt-1">{errors.deadline}</p>}
          </div>

          {/* Niche / Target Audience */}
          <div>
            <label htmlFor="campaign-niche" className="block text-sm font-medium text-[#13294B] mb-1.5">
              Niche / target audience <span className="text-red-600">*</span>
            </label>
            <input
              id="campaign-niche"
              type="text"
              value={niche}
              onChange={(e) => setNiche(e.target.value)}
              placeholder="e.g., Fashion and lifestyle, ages 18-30"
              className="w-full min-h-[42px] px-3.5 py-2 rounded border border-slate-300 text-sm text-[#13294B] focus:outline-none focus:border-[#13294B]"
            />
            {errors.niche && <p className="text-xs text-red-600 mt-1">{errors.niche}</p>}
          </div>

          {/* Preferred Creator Type */}
          <div>
            <label htmlFor="preferred-creator" className="block text-sm font-medium text-[#13294B] mb-1.5">
              Preferred creator type
            </label>
            <select
              id="preferred-creator"
              value={preferredCreatorType}
              onChange={(e) => setPreferredCreatorType(e.target.value)}
              className="w-full min-h-[42px] px-3.5 py-2 rounded border border-slate-300 bg-white text-sm text-[#13294B] focus:outline-none focus:border-[#13294B]"
            >
              {CREATOR_TYPE_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          {/* Campaign Brief */}
          <div className="md:col-span-2">
            <label htmlFor="campaign-brief" className="block text-sm font-medium text-[#13294B] mb-1.5">
              Campaign brief <span className="text-red-600">*</span>
            </label>
            <textarea
              id="campaign-brief"
              rows={4}
              value={brief}
              onChange={(e) => setBrief(e.target.value)}
              placeholder="Describe the deliverables, tone, product highlights, and call-to-action..."
              className="w-full px-3.5 py-2.5 rounded border border-slate-300 text-sm text-[#13294B] focus:outline-none focus:border-[#13294B]"
            />
            {errors.brief && <p className="text-xs text-red-600 mt-1">{errors.brief}</p>}
          </div>
        </div>

        <div className="mt-6 pt-5 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <p className="text-xs text-slate-500">
            Matching weights: 30% Niche &amp; Content Type · 25% Engagement · 20% Ratings · 15% Budget · 10% Deadline
          </p>
          <button
            type="submit"
            disabled={submitting}
            className="min-h-[44px] px-6 py-2.5 rounded bg-[#13294B] hover:bg-[#0D1E38] disabled:opacity-60 text-white text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Calculating Matches...</span>
              </>
            ) : (
              <>
                <span>Find Best-Fit Creators</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
