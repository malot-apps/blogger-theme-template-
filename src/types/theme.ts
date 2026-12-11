export type AccentPresetId = 'gold' | 'crimson' | 'violet';

export type ThemeLanguage = 'en' | 'bn';

export type AdPlacement = 'header' | 'postTop' | 'postBottom' | 'sidebar' | 'footer';

export type AdUnitType = 'directLink' | 'popunder' | 'socialBar' | 'banner' | 'native';

export type RobotsDirective = 'noarchive,index,follow' | 'index,follow' | 'noindex,follow';

export interface AccentPreset {
  id: AccentPresetId;
  name: string;
  primary: string;
  primaryHover: string;
  softBg: string;
  description: string;
}

export interface DirectLinkAdConfig {
  enabled: boolean;
  url: string;
  ctaText: string;
  placements: AdPlacement[];
}

export interface ScriptAdConfig {
  enabled: boolean;
  codeOrUrl: string;
}

export interface PlacementAdUnit {
  id: string;
  name: string;
  type: 'banner' | 'native';
  enabled: boolean;
  placement: AdPlacement;
  sizeLabel: string;
  code: string;
}

export interface AdsConfig {
  globalEnabled: boolean;
  directLink: DirectLinkAdConfig;
  popunder: ScriptAdConfig;
  socialBar: ScriptAdConfig;
  units: PlacementAdUnit[];
}

export interface SeoConfig {
  metaDescription: string;
  metaKeywords: string;
  robotsDirective: RobotsDirective;
  ogDefaultImage: string;
  twitterHandle: string;
  googleSiteVerification: string;
  enableAdultRatingMeta: boolean;
  enableWebSiteJsonLd: boolean;
  enableArticleJsonLd: boolean;
  enableBreadcrumbJsonLd: boolean;
  enableLazyLoading: boolean;
}

export interface ThemeConfig {
  version: number;
  siteName: string;
  tagline: string;
  accentId: AccentPresetId;
  language: ThemeLanguage;
  enableAgeGate: boolean;
  enableQuickExit: boolean;
  quickExitUrl: string;
  enableMobileDock: boolean;
  preserveAdSlots: boolean;
  gridColumnsDesktop: 3 | 4;
  showDurationBadge: boolean;
  ads: AdsConfig;
  seo: SeoConfig;
}

export const ACCENT_PRESETS: Record<AccentPresetId, AccentPreset> = {
  gold: {
    id: 'gold',
    name: 'Signature Amber',
    primary: '#FF9900',
    primaryHover: '#FFB02E',
    softBg: 'rgba(255, 153, 0, 0.14)',
    description: 'High-contrast cinema gold on obsidian black',
  },
  crimson: {
    id: 'crimson',
    name: 'Velvet Crimson',
    primary: '#E11D48',
    primaryHover: '#F43F5E',
    softBg: 'rgba(225, 29, 72, 0.15)',
    description: 'Editorial ruby accent for luxury dark portals',
  },
  violet: {
    id: 'violet',
    name: 'Midnight Violet',
    primary: '#8B5CF6',
    primaryHover: '#A78BFA',
    softBg: 'rgba(139, 92, 246, 0.15)',
    description: 'Modern nocturnal amethyst highlight',
  },
};

export const AD_PLACEMENT_LABELS: Record<AdPlacement, string> = {
  header: 'Header',
  postTop: 'Post Top',
  postBottom: 'Post Bottom',
  sidebar: 'Sidebar',
  footer: 'Footer',
};

export const DEFAULT_THEME_CONFIG: ThemeConfig = {
  version: 2,
  siteName: 'Viral Link Hub',
  tagline: 'Trending 4K Collections & Exclusive Releases',
  accentId: 'gold',
  language: 'en',
  enableAgeGate: true,
  enableQuickExit: true,
  quickExitUrl: 'https://www.google.com',
  enableMobileDock: true,
  preserveAdSlots: true,
  gridColumnsDesktop: 3,
  showDurationBadge: true,
  ads: {
    globalEnabled: true,
    directLink: {
      enabled: false,
      url: '',
      ctaText: 'Watch Full HD Stream',
      placements: ['postTop', 'postBottom'],
    },
    popunder: {
      enabled: false,
      codeOrUrl: '',
    },
    socialBar: {
      enabled: false,
      codeOrUrl: '',
    },
    units: [
      {
        id: 'banner-header-1',
        name: 'Header Leaderboard Banner',
        type: 'banner',
        enabled: false,
        placement: 'header',
        sizeLabel: '728x90',
        code: '',
      },
      {
        id: 'native-post-bottom-1',
        name: 'Post Bottom Native Grid',
        type: 'native',
        enabled: false,
        placement: 'postBottom',
        sizeLabel: 'Responsive',
        code: '',
      },
      {
        id: 'banner-sidebar-1',
        name: 'Sidebar Display Banner',
        type: 'banner',
        enabled: false,
        placement: 'sidebar',
        sizeLabel: '300x250',
        code: '',
      },
    ],
  },
  seo: {
    metaDescription:
      'Curated 4K collections, trending clips, and exclusive galleries formatted for fast mobile and desktop browsing.',
    metaKeywords: '4k video hub, trending clips, curated gallery, hd streams',
    robotsDirective: 'noarchive,index,follow',
    ogDefaultImage: '',
    twitterHandle: '',
    googleSiteVerification: '',
    enableAdultRatingMeta: true,
    enableWebSiteJsonLd: true,
    enableArticleJsonLd: true,
    enableBreadcrumbJsonLd: true,
    enableLazyLoading: true,
  },
};

export interface PreviewPost {
  id: string;
  title: string;
  category: string;
  duration: string;
  quality: '4K' | 'HD' | '1080p';
  views: string;
  date: string;
  author: string;
  image?: string;
  gradientClass?: string;
  excerpt: string;
  tags: string[];
}
