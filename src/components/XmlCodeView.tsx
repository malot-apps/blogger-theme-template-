import React, { useState } from 'react';
import { AlertTriangle, Check, CheckCircle2, Copy, Download, ShieldAlert } from 'lucide-react';
import type { XmlValidationReport } from '../utils/xmlValidator';

interface XmlCodeViewProps {
  xmlCode: string;
  siteName: string;
  validationReport: XmlValidationReport;
  onDownload: () => void;
}

export const XmlCodeView: React.FC<XmlCodeViewProps> = ({
  xmlCode,
  siteName,
  validationReport,
  onDownload,
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(xmlCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback
    }
  };

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-white/10 bg-[#121216] p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-lg font-bold text-white">
            Production Blogger XML Template
          </h2>
          <p className="text-sm text-zinc-400 mt-0.5">
            Ready to paste into Blogger Dashboard → Theme → Edit HTML (
            {validationReport.stats.lines.toLocaleString()} lines · {validationReport.stats.sizeKb} KB)
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-2 h-10 px-4 rounded-lg border border-white/15 bg-[#1A1A22] text-sm font-semibold text-zinc-100 hover:border-white/30 transition-colors cursor-pointer"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? 'Copied XML' : 'Copy Full XML'}</span>
          </button>
          <button
            type="button"
            onClick={onDownload}
            className={`inline-flex items-center gap-2 h-10 px-4 rounded-lg text-sm font-bold transition-colors cursor-pointer ${
              validationReport.valid
                ? 'bg-amber-500 text-zinc-950 hover:bg-amber-400'
                : 'bg-rose-500/20 border border-rose-500/40 text-rose-200 hover:bg-rose-500/30'
            }`}
          >
            <Download className="w-4 h-4" />
            <span>{validationReport.valid ? 'Download .xml' : 'Check Errors Before Download'}</span>
          </button>
        </div>
      </div>

      {/* XML Validation & Compatibility Report */}
      <div
        className={`rounded-xl border p-5 space-y-3 ${
          validationReport.valid
            ? 'border-emerald-500/30 bg-emerald-500/5'
            : 'border-rose-500/40 bg-rose-500/10'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            {validationReport.valid ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            ) : (
              <ShieldAlert className="w-5 h-5 text-rose-400 shrink-0" />
            )}
            <div>
              <div className="font-display text-sm font-bold text-white">
                {validationReport.valid
                  ? 'XML Validation Passed — Safe for Blogger Import'
                  : `XML Validation Failed (${validationReport.errors.length} Blocking Error${
                      validationReport.errors.length === 1 ? '' : 's'
                    })`}
              </div>
              <div className="text-xs text-zinc-400 mt-0.5 tabular-nums">
                {validationReport.stats.sectionCount} Blogger sections ·{' '}
                {validationReport.stats.widgetCount} widgets ·{' '}
                {validationReport.stats.preservedLegacyWidgets}/33 legacy widget IDs preserved
              </div>
            </div>
          </div>
          <span
            className={`text-xs font-mono font-semibold px-2.5 py-1 rounded-md border ${
              validationReport.valid
                ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                : 'border-rose-500/30 bg-rose-500/15 text-rose-300'
            }`}
          >
            {validationReport.valid ? 'VALID XML' : 'FIX ERRORS'}
          </span>
        </div>

        {validationReport.errors.length > 0 && (
          <div className="space-y-1.5 pt-2 border-t border-rose-500/20">
            {validationReport.errors.map((err, idx) => (
              <div
                key={`${err.code}-${idx}`}
                className="flex items-start gap-2 text-xs text-rose-200"
              >
                <ShieldAlert className="w-3.5 h-3.5 text-rose-400 shrink-0 mt-0.5" />
                <span>
                  <strong className="font-mono text-[11px]">{err.code}:</strong> {err.message}
                </span>
              </div>
            ))}
          </div>
        )}

        {validationReport.warnings.length > 0 && (
          <div className="space-y-1.5 pt-2 border-t border-white/10">
            {validationReport.warnings.map((warn, idx) => (
              <div
                key={`${warn.code}-${idx}`}
                className="flex items-start gap-2 text-xs text-amber-200"
              >
                <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                <span>{warn.message}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Quick Installation Guide */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-xl border border-white/10 bg-[#121216] p-4">
          <div className="text-xs font-bold text-amber-400 mb-1">01. Backup Current Theme</div>
          <p className="text-xs text-zinc-400 leading-relaxed">
            In Blogger Dashboard, open Theme → Customize dropdown → Backup to save a copy of your old template first.
          </p>
        </div>
        <div className="rounded-xl border border-white/10 bg-[#121216] p-4">
          <div className="text-xs font-bold text-amber-400 mb-1">02. Replace XML in Edit HTML</div>
          <p className="text-xs text-zinc-400 leading-relaxed">
            Open Edit HTML, select all existing code (Ctrl+A), paste this complete XML for &ldquo;{siteName}&rdquo;, and click Save.
          </p>
        </div>
        <div className="rounded-xl border border-white/10 bg-[#121216] p-4">
          <div className="text-xs font-bold text-amber-400 mb-1">03. Set 16:9 Featured Images</div>
          <p className="text-xs text-zinc-400 leading-relaxed">
            Add labels like &ldquo;Trending&rdquo; or &ldquo;4K&rdquo; to posts and upload widescreen thumbnails for the cleanest grid layout.
          </p>
        </div>
      </div>

      {/* Code Inspector */}
      <div className="rounded-xl border border-white/10 bg-[#0D0D11] overflow-hidden">
        <div className="px-4 py-2.5 border-b border-white/10 bg-[#121216] flex items-center justify-between text-xs text-zinc-400 font-mono">
          <span>theme-velvethub-pro.xml</span>
          <span>UTF-8 · Blogger Layouts v3</span>
        </div>
        <pre className="p-4 text-xs font-mono text-zinc-300 overflow-x-auto max-h-[580px] leading-relaxed">
          <code>{xmlCode}</code>
        </pre>
      </div>
    </div>
  );
};

