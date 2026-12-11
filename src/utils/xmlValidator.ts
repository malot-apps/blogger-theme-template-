import type { ThemeConfig } from '../types/theme';
import { analyzeAdDuplicates, validateAndSanitizeAdUnit, validateExternalUrl } from './adSecurity';

export interface XmlValidationIssue {
  severity: 'error' | 'warning';
  code: string;
  message: string;
}

export interface XmlValidationReport {
  valid: boolean;
  errors: XmlValidationIssue[];
  warnings: XmlValidationIssue[];
  stats: {
    lines: number;
    sizeKb: string;
    widgetCount: number;
    sectionCount: number;
    preservedLegacyWidgets: number;
  };
}

const REQUIRED_LEGACY_WIDGET_IDS = [
  'Label1',
  'Header1',
  'BlogSearch1',
  'LinkList1',
  'HTML1',
  'HTML2',
  'HTML12',
  'HTML3',
  'LinkList2',
  'HTML13',
  'Blog1',
  'HTML5',
  'PopularPosts3',
  'HTML11',
  'HTML9',
  'HTML10',
  'PopularPosts1',
  'PopularPosts2',
  'HTML8',
  'HTML7',
  'AdSense2',
  'Attribution1',
  'BlogArchive1',
  'ReportAbuse1',
  'PageList1',
  'Profile1',
  'FeaturedPost1',
  'AdSense1',
  'HTML14',
  'HTML4',
  'ContactForm1',
  'Stats1',
  'HTML6',
];

