import {
  ACCENT_PRESETS,
  type AdPlacement,
  type ThemeConfig,
} from '../types/theme';
import { validateAndSanitizeAdUnit, validateExternalUrl } from '../utils/adSecurity';

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderPlacementAdMarkup(
  config: ThemeConfig,
  placement: AdPlacement,
  adLabel: string,
  seenScriptUrls: Set<string>
): string {
  if (!config.ads.globalEnabled) return '';

  const blocks: string[] = [];

  // Direct Link CTA for this placement
  const dl = config.ads.directLink;
  if (dl.enabled && dl.placements.includes(placement)) {
    const urlCheck = validateExternalUrl(dl.url);
    if (urlCheck.valid) {
      const ctaText = escapeXml(dl.ctaText.trim() || 'Watch Full HD Stream');
      blocks.push(`<div class='vh-ad-slot vh-ad-${placement}'>
  <div class='vh-ad-label'>${adLabel}</div>
  <a class='vh-direct-cta' href='${escapeXml(urlCheck.normalized)}' rel='nofollow noopener sponsored' target='_blank'>${ctaText} &#8594;</a>
</div>`);
    }
  }

  // Banner & Native units assigned to this placement
  config.ads.units
    .filter((u) => u.enabled && u.placement === placement && u.code.trim() !== '')
    .forEach((unit) => {
      const sanitized = validateAndSanitizeAdUnit(unit.code, unit.type, seenScriptUrls);
      if (sanitized.valid && sanitized.sanitizedXml) {
        blocks.push(`<div class='vh-ad-slot vh-ad-${placement}' data-ad-unit='${escapeXml(unit.id)}'>
  <div class='vh-ad-label'>${adLabel}</div>
  <div class='vh-ad-inner'>${sanitized.sanitizedXml}</div>
</div>`);
      }
    });

  return blocks.join('\n');
}

