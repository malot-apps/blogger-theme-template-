import type { AdPlacement, AdsConfig, AdUnitType } from '../types/theme';

export interface UrlValidationResult {
  valid: boolean;
  normalized: string;
  error?: string;
}

export interface AdCodeValidationResult {
  valid: boolean;
  sanitizedXml: string;
  scriptUrls: string[];
  errors: string[];
  warnings: string[];
}

export interface DuplicateScriptReport {
  totalScripts: number;
  uniqueScripts: number;
  duplicates: Array<{ url: string; count: number; sources: string[] }>;
}

const PRIVATE_HOST_REGEX =
  /^(localhost|127\.0\.0\.1|0\.0\.0\.0|169\.254\.\d+\.\d+|10\.\d+\.\d+\.\d+|192\.168\.\d+\.\d+|172\.(1[6-9]|2\d|3[01])\.\d+\.\d+|\[::1\])$/i;

const DANGEROUS_CODE_PATTERNS: Array<{ pattern: RegExp; reason: string }> = [
  { pattern: /\beval\s*\(/i, reason: 'Blocked eval() call inside ad snippet.' },
  { pattern: /\bnew\s+Function\s*\(/i, reason: 'Blocked dynamic Function() constructor.' },
  { pattern: /\bdocument\.write\s*\(/i, reason: 'Blocked document.write() call for async safety.' },
  { pattern: /javascript\s*:/i, reason: 'Blocked javascript: URI scheme.' },
  { pattern: /\bdata\s*:\s*text\/html/i, reason: 'Blocked data:text/html URI scheme.' },
  { pattern: /\bon(?:error|load|click|mouseover|focus|blur)\s*=/i, reason: 'Blocked inline event handler attribute (on*=).' },
  { pattern: /<\s*(object|embed|applet|base|meta)\b/i, reason: 'Blocked unsupported HTML tag inside ad unit.' },
];

export function normalizeExternalUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('//')) {
    return `https:${trimmed}`;
  }
  return trimmed;
}

export function validateExternalUrl(raw: string, options?: { allowEmpty?: boolean }): UrlValidationResult {
  const trimmed = raw.trim();
  if (!trimmed) {
    if (options?.allowEmpty) {
      return { valid: true, normalized: '' };
    }
    return { valid: false, normalized: '', error: 'URL is required.' };
  }

  const normalized = normalizeExternalUrl(trimmed);

  try {
    const parsed = new URL(normalized);
    if (parsed.protocol !== 'https:') {
      return {
        valid: false,
        normalized,
        error: 'Only HTTPS URLs (https://) are permitted for Blogger compatibility and security.',
      };
    }
    if (!parsed.hostname || !parsed.hostname.includes('.')) {
      return {
        valid: false,
        normalized,
        error: 'URL must include a valid public domain name.',
      };
    }
    if (PRIVATE_HOST_REGEX.test(parsed.hostname)) {
      return {
        valid: false,
        normalized,
        error: 'Localhost and private network IP addresses are not allowed.',
      };
    }
    return { valid: true, normalized: parsed.toString() };
  } catch {
    return {
      valid: false,
      normalized,
      error: 'Invalid URL format. Expected https://example.com/...',
    };
  }
}

export function extractScriptUrlsFromHtml(rawCode: string): string[] {
  const urls: string[] = [];
  const srcRegex = /<script\b[^>]*\bsrc\s*=\s*(['"])([^'"]+)\1/gi;
  let match: RegExpExecArray | null = srcRegex.exec(rawCode);
  while (match !== null) {
    urls.push(normalizeExternalUrl(match[2]));
    match = srcRegex.exec(rawCode);
  }
  return urls;
}

function escapeXmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function convertSnippetToXmlSafeHtml(
  rawCode: string,
  seenScriptUrls: Set<string>
): { xml: string; scriptUrls: string[]; warnings: string[]; errors: string[] } {
  const trimmed = rawCode.trim();
  const warnings: string[] = [];
  const errors: string[] = [];
  const scriptUrls: string[] = [];

  if (!trimmed) {
    return { xml: '', scriptUrls, warnings, errors };
  }

  // If user pasted a direct https:// script URL instead of full <script> tag
  if (/^(https?:)?\/\//i.test(trimmed) && !trimmed.includes('<')) {
    const check = validateExternalUrl(trimmed);
    if (!check.valid) {
      errors.push(check.error || 'Invalid script URL.');
      return { xml: '', scriptUrls, warnings, errors };
    }
    scriptUrls.push(check.normalized);
    if (seenScriptUrls.has(check.normalized)) {
      warnings.push(`Duplicate script skipped: ${check.normalized}`);
      return { xml: '', scriptUrls, warnings, errors };
    }
    seenScriptUrls.add(check.normalized);
    return {
      xml: `<script async='async' data-cfasync='false' src='${escapeXmlAttr(check.normalized)}' type='text/javascript'></script>`,
      scriptUrls,
      warnings,
      errors,
    };
  }

  for (const rule of DANGEROUS_CODE_PATTERNS) {
    if (rule.pattern.test(trimmed)) {
      errors.push(rule.reason);
    }
  }
  if (errors.length > 0) {
    return { xml: '', scriptUrls, warnings, errors };
  }

  // Validate all script src URLs found in the snippet
  const foundUrls = extractScriptUrlsFromHtml(trimmed);
  for (const rawUrl of foundUrls) {
    const check = validateExternalUrl(rawUrl);
    if (!check.valid) {
      errors.push(`Invalid script src "${rawUrl}": ${check.error}`);
    } else {
      scriptUrls.push(check.normalized);
    }
  }
  if (errors.length > 0) {
    return { xml: '', scriptUrls, warnings, errors };
  }

  // Parse fragment with DOMParser in HTML mode to normalize valid structure and avoid malformed XML
  if (typeof DOMParser !== 'undefined') {
    const parser = new DOMParser();
    const doc = parser.parseFromString(`<div>${trimmed}</div>`, 'text/html');
    const container = doc.body.firstElementChild;
    if (!container) {
      errors.push('Could not parse ad snippet markup.');
      return { xml: '', scriptUrls, warnings, errors };
    }

    const serializedParts: string[] = [];
    const allowedTags = new Set(['SCRIPT', 'DIV', 'INS', 'IFRAME', 'A', 'IMG', 'SPAN', 'P']);

    Array.from(container.children).forEach((el) => {
      if (!allowedTags.has(el.tagName)) {
        warnings.push(`Skipped unsupported tag <${el.tagName.toLowerCase()}>.`);
        return;
      }

      if (el.tagName === 'SCRIPT') {
        const src = el.getAttribute('src');
        if (src) {
          const normalizedSrc = normalizeExternalUrl(src);
          if (seenScriptUrls.has(normalizedSrc)) {
            warnings.push(`Duplicate script prevented: ${normalizedSrc}`);
            return;
          }
          seenScriptUrls.add(normalizedSrc);
          const attrs = buildXmlAttributes(el, { src: normalizedSrc });
          serializedParts.push(`<script ${attrs}></script>`);
        } else {
          // Inline script (such as Adsterra atOptions = { ... };)
          const bodyText = (el.textContent || '').trim();
          const attrs = buildXmlAttributes(el);
          const attrStr = attrs ? ` ${attrs}` : '';
          serializedParts.push(`<script${attrStr}>//<![CDATA[\n${bodyText}\n//]]></script>`);
        }
        return;
      }

      if (el.tagName === 'DIV' || el.tagName === 'INS' || el.tagName === 'SPAN' || el.tagName === 'P') {
        const attrs = buildXmlAttributes(el);
        const attrStr = attrs ? ` ${attrs}` : '';
        const text = escapeXmlText(el.textContent || '');
        serializedParts.push(`<${el.tagName.toLowerCase()}${attrStr}>${text}</${el.tagName.toLowerCase()}>`);
        return;
      }

      if (el.tagName === 'IFRAME') {
        const src = el.getAttribute('src') || '';
        const urlCheck = validateExternalUrl(src);
        if (!urlCheck.valid) {
          errors.push(`Invalid iframe src "${src}": ${urlCheck.error}`);
          return;
        }
        const attrs = buildXmlAttributes(el, { src: urlCheck.normalized });
        serializedParts.push(`<iframe ${attrs}></iframe>`);
        return;
      }

      if (el.tagName === 'A') {
        const href = el.getAttribute('href') || '';
        const urlCheck = validateExternalUrl(href);
        if (!urlCheck.valid) {
          errors.push(`Invalid link href "${href}": ${urlCheck.error}`);
          return;
        }
        const attrs = buildXmlAttributes(el, {
          href: urlCheck.normalized,
          rel: 'nofollow noopener sponsored',
          target: '_blank',
        });
        const text = escapeXmlText(el.textContent || 'Sponsored');
        serializedParts.push(`<a ${attrs}>${text}</a>`);
      }
    });

    if (serializedParts.length === 0 && warnings.length === 0 && errors.length === 0) {
      errors.push('Ad snippet did not contain valid HTML elements or script tags.');
    }

    return {
      xml: serializedParts.join('\n'),
      scriptUrls,
      warnings,
      errors,
    };
  }

  // Pure-JS fallback (used in non-DOM environments such as Node verification)
  const fallbackXml = trimmed.replace(
    /<script\b([^>]*)>([\s\S]*?)<\/script>/gi,
    (_full, rawAttrs: string, body: string) => {
      const srcMatch = /\bsrc\s*=\s*(['"])([^'"]+)\1/i.exec(rawAttrs);
      if (srcMatch) {
        const normalizedSrc = normalizeExternalUrl(srcMatch[2]);
        if (seenScriptUrls.has(normalizedSrc)) {
          warnings.push(`Duplicate script prevented: ${normalizedSrc}`);
          return '';
        }
        seenScriptUrls.add(normalizedSrc);
        const safeAttrs = rawAttrs.replace(srcMatch[0], `src='${escapeXmlAttr(normalizedSrc)}'`).trim();
        return `<script ${safeAttrs}></script>`;
      }
      const cleanBody = body.trim();
      const attrPart = rawAttrs.trim() ? ` ${rawAttrs.trim()}` : '';
      return `<script${attrPart}>//<![CDATA[\n${cleanBody}\n//]]></script>`;
    }
  ).trim();

  return { xml: fallbackXml, scriptUrls, warnings, errors };
}

function escapeXmlText(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function buildXmlAttributes(el: Element, overrides?: Record<string, string>): string {
  const safeAttrNames = new Set([
    'id',
    'class',
    'src',
    'href',
    'rel',
    'target',
    'type',
    'async',
    'defer',
    'crossorigin',
    'data-cfasync',
    'data-ad-client',
    'data-ad-slot',
    'data-ad-format',
    'data-full-width-responsive',
    'width',
    'height',
    'style',
    'loading',
    'title',
    'sandbox',
  ]);

  const attrMap = new Map<string, string>();
  Array.from(el.attributes).forEach((attr) => {
    const name = attr.name.toLowerCase();
    if (safeAttrNames.has(name)) {
      if (name === 'async' || name === 'defer') {
        attrMap.set(name, name);
      } else {
        attrMap.set(name, attr.value);
      }
    }
  });

  if (overrides) {
    Object.entries(overrides).forEach(([k, v]) => attrMap.set(k, v));
  }

  return Array.from(attrMap.entries())
    .map(([k, v]) => `${k}='${escapeXmlAttr(v)}'`)
    .join(' ');
}

export function validateAndSanitizeAdUnit(
  rawCode: string,
  unitType: AdUnitType,
  seenScriptUrls: Set<string> = new Set()
): AdCodeValidationResult {
  if (unitType === 'directLink') {
    const check = validateExternalUrl(rawCode, { allowEmpty: false });
    return {
      valid: check.valid,
      sanitizedXml: check.normalized,
      scriptUrls: [],
      errors: check.valid ? [] : [check.error || 'Invalid Direct Link URL.'],
      warnings: [],
    };
  }

  const result = convertSnippetToXmlSafeHtml(rawCode, seenScriptUrls);
  return {
    valid: result.errors.length === 0,
    sanitizedXml: result.xml,
    scriptUrls: result.scriptUrls,
    errors: result.errors,
    warnings: result.warnings,
  };
}

export function analyzeAdDuplicates(ads: AdsConfig): DuplicateScriptReport {
  if (!ads.globalEnabled) {
    return { totalScripts: 0, uniqueScripts: 0, duplicates: [] };
  }

  const occurrences = new Map<string, string[]>();

  const record = (sourceName: string, codeOrUrl: string) => {
    const trimmed = codeOrUrl.trim();
    if (!trimmed) return;
    if (/^(https?:)?\/\//i.test(trimmed) && !trimmed.includes('<')) {
      const url = normalizeExternalUrl(trimmed);
      occurrences.set(url, [...(occurrences.get(url) || []), sourceName]);
      return;
    }
    extractScriptUrlsFromHtml(trimmed).forEach((url) => {
      occurrences.set(url, [...(occurrences.get(url) || []), sourceName]);
    });
  };

  if (ads.popunder.enabled) record('Popunder', ads.popunder.codeOrUrl);
  if (ads.socialBar.enabled) record('Social Bar', ads.socialBar.codeOrUrl);
  ads.units.forEach((unit) => {
    if (unit.enabled) record(unit.name || unit.type, unit.code);
  });

  let totalScripts = 0;
  const duplicates: DuplicateScriptReport['duplicates'] = [];
  occurrences.forEach((sources, url) => {
    totalScripts += sources.length;
    if (sources.length > 1) {
      duplicates.push({ url, count: sources.length, sources });
    }
  });

  return {
    totalScripts,
    uniqueScripts: occurrences.size,
    duplicates,
  };
}

export function getActivePlacementsSummary(ads: AdsConfig): Record<AdPlacement, number> {
  const counts: Record<AdPlacement, number> = {
    header: 0,
    postTop: 0,
    postBottom: 0,
    sidebar: 0,
    footer: 0,
  };

  if (!ads.globalEnabled) return counts;

  if (ads.directLink.enabled && ads.directLink.url.trim()) {
    ads.directLink.placements.forEach((p) => {
      counts[p] += 1;
    });
  }

  ads.units.forEach((unit) => {
    if (unit.enabled && unit.code.trim()) {
      counts[unit.placement] += 1;
    }
  });

  return counts;
}
