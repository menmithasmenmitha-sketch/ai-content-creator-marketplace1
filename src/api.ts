import type {
  Campaign,
  CaptionSuggestionResult,
  CreatorMatchResult,
  CreatorProfile,
  PricingSuggestionResult,
  ProjectRecord,
  ScriptSuggestionResult,
  UserAccount,
  UserRole,
} from './types';

let inMemoryAuthToken: string | null = null;

export function setAuthToken(token: string | null): void {
  inMemoryAuthToken = token;
}

export function getAuthToken(): string | null {
  return inMemoryAuthToken;
}

async function apiRequest<T>(url: string, options: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  };

  if (inMemoryAuthToken) {
    headers.Authorization = `Bearer ${inMemoryAuthToken}`;
  }

  const res = await fetch(url, {
    ...options,
    headers,
  });

  const data = (await res.json().catch(() => ({}))) as { error?: string } & T;
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export const api = {
  register: (payload: {
    name: string;
    email: string;
    password: string;
    role: UserRole;
    companyName?: string;
    creatorType?: string;
    niche?: string;
    basePrice?: number;
  }) =>
    apiRequest<{ token: string; user: UserAccount }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  login: (payload: { email: string; password: string }) =>
    apiRequest<{ token: string; user: UserAccount }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  demoLogin: (role: UserRole) =>
    apiRequest<{ token: string; user: UserAccount }>('/api/auth/demo', {
      method: 'POST',
      body: JSON.stringify({ role }),
    }),

  getCreators: () => apiRequest<{ creators: CreatorProfile[] }>('/api/creators'),

  getCreator: (id: string) => apiRequest<{ creator: CreatorProfile }>(`/api/creators/${id}`),

  updateCreator: (id: string, payload: Partial<CreatorProfile>) =>
    apiRequest<{ creator: CreatorProfile }>(`/api/creators/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  getCampaigns: () => apiRequest<{ campaigns: Campaign[] }>('/api/campaigns'),

  createCampaign: (payload: {
    title: string;
    contentType: string;
    budgetDisplay: string;
    deadline: string;
    niche: string;
    preferredCreatorType: string;
    brief: string;
  }) =>
    apiRequest<{ campaign: Campaign; matches: CreatorMatchResult[] }>('/api/campaigns', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getCampaignMatches: (campaignId: string) =>
    apiRequest<{ campaign: Campaign; matches: CreatorMatchResult[] }>(
      `/api/campaigns/${campaignId}/matches`
    ),

  getShortlists: () =>
    apiRequest<{
      shortlists: Array<{ id: string; campaignId: string; brandUserId: string; creatorId: string }>;
    }>('/api/shortlists'),

  toggleShortlist: (campaignId: string, creatorId: string) =>
    apiRequest<{
      shortlisted: boolean;
      shortlists: Array<{ id: string; campaignId: string; brandUserId: string; creatorId: string }>;
    }>('/api/shortlists/toggle', {
      method: 'POST',
      body: JSON.stringify({ campaignId, creatorId }),
    }),

  getProjects: () => apiRequest<{ projects: ProjectRecord[] }>('/api/projects'),

  createProject: (payload: {
    campaignId: string;
    creatorId: string;
    agreedPrice: number;
    milestoneTitle?: string;
    briefNote?: string;
  }) =>
    apiRequest<{ project: ProjectRecord }>('/api/projects', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  projectAction: (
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
  ) =>
    apiRequest<{ project: ProjectRecord }>(`/api/projects/${projectId}/action`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  generateScript: (payload: {
    brief: string;
    audience: string;
    contentType: string;
    tone: string;
    length: string;
  }) =>
    apiRequest<ScriptSuggestionResult>('/api/ai/script', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  generateCaptions: (payload: {
    description: string;
    platform: string;
    audience: string;
    tone: string;
  }) =>
    apiRequest<CaptionSuggestionResult>('/api/ai/captions', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  generatePricing: (payload: {
    contentType: string;
    scope: string;
    experience: string;
    ratings: string;
  }) =>
    apiRequest<PricingSuggestionResult>('/api/ai/pricing', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};
