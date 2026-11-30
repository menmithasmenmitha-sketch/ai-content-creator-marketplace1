import fs from 'node:fs';
import path from 'node:path';
import { hashPassword } from './auth.ts';
import type {
  Campaign,
  CreatorProfile,
  ProjectRecord,
  UserAccount,
} from '../src/types.ts';

export interface StoredUser extends UserAccount {
  passwordHash: string;
}

export interface ShortlistItem {
  id: string;
  campaignId: string;
  brandUserId: string;
  creatorId: string;
  createdAt: string;
}

export interface MarketplaceDatabase {
  users: StoredUser[];
  creators: CreatorProfile[];
  campaigns: Campaign[];
  shortlists: ShortlistItem[];
  projects: ProjectRecord[];
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DATA_FILE = path.join(DATA_DIR, 'marketplace.json');

function buildInitialSeed(): MarketplaceDatabase {
  const demoPasswordHash = hashPassword('Demo@1234');

  const users: StoredUser[] = [
    {
      id: 'user-brand-demo',
      name: 'Priya Menon',
      email: 'demo.brand@marketplace.in',
      passwordHash: demoPasswordHash,
      role: 'brand',
      companyName: 'Aurelia Summer Wear',
      verificationStatus: 'Verified',
      createdAt: '2026-10-12T09:00:00.000Z',
    },
    {
      id: 'user-creator-a',
      name: 'Ananya Rao',
      email: 'ananya.editor@marketplace.in',
      passwordHash: demoPasswordHash,
      role: 'creator',
      creatorId: 'creator-a',
      verificationStatus: 'Verified',
      createdAt: '2026-10-05T10:30:00.000Z',
    },
    {
      id: 'user-creator-b',
      name: 'Rohan Verma',
      email: 'rohan.lifestyle@marketplace.in',
      passwordHash: demoPasswordHash,
      role: 'creator',
      creatorId: 'creator-b',
      verificationStatus: 'Verified',
      createdAt: '2026-10-06T11:15:00.000Z',
    },
  ];

  const creators: CreatorProfile[] = [
    {
      id: 'creator-a',
      userId: 'user-creator-a',
      codeLabel: 'Creator A',
      name: 'Ananya Rao',
      avatarUrl: '/src/assets/images/creator_avatar_ananya_1796048332611.jpg',
      creatorType: 'Video Editor',
      niche: 'Fashion & Apparel',
      bio: 'Short-form video editor specializing in summer fashion launches, fast-paced product reels, color grading, and rhythmic storytelling for D2C apparel brands.',
      skills: ['Reels Editing', 'Color Grading', 'Motion Titles', 'Sound Design', 'Product Storytelling'],
      contentTypes: ['Short video (Reel)', 'YouTube Shorts', 'Product Launch Video'],
      followers: 68500,
      avgLikes: 4200,
      avgComments: 310,
      avgViews: 54000,
      engagementRate: 6.58,
      rating: 4.9,
      completedProjects: 34,
      basePrice: 18000,
      availabilityStatus: 'Available',
      language: 'English, Hindi',
      engagementCheckStatus: 'Passed',
      engagementNote: 'Consistent organic reach and authentic audience comments across recent 15 posts.',
      suspiciousIndicators: [],
      portfolio: [
        {
          id: 'port-a-1',
          title: 'Linen Breeze Summer Collection Reel',
          contentType: 'Short video (Reel)',
          description: '30-second high-tempo product showcase reel edited with beat-synced transitions and typography callouts.',
          link: 'https://portfolio.example.com/ananya/summer-linen-reel',
        },
        {
          id: 'port-a-2',
          title: 'Festive Lookbook Launch Teaser',
          contentType: 'Product Launch Video',
          description: '45-second studio editorial cut for an emerging ethnic wear brand.',
          link: 'https://portfolio.example.com/ananya/festive-lookbook',
        },
      ],
    },
    {
      id: 'creator-b',
      userId: 'user-creator-b',
      codeLabel: 'Creator B',
      name: 'Rohan Verma',
      avatarUrl: '/src/assets/images/creator_avatar_rohan_1796048333966.jpg',
      creatorType: 'Social Media Influencer',
      niche: 'Lifestyle & Everyday Style',
      bio: 'Lifestyle creator and storyteller crafting relatable, energetic product reels and creator-led reviews tailored to 18-30 urban audiences.',
      skills: ['On-Camera Hosting', 'Lifestyle Reels', 'Script Writing', 'Brand Storytelling'],
      contentTypes: ['Short video (Reel)', 'Influencer Collaboration', 'Instagram Story Series'],
      followers: 94000,
      avgLikes: 5100,
      avgComments: 380,
      avgViews: 68000,
      engagementRate: 5.83,
      rating: 4.7,
      completedProjects: 27,
      basePrice: 22000,
      availabilityStatus: 'Available',
      language: 'English, Hindi',
      engagementCheckStatus: 'Passed',
      engagementNote: 'Healthy engagement-to-follower ratio with verified audience demographics (ages 18-30).',
      suspiciousIndicators: [],
      portfolio: [
        {
          id: 'port-b-1',
          title: 'Weekend Wardrobe Capsule Series',
          contentType: 'Short video (Reel)',
          description: '3-part lifestyle reel series highlighting summer casual outfits in outdoor settings.',
          link: 'https://portfolio.example.com/rohan/wardrobe-capsule',
        },
        {
          id: 'port-b-2',
          title: 'Morning Routine & Grooming Integration',
          contentType: 'Influencer Collaboration',
          description: 'Friendly, energetic 30s product integration with 7.1% save rate.',
          link: 'https://portfolio.example.com/rohan/morning-routine',
        },
      ],
    },
    {
      id: 'creator-c',
      codeLabel: 'Creator C',
      name: 'Karthik Nair',
      avatarUrl: '/src/assets/images/creator_avatar_karthik_1796048333349.jpg',
      creatorType: 'Video Editor',
      niche: 'Fashion & Streetwear',
      bio: 'Dynamic video editor and motion designer creating snappy promotional reels, streetwear lookbooks, and kinetic poster animations.',
      skills: ['Reel Cuts', 'Kinetic Typography', 'Poster Design', 'After Effects'],
      contentTypes: ['Short video (Reel)', 'Social Media Poster', 'Motion Graphics'],
      followers: 125000,
      avgLikes: 1120,
      avgComments: 38,
      avgViews: 19500,
      engagementRate: 0.93,
      rating: 4.4,
      completedProjects: 19,
      basePrice: 14000,
      availabilityStatus: 'Available',
      language: 'English, Tamil',
      engagementCheckStatus: 'Review Required',
      engagementNote: 'Review: unusual follower growth detected with low comment-to-follower ratio.',
      suspiciousIndicators: [
        'Low engagement rate (0.93%) relative to 125k follower count',
        'Sudden follower spike (+42% in 14 days) flagged for brand review',
      ],
      portfolio: [
        {
          id: 'port-c-1',
          title: 'Urban Drop 30s Promo Cut',
          contentType: 'Short video (Reel)',
          description: 'High-contrast streetwear product launch edit with bold kinetic titles.',
          link: 'https://portfolio.example.com/karthik/urban-drop',
        },
      ],
    },
    {
      id: 'creator-d',
      codeLabel: 'Creator D',
      name: 'Meera Iyer',
      avatarUrl: '/src/assets/images/creator_avatar_meera_1796048334092.jpg',
      creatorType: 'Content Writer',
      niche: 'Beauty, Skincare & Lifestyle',
      bio: 'Editorial content writer and campaign scriptwriter producing SEO blogs, brand landing copy, and structured video scripts for consumer brands.',
      skills: ['Scriptwriting', 'SEO Blogs', 'Caption Strategy', 'Brand Voice'],
      contentTypes: ['Blog Article', 'Video Script', 'Social Captions'],
      followers: 18500,
      avgLikes: 980,
      avgComments: 115,
      avgViews: 14200,
      engagementRate: 5.92,
      rating: 4.8,
      completedProjects: 41,
      basePrice: 12000,
      availabilityStatus: 'Available',
      language: 'English',
      engagementCheckStatus: 'Passed',
      engagementNote: 'High reader retention and genuine discussion threads across published articles.',
      suspiciousIndicators: [],
      portfolio: [
        {
          id: 'port-d-1',
          title: 'Summer Skincare Routine Guide',
          contentType: 'Blog Article',
          description: '1,400-word research-backed editorial article with conversion CTAs.',
          link: 'https://portfolio.example.com/meera/skincare-guide',
        },
        {
          id: 'port-d-2',
          title: 'Botanical Serum Launch Script Pack',
          contentType: 'Video Script',
          description: 'Five 30-second friendly product reel scripts for D2C skincare launch.',
          link: 'https://portfolio.example.com/meera/serum-scripts',
        },
      ],
    },
    {
      id: 'creator-e',
      codeLabel: 'Creator E',
      name: 'Siddharth Kulkarni',
      creatorType: 'Digital Content Creator',
      niche: 'Tech, Gadgets & Consumer Electronics',
      bio: 'Tech reviewer and YouTube producer creating crisp, trustworthy hands-on reviews, unboxings, and product explainer videos.',
      skills: ['YouTube Production', 'Product Demos', 'B-Roll Cinematography', 'Tech Scriptwriting'],
      contentTypes: ['YouTube Video', 'Short video (Reel)', 'Product Review'],
      followers: 82000,
      avgLikes: 4600,
      avgComments: 420,
      avgViews: 76000,
      engagementRate: 6.12,
      rating: 4.9,
      completedProjects: 31,
      basePrice: 28000,
      availabilityStatus: 'Limited',
      language: 'English, Hindi, Marathi',
      engagementCheckStatus: 'Passed',
      engagementNote: 'Strong watch-time consistency and high organic Q&A comment quality.',
      suspiciousIndicators: [],
      portfolio: [
        {
          id: 'port-e-1',
          title: 'Wireless ANC Earbuds In-Depth Review',
          contentType: 'YouTube Video',
          description: '8-minute structured review with audio mic tests and clean studio B-roll.',
          link: 'https://portfolio.example.com/siddharth/anc-earbuds',
        },
      ],
    },
    {
      id: 'creator-f',
      codeLabel: 'Creator F',
      name: 'Divya Krishnan',
      creatorType: 'Graphic Designer',
      niche: 'Branding, Food & D2C Packaging',
      bio: 'Visual designer crafting high-converting campaign posters, Instagram carousels, and clean brand launch kits for modern consumer startups.',
      skills: ['Campaign Posters', 'Carousel Design', 'Brand Identity', 'Figma & Illustrator'],
      contentTypes: ['Social Media Poster', 'Carousel Deck', 'Brand Kit'],
      followers: 24000,
      avgLikes: 1380,
      avgComments: 92,
      avgViews: 18400,
      engagementRate: 6.13,
      rating: 4.8,
      completedProjects: 29,
      basePrice: 15000,
      availabilityStatus: 'Available',
      language: 'English, Malayalam',
      engagementCheckStatus: 'Passed',
      engagementNote: 'Verified organic portfolio shares and high save-to-impression ratio.',
      suspiciousIndicators: [],
      portfolio: [
        {
          id: 'port-f-1',
          title: 'Artisan Cold Brew Summer Poster Series',
          contentType: 'Social Media Poster',
          description: 'Set of 6 print and social campaign posters with consistent editorial grid.',
          link: 'https://portfolio.example.com/divya/cold-brew-posters',
        },
      ],
    },
    {
      id: 'creator-g',
      codeLabel: 'Creator G',
      name: 'Arjun Malhotra',
      creatorType: 'Social Media Influencer',
      niche: 'Fitness, Wellness & Nutrition',
      bio: 'Certified fitness coach and creator producing energetic workout reels, supplement explainers, and activewear launch campaigns.',
      skills: ['Fitness Reels', 'Activewear Shoots', 'Community Challenges', 'Voiceover'],
      contentTypes: ['Short video (Reel)', 'YouTube Video', 'Influencer Collaboration'],
      followers: 110000,
      avgLikes: 5900,
      avgComments: 410,
      avgViews: 89000,
      engagementRate: 5.74,
      rating: 4.6,
      completedProjects: 22,
      basePrice: 24000,
      availabilityStatus: 'Available',
      language: 'English, Hindi',
      engagementCheckStatus: 'Passed',
      engagementNote: 'Steady follower growth and active fitness community comments.',
      suspiciousIndicators: [],
      portfolio: [
        {
          id: 'port-g-1',
          title: 'Summer Activewear Mobility Challenge',
          contentType: 'Short video (Reel)',
          description: 'Energetic 30s outdoor workout reel featuring breathable summer apparel.',
          link: 'https://portfolio.example.com/arjun/activewear-challenge',
        },
      ],
    },
    {
      id: 'creator-h',
      codeLabel: 'Creator H',
      name: 'Neha Deshmukh',
      creatorType: 'Content Writer',
      niche: 'B2B SaaS, FinTech & EdTech',
      bio: 'Technical and business writer crafting whitepapers, product launch blogs, LinkedIn thought-leadership posts, and explainer scripts.',
      skills: ['Technical Blogs', 'LinkedIn Campaigns', 'Explainer Scripts', 'Case Studies'],
      contentTypes: ['Blog Article', 'LinkedIn Post Series', 'Video Script'],
      followers: 14200,
      avgLikes: 610,
      avgComments: 74,
      avgViews: 11200,
      engagementRate: 4.82,
      rating: 4.9,
      completedProjects: 38,
      basePrice: 16000,
      availabilityStatus: 'Booked',
      language: 'English',
      engagementCheckStatus: 'Passed',
      engagementNote: 'Verified B2B engagement across LinkedIn and long-form articles.',
      suspiciousIndicators: [],
      portfolio: [
        {
          id: 'port-h-1',
          title: 'UPI Merchant Analytics Launch Post Series',
          contentType: 'Blog Article',
          description: 'Product launch blog and 5 LinkedIn posts for a FinTech SaaS startup.',
          link: 'https://portfolio.example.com/neha/fintech-launch',
        },
      ],
    },
  ];

  const campaigns: Campaign[] = [
    {
      id: 'camp-summer-launch',
      brandUserId: 'user-brand-demo',
      brandName: 'Aurelia Summer Wear',
      title: 'Summer product launch video',
      contentType: 'Short video (Reel)',
      budgetDisplay: 'Rs. 15,000 - Rs. 25,000',
      budgetMin: 15000,
      budgetMax: 25000,
      deadline: '2026-11-30',
      niche: 'Fashion and lifestyle, ages 18-30',
      preferredCreatorType: 'Video editor / influencer',
      brief: 'Short product video showing the new summer collection with a friendly, energetic tone.',
      status: 'Matched',
      createdAt: '2026-11-20T10:00:00.000Z',
    },
  ];

  const shortlists: ShortlistItem[] = [
    {
      id: 'sl-1',
      campaignId: 'camp-summer-launch',
      brandUserId: 'user-brand-demo',
      creatorId: 'creator-a',
      createdAt: '2026-11-20T10:15:00.000Z',
    },
  ];

  const projects: ProjectRecord[] = [
    {
      id: 'proj-101',
      campaignId: 'camp-summer-launch',
      campaignTitle: 'Summer product launch video',
      brandUserId: 'user-brand-demo',
      brandName: 'Aurelia Summer Wear',
      creatorId: 'creator-a',
      creatorName: 'Ananya Rao',
      creatorType: 'Video Editor',
      agreedPrice: 18000,
      platformFee: 1440,
      totalAmount: 19440,
      status: 'Draft Submitted',
      currentStep: 4,
      milestoneTitle: '30s Summer Collection Launch Reel (Cut 1)',
      dueDate: '2026-11-30',
      briefNote: 'Focus on natural sunlight shots, crisp summer fabric close-ups, and upbeat pacing.',
      drafts: [
        {
          id: 'draft-1',
          title: 'Summer Launch Reel - Rough Cut v1',
          draftUrl: 'https://review.example.com/aurelia/summer-reel-v1',
          notes: '30-second vertical edit with hook in first 3 seconds, upbeat audio track, and summer CTA overlay.',
          submittedAt: '2026-11-27T14:20:00.000Z',
          status: 'Submitted',
        },
      ],
      escrowStatus: 'Planned - Held in Escrow',
      createdAt: '2026-11-21T09:30:00.000Z',
      updatedAt: '2026-11-27T14:20:00.000Z',
    },
  ];

  return {
    users,
    creators,
    campaigns,
    shortlists,
    projects,
  };
}

let cachedDb: MarketplaceDatabase | null = null;

export function loadDb(): MarketplaceDatabase {
  if (cachedDb) return cachedDb;
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (fs.existsSync(DATA_FILE)) {
      const raw = fs.readFileSync(DATA_FILE, 'utf8');
      cachedDb = JSON.parse(raw) as MarketplaceDatabase;
      return cachedDb;
    }
  } catch (err) {
    console.warn('Could not read existing data/marketplace.json, seeding fresh database:', err);
  }
  cachedDb = buildInitialSeed();
  saveDb(cachedDb);
  return cachedDb;
}

export function saveDb(db: MarketplaceDatabase): void {
  cachedDb = db;
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    const tmpFile = `${DATA_FILE}.tmp`;
    fs.writeFileSync(tmpFile, JSON.stringify(db, null, 2), 'utf8');
    fs.renameSync(tmpFile, DATA_FILE);
  } catch (err) {
    console.error('Failed to persist marketplace.json:', err);
  }
}
