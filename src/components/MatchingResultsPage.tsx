import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Bookmark,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Info,
  Search,
  Send,
  X,
} from 'lucide-react';
import type { Campaign, CreatorMatchResult, UserAccount } from '../types';
import { CreatorAvatar } from './CreatorAvatar';

interface MatchingResultsPageProps {
  campaigns: Campaign[];
  activeCampaign: Campaign;
  matches: CreatorMatchResult[];
  shortlistedCreatorIds: string[];
  user: UserAccount | null;
  onSelectCampaign: (campaignId: string) => void;
  onViewProfile: (creatorId: string) => void;
  onToggleShortlist: (campaignId: string, creatorId: string) => Promise<void>;
  onSendProjectRequest: (payload: {
    campaignId: string;
    creatorId: string;
    agreedPrice: number;
    milestoneTitle: string;
    briefNote: string;
  }) => Promise<void>;
  onNavigateToSetup: () => void;
  onNavigateToLogin: () => void;
}

export function MatchingResultsPage({
  campaigns,
  activeCampaign,
  matches,
  shortlistedCreatorIds,
  user,
  onSelectCampaign,
  onViewProfile,
  onToggleShortlist,
  onSendProjectRequest,
  onNavigateToSetup,
  onNavigateToLogin,
}: MatchingResultsPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [showAlgorithmInfo, setShowAlgorithmInfo] = useState(false);
  const [expandedBreakdownId, setExpandedBreakdownId] = useState<string | null>(null);

  const [requestTarget, setRequestTarget] = useState<CreatorMatchResult | null>(null);
  const [agreedPrice, setAgreedPrice] = useState<number>(0);
  const [milestoneTitle, setMilestoneTitle] = useState('');
  const [briefNote, setBriefNote] = useState('');
  const [requestStatus, setRequestStatus] = useState<string>('');
  const [requestError, setRequestError] = useState<string>('');
  const [sendingRequest, setSendingRequest] = useState(false);

  const creatorTypes = useMemo(() => {
    const types = new Set(matches.map((m) => m.creator.creatorType));
    return ['All', ...Array.from(types)];
  }, [matches]);

  const filteredMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return matches.filter((m) => {
      if (typeFilter !== 'All' && m.creator.creatorType !== typeFilter) return false;
      if (!q) return true;
      return (
        m.creator.name.toLowerCase().includes(q) ||
        m.creator.niche.toLowerCase().includes(q) ||
        m.creator.creatorType.toLowerCase().includes(q) ||
        m.creator.skills.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [matches, searchQuery, typeFilter]);

  const openRequestModal = (match: CreatorMatchResult) => {
    setRequestError('');
    setRequestTarget(match);
    setAgreedPrice(match.creator.basePrice);
    setMilestoneTitle(`${activeCampaign.contentType} Deliverable`);
    setBriefNote(activeCampaign.brief);
  };

  const handleConfirmRequest = async () => {
    if (!requestTarget) return;
    if (!user || user.role !== 'brand') {
      setRequestError('Please sign in with a Brand account to send a project request.');
      return;
    }
    setSendingRequest(true);
    setRequestError('');
    try {
      await onSendProjectRequest({
        campaignId: activeCampaign.id,
        creatorId: requestTarget.creator.id,
        agreedPrice,
        milestoneTitle,
        briefNote,
      });
      setRequestStatus(`Project request sent to ${requestTarget.creator.name}. Track it in your Dashboard.`);
      setRequestTarget(null);
    } catch (err) {
      setRequestError(err instanceof Error ? err.message : 'Failed to send project request.');
    } finally {
      setSendingRequest(false);
    }
  };

  const platformFee = Math.round(agreedPrice * 0.08);
  const totalEstimated = agreedPrice + platformFee;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      {/* Header Row (matching Fig No: 3) */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-5">
        <div>
          <h1 className="text-2xl sm:text-3xl font-display font-bold text-[#13294B]">
            Recommended creators
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Campaign: <span className="font-medium text-[#13294B]">{activeCampaign.title}</span>
            <span className="mx-2 text-slate-300">|</span>
            Budget: <span className="font-medium text-[#13294B]">{activeCampaign.budgetDisplay}</span>
            <span className="mx-2 text-slate-300">|</span>
            Type: <span className="font-medium text-[#13294B]">{activeCampaign.contentType}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {campaigns.length > 1 && (
            <select
              aria-label="Select campaign for matching"
              value={activeCampaign.id}
              onChange={(e) => onSelectCampaign(e.target.value)}
              className="min-h-[40px] px-3 py-1.5 rounded border border-slate-300 bg-white text-sm text-[#13294B] focus:outline-none focus:border-[#13294B]"
            >
              {campaigns.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>
          )}
          <button
            type="button"
            onClick={onNavigateToSetup}
            className="min-h-[40px] px-4 py-1.5 rounded bg-[#13294B] hover:bg-[#0D1E38] text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            New Campaign
          </button>
        </div>
      </div>

      {/* Feedback Banner */}
      {requestStatus && (
        <div className="mb-5 p-3.5 rounded-lg bg-[#EEF4FB] border border-[#D5E1EF] text-sm text-[#13294B] flex items-center justify-between gap-3">
          <span>{requestStatus}</span>
          <button
            type="button"
            onClick={() => setRequestStatus('')}
            className="text-xs text-slate-600 hover:text-[#13294B] cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Search, Filter & Algorithm Transparency Toolbar */}
      <div className="bg-[#F8FAFC] border border-slate-200 rounded-lg p-3.5 mb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 flex-1">
          <div className="relative flex-1 max-w-xs">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search name, niche, or skill..."
              className="w-full min-h-[38px] pl-9 pr-3 py-1.5 rounded border border-slate-300 bg-white text-sm text-[#13294B] focus:outline-none focus:border-[#13294B]"
            />
          </div>
          <select
            aria-label="Filter by creator type"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="min-h-[38px] px-3 py-1.5 rounded border border-slate-300 bg-white text-sm text-[#13294B] focus:outline-none focus:border-[#13294B]"
          >
            {creatorTypes.map((t) => (
              <option key={t} value={t}>
                {t === 'All' ? 'All Creator Types' : t}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={() => setShowAlgorithmInfo((prev) => !prev)}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#13294B] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Info className="w-4 h-4" />
          <span>{showAlgorithmInfo ? 'Hide AI weighting formula' : 'How AI match score works'}</span>
        </button>
      </div>

      {showAlgorithmInfo && (
        <div className="mb-5 bg-[#EEF4FB] border border-[#D5E1EF] rounded-lg p-4 text-xs sm:text-sm text-[#13294B]">
          <p className="font-semibold mb-1.5">
            Weighted AI Matching Formula = Authenticity Factor × (0.30 Niche + 0.25 Engagement + 0.20 Ratings + 0.15 Budget + 0.10 Deadline)
          </p>
          <p className="text-slate-600 leading-relaxed">
            Every score updates dynamically when you change the campaign title, content type, budget, niche, or deadline. Profiles showing abnormal engagement-to-follower ratios or sudden follower spikes receive an authenticity adjustment and are flagged for review.
          </p>
        </div>
      )}

      {/* Ranked Creator Cards */}
      {filteredMatches.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-lg p-8 text-center">
          <p className="text-sm text-slate-600 mb-3">
            No creators match your current search filters.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setTypeFilter('All');
            }}
            className="px-4 py-2 rounded border border-slate-300 text-sm font-medium text-[#13294B] hover:bg-slate-50 cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredMatches.map((item) => {
            const { creator, matchScore, breakdown, reasons } = item;
            const isShortlisted = shortlistedCreatorIds.includes(creator.id);
            const isExpanded = expandedBreakdownId === creator.id;
            const passed = creator.engagementCheckStatus === 'Passed';

            return (
              <div
                key={creator.id}
                className="bg-white border border-slate-200 rounded-lg p-5 transition-colors hover:border-slate-300"
              >
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
                  {/* Left: Avatar + Identity + Engagement Status */}
                  <div className="lg:col-span-5 flex items-start gap-4 min-w-0">
                    <CreatorAvatar
                      name={creator.name}
                      avatarUrl={creator.avatarUrl}
                      size="md"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h2 className="text-base font-display font-semibold text-[#13294B] truncate">
                          {creator.codeLabel} · {creator.name}
                        </h2>
                      </div>
                      <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                        {creator.creatorType} <span className="mx-1 text-slate-300">|</span> {creator.niche}
                      </p>
                      <div className="mt-1.5 flex items-center gap-1.5 text-xs font-medium">
                        {passed ? (
                          <span className="inline-flex items-center gap-1 text-emerald-700">
                            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                            <span>Engagement check: Passed</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-amber-700">
                            <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                            <span>{creator.engagementNote || 'Engagement check: Review Required'}</span>
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Middle: Match Score Progress + Base Price */}
                  <div className="lg:col-span-4 space-y-1.5">
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span>Match score</span>
                      <span className="font-mono-num text-sm font-bold text-[#13294B]">
                        {matchScore}%
                      </span>
                    </div>
                    <div className="h-2.5 bg-[#E2ECF7] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#13294B] rounded-full transition-all duration-300"
                        style={{ width: `${matchScore}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-xs text-slate-700 pt-1">
                      <span>
                        Base price:{' '}
                        <span className="font-semibold text-[#13294B] font-mono-num">
                          ₹{creator.basePrice.toLocaleString('en-IN')}
                        </span>
                      </span>
                      <span className="text-slate-500 font-mono-num">
                        {creator.rating.toFixed(1)}★ · {creator.completedProjects} jobs
                      </span>
                    </div>
                  </div>

                  {/* Right: Action Buttons */}
                  <div className="lg:col-span-3 flex flex-wrap lg:flex-col items-stretch sm:items-center lg:items-end justify-end gap-2">
                    <div className="flex items-center gap-2 w-full sm:w-auto lg:w-full justify-end">
                      <button
                        type="button"
                        onClick={() => onViewProfile(creator.id)}
                        className="flex-1 sm:flex-initial min-h-[40px] px-4 py-1.5 rounded border border-slate-300 bg-white hover:bg-slate-50 text-[#13294B] text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        View Profile
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (!user || user.role !== 'brand') {
                            onNavigateToLogin();
                            return;
                          }
                          void onToggleShortlist(activeCampaign.id, creator.id);
                        }}
                        aria-label={isShortlisted ? `Remove ${creator.name} from shortlist` : `Shortlist ${creator.name}`}
                        className={`min-h-[40px] px-3 py-1.5 rounded border text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          isShortlisted
                            ? 'bg-[#EEF4FB] border-[#13294B] text-[#13294B]'
                            : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        <Bookmark className={`w-3.5 h-3.5 ${isShortlisted ? 'fill-[#13294B]' : ''}`} />
                        <span>{isShortlisted ? 'Shortlisted' : 'Shortlist'}</span>
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => openRequestModal(item)}
                      className="w-full sm:w-auto lg:w-full min-h-[40px] px-4 py-1.5 rounded bg-[#13294B] hover:bg-[#0D1E38] text-white text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Send Project Request</span>
                    </button>
                  </div>
                </div>

                {/* Explainable Match Reasons & Factor Breakdown Toggle */}
                <div className="mt-4 pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <p className="text-xs text-slate-600">
                    {reasons.join(' · ')}
                  </p>
                  <button
                    type="button"
                    onClick={() => setExpandedBreakdownId(isExpanded ? null : creator.id)}
                    className="text-xs font-medium text-[#13294B] hover:underline inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-auto"
                  >
                    <span>{isExpanded ? 'Hide score breakdown' : 'Score breakdown'}</span>
                    {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                  </button>
                </div>

                {isExpanded && (
                  <div className="mt-3 bg-[#F8FAFC] border border-slate-200 rounded p-3.5 grid grid-cols-2 sm:grid-cols-6 gap-3 text-xs">
                    <div>
                      <div className="text-slate-500">Niche &amp; Format (30%)</div>
                      <div className="font-semibold text-[#13294B] font-mono-num mt-0.5">
                        {breakdown.nicheScore}%
                      </div>
                    </div>
                    <div>
                      <div className="text-slate-500">Engagement (25%)</div>
                      <div className="font-semibold text-[#13294B] font-mono-num mt-0.5">
                        {breakdown.engagementScore}%
                      </div>
                    </div>
                    <div>
                      <div className="text-slate-500">Ratings (20%)</div>
                      <div className="font-semibold text-[#13294B] font-mono-num mt-0.5">
                        {breakdown.ratingScore}%
                      </div>
                    </div>
                    <div>
                      <div className="text-slate-500">Budget Fit (15%)</div>
                      <div className="font-semibold text-[#13294B] font-mono-num mt-0.5">
                        {breakdown.budgetScore}%
                      </div>
                    </div>
                    <div>
                      <div className="text-slate-500">Availability (10%)</div>
                      <div className="font-semibold text-[#13294B] font-mono-num mt-0.5">
                        {breakdown.deadlineScore}%
                      </div>
                    </div>
                    <div>
                      <div className="text-slate-500">Authenticity Factor</div>
                      <div
                        className={`font-semibold font-mono-num mt-0.5 ${
                          breakdown.authenticityFactor < 1 ? 'text-amber-700' : 'text-emerald-700'
                        }`}
                      >
                        ×{breakdown.authenticityFactor.toFixed(2)}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Send Project Request Modal */}
      {requestTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-request-title"
          className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4"
        >
          <div className="bg-white border border-slate-200 rounded-lg max-w-lg w-full p-6">
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <h2 id="project-request-title" className="text-lg font-display font-bold text-[#13294B]">
                  Send Project Request
                </h2>
                <p className="text-xs text-slate-600 mt-0.5">
                  To: {requestTarget.creator.name} ({requestTarget.creator.creatorType}) · Campaign: {activeCampaign.title}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setRequestTarget(null)}
                aria-label="Close modal"
                className="p-1.5 text-slate-400 hover:text-[#13294B] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {(!user || user.role !== 'brand') && (
              <div className="mb-4 p-3 rounded bg-[#EEF4FB] border border-[#D5E1EF] text-xs text-[#13294B] flex items-center justify-between gap-3">
                <span>Sign in as a Brand to send and track project requests.</span>
                <button
                  type="button"
                  onClick={() => {
                    setRequestTarget(null);
                    onNavigateToLogin();
                  }}
                  className="px-3 py-1.5 rounded bg-[#13294B] text-white font-medium whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Sign In
                </button>
              </div>
            )}

            {requestError && (
              <div className="mb-4 p-3 rounded border border-red-200 bg-red-50 text-xs text-red-700">
                {requestError}
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label htmlFor="req-milestone" className="block text-xs font-medium text-[#13294B] mb-1">
                  Milestone Deliverable Title
                </label>
                <input
                  id="req-milestone"
                  type="text"
                  value={milestoneTitle}
                  onChange={(e) => setMilestoneTitle(e.target.value)}
                  className="w-full min-h-[40px] px-3 py-2 rounded border border-slate-300 text-sm text-[#13294B] focus:outline-none focus:border-[#13294B]"
                />
              </div>

              <div>
                <label htmlFor="req-price" className="block text-xs font-medium text-[#13294B] mb-1">
                  Creator Offer Price (₹)
                </label>
                <input
                  id="req-price"
                  type="number"
                  min={1000}
                  step={500}
                  value={agreedPrice}
                  onChange={(e) => setAgreedPrice(Number(e.target.value) || 0)}
                  className="w-full min-h-[40px] px-3 py-2 rounded border border-slate-300 text-sm text-[#13294B] font-mono-num focus:outline-none focus:border-[#13294B]"
                />
              </div>

              {/* Transparent Price Breakdown (Report Principle 4.3) */}
              <div className="bg-[#F8FAFC] border border-slate-200 rounded p-3.5 space-y-1.5 text-xs">
                <div className="flex justify-between text-slate-600">
                  <span>Creator Price</span>
                  <span className="font-mono-num font-medium text-[#13294B]">
                    ₹{agreedPrice.toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Platform Fee (8% · planned escrow)</span>
                  <span className="font-mono-num font-medium text-[#13294B]">
                    ₹{platformFee.toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="pt-1.5 border-t border-slate-200 flex justify-between font-semibold text-[#13294B]">
                  <span>Total Planned Milestone Amount</span>
                  <span className="font-mono-num">₹{totalEstimated.toLocaleString('en-IN')}</span>
                </div>
              </div>

              <div>
                <label htmlFor="req-brief" className="block text-xs font-medium text-[#13294B] mb-1">
                  Project Notes for Creator
                </label>
                <textarea
                  id="req-brief"
                  rows={3}
                  value={briefNote}
                  onChange={(e) => setBriefNote(e.target.value)}
                  className="w-full px-3 py-2 rounded border border-slate-300 text-sm text-[#13294B] focus:outline-none focus:border-[#13294B]"
                />
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setRequestTarget(null)}
                className="min-h-[40px] px-4 py-2 rounded border border-slate-300 text-sm text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={sendingRequest}
                onClick={() => void handleConfirmRequest()}
                className="min-h-[40px] px-5 py-2 rounded bg-[#13294B] hover:bg-[#0D1E38] disabled:opacity-60 text-white text-sm font-medium cursor-pointer"
              >
                {sendingRequest ? 'Sending...' : 'Confirm & Send Request'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
