/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  Monitor,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  X,
} from 'lucide-react';
import { AdManagerPanel } from './components/AdManagerPanel';
import { AuditPanel } from './components/AuditPanel';
import { ConfigBackupSection } from './components/ConfigBackupSection';
import { SeoSettingsPanel } from './components/SeoSettingsPanel';
import { ThemePreview } from './components/ThemePreview';
import { XmlCodeView } from './components/XmlCodeView';
import { generateBloggerThemeXml } from './templates/bloggerXmlGenerator';
import {
  ACCENT_PRESETS,
  type AccentPresetId,
  type ThemeConfig,
  type ThemeLanguage,
} from './types/theme';
import { loadActiveConfig, saveActiveConfig } from './utils/configStorage';
import { validateBloggerXml, type XmlValidationReport } from './utils/xmlValidator';

type ActiveTab = 'preview' | 'single' | 'ads' | 'seo' | 'xml' | 'audit';

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('preview');
  const [deviceMode, setDeviceMode] = useState<'desktop' | 'mobile'>('desktop');
  const [showAgeGatePreview, setShowAgeGatePreview] = useState<boolean>(false);
  const [copiedQuick, setCopiedQuick] = useState<boolean>(false);
  const [blockedReport, setBlockedReport] = useState<XmlValidationReport | null>(null);

  const [config, setConfig] = useState<ThemeConfig>(() => loadActiveConfig());

  useEffect(() => {
    saveActiveConfig(config);
  }, [config]);

  const xmlOutput = useMemo(() => generateBloggerThemeXml(config), [config]);
  const validationReport = useMemo(
    () => validateBloggerXml(xmlOutput, config),
    [xmlOutput, config]
  );

  const handleDownloadXml = () => {
    const report = validateBloggerXml(xmlOutput, config);
    if (!report.valid) {
      setBlockedReport(report);
      return;
    }

    const blob = new Blob([xmlOutput], { type: 'application/xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const slug = (config.siteName || 'viral-link-hub')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    link.href = url;
    link.download = `${slug || 'blogger'}-pro-theme.xml`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleQuickCopy = async () => {
    try {
      await navigator.clipboard.writeText(xmlOutput);
      setCopiedQuick(true);
      setTimeout(() => setCopiedQuick(false), 2000);
    } catch {
      // Fallback ignored
    }
  };

  const updateConfig = <K extends keyof ThemeConfig>(key: K, value: ThemeConfig[K]) => {
    setConfig((prev) => ({ ...prev, [key]: value }));
  };

  const navTabs: { id: ActiveTab; label: string }[] = [
    { id: 'preview', label: 'Live Preview' },
    { id: 'single', label: 'Single Post' },
    { id: 'ads', label: 'Ad Manager' },
    { id: 'seo', label: 'SEO & Meta' },
    { id: 'xml', label: 'XML Code' },
    { id: 'audit', label: 'Audit & Fixes' },
  ];

  return (
    <div className="min-h-screen bg-[#09090B] text-zinc-100 flex flex-col">
      {/* 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#09090B]/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-6 px-6">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('preview');
            }}
            className="font-display text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0"
          >
            VelvetHub Studio
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
            {navTabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  activeTab === tab.id
                    ? 'text-white underline underline-offset-8 decoration-amber-400'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handleDownloadXml}
              className="inline-flex items-center gap-2 rounded-lg bg-amber-500 px-4 py-2 text-xs font-bold text-zinc-950 hover:bg-amber-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download XML</span>
            </button>
          </div>
        </div>

        {/* Mobile Tab Strip */}
        <div className="flex md:hidden items-center gap-4 px-4 py-2 border-t border-white/10 overflow-x-auto text-xs font-medium">
          {navTabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`whitespace-nowrap shrink-0 py-1 cursor-pointer ${
                activeTab === tab.id ? 'text-amber-400 font-semibold' : 'text-zinc-400'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </header>

      {/* Pre-Download Validation Error Modal */}
      {blockedReport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-xl border border-rose-500/40 bg-[#121216] p-6 shadow-2xl space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <ShieldAlert className="w-5 h-5 text-rose-400 shrink-0" />
                <div>
                  <h2 className="font-display text-base font-bold text-white">
                    Pre-Download XML Validation Blocked Export
                  </h2>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    Resolve the {blockedReport.errors.length} error
                    {blockedReport.errors.length === 1 ? '' : 's'} below so your Blogger XML imports cleanly.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setBlockedReport(null)}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/5 cursor-pointer"
                aria-label="Close validation modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="max-h-60 overflow-y-auto space-y-2 rounded-lg border border-rose-500/20 bg-[#09090B] p-3">
              {blockedReport.errors.map((err, idx) => (
                <div key={`${err.code}-${idx}`} className="text-xs text-rose-200 leading-relaxed">
                  <span className="font-mono font-semibold text-rose-400">{err.code}:</span>{' '}
                  {err.message}
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  setBlockedReport(null);
                  setActiveTab('ads');
                }}
                className="h-9 px-3 rounded-lg border border-white/15 bg-[#1A1A22] text-xs font-semibold text-zinc-200 hover:text-white cursor-pointer"
              >
                Open Ad Manager
              </button>
              <button
                type="button"
                onClick={() => {
                  setBlockedReport(null);
                  setActiveTab('seo');
                }}
                className="h-9 px-3 rounded-lg border border-white/15 bg-[#1A1A22] text-xs font-semibold text-zinc-200 hover:text-white cursor-pointer"
              >
                Open SEO &amp; Meta
              </button>
              <button
                type="button"
                onClick={() => {
                  setBlockedReport(null);
                  setActiveTab('xml');
                }}
                className="h-9 px-4 rounded-lg bg-amber-500 text-xs font-bold text-zinc-950 hover:bg-amber-400 cursor-pointer"
              >
                Inspect XML Report
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Studio Workspace */}
      <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 sm:px-6 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-[296px_minmax(0,1fr)] gap-6 items-start">
          {/* Left Customizer Sidebar */}
          <aside className="rounded-xl border border-white/10 bg-[#121216] p-5 space-y-5 lg:sticky lg:top-22">
            <div>
              <h1 className="font-display text-base font-bold text-white">Theme Configuration</h1>
              <p className="text-xs text-zinc-400 mt-1">
                Customize your Blogger XML template and test the live preview before exporting.
              </p>
            </div>

            <div className="space-y-3 pt-2 border-t border-white/10">
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1.5" htmlFor="siteName">
                  Blog / Brand Name
                </label>
                <input
                  id="siteName"
                  type="text"
                  value={config.siteName}
                  onChange={(e) => updateConfig('siteName', e.target.value)}
                  className="w-full h-9 px-3 rounded-lg bg-[#09090B] border border-white/10 text-sm text-white focus:outline-none focus:border-amber-500/70"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1.5" htmlFor="tagline">
                  Homepage Section Heading
                </label>
                <input
                  id="tagline"
                  type="text"
                  value={config.tagline}
                  onChange={(e) => updateConfig('tagline', e.target.value)}
                  className="w-full h-9 px-3 rounded-lg bg-[#09090B] border border-white/10 text-sm text-white focus:outline-none focus:border-amber-500/70"
                />
              </div>

              {config.enableQuickExit && (
                <div>
                  <label
                    className="block text-xs font-medium text-zinc-300 mb-1.5"
                    htmlFor="quickExitUrl"
                  >
                    Safe Exit Redirect URL (HTTPS)
                  </label>
                  <input
                    id="quickExitUrl"
                    type="url"
                    value={config.quickExitUrl}
                    onChange={(e) => updateConfig('quickExitUrl', e.target.value)}
                    placeholder="https://www.google.com"
                    className="w-full h-9 px-3 rounded-lg bg-[#09090B] border border-white/10 text-xs font-mono text-white focus:outline-none focus:border-amber-500/70"
                  />
                </div>
              )}
            </div>

            {/* Accent Color Presets */}
            <div className="space-y-2 pt-2 border-t border-white/10">
              <div className="text-xs font-medium text-zinc-300">Accent Color</div>
              <div className="grid grid-cols-3 gap-2">
                {(Object.keys(ACCENT_PRESETS) as AccentPresetId[]).map((presetKey) => {
                  const preset = ACCENT_PRESETS[presetKey];
                  const active = config.accentId === presetKey;
                  return (
                    <button
                      key={presetKey}
                      type="button"
                      onClick={() => updateConfig('accentId', presetKey)}
                      className={`flex flex-col items-center gap-1.5 p-2 rounded-lg border text-[11px] font-medium transition-colors cursor-pointer ${
                        active
                          ? 'border-white/40 bg-white/10 text-white'
                          : 'border-white/10 bg-[#09090B] text-zinc-400 hover:border-white/20'
                      }`}
                    >
                      <span
                        className="w-5 h-5 rounded-full"
                        style={{ backgroundColor: preset.primary }}
                      />
                      <span className="truncate w-full text-center">
                        {preset.id === 'gold' ? 'Amber' : preset.id === 'crimson' ? 'Crimson' : 'Violet'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Language & Columns */}
            <div className="grid grid-cols-2 gap-3 pt-2 border-t border-white/10">
              <div>
                <div className="text-xs font-medium text-zinc-300 mb-1.5">UI Language</div>
                <div className="flex rounded-lg bg-[#09090B] p-1 border border-white/10">
                  {(
                    [
                      ['en', 'EN'],
                      ['bn', 'BN'],
                    ] as [ThemeLanguage, string][]
                  ).map(([code, label]) => (
                    <button
                      key={code}
                      type="button"
                      onClick={() => updateConfig('language', code)}
                      className={`flex-1 py-1 rounded text-xs font-semibold transition-colors cursor-pointer ${
                        config.language === code ? 'bg-zinc-800 text-white' : 'text-zinc-500 hover:text-zinc-300'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="text-xs font-medium text-zinc-300 mb-1.5">Desktop Grid</div>
                <div className="flex rounded-lg bg-[#09090B] p-1 border border-white/10">
                  {([3, 4] as const).map((cols) => (
                    <button
                      key={cols}
                      type="button"
                      onClick={() => updateConfig('gridColumnsDesktop', cols)}
                      className={`flex-1 py-1 rounded text-xs font-semibold transition-colors cursor-pointer ${
                        config.gridColumnsDesktop === cols
                          ? 'bg-zinc-800 text-white'
                          : 'text-zinc-500 hover:text-zinc-300'
                      }`}
                    >
                      {cols} Cols
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Feature Switches */}
            <div className="space-y-2.5 pt-2 border-t border-white/10">
              <div className="text-xs font-medium text-zinc-300">Portal Features</div>
              {(
                [
                  ['enableAgeGate', '18+ Age Verification Gate'],
                  ['enableQuickExit', 'Safe Exit & Discreet Blur'],
                  ['enableMobileDock', 'Mobile Bottom Sticky Dock'],
                  ['preserveAdSlots', 'Keep Legacy Ad Widget Slots'],
                  ['showDurationBadge', 'Show HD / Watch Badges'],
                ] as const
              ).map(([key, label]) => (
                <label
                  key={key}
                  className="flex items-center justify-between gap-2 text-xs text-zinc-300 cursor-pointer select-none py-0.5"
                >
                  <span>{label}</span>
                  <input
                    type="checkbox"
                    checked={config[key]}
                    onChange={(e) => updateConfig(key, e.target.checked)}
                    className="h-4 w-4 accent-amber-500 rounded cursor-pointer"
                  />
                </label>
              ))}
            </div>

            {config.enableAgeGate && (
              <button
                type="button"
                onClick={() => {
                  setActiveTab('preview');
                  setShowAgeGatePreview(true);
                }}
                className="w-full h-9 rounded-lg border border-white/15 bg-[#1A1A22] text-xs font-semibold text-zinc-200 hover:border-amber-500/60 hover:text-white inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4 text-amber-400" />
                <span>Test 18+ Age Gate Modal</span>
              </button>
            )}

            <ConfigBackupSection config={config} onApplyConfig={setConfig} />
          </aside>

          {/* Right Stage */}
          <section className="min-w-0 space-y-4">
            {/* Workspace Toolbar */}
            {(activeTab === 'preview' || activeTab === 'single') && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#121216] px-4 py-2.5">
                <div className="flex items-center gap-1 bg-[#09090B] p-1 rounded-lg border border-white/10">
                  <button
                    type="button"
                    onClick={() => setDeviceMode('desktop')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                      deviceMode === 'desktop' ? 'bg-zinc-800 text-white' : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    <Monitor className="w-3.5 h-3.5" />
                    <span>Desktop</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeviceMode('mobile')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                      deviceMode === 'mobile' ? 'bg-zinc-800 text-white' : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    <Smartphone className="w-3.5 h-3.5" />
                    <span>Mobile</span>
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleQuickCopy}
                    className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-white/10 bg-[#1A1A22] text-xs font-medium text-zinc-200 hover:border-white/25 cursor-pointer"
                  >
                    {copiedQuick ? (
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    <span>{copiedQuick ? 'Copied XML' : 'Copy Blogger XML'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('xml')}
                    className="inline-flex items-center h-8 px-3 rounded-lg border border-white/10 text-xs font-medium text-zinc-400 hover:text-white cursor-pointer"
                  >
                    Inspect XML
                  </button>
                </div>
              </div>
            )}

            {(activeTab === 'preview' || activeTab === 'single') && (
              <ThemePreview
                config={config}
                deviceMode={deviceMode}
                previewRoute={activeTab === 'single' ? 'single' : 'home'}
                onRouteChange={(route) => setActiveTab(route === 'single' ? 'single' : 'preview')}
                showAgeGatePreview={showAgeGatePreview}
                onDismissAgeGate={() => setShowAgeGatePreview(false)}
              />
            )}

            {activeTab === 'ads' && (
              <AdManagerPanel
                ads={config.ads}
                onChange={(nextAds) => updateConfig('ads', nextAds)}
              />
            )}

            {activeTab === 'seo' && (
              <SeoSettingsPanel
                siteName={config.siteName}
                seo={config.seo}
                onChange={(nextSeo) => updateConfig('seo', nextSeo)}
              />
            )}

            {activeTab === 'xml' && (
              <XmlCodeView
                xmlCode={xmlOutput}
                siteName={config.siteName}
                validationReport={validationReport}
                onDownload={handleDownloadXml}
              />
            )}

            {activeTab === 'audit' && <AuditPanel />}
          </section>
        </div>
      </main>
    </div>
  );
}

