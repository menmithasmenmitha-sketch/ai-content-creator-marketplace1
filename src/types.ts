export type UserRole = 'brand' | 'creator';

export type CreatorType =
  | 'Video Editor'
  | 'Content Writer'
  | 'Graphic Designer'
  | 'Social Media Influencer'
  | 'Digital Content Creator';

export type AvailabilityStatus = 'Available' | 'Limited' | 'Booked';

export type EngagementCheckStatus = 'Passed' | 'Review Required';

export interface PortfolioItem {
  id: string;
  title: string;
  contentType: string;
  description: string;
  link: string;
}

export interface CreatorProfile {
  id: string;
  userId?: string;
  codeLabel: string;
  name: string;
  avatarUrl?: string;
  creatorType: CreatorType;
  niche: string;
  bio: string;
  skills: string[];
  contentTypes: string[];
  followers: number;
  avgLikes: number;
  avgComments: number;
  avgViews: number;
  engagementRate: number;
  rating: number;
  completedProjects: number;
  basePrice: number;
  availabilityStatus: AvailabilityStatus;
  language: string;
  engagementCheckStatus: EngagementCheckStatus;
  engagementNote: string;
  suspiciousIndicators: string[];
  portfolio: PortfolioItem[];
}

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  companyName?: string;
  creatorId?: string;
  verificationStatus: 'Verified' | 'Pending Review';
  createdAt: string;
}

export interface Campaign {
  id: string;
  brandUserId: string;
  brandName: string;
  title: string;
  contentType: string;
  budgetDisplay: string;
  budgetMin: number;
  budgetMax: number;
  deadline: string;
  niche: string;
  preferredCreatorType: string;
  brief: string;
  status: 'Open' | 'Matched' | 'In Progress' | 'Completed';
  createdAt: string;
}

export interface MatchBreakdown {
  nicheScore: number;       // 0 - 100
  engagementScore: number;  // 0 - 100
  ratingScore: number;      // 0 - 100
  budgetScore: number;      // 0 - 100
  deadlineScore: number;    // 0 - 100
  authenticityFactor: number; // 0.0 - 1.0
}

export interface CreatorMatchResult {
  creator: CreatorProfile;
  matchScore: number;
  rank: number;
  breakdown: MatchBreakdown;
  reasons: string[];
}

export type ProjectWorkflowStatus =
  | 'Pending Request'
  | 'Campaign Created'
  | 'Creator Selected'
  | 'Project Started'
  | 'Draft Submitted'
  | 'Brand Reviews Content'
  | 'Revision Requested'
  | 'Approved'
  | 'Project Completed'
  | 'Declined';

export interface ProjectDraft {
  id: string;
  title: string;
  draftUrl: string;
  notes: string;
  submittedAt: string;
  status: 'Submitted' | 'Revision Requested' | 'Approved';
  brandFeedback?: string;
}

export interface ProjectRecord {
  id: string;
  campaignId: string;
  campaignTitle: string;
  brandUserId: string;
  brandName: string;
  creatorId: string;
  creatorName: string;
  creatorType: string;
  agreedPrice: number;
  platformFee: number;
  totalAmount: number;
  status: ProjectWorkflowStatus;
  currentStep: number; // 1 to 7
  milestoneTitle: string;
  dueDate: string;
  briefNote: string;
  drafts: ProjectDraft[];
  escrowStatus: 'Planned - Pending Deposit' | 'Planned - Held in Escrow' | 'Planned - Released (Simulated)';
  createdAt: string;
  updatedAt: string;
}

export interface ScriptSuggestionResult {
  mode: 'gemini' | 'demo';
  notice?: string;
  hook: string;
  middle: string;
  close: string;
  visualCues: string;
  estimatedDuration: string;
  suggestedPriceRange: string;
}

export interface CaptionOption {
  style: string;
  caption: string;
  hashtags: string[];
}

export interface CaptionSuggestionResult {
  mode: 'gemini' | 'demo';
  notice?: string;
  captions: CaptionOption[];
}

export interface PricingSuggestionResult {
  mode: 'gemini' | 'demo';
  notice?: string;
  minPrice: number;
  maxPrice: number;
  recommendedRate: number;
  platformFeeEstimate: number;
  totalBrandBudgetEstimate: number;
  explanation: string;
  factors: string[];
}
