import { GoogleGenAI, Type } from '@google/genai';
import type {
  CaptionSuggestionResult,
  PricingSuggestionResult,
  ScriptSuggestionResult,
} from '../src/types.ts';

function getConfiguredApiKey(): string | null {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key || key === 'MY_GEMINI_API_KEY' || key.length < 10) {
    return null;
  }
  return key;
}

function createGeminiClient(apiKey: string): GoogleGenAI {
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

export async function generateScriptSuggestion(input: {
  brief: string;
  audience: string;
  contentType: string;
  tone: string;
  length: string;
}): Promise<ScriptSuggestionResult> {
  const apiKey = getConfiguredApiKey();
  if (!apiKey) {
    const cleanAudience = input.audience || 'ages 18-30';
    const cleanType = input.contentType || 'Short video (Reel)';
    const cleanTone = input.tone || 'Friendly';
    const cleanLength = input.length || '30 seconds';
    const topicSnippet = input.brief.trim().slice(0, 80) || 'the featured product launch';

    const priceEstimate =
      cleanLength.includes('3-5') || cleanType.toLowerCase().includes('youtube')
        ? 'Rs. 20,000 - Rs. 32,000'
        : cleanLength.includes('60')
          ? 'Rs. 15,000 - Rs. 22,000'
          : 'Rs. 12,000 - Rs. 18,000';

    return {
      mode: 'demo',
      notice: 'Demo Mode: GEMINI_API_KEY is not configured on the server. Showing structured sample AI script output.',
      hook: `Open in natural light showcasing ${topicSnippet} in real-life motion—speak directly to ${cleanAudience} in a ${cleanTone.toLowerCase()} voice within the first 3 seconds.`,
      middle: `Highlight 2–3 core benefits and styling/usage details with quick cut transitions tailored for ${cleanType}. Add concise on-screen text callouts reinforcing value.`,
      close: `Deliver a clear, warm call-to-action inviting ${cleanAudience} to explore the collection or tap the campaign link before the final frame.`,
      visualCues: `Use crisp close-up B-roll, warm daylight grading, clean kinetic title cards, and balanced background audio matching a ${cleanTone.toLowerCase()} pace.`,
      estimatedDuration: cleanLength,
      suggestedPriceRange: priceEstimate,
    };
  }

  const ai = createGeminiClient(apiKey);
  const prompt = `Create a structured production script outline for a digital content creator.
Campaign Brief: ${input.brief}
Target Audience: ${input.audience || 'General consumers'}
Content Type: ${input.contentType || 'Short video (Reel)'}
Tone: ${input.tone || 'Friendly'}
Target Length: ${input.length || '30 seconds'}

Respond with practical, concise, editable script sections and a realistic Indian market reference price range in INR (Rs.).`;

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: prompt,
    config: {
      systemInstruction:
        'You are an experienced creative director helping brands and Indian independent content creators plan clear, engaging scripts. Keep each field concise, actionable, and easy to edit.',
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          hook: { type: Type.STRING, description: 'Opening 0-5 second hook line and action.' },
          middle: { type: Type.STRING, description: 'Core product features, demonstration, and storytelling.' },
          close: { type: Type.STRING, description: 'Closing call to action.' },
          visualCues: { type: Type.STRING, description: 'Camera, pacing, and editing notes.' },
          estimatedDuration: { type: Type.STRING, description: 'Estimated length matching request.' },
          suggestedPriceRange: { type: Type.STRING, description: 'Reference range e.g. Rs. 12,000 - Rs. 18,000.' },
        },
        required: ['hook', 'middle', 'close', 'visualCues', 'estimatedDuration', 'suggestedPriceRange'],
      },
    },
  });

  const parsed = JSON.parse((response.text ?? '{}').trim()) as Omit<ScriptSuggestionResult, 'mode'>;
  return {
    mode: 'gemini',
    ...parsed,
  };
}