export function validateBloggerXml(xml: string, config: ThemeConfig): XmlValidationReport {
  const errors: XmlValidationIssue[] = [];
  const warnings: XmlValidationIssue[] = [];

  const lines = xml.split('\n').length;
  const sizeKb = (new Blob([xml]).size / 1024).toFixed(1);

  let widgetCount = 0;
  let sectionCount = 0;
  let preservedLegacyWidgets = 0;

  // 1. Strict XML Well-Formedness via DOMParser
  if (typeof DOMParser !== 'undefined') {
    const parser = new DOMParser();
    const doc = parser.parseFromString(xml, 'application/xml');
    const parserError = doc.querySelector('parsererror');
    if (parserError) {
      errors.push({
        severity: 'error',
        code: 'XML_SYNTAX_ERROR',
        message: `XML parser error: ${(parserError.textContent || 'Malformed XML structure').slice(0, 220)}`,
      });
    } else {
      // Check unique b:section and b:widget IDs
      const sections = Array.from(doc.getElementsByTagName('b:section'));
      const widgets = Array.from(doc.getElementsByTagName('b:widget'));
      sectionCount = sections.length;
      widgetCount = widgets.length;

      const sectionIds = new Set<string>();
      sections.forEach((sec) => {
        const id = sec.getAttribute('id') || '';
        if (!id) {
          errors.push({
            severity: 'error',
            code: 'MISSING_SECTION_ID',
            message: 'A <b:section> element is missing a required id attribute.',
          });
        } else if (sectionIds.has(id)) {
          errors.push({
            severity: 'error',
            code: 'DUPLICATE_SECTION_ID',
            message: `Duplicate <b:section id='${id}'> detected.`,
          });
        } else {
          sectionIds.add(id);
        }
      });

      const widgetIds = new Set<string>();
      widgets.forEach((w) => {
        const id = w.getAttribute('id') || '';
        if (!id) {
          errors.push({
            severity: 'error',
            code: 'MISSING_WIDGET_ID',
            message: 'A <b:widget> element is missing a required id attribute.',
          });
        } else if (widgetIds.has(id)) {
          errors.push({
            severity: 'error',
            code: 'DUPLICATE_WIDGET_ID',
            message: `Duplicate <b:widget id='${id}'> detected.`,
          });
        } else {
          widgetIds.add(id);
        }
      });

      if (!widgetIds.has('Blog1')) {
        errors.push({
          severity: 'error',
          code: 'MISSING_BLOG1',
          message: 'Required Blogger main widget <b:widget id="Blog1"> is missing.',
        });
      }

      REQUIRED_LEGACY_WIDGET_IDS.forEach((legacyId) => {
        if (widgetIds.has(legacyId)) {
          preservedLegacyWidgets += 1;
        } else {
          warnings.push({
            severity: 'warning',
            code: 'MISSING_LEGACY_WIDGET',
            message: `Legacy widget ID "${legacyId}" is not present in output.`,
          });
        }
      });
    }
  }

  // 2. Check b:skin CDATA block
  if (!xml.includes('<b:skin><![CDATA[') || !xml.includes(']]></b:skin>')) {
    errors.push({
      severity: 'error',
      code: 'INVALID_B_SKIN',
      message: 'Blogger <b:skin><![CDATA[...]]></b:skin> block is missing or malformed.',
    });
  }

  // 3. SEO & Quick Exit URL validation
  if (config.enableQuickExit) {
    const exitCheck = validateExternalUrl(config.quickExitUrl);
    if (!exitCheck.valid) {
      errors.push({
        severity: 'error',
        code: 'INVALID_QUICK_EXIT_URL',
        message: `Quick Exit URL error: ${exitCheck.error}`,
      });
    }
  }
  if (config.seo.ogDefaultImage.trim()) {
    const ogCheck = validateExternalUrl(config.seo.ogDefaultImage);
    if (!ogCheck.valid) {
      errors.push({
        severity: 'error',
        code: 'INVALID_OG_IMAGE_URL',
        message: `Default OG Image URL error: ${ogCheck.error}`,
      });
    }
  }

  // 4. Adsterra / Ad Unit Security & Duplicate Validation
  if (config.ads.globalEnabled) {
    if (config.ads.directLink.enabled) {
      const dlCheck = validateAndSanitizeAdUnit(config.ads.directLink.url, 'directLink');
      if (!dlCheck.valid) {
        errors.push({
          severity: 'error',
          code: 'INVALID_DIRECT_LINK',
          message: `Adsterra Direct Link: ${dlCheck.errors.join(' ')}`,
        });
      }
      if (config.ads.directLink.placements.length === 0) {
        warnings.push({
          severity: 'warning',
          code: 'DIRECT_LINK_NO_PLACEMENT',
          message: 'Adsterra Direct Link is enabled but has no active placement selected.',
        });
      }
    }

    if (config.ads.popunder.enabled) {
      const popCheck = validateAndSanitizeAdUnit(config.ads.popunder.codeOrUrl, 'popunder');
      if (!popCheck.valid) {
        errors.push({
          severity: 'error',
          code: 'INVALID_POPUNDER_CODE',
          message: `Adsterra Popunder: ${popCheck.errors.join(' ')}`,
        });
      }
      if (!config.ads.popunder.codeOrUrl.trim()) {
        warnings.push({
          severity: 'warning',
          code: 'EMPTY_POPUNDER',
          message: 'Popunder is enabled with an empty script/URL.',
        });
      }
    }

    if (config.ads.socialBar.enabled) {
      const sbCheck = validateAndSanitizeAdUnit(config.ads.socialBar.codeOrUrl, 'socialBar');
      if (!sbCheck.valid) {
        errors.push({
          severity: 'error',
          code: 'INVALID_SOCIAL_BAR_CODE',
          message: `Adsterra Social Bar: ${sbCheck.errors.join(' ')}`,
        });
      }
      if (!config.ads.socialBar.codeOrUrl.trim()) {
        warnings.push({
          severity: 'warning',
          code: 'EMPTY_SOCIAL_BAR',
          message: 'Social Bar is enabled with an empty script/URL.',
        });
      }
    }

    config.ads.units.forEach((unit) => {
      if (!unit.enabled) return;
      const unitCheck = validateAndSanitizeAdUnit(unit.code, unit.type);
      if (!unitCheck.valid) {
        errors.push({
          severity: 'error',
          code: 'INVALID_AD_UNIT_CODE',
          message: `${unit.name}: ${unitCheck.errors.join(' ')}`,
        });
      } else if (!unit.code.trim()) {
        warnings.push({
          severity: 'warning',
          code: 'EMPTY_AD_UNIT',
          message: `"${unit.name}" is enabled with empty ad code.`,
        });
      }
    });

    const dupReport = analyzeAdDuplicates(config.ads);
    dupReport.duplicates.forEach((dup) => {
      warnings.push({
        severity: 'warning',
        code: 'DUPLICATE_AD_SCRIPT_PREVENTED',
        message: `Duplicate script URL (${dup.url}) detected across ${dup.sources.join(', ')} — auto-deduplicated in exported XML.`,
      });
    });
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
    stats: {
      lines,
      sizeKb,
      widgetCount,
      sectionCount,
      preservedLegacyWidgets,
    },
  };
}
