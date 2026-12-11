import React, { useState } from 'react';
import { Check, Copy, Download } from 'lucide-react';

interface XmlCodeViewProps {
  xmlCode: string;
  siteName: string;
  onDownload: () => void;
}

export const XmlCodeView: React.FC<XmlCodeViewProps> = ({ xmlCode, siteName, onDownload }) => {
  const [copied, setCopied] = useState(false);

  const lineCount = xmlCode.split('\n').length;
  const byteSizeKb = (new Blob([xmlCode]).size / 1024).toFixed(1);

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
            Ready to paste into Blogger Dashboard → Theme → Edit HTML ({lineCount.toLocaleString()} lines · {byteSizeKb} KB)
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
            className="inline-flex items-center gap-2 h-10 px-4 rounded-lg bg-amber-500 text-zinc-950 text-sm font-bold hover:bg-amber-400 transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Download .xml</span>
          </button>
        </div>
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