export async function generateCaptionSuggestions(input: {
  description: string;
  platform: string;
  audience: string;
  tone: string;
}): Promise<CaptionSuggestionResult> {
  const apiKey = getConfiguredApiKey();
  if (!apiKey) {
    const desc = input.description.trim() || 'new collection showcase';
    const platform = input.platform || 'Instagram';
    const tone = input.tone || 'Friendly';
    const audience = input.audience || 'young professionals and style enthusiasts';

    return {
      mode: 'demo',
      notice: 'Demo Mode: GEMINI_API_KEY is not configured on the server. Showing structured sample captions.',
      captions: [
        {
          style: `${tone} & Direct`,
          caption: `Designed for ${audience}—take a closer look at ${desc}. Built for everyday comfort and standout style. Which detail is your favourite?`,
          hashtags: [`#${platform.replace(/\s+/g, '')}`, '#CreatorCollab', '#LaunchDay', '#MadeForEveryday'],
        },
        {
          style: 'Storytelling Hook',
          caption: `We spent weeks refining ${desc} so it fits effortlessly into your daily routine. Watch the full reel and tell us how you would style it.`,
          hashtags: ['#BehindTheBrand', '#LifestyleEdit', '#ContentCreator', '#NewDrop'],
        },
        {
          style: 'Concise CTA',
          caption: `Fresh launch alert: ${desc}. Tap the link in bio to explore the collection before sizes sell out.`,
          hashtags: ['#ShopTheLook', '#SeasonalEdit', '#TrendingNow'],
        },
        {
          style: 'Community Question',
          caption: `Morning coffee or golden hour walk—where are you taking ${desc} first? Drop your pick below!`,
          hashtags: ['#CommunityFirst', '#StyleInspo', '#CreatorStudio'],
        },
      ],
    };
  }

  const ai = createGeminiClient(apiKey);
  const prompt = `Generate 4 distinct social media caption options for ${input.platform}.
Content Description: ${input.description}
Target Audience: ${input.audience || 'General audience'}
Tone: ${input.tone || 'Friendly'}
Return 4 varied styles (e.g., Storytelling, Direct CTA, Question-led, Concise) with relevant hashtags.`;

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: prompt,
    config: {
      systemInstruction:
        'You are a social media copywriter crafting platform-native captions without filler clichés. Each caption should be ready to copy and post.',
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          captions: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                style: { type: Type.STRING, description: 'Caption style label.' },
                caption: { type: Type.STRING, description: 'Main caption body.' },
                hashtags: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: '3 to 5 relevant hashtags.',
                },
              },
              required: ['style', 'caption', 'hashtags'],
            },
          },
        },
        required: ['captions'],
      },
    },
  });

  const parsed = JSON.parse((response.text ?? '{"captions":[]}').trim()) as {
    captions: CaptionSuggestionResult['captions'];
  };
  return {
    mode: 'gemini',
    captions: parsed.captions ?? [],
  };
}

export async function generatePricingSuggestion(input: {
  contentType: string;
  scope: string;
  experience: string;
  ratings: string;
}): Promise<PricingSuggestionResult> {
  const apiKey = getConfiguredApiKey();
  if (!apiKey) {
    let base = 14000;
    const ct = input.contentType.toLowerCase();
    if (ct.includes('youtube')) base = 24000;
    else if (ct.includes('blog')) base = 10000;
    else if (ct.includes('poster') || ct.includes('graphic')) base = 11000;
    else if (ct.includes('reel') || ct.includes('short')) base = 15000;

    if (input.scope.toLowerCase().includes('multi')) base = Math.round(base * 1.45);
    else if (input.scope.toLowerCase().includes('retainer')) base = Math.round(base * 2.1);

    if (input.experience.toLowerCase().includes('3+')) base = Math.round(base * 1.25);
    else if (input.experience.toLowerCase().includes('emerging')) base = Math.round(base * 0.8);

    if (input.ratings.includes('4.5')) base = Math.round(base * 1.1);

    const minPrice = Math.round((base * 0.85) / 500) * 500;
    const maxPrice = Math.round((base * 1.2) / 500) * 500;
    const recommendedRate = Math.round(((minPrice + maxPrice) / 2) / 500) * 500;
    const platformFeeEstimate = Math.round(recommendedRate * 0.08);

    return {
      mode: 'demo',
      notice: 'Demo Mode: GEMINI_API_KEY is not configured on the server. Showing transparent reference pricing calculation.',
      minPrice,
      maxPrice,
      recommendedRate,
      platformFeeEstimate,
      totalBrandBudgetEstimate: recommendedRate + platformFeeEstimate,
      explanation: `For a ${input.contentType} (${input.scope}) by a creator with ${input.experience} experience and ${input.ratings} rating, a fair Indian marketplace rate sits between ₹${minPrice.toLocaleString('en-IN')} and ₹${maxPrice.toLocaleString('en-IN')}.`,
      factors: [
        `Deliverable format (${input.contentType}) production & editing effort`,
        `Project scope multiplier (${input.scope})`,
        `Creator track record (${input.experience}, rating ${input.ratings})`,
        'Transparent 8% platform milestone & escrow facilitation fee shown separately',
      ],
    };
  }

  const ai = createGeminiClient(apiKey);
  const prompt = `Provide a transparent Indian digital creator pricing recommendation in INR.
Content Type: ${input.contentType}
Project Scope: ${input.scope}
Creator Experience: ${input.experience}
Ratings Band: ${input.ratings}

Return integer INR amounts (no currency symbols in number fields) for minPrice, maxPrice, recommendedRate, platformFeeEstimate (8% of recommendedRate), totalBrandBudgetEstimate, plus a clear explanation and 3-4 pricing factors.`;

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: prompt,
    config: {
      systemInstruction:
        'You are a fair-pricing advisor for an Indian creator marketplace. Recommend realistic INR ranges that protect creator sustainability and brand transparency. Pricing is strictly a reference suggestion.',
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          minPrice: { type: Type.INTEGER },
          maxPrice: { type: Type.INTEGER },
          recommendedRate: { type: Type.INTEGER },
          platformFeeEstimate: { type: Type.INTEGER },
          totalBrandBudgetEstimate: { type: Type.INTEGER },
          explanation: { type: Type.STRING },
          factors: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
        },
        required: [
          'minPrice',
          'maxPrice',
          'recommendedRate',
          'platformFeeEstimate',
          'totalBrandBudgetEstimate',
          'explanation',
          'factors',
        ],
      },
    },
  });

  const parsed = JSON.parse((response.text ?? '{}').trim()) as Omit<PricingSuggestionResult, 'mode'>;
  return {
    mode: 'gemini',
    ...parsed,
  };
}
