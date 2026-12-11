import React, { useMemo, useState } from 'react';
import {
  Bookmark,
  Check,
  ChevronRight,
  ExternalLink,
  Eye,
  EyeOff,
  Film,
  Home,
  Link2,
  Menu,
  Play,
  Search,
  ShieldAlert,
  X,
} from 'lucide-react';
import { PREVIEW_CATEGORIES, PREVIEW_POSTS } from '../data/previewPosts';
import {
  ACCENT_PRESETS,
  AD_PLACEMENT_LABELS,
  type AdPlacement,
  type PreviewPost,
  type ThemeConfig,
} from '../types/theme';

interface ThemePreviewProps {
  config: ThemeConfig;
  deviceMode: 'desktop' | 'mobile';
  previewRoute: 'home' | 'single';
  onRouteChange: (route: 'home' | 'single') => void;
  showAgeGatePreview: boolean;
  onDismissAgeGate: () => void;
}

export const ThemePreview: React.FC<ThemePreviewProps> = ({
  config,
  deviceMode,
  previewRoute,
  onRouteChange,
  showAgeGatePreview,
  onDismissAgeGate,
}) => {
  const accent = ACCENT_PRESETS[config.accentId];
  const isBn = config.language === 'bn';

  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);
  const [discreetBlur, setDiscreetBlur] = useState<boolean>(false);
  const [activePost, setActivePost] = useState<PreviewPost>(PREVIEW_POSTS[0]);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [copiedNotice, setCopiedNotice] = useState<boolean>(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState<boolean>(false);

  const filteredPosts = useMemo(() => {
    return PREVIEW_POSTS.filter((post) => {
      const matchesCat =
        selectedCategory === 'All' ||
        post.category === selectedCategory ||
        post.tags.includes(selectedCategory);
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        post.title.toLowerCase().includes(q) ||
        post.category.toLowerCase().includes(q) ||
        post.tags.some((tag) => tag.toLowerCase().includes(q));
      return matchesCat && matchesSearch;
    });
  }, [selectedCategory, searchQuery]);

  const handleOpenPost = (post: PreviewPost) => {
    setActivePost(post);
    onRouteChange('single');
  };

  const handleToggleSave = (id: string) => {
    setSavedIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  const handleCopy = () => {
    setCopiedNotice(true);
    setTimeout(() => setCopiedNotice(false), 2000);
  };

  const labels = {
    home: isBn ? 'হোম' : 'Home',
    categories: isBn ? 'ক্যাটাগরি' : 'Categories',
    popular: isBn ? 'জনপ্রিয় পোস্ট' : 'Trending Now',
    related: isBn ? 'সম্পর্কিত পোস্ট' : 'Recommended For You',
    searchPlaceholder: isBn ? 'ভিডিও বা ট্যাগ খুঁজুন...' : 'Search videos, categories, or tags...',
    blurMode: isBn ? 'ব্লার মোড' : 'Discreet Blur',
    safeExit: isBn ? 'নিরাপদ প্রস্থান' : 'Safe Exit',
    ageTitle: isBn ? '১৮+ বয়স যাচাইকরণ' : 'Adults Only (18+ Verification)',
    ageDesc: isBn
      ? 'এই ওয়েবসাইটে শুধুমাত্র প্রাপ্তবয়স্কদের (১৮+) জন্য উপযোগী কন্টেন্ট রয়েছে।'
      : 'This website contains mature content intended strictly for adults aged 18 years or older. Confirm your age to continue.',
    ageEnter: isBn ? 'আমার বয়স ১৮+ — প্রবেশ করুন' : 'I am 18 or older — Enter',
    ageExit: isBn ? 'প্রস্থান করুন' : 'Exit Site',
    adLabel: isBn ? 'বিজ্ঞাপন' : 'Sponsored',
  };

  const isMobile = deviceMode === 'mobile';

  const renderPreviewAds = (placement: AdPlacement) => {
    if (!config.ads.globalEnabled) return null;

    const showDirectLink =
      config.ads.directLink.enabled &&
      config.ads.directLink.url.trim().length > 0 &&
      config.ads.directLink.placements.includes(placement);

    const activeUnits = config.ads.units.filter(
      (u) => u.enabled && u.placement === placement && u.code.trim().length > 0
    );

    if (!showDirectLink && activeUnits.length === 0) return null;

    return (
      <div className="space-y-2.5 my-3">
        {showDirectLink && (
          <div className="rounded-lg border border-white/10 bg-[#131318] p-2.5 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-[10px] uppercase tracking-wider text-zinc-500">
                {labels.adLabel} · {AD_PLACEMENT_LABELS[placement]}
              </div>
              <div className="text-xs font-medium text-zinc-200 truncate">
                Adsterra Direct Link CTA
              </div>
            </div>
            <span
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-zinc-950 shrink-0"
              style={{ backgroundColor: accent.primary }}
            >
              <span>{config.ads.directLink.ctaText || 'Watch Full HD Stream'}</span>
              <ExternalLink className="w-3 h-3" />
            </span>
          </div>
        )}

        {activeUnits.map((unit) => (
          <div
            key={unit.id}
            className="rounded-lg border border-white/10 bg-[#131318] px-4 py-3 text-center"
          >
            <div className="text-[10px] uppercase tracking-widest text-zinc-500 mb-1">
              {labels.adLabel} · {unit.type === 'native' ? 'Native Grid' : 'Display Banner'}
            </div>
            <div className="text-xs font-medium text-zinc-200">
              {unit.name} ({unit.sizeLabel || 'Responsive'})
            </div>
            <div className="text-[11px] text-zinc-500 mt-0.5">
              Adsterra {AD_PLACEMENT_LABELS[placement]} unit active in exported XML
            </div>
          </div>
        ))}
      </div>
    );
  };

  const hasHeaderCustomAds =
    config.ads.globalEnabled &&
    ((config.ads.directLink.enabled && config.ads.directLink.placements.includes('header')) ||
      config.ads.units.some((u) => u.enabled && u.placement === 'header' && u.code.trim()));

  const hasSidebarCustomAds =
    config.ads.globalEnabled &&
    ((config.ads.directLink.enabled && config.ads.directLink.placements.includes('sidebar')) ||
      config.ads.units.some((u) => u.enabled && u.placement === 'sidebar' && u.code.trim()));

  return (
    <div className="flex justify-center w-full">
      <div
        className={`relative bg-[#0A0A0D] text-zinc-100 border border-white/10 overflow-hidden transition-all duration-200 ${
          isMobile
            ? 'w-[390px] max-w-full rounded-[24px] shadow-2xl min-h-[760px] flex flex-col'
            : 'w-full rounded-xl min-h-[760px] flex flex-col'
        }`}
      >
        {/* 18+ Age Verification Overlay */}
        {config.enableAgeGate && showAgeGatePreview && (
          <div className="absolute inset-0 z-50 flex items-center justify-center p-5 bg-[#050507]/95 backdrop-blur-md">
            <div className="w-full max-w-md rounded-xl bg-[#131318] border border-white/15 p-7 text-center shadow-2xl">
              <div
                className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl font-display text-lg font-bold"
                style={{
                  backgroundColor: accent.softBg,
                  border: `1px solid ${accent.primary}`,
                  color: accent.primary,
                }}
              >
                18+
              </div>
              <h3 className="font-display text-xl font-bold text-white mb-2 text-balance">
                {labels.ageTitle}
              </h3>
              <p className="text-sm text-zinc-400 mb-6 leading-relaxed">{labels.ageDesc}</p>
              <div className="flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={onDismissAgeGate}
                  className="h-11 rounded-lg font-semibold text-sm text-zinc-950 transition-colors cursor-pointer"
                  style={{ backgroundColor: accent.primary }}
                >
                  {labels.ageEnter}
                </button>
                <button
                  type="button"
                  onClick={onDismissAgeGate}
                  className="h-10 rounded-lg border border-white/10 text-sm font-medium text-zinc-300 hover:bg-white/5 transition-colors cursor-pointer"
                >
                  {labels.ageExit}
                </button>
              </div>
              <p className="mt-4 text-[11px] text-zinc-500">
                2257 &amp; DMCA Compliant · Preferences saved for 30 days
              </p>
            </div>
          </div>
        )}

        {/* Slide-Out Drawer */}
        {drawerOpen && (
          <div className="absolute inset-0 z-40 flex">
            <div
              className="absolute inset-0 bg-black/70"
              onClick={() => setDrawerOpen(false)}
            />
            <div className="relative z-10 w-68 max-w-[80%] bg-[#131318] border-r border-white/10 h-full flex flex-col overflow-y-auto">
              <div className="h-14 px-4 flex items-center justify-between border-b border-white/10">
                <span className="font-display font-bold text-white truncate">
                  {config.siteName || 'Viral Link Hub'}
                </span>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/5 cursor-pointer"
                  aria-label="Close drawer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-4 border-b border-white/10">
                <div className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 mb-2.5">
                  {labels.categories}
                </div>
                <div className="space-y-1">
                  {PREVIEW_CATEGORIES.map((cat) => (
                    <button
                      key={cat.name}
                      type="button"
                      onClick={() => {
                        setSelectedCategory(cat.name);
                        onRouteChange('home');
                        setDrawerOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-sm transition-colors cursor-pointer ${
                        selectedCategory === cat.name
                          ? 'bg-white/10 text-white font-semibold'
                          : 'text-zinc-400 hover:bg-white/5 hover:text-zinc-200'
                      }`}
                    >
                      <span>{cat.name}</span>
                      <span className="text-xs text-zinc-500 tabular-nums">{cat.count}</span>
                    </button>
                  ))}
                </div>
              </div>
              <div className="p-4 text-xs text-zinc-500 space-y-2">
                <div className="font-semibold text-zinc-400">Compliance &amp; Info</div>
                <div>About · Privacy Policy · DMCA · 2257 Notice</div>
              </div>
            </div>
          </div>
        )}

        {/* Simulated Blogger Sticky Header */}
        <header className="sticky top-0 z-20 h-14 px-4 bg-[#0A0A0D]/95 backdrop-blur border-b border-white/10 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-[#131318] text-zinc-200 hover:border-white/20 cursor-pointer"
              aria-label="Open category drawer"
            >
              <Menu className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('All');
                onRouteChange('home');
              }}
              className="flex items-center gap-1.5 font-display text-base font-bold text-white whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span className="truncate max-w-[160px]">{config.siteName || 'Viral Link Hub'}</span>
              <span
                className="px-1.5 py-0.5 rounded text-[11px] font-bold text-zinc-950"
                style={{ backgroundColor: accent.primary }}
              >
                18+
              </span>
            </button>
          </div>

          {!isMobile && (
            <div className="flex-1 max-w-md relative">
              <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={labels.searchPlaceholder}
                className="w-full h-9 pl-9 pr-3 rounded-lg bg-[#131318] border border-white/10 text-xs text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-white/25"
              />
            </div>
          )}

          {config.enableQuickExit && (
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setDiscreetBlur((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  discreetBlur
                    ? 'border-amber-500/50 bg-amber-500/10 text-amber-300'
                    : 'border-white/10 bg-[#131318] text-zinc-300 hover:text-white'
                }`}
                title="Toggle discreet thumbnail blur"
              >
                {discreetBlur ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                {!isMobile && <span>{labels.blurMode}</span>}
              </button>
              <a
                href="#exit-preview"
                onClick={(e) => {
                  e.preventDefault();
                  setDiscreetBlur(true);
                }}
                className="inline-flex items-center h-8 px-3 rounded-lg text-xs font-bold text-zinc-950 whitespace-nowrap"
                style={{ backgroundColor: accent.primary }}
              >
                {labels.safeExit}
              </a>
            </div>
          )}
        </header>

        {/* Mobile Search Bar Dropdown */}
        {isMobile && mobileSearchOpen && (
          <div className="px-3.5 py-2.5 bg-[#131318] border-b border-white/10">
            <div className="relative">
              <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={labels.searchPlaceholder}
                className="w-full h-9 pl-9 pr-3 rounded-lg bg-[#0A0A0D] border border-white/10 text-xs text-zinc-100 placeholder:text-zinc-500 focus:outline-none"
              />
            </div>
          </div>
        )}

        {/* Secondary Horizontal Category Strip */}
        <div className="bg-[#131318] border-b border-white/10 px-4">
          <div className="flex items-center gap-5 overflow-x-auto h-10 text-xs font-semibold">
            {PREVIEW_CATEGORIES.map((cat) => {
              const active = selectedCategory === cat.name && previewRoute === 'home';
              return (
                <button
                  key={cat.name}
                  type="button"
                  onClick={() => {
                    setSelectedCategory(cat.name);
                    onRouteChange('home');
                  }}
                  className={`h-full whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
                    active ? 'text-white' : 'text-zinc-400 border-transparent hover:text-zinc-200'
                  }`}
                  style={active ? { borderBottomColor: accent.primary } : undefined}
                >
                  {cat.name === 'All' ? labels.home : cat.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Main Content Area */}
        <div className={`flex-1 p-4 ${isMobile ? 'pb-20' : 'p-6'}`}>
          {renderPreviewAds('header')}
          {config.preserveAdSlots && !hasHeaderCustomAds && (
            <div className="mb-5 rounded-lg border border-white/10 bg-[#131318] px-4 py-2.5 text-center">
              <div className="text-[10px] uppercase tracking-widest text-zinc-500 mb-0.5">
                {labels.adLabel}
              </div>
              <div className="text-xs text-zinc-400">
                Responsive Ad Slot ({isMobile ? '320×100 Mobile Banner' : '728×90 Leaderboard · HTML13'})
              </div>
            </div>
          )}

          {previewRoute === 'home' ? (
            <div className={`grid gap-6 ${isMobile ? 'grid-cols-1' : 'grid-cols-[minmax(0,1fr)_270px]'}`}>
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-display text-lg font-bold text-white">
                    {selectedCategory === 'All' ? config.tagline : selectedCategory}
                  </h2>
                  <span className="text-xs text-zinc-500 tabular-nums">
                    {filteredPosts.length} items
                  </span>
                </div>

                {filteredPosts.length === 0 ? (
                  <div className="rounded-xl border border-white/10 bg-[#131318] p-10 text-center text-sm text-zinc-400">
                    No matching posts found for &ldquo;{searchQuery}&rdquo;.
                  </div>
                ) : (
                  <div
                    className={`grid gap-4 ${
                      isMobile
                        ? 'grid-cols-1'
                        : config.gridColumnsDesktop === 4
                          ? 'grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
                          : 'grid-cols-2 lg:grid-cols-3'
                    }`}
                  >
                    {filteredPosts.map((post) => (
                      <article
                        key={post.id}
                        onClick={() => handleOpenPost(post)}
                        className="group rounded-xl bg-[#131318] border border-white/10 hover:border-white/20 overflow-hidden transition-transform duration-150 hover:-translate-y-0.5 cursor-pointer"
                      >
                        <div className="relative aspect-video bg-[#18181F] overflow-hidden">
                          {post.image ? (
                            <img
                              src={post.image}
                              alt={post.title}
                              referrerPolicy="no-referrer"
                              className={`w-full h-full object-cover transition-all duration-300 group-hover:scale-105 ${
                                discreetBlur ? 'blur-xl brightness-50' : ''
                              }`}
                            />
                          ) : (
                            <div
                              className={`w-full h-full bg-gradient-to-br ${
                                post.gradientClass || 'from-zinc-800 to-zinc-950'
                              } flex items-center justify-center ${
                                discreetBlur ? 'blur-lg brightness-50' : ''
                              }`}
                            >
                              <Film className="w-8 h-8 text-white/25" />
                            </div>
                          )}
                          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent pointer-events-none" />
                          <span
                            className="absolute top-2 left-2 px-1.5 py-0.5 rounded bg-zinc-950/85 border border-white/15 text-[10px] font-bold tracking-wider"
                            style={{ color: accent.primary }}
                          >
                            {post.quality}
                          </span>
                          {config.showDurationBadge && (
                            <span className="absolute right-2 bottom-2 px-1.5 py-0.5 rounded bg-zinc-950/90 text-[11px] font-semibold text-white tabular-nums">
                              {post.duration}
                            </span>
                          )}
                        </div>
                        <div className="p-3">
                          <h3 className="font-display text-sm font-semibold text-zinc-100 leading-snug line-clamp-2 group-hover:text-white mb-1.5">
                            {post.title}
                          </h3>
                          <div className="flex items-center gap-1.5 text-[11px] text-zinc-500">
                            <span>{post.category}</span>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">{post.views} views</span>
                            <span aria-hidden="true">·</span>
                            <span>{post.date}</span>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </div>

              {/* Desktop Sidebar */}
              {!isMobile && (
                <aside className="space-y-4">
                  {renderPreviewAds('sidebar')}
                  {config.preserveAdSlots && !hasSidebarCustomAds && (
                    <div className="rounded-xl border border-white/10 bg-[#131318] p-4 text-center">
                      <div className="text-[10px] uppercase tracking-widest text-zinc-500 mb-2">
                        {labels.adLabel}
                      </div>
                      <div className="h-[180px] rounded-lg bg-[#0E0E12] border border-white/5 flex items-center justify-center text-xs text-zinc-500 px-4">
                        Sidebar 300×250 Widget (HTML9 / HTML11)
                      </div>
                    </div>
                  )}

                  <div className="rounded-xl border border-white/10 bg-[#131318] p-4">
                    <h3 className="font-display text-xs font-bold uppercase tracking-wider text-white pb-2.5 mb-3 border-b border-white/10">
                      {labels.popular}
                    </h3>
                    <div className="space-y-3">
                      {PREVIEW_POSTS.slice(0, 4).map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => handleOpenPost(item)}
                          className="w-full flex gap-2.5 text-left group cursor-pointer"
                        >
                          <div className="w-24 aspect-video rounded-md overflow-hidden bg-[#18181F] shrink-0">
                            {item.image ? (
                              <img
                                src={item.image}
                                alt={item.title}
                                referrerPolicy="no-referrer"
                                className={`w-full h-full object-cover ${
                                  discreetBlur ? 'blur-md brightness-50' : ''
                                }`}
                              />
                            ) : (
                              <div className="w-full h-full bg-zinc-800" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <div className="text-xs font-semibold text-zinc-200 line-clamp-2 group-hover:text-white leading-snug">
                              {item.title}
                            </div>
                            <div className="text-[11px] text-zinc-500 mt-1 tabular-nums">
                              {item.views} views
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                </aside>
              )}
            </div>
          ) : (
            /* Single Post / Theater Mode Preview */
            <div className={`grid gap-6 ${isMobile ? 'grid-cols-1' : 'grid-cols-[minmax(0,1fr)_270px]'}`}>
              <article className="rounded-xl border border-white/10 bg-[#131318] p-4 sm:p-6">
                <div className="flex items-center gap-1.5 text-xs text-zinc-500 mb-3">
                  <button
                    type="button"
                    onClick={() => onRouteChange('home')}
                    className="hover:text-white cursor-pointer"
                  >
                    {labels.home}
                  </button>
                  <ChevronRight className="w-3.5 h-3.5" />
                  <span>{activePost.category}</span>
                </div>

                {renderPreviewAds('postTop')}

                {/* Theater Stage */}
                <div className="relative aspect-video rounded-xl overflow-hidden bg-black border border-white/10 mb-5">
                  {activePost.image ? (
                    <img
                      src={activePost.image}
                      alt={activePost.title}
                      referrerPolicy="no-referrer"
                      className={`w-full h-full object-cover ${
                        discreetBlur ? 'blur-2xl brightness-40' : 'opacity-85'
                      }`}
                    />
                  ) : (
                    <div
                      className={`w-full h-full bg-gradient-to-br ${
                        activePost.gradientClass || 'from-zinc-900 to-black'
                      }`}
                    />
                  )}
                  <div className="absolute inset-0 flex items-center justify-center bg-black/35">
                    <div
                      className="flex h-14 w-14 items-center justify-center rounded-full text-zinc-950 shadow-xl"
                      style={{ backgroundColor: accent.primary }}
                    >
                      <Play className="w-6 h-6 fill-current ml-0.5" />
                    </div>
                  </div>
                  <div className="absolute bottom-3 left-3 px-2 py-1 rounded bg-black/80 text-[11px] font-semibold text-white">
                    {activePost.quality} Theater Player · {activePost.duration}
                  </div>
                </div>

                <h1 className="font-display text-xl sm:text-2xl font-bold text-white mb-2 text-balance">
                  {activePost.title}
                </h1>

                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-4 border-b border-white/10 text-xs text-zinc-400">
                  <div className="flex items-center gap-2">
                    <span>{activePost.author}</span>
                    <span>·</span>
                    <span className="tabular-nums">{activePost.views} views</span>
                    <span>·</span>
                    <span>{activePost.date}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleToggleSave(activePost.id)}
                      className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-white/10 bg-[#1A1A22] text-zinc-200 hover:border-white/25 cursor-pointer"
                    >
                      <Bookmark className="w-3.5 h-3.5" />
                      <span>{savedIds.includes(activePost.id) ? 'Saved' : 'Save'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleCopy}
                      className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-white/10 bg-[#1A1A22] text-zinc-200 hover:border-white/25 cursor-pointer"
                    >
                      {copiedNotice ? <Check className="w-3.5 h-3.5" /> : <Link2 className="w-3.5 h-3.5" />}
                      <span>{copiedNotice ? 'Copied' : 'Copy Link'}</span>
                    </button>
                  </div>
                </div>

                <p className="text-sm text-zinc-300 leading-relaxed mb-5">{activePost.excerpt}</p>

                <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400 pt-4 border-t border-white/10">
                  <span className="text-zinc-500">Tags:</span>
                  {activePost.tags.map((tag, idx) => (
                    <React.Fragment key={tag}>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedCategory(tag);
                          onRouteChange('home');
                        }}
                        className="hover:text-white cursor-pointer"
                      >
                        {tag}
                      </button>
                      {idx < activePost.tags.length - 1 && <span aria-hidden="true">·</span>}
                    </React.Fragment>
                  ))}
                </div>

                {renderPreviewAds('postBottom')}

                {/* Related Grid */}
                <div className="mt-7 pt-5 border-t border-white/10">
                  <h3 className="font-display text-sm font-bold text-white mb-3">{labels.related}</h3>
                  <div className={`grid gap-3 ${isMobile ? 'grid-cols-2' : 'grid-cols-3'}`}>
                    {PREVIEW_POSTS.filter((p) => p.id !== activePost.id)
                      .slice(0, 3)
                      .map((rel) => (
                        <button
                          key={rel.id}
                          type="button"
                          onClick={() => handleOpenPost(rel)}
                          className="text-left group rounded-lg bg-[#1A1A22] border border-white/10 overflow-hidden cursor-pointer"
                        >
                          <div className="aspect-video bg-zinc-900 overflow-hidden">
                            {rel.image ? (
                              <img
                                src={rel.image}
                                alt={rel.title}
                                referrerPolicy="no-referrer"
                                className={`w-full h-full object-cover ${
                                  discreetBlur ? 'blur-md brightness-50' : ''
                                }`}
                              />
                            ) : (
                              <div className="w-full h-full bg-zinc-800" />
                            )}
                          </div>
                          <div className="p-2 text-xs font-medium text-zinc-200 line-clamp-2 group-hover:text-white">
                            {rel.title}
                          </div>
                        </button>
                      ))}
                  </div>
                </div>
              </article>

              {!isMobile && (
                <aside className="space-y-4">
                  <div className="rounded-xl border border-white/10 bg-[#131318] p-4">
                    <h3 className="font-display text-xs font-bold uppercase tracking-wider text-white pb-2.5 mb-3 border-b border-white/10">
                      {labels.popular}
                    </h3>
                    <div className="space-y-3">
                      {PREVIEW_POSTS.slice(0, 4).map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => handleOpenPost(item)}
                          className="w-full flex gap-2.5 text-left group cursor-pointer"
                        >
                          <div className="w-24 aspect-video rounded-md overflow-hidden bg-[#18181F] shrink-0">
                            {item.image ? (
                              <img
                                src={item.image}
                                alt={item.title}
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="w-full h-full bg-zinc-800" />
                            )}
                          </div>
                          <div className="text-xs font-semibold text-zinc-200 line-clamp-2 group-hover:text-white">
                            {item.title}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                </aside>
              )}
            </div>
          )}
          {renderPreviewAds('footer')}
        </div>

        {/* Footer */}
        <footer className="mt-auto bg-[#070709] border-t border-white/10 px-5 py-4 flex flex-wrap items-center justify-between gap-3 text-xs text-zinc-500">
          <span>© 2026 {config.siteName || 'Viral Link Hub'} · 18+ Adults Only</span>
          <span className="flex items-center gap-4">
            <span>2257 Compliance</span>
            <span>DMCA</span>
            <span>Privacy</span>
          </span>
        </footer>

        {/* Mobile Bottom Sticky Dock */}
        {isMobile && config.enableMobileDock && (
          <div className="sticky bottom-0 z-30 h-14 bg-[#0D0D12]/95 backdrop-blur border-t border-white/10 grid grid-cols-4">
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('All');
                onRouteChange('home');
              }}
              className="flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold text-zinc-300 cursor-pointer"
            >
              <Home className="w-4 h-4" />
              <span>{labels.home}</span>
            </button>
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold text-zinc-400 cursor-pointer"
            >
              <Menu className="w-4 h-4" />
              <span>{labels.categories}</span>
            </button>
            <button
              type="button"
              onClick={() => setMobileSearchOpen((v) => !v)}
              className="flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold text-zinc-400 cursor-pointer"
            >
              <Search className="w-4 h-4" />
              <span>Search</span>
            </button>
            <button
              type="button"
              onClick={() => setDiscreetBlur((v) => !v)}
              className="flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold text-zinc-400 cursor-pointer"
            >
              <ShieldAlert className="w-4 h-4" />
              <span>Blur</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
