import { useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  FileText,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import type {
  Campaign,
  CreatorProfile,
  ProjectRecord,
  UserAccount,
} from '../types';
import { CreatorAvatar } from './CreatorAvatar';

interface DashboardPageProps {
  user: UserAccount | null;
  campaigns: Campaign[];
  creators: CreatorProfile[];
  shortlistedCreatorIds: string[];
  projects: ProjectRecord[];
  onViewCampaignMatches: (campaignId: string) => void;
  onViewCreatorProfile: (creatorId: string) => void;
  onCreateCampaign: () => void;
  onProjectAction: (
    projectId: string,
    payload: {
      action:
        | 'accept'
        | 'decline'
        | 'start'
        | 'submit_draft'
        | 'review_draft'
        | 'approve_draft'
        | 'request_revision'
        | 'complete_project';
      feedback?: string;
      draftTitle?: string;
      draftUrl?: string;
      draftNotes?: string;
    }
  ) => Promise<void>;
  onDemoLogin: (role: 'brand' | 'creator') => Promise<void>;
  onNavigateToLogin: () => void;
}

const MILESTONE_STEPS = [
  '1. Campaign Created',
  '2. Creator Selected',
  '3. Project Started',
  '4. Draft Submitted',
  '5. Brand Reviews Content',
  '6. Approved / Revision',
  '7. Project Completed',
];

export function DashboardPage({
  user,
  campaigns,
  creators,
  shortlistedCreatorIds,
  projects,
  onViewCampaignMatches,
  onViewCreatorProfile,
  onCreateCampaign,
  onProjectAction,
  onDemoLogin,
  onNavigateToLogin,
}: DashboardPageProps) {
  const [brandTab, setBrandTab] = useState<'campaigns' | 'shortlist' | 'projects'>('projects');
  const [activeDraftProjectId, setActiveDraftProjectId] = useState<string | null>(null);
  const [draftTitle, setDraftTitle] = useState('');
  const [draftUrl, setDraftUrl] = useState('https://review.example.com/draft-cut');
  const [draftNotes, setDraftNotes] = useState('');
  const [feedbackMap, setFeedbackMap] = useState<Record<string, string>>({});
  const [busyProjectId, setBusyProjectId] = useState<string | null>(null);
  const [actionMsg, setActionMsg] = useState('');
  const [actionError, setActionError] = useState('');

  const shortlistedCreators = creators.filter((c) => shortlistedCreatorIds.includes(c.id));

  const runAction = async (
    projectId: string,
    payload: Parameters<DashboardPageProps['onProjectAction']>[1],
    successText: string
  ) => {
    setBusyProjectId(projectId);
    setActionError('');
    setActionMsg('');
    try {
      await onProjectAction(projectId, payload);
      setActionMsg(successText);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to update project status.');
    } finally {
      setBusyProjectId(null);
    }
  };

  const handleSubmitDraft = async (e: FormEvent, projectId: string) => {
    e.preventDefault();
    if (!draftTitle.trim() || !draftNotes.trim()) {
      setActionError('Please enter a draft title and summary notes.');
      return;
    }
    await runAction(
      projectId,
      {
        action: 'submit_draft',
        draftTitle: draftTitle.trim(),
        draftUrl: draftUrl.trim(),
        draftNotes: draftNotes.trim(),
      },
      'Content draft submitted for brand review.'
    );
    setActiveDraftProjectId(null);
    setDraftTitle('');
    setDraftNotes('');
  };

  if (!user) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        <div className="bg-[#EEF4FB] border border-[#D5E1EF] rounded-lg p-6 sm:p-8">
          <h1 className="text-2xl font-display font-bold text-[#13294B]">
            Campaign &amp; Collaboration Dashboard
          </h1>
          <p className="text-sm text-slate-600 mt-1.5 max-w-2xl">
            Sign in as a Brand to manage campaigns, shortlisted creators, and draft approvals—or sign in as a Creator to accept project requests and submit content drafts.
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onNavigateToLogin}
              className="min-h-[42px] px-5 py-2 rounded bg-[#13294B] hover:bg-[#0D1E38] text-white text-sm font-medium cursor-pointer"
            >
              Sign In / Register
            </button>
            <button
              type="button"
              onClick={() => void onDemoLogin('brand')}
              className="min-h-[42px] px-4 py-2 rounded bg-white border border-[#13294B]/30 text-sm font-medium text-[#13294B] hover:bg-slate-50 cursor-pointer"
            >
              Enter Demo Brand Dashboard
            </button>
            <button
              type="button"
              onClick={() => void onDemoLogin('creator')}
              className="min-h-[42px] px-4 py-2 rounded bg-white border border-[#13294B]/30 text-sm font-medium text-[#13294B] hover:bg-slate-50 cursor-pointer"
            >
              Enter Demo Creator Dashboard
            </button>
          </div>
        </div>

        {/* Preview of Milestone Workflow */}
        {projects.length > 0 && (
          <div className="mt-6 bg-white border border-slate-200 rounded-lg p-6">
            <h2 className="text-base font-display font-semibold text-[#13294B] mb-3">
              Sample Active Collaboration Preview
            </h2>
            <ProjectCollaborationCard
              project={projects[0]}
              role="guest"
              busy={false}
              feedbackValue=""
              onFeedbackChange={() => {}}
              onAction={() => {}}
              onOpenDraftForm={() => {}}
            />
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-display font-bold text-[#13294B]">
            {user.role === 'brand' ? 'Brand Campaign Dashboard' : 'Creator Workspace Dashboard'}
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Signed in as <span className="font-medium text-[#13294B]">{user.name}</span>
            {user.companyName ? ` · ${user.companyName}` : ''}
          </p>
        </div>

        {user.role === 'brand' ? (
          <button
            type="button"
            onClick={onCreateCampaign}
            className="min-h-[42px] px-5 py-2 rounded bg-[#13294B] hover:bg-[#0D1E38] text-white text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer"
          >
            Post New Campaign
          </button>
        ) : user.creatorId ? (
          <button
            type="button"
            onClick={() => onViewCreatorProfile(user.creatorId!)}
            className="min-h-[42px] px-5 py-2 rounded border border-[#13294B] text-[#13294B] hover:bg-[#EEF4FB] text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer"
          >
            View &amp; Edit My Profile
          </button>
        ) : null}
      </div>

      {/* Overview Stats Row */}
      {user.role === 'brand' ? (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
          <div className="bg-[#EEF4FB] border border-[#D5E1EF] rounded-lg p-4">
            <div className="text-xs text-slate-600">Created Campaigns</div>
            <div className="text-2xl font-bold text-[#13294B] font-mono-num mt-1">
              {campaigns.length}
            </div>
          </div>
          <div className="bg-[#EEF4FB] border border-[#D5E1EF] rounded-lg p-4">
            <div className="text-xs text-slate-600">Shortlisted Creators</div>
            <div className="text-2xl font-bold text-[#13294B] font-mono-num mt-1">
              {shortlistedCreators.length}
            </div>
          </div>
          <div className="bg-[#EEF4FB] border border-[#D5E1EF] rounded-lg p-4">
            <div className="text-xs text-slate-600">Active Projects</div>
            <div className="text-2xl font-bold text-[#13294B] font-mono-num mt-1">
              {projects.filter((p) => p.status !== 'Declined').length}
            </div>
          </div>
          <div className="bg-[#EEF4FB] border border-[#D5E1EF] rounded-lg p-4">
            <div className="text-xs text-slate-600">Drafts for Review</div>
            <div className="text-2xl font-bold text-[#13294B] font-mono-num mt-1">
              {projects.filter((p) => p.status === 'Draft Submitted' || p.status === 'Brand Reviews Content').length}
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
          <div className="bg-[#EEF4FB] border border-[#D5E1EF] rounded-lg p-4">
            <div className="text-xs text-slate-600">Received Requests</div>
            <div className="text-2xl font-bold text-[#13294B] font-mono-num mt-1">
              {projects.length}
            </div>
          </div>
          <div className="bg-[#EEF4FB] border border-[#D5E1EF] rounded-lg p-4">
            <div className="text-xs text-slate-600">Pending Response</div>
            <div className="text-2xl font-bold text-[#13294B] font-mono-num mt-1">
              {projects.filter((p) => p.status === 'Pending Request').length}
            </div>
          </div>
          <div className="bg-[#EEF4FB] border border-[#D5E1EF] rounded-lg p-4">
            <div className="text-xs text-slate-600">In Progress / Review</div>
            <div className="text-2xl font-bold text-[#13294B] font-mono-num mt-1">
              {projects.filter((p) => ['Creator Selected', 'Project Started', 'Draft Submitted', 'Brand Reviews Content', 'Revision Requested'].includes(p.status)).length}
            </div>
          </div>
          <div className="bg-[#EEF4FB] border border-[#D5E1EF] rounded-lg p-4">
            <div className="text-xs text-slate-600">Completed Projects</div>
            <div className="text-2xl font-bold text-[#13294B] font-mono-num mt-1">
              {projects.filter((p) => p.status === 'Project Completed').length}
            </div>
          </div>
        </div>
      )}

      {actionMsg && (
        <div className="mb-4 p-3.5 rounded-lg bg-[#EEF4FB] border border-[#D5E1EF] text-sm text-[#13294B]">
          {actionMsg}
        </div>
      )}
      {actionError && (
        <div className="mb-4 p-3.5 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
          {actionError}
        </div>
      )}

      {/* Brand Tabs */}
      {user.role === 'brand' && (
        <div className="flex flex-wrap items-center gap-2 mb-6">
          <button
            type="button"
            onClick={() => setBrandTab('projects')}
            className={`min-h-[40px] px-4 py-2 rounded text-sm font-medium border cursor-pointer ${
              brandTab === 'projects'
                ? 'bg-[#13294B] text-white border-[#13294B]'
                : 'bg-white text-[#13294B] border-slate-300 hover:bg-slate-50'
            }`}
          >
            Project Collaboration ({projects.length})
          </button>
          <button
            type="button"
            onClick={() => setBrandTab('campaigns')}
            className={`min-h-[40px] px-4 py-2 rounded text-sm font-medium border cursor-pointer ${
              brandTab === 'campaigns'
                ? 'bg-[#13294B] text-white border-[#13294B]'
                : 'bg-white text-[#13294B] border-slate-300 hover:bg-slate-50'
            }`}
          >
            Created Campaigns ({campaigns.length})
          </button>
          <button
            type="button"
            onClick={() => setBrandTab('shortlist')}
            className={`min-h-[40px] px-4 py-2 rounded text-sm font-medium border cursor-pointer ${
              brandTab === 'shortlist'
                ? 'bg-[#13294B] text-white border-[#13294B]'
                : 'bg-white text-[#13294B] border-slate-300 hover:bg-slate-50'
            }`}
          >
            Shortlisted Creators ({shortlistedCreators.length})
          </button>
        </div>
      )}

      {/* CREATED CAMPAIGNS TAB */}
      {user.role === 'brand' && brandTab === 'campaigns' && (
        <div className="space-y-4">
          {campaigns.map((camp) => (
            <div
              key={camp.id}
              className="bg-white border border-slate-200 rounded-lg p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div>
                <h2 className="text-base font-display font-semibold text-[#13294B]">
                  {camp.title}
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 mt-1">
                  {camp.contentType} · {camp.budgetDisplay} · Deadline: {camp.deadline}
                </p>
                <p className="text-xs text-slate-500 mt-1">{camp.brief}</p>
              </div>
              <button
                type="button"
                onClick={() => onViewCampaignMatches(camp.id)}
                className="min-h-[40px] px-4 py-2 rounded bg-[#13294B] hover:bg-[#0D1E38] text-white text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer"
              >
                View Recommended Creators
              </button>
            </div>
          ))}
        </div>
      )}

      {/* SHORTLISTED CREATORS TAB */}
      {user.role === 'brand' && brandTab === 'shortlist' && (
        <div className="space-y-4">
          {shortlistedCreators.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-lg p-8 text-center">
              <p className="text-sm text-slate-600 mb-3">
                You have not shortlisted any creators yet.
              </p>
              <button
                type="button"
                onClick={() => campaigns[0] && onViewCampaignMatches(campaigns[0].id)}
                className="px-4 py-2 rounded bg-[#13294B] text-white text-sm font-medium cursor-pointer"
              >
                Browse AI Creator Matches
              </button>
            </div>
          ) : (
            shortlistedCreators.map((creator) => (
              <div
                key={creator.id}
                className="bg-white border border-slate-200 rounded-lg p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-center gap-4">
                  <CreatorAvatar name={creator.name} avatarUrl={creator.avatarUrl} size="md" />
                  <div>
                    <h3 className="text-base font-semibold text-[#13294B]">{creator.name}</h3>
                    <p className="text-xs text-slate-600">
                      {creator.creatorType} · {creator.niche} · Base price: ₹{creator.basePrice.toLocaleString('en-IN')}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onViewCreatorProfile(creator.id)}
                  className="min-h-[40px] px-4 py-2 rounded border border-slate-300 text-xs font-medium text-[#13294B] hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  View Profile
                </button>
              </div>
            ))
          )}
        </div>
      )}

      {/* PROJECTS & MILESTONE WORKFLOW (BOTH BRAND PROJECTS TAB & CREATOR WORKSPACE) */}
      {(user.role === 'creator' || brandTab === 'projects') && (
        <div className="space-y-5">
          {projects.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-lg p-8 text-center">
              <p className="text-sm text-slate-600 mb-3">
                {user.role === 'brand'
                  ? 'No active project requests yet. Select a recommended creator to send a project request.'
                  : 'No project requests received yet. Keep your portfolio and pricing updated to match with brands.'}
              </p>
              {user.role === 'brand' && campaigns[0] && (
                <button
                  type="button"
                  onClick={() => onViewCampaignMatches(campaigns[0].id)}
                  className="px-4 py-2 rounded bg-[#13294B] text-white text-sm font-medium cursor-pointer"
                >
                  Explore Recommended Creators
                </button>
              )}
            </div>
          ) : (
            projects.map((project) => (
              <div key={project.id} className="space-y-3">
                <ProjectCollaborationCard
                  project={project}
                  role={user.role}
                  busy={busyProjectId === project.id}
                  feedbackValue={feedbackMap[project.id] || ''}
                  onFeedbackChange={(val) =>
                    setFeedbackMap((prev) => ({ ...prev, [project.id]: val }))
                  }
                  onAction={(action) =>
                    void runAction(
                      project.id,
                      {
                        action,
                        feedback: feedbackMap[project.id],
                      },
                      `Project status updated (${action.replace('_', ' ')}).`
                    )
                  }
                  onOpenDraftForm={() =>
                    setActiveDraftProjectId((curr) => (curr === project.id ? null : project.id))
                  }
                />

                {/* Inline Submit Draft Form for Creators */}
                {user.role === 'creator' && activeDraftProjectId === project.id && (
                  <form
                    onSubmit={(e) => void handleSubmitDraft(e, project.id)}
                    className="bg-[#EEF4FB] border border-[#D5E1EF] rounded-lg p-5 space-y-3"
                  >
                    <h3 className="text-sm font-semibold text-[#13294B]">
                      Submit Content Draft for Review
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="text"
                        placeholder="Draft title (e.g., Summer Reel Cut v2)"
                        value={draftTitle}
                        onChange={(e) => setDraftTitle(e.target.value)}
                        className="px-3 py-2 rounded border border-slate-300 bg-white text-sm"
                      />
                      <input
                        type="url"
                        placeholder="Draft preview link (https://...)"
                        value={draftUrl}
                        onChange={(e) => setDraftUrl(e.target.value)}
                        className="px-3 py-2 rounded border border-slate-300 bg-white text-sm"
                      />
                    </div>
                    <textarea
                      rows={2}
                      placeholder="Summary of edits, music cues, and deliverables included..."
                      value={draftNotes}
                      onChange={(e) => setDraftNotes(e.target.value)}
                      className="w-full px-3 py-2 rounded border border-slate-300 bg-white text-sm"
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setActiveDraftProjectId(null)}
                        className="px-4 py-1.5 rounded border border-slate-300 bg-white text-xs text-slate-700 cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={busyProjectId === project.id}
                        className="px-4 py-1.5 rounded bg-[#13294B] text-white text-xs font-medium cursor-pointer"
                      >
                        Submit Draft
                      </button>
                    </div>
                  </form>
                )}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

interface ProjectCollaborationCardProps {
  project: ProjectRecord;
  role: 'brand' | 'creator' | 'guest';
  busy: boolean;
  feedbackValue: string;
  onFeedbackChange: (val: string) => void;
  onAction: (
    action:
      | 'accept'
      | 'decline'
      | 'start'
      | 'review_draft'
      | 'approve_draft'
      | 'request_revision'
      | 'complete_project'
  ) => void;
  onOpenDraftForm: () => void;
}

function ProjectCollaborationCard({
  project,
  role,
  busy,
  feedbackValue,
  onFeedbackChange,
  onAction,
  onOpenDraftForm,
}: ProjectCollaborationCardProps) {
  return (
    <div className="bg-white border border-slate-200 rounded-lg p-5 sm:p-6">
      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
        <div>
          <div className="text-xs font-medium text-slate-500">
            Campaign: {project.campaignTitle} · Due {project.dueDate}
          </div>
          <h3 className="text-lg font-display font-bold text-[#13294B] mt-0.5">
            {project.milestoneTitle}
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Brand: <span className="font-medium text-[#13294B]">{project.brandName}</span> ·
            Creator: <span className="font-medium text-[#13294B]">{project.creatorName}</span> ({project.creatorType})
          </p>
        </div>

        <div className="bg-[#F8FAFC] border border-slate-200 rounded px-4 py-2.5 text-xs font-mono-num shrink-0">
          <div className="text-slate-600">
            Creator Price: ₹{project.agreedPrice.toLocaleString('en-IN')} · Fee: ₹{project.platformFee.toLocaleString('en-IN')}
          </div>
          <div className="font-semibold text-[#13294B] mt-0.5">
            Escrow (Planned): {project.escrowStatus}
          </div>
        </div>
      </div>

      {/* 7-Step Milestone Progress Tracker */}
      <div className="mt-5 pt-4 border-t border-slate-100">
        <div className="flex items-center justify-between mb-2.5">
          <span className="text-xs font-semibold text-[#13294B]">
            Milestone Progress Tracker · Current Status: {project.status}
          </span>
          <span className="text-xs text-slate-500 font-mono-num">
            Step {project.currentStep} of 7
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
          {MILESTONE_STEPS.map((label, idx) => {
            const stepNum = idx + 1;
            const isCompleted = project.status !== 'Declined' && stepNum < project.currentStep;
            const isCurrent = project.status !== 'Declined' && stepNum === project.currentStep;
            return (
              <div
                key={label}
                className={`px-2.5 py-2 rounded border text-xs leading-tight ${
                  isCurrent
                    ? 'bg-[#13294B] text-white border-[#13294B] font-semibold'
                    : isCompleted
                      ? 'bg-[#EEF4FB] text-[#13294B] border-[#D5E1EF] font-medium'
                      : 'bg-white text-slate-400 border-slate-200'
                }`}
              >
                {label}
              </div>
            );
          })}
        </div>
      </div>

      {/* Submitted Drafts List */}
      {project.drafts.length > 0 && (
        <div className="mt-5 pt-4 border-t border-slate-100 space-y-2.5">
          <h4 className="text-xs font-semibold text-[#13294B]">Submitted Drafts</h4>
          {project.drafts.map((draft) => (
            <div
              key={draft.id}
              className="bg-[#F8FAFC] border border-slate-200 rounded p-3.5 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div>
                <div className="font-semibold text-[#13294B] flex items-center gap-2">
                  <FileText className="w-3.5 h-3.5" />
                  <span>{draft.title}</span>
                  <span className="text-slate-500 font-normal">· {draft.status}</span>
                </div>
                <p className="text-slate-600 mt-1">{draft.notes}</p>
                {draft.brandFeedback && (
                  <p className="text-[#13294B] mt-1 font-medium">
                    Brand Feedback: {draft.brandFeedback}
                  </p>
                )}
              </div>
              {draft.draftUrl && (
                <a
                  href={draft.draftUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#13294B] hover:underline whitespace-nowrap shrink-0"
                >
                  <span>Open Draft Link</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Role-Specific Action Controls */}
      {role !== 'guest' && project.status !== 'Declined' && project.status !== 'Project Completed' && (
        <div className="mt-5 pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {role === 'creator' && (
            <div className="flex flex-wrap items-center gap-2">
              {project.status === 'Pending Request' && (
                <>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => onAction('accept')}
                    className="min-h-[38px] px-4 py-1.5 rounded bg-[#13294B] hover:bg-[#0D1E38] text-white text-xs font-medium cursor-pointer"
                  >
                    Accept Project
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => onAction('decline')}
                    className="min-h-[38px] px-4 py-1.5 rounded border border-slate-300 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    Decline
                  </button>
                </>
              )}
              {project.status === 'Creator Selected' && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => onAction('start')}
                  className="min-h-[38px] px-4 py-1.5 rounded bg-[#13294B] hover:bg-[#0D1E38] text-white text-xs font-medium cursor-pointer"
                >
                  Mark Project Started
                </button>
              )}
              {['Project Started', 'Revision Requested', 'Draft Submitted'].includes(project.status) && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={onOpenDraftForm}
                  className="min-h-[38px] px-4 py-1.5 rounded bg-[#13294B] hover:bg-[#0D1E38] text-white text-xs font-medium cursor-pointer"
                >
                  Submit Content Draft
                </button>
              )}
            </div>
          )}

          {role === 'brand' && (
            <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 w-full justify-between">
              {['Draft Submitted', 'Brand Reviews Content'].includes(project.status) ? (
                <>
                  <input
                    type="text"
                    placeholder="Optional review feedback for creator..."
                    value={feedbackValue}
                    onChange={(e) => onFeedbackChange(e.target.value)}
                    className="flex-1 min-h-[38px] px-3 py-1.5 rounded border border-slate-300 text-xs"
                  />
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {project.status === 'Draft Submitted' && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => onAction('review_draft')}
                        className="min-h-[38px] px-3.5 py-1.5 rounded border border-slate-300 text-xs font-medium text-[#13294B] hover:bg-slate-50 cursor-pointer"
                      >
                        Start Review
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => onAction('request_revision')}
                      className="min-h-[38px] px-3.5 py-1.5 rounded border border-amber-300 bg-amber-50 text-amber-800 text-xs font-medium inline-flex items-center gap-1 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Request Revision</span>
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => onAction('approve_draft')}
                      className="min-h-[38px] px-4 py-1.5 rounded bg-[#13294B] hover:bg-[#0D1E38] text-white text-xs font-medium inline-flex items-center gap-1 cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Approve Draft</span>
                    </button>
                  </div>
                </>
              ) : project.status === 'Approved' ? (
                <div className="flex flex-wrap items-center justify-between gap-3 w-full">
                  <span className="text-xs text-emerald-700 font-medium inline-flex items-center gap-1">
                    <ShieldCheck className="w-4 h-4" />
                    <span>Draft approved. Ready to complete project &amp; simulate planned escrow release.</span>
                  </span>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => onAction('complete_project')}
                    className="min-h-[38px] px-4 py-1.5 rounded bg-[#13294B] hover:bg-[#0D1E38] text-white text-xs font-medium cursor-pointer"
                  >
                    Complete Project (Planned Escrow Release)
                  </button>
                </div>
              ) : (
                <span className="text-xs text-slate-500">
                  Waiting for creator update ({project.status}).
                </span>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
