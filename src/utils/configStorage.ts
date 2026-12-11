import {
  DEFAULT_THEME_CONFIG,
  type AdPlacement,
  type PlacementAdUnit,
  type ThemeConfig,
} from '../types/theme';

const STORAGE_ACTIVE_KEY = 'velvethub_theme_config_v2';
const STORAGE_SNAPSHOTS_KEY = 'velvethub_theme_snapshots_v2';

export interface ConfigSnapshot {
  id: string;
  name: string;
  savedAt: string;
  config: ThemeConfig;
}

const VALID_ACCENTS = new Set(['gold', 'crimson', 'violet']);
const VALID_LANGS = new Set(['en', 'bn']);
const VALID_PLACEMENTS = new Set<AdPlacement>(['header', 'postTop', 'postBottom', 'sidebar', 'footer']);
const VALID_ROBOTS = new Set(['noarchive,index,follow', 'index,follow', 'noindex,follow']);

function sanitizeImportedConfig(raw: unknown): { ok: true; config: ThemeConfig } | { ok: false; error: string } {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { ok: false, error: 'Configuration JSON must be a valid object.' };
  }

  const obj = raw as Record<string, unknown>;
  const base = structuredClone(DEFAULT_THEME_CONFIG);

  if (typeof obj.siteName === 'string') base.siteName = obj.siteName.slice(0, 80);
  if (typeof obj.tagline === 'string') base.tagline = obj.tagline.slice(0, 140);
  if (typeof obj.accentId === 'string' && VALID_ACCENTS.has(obj.accentId)) {
    base.accentId = obj.accentId as ThemeConfig['accentId'];
  }
  if (typeof obj.language === 'string' && VALID_LANGS.has(obj.language)) {
    base.language = obj.language as ThemeConfig['language'];
  }
  if (typeof obj.enableAgeGate === 'boolean') base.enableAgeGate = obj.enableAgeGate;
  if (typeof obj.enableQuickExit === 'boolean') base.enableQuickExit = obj.enableQuickExit;
  if (typeof obj.quickExitUrl === 'string') base.quickExitUrl = obj.quickExitUrl.slice(0, 300);
  if (typeof obj.enableMobileDock === 'boolean') base.enableMobileDock = obj.enableMobileDock;
  if (typeof obj.preserveAdSlots === 'boolean') base.preserveAdSlots = obj.preserveAdSlots;
  if (obj.gridColumnsDesktop === 3 || obj.gridColumnsDesktop === 4) {
    base.gridColumnsDesktop = obj.gridColumnsDesktop;
  }
  if (typeof obj.showDurationBadge === 'boolean') base.showDurationBadge = obj.showDurationBadge;

  // Ads config merge
  if (obj.ads && typeof obj.ads === 'object' && !Array.isArray(obj.ads)) {
    const rawAds = obj.ads as Record<string, unknown>;
    if (typeof rawAds.globalEnabled === 'boolean') base.ads.globalEnabled = rawAds.globalEnabled;

    if (rawAds.directLink && typeof rawAds.directLink === 'object') {
      const dl = rawAds.directLink as Record<string, unknown>;
      if (typeof dl.enabled === 'boolean') base.ads.directLink.enabled = dl.enabled;
      if (typeof dl.url === 'string') base.ads.directLink.url = dl.url.slice(0, 500);
      if (typeof dl.ctaText === 'string') base.ads.directLink.ctaText = dl.ctaText.slice(0, 80);
      if (Array.isArray(dl.placements)) {
        base.ads.directLink.placements = dl.placements.filter(
          (p): p is AdPlacement => typeof p === 'string' && VALID_PLACEMENTS.has(p as AdPlacement)
        );
      }
    }

    if (rawAds.popunder && typeof rawAds.popunder === 'object') {
      const pop = rawAds.popunder as Record<string, unknown>;
      if (typeof pop.enabled === 'boolean') base.ads.popunder.enabled = pop.enabled;
      if (typeof pop.codeOrUrl === 'string') base.ads.popunder.codeOrUrl = pop.codeOrUrl.slice(0, 4000);
    }

    if (rawAds.socialBar && typeof rawAds.socialBar === 'object') {
      const sb = rawAds.socialBar as Record<string, unknown>;
      if (typeof sb.enabled === 'boolean') base.ads.socialBar.enabled = sb.enabled;
      if (typeof sb.codeOrUrl === 'string') base.ads.socialBar.codeOrUrl = sb.codeOrUrl.slice(0, 4000);
    }

    if (Array.isArray(rawAds.units)) {
      const parsedUnits: PlacementAdUnit[] = [];
      rawAds.units.slice(0, 20).forEach((u, index) => {
        if (!u || typeof u !== 'object') return;
        const unit = u as Record<string, unknown>;
        const type = unit.type === 'native' ? 'native' : 'banner';
        const placement =
          typeof unit.placement === 'string' && VALID_PLACEMENTS.has(unit.placement as AdPlacement)
            ? (unit.placement as AdPlacement)
            : 'sidebar';
        parsedUnits.push({
          id: typeof unit.id === 'string' && unit.id ? unit.id.slice(0, 64) : `unit-${index + 1}`,
          name: typeof unit.name === 'string' ? unit.name.slice(0, 80) : `Ad Unit ${index + 1}`,
          type,
          enabled: Boolean(unit.enabled),
          placement,
          sizeLabel: typeof unit.sizeLabel === 'string' ? unit.sizeLabel.slice(0, 32) : 'Responsive',
          code: typeof unit.code === 'string' ? unit.code.slice(0, 6000) : '',
        });
      });
      if (parsedUnits.length > 0) {
        base.ads.units = parsedUnits;
      }
    }
  }

  // SEO config merge
  if (obj.seo && typeof obj.seo === 'object' && !Array.isArray(obj.seo)) {
    const rawSeo = obj.seo as Record<string, unknown>;
    if (typeof rawSeo.metaDescription === 'string') base.seo.metaDescription = rawSeo.metaDescription.slice(0, 320);
    if (typeof rawSeo.metaKeywords === 'string') base.seo.metaKeywords = rawSeo.metaKeywords.slice(0, 300);
    if (typeof rawSeo.robotsDirective === 'string' && VALID_ROBOTS.has(rawSeo.robotsDirective)) {
      base.seo.robotsDirective = rawSeo.robotsDirective as ThemeConfig['seo']['robotsDirective'];
    }
    if (typeof rawSeo.ogDefaultImage === 'string') base.seo.ogDefaultImage = rawSeo.ogDefaultImage.slice(0, 500);
    if (typeof rawSeo.twitterHandle === 'string') base.seo.twitterHandle = rawSeo.twitterHandle.slice(0, 60);
    if (typeof rawSeo.googleSiteVerification === 'string') {
      base.seo.googleSiteVerification = rawSeo.googleSiteVerification.slice(0, 120);
    }
    if (typeof rawSeo.enableAdultRatingMeta === 'boolean') base.seo.enableAdultRatingMeta = rawSeo.enableAdultRatingMeta;
    if (typeof rawSeo.enableWebSiteJsonLd === 'boolean') base.seo.enableWebSiteJsonLd = rawSeo.enableWebSiteJsonLd;
    if (typeof rawSeo.enableArticleJsonLd === 'boolean') base.seo.enableArticleJsonLd = rawSeo.enableArticleJsonLd;
    if (typeof rawSeo.enableBreadcrumbJsonLd === 'boolean') {
      base.seo.enableBreadcrumbJsonLd = rawSeo.enableBreadcrumbJsonLd;
    }
    if (typeof rawSeo.enableLazyLoading === 'boolean') base.seo.enableLazyLoading = rawSeo.enableLazyLoading;
  }

  return { ok: true, config: base };
}

