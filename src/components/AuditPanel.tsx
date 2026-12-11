import React from 'react';
import { CheckCircle2, ShieldCheck, Sparkles, Zap } from 'lucide-react';

interface AuditItem {
  category: string;
  before: string;
  after: string;
}

const AUDIT_ITEMS: AuditItem[] = [
  {
    category: 'Visual & Domain Identity',
    before: 'Bright #e9ebee light Facebook-clone cards with garish #ff0036 → #6800ff gradients.',
    after: 'Deep obsidian cinema dark UI (#0A0A0D / #131318) with high-contrast amber/crimson/violet focal accents and crisp 16:9 cards.',
  },
  {
    category: 'Adult Portal Compliance',
    before: 'No age verification modal, no RTA/adult meta rating, and no discreet privacy toggle.',
    after: 'Built-in 18+ Age Verification Gate (30-day localStorage memory), RTA-5042 rating meta tag, Discreet Blur mode, and Safe Exit button.',
  },
  {
    category: 'Security & Clean Code',
    before: 'Obfuscated external JS (TinhDepTraiJs) and packed eval(function(p,a,c,k,e,d)...) scripts.',
    after: '100% transparent, dependency-free vanilla ES5/ES6 JavaScript. Removed all obfuscated CDN scripts and eval() blocks.',
  },
  {
    category: 'Monetization & Head Cleanup',
    before: 'Broken AdSense URL with whitespace, duplicate amp-ad scripts, and conflicting ISO-2022-JP charset.',
    after: 'Deduplicated head scripts, clean UTF-8 encoding, and responsive ad wrappers labeled cleanly without breaking mobile widths.',
  },
  {
    category: 'User Experience & Language',
    before: 'Mixed Vietnamese, Bengali, and English leftovers ("Cửa Hàng Viettel", "Họ tên", "Admin Đẹp Trai"), click hearts spam, and user-select: none.',
    after: 'Consistent English or Bengali + English UI copy, restored normal text selection, and removed intrusive click-heart animations.',
  },
  {
    category: 'Mobile Navigation',
    before: 'Oversized pink-gradient triple-sticky-footer overlapping page content.',
    after: 'Compact 58px frosted obsidian mobile dock with Home, Category Drawer, Instant Search, and About/Blur controls.',
  },
];

export const AuditPanel: React.FC = () => {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-xl border border-white/10 bg-[#121216] p-5">
          <ShieldCheck className="w-5 h-5 text-amber-400 mb-3" />
          <h3 className="font-display text-base font-bold text-white mb-1">Zero Obfuscated Scripts</h3>
          <p className="text-xs text-zinc-400 leading-relaxed">
            Replaced all third-party obfuscated JS and eval-packed blocks with native fetch-based search and related-post loaders.
          </p>
        </div>
        <div className="rounded-xl border border-white/10 bg-[#121216] p-5">
          <Zap className="w-5 h-5 text-amber-400 mb-3" />
          <h3 className="font-display text-base font-bold text-white mb-1">Lightweight &amp; Fast</h3>
          <p className="text-xs text-zinc-400 leading-relaxed">
            Removed jQuery 2.1.3 + jQuery 3.3.1 double-loading and FontAwesome CDN bloat in favor of crisp inline SVGs and CSS Grid.
          </p>
        </div>
        <div className="rounded-xl border border-white/10 bg-[#121216] p-5">
          <Sparkles className="w-5 h-5 text-amber-400 mb-3" />
          <h3 className="font-display text-base font-bold text-white mb-1">Widget IDs Preserved</h3>
          <p className="text-xs text-zinc-400 leading-relaxed">
            Preserved your existing Blogger widget IDs (Header1, Blog1, Label1, LinkList1, HTML9–HTML14, PopularPosts1) for seamless import.
          </p>
        </div>
      </div>

      <div className="rounded-xl border border-white/10 bg-[#121216] overflow-hidden">
        <div className="px-5 py-3.5 border-b border-white/10 flex items-center justify-between">
          <h2 className="font-display text-base font-bold text-white">Template Upgrade Audit</h2>
          <span className="text-xs text-zinc-400">6 Core Refactors Applied</span>
        </div>
        <div className="divide-y divide-white/10">
          {AUDIT_ITEMS.map((item) => (
            <div key={item.category} className="p-5 grid grid-cols-1 lg:grid-cols-[200px_1fr_1fr] gap-4 items-start">
              <div className="font-display text-sm font-semibold text-white flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{item.category}</span>
              </div>
              <div className="text-xs text-zinc-400 leading-relaxed">
                <span className="block text-[11px] font-semibold text-rose-400/90 mb-1">Original Issue</span>
                {item.before}
              </div>
              <div className="text-xs text-zinc-200 leading-relaxed">
                <span className="block text-[11px] font-semibold text-emerald-400 mb-1">Upgraded Solution</span>
                {item.after}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
