import { useState, type FormEvent } from 'react';
import { Check, Copy, Loader2 } from 'lucide-react';
import { api } from '../api';
import type {
  CaptionSuggestionResult,
  PricingSuggestionResult,
  ScriptSuggestionResult,
} from '../types';

type StudioTab = 'script' | 'captions' | 'pricing';

export function AIStudioPage() {
  const [activeTab, setActiveTab] = useState<StudioTab>('script');

  // Tab A: Script Generation
  const [scriptBrief, setScriptBrief] = useState(
    'Short video for the new summer collection. Audience: 18-30. Friendly, energetic tone.'
  );
  const [scriptAudience, setScriptAudience] = useState('Young adults, ages 18-30');
  const [scriptContentType, setScriptContentType] = useState('Short video (Reel)');
  const [scriptTone, setScriptTone] = useState('Friendly');
  const [scriptLength, setScriptLength] = useState('30 seconds');
  const [scriptLoading, setScriptLoading] = useState(false);
  const [scriptError, setScriptError] = useState('');
  const [scriptResult, setScriptResult] = useState<ScriptSuggestionResult>({
    mode: 'demo',
    notice: 'Initial sample outline. Click "Generate Script" to tailor with your inputs.',
    hook: 'Show the product in use within natural daylight during the first 5 seconds.',
    middle: 'Highlight key features, fabric texture, and 2 quick styling combinations.',
    close: 'Clear call to action inviting viewers to explore the new summer drop.',
    visualCues: 'Upbeat pacing, beat-synced cuts, crisp on-screen feature labels.',
    estimatedDuration: '30 seconds',
    suggestedPriceRange: 'Rs. 12,000 - Rs. 18,000',
  });
  const [editableScriptText, setEditableScriptText] = useState('');
  const [isEditingScript, setIsEditingScript] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Tab B: Caption Generation
  const [captionDesc, setCaptionDesc] = useState(
    'Summer linen collection reel highlighting breathable fabrics and versatile weekend styling.'
  );
  const [captionPlatform, setCaptionPlatform] = useState('Instagram');
  const [captionAudience, setCaptionAudience] = useState('Fashion & lifestyle shoppers, ages 18-30');
  const [captionTone, setCaptionTone] = useState('Friendly');
  const [captionLoading, setCaptionLoading] = useState(false);
  const [captionError, setCaptionError] = useState('');
  const [captionResult, setCaptionResult] = useState<CaptionSuggestionResult | null>(null);

  // Tab C: Pricing Suggestions
  const [pricingContentType, setPricingContentType] = useState('Short video (Reel)');
  const [pricingScope, setPricingScope] = useState('Single Deliverable');
  const [pricingExperience, setPricingExperience] = useState('Intermediate (1-3 yrs)');
  const [pricingRatings, setPricingRatings] = useState('4.5 - 5.0');
  const [pricingLoading, setPricingLoading] = useState(false);
  const [pricingError, setPricingError] = useState('');
  const [pricingResult, setPricingResult] = useState<PricingSuggestionResult | null>(null);

  const copyToClipboard = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey((curr) => (curr === key ? null : curr)), 2000);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  const handleGenerateScript = async (e: FormEvent) => {
    e.preventDefault();
    setScriptError('');
    if (!scriptBrief.trim()) {
      setScriptError('Please enter a campaign brief.');
      return;
    }
    setScriptLoading(true);
    setIsEditingScript(false);
    try {
      const res = await api.generateScript({
        brief: scriptBrief,
        audience: scriptAudience,
        contentType: scriptContentType,
        tone: scriptTone,
        length: scriptLength,
      });
      setScriptResult(res);
    } catch (err) {
      setScriptError(err instanceof Error ? err.message : 'Unable to generate script.');
    } finally {
      setScriptLoading(false);
    }
  };

  const handleGenerateCaptions = async (e: FormEvent) => {
    e.preventDefault();
    setCaptionError('');
    if (!captionDesc.trim()) {
      setCaptionError('Please enter a content description.');
      return;
    }
    setCaptionLoading(true);
    try {
      const res = await api.generateCaptions({
        description: captionDesc,
        platform: captionPlatform,
        audience: captionAudience,
        tone: captionTone,
      });
      setCaptionResult(res);
    } catch (err) {
      setCaptionError(err instanceof Error ? err.message : 'Unable to generate captions.');
    } finally {
      setCaptionLoading(false);
    }
  };

  const handleGeneratePricing = async (e: FormEvent) => {
    e.preventDefault();
    setPricingError('');
    setPricingLoading(true);
    try {
      const res = await api.generatePricing({
        contentType: pricingContentType,
        scope: pricingScope,
        experience: pricingExperience,
        ratings: pricingRatings,
      });
      setPricingResult(res);
    } catch (err) {
      setPricingError(err instanceof Error ? err.message : 'Unable to generate pricing.');
    } finally {
      setPricingLoading(false);
    }
  };

  const formattedScriptForCopy = isEditingScript
    ? editableScriptText
    : `Hook: ${scriptResult.hook}\n\nMiddle: ${scriptResult.middle}\n\nClose: ${scriptResult.close}\n\nVisual Cues: ${scriptResult.visualCues}`;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-display font-bold text-[#13294B]">
          AI Content Studio
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Generate editable script outlines, social captions, and transparent pricing guidance.
        </p>
      </div>

      {/* Studio Tabs (matching Fig No: 4) */}
      <div className="flex flex-wrap items-center gap-2 mb-6" role="tablist" aria-label="AI Studio Modules">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'script'}
          onClick={() => setActiveTab('script')}
          className={`min-h-[40px] px-6 py-2 rounded text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
            activeTab === 'script'
              ? 'bg-[#13294B] text-white border-[#13294B]'
              : 'bg-white text-[#13294B] border-slate-300 hover:bg-slate-50'
          }`}
        >
          Script
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'captions'}
          onClick={() => setActiveTab('captions')}
          className={`min-h-[40px] px-6 py-2 rounded text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
            activeTab === 'captions'
              ? 'bg-[#13294B] text-white border-[#13294B]'
              : 'bg-white text-[#13294B] border-slate-300 hover:bg-slate-50'
          }`}
        >
          Captions
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'pricing'}
          onClick={() => setActiveTab('pricing')}
          className={`min-h-[40px] px-6 py-2 rounded text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
            activeTab === 'pricing'
              ? 'bg-[#13294B] text-white border-[#13294B]'
              : 'bg-white text-[#13294B] border-slate-300 hover:bg-slate-50'
          }`}
        >
          Pricing
        </button>
      </div>

      {/* TAB A: SCRIPT GENERATION */}
      {activeTab === 'script' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleGenerateScript}
            className="lg:col-span-5 bg-white border border-slate-200 rounded-lg p-5 sm:p-6 space-y-4"
          >
            {scriptError && (
              <div className="p-3 rounded border border-red-200 bg-red-50 text-xs text-red-700">
                {scriptError}
              </div>
            )}

            <div>
              <label htmlFor="studio-brief" className="block text-xs font-medium text-[#13294B] mb-1.5">
                Campaign brief
              </label>
              <textarea
                id="studio-brief"
                rows={4}
                value={scriptBrief}
                onChange={(e) => setScriptBrief(e.target.value)}
                className="w-full px-3 py-2 rounded border border-slate-300 text-sm text-[#13294B] focus:outline-none focus:border-[#13294B]"
              />
            </div>

            <div>
              <label htmlFor="studio-audience" className="block text-xs font-medium text-[#13294B] mb-1.5">
                Target audience
              </label>
              <input
                id="studio-audience"
                type="text"
                value={scriptAudience}
                onChange={(e) => setScriptAudience(e.target.value)}
                className="w-full min-h-[40px] px-3 py-2 rounded border border-slate-300 text-sm text-[#13294B] focus:outline-none focus:border-[#13294B]"
              />
            </div>

            <div>
              <label htmlFor="studio-content-type" className="block text-xs font-medium text-[#13294B] mb-1.5">
                Content type
              </label>
              <select
                id="studio-content-type"
                value={scriptContentType}
                onChange={(e) => setScriptContentType(e.target.value)}
                className="w-full min-h-[40px] px-3 py-2 rounded border border-slate-300 bg-white text-sm text-[#13294B] focus:outline-none focus:border-[#13294B]"
              >
                <option value="Short video (Reel)">Short video (Reel)</option>
                <option value="YouTube Video">YouTube Video</option>
                <option value="Product Explainer">Product Explainer</option>
                <option value="Podcast Ad Read">Podcast Ad Read</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="studio-tone" className="block text-xs font-medium text-[#13294B] mb-1.5">
                  Tone
                </label>
                <select
                  id="studio-tone"
                  value={scriptTone}
                  onChange={(e) => setScriptTone(e.target.value)}
                  className="w-full min-h-[40px] px-3 py-2 rounded border border-slate-300 bg-white text-sm text-[#13294B] focus:outline-none focus:border-[#13294B]"
                >
                  <option value="Friendly">Friendly</option>
                  <option value="Professional">Professional</option>
                  <option value="Creative">Creative</option>
                  <option value="Energetic">Energetic</option>
                </select>
              </div>
              <div>
                <label htmlFor="studio-length" className="block text-xs font-medium text-[#13294B] mb-1.5">
                  Video length
                </label>
                <select
                  id="studio-length"
                  value={scriptLength}
                  onChange={(e) => setScriptLength(e.target.value)}
                  className="w-full min-h-[40px] px-3 py-2 rounded border border-slate-300 bg-white text-sm text-[#13294B] focus:outline-none focus:border-[#13294B]"
                >
                  <option value="15 seconds">15 seconds</option>
                  <option value="30 seconds">30 seconds</option>
                  <option value="60 seconds">60 seconds</option>
                  <option value="3-5 minutes">3-5 minutes</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={scriptLoading}
              className="w-full min-h-[44px] px-5 py-2.5 rounded bg-[#13294B] hover:bg-[#0D1E38] disabled:opacity-60 text-white text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              {scriptLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Generating Script...</span>
                </>
              ) : (
                <span>Generate Script</span>
              )}
            </button>
          </form>

          {/* Right Result Card (light blue panel matching Fig No: 4) */}
          <div className="lg:col-span-7 bg-[#EEF4FB] border border-[#D5E1EF] rounded-lg p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <h2 className="text-base font-display font-bold text-[#13294B]">
                Suggested script outline
              </h2>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (!isEditingScript) {
                      setEditableScriptText(formattedScriptForCopy);
                    }
                    setIsEditingScript((prev) => !prev);
                  }}
                  className="px-3 py-1 rounded border border-[#13294B]/30 bg-white text-xs font-medium text-[#13294B] hover:bg-slate-50 cursor-pointer"
                >
                  {isEditingScript ? 'Preview Outline' : 'Edit Draft'}
                </button>
                <button
                  type="button"
                  onClick={() => void copyToClipboard(formattedScriptForCopy, 'script')}
                  className="px-3 py-1 rounded border border-[#13294B]/30 bg-white text-xs font-medium text-[#13294B] hover:bg-slate-50 inline-flex items-center gap-1 cursor-pointer"
                >
                  {copiedKey === 'script' ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-700" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {scriptResult.mode === 'demo' && (
              <div className="mb-4 px-3 py-2 rounded bg-white/80 border border-[#D5E1EF] text-xs text-slate-700">
                <span className="font-semibold text-[#13294B]">Demo Mode:</span>{' '}
                {scriptResult.notice || 'Showing sample AI output (no GEMINI_API_KEY configured).'}
              </div>
            )}

            {isEditingScript ? (
              <textarea
                rows={9}
                value={editableScriptText}
                onChange={(e) => setEditableScriptText(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded border border-[#D5E1EF] bg-white text-sm text-[#13294B] focus:outline-none focus:border-[#13294B]"
              />
            ) : (
              <div className="space-y-3 text-sm text-[#13294B]">
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-1 sm:gap-3">
                  <span className="font-semibold">Hook (0–5 s):</span>
                  <span className="sm:col-span-3 text-slate-700">{scriptResult.hook}</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-1 sm:gap-3">
                  <span className="font-semibold">Middle:</span>
                  <span className="sm:col-span-3 text-slate-700">{scriptResult.middle}</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-1 sm:gap-3">
                  <span className="font-semibold">Close:</span>
                  <span className="sm:col-span-3 text-slate-700">{scriptResult.close}</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-1 sm:gap-3">
                  <span className="font-semibold">Visual Cues:</span>
                  <span className="sm:col-span-3 text-slate-700">{scriptResult.visualCues}</span>
                </div>
              </div>
            )}

            <div className="mt-5 pt-4 border-t border-[#D5E1EF]">
              <h3 className="text-sm font-semibold text-[#13294B]">
                Pricing suggestion (reference only)
              </h3>
              <p className="text-sm text-slate-700 mt-1 font-mono-num">
                Suggested range: {scriptResult.suggestedPriceRange} · Duration: {scriptResult.estimatedDuration}
              </p>
            </div>

            <p className="mt-4 text-xs italic text-slate-500">
              AI suggestions - review and edit before use
            </p>
          </div>
        </div>
      )}

      {/* TAB B: CAPTION GENERATION */}
      {activeTab === 'captions' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleGenerateCaptions}
            className="lg:col-span-5 bg-white border border-slate-200 rounded-lg p-5 sm:p-6 space-y-4"
          >
            {captionError && (
              <div className="p-3 rounded border border-red-200 bg-red-50 text-xs text-red-700">
                {captionError}
              </div>
            )}

            <div>
              <label htmlFor="cap-desc" className="block text-xs font-medium text-[#13294B] mb-1.5">
                Content description
              </label>
              <textarea
                id="cap-desc"
                rows={4}
                value={captionDesc}
                onChange={(e) => setCaptionDesc(e.target.value)}
                className="w-full px-3 py-2 rounded border border-slate-300 text-sm text-[#13294B] focus:outline-none focus:border-[#13294B]"
              />
            </div>

            <div>
              <label htmlFor="cap-platform" className="block text-xs font-medium text-[#13294B] mb-1.5">
                Social media platform
              </label>
              <select
                id="cap-platform"
                value={captionPlatform}
                onChange={(e) => setCaptionPlatform(e.target.value)}
                className="w-full min-h-[40px] px-3 py-2 rounded border border-slate-300 bg-white text-sm text-[#13294B]"
              >
                <option value="Instagram">Instagram</option>
                <option value="YouTube">YouTube</option>
                <option value="LinkedIn">LinkedIn</option>
                <option value="X / Twitter">X / Twitter</option>
                <option value="Facebook">Facebook</option>
              </select>
            </div>

            <div>
              <label htmlFor="cap-audience" className="block text-xs font-medium text-[#13294B] mb-1.5">
                Target audience
              </label>
              <input
                id="cap-audience"
                type="text"
                value={captionAudience}
                onChange={(e) => setCaptionAudience(e.target.value)}
                className="w-full min-h-[40px] px-3 py-2 rounded border border-slate-300 text-sm text-[#13294B]"
              />
            </div>

            <div>
              <label htmlFor="cap-tone" className="block text-xs font-medium text-[#13294B] mb-1.5">
                Tone selection
              </label>
              <select
                id="cap-tone"
                value={captionTone}
                onChange={(e) => setCaptionTone(e.target.value)}
                className="w-full min-h-[40px] px-3 py-2 rounded border border-slate-300 bg-white text-sm text-[#13294B]"
              >
                <option value="Friendly">Friendly</option>
                <option value="Professional">Professional</option>
                <option value="Creative">Creative</option>
                <option value="Energetic">Energetic</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={captionLoading}
              className="w-full min-h-[44px] px-5 py-2.5 rounded bg-[#13294B] hover:bg-[#0D1E38] disabled:opacity-60 text-white text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              {captionLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Generating Captions...</span>
                </>
              ) : (
                <span>Generate Captions</span>
              )}
            </button>
          </form>

          <div className="lg:col-span-7 bg-[#EEF4FB] border border-[#D5E1EF] rounded-lg p-6">
            <h2 className="text-base font-display font-bold text-[#13294B] mb-3">
              Caption suggestions
            </h2>

            {!captionResult ? (
              <p className="text-sm text-slate-600">
                Enter your content summary and click &ldquo;Generate Captions&rdquo; to view ready-to-copy platform options.
              </p>
            ) : (
              <div className="space-y-3">
                {captionResult.mode === 'demo' && (
                  <div className="px-3 py-2 rounded bg-white/80 border border-[#D5E1EF] text-xs text-slate-700">
                    <span className="font-semibold text-[#13294B]">Demo Mode:</span>{' '}
                    {captionResult.notice}
                  </div>
                )}

                {captionResult.captions.map((opt, idx) => {
                  const fullText = `${opt.caption}\n\n${opt.hashtags.join(' ')}`;
                  const key = `cap-${idx}`;
                  return (
                    <div
                      key={key}
                      className="bg-white border border-[#D5E1EF] rounded-md p-4"
                    >
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="text-xs font-semibold text-[#13294B]">
                          {opt.style}
                        </span>
                        <button
                          type="button"
                          onClick={() => void copyToClipboard(fullText, key)}
                          className="px-2.5 py-1 rounded border border-slate-200 hover:bg-slate-50 text-xs font-medium text-[#13294B] inline-flex items-center gap-1 cursor-pointer"
                        >
                          {copiedKey === key ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-700" />
                              <span>Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                      </div>
                      <p className="text-sm text-slate-700 leading-relaxed">{opt.caption}</p>
                      <p className="text-xs text-[#13294B]/80 mt-2">{opt.hashtags.join(' ')}</p>
                    </div>
                  );
                })}
                <p className="text-xs italic text-slate-500 pt-1">
                  AI suggestions - review and edit before use
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB C: PRICING SUGGESTIONS */}
      {activeTab === 'pricing' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleGeneratePricing}
            className="lg:col-span-5 bg-white border border-slate-200 rounded-lg p-5 sm:p-6 space-y-4"
          >
            {pricingError && (
              <div className="p-3 rounded border border-red-200 bg-red-50 text-xs text-red-700">
                {pricingError}
              </div>
            )}

            <div>
              <label htmlFor="price-type" className="block text-xs font-medium text-[#13294B] mb-1.5">
                Content type
              </label>
              <select
                id="price-type"
                value={pricingContentType}
                onChange={(e) => setPricingContentType(e.target.value)}
                className="w-full min-h-[40px] px-3 py-2 rounded border border-slate-300 bg-white text-sm text-[#13294B]"
              >
                <option value="Short video (Reel)">Short video (Reel)</option>
                <option value="YouTube Video">YouTube Video</option>
                <option value="Blog Article">Blog Article</option>
                <option value="Social Media Poster">Social Media Poster</option>
              </select>
            </div>

            <div>
              <label htmlFor="price-scope" className="block text-xs font-medium text-[#13294B] mb-1.5">
                Project scope
              </label>
              <select
                id="price-scope"
                value={pricingScope}
                onChange={(e) => setPricingScope(e.target.value)}
                className="w-full min-h-[40px] px-3 py-2 rounded border border-slate-300 bg-white text-sm text-[#13294B]"
              >
                <option value="Single Deliverable">Single Deliverable</option>
                <option value="Multi-Part Package (3 assets)">Multi-Part Package (3 assets)</option>
                <option value="Full Campaign Retainer">Full Campaign Retainer</option>
              </select>
            </div>

            <div>
              <label htmlFor="price-exp" className="block text-xs font-medium text-[#13294B] mb-1.5">
                Creator experience
              </label>
              <select
                id="price-exp"
                value={pricingExperience}
                onChange={(e) => setPricingExperience(e.target.value)}
                className="w-full min-h-[40px] px-3 py-2 rounded border border-slate-300 bg-white text-sm text-[#13294B]"
              >
                <option value="Emerging (< 1 yr)">Emerging (&lt; 1 yr)</option>
                <option value="Intermediate (1-3 yrs)">Intermediate (1-3 yrs)</option>
                <option value="Experienced (3+ yrs)">Experienced (3+ yrs)</option>
              </select>
            </div>

            <div>
              <label htmlFor="price-ratings" className="block text-xs font-medium text-[#13294B] mb-1.5">
                Ratings
              </label>
              <select
                id="price-ratings"
                value={pricingRatings}
                onChange={(e) => setPricingRatings(e.target.value)}
                className="w-full min-h-[40px] px-3 py-2 rounded border border-slate-300 bg-white text-sm text-[#13294B]"
              >
                <option value="3.5 - 4.0">3.5 - 4.0 ★</option>
                <option value="4.0 - 4.5">4.0 - 4.5 ★</option>
                <option value="4.5 - 5.0">4.5 - 5.0 ★</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={pricingLoading}
              className="w-full min-h-[44px] px-5 py-2.5 rounded bg-[#13294B] hover:bg-[#0D1E38] disabled:opacity-60 text-white text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              {pricingLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Calculating Guidance...</span>
                </>
              ) : (
                <span>Generate Pricing</span>
              )}
            </button>
          </form>

          <div className="lg:col-span-7 bg-[#EEF4FB] border border-[#D5E1EF] rounded-lg p-6">
            <h2 className="text-base font-display font-bold text-[#13294B] mb-3">
              Suggested price range (reference only)
            </h2>

            {!pricingResult ? (
              <p className="text-sm text-slate-600">
                Select content type, scope, experience, and rating band, then click &ldquo;Generate Pricing&rdquo; to view a transparent rate breakdown.
              </p>
            ) : (
              <div className="space-y-4">
                {pricingResult.mode === 'demo' && (
                  <div className="px-3 py-2 rounded bg-white/80 border border-[#D5E1EF] text-xs text-slate-700">
                    <span className="font-semibold text-[#13294B]">Demo Mode:</span>{' '}
                    {pricingResult.notice}
                  </div>
                )}

                <div className="bg-white border border-[#D5E1EF] rounded-md p-4">
                  <div className="text-xs text-slate-500">Recommended Creator Range</div>
                  <div className="text-2xl font-bold text-[#13294B] font-mono-num mt-1">
                    ₹{pricingResult.minPrice.toLocaleString('en-IN')} – ₹{pricingResult.maxPrice.toLocaleString('en-IN')}
                  </div>
                  <div className="mt-3 pt-3 border-t border-slate-100 space-y-1.5 text-xs font-mono-num">
                    <div className="flex justify-between text-slate-600">
                      <span>Midpoint Creator Rate:</span>
                      <span className="font-semibold text-[#13294B]">
                        ₹{pricingResult.recommendedRate.toLocaleString('en-IN')}
                      </span>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>Platform Fee (8%):</span>
                      <span>₹{pricingResult.platformFeeEstimate.toLocaleString('en-IN')}</span>
                    </div>
                    <div className="flex justify-between font-semibold text-[#13294B] pt-1 border-t border-slate-100">
                      <span>Estimated Total Brand Budget:</span>
                      <span>₹{pricingResult.totalBrandBudgetEstimate.toLocaleString('en-IN')}</span>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-semibold text-[#13294B] mb-1">Explanation</h3>
                  <p className="text-sm text-slate-700 leading-relaxed">
                    {pricingResult.explanation}
                  </p>
                </div>

                <ul className="space-y-1 text-xs text-slate-700 list-disc pl-4">
                  {pricingResult.factors.map((f, idx) => (
                    <li key={idx}>{f}</li>
                  ))}
                </ul>

                <p className="text-xs italic text-slate-500">
                  AI suggestions - final pricing remains at brand and creator discretion
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