export function loadActiveConfig(): ThemeConfig {
  try {
    const raw = localStorage.getItem(STORAGE_ACTIVE_KEY);
    if (!raw) return structuredClone(DEFAULT_THEME_CONFIG);
    const parsed = JSON.parse(raw);
    const sanitized = sanitizeImportedConfig(parsed);
    return sanitized.ok ? sanitized.config : structuredClone(DEFAULT_THEME_CONFIG);
  } catch {
    return structuredClone(DEFAULT_THEME_CONFIG);
  }
}

export function saveActiveConfig(config: ThemeConfig): void {
  try {
    localStorage.setItem(STORAGE_ACTIVE_KEY, JSON.stringify(config));
  } catch {
    // Ignore storage quota errors
  }
}

export function listSnapshots(): ConfigSnapshot[] {
  try {
    const raw = localStorage.getItem(STORAGE_SNAPSHOTS_KEY);
    if (!raw) return [];
    const arr = JSON.parse(raw);
    if (!Array.isArray(arr)) return [];
    return arr.filter(
      (item): item is ConfigSnapshot =>
        Boolean(item && typeof item.id === 'string' && typeof item.name === 'string' && item.config)
    );
  } catch {
    return [];
  }
}

export function saveSnapshot(name: string, config: ThemeConfig): ConfigSnapshot[] {
  const existing = listSnapshots();
  const next: ConfigSnapshot[] = [
    {
      id: `snap-${Date.now()}`,
      name: name.trim() || `Snapshot ${new Date().toLocaleTimeString()}`,
      savedAt: new Date().toISOString(),
      config: structuredClone(config),
    },
    ...existing,
  ].slice(0, 12);

  try {
    localStorage.setItem(STORAGE_SNAPSHOTS_KEY, JSON.stringify(next));
  } catch {
    // Ignore quota errors
  }
  return next;
}

export function deleteSnapshot(id: string): ConfigSnapshot[] {
  const next = listSnapshots().filter((s) => s.id !== id);
  try {
    localStorage.setItem(STORAGE_SNAPSHOTS_KEY, JSON.stringify(next));
  } catch {
    // Ignore
  }
  return next;
}

export function parseImportedConfigJson(
  jsonText: string
): { ok: true; config: ThemeConfig } | { ok: false; error: string } {
  try {
    const parsed = JSON.parse(jsonText);
    return sanitizeImportedConfig(parsed);
  } catch (e) {
    return {
      ok: false,
      error: e instanceof Error ? `Invalid JSON: ${e.message}` : 'Invalid JSON format.',
    };
  }
}
