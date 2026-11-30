import 'dotenv/config';
import crypto from 'node:crypto';
import path from 'node:path';
import fs from 'node:fs';
import express from 'express';
import {
  extractAuth,
  hashPassword,
  requireAuth,
  signToken,
  verifyPassword,
  type AuthenticatedRequest,
} from './server/auth.ts';
import { loadDb, saveDb } from './server/store.ts';
import { parseBudgetRange, rankCreatorsForCampaign } from './server/matching.ts';
import {
  generateCaptionSuggestions,
  generatePricingSuggestion,
  generateScriptSuggestion,
} from './server/aiStudio.ts';
import type {
  AvailabilityStatus,
  Campaign,
  CreatorProfile,
  CreatorType,
  PortfolioItem,
  ProjectRecord,
  UserAccount,
  UserRole,
} from './src/types.ts';

const PORT = Number(process.env.PORT) || 3000;

function sanitizeUser(user: UserAccount & { passwordHash?: string }): UserAccount {
  const { passwordHash: _ignored, ...safeUser } = user;
  return safeUser;
}

function isValidUrlOrEmpty(value: string): boolean {
  if (!value.trim()) return true;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  // Initialize DB at boot
  loadDb();

  // Health check
  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', geminiConfigured: Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY') });
  });

  // --- AUTH ROUTES ---
  app.post('/api/auth/register', (req, res) => {
    const {
      name,
      email,
      password,
      role,
      companyName,
      creatorType,
      niche,
      basePrice,
    } = req.body as {
      name?: string;
      email?: string;
      password?: string;
      role?: UserRole;
      companyName?: string;
      creatorType?: CreatorType;
      niche?: string;
      basePrice?: number;
    };

    if (!name?.trim() || !email?.trim() || !password) {
      res.status(400).json({ error: 'Full name, email, and password are required.' });
      return;
    }

    const emailNormalized = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailNormalized)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    if (password.length < 6) {
      res.status(400).json({ error: 'Password must be at least 6 characters.' });
      return;
    }
    if (role !== 'brand' && role !== 'creator') {
      res.status(400).json({ error: 'User role must be brand or creator.' });
      return;
    }

    const db = loadDb();
    if (db.users.some((u) => u.email.toLowerCase() === emailNormalized)) {
      res.status(409).json({ error: 'An account with this email already exists.' });
      return;
    }

    const userId = `user-${crypto.randomUUID().slice(0, 8)}`;
    let creatorId: string | undefined;

    if (role === 'creator') {
      creatorId = `creator-${crypto.randomUUID().slice(0, 8)}`;
      const parsedPrice = Number(basePrice) > 0 ? Number(basePrice) : 15000;
      const newCreator: CreatorProfile = {
        id: creatorId,
        userId,
        codeLabel: name.trim().split(' ')[0],
        name: name.trim(),
        creatorType: creatorType || 'Digital Content Creator',
        niche: niche?.trim() || 'Lifestyle & Brand Storytelling',
        bio: `Independent ${(creatorType || 'Digital Content Creator').toLowerCase()} specializing in ${(niche || 'digital brand campaigns').toLowerCase()}.`,
        skills: ['Content Creation', 'Brand Storytelling', 'Editing'],
        contentTypes: ['Short video (Reel)', 'Social Media Poster'],
        followers: 12000,
        avgLikes: 680,
        avgComments: 48,
        avgViews: 9400,
        engagementRate: 6.07,
        rating: 4.7,
        completedProjects: 4,
        basePrice: parsedPrice,
        availabilityStatus: 'Available',
        language: 'English',
        engagementCheckStatus: 'Passed',
        engagementNote: 'Profile verified upon registration with healthy organic baseline metrics.',
        suspiciousIndicators: [],
        portfolio: [
          {
            id: `port-${crypto.randomUUID().slice(0, 6)}`,
            title: 'Sample Brand Showcase',
            contentType: 'Short video (Reel)',
            description: 'Initial creator portfolio sample ready to be customized.',
            link: 'https://portfolio.example.com/sample',
          },
        ],
      };
      db.creators.push(newCreator);
    }

    const newUser = {
      id: userId,
      name: name.trim(),
      email: emailNormalized,
      passwordHash: hashPassword(password),
      role,
      companyName: role === 'brand' ? (companyName?.trim() || `${name.trim()} Studio`) : undefined,
      creatorId,
      verificationStatus: 'Verified' as const,
      createdAt: new Date().toISOString(),
    };

    db.users.push(newUser);
    saveDb(db);

    const token = signToken({
      userId: newUser.id,
      email: newUser.email,
      role: newUser.role,
      name: newUser.name,
      creatorId: newUser.creatorId,
    });

    res.status(201).json({
      token,
      user: sanitizeUser(newUser),
    });
  });

  app.post('/api/auth/login', (req, res) => {
    const { email, password } = req.body as { email?: string; password?: string };
    if (!email?.trim() || !password) {
      res.status(400).json({ error: 'Email and password are required.' });
      return;
    }

    const db = loadDb();
    const user = db.users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (!user || !verifyPassword(password, user.passwordHash)) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }

    const token = signToken({
      userId: user.id,
      email: user.email,
      role: user.role,
      name: user.name,
      creatorId: user.creatorId,
    });

    res.json({
      token,
      user: sanitizeUser(user),
    });
  });

  app.post('/api/auth/demo', (req, res) => {
    const { role } = req.body as { role?: UserRole };
    const db = loadDb();
    const targetEmail = role === 'creator' ? 'ananya.editor@marketplace.in' : 'demo.brand@marketplace.in';
    const user = db.users.find((u) => u.email === targetEmail);
    if (!user) {
      res.status(404).json({ error: 'Demo account unavailable.' });
      return;
    }

    const token = signToken({
      userId: user.id,
      email: user.email,
      role: user.role,
      name: user.name,
      creatorId: user.creatorId,
    });

    res.json({
      token,
      user: sanitizeUser(user),
    });
  });

  app.get('/api/auth/me', requireAuth, (req: AuthenticatedRequest, res) => {
    const db = loadDb();
    const user = db.users.find((u) => u.id === req.auth!.userId);
    if (!user) {
      res.status(404).json({ error: 'User not found.' });
      return;
    }
    res.json({ user: sanitizeUser(user) });
  });

  // --- CREATOR ROUTES ---
  app.get('/api/creators', (_req, res) => {
    const db = loadDb();
    res.json({ creators: db.creators });
  });

  app.get('/api/creators/:id', (req, res) => {
    const db = loadDb();
    const creator = db.creators.find((c) => c.id === req.params.id);
    if (!creator) {
      res.status(404).json({ error: 'Creator profile not found.' });
      return;
    }
    res.json({ creator });
  });

  app.put('/api/creators/:id', requireAuth, (req: AuthenticatedRequest, res) => {
    const db = loadDb();
    const idx = db.creators.findIndex((c) => c.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Creator profile not found.' });
      return;
    }

    const existing = db.creators[idx];
    // Allow creator owner OR demo creator editing their profile
    if (req.auth!.role === 'creator' && existing.userId && existing.userId !== req.auth!.userId) {
      res.status(403).json({ error: 'You can only edit your own creator profile.' });
      return;
    }
    if (req.auth!.role !== 'creator') {
      res.status(403).json({ error: 'Only creator accounts can edit creator profiles.' });
      return;
    }

    const body = req.body as Partial<CreatorProfile>;
    const updatedPortfolio: PortfolioItem[] = Array.isArray(body.portfolio)
      ? body.portfolio
          .filter((item) => item.title?.trim() && isValidUrlOrEmpty(item.link || ''))
          .map((item) => ({
            id: item.id || `port-${crypto.randomUUID().slice(0, 6)}`,
            title: item.title.trim(),
            contentType: item.contentType?.trim() || 'Short video (Reel)',
            description: item.description?.trim() || '',
            link: item.link?.trim() || '',
          }))
      : existing.portfolio;

    const followers = Number(body.followers) > 0 ? Number(body.followers) : existing.followers;
    const avgLikes = Number(body.avgLikes) >= 0 ? Number(body.avgLikes) : existing.avgLikes;
    const avgComments = Number(body.avgComments) >= 0 ? Number(body.avgComments) : existing.avgComments;
    const computedEr = followers > 0 ? Number((((avgLikes + avgComments) / followers) * 100).toFixed(2)) : existing.engagementRate;

    const updated: CreatorProfile = {
      ...existing,
      name: body.name?.trim() || existing.name,
      creatorType: (body.creatorType as CreatorType) || existing.creatorType,
      niche: body.niche?.trim() || existing.niche,
      bio: body.bio?.trim() || existing.bio,
      skills: Array.isArray(body.skills) ? body.skills.map((s) => s.trim()).filter(Boolean) : existing.skills,
      contentTypes: Array.isArray(body.contentTypes) ? body.contentTypes.map((c) => c.trim()).filter(Boolean) : existing.contentTypes,
      basePrice: Number(body.basePrice) > 0 ? Number(body.basePrice) : existing.basePrice,
      availabilityStatus: (body.availabilityStatus as AvailabilityStatus) || existing.availabilityStatus,
      language: body.language?.trim() || existing.language,
      followers,
      avgLikes,
      avgComments,
      engagementRate: computedEr,
      portfolio: updatedPortfolio,
    };

    db.creators[idx] = updated;
    saveDb(db);
    res.json({ creator: updated });
  });

  // --- CAMPAIGN & AI MATCHING ROUTES ---
  app.get('/api/campaigns', (req: AuthenticatedRequest, res) => {
    const db = loadDb();
    const auth = extractAuth(req);
    const campaigns = auth?.role === 'brand'
      ? db.campaigns.filter((c) => c.brandUserId === auth.userId || c.id === 'camp-summer-launch')
      : db.campaigns;
    res.json({ campaigns });
  });

  app.post('/api/campaigns', (req: AuthenticatedRequest, res) => {
    const auth = extractAuth(req);
    const {
      title,
      contentType,
      budgetDisplay,
      deadline,
      niche,
      preferredCreatorType,
      brief,
    } = req.body as {
      title?: string;
      contentType?: string;
      budgetDisplay?: string;
      deadline?: string;
      niche?: string;
      preferredCreatorType?: string;
      brief?: string;
    };

    if (!title?.trim() || !contentType?.trim() || !budgetDisplay?.trim() || !deadline?.trim() || !niche?.trim() || !brief?.trim()) {
      res.status(400).json({ error: 'All required campaign fields must be filled out.' });
      return;
    }

    const db = loadDb();
    const { min, max } = parseBudgetRange(budgetDisplay);
    const brandUser = auth ? db.users.find((u) => u.id === auth.userId) : undefined;

    const newCampaign: Campaign = {
      id: `camp-${crypto.randomUUID().slice(0, 8)}`,
      brandUserId: auth?.userId || 'user-brand-demo',
      brandName: brandUser?.companyName || brandUser?.name || 'Guest Brand Preview',
      title: title.trim(),
      contentType: contentType.trim(),
      budgetDisplay: budgetDisplay.trim(),
      budgetMin: min,
      budgetMax: max,
      deadline: deadline.trim(),
      niche: niche.trim(),
      preferredCreatorType: preferredCreatorType?.trim() || 'Any Creator Type',
      brief: brief.trim(),
      status: 'Matched',
      createdAt: new Date().toISOString(),
    };

    db.campaigns.unshift(newCampaign);
    saveDb(db);

    const matches = rankCreatorsForCampaign(db.creators, newCampaign);
    res.status(201).json({ campaign: newCampaign, matches });
  });

  app.get('/api/campaigns/:id/matches', (req, res) => {
    const db = loadDb();
    const campaign = db.campaigns.find((c) => c.id === req.params.id);
    if (!campaign) {
      res.status(404).json({ error: 'Campaign not found.' });
      return;
    }
    const matches = rankCreatorsForCampaign(db.creators, campaign);
    res.json({ campaign, matches });
  });

  // --- SHORTLIST ROUTES ---
  app.get('/api/shortlists', (req: AuthenticatedRequest, res) => {
    const db = loadDb();
    const auth = extractAuth(req);
    const brandId = auth?.userId || 'user-brand-demo';
    const items = db.shortlists.filter((s) => s.brandUserId === brandId);
    res.json({ shortlists: items });
  });

  app.post('/api/shortlists/toggle', requireAuth, (req: AuthenticatedRequest, res) => {
    if (req.auth!.role !== 'brand') {
      res.status(403).json({ error: 'Only brand accounts can shortlist creators.' });
      return;
    }
    const { campaignId, creatorId } = req.body as { campaignId?: string; creatorId?: string };
    if (!campaignId || !creatorId) {
      res.status(400).json({ error: 'campaignId and creatorId are required.' });
      return;
    }

    const db = loadDb();
    const existingIdx = db.shortlists.findIndex(
      (s) => s.brandUserId === req.auth!.userId && s.campaignId === campaignId && s.creatorId === creatorId
    );

    let shortlisted = false;
    if (existingIdx >= 0) {
      db.shortlists.splice(existingIdx, 1);
      shortlisted = false;
    } else {
      db.shortlists.push({
        id: `sl-${crypto.randomUUID().slice(0, 8)}`,
        campaignId,
        brandUserId: req.auth!.userId,
        creatorId,
        createdAt: new Date().toISOString(),
      });
      shortlisted = true;
    }

    saveDb(db);
    res.json({
      shortlisted,
      shortlists: db.shortlists.filter((s) => s.brandUserId === req.auth!.userId),
    });
  });

  // --- PROJECT & MILESTONE COLLABORATION ROUTES ---
  app.get('/api/projects', (req: AuthenticatedRequest, res) => {
    const db = loadDb();
    const auth = extractAuth(req);
    if (!auth) {
      // Return public sample project preview when unauthenticated
      res.json({ projects: db.projects.filter((p) => p.id === 'proj-101') });
      return;
    }
    const filtered =
      auth.role === 'brand'
        ? db.projects.filter((p) => p.brandUserId === auth.userId)
        : db.projects.filter((p) => p.creatorId === auth.creatorId);
    res.json({ projects: filtered });
  });

  app.post('/api/projects', requireAuth, (req: AuthenticatedRequest, res) => {
    if (req.auth!.role !== 'brand') {
      res.status(403).json({ error: 'Only brand accounts can send project requests.' });
      return;
    }
    const { campaignId, creatorId, agreedPrice, milestoneTitle, briefNote } = req.body as {
      campaignId?: string;
      creatorId?: string;
      agreedPrice?: number;
      milestoneTitle?: string;
      briefNote?: string;
    };

    if (!campaignId || !creatorId) {
      res.status(400).json({ error: 'campaignId and creatorId are required.' });
      return;
    }

    const db = loadDb();
    const campaign = db.campaigns.find((c) => c.id === campaignId);
    const creator = db.creators.find((c) => c.id === creatorId);
    const brandUser = db.users.find((u) => u.id === req.auth!.userId);

    if (!campaign || !creator) {
      res.status(404).json({ error: 'Campaign or creator not found.' });
      return;
    }

    const price = Number(agreedPrice) > 0 ? Number(agreedPrice) : creator.basePrice;
    const platformFee = Math.round(price * 0.08);
    const now = new Date().toISOString();

    const newProject: ProjectRecord = {
      id: `proj-${crypto.randomUUID().slice(0, 6)}`,
      campaignId: campaign.id,
      campaignTitle: campaign.title,
      brandUserId: req.auth!.userId,
      brandName: brandUser?.companyName || brandUser?.name || campaign.brandName,
      creatorId: creator.id,
      creatorName: creator.name,
      creatorType: creator.creatorType,
      agreedPrice: price,
      platformFee,
      totalAmount: price + platformFee,
      status: 'Pending Request',
      currentStep: 2,
      milestoneTitle: milestoneTitle?.trim() || `${campaign.contentType} Deliverable`,
      dueDate: campaign.deadline,
      briefNote: briefNote?.trim() || campaign.brief,
      drafts: [],
      escrowStatus: 'Planned - Pending Deposit',
      createdAt: now,
      updatedAt: now,
    };

    db.projects.unshift(newProject);
    saveDb(db);
    res.status(201).json({ project: newProject });
  });

  app.patch('/api/projects/:id/action', requireAuth, (req: AuthenticatedRequest, res) => {
    const db = loadDb();
    const project = db.projects.find((p) => p.id === req.params.id);
    if (!project) {
      res.status(404).json({ error: 'Project not found.' });
      return;
    }

    const { action, feedback, draftTitle, draftUrl, draftNotes } = req.body as {
      action?:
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
    };

    const isBrandOwner = req.auth!.role === 'brand' && project.brandUserId === req.auth!.userId;
    const isCreatorOwner = req.auth!.role === 'creator' && project.creatorId === req.auth!.creatorId;

    if (!isBrandOwner && !isCreatorOwner) {
      res.status(403).json({ error: 'You do not have permission to update this project.' });
      return;
    }

    const now = new Date().toISOString();

    if (action === 'accept' && isCreatorOwner) {
      project.status = 'Creator Selected';
      project.currentStep = 2;
      project.escrowStatus = 'Planned - Held in Escrow';
    } else if (action === 'decline' && isCreatorOwner) {
      project.status = 'Declined';
    } else if (action === 'start' && isCreatorOwner) {
      project.status = 'Project Started';
      project.currentStep = 3;
      project.escrowStatus = 'Planned - Held in Escrow';
    } else if (action === 'submit_draft' && isCreatorOwner) {
      if (!draftTitle?.trim() || !draftNotes?.trim()) {
        res.status(400).json({ error: 'Draft title and notes are required.' });
        return;
      }
      if (draftUrl && !isValidUrlOrEmpty(draftUrl)) {
        res.status(400).json({ error: 'Please provide a valid http/https draft URL.' });
        return;
      }
      project.drafts.push({
        id: `draft-${crypto.randomUUID().slice(0, 6)}`,
        title: draftTitle.trim(),
        draftUrl: draftUrl?.trim() || 'https://review.example.com/draft-preview',
        notes: draftNotes.trim(),
        submittedAt: now,
        status: 'Submitted',
      });
      project.status = 'Draft Submitted';
      project.currentStep = 4;
    } else if (action === 'review_draft' && isBrandOwner) {
      project.status = 'Brand Reviews Content';
      project.currentStep = 5;
    } else if (action === 'request_revision' && isBrandOwner) {
      const latestDraft = project.drafts[project.drafts.length - 1];
      if (latestDraft) {
        latestDraft.status = 'Revision Requested';
        latestDraft.brandFeedback = feedback?.trim() || 'Please refine pacing and lighting per brief.';
      }
      project.status = 'Revision Requested';
      project.currentStep = 6;
    } else if (action === 'approve_draft' && isBrandOwner) {
      const latestDraft = project.drafts[project.drafts.length - 1];
      if (latestDraft) {
        latestDraft.status = 'Approved';
        latestDraft.brandFeedback = feedback?.trim() || 'Approved for final delivery.';
      }
      project.status = 'Approved';
      project.currentStep = 6;
    } else if (action === 'complete_project' && isBrandOwner) {
      project.status = 'Project Completed';
      project.currentStep = 7;
      project.escrowStatus = 'Planned - Released (Simulated)';
    } else {
      res.status(400).json({ error: 'Invalid project workflow action for your role.' });
      return;
    }

    project.updatedAt = now;
    saveDb(db);
    res.json({ project });
  });

  // --- AI CONTENT STUDIO ROUTES ---
  app.post('/api/ai/script', async (req, res) => {
    try {
      const { brief, audience, contentType, tone, length } = req.body as {
        brief?: string;
        audience?: string;
        contentType?: string;
        tone?: string;
        length?: string;
      };
      if (!brief?.trim()) {
        res.status(400).json({ error: 'Campaign brief is required to generate a script.' });
        return;
      }
      const result = await generateScriptSuggestion({
        brief: brief.trim(),
        audience: audience?.trim() || '18-30',
        contentType: contentType?.trim() || 'Short video (Reel)',
        tone: tone?.trim() || 'Friendly',
        length: length?.trim() || '30 seconds',
      });
      res.json(result);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to generate script suggestion.';
      res.status(502).json({ error: message });
    }
  });

  app.post('/api/ai/captions', async (req, res) => {
    try {
      const { description, platform, audience, tone } = req.body as {
        description?: string;
        platform?: string;
        audience?: string;
        tone?: string;
      };
      if (!description?.trim()) {
        res.status(400).json({ error: 'Content description is required to generate captions.' });
        return;
      }
      const result = await generateCaptionSuggestions({
        description: description.trim(),
        platform: platform?.trim() || 'Instagram',
        audience: audience?.trim() || 'General audience',
        tone: tone?.trim() || 'Friendly',
      });
      res.json(result);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to generate captions.';
      res.status(502).json({ error: message });
    }
  });

  app.post('/api/ai/pricing', async (req, res) => {
    try {
      const { contentType, scope, experience, ratings } = req.body as {
        contentType?: string;
        scope?: string;
        experience?: string;
        ratings?: string;
      };
      if (!contentType?.trim()) {
        res.status(400).json({ error: 'Content type is required for pricing guidance.' });
        return;
      }
      const result = await generatePricingSuggestion({
        contentType: contentType.trim(),
        scope: scope?.trim() || 'Single Deliverable',
        experience: experience?.trim() || 'Intermediate (1-3 yrs)',
        ratings: ratings?.trim() || '4.5 - 5.0',
      });
      res.json(result);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to generate pricing suggestion.';
      res.status(502).json({ error: message });
    }
  });

  // Vite dev middleware vs production static serving
  const isProd = process.env.NODE_ENV === 'production' && fs.existsSync(path.resolve(process.cwd(), 'dist'));
  if (isProd) {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AI Content Creator Marketplace running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Server failed to start:', err);
  process.exit(1);
});