export function generateBloggerThemeXml(config: ThemeConfig): string {
  const accent = ACCENT_PRESETS[config.accentId];
  const isBn = config.language === 'bn';
  const safeSiteName = escapeXml(config.siteName.trim() || 'Viral Link Hub');
  const safeTagline = escapeXml(
    config.tagline.trim() || 'Trending 4K Collections & Exclusive Releases'
  );
  const exitUrlCheck = validateExternalUrl(config.quickExitUrl);
  const safeExitUrl = escapeXml(exitUrlCheck.valid ? exitUrlCheck.normalized : 'https://www.google.com');

  const seoMetaDesc = escapeXml(
    config.seo.metaDescription.trim() ||
      'Curated 4K collections, trending clips, and exclusive galleries formatted for fast mobile and desktop browsing.'
  );
  const seoKeywords = escapeXml(config.seo.metaKeywords.trim() || '4k video hub, trending clips, curated gallery');
  const robotsContent = escapeXml(config.seo.robotsDirective || 'noarchive,index,follow');
  const twitterHandle = escapeXml(
    config.seo.twitterHandle.trim()
      ? config.seo.twitterHandle.trim().startsWith('@')
        ? config.seo.twitterHandle.trim()
        : `@${config.seo.twitterHandle.trim()}`
      : ''
  );
  const ogFallbackCheck = validateExternalUrl(config.seo.ogDefaultImage, { allowEmpty: true });
  const safeOgFallback = ogFallbackCheck.valid && ogFallbackCheck.normalized ? escapeXml(ogFallbackCheck.normalized) : '';
  const safeGoogleVerify = escapeXml(config.seo.googleSiteVerification.trim());

  const t = {
    home: isBn ? 'হোম' : 'Home',
    trending: isBn ? 'ট্রেন্ডিং' : 'Trending',
    categories: isBn ? 'ক্যাটাগরি' : 'Categories',
    about: isBn ? 'আমাদের সম্পর্কে' : 'About',
    sitemap: isBn ? 'সাইটম্যাপ' : 'Sitemap',
    contact: isBn ? 'যোগাযোগ' : 'Contact',
    privacy: isBn ? 'গোপনীয়তা নীতি' : 'Privacy',
    dmca: isBn ? 'ডিএমসিএ' : 'DMCA',
    terms: isBn ? 'শর্তাবলী' : 'Terms',
    searchPlaceholder: isBn ? 'ভিডিও, ক্যাটাগরি বা ট্যাগ খুঁজুন...' : 'Search videos, categories, or tags...',
    quickExit: isBn ? 'নিরাপদ প্রস্থান' : 'Safe Exit',
    blurMode: isBn ? 'ব্লার মোড' : 'Discreet Blur',
    popularTitle: isBn ? 'জনপ্রিয় পোস্ট' : 'Trending Now',
    relatedTitle: isBn ? 'সম্পর্কিত ভিডিও ও পোস্ট' : 'Recommended For You',
    loadMore: isBn ? 'আরও পোস্ট দেখুন' : 'Load More Posts',
    newer: isBn ? 'পূর্ববর্তী পোস্ট' : 'Previous Post',
    older: isBn ? 'পরবর্তী পোস্ট' : 'Next Post',
    comments: isBn ? 'মন্তব্যসমূহ' : 'Comments',
    copyLink: isBn ? 'লিংক কপি' : 'Copy Link',
    copied: isBn ? 'লিংক কপি হয়েছে' : 'Link copied to clipboard',
    bookmark: isBn ? 'সেভ করুন' : 'Save',
    saved: isBn ? 'সেভ করা হয়েছে' : 'Saved',
    ageTitle: isBn ? '১৮+ বয়স যাচাইকরণ' : 'Adults Only (18+ Verification)',
    ageDesc: isBn
      ? 'এই ওয়েবসাইটে শুধুমাত্র প্রাপ্তবয়স্কদের (১৮ বছর বা তার বেশি) জন্য উপযোগী কন্টেন্ট রয়েছে। প্রবেশের মাধ্যমে আপনি নিশ্চিত করছেন যে আপনার বয়স ১৮+।'
      : 'This website contains mature content intended strictly for adults aged 18 years or older. By entering, you confirm you meet the legal age requirement in your jurisdiction.',
    ageEnter: isBn ? 'আমার বয়স ১৮+ — প্রবেশ করুন' : 'I am 18 or older — Enter',
    ageLeave: isBn ? 'প্রস্থান করুন' : 'Exit Site',
    adLabel: isBn ? 'বিজ্ঞাপন' : 'Sponsored',
    mobileServices: isBn ? 'ক্যাটাগরি' : 'Explore',
    mobileHome: isBn ? 'হোম' : 'Home',
  };

  // Deduplicate scripts across all active ad placements
  const seenScriptUrls = new Set<string>();

  const headerAdsXml = renderPlacementAdMarkup(config, 'header', t.adLabel, seenScriptUrls);
  const postTopAdsXml = renderPlacementAdMarkup(config, 'postTop', t.adLabel, seenScriptUrls);
  const postBottomAdsXml = renderPlacementAdMarkup(config, 'postBottom', t.adLabel, seenScriptUrls);
  const sidebarAdsXml = renderPlacementAdMarkup(config, 'sidebar', t.adLabel, seenScriptUrls);
  const footerAdsXml = renderPlacementAdMarkup(config, 'footer', t.adLabel, seenScriptUrls);

  let popunderXml = '';
  if (config.ads.globalEnabled && config.ads.popunder.enabled && config.ads.popunder.codeOrUrl.trim()) {
    const popRes = validateAndSanitizeAdUnit(config.ads.popunder.codeOrUrl, 'popunder', seenScriptUrls);
    if (popRes.valid && popRes.sanitizedXml) {
      popunderXml = `<!-- Popunder Unit -->\n${popRes.sanitizedXml}`;
    }
  }

  let socialBarXml = '';
  if (config.ads.globalEnabled && config.ads.socialBar.enabled && config.ads.socialBar.codeOrUrl.trim()) {
    const sbRes = validateAndSanitizeAdUnit(config.ads.socialBar.codeOrUrl, 'socialBar', seenScriptUrls);
    if (sbRes.valid && sbRes.sanitizedXml) {
      socialBarXml = `<!-- Social Bar Unit -->\n${sbRes.sanitizedXml}`;
    }
  }

  const adultMetaTags = config.seo.enableAdultRatingMeta
    ? `  <meta content='adult' name='rating'/>
  <meta content='RTA-5042-1996-1400-1577-RTA' name='RATING'/>`
    : '';

  const verificationMeta = safeGoogleVerify
    ? `  <meta content='${safeGoogleVerify}' name='google-site-verification'/>`
    : '';

  const twitterMeta = twitterHandle
    ? `  <meta content='${twitterHandle}' name='twitter:site'/>
  <meta content='${twitterHandle}' name='twitter:creator'/>`
    : '';

  const ogFallbackMarkup = safeOgFallback
    ? `  <b:if cond='data:blog.postImageUrl'>
    <meta expr:content='data:blog.postImageUrl' property='og:image'/>
    <meta expr:content='data:blog.postImageUrl' name='twitter:image'/>
  <b:else/>
    <meta content='${safeOgFallback}' property='og:image'/>
    <meta content='${safeOgFallback}' name='twitter:image'/>
  </b:if>`
    : `  <b:if cond='data:blog.postImageUrl'>
    <meta expr:content='data:blog.postImageUrl' property='og:image'/>
    <meta expr:content='data:blog.postImageUrl' name='twitter:image'/>
  </b:if>`;

  const websiteJsonLd = config.seo.enableWebSiteJsonLd
    ? `  <b:if cond='data:view.isHomepage'>
    <script type='application/ld+json'>
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      "name": "<data:blog.title/>",
      "description": "${seoMetaDesc}",
      "url": "<data:blog.canonicalUrl/>",
      "potentialAction": {
        "@type": "SearchAction",
        "target": "<data:blog.canonicalUrl/>search?q={search_term_string}",
        "query-input": "required name=search_term_string"
      }
    }
    </script>
  </b:if>`
    : '';

  const articleJsonLd = config.seo.enableArticleJsonLd
    ? `<b:if cond='data:view.isPost'>
<script type='application/ld+json'>
{
  "@context": "https://schema.org",
  "@type": "Article",
  "mainEntityOfPage": {
    "@type": "WebPage",
    "@id": "<data:post.url.canonical/>"
  },
  "headline": "<data:post.title/>",
  "datePublished": "<data:post.timestampISO8601/>",
  "dateModified": "<data:post.timestampISO8601/>",
  "author": {
    "@type": "Person",
    "name": "<data:post.author.name/>"
  },
  "publisher": {
    "@type": "Organization",
    "name": "<data:blog.title/>"
  }
}
</script>
</b:if>`
    : '';

  const breadcrumbJsonLd = config.seo.enableBreadcrumbJsonLd
    ? `<b:if cond='data:view.isPost'>
<script type='application/ld+json'>
{
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  "itemListElement": [
    {
      "@type": "ListItem",
      "position": 1,
      "name": "${t.home}",
      "item": "<data:blog.homepageUrl/>"
    },
    {
      "@type": "ListItem",
      "position": 2,
      "name": "<data:post.title/>",
      "item": "<data:post.url.canonical/>"
    }
  ]
}
</script>
</b:if>`
    : '';

  const ageGateMarkup = config.enableAgeGate
    ? `<div aria-modal='true' class='vh-age-gate' id='vhAgeGate' role='dialog'>
  <div class='vh-age-card'>
    <div class='vh-age-badge'>18+</div>
    <h2>${t.ageTitle}</h2>
    <p>${t.ageDesc}</p>
    <div class='vh-age-actions'>
      <button class='vh-btn-primary' id='vhAgeEnterBtn' type='button'>${t.ageEnter}</button>
      <a class='vh-btn-ghost' href='${safeExitUrl}' rel='nofollow noopener'>${t.ageLeave}</a>
    </div>
    <p class='vh-age-note'>2257 &amp; DMCA Compliant · Preferences saved for 30 days</p>
  </div>
</div>`
    : '';

  const quickExitControl = config.enableQuickExit
    ? `<button class='vh-icon-btn' id='vhBlurToggle' title='${t.blurMode}' type='button'>
        <svg viewBox='0 0 24 24'><path d='M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z'/></svg>
        <span class='vh-hide-sm'>${t.blurMode}</span>
      </button>
      <a class='vh-exit-btn' href='${safeExitUrl}' rel='nofollow noopener' title='${t.quickExit}'>${t.quickExit}</a>`
    : '';

  const mobileDockMarkup = config.enableMobileDock
    ? `<nav aria-label='Mobile Quick Navigation' class='vh-mobile-dock'>
  <a class='vh-dock-item' href='/'>
    <svg viewBox='0 0 24 24'><path d='M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z'/></svg>
    <span>${t.mobileHome}</span>
  </a>
  <button class='vh-dock-item' id='vhDockDrawerBtn' type='button'>
    <svg viewBox='0 0 24 24'><path d='M4 6h16v2H4zm0 5h16v2H4zm0 5h16v2H4z'/></svg>
    <span>${t.mobileServices}</span>
  </button>
  <button class='vh-dock-item' id='vhDockSearchBtn' type='button'>
    <svg viewBox='0 0 24 24'><path d='M15.5 14h-.79l-.28-.27A6.47 6.47 0 0016 9.5 6.5 6.5 0 109.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z'/></svg>
    <span>Search</span>
  </button>
  <a class='vh-dock-item' href='/p/about-us.html'>
    <svg viewBox='0 0 24 24'><path d='M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z'/></svg>
    <span>${t.about}</span>
  </a>
</nav>`
    : '';

  const lazyAttr = config.seo.enableLazyLoading ? ` decoding='async' loading='lazy'` : '';

  const preserveWidgetWrap = (widgetMarkup: string) =>
    config.preserveAdSlots
      ? widgetMarkup
      : `<!-- Blogger widget container preserved as hidden for compatibility -->\n`;

  return `<?xml version="1.0" encoding="UTF-8" ?>
<!DOCTYPE html>
<html b:css='false' b:defaultwidgetversion='2' b:layoutsVersion='3' b:responsive='true' b:templateUrl='indie.xml' b:templateVersion='2.1.0' expr:dir='data:blog.languageDirection' xmlns='http://www.w3.org/1999/xhtml' xmlns:b='http://www.google.com/2005/gml/b' xmlns:data='http://www.google.com/2005/gml/data' xmlns:expr='http://www.google.com/2005/gml/expr'>
<head>
  <meta charset='UTF-8'/>
  <meta content='width=device-width, initial-scale=1, viewport-fit=cover' name='viewport'/>
  <meta content='text/html; charset=UTF-8' http-equiv='Content-Type'/>
  <meta content='blogger' name='generator'/>
  <meta content='${robotsContent}' name='robots'/>
  <meta content='${seoKeywords}' name='keywords'/>
${adultMetaTags}
${verificationMeta}
  <meta content='#0A0A0D' name='theme-color'/>
  <link expr:href='data:blog.homepageUrl + "favicon.ico"' rel='icon' type='image/x-icon'/>
  <link expr:href='data:blog.canonicalUrl' rel='canonical'/>
  <link expr:href='data:blog.homepageUrl + "feeds/posts/default?alt=rss"' expr:title='data:blog.title + " - RSS"' rel='alternate' type='application/rss+xml'/>

  <!-- Clean Dynamic Title & Meta Description -->
  <b:if cond='data:view.isHomepage'>
    <title><data:blog.title/></title>
    <b:if cond='data:blog.metaDescription'>
      <meta expr:content='data:blog.metaDescription' name='description'/>
      <meta expr:content='data:blog.metaDescription' property='og:description'/>
      <meta expr:content='data:blog.metaDescription' name='twitter:description'/>
    <b:else/>
      <meta content='${seoMetaDesc}' name='description'/>
      <meta content='${seoMetaDesc}' property='og:description'/>
      <meta content='${seoMetaDesc}' name='twitter:description'/>
    </b:if>
  <b:elseif cond='data:view.isSingleItem'/>
    <title><data:blog.pageName/> - <data:blog.title/></title>
    <b:if cond='data:blog.metaDescription'>
      <meta expr:content='data:blog.metaDescription' name='description'/>
      <meta expr:content='data:blog.metaDescription' property='og:description'/>
      <meta expr:content='data:blog.metaDescription' name='twitter:description'/>
    <b:else/>
      <meta content='${seoMetaDesc}' name='description'/>
      <meta content='${seoMetaDesc}' property='og:description'/>
      <meta content='${seoMetaDesc}' name='twitter:description'/>
    </b:if>
  <b:elseif cond='data:view.isError'/>
    <title>404 - <data:blog.title/></title>
    <meta content='${seoMetaDesc}' name='description'/>
  <b:else/>
    <title><data:blog.pageName/> - <data:blog.title/></title>
    <meta content='${seoMetaDesc}' name='description'/>
  </b:if>

  <!-- Open Graph & Twitter Cards -->
  <meta expr:content='data:blog.title' property='og:site_name'/>
  <meta expr:content='data:view.isSingleItem ? "article" : "website"' property='og:type'/>
  <meta expr:content='data:blog.canonicalUrl' property='og:url'/>
  <meta expr:content='data:view.isHomepage ? data:blog.title : data:blog.pageName' property='og:title'/>
  <meta expr:content='data:view.isHomepage ? data:blog.title : data:blog.pageName' name='twitter:title'/>
  <meta content='summary_large_image' name='twitter:card'/>
${twitterMeta}
${ogFallbackMarkup}

  <!-- Clean URL Parameter Stripping (?m=1) -->
  <script type='text/javascript'>
  //<![CDATA[
  (function(){
    var u = window.location.href;
    if (u.indexOf('?m=1') > -1 || u.indexOf('&m=1') > -1) {
      var clean = u.replace(/([?&])m=1(&|$)/, '$1').replace(/[?&]$/, '');
      if (window.history && window.history.replaceState) {
        window.history.replaceState({}, document.title, clean);
      }
    }
  })();
  //]]>
  </script>

  <!-- Performance Preconnect & Professional Typography -->
  <link href='https://fonts.googleapis.com' rel='preconnect'/>
  <link crossorigin='' href='https://fonts.gstatic.com' rel='preconnect'/>
  <link href='https://fonts.googleapis.com/css2?family=Outfit:wght@500;600;700&amp;family=Plus+Jakarta+Sans:wght@400;500;600;700&amp;display=swap' rel='stylesheet'/>

${websiteJsonLd}

<b:skin><![CDATA[
/*
Template Name: VelvetHub Pro Cinema Edition
Version: 2.1.0
Designed for: High-Speed Dark Media & Adult Portal Blogger Sites
*/
/* Variable definitions
====================
<Group description="Theme Palette">
<Variable name="body.background" description="Body Background" type="background" color="#0A0A0D" default="#0A0A0D none repeat scroll top left" value="#0A0A0D none repeat scroll top left"/>
<Variable name="body.font" description="Font" type="font" default="normal normal 15px Plus Jakarta Sans, sans-serif" value="normal normal 15px Plus Jakarta Sans, sans-serif"/>
<Variable name="body.text.color" description="Text Color" type="color" default="#F4F4F5" value="#F4F4F5"/>
<Variable name="body.link.color" description="Accent Link Color" type="color" default="${accent.primary}" value="${accent.primary}"/>
<Variable name="posts.background.color" description="Card Surface" type="color" default="#131318" value="#131318"/>
<Variable name="posts.title.color" description="Post Title Color" type="color" default="#FAFAFA" value="#FAFAFA"/>
<Variable name="posts.text.color" description="Post Text Color" type="color" default="#A1A1AA" value="#A1A1AA"/>
</Group>
*/

:root {
  --vh-bg: #0A0A0D;
  --vh-surface: #131318;
  --vh-surface-2: #1A1A22;
  --vh-border: rgba(255, 255, 255, 0.08);
  --vh-border-hover: rgba(255, 255, 255, 0.16);
  --vh-text: #F4F4F5;
  --vh-muted: #A1A1AA;
  --vh-accent: ${accent.primary};
  --vh-accent-hover: ${accent.primaryHover};
  --vh-accent-soft: ${accent.softBg};
  --vh-font-display: 'Outfit', system-ui, -apple-system, sans-serif;
  --vh-font-body: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
  --vh-radius: 10px;
}

*, *::before, *::after { box-sizing: border-box; }
html { scroll-behavior: smooth; }
body {
  margin: 0;
  padding: 0;
  background-color: var(--vh-bg);
  color: var(--vh-text);
  font-family: var(--vh-font-body);
  font-size: 15px;
  line-height: 1.6;
  min-height: 100vh;
  -webkit-font-smoothing: antialiased;
  overflow-x: hidden;
}
body.vh-discreet img,
body.vh-discreet .vh-thumb img,
body.vh-discreet .vh-theater-stage img,
body.vh-discreet .vh-theater-stage iframe {
  filter: blur(22px) brightness(0.45);
  transition: filter 0.25s ease;
}

a { color: inherit; text-decoration: none; transition: color 0.16s ease, background-color 0.16s ease, border-color 0.16s ease; }
img { max-width: 100%; height: auto; display: block; }
button { font-family: inherit; cursor: pointer; }
ul, ol { margin: 0; padding: 0; list-style: none; }

.vh-container {
  width: 100%;
  max-width: 1440px;
  margin: 0 auto;
  padding: 0 24px;
}

/* ===== Sticky Header ===== */
.vh-header {
  position: sticky;
  top: 0;
  z-index: 900;
  height: 64px;
  background: rgba(10, 10, 13, 0.92);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border-bottom: 1px solid var(--vh-border);
}
.vh-header-inner {
  height: 64px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
}
.vh-brand-wrap {
  display: flex;
  align-items: center;
  gap: 14px;
  flex-shrink: 0;
  min-width: 0;
}
.vh-menu-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 38px;
  height: 38px;
  border-radius: 8px;
  border: 1px solid var(--vh-border);
  background: var(--vh-surface);
  color: var(--vh-text);
  flex-shrink: 0;
}
.vh-menu-btn:hover { border-color: var(--vh-border-hover); background: var(--vh-surface-2); }
.vh-menu-btn svg { width: 20px; height: 20px; fill: currentColor; }

.vh-logo {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-family: var(--vh-font-display);
  font-size: clamp(17px, 2vw, 20px);
  font-weight: 700;
  letter-spacing: -0.02em;
  color: #FFFFFF;
  white-space: nowrap;
}
.vh-logo-mark {
  display: inline-block;
  padding: 2px 7px;
  border-radius: 5px;
  background: var(--vh-accent);
  color: #09090B;
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 0.02em;
}

/* Search Bar */
.vh-search-wrap {
  flex: 1;
  max-width: 520px;
  position: relative;
}
.vh-search-form {
  position: relative;
  display: flex;
  align-items: center;
}
.vh-search-form input {
  width: 100%;
  height: 40px;
  padding: 0 42px 0 40px;
  border-radius: 8px;
  border: 1px solid var(--vh-border);
  background: var(--vh-surface);
  color: var(--vh-text);
  font-size: 14px;
  outline: none;
  transition: border-color 0.16s ease, background-color 0.16s ease;
}
.vh-search-form input:focus {
  border-color: var(--vh-accent);
  background: var(--vh-surface-2);
}
.vh-search-form input::placeholder { color: #71717A; }
.vh-search-submit {
  position: absolute;
  left: 12px;
  background: transparent;
  border: 0;
  padding: 0;
  color: #71717A;
  display: flex;
}
.vh-search-submit svg { width: 18px; height: 18px; fill: currentColor; }
.vh-search-results {
  position: absolute;
  top: calc(100% + 6px);
  left: 0;
  right: 0;
  background: var(--vh-surface);
  border: 1px solid var(--vh-border-hover);
  border-radius: 10px;
  box-shadow: 0 18px 40px rgba(0, 0, 0, 0.55);
  max-height: 360px;
  overflow-y: auto;
  z-index: 950;
  display: none;
}
.vh-search-results.open { display: block; }
.vh-search-results a {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 14px;
  font-size: 14px;
  border-bottom: 1px solid var(--vh-border);
}
.vh-search-results a:last-child { border-bottom: 0; }
.vh-search-results a:hover { background: var(--vh-surface-2); color: var(--vh-accent); }

/* Header Right Actions */
.vh-header-actions {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-shrink: 0;
}
.vh-icon-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 36px;
  padding: 0 12px;
  border-radius: 8px;
  border: 1px solid var(--vh-border);
  background: var(--vh-surface);
  color: var(--vh-muted);
  font-size: 13px;
  font-weight: 500;
  white-space: nowrap;
}
.vh-icon-btn:hover, body.vh-discreet .vh-icon-btn {
  color: var(--vh-text);
  border-color: var(--vh-border-hover);
}
.vh-icon-btn svg { width: 16px; height: 16px; fill: currentColor; }
.vh-exit-btn {
  display: inline-flex;
  align-items: center;
  height: 36px;
  padding: 0 14px;
  border-radius: 8px;
  background: var(--vh-accent);
  color: #09090B;
  font-size: 13px;
  font-weight: 700;
  white-space: nowrap;
}
.vh-exit-btn:hover { background: var(--vh-accent-hover); }

/* ===== Secondary Category Bar ===== */
.vh-subnav {
  background: var(--vh-surface);
  border-bottom: 1px solid var(--vh-border);
}
.vh-subnav-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  height: 46px;
  overflow-x: auto;
  scrollbar-width: none;
}
.vh-subnav-inner::-webkit-scrollbar { display: none; }
.vh-subnav-links {
  display: flex;
  align-items: center;
  gap: 22px;
}
.vh-subnav-links a {
  font-size: 13px;
  font-weight: 600;
  color: var(--vh-muted);
  white-space: nowrap;
  padding: 12px 0;
  border-bottom: 2px solid transparent;
}
.vh-subnav-links a:hover, .vh-subnav-links a.active {
  color: #FFFFFF;
  border-bottom-color: var(--vh-accent);
}

/* ===== Slide-Out Drawer ===== */
.vh-drawer-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.7);
  z-index: 980;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.2s ease;
}
.vh-drawer-backdrop.open { opacity: 1; pointer-events: auto; }
.vh-drawer {
  position: fixed;
  top: 0;
  left: 0;
  bottom: 0;
  width: 290px;
  max-width: 85vw;
  background: var(--vh-surface);
  border-right: 1px solid var(--vh-border);
  z-index: 990;
  transform: translateX(-100%);
  transition: transform 0.24s cubic-bezier(0.16, 1, 0.3, 1);
  display: flex;
  flex-direction: column;
  overflow-y: auto;
}
.vh-drawer.open { transform: translateX(0); }
.vh-drawer-head {
  height: 64px;
  padding: 0 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid var(--vh-border);
}
.vh-drawer-section { padding: 16px 20px; border-bottom: 1px solid var(--vh-border); }
.vh-drawer-heading {
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: #71717A;
  margin-bottom: 10px;
}
.vh-drawer-list li a {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 9px 10px;
  border-radius: 7px;
  font-size: 14px;
  color: var(--vh-muted);
}
.vh-drawer-list li a:hover { background: var(--vh-surface-2); color: #FFFFFF; }
.vh-drawer-count { font-size: 12px; color: #71717A; font-variant-numeric: tabular-nums; }

/* ===== Main Layout & Ad Containers ===== */
.vh-main-shell {
  padding-top: 24px;
  padding-bottom: 56px;
}
.vh-ad-slot {
  margin: 0 auto 20px;
  padding: 12px;
  border-radius: var(--vh-radius);
  background: var(--vh-surface);
  border: 1px solid var(--vh-border);
  text-align: center;
  max-width: 100%;
  overflow-x: auto;
}
.vh-ad-postTop, .vh-ad-postBottom {
  margin: 18px 0;
}
.vh-ad-inner {
  display: flex;
  justify-content: center;
  align-items: center;
  flex-wrap: wrap;
  max-width: 100%;
}
.vh-ad-inner iframe, .vh-ad-inner img {
  max-width: 100%;
}
.vh-ad-label {
  font-size: 11px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #71717A;
  margin-bottom: 8px;
}
.vh-direct-cta {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 40px;
  padding: 0 20px;
  border-radius: 8px;
  background: var(--vh-accent);
  color: #09090B;
  font-family: var(--vh-font-display);
  font-size: 14px;
  font-weight: 700;
  text-decoration: none;
}
.vh-direct-cta:hover { background: var(--vh-accent-hover); }

.vh-layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 320px;
  gap: 28px;
  align-items: start;
}
@media (max-width: 1080px) {
  .vh-layout { grid-template-columns: minmax(0, 1fr); }
}

/* ===== Breadcrumbs & Section Headings ===== */
.vh-breadcrumb {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: var(--vh-muted);
  margin-bottom: 18px;
  flex-wrap: wrap;
}
.vh-breadcrumb a:hover { color: var(--vh-accent); }
.vh-section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 18px;
}
.vh-section-title {
  font-family: var(--vh-font-display);
  font-size: clamp(18px, 2.2vw, 22px);
  font-weight: 700;
  letter-spacing: -0.01em;
  color: #FFFFFF;
  margin: 0;
}

/* ===== Cinema Card Grid ===== */
.vh-post-grid {
  display: grid;
  grid-template-columns: repeat(${config.gridColumnsDesktop}, minmax(0, 1fr));
  gap: 18px;
}
@media (max-width: 1280px) {
  .vh-post-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
}
@media (max-width: 760px) {
  .vh-post-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
}
@media (max-width: 460px) {
  .vh-post-grid { grid-template-columns: minmax(0, 1fr); }
}

.vh-card {
  background: var(--vh-surface);
  border: 1px solid var(--vh-border);
  border-radius: var(--vh-radius);
  overflow: hidden;
  content-visibility: auto;
  contain-intrinsic-size: 280px;
  transition: transform 0.18s ease, border-color 0.18s ease;
}
.vh-card:hover {
  transform: translateY(-2px);
  border-color: var(--vh-border-hover);
}
.vh-thumb {
  position: relative;
  display: block;
  width: 100%;
  aspect-ratio: 16 / 9;
  background: #18181F;
  overflow: hidden;
}
.vh-thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.28s ease;
}
.vh-card:hover .vh-thumb img { transform: scale(1.04); }
.vh-thumb-scrim {
  position: absolute;
  inset: 0;
  background: linear-gradient(to top, rgba(0, 0, 0, 0.72) 0%, transparent 45%);
  pointer-events: none;
}
.vh-quality-tag {
  position: absolute;
  top: 8px;
  left: 8px;
  padding: 2px 6px;
  border-radius: 4px;
  background: rgba(9, 9, 11, 0.85);
  border: 1px solid rgba(255, 255, 255, 0.14);
  color: var(--vh-accent);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.04em;
}
.vh-duration-tag {
  position: absolute;
  right: 8px;
  bottom: 8px;
  padding: 2px 6px;
  border-radius: 4px;
  background: rgba(9, 9, 11, 0.88);
  color: #FFFFFF;
  font-size: 11px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}
.vh-card-body { padding: 12px 14px 14px; }
.vh-card-title {
  margin: 0 0 6px;
  font-family: var(--vh-font-display);
  font-size: 15px;
  font-weight: 600;
  line-height: 1.38;
  color: #FAFAFA;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.vh-card:hover .vh-card-title { color: var(--vh-accent); }
.vh-card-meta {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: #71717A;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* ===== Single Post / Theater Mode ===== */
.vh-single-article {
  background: var(--vh-surface);
  border: 1px solid var(--vh-border);
  border-radius: 12px;
  padding: 24px;
}
@media (max-width: 640px) {
  .vh-single-article { padding: 16px; }
}
.vh-single-title {
  font-family: var(--vh-font-display);
  font-size: clamp(21px, 3vw, 30px);
  font-weight: 700;
  line-height: 1.25;
  color: #FFFFFF;
  margin: 0 0 12px;
}
.vh-single-meta-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding-bottom: 16px;
  margin-bottom: 20px;
  border-bottom: 1px solid var(--vh-border);
  font-size: 13px;
  color: var(--vh-muted);
}
.vh-single-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}
.vh-action-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 36px;
  padding: 0 14px;
  border-radius: 7px;
  border: 1px solid var(--vh-border);
  background: var(--vh-surface-2);
  color: var(--vh-text);
  font-size: 13px;
  font-weight: 500;
}
.vh-action-btn:hover { border-color: var(--vh-accent); color: var(--vh-accent); }
.vh-post-body {
  font-size: 15.5px;
  line-height: 1.75;
  color: #D4D4D8;
  overflow-wrap: anywhere;
}
.vh-post-body h2, .vh-post-body h3 {
  font-family: var(--vh-font-display);
  color: #FFFFFF;
  margin: 24px 0 10px;
}
.vh-post-body a { color: var(--vh-accent); text-decoration: underline; text-underline-offset: 3px; }
.vh-post-body iframe, .vh-post-body video {
  width: 100%;
  aspect-ratio: 16 / 9;
  border-radius: 10px;
  border: 1px solid var(--vh-border);
  background: #000000;
  margin: 14px 0;
}
.vh-post-body img {
  border-radius: 10px;
  margin: 14px auto;
}
.vh-tags-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  margin-top: 22px;
  padding-top: 16px;
  border-top: 1px solid var(--vh-border);
  font-size: 13px;
  color: var(--vh-muted);
}
.vh-tags-row a { color: var(--vh-text); }
.vh-tags-row a:hover { color: var(--vh-accent); }

.vh-post-nav {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  margin-top: 20px;
}
.vh-post-nav a {
  padding: 12px 16px;
  border-radius: 8px;
  border: 1px solid var(--vh-border);
  background: var(--vh-surface-2);
  font-size: 13px;
  font-weight: 600;
  text-align: center;
}
.vh-post-nav a:hover { border-color: var(--vh-accent); color: var(--vh-accent); }

/* Related Posts Grid */
.vh-related-wrap { margin-top: 28px; }
.vh-related-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
}
@media (max-width: 720px) {
  .vh-related-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}

/* ===== Sidebar ===== */
.vh-sidebar {
  display: flex;
  flex-direction: column;
  gap: 20px;
}
.vh-sidebar .widget {
  background: var(--vh-surface);
  border: 1px solid var(--vh-border);
  border-radius: var(--vh-radius);
  padding: 18px;
}
.vh-sidebar .widget > h3,
.vh-sidebar .widget > h2 {
  font-family: var(--vh-font-display);
  font-size: 15px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: #FFFFFF;
  margin: 0 0 14px;
  padding-bottom: 10px;
  border-bottom: 1px solid var(--vh-border);
}
.vh-pop-item {
  display: flex;
  gap: 12px;
  padding: 10px 0;
  border-bottom: 1px solid var(--vh-border);
}
.vh-pop-item:last-child { border-bottom: 0; padding-bottom: 0; }
.vh-pop-thumb {
  width: 108px;
  aspect-ratio: 16 / 9;
  border-radius: 6px;
  overflow: hidden;
  flex-shrink: 0;
  background: #1B1B24;
}
.vh-pop-thumb img { width: 100%; height: 100%; object-fit: cover; }
.vh-pop-title {
  font-size: 13.5px;
  font-weight: 600;
  line-height: 1.35;
  color: #E4E4E7;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.vh-pop-title:hover { color: var(--vh-accent); }

/* ===== Pagination ===== */
.vh-pager {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin-top: 28px;
}
.vh-pager a, .vh-pager span {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 40px;
  height: 40px;
  padding: 0 14px;
  border-radius: 8px;
  border: 1px solid var(--vh-border);
  background: var(--vh-surface);
  font-size: 13px;
  font-weight: 600;
  color: var(--vh-text);
}
.vh-pager a:hover { border-color: var(--vh-accent); color: var(--vh-accent); }

/* ===== Comments ===== */
.vh-comments {
  margin-top: 28px;
  padding-top: 22px;
  border-top: 1px solid var(--vh-border);
}
.vh-comments .comment-block {
  background: var(--vh-surface-2);
  border: 1px solid var(--vh-border);
  border-radius: 8px;
  padding: 12px 14px;
  margin-bottom: 12px;
}
.vh-comments .comment-header { font-size: 13px; font-weight: 600; color: #FFFFFF; margin-bottom: 4px; }
.vh-comments .comment-content { font-size: 14px; color: #D4D4D8; }

/* ===== Footer ===== */
.vh-footer {
  background: #070709;
  border-top: 1px solid var(--vh-border);
  padding: 32px 0 48px;
}
.vh-footer-inner {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  font-size: 13px;
  color: #71717A;
}
.vh-footer-links {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
}
.vh-footer-links a:hover { color: var(--vh-text); }

/* ===== 18+ Age Verification Gate ===== */
.vh-age-gate {
  position: fixed;
  inset: 0;
  z-index: 9999;
  display: none;
  align-items: center;
  justify-content: center;
  padding: 20px;
  background: rgba(5, 5, 7, 0.94);
  backdrop-filter: blur(16px);
}
.vh-age-gate.active { display: flex; }
.vh-age-card {
  width: 100%;
  max-width: 460px;
  background: #131318;
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 14px;
  padding: 32px 28px;
  text-align: center;
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.75);
}
.vh-age-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 52px;
  height: 52px;
  border-radius: 12px;
  background: var(--vh-accent-soft);
  border: 1px solid var(--vh-accent);
  color: var(--vh-accent);
  font-family: var(--vh-font-display);
  font-size: 18px;
  font-weight: 700;
  margin-bottom: 16px;
}
.vh-age-card h2 {
  font-family: var(--vh-font-display);
  font-size: 22px;
  font-weight: 700;
  color: #FFFFFF;
  margin: 0 0 10px;
}
.vh-age-card p {
  font-size: 14px;
  color: #A1A1AA;
  margin: 0 0 22px;
}
.vh-age-actions {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.vh-btn-primary {
  height: 44px;
  border: 0;
  border-radius: 8px;
  background: var(--vh-accent);
  color: #09090B;
  font-size: 14px;
  font-weight: 700;
}
.vh-btn-primary:hover { background: var(--vh-accent-hover); }
.vh-btn-ghost {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 42px;
  border-radius: 8px;
  border: 1px solid var(--vh-border);
  color: #A1A1AA;
  font-size: 13px;
  font-weight: 600;
}
.vh-btn-ghost:hover { border-color: var(--vh-border-hover); color: #FFFFFF; }
.vh-age-note { font-size: 11.5px !important; color: #71717A !important; margin: 16px 0 0 !important; }

/* ===== Mobile Sticky Dock (<= 768px) ===== */
.vh-mobile-dock { display: none; }
@media (max-width: 768px) {
  .vh-hide-sm { display: none; }
  .vh-container { padding: 0 14px; }
  .vh-search-wrap { display: none; }
  .vh-search-wrap.mobile-open {
    display: block;
    position: fixed;
    top: 64px;
    left: 0;
    right: 0;
    max-width: none;
    padding: 10px 14px;
    background: var(--vh-surface);
    border-bottom: 1px solid var(--vh-border);
    z-index: 890;
  }
  .vh-mobile-dock {
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    height: calc(58px + env(safe-area-inset-bottom));
    padding-bottom: env(safe-area-inset-bottom);
    background: rgba(13, 13, 18, 0.96);
    backdrop-filter: blur(12px);
    border-top: 1px solid var(--vh-border);
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    z-index: 920;
  }
  .vh-dock-item {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 3px;
    background: transparent;
    border: 0;
    color: #A1A1AA;
    font-size: 11px;
    font-weight: 600;
  }
  .vh-dock-item svg { width: 20px; height: 20px; fill: currentColor; }
  .vh-dock-item:hover { color: var(--vh-accent); }
  body { padding-bottom: calc(68px + env(safe-area-inset-bottom)); }
}

/* Scroll to top */
.vh-top-btn {
  position: fixed;
  right: 22px;
  bottom: 76px;
  width: 40px;
  height: 40px;
  border-radius: 8px;
  border: 1px solid var(--vh-border);
  background: var(--vh-surface);
  color: var(--vh-text);
  display: none;
  align-items: center;
  justify-content: center;
  z-index: 850;
}
.vh-top-btn.visible { display: flex; }
.vh-top-btn svg { width: 20px; height: 20px; fill: currentColor; }

/* Toast */
.vh-toast {
  position: fixed;
  bottom: 78px;
  left: 50%;
  transform: translateX(-50%);
  background: #18181B;
  border: 1px solid var(--vh-accent);
  color: #FFFFFF;
  padding: 9px 16px;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 500;
  z-index: 9999;
  display: none;
}

.vh-legacy-hidden { display: none !important; }
]]></b:skin>

<b:template-skin><![CDATA[
body#layout { background: #141418; color: #fff; }
body#layout .vh-header { position: relative; }
body#layout .vh-layout { display: block; }
]]></b:template-skin>
</head>

<body>
${ageGateMarkup}

<header class='vh-header'>
  <div class='vh-container vh-header-inner'>
    <div class='vh-brand-wrap'>
      <button aria-label='Open Menu' class='vh-menu-btn' id='vhOpenDrawer' type='button'>
        <svg viewBox='0 0 24 24'><path d='M3 6h18v2H3V6zm0 5h18v2H3v-2zm0 5h18v2H3v-2z'/></svg>
      </button>
      <b:section class='vh-header-logo' id='header' maxwidgets='3' name='Header Logo' showaddelement='yes'>
        <b:widget id='Header1' locked='true' title='${safeSiteName}' type='Header' version='2' visible='true'>
          <b:includable id='main'>
            <a class='vh-logo' expr:href='data:blog.homepageUrl'>
              <span>${safeSiteName}</span>
              <span class='vh-logo-mark'>18+</span>
            </a>
          </b:includable>
        </b:widget>
        <b:widget id='BlogSearch1' locked='true' title='Search' type='BlogSearch' version='2' visible='false'>
          <b:includable id='main'>
            <span class='vh-legacy-hidden'/>
          </b:includable>
        </b:widget>
        <b:widget id='Label1' locked='false' title='Labels' type='Label' version='2' visible='false'>
          <b:includable id='main'>
            <span class='vh-legacy-hidden'/>
          </b:includable>
        </b:widget>
      </b:section>
    </div>

    <div class='vh-search-wrap' id='vhSearchWrap'>
      <form class='vh-search-form' expr:action='data:blog.searchUrl' method='get'>
        <button aria-label='Search' class='vh-search-submit' type='submit'>
          <svg viewBox='0 0 24 24'><path d='M15.5 14h-.79l-.28-.27A6.47 6.47 0 0016 9.5 6.5 6.5 0 109.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z'/></svg>
        </button>
        <input autocomplete='off' expr:value='data:view.isSearch ? data:view.search.query.escaped : ""' id='vhLiveSearchInput' name='q' placeholder='${t.searchPlaceholder}' type='text'/>
      </form>
      <div class='vh-search-results' id='vhSearchResults'/>
    </div>

    <div class='vh-header-actions'>
      ${quickExitControl}
    </div>
  </div>
</header>

<nav aria-label='Primary Categories' class='vh-subnav'>
  <div class='vh-container vh-subnav-inner'>
    <div class='vh-subnav-links'>
      <a class='active' expr:href='data:blog.homepageUrl'>${t.home}</a>
      <a href='/search/label/Trending?&amp;max-results=12'>${t.trending}</a>
      <a href='/search/label/4K?&amp;max-results=12'>4K Ultra HD</a>
      <a href='/search/label/Featured?&amp;max-results=12'>Featured</a>
      <a href='/p/sitemap.html'>${t.sitemap}</a>
      <a href='/p/about-us.html'>${t.about}</a>
    </div>
  </div>
</nav>

<!-- Slide-Out Category & Links Drawer -->
<div class='vh-drawer-backdrop' id='vhDrawerBackdrop'/>
<aside aria-label='Site Navigation Drawer' class='vh-drawer' id='vhDrawer'>
  <div class='vh-drawer-head'>
    <span class='vh-logo'>${safeSiteName}</span>
    <button aria-label='Close Menu' class='vh-menu-btn' id='vhCloseDrawer' type='button'>
      <svg viewBox='0 0 24 24'><path d='M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z'/></svg>
    </button>
  </div>

  <div class='vh-drawer-section'>
    <div class='vh-drawer-heading'>${t.categories}</div>
    <b:section id='drawer-labels' name='Drawer Categories' showaddelement='yes'>
      <b:widget id='Label2' locked='false' title='Categories' type='Label' version='2' visible='true'>
        <b:includable id='main'>
          <ul class='vh-drawer-list'>
            <b:loop values='data:labels' var='label'>
              <li>
                <a expr:href='data:label.url + "?&amp;max-results=12"'>
                  <span><data:label.name/></span>
                  <span class='vh-drawer-count'><data:label.count/></span>
                </a>
              </li>
            </b:loop>
          </ul>
        </b:includable>
      </b:widget>
    </b:section>
  </div>

  <div class='vh-drawer-section'>
    <div class='vh-drawer-heading'>Pages &amp; Info</div>
    <b:section id='backer-right' name='Drawer Links' showaddelement='yes'>
      <b:widget id='LinkList1' locked='true' title='Menu' type='LinkList' version='2' visible='true'>
        <b:widget-settings>
          <b:widget-setting name='link-0'>/p/about-us.html</b:widget-setting>
          <b:widget-setting name='text-0'>${t.about}</b:widget-setting>
          <b:widget-setting name='link-1'>/p/contact-us.html</b:widget-setting>
          <b:widget-setting name='text-1'>${t.contact}</b:widget-setting>
          <b:widget-setting name='link-2'>/p/privacy-policy.html</b:widget-setting>
          <b:widget-setting name='text-2'>${t.privacy}</b:widget-setting>
          <b:widget-setting name='link-3'>/p/terms-of-service-.html</b:widget-setting>
          <b:widget-setting name='text-3'>${t.terms}</b:widget-setting>
          <b:widget-setting name='link-4'>/p/sitemap.html</b:widget-setting>
          <b:widget-setting name='text-4'>${t.sitemap}</b:widget-setting>
          <b:widget-setting name='link-5'>/p/dmca.html</b:widget-setting>
          <b:widget-setting name='text-5'>${t.dmca}</b:widget-setting>
        </b:widget-settings>
        <b:includable id='main'>
          <ul class='vh-drawer-list'>
            <b:loop values='data:links' var='link'>
              <li><a expr:href='data:link.target'><data:link.name/></a></li>
            </b:loop>
          </ul>
        </b:includable>
      </b:widget>
      <b:widget id='HTML1' locked='true' title='Legacy Notifications' type='HTML' version='2' visible='false'>
        <b:includable id='main'><span class='vh-legacy-hidden'/></b:includable>
      </b:widget>
      <b:widget id='HTML2' locked='false' title='Legacy Brand Tag' type='HTML' version='1' visible='false'>
        <b:includable id='main'><span class='vh-legacy-hidden'/></b:includable>
      </b:widget>
    </b:section>
  </div>
</aside>

<main class='vh-container vh-main-shell'>
  <!-- Header Ad Placement -->
  ${headerAdsXml}

  <!-- Top Responsive Ad Banner Section -->
  <b:section class='vh-banner-section' id='banner' name='Top Banner &amp; Ads' showaddelement='yes'>
    ${preserveWidgetWrap(`<b:widget id='HTML12' locked='false' title='Top Network Ad' type='HTML' visible='true'>
      <b:includable id='main'>
        <b:if cond='data:content != ""'>
          <div class='vh-ad-slot'>
            <div class='vh-ad-label'>${t.adLabel}</div>
            <div class='vh-ad-inner'><data:content/></div>
          </div>
        </b:if>
      </b:includable>
    </b:widget>`)}
    <b:widget id='HTML3' locked='false' title='Legacy Banner' type='HTML' visible='false'>
      <b:includable id='main'><span class='vh-legacy-hidden'/></b:includable>
    </b:widget>
  </b:section>

  <div class='vh-layout'>
    <!-- Main Feed / Theater Area -->
    <b:section class='vh-main-col' id='main' name='Main Content' showaddelement='yes'>
      <b:widget id='LinkList2' locked='false' title='Secondary Links' type='LinkList' visible='false'>
        <b:includable id='main'><span class='vh-legacy-hidden'/></b:includable>
      </b:widget>
      ${preserveWidgetWrap(`<b:widget id='HTML13' locked='false' title='Leaderboard 728x90' type='HTML' visible='true'>
        <b:includable id='main'>
          <b:if cond='data:content != ""'>
            <div class='vh-ad-slot'>
              <div class='vh-ad-label'>${t.adLabel}</div>
              <div class='vh-ad-inner'><data:content/></div>
            </div>
          </b:if>
        </b:includable>
      </b:widget>`)}
      <b:widget id='Blog1' locked='true' title='Blog Posts' type='Blog' version='2' visible='true'>
        <b:includable id='main' var='top'>
          <!-- Breadcrumb -->
          <b:if cond='!data:view.isHomepage'>
            <div class='vh-breadcrumb'>
              <a expr:href='data:blog.homepageUrl'>${t.home}</a>
              <span>/</span>
              <span><data:blog.pageName/></span>
            </div>
          </b:if>

          <b:if cond='data:view.isMultipleItems'>
            <div class='vh-section-header'>
              <h1 class='vh-section-title'>
                <b:if cond='data:view.isHomepage'>
                  ${safeTagline}
                <b:else/>
                  <data:blog.pageName/>
                </b:if>
              </h1>
            </div>
            <div class='vh-post-grid'>
              <b:loop values='data:posts' var='post'>
                <article class='vh-card'>
                  <a class='vh-thumb' expr:href='data:post.url' expr:title='data:post.title'>
                    <b:if cond='data:post.featuredImage'>
                      <img${lazyAttr} expr:alt='data:post.title' expr:src='resizeImage(data:post.featuredImage, 640, "16:9")'/>
                    <b:else/>
                      <div style='width:100%;height:100%;display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,#181820,#0d0d12);color:#52525B;font-size:13px;font-weight:600;'>HD MEDIA</div>
                    </b:if>
                    <div class='vh-thumb-scrim'/>
                    <span class='vh-quality-tag'>HD</span>
                    ${config.showDurationBadge ? `<span class='vh-duration-tag'>WATCH</span>` : ''}
                  </a>
                  <div class='vh-card-body'>
                    <h2 class='vh-card-title'>
                      <a expr:href='data:post.url'><data:post.title/></a>
                    </h2>
                    <div class='vh-card-meta'>
                      <b:if cond='data:post.labels'>
                        <span><data:post.labels.first.name/></span>
                        <span>·</span>
                      </b:if>
                      <span><data:post.date/></span>
                    </div>
                  </div>
                </article>
              </b:loop>
            </div>

            <!-- Clean Pagination -->
            <div class='vh-pager'>
              <b:if cond='data:newerPageUrl'>
                <a expr:href='data:newerPageUrl'>&#8592; ${t.newer}</a>
              </b:if>
              <b:if cond='data:olderPageUrl'>
                <a expr:href='data:olderPageUrl'>${t.loadMore} &#8594;</a>
              </b:if>
            </div>
          <b:else/>
            <!-- Single Post / Page Theater View -->
            <b:loop values='data:posts' var='post'>
              <article class='vh-single-article'>
                <h1 class='vh-single-title'><data:post.title/></h1>
                <div class='vh-single-meta-bar'>
                  <div>
                    <span><data:post.author.name/></span>
                    <span> · </span>
                    <span><data:post.date/></span>
                  </div>
                  <div class='vh-single-actions'>
                    <button class='vh-action-btn' id='vhSavePostBtn' type='button'>${t.bookmark}</button>
                    <button class='vh-action-btn' id='vhCopyLinkBtn' type='button'>${t.copyLink}</button>
                  </div>
                </div>

                <!-- Post Top Ad Placement -->
                ${postTopAdsXml}

                <div class='vh-post-body vh-theater-stage'>
                  <data:post.body/>
                </div>

                <!-- Post Bottom Ad Placement -->
                ${postBottomAdsXml}

                <b:if cond='data:post.labels'>
                  <div class='vh-tags-row'>
                    <span>Tags:</span>
                    <b:loop values='data:post.labels' var='label'>
                      <a expr:href='data:label.url'><data:label.name/></a>
                    </b:loop>
                  </div>
                </b:if>

                <div class='vh-post-nav'>
                  <b:if cond='data:newerPageUrl'>
                    <a expr:href='data:newerPageUrl'>&#8592; ${t.newer}</a>
                  <b:else/>
                    <span style='opacity:0.4;text-align:center;padding:12px;'>&#8592; ${t.newer}</span>
                  </b:if>
                  <b:if cond='data:olderPageUrl'>
                    <a expr:href='data:olderPageUrl'>${t.older} &#8594;</a>
                  <b:else/>
                    <span style='opacity:0.4;text-align:center;padding:12px;'>${t.older} &#8594;</span>
                  </b:if>
                </div>

                <!-- Clean Related Posts -->
                <b:if cond='data:view.isPost and data:post.labels'>
                  <div class='vh-related-wrap' id='vhRelatedWrap'>
                    <h3 class='vh-section-title' style='margin-bottom:14px;'>${t.relatedTitle}</h3>
                    <div class='vh-related-grid' expr:data-label='data:post.labels.first.name' id='vhRelatedGrid'/>
                  </div>
                </b:if>

                <!-- Comments -->
                <b:if cond='data:post.allowComments'>
                  <div class='vh-comments' id='comments'>
                    <h3 class='vh-section-title' style='margin-bottom:14px;'>${t.comments} (<data:post.numberOfComments/>)</h3>
                    <b:include data='post' name='commentPicker'/>
                  </div>
                </b:if>

                ${articleJsonLd}
                ${breadcrumbJsonLd}
              </article>
            </b:loop>
          </b:if>
        </b:includable>
      </b:widget>
      <b:widget id='HTML5' locked='true' title='Legacy Social' type='HTML' version='2' visible='false'>
        <b:includable id='main'><span class='vh-legacy-hidden'/></b:includable>
      </b:widget>
      <b:widget id='PopularPosts3' locked='false' title='Popular Feed' type='PopularPosts' visible='false'>
        <b:includable id='main'><span class='vh-legacy-hidden'/></b:includable>
      </b:widget>
    </b:section>

    <!-- Sidebar -->
    <aside class='vh-sidebar'>
      <!-- Sidebar Ad Placement -->
      ${sidebarAdsXml}

      <b:section id='sidebar' name='Sidebar Widgets' preferred='yes' showaddelement='yes'>
        ${preserveWidgetWrap(`<b:widget id='HTML11' locked='false' title='Sidebar Native Ad' type='HTML' visible='true'>
          <b:includable id='main'>
            <b:if cond='data:content != ""'>
              <div class='vh-ad-slot' style='margin-bottom:0;'>
                <div class='vh-ad-label'>${t.adLabel}</div>
                <div class='vh-ad-inner'><data:content/></div>
              </div>
            </b:if>
          </b:includable>
        </b:widget>
        <b:widget id='HTML9' locked='false' title='Sidebar 300x250' type='HTML' visible='true'>
          <b:includable id='main'>
            <b:if cond='data:content != ""'>
              <div class='vh-ad-slot' style='margin-bottom:0;'>
                <div class='vh-ad-label'>${t.adLabel}</div>
                <div class='vh-ad-inner'><data:content/></div>
              </div>
            </b:if>
          </b:includable>
        </b:widget>`)}

        <b:widget id='PopularPosts1' locked='true' title='${t.popularTitle}' type='PopularPosts' version='2' visible='true'>
          <b:widget-settings>
            <b:widget-setting name='numItemsToShow'>6</b:widget-setting>
            <b:widget-setting name='showThumbnails'>true</b:widget-setting>
            <b:widget-setting name='showSnippets'>false</b:widget-setting>
            <b:widget-setting name='timeRange'>LAST_WEEK</b:widget-setting>
          </b:widget-settings>
          <b:includable id='main'>
            <b:if cond='data:title != ""'><h3><data:title/></h3></b:if>
            <div class='widget-content'>
              <b:loop values='data:posts' var='post'>
                <div class='vh-pop-item'>
                  <b:if cond='data:post.featuredImage'>
                    <a class='vh-pop-thumb' expr:href='data:post.url'>
                      <img${lazyAttr} expr:alt='data:post.title' expr:src='resizeImage(data:post.featuredImage, 240, "16:9")'/>
                    </a>
                  </b:if>
                  <a class='vh-pop-title' expr:href='data:post.url'><data:post.title/></a>
                </div>
              </b:loop>
            </div>
          </b:includable>
        </b:widget>

        ${preserveWidgetWrap(`<b:widget id='HTML10' locked='false' title='Sidebar Responsive Ad' type='HTML' visible='true'>
          <b:includable id='main'>
            <b:if cond='data:content != ""'>
              <div class='vh-ad-slot' style='margin-bottom:0;'>
                <div class='vh-ad-label'>${t.adLabel}</div>
                <div class='vh-ad-inner'><data:content/></div>
              </div>
            </b:if>
          </b:includable>
        </b:widget>
        <b:widget id='AdSense1' locked='false' title='AdSense Slot 1' type='AdSense' visible='true'>
          <b:includable id='main'><div class='widget-content'><data:adCode/></div></b:includable>
        </b:widget>
        <b:widget id='AdSense2' locked='false' title='AdSense Slot 2' type='AdSense' visible='true'>
          <b:includable id='main'><div class='widget-content'><data:adCode/></div></b:includable>
        </b:widget>`)}

        <!-- Preserved Legacy Widgets (Hidden for clean layout & backward compatibility) -->
        <b:widget id='PopularPosts2' locked='false' title='Popular Archive' type='PopularPosts' visible='false'>
          <b:includable id='main'><span class='vh-legacy-hidden'/></b:includable>
        </b:widget>
        <b:widget id='HTML8' locked='true' title='About Me' type='HTML' visible='false'>
          <b:includable id='main'><span class='vh-legacy-hidden'/></b:includable>
        </b:widget>
        <b:widget id='HTML7' locked='true' title='Follow By Email' type='HTML' visible='false'>
          <b:includable id='main'><span class='vh-legacy-hidden'/></b:includable>
        </b:widget>
        <b:widget id='Attribution1' locked='false' title='Attribution' type='Attribution' visible='false'>
          <b:includable id='main'><span class='vh-legacy-hidden'/></b:includable>
        </b:widget>
        <b:widget id='BlogArchive1' locked='false' title='Archive' type='BlogArchive' visible='false'>
          <b:includable id='main'><span class='vh-legacy-hidden'/></b:includable>
        </b:widget>
        <b:widget id='ReportAbuse1' locked='false' title='Report Abuse' type='ReportAbuse' visible='false'>
          <b:includable id='main'><span class='vh-legacy-hidden'/></b:includable>
        </b:widget>
        <b:widget id='PageList1' locked='false' title='Pages' type='PageList' visible='false'>
          <b:includable id='main'><span class='vh-legacy-hidden'/></b:includable>
        </b:widget>
        <b:widget id='Profile1' locked='false' title='Profile' type='Profile' visible='false'>
          <b:includable id='main'><span class='vh-legacy-hidden'/></b:includable>
        </b:widget>
        <b:widget id='FeaturedPost1' locked='false' title='Featured Post' type='FeaturedPost' visible='false'>
          <b:includable id='main'><span class='vh-legacy-hidden'/></b:includable>
        </b:widget>
      </b:section>
    </aside>
  </div>

  <!-- Footer Ad Placement -->
  ${footerAdsXml}

  <!-- Bottom Ad Slot & Preserved Footer Widgets -->
  <b:section id='template-script' name='Footer Widgets' showaddelement='yes'>
    ${preserveWidgetWrap(`<b:widget id='HTML14' locked='false' title='Footer Network Ad' type='HTML' visible='true'>
      <b:includable id='main'>
        <b:if cond='data:content != ""'>
          <div class='vh-ad-slot'>
            <div class='vh-ad-label'>${t.adLabel}</div>
            <div class='vh-ad-inner'><data:content/></div>
          </div>
        </b:if>
      </b:includable>
    </b:widget>`)}
    <b:widget id='HTML4' locked='false' title='Legacy Script' type='HTML' visible='false'>
      <b:includable id='main'><span class='vh-legacy-hidden'/></b:includable>
    </b:widget>
    <b:widget id='ContactForm1' locked='false' title='Contact Form' type='ContactForm' visible='false'>
      <b:includable id='main'><span class='vh-legacy-hidden'/></b:includable>
    </b:widget>
    <b:widget id='Stats1' locked='false' title='Stats' type='Stats' visible='false'>
      <b:includable id='main'><span class='vh-legacy-hidden'/></b:includable>
    </b:widget>
    <b:widget id='HTML6' locked='false' title='Legacy Floating Contact' type='HTML' visible='false'>
      <b:includable id='main'><span class='vh-legacy-hidden'/></b:includable>
    </b:widget>
  </b:section>
</main>

<footer class='vh-footer'>
  <div class='vh-container vh-footer-inner'>
    <div>&#169; 2026 ${safeSiteName}. 18+ Adults Only · 2257 &amp; DMCA Notice.</div>
    <div class='vh-footer-links'>
      <a href='/p/about-us.html'>${t.about}</a>
      <a href='/p/privacy-policy.html'>${t.privacy}</a>
      <a href='/p/terms-of-service-.html'>${t.terms}</a>
      <a href='/p/dmca.html'>${t.dmca}</a>
      <a href='/p/contact-us.html'>${t.contact}</a>
    </div>
  </div>
</footer>

${mobileDockMarkup}

<button aria-label='Scroll to top' class='vh-top-btn' id='vhTopBtn' type='button'>
  <svg viewBox='0 0 24 24'><path d='M7.41 15.41L12 10.83l4.59 4.58L18 14l-6-6-6 6z'/></svg>
</button>
<div class='vh-toast' id='vhToast'/>

<script type='text/javascript'>
//<![CDATA[
(function () {
  function showToast(msg) {
    var toast = document.getElementById('vhToast');
    if (!toast) return;
    toast.textContent = msg;
    toast.style.display = 'block';
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { toast.style.display = 'none'; }, 2400);
  }

  // 1. 18+ Age Gate (30-day persistence)
  var ageGate = document.getElementById('vhAgeGate');
  var ageBtn = document.getElementById('vhAgeEnterBtn');
  if (ageGate && ageBtn) {
    try {
      var verifiedAt = localStorage.getItem('vh_age_verified_v1');
      var thirtyDays = 30 * 24 * 60 * 60 * 1000;
      if (!verifiedAt || (Date.now() - parseInt(verifiedAt, 10)) > thirtyDays) {
        ageGate.classList.add('active');
      }
      ageBtn.addEventListener('click', function () {
        localStorage.setItem('vh_age_verified_v1', String(Date.now()));
        ageGate.classList.remove('active');
      });
    } catch (e) {
      ageGate.classList.add('active');
      ageBtn.addEventListener('click', function () { ageGate.classList.remove('active'); });
    }
  }

  // 2. Slide-out Drawer
  var drawer = document.getElementById('vhDrawer');
  var backdrop = document.getElementById('vhDrawerBackdrop');
  var openBtn = document.getElementById('vhOpenDrawer');
  var dockDrawerBtn = document.getElementById('vhDockDrawerBtn');
  var closeBtn = document.getElementById('vhCloseDrawer');

  function toggleDrawer(open) {
    if (!drawer || !backdrop) return;
    drawer.classList.toggle('open', open);
    backdrop.classList.toggle('open', open);
  }
  if (openBtn) openBtn.addEventListener('click', function () { toggleDrawer(true); });
  if (dockDrawerBtn) dockDrawerBtn.addEventListener('click', function () { toggleDrawer(true); });
  if (closeBtn) closeBtn.addEventListener('click', function () { toggleDrawer(false); });
  if (backdrop) backdrop.addEventListener('click', function () { toggleDrawer(false); });

  // 3. Discreet Blur Mode Toggle
  var blurToggle = document.getElementById('vhBlurToggle');
  if (blurToggle) {
    blurToggle.addEventListener('click', function () {
      document.body.classList.toggle('vh-discreet');
    });
  }

  // 4. Mobile Search Toggle
  var dockSearchBtn = document.getElementById('vhDockSearchBtn');
  var searchWrap = document.getElementById('vhSearchWrap');
  if (dockSearchBtn && searchWrap) {
    dockSearchBtn.addEventListener('click', function () {
      searchWrap.classList.toggle('mobile-open');
      var inp = document.getElementById('vhLiveSearchInput');
      if (inp && searchWrap.classList.contains('mobile-open')) inp.focus();
    });
  }

  // 5. Instant Blogger Feed Search
  var searchInput = document.getElementById('vhLiveSearchInput');
  var searchResults = document.getElementById('vhSearchResults');
  var searchTimer = null;
  if (searchInput && searchResults) {
    searchInput.addEventListener('input', function () {
      var q = searchInput.value.trim();
      clearTimeout(searchTimer);
      if (q.length < 2) {
        searchResults.classList.remove('open');
        searchResults.innerHTML = '';
        return;
      }
      searchTimer = setTimeout(function () {
        fetch('/feeds/posts/summary?alt=json&max-results=6&q=' + encodeURIComponent(q))
          .then(function (r) { return r.json(); })
          .then(function (data) {
            var entries = (data.feed && data.feed.entry) || [];
            if (!entries.length) {
              searchResults.classList.remove('open');
              return;
            }
            searchResults.innerHTML = entries.map(function (item) {
              var link = (item.link || []).find(function (l) { return l.rel === 'alternate'; });
              var href = link ? link.href : '#';
              return '<a href="' + href + '">' + (item.title ? item.title.$t : '') + '</a>';
            }).join('');
            searchResults.classList.add('open');
          })
          .catch(function () {});
      }, 240);
    });
    document.addEventListener('click', function (e) {
      if (!searchResults.contains(e.target) && e.target !== searchInput) {
        searchResults.classList.remove('open');
      }
    });
  }

  // 6. Clean Related Posts Loader (No eval)
  var relatedGrid = document.getElementById('vhRelatedGrid');
  if (relatedGrid) {
    var labelName = relatedGrid.getAttribute('data-label');
    if (labelName) {
      fetch('/feeds/posts/summary/-/' + encodeURIComponent(labelName) + '?alt=json&max-results=7')
        .then(function (r) { return r.json(); })
        .then(function (data) {
          var entries = ((data.feed && data.feed.entry) || []).filter(function (entry) {
            var link = (entry.link || []).find(function (l) { return l.rel === 'alternate'; });
            return link && link.href !== window.location.href;
          }).slice(0, 6);
          if (!entries.length) return;
          relatedGrid.innerHTML = entries.map(function (entry) {
            var link = (entry.link || []).find(function (l) { return l.rel === 'alternate'; });
            var href = link ? link.href : '#';
            var title = entry.title ? entry.title.$t : '';
            var thumb = entry.media$thumbnail ? entry.media$thumbnail.url.replace(/\\/s[0-9]+(-c)?\\//, '/w480-h270-p-k-no-nu/') : '';
            var imgTag = thumb ? '<img src="' + thumb + '" alt="' + title.replace(/"/g, '&quot;') + '" loading="lazy" decoding="async"/>' : '';
            return '<article class="vh-card"><a class="vh-thumb" href="' + href + '">' + imgTag + '<div class="vh-thumb-scrim"></div></a><div class="vh-card-body"><h4 class="vh-card-title"><a href="' + href + '">' + title + '</a></h4></div></article>';
          }).join('');
        })
        .catch(function () {});
    }
  }

  // 7. Lazy-load inline post body images & iframes
  ${config.seo.enableLazyLoading ? `var bodyMedia = document.querySelectorAll('.vh-post-body img, .vh-post-body iframe');
  for (var i = 0; i < bodyMedia.length; i++) {
    if (!bodyMedia[i].getAttribute('loading')) bodyMedia[i].setAttribute('loading', 'lazy');
    if (bodyMedia[i].tagName === 'IMG' && !bodyMedia[i].getAttribute('decoding')) {
      bodyMedia[i].setAttribute('decoding', 'async');
    }
  }` : ''}

  // 8. Single Post Actions (Copy & Save)
  var copyBtn = document.getElementById('vhCopyLinkBtn');
  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(window.location.href).then(function () {
          showToast('${t.copied}');
        });
      }
    });
  }
  var saveBtn = document.getElementById('vhSavePostBtn');
  if (saveBtn) {
    saveBtn.addEventListener('click', function () {
      try {
        var saved = JSON.parse(localStorage.getItem('vh_saved_posts') || '[]');
        var url = window.location.href;
        if (saved.indexOf(url) === -1) saved.unshift(url);
        localStorage.setItem('vh_saved_posts', JSON.stringify(saved.slice(0, 30)));
        saveBtn.textContent = '${t.saved}';
        showToast('${t.saved}');
      } catch (e) {}
    });
  }

  // 9. Scroll-to-Top
  var topBtn = document.getElementById('vhTopBtn');
  if (topBtn) {
    window.addEventListener('scroll', function () {
      topBtn.classList.toggle('visible', window.scrollY > 380);
    }, { passive: true });
    topBtn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
})();
//]]>
</script>
${popunderXml}
${socialBarXml}
</body>
</html>`;
}
