export type AccentPresetId = 'gold' | 'crimson' | 'violet';

export type ThemeLanguage = 'en' | 'bn';

export interface AccentPreset {
  id: AccentPresetId;
  name: string;
  primary: string;
  primaryHover: string;
  softBg: string;
  description: string;
}

export interface ThemeConfig {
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
