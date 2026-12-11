import React from 'react';
import { AlertTriangle, CheckCircle2, Globe, Search, Zap } from 'lucide-react';
import type { RobotsDirective, SeoConfig } from '../types/theme';
import { validateExternalUrl } from '../utils/adSecurity';

interface SeoSettingsPanelProps {
  siteName: string;
  seo: SeoConfig;
  onChange: (nextSeo: SeoConfig) => void;
}

export const SeoSettingsPanel: React.FC<SeoSettingsPanelProps> = ({
  siteName,
  seo,
  onChange,
}) => {
  const ogImageCheck = seo.ogDefaultImage.trim()
    ? validateExternalUrl(seo.ogDefaultImage)
    : null;

  return (
    <div className="space-y-5">
      {/* Live Search & Social Snippet Preview */}
      <div className="rounded-xl border border-white/10 bg-[#121216] p-5 space-y-3">
        <div className="flex items-center gap-2 text-xs font-semibold text-amber-400">
          <Search className="w-4 h-4" />
          <span>Search &amp; Open Graph Snippet Preview</span>
        </div>
        <div className="rounded-lg border border-white/10 bg-[#09090B] p-4 space-y-1">
          <div className="text-xs text-emerald-400 font-mono">
            https://yourblog.blogspot.com/
          </div>
          <div className="font-display text-base font-bold text-blue-400">
            {siteName || 'Viral Link Hub'}
          </div>
          <p className="text-xs text-zinc-400 leading-relaxed line-clamp-2">
            {seo.metaDescription || 'Curated 4K collections, trending clips, and exclusive galleries.'}
          </p>
        </div>
      </div>

      {/* Core Metadata */}
      <div className="rounded-xl border border-white/10 bg-[#121216] p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Globe className="w-4 h-4 text-amber-400" />
          <h2 className="font-display text-base font-bold text-white">
            Meta Tags &amp; Open Graph
          </h2>
        </div>

        <div className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-zinc-300 mb-1">
              Fallback Meta Description (used when Blogger post description is blank)
            </label>
            <textarea
              rows={2}
              value={seo.metaDescription}
              onChange={(e) => onChange({ ...seo, metaDescription: e.target.value })}
              maxLength={320}
              className="w-full p-3 rounded-lg bg-[#09090B] border border-white/10 text-xs text-white focus:outline-none focus:border-amber-500/70"
            />
            <div className="text-[11px] text-zinc-500 mt-1 tabular-nums">
              {seo.metaDescription.length} / 160 recommended characters
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1">
                Default Keywords (comma-separated)
              </label>
              <input
                type="text"
                value={seo.metaKeywords}
                onChange={(e) => onChange({ ...seo, metaKeywords: e.target.value })}
                className="w-full h-9 px-3 rounded-lg bg-[#09090B] border border-white/10 text-xs text-white focus:outline-none focus:border-amber-500/70"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1">
                Search Engine Robots Directive
              </label>
              <select
                value={seo.robotsDirective}
                onChange={(e) =>
                  onChange({ ...seo, robotsDirective: e.target.value as RobotsDirective })
                }
                className="w-full h-9 px-3 rounded-lg bg-[#09090B] border border-white/10 text-xs text-white focus:outline-none"
              >
                <option value="noarchive,index,follow">noarchive,index,follow (Recommended)</option>
                <option value="index,follow">index,follow</option>
                <option value="noindex,follow">noindex,follow</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1">
                Fallback Open Graph Image URL (HTTPS)
              </label>
              <input
                type="url"
                value={seo.ogDefaultImage}
                onChange={(e) => onChange({ ...seo, ogDefaultImage: e.target.value })}
                placeholder="https://your-cdn.com/og-cover.jpg"
                className="w-full h-9 px-3 rounded-lg bg-[#09090B] border border-white/10 text-xs font-mono text-white placeholder:text-zinc-600 focus:outline-none focus:border-amber-500/70"
              />
              {ogImageCheck && (
                <div
                  className={`mt-1 text-[11px] flex items-center gap-1 ${
                    ogImageCheck.valid ? 'text-emerald-400' : 'text-rose-400'
                  }`}
                >
                  {ogImageCheck.valid ? (
                    <>
                      <CheckCircle2 className="w-3 h-3 shrink-0" />
                      <span>Valid HTTPS Open Graph image</span>
                    </>
                  ) : (
                    <>
                      <AlertTriangle className="w-3 h-3 shrink-0" />
                      <span>{ogImageCheck.error}</span>
                    </>
                  )}
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1">
                Twitter / X Handle (optional)
              </label>
              <input
                type="text"
                value={seo.twitterHandle}
                onChange={(e) => onChange({ ...seo, twitterHandle: e.target.value })}
                placeholder="@yourhandle"
                className="w-full h-9 px-3 rounded-lg bg-[#09090B] border border-white/10 text-xs text-white placeholder:text-zinc-600 focus:outline-none focus:border-amber-500/70"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-300 mb-1">
              Google Site Verification Token (optional)
            </label>
            <input
              type="text"
              value={seo.googleSiteVerification}
              onChange={(e) => onChange({ ...seo, googleSiteVerification: e.target.value })}
              placeholder="Paste verification content token from Google Search Console"
              className="w-full h-9 px-3 rounded-lg bg-[#09090B] border border-white/10 text-xs font-mono text-white placeholder:text-zinc-600 focus:outline-none focus:border-amber-500/70"
            />
          </div>
        </div>
      </div>

      {/* Structured Data & Performance */}
      <div className="rounded-xl border border-white/10 bg-[#121216] p-5 space-y-3">
        <div className="flex items-center gap-2 mb-1">
          <Zap className="w-4 h-4 text-amber-400" />
          <h3 className="font-display text-sm font-bold text-white">
            Schema.org Structured Data &amp; Performance
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {(
            [
              ['enableAdultRatingMeta', 'RTA-5042 & Adult Rating Meta Tags'],
              ['enableWebSiteJsonLd', 'WebSite + SearchAction JSON-LD'],
              ['enableArticleJsonLd', 'Single Post Article JSON-LD'],
              ['enableBreadcrumbJsonLd', 'BreadcrumbList JSON-LD'],
              ['enableLazyLoading', 'Lazy Load Thumbnails & Post Media'],
            ] as const
          ).map(([key, label]) => (
            <label
              key={key}
              className="flex items-center justify-between gap-2 p-3 rounded-lg border border-white/10 bg-[#09090B] text-xs text-zinc-200 cursor-pointer select-none"
            >
              <span>{label}</span>
              <input
                type="checkbox"
                checked={seo[key]}
                onChange={(e) => onChange({ ...seo, [key]: e.target.checked })}
                className="h-4 w-4 accent-amber-500 cursor-pointer"
              />
            </label>
          ))}
        </div>
      </div>
    </div>
  );
};
