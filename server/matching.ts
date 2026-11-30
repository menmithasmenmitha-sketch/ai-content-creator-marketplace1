import type {
  Campaign,
  CreatorMatchResult,
  CreatorProfile,
  MatchBreakdown,
} from '../src/types.ts';

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'with', 'that', 'this', 'from', 'your', 'our', 'are',
  'will', 'new', 'showing', 'ages', 'tone', 'short', 'video', 'content', 'need',
  'looking', 'into', 'about', 'can', 'best', 'campaign', 'target', 'audience',
]);

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 2 && !STOP_WORDS.has(w));
}

function computeTokenSimilarity(queryText: string, docText: string): number {
  const qTokens = new Set(tokenize(queryText));
  const dTokens = new Set(tokenize(docText));
  if (qTokens.size === 0 || dTokens.size === 0) return 0.35;

  let overlap = 0;
  for (const token of qTokens) {
    if (dTokens.has(token)) {
      overlap += 1;
    } else {
      // Partial stem match (e.g. "fashion" vs "fashionable", "edit" vs "editor")
      for (const dToken of dTokens) {
        if (dToken.startsWith(token.slice(0, 4)) || token.startsWith(dToken.slice(0, 4))) {
          overlap += 0.65;
          break;
        }
      }
    }
  }

  const recall = overlap / qTokens.size;
  return Math.min(1, 0.15 + recall * 0.85);
}

function computeCreatorTypeScore(preferred: string, creatorType: string): number {
  const pref = preferred.toLowerCase();
  const type = creatorType.toLowerCase();
  if (!pref || pref.includes('any')) return 0.85;
  if (pref.includes(type) || type.includes(pref)) return 1.0;

  // Handle combined preferences like "Video editor / influencer"
  const segments = pref.split(/[/,|]/).map((s) => s.trim()).filter(Boolean);
  for (const seg of segments) {
    if (type.includes(seg) || seg.includes(type)) return 1.0;
    const words = seg.split(/\s+/);
    if (words.some((w) => w.length > 3 && type.includes(w))) return 0.92;
  }

  // Related creative roles get partial credit
  if (
    (pref.includes('video') && type.includes('digital content creator')) ||
    (pref.includes('influencer') && type.includes('digital content creator'))
  ) {
    return 0.72;
  }
  return 0.35;
}

function computeContentTypeScore(requiredContentType: string, creatorContentTypes: string[]): number {
  const req = requiredContentType.toLowerCase();
  for (const ct of creatorContentTypes) {
    const lower = ct.toLowerCase();
    if (lower === req || lower.includes(req) || req.includes(lower)) {
      return 1.0;
    }
    const reqWords = tokenize(req);
    const ctWords = tokenize(lower);
    if (reqWords.some((w) => ctWords.includes(w))) {
      return 0.85;
    }
  }
  return 0.35;
}

function computeBudgetScore(basePrice: number, budgetMin: number, budgetMax: number): number {
  if (budgetMax <= 0) return 0.8;
  const min = Math.min(budgetMin, budgetMax);
  const max = Math.max(budgetMin, budgetMax);

  if (basePrice >= min && basePrice <= max) {
    // Ideal spot slightly below or near budget ceiling
    return 0.96;
  }
  if (basePrice < min) {
    const ratio = basePrice / Math.max(1, min);
    return Math.max(0.65, 0.75 + ratio * 0.2);
  }
  // Over budget: smooth decay
  const overRatio = (basePrice - max) / Math.max(1, max);
  return Math.max(0.15, 0.9 - overRatio * 1.4);
}

function computeEngagementScore(creator: CreatorProfile): number {
  const calculatedRate =
    creator.followers > 0
      ? ((creator.avgLikes + creator.avgComments) / creator.followers) * 100
      : creator.engagementRate;
  const effectiveRate = calculatedRate > 0 ? calculatedRate : creator.engagementRate;

  // Normalize against 6.5% benchmark for strong creator engagement
  const normalized = Math.min(1, effectiveRate / 6.5);
  return Math.max(0.15, normalized);
}

function computeRatingScore(creator: CreatorProfile): number {
  const ratingNorm = Math.min(1, Math.max(0, creator.rating / 5));
  const projectsNorm = Math.min(1, Math.log10(creator.completedProjects + 1) / Math.log10(45));
  return ratingNorm * 0.72 + projectsNorm * 0.28;
}

function computeDeadlineScore(creator: CreatorProfile, deadlineStr: string): number {
  const availabilityBase =
    creator.availabilityStatus === 'Available'
      ? 1.0
      : creator.availabilityStatus === 'Limited'
        ? 0.68
        : 0.28;

  const parsed = Date.parse(deadlineStr);
  if (Number.isNaN(parsed)) return availabilityBase;

  const daysUntil = (parsed - Date.now()) / (1000 * 60 * 60 * 24);
  if (daysUntil < 5 && creator.availabilityStatus !== 'Available') {
    return availabilityBase * 0.75;
  }
  return availabilityBase;
}

