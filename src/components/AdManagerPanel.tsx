import React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  Layers,
  Plus,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import {
  AD_PLACEMENT_LABELS,
  type AdPlacement,
  type AdsConfig,
  type PlacementAdUnit,
} from '../types/theme';
import {
  analyzeAdDuplicates,
  getActivePlacementsSummary,
  validateAndSanitizeAdUnit,
} from '../utils/adSecurity';

interface AdManagerPanelProps {
  ads: AdsConfig;
  onChange: (nextAds: AdsConfig) => void;
}

const ALL_PLACEMENTS: AdPlacement[] = ['header', 'postTop', 'postBottom', 'sidebar', 'footer'];

export const AdManagerPanel: React.FC<AdManagerPanelProps> = ({ ads, onChange }) => {
  const duplicateReport = analyzeAdDuplicates(ads);
  const placementCounts = getActivePlacementsSummary(ads);

  const directLinkValidation =
    ads.directLink.enabled && ads.directLink.url.trim()
      ? validateAndSanitizeAdUnit(ads.directLink.url, 'directLink')
      : null;

  const popunderValidation =
    ads.popunder.enabled && ads.popunder.codeOrUrl.trim()
      ? validateAndSanitizeAdUnit(ads.popunder.codeOrUrl, 'popunder')
      : null;

  const socialBarValidation =
    ads.socialBar.enabled && ads.socialBar.codeOrUrl.trim()
      ? validateAndSanitizeAdUnit(ads.socialBar.codeOrUrl, 'socialBar')
      : null;

  const toggleDirectLinkPlacement = (placement: AdPlacement) => {
    const exists = ads.directLink.placements.includes(placement);
    const nextPlacements = exists
      ? ads.directLink.placements.filter((p) => p !== placement)
      : [...ads.directLink.placements, placement];
    onChange({
      ...ads,
      directLink: { ...ads.directLink, placements: nextPlacements },
    });
  };

  const updateUnit = (id: string, patch: Partial<PlacementAdUnit>) => {
    onChange({
      ...ads,
      units: ads.units.map((u) => (u.id === id ? { ...u, ...patch } : u)),
    });
  };

  const addUnit = (type: 'banner' | 'native') => {
    const newUnit: PlacementAdUnit = {
      id: `${type}-${Date.now()}`,
      name: type === 'banner' ? 'Custom Adsterra Banner' : 'Custom Adsterra Native Ad',
      type,
      enabled: true,
      placement: type === 'banner' ? 'postTop' : 'postBottom',
      sizeLabel: type === 'banner' ? '728x90' : 'Responsive',
      code: '',
    };
    onChange({
      ...ads,
      units: [...ads.units, newUnit],
    });
  };

  const removeUnit = (id: string) => {
    onChange({
      ...ads,
      units: ads.units.filter((u) => u.id !== id),
    });
  };

  return (
    <div className="space-y-5">
      {/* Global Control & Placement Overview */}
      <div className="rounded-xl border border-white/10 bg-[#121216] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-bold text-white">Adsterra &amp; Monetization Manager</h2>
            <p className="text-xs text-zinc-400 mt-0.5">
              Configure Adsterra Direct Link, Popunder, Social Bar, Banner, and Native units with strict HTTPS validation and automatic duplicate-script prevention.
            </p>
          </div>
          <label className="inline-flex items-center gap-2.5 px-3.5 py-2 rounded-lg border border-white/10 bg-[#09090B] text-xs font-semibold text-zinc-200 cursor-pointer select-none">
            <span>Global Ads Enabled</span>
            <input
              type="checkbox"
              checked={ads.globalEnabled}
              onChange={(e) => onChange({ ...ads, globalEnabled: e.target.checked })}
              className="h-4 w-4 accent-amber-500 cursor-pointer"
            />
          </label>
        </div>

        {/* Placement Summary Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 pt-2 border-t border-white/10">
          {ALL_PLACEMENTS.map((placement) => (
            <div
              key={placement}
              className="rounded-lg border border-white/10 bg-[#09090B] px-3 py-2 flex items-center justify-between text-xs"
            >
              <span className="text-zinc-400">{AD_PLACEMENT_LABELS[placement]}</span>
              <span className="font-mono font-semibold text-white tabular-nums">
                {placementCounts[placement]}
              </span>
            </div>
          ))}
        </div>

        {/* Security & Deduplication Status */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-xs">
          <div className="flex items-center gap-2 text-emerald-400">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>
              HTTPS-only URL checks · Safe XML CDATA serialization · Blocks eval &amp; document.write
            </span>
          </div>
          <div className="text-zinc-400 font-mono tabular-nums">
            {duplicateReport.uniqueScripts} unique script(s)
            {duplicateReport.duplicates.length > 0 &&
              ` · ${duplicateReport.duplicates.length} duplicate(s) auto-deduplicated`}
          </div>
        </div>

        {duplicateReport.duplicates.length > 0 && (
          <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200 space-y-1">
            <div className="font-semibold flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
              <span>Duplicate Script URLs Detected (Auto-Deduplicated in XML)</span>
            </div>
            {duplicateReport.duplicates.map((dup) => (
              <div key={dup.url} className="text-[11px] text-amber-200/80 font-mono break-all">
                {dup.url} — found in {dup.sources.join(', ')}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 1. Adsterra Direct Link */}
      <div className="rounded-xl border border-white/10 bg-[#121216] p-5 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <ExternalLink className="w-4 h-4 text-amber-400 shrink-0" />
            <div>
              <h3 className="font-display text-sm font-bold text-white">Direct Link CTA</h3>
              <p className="text-xs text-zinc-400">
                Renders a high-contrast sponsored button across selected placements.
              </p>
            </div>
          </div>
          <label className="inline-flex items-center gap-2 text-xs font-medium text-zinc-300 cursor-pointer">
            <span>Enabled</span>
            <input
              type="checkbox"
              checked={ads.directLink.enabled}
              onChange={(e) =>
                onChange({
                  ...ads,
                  directLink: { ...ads.directLink, enabled: e.target.checked },
                })
              }
              className="h-4 w-4 accent-amber-500 cursor-pointer"
            />
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-zinc-300 mb-1">
              Adsterra Direct Link URL (HTTPS)
            </label>
            <input
              type="url"
              value={ads.directLink.url}
              onChange={(e) =>
                onChange({
                  ...ads,
                  directLink: { ...ads.directLink, url: e.target.value },
                })
              }
              placeholder="https://your-adsterra-direct-link.com/..."
              className="w-full h-9 px-3 rounded-lg bg-[#09090B] border border-white/10 text-xs text-white font-mono placeholder:text-zinc-600 focus:outline-none focus:border-amber-500/70"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-zinc-300 mb-1">
              Button Label Text
            </label>
            <input
              type="text"
              value={ads.directLink.ctaText}
              onChange={(e) =>
                onChange({
                  ...ads,
                  directLink: { ...ads.directLink, ctaText: e.target.value },
                })
              }
              placeholder="Watch Full HD Stream"
              className="w-full h-9 px-3 rounded-lg bg-[#09090B] border border-white/10 text-xs text-white focus:outline-none focus:border-amber-500/70"
            />
          </div>
        </div>

        <div>
          <div className="text-xs font-medium text-zinc-300 mb-2">Active Placements</div>
          <div className="flex flex-wrap gap-2">
            {ALL_PLACEMENTS.map((p) => {
              const active = ads.directLink.placements.includes(p);
              return (
                <button
                  key={p}
                  type="button"
                  onClick={() => toggleDirectLinkPlacement(p)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                    active
                      ? 'border-amber-500/60 bg-amber-500/15 text-amber-200'
                      : 'border-white/10 bg-[#09090B] text-zinc-400 hover:text-white'
                  }`}
                >
                  {AD_PLACEMENT_LABELS[p]}
                </button>
              );
            })}
          </div>
        </div>

        {directLinkValidation && (
          <div
            className={`text-xs flex items-center gap-1.5 ${
              directLinkValidation.valid ? 'text-emerald-400' : 'text-rose-400'
            }`}
          >
            {directLinkValidation.valid ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                <span>Valid HTTPS Direct Link ready for export.</span>
              </>
            ) : (
              <>
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                <span>{directLinkValidation.errors.join(' ')}</span>
              </>
            )}
          </div>
        )}
      </div>

      {/* 2. Popunder & Social Bar (Global Scripts) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Popunder */}
        <div className="rounded-xl border border-white/10 bg-[#121216] p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-sm font-bold text-white">Popunder Script</h3>
              <p className="text-xs text-zinc-400">Injected once before &lt;/body&gt;</p>
            </div>
            <label className="inline-flex items-center gap-2 text-xs font-medium text-zinc-300 cursor-pointer">
              <span>Enabled</span>
              <input
                type="checkbox"
                checked={ads.popunder.enabled}
                onChange={(e) =>
                  onChange({
                    ...ads,
                    popunder: { ...ads.popunder, enabled: e.target.checked },
                  })
                }
                className="h-4 w-4 accent-amber-500 cursor-pointer"
              />
            </label>
          </div>
          <textarea
            rows={3}
            value={ads.popunder.codeOrUrl}
            onChange={(e) =>
              onChange({
                ...ads,
                popunder: { ...ads.popunder, codeOrUrl: e.target.value },
              })
            }
            placeholder="Paste Adsterra Popunder <script src='https://...'> or direct https:// script URL"
            className="w-full p-3 rounded-lg bg-[#09090B] border border-white/10 text-xs font-mono text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:border-amber-500/70"
          />
          {popunderValidation && (
            <div
              className={`text-xs flex items-center gap-1.5 ${
                popunderValidation.valid ? 'text-emerald-400' : 'text-rose-400'
              }`}
            >
              {popunderValidation.valid ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  <span>Popunder script validated ({popunderValidation.scriptUrls.length} external script).</span>
                </>
              ) : (
                <>
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                  <span>{popunderValidation.errors.join(' ')}</span>
                </>
              )}
            </div>
          )}
        </div>

        {/* Social Bar */}
        <div className="rounded-xl border border-white/10 bg-[#121216] p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-sm font-bold text-white">Social Bar Script</h3>
              <p className="text-xs text-zinc-400">Injected once before &lt;/body&gt;</p>
            </div>
            <label className="inline-flex items-center gap-2 text-xs font-medium text-zinc-300 cursor-pointer">
              <span>Enabled</span>
              <input
                type="checkbox"
                checked={ads.socialBar.enabled}
                onChange={(e) =>
                  onChange({
                    ...ads,
                    socialBar: { ...ads.socialBar, enabled: e.target.checked },
                  })
                }
                className="h-4 w-4 accent-amber-500 cursor-pointer"
              />
            </label>
          </div>
          <textarea
            rows={3}
            value={ads.socialBar.codeOrUrl}
            onChange={(e) =>
              onChange({
                ...ads,
                socialBar: { ...ads.socialBar, codeOrUrl: e.target.value },
              })
            }
            placeholder="Paste Adsterra Social Bar <script src='https://...'> or direct https:// script URL"
            className="w-full p-3 rounded-lg bg-[#09090B] border border-white/10 text-xs font-mono text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:border-amber-500/70"
          />
          {socialBarValidation && (
            <div
              className={`text-xs flex items-center gap-1.5 ${
                socialBarValidation.valid ? 'text-emerald-400' : 'text-rose-400'
              }`}
            >
              {socialBarValidation.valid ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  <span>Social Bar script validated ({socialBarValidation.scriptUrls.length} external script).</span>
                </>
              ) : (
                <>
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                  <span>{socialBarValidation.errors.join(' ')}</span>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {/* 3. Banner & Native Ad Placements */}
      <div className="rounded-xl border border-white/10 bg-[#121216] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-amber-400 shrink-0" />
            <div>
              <h3 className="font-display text-sm font-bold text-white">Banner &amp; Native Ad Units</h3>
              <p className="text-xs text-zinc-400">
                Assign Banner (728x90, 300x250, 320x50) and Native Ad codes to Header, Post Top, Post Bottom, Sidebar, or Footer.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => addUnit('banner')}
              className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-white/15 bg-[#1A1A22] text-xs font-semibold text-zinc-100 hover:border-amber-500/60 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Banner</span>
            </button>
            <button
              type="button"
              onClick={() => addUnit('native')}
              className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-white/15 bg-[#1A1A22] text-xs font-semibold text-zinc-100 hover:border-amber-500/60 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Native Ad</span>
            </button>
          </div>
        </div>

        <div className="space-y-4">
          {ads.units.map((unit) => {
            const check =
              unit.enabled && unit.code.trim()
                ? validateAndSanitizeAdUnit(unit.code, unit.type)
                : null;
            return (
              <div
                key={unit.id}
                className="rounded-xl border border-white/10 bg-[#09090B] p-4 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2.5 flex-1 min-w-[200px]">
                    <input
                      type="text"
                      value={unit.name}
                      onChange={(e) => updateUnit(unit.id, { name: e.target.value })}
                      className="h-8 px-2.5 rounded-md bg-[#121216] border border-white/10 text-xs font-semibold text-white focus:outline-none focus:border-amber-500/70"
                    />
                    <span className="text-[11px] font-medium text-zinc-400">
                      {unit.type === 'banner' ? 'Banner Ad' : 'Native Ad'}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <select
                      value={unit.placement}
                      onChange={(e) =>
                        updateUnit(unit.id, { placement: e.target.value as AdPlacement })
                      }
                      className="h-8 px-2.5 rounded-md bg-[#121216] border border-white/10 text-xs text-zinc-200 focus:outline-none"
                      aria-label="Ad placement"
                    >
                      {ALL_PLACEMENTS.map((p) => (
                        <option key={p} value={p}>
                          Placement: {AD_PLACEMENT_LABELS[p]}
                        </option>
                      ))}
                    </select>

                    <input
                      type="text"
                      value={unit.sizeLabel}
                      onChange={(e) => updateUnit(unit.id, { sizeLabel: e.target.value })}
                      placeholder="728x90"
                      className="w-24 h-8 px-2.5 rounded-md bg-[#121216] border border-white/10 text-xs font-mono text-zinc-300 focus:outline-none"
                    />

                    <label className="inline-flex items-center gap-1.5 text-xs text-zinc-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={unit.enabled}
                        onChange={(e) => updateUnit(unit.id, { enabled: e.target.checked })}
                        className="h-4 w-4 accent-amber-500 cursor-pointer"
                      />
                      <span>Active</span>
                    </label>

                    <button
                      type="button"
                      onClick={() => removeUnit(unit.id)}
                      className="p-1.5 rounded-md text-zinc-500 hover:text-rose-400 hover:bg-white/5 cursor-pointer"
                      title="Remove ad unit"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <textarea
                  rows={3}
                  value={unit.code}
                  onChange={(e) => updateUnit(unit.id, { code: e.target.value })}
                  placeholder={
                    unit.type === 'banner'
                      ? "Paste Adsterra Banner <script> code (e.g., atOptions + invoke.js) or https:// script URL"
                      : "Paste Adsterra Native Ad <script async='async' src='https://...'> and <div id='container-...'></div>"
                  }
                  className="w-full p-3 rounded-lg bg-[#121216] border border-white/10 text-xs font-mono text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:border-amber-500/70"
                />

                {check && (
                  <div
                    className={`text-xs flex items-center gap-1.5 ${
                      check.valid ? 'text-emerald-400' : 'text-rose-400'
                    }`}
                  >
                    {check.valid ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                        <span>
                          XML-safe ad code verified ({check.scriptUrls.length} HTTPS script URL
                          {check.scriptUrls.length === 1 ? '' : 's'}).
                        </span>
                      </>
                    ) : (
                      <>
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                        <span>{check.errors.join(' ')}</span>
                      </>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
