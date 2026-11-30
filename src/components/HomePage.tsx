import { ArrowRight } from 'lucide-react';
import type { CreatorMatchResult } from '../types';
import type { AppPage } from './Navbar';

interface HomePageProps {
  topMatches: CreatorMatchResult[];
  onNavigate: (page: AppPage) => void;
  onSelectCreator: (creatorId: string) => void;
  onJoinAsCreator: () => void;
}

export function HomePage({
  topMatches,
  onNavigate,
  onSelectCreator,
  onJoinAsCreator,
}: HomePageProps) {
  const displayMatches = topMatches.slice(0, 3);

  return (
    <div className="bg-white">
      {/* Hero Section (matching Fig No: 1 Home Page) */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-10 pb-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left Column */}
          <div className="lg:col-span-6 space-y-5">
            <h1 className="text-3xl sm:text-4xl lg:text-[2.65rem] font-display font-bold text-[#13294B] leading-[1.16] tracking-tight text-balance">
              Find the right creator, faster and fairer.
            </h1>
            <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
              AI-ranked creators, transparent pricing, and milestone-based collaboration in one place.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onNavigate('campaign-setup')}
                className="min-h-[44px] px-6 py-2.5 rounded bg-[#13294B] hover:bg-[#0D1E38] text-white font-medium text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Post a Campaign
              </button>
              <button
                type="button"
                onClick={onJoinAsCreator}
                className="min-h-[44px] px-6 py-2.5 rounded bg-white hover:bg-slate-50 text-[#13294B] border border-[#13294B]/40 font-medium text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Join as Creator
              </button>
            </div>
          </div>

          {/* Right Column: Top Matches Card */}
          <div className="lg:col-span-6">
            <div className="bg-[#EEF4FB] border border-[#D5E1EF] rounded-lg p-5 sm:p-6">
              <div className="flex items-center justify-between gap-4 mb-5">
                <h2 className="text-base font-display font-semibold text-[#13294B]">
                  Top matches for your campaign
                </h2>
                <button
                  type="button"
                  onClick={() => onNavigate('matching-results')}
                  className="text-xs font-medium text-[#13294B] hover:underline inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>View all</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="space-y-4">
                {displayMatches.map((match) => (
                  <button
                    key={match.creator.id}
                    type="button"
                    onClick={() => onSelectCreator(match.creator.id)}
                    className="w-full text-left group rounded-md p-2.5 -mx-2.5 hover:bg-white/80 transition-colors cursor-pointer block"
                  >
                    <div className="flex items-center justify-between gap-3 mb-2">
                      <span className="text-sm font-medium text-[#13294B] group-hover:underline truncate">
                        {match.creator.codeLabel} · {match.creator.name} – {match.creator.creatorType}
                      </span>
                      <span className="text-xs text-slate-500 shrink-0 hidden sm:inline">
                        {match.creator.niche}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="flex-1 h-2.5 bg-[#D5E1EF] rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#13294B] rounded-full transition-all duration-300"
                          style={{ width: `${match.matchScore}%` }}
                        />
                      </div>
                      <span className="text-sm font-semibold text-[#13294B] font-mono-num w-11 text-right shrink-0">
                        {match.matchScore}%
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Three Feature Cards Row (matching Fig No: 1 bottom triad) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mt-10">
          <button
            type="button"
            onClick={() => onNavigate('matching-results')}
            className="text-left bg-white border border-slate-200 hover:border-[#13294B]/40 rounded-lg p-5 transition-colors cursor-pointer flex flex-col justify-between"
          >
            <div>
              <h3 className="text-base font-display font-semibold text-[#13294B] mb-2">
                AI Creator Matching
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Ranks creators by niche, engagement, ratings, and budget with authenticity screening.
              </p>
            </div>
            <span className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-[#13294B]">
              <span>Explore matching results</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('ai-studio')}
            className="text-left bg-white border border-slate-200 hover:border-[#13294B]/40 rounded-lg p-5 transition-colors cursor-pointer flex flex-col justify-between"
          >
            <div>
              <h3 className="text-base font-display font-semibold text-[#13294B] mb-2">
                AI Content Studio
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Provides script outlines, platform-ready caption ideas, and reference pricing guidance.
              </p>
            </div>
            <span className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-[#13294B]">
              <span>Open AI Content Studio</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className="text-left bg-white border border-slate-200 hover:border-[#13294B]/40 rounded-lg p-5 transition-colors cursor-pointer flex flex-col justify-between"
          >
            <div>
              <h3 className="text-base font-display font-semibold text-[#13294B] mb-2">
                Milestones and Escrow
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Supports draft approval and milestone-based payment release workflow (payment integration planned).
              </p>
            </div>
            <span className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-[#13294B]">
              <span>View project workflow</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </button>
        </div>

        {/* Clean 7-Step Collaboration Summary */}
        <div className="mt-10 bg-[#F8FAFC] border border-slate-200 rounded-lg p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
            <div>
              <h2 className="text-base font-display font-semibold text-[#13294B]">
                Structured Brand–Creator Workflow
              </h2>
              <p className="text-sm text-slate-600 mt-0.5">
                Transparent milestone tracking from campaign brief to final draft approval.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('campaign-setup')}
              className="text-sm font-medium text-[#13294B] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              Start a new campaign
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
            {[
              '1. Campaign Created',
              '2. Creator Selected',
              '3. Project Started',
              '4. Draft Submitted',
              '5. Brand Reviews',
              '6. Approved / Revise',
              '7. Completed',
            ].map((step) => (
              <div
                key={step}
                className="bg-white border border-slate-200 rounded px-3 py-2.5 text-xs font-medium text-[#13294B]"
              >
                {step}
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