function computeAuthenticityFactor(creator: CreatorProfile): number {
  if (creator.engagementCheckStatus === 'Review Required' || creator.suspiciousIndicators.length > 0) {
    // Penalize suspicious follower growth / inflated follower metrics
    return 0.84;
  }
  if (creator.followers > 50000 && creator.engagementRate < 1.2) {
    return 0.82;
  }
  return 1.0;
}

export function parseBudgetRange(budgetInput: string): { min: number; max: number } {
  const matches = budgetInput.replace(/,/g, '').match(/\d+/g);
  if (!matches || matches.length === 0) {
    return { min: 15000, max: 25000 };
  }
  const nums = matches.map((n) => Number(n)).filter((n) => Number.isFinite(n) && n > 0);
  if (nums.length === 1) {
    return { min: Math.round(nums[0] * 0.8), max: Math.round(nums[0] * 1.15) };
  }
  return { min: Math.min(nums[0], nums[1]), max: Math.max(nums[0], nums[1]) };
}

export function rankCreatorsForCampaign(
  creators: CreatorProfile[],
  campaign: Campaign
): CreatorMatchResult[] {
  const campaignQuery = `${campaign.title} ${campaign.niche} ${campaign.brief} ${campaign.contentType} ${campaign.preferredCreatorType}`;

  const scored = creators.map((creator) => {
    const creatorDoc = `${creator.niche} ${creator.creatorType} ${creator.bio} ${creator.skills.join(' ')} ${creator.contentTypes.join(' ')} ${creator.portfolio.map((p) => `${p.title} ${p.description}`).join(' ')}`;

    const textSim = computeTokenSimilarity(campaignQuery, creatorDoc);
    const typeScore = computeCreatorTypeScore(campaign.preferredCreatorType, creator.creatorType);
    const contentTypeScore = computeContentTypeScore(campaign.contentType, creator.contentTypes);

    // Weighted Niche & Content-Type (30%)
    const nicheRaw = textSim * 0.45 + typeScore * 0.30 + contentTypeScore * 0.25;
    // Audience Engagement Quality (25%)
    const engagementRaw = computeEngagementScore(creator);
    // Ratings & Past Performance (20%)
    const ratingRaw = computeRatingScore(creator);
    // Budget Fit (15%)
    const budgetRaw = computeBudgetScore(creator.basePrice, campaign.budgetMin, campaign.budgetMax);
    // Deadline & Availability Fit (10%)
    const deadlineRaw = computeDeadlineScore(creator, campaign.deadline);
    // Authenticity Factor (0.0 - 1.0)
    const authenticityFactor = computeAuthenticityFactor(creator);

    const weightedSum =
      0.30 * nicheRaw +
      0.25 * engagementRaw +
      0.20 * ratingRaw +
      0.15 * budgetRaw +
      0.10 * deadlineRaw;

    const finalScore = Math.max(
      12,
      Math.min(99, Math.round(authenticityFactor * weightedSum * 100))
    );

    const breakdown: MatchBreakdown = {
      nicheScore: Math.round(nicheRaw * 100),
      engagementScore: Math.round(engagementRaw * 100),
      ratingScore: Math.round(ratingRaw * 100),
      budgetScore: Math.round(budgetRaw * 100),
      deadlineScore: Math.round(deadlineRaw * 100),
      authenticityFactor,
    };

    const reasons: string[] = [];
    if (breakdown.nicheScore >= 75) {
      reasons.push(`Strong niche & format alignment (${creator.niche} · ${creator.creatorType})`);
    } else if (breakdown.nicheScore >= 55) {
      reasons.push(`Moderate niche overlap with ${campaign.contentType}`);
    } else {
      reasons.push(`Different primary niche (${creator.niche})`);
    }

    if (breakdown.budgetScore >= 85) {
      reasons.push(`Base price ₹${creator.basePrice.toLocaleString('en-IN')} fits within campaign budget`);
    } else if (creator.basePrice > campaign.budgetMax) {
      reasons.push(`Base price ₹${creator.basePrice.toLocaleString('en-IN')} is above target budget`);
    }

    if (creator.engagementCheckStatus === 'Passed') {
      reasons.push(`Verified ${creator.engagementRate.toFixed(1)}% organic engagement · ${creator.rating.toFixed(1)}★ (${creator.completedProjects} projects)`);
    } else {
      reasons.push(creator.engagementNote || 'Flagged for engagement authenticity review');
    }

    return {
      creator,
      matchScore: finalScore,
      rank: 0,
      breakdown,
      reasons,
    };
  });

  scored.sort((a, b) => b.matchScore - a.matchScore);
  return scored.map((item, idx) => ({
    ...item,
    rank: idx + 1,
  }));
}
