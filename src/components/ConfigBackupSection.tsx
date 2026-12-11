import React, { useRef, useState } from 'react';
import { Download, RotateCcw, Save, Trash2, Upload } from 'lucide-react';
import { DEFAULT_THEME_CONFIG, type ThemeConfig } from '../types/theme';
import {
  deleteSnapshot,
  listSnapshots,
  parseImportedConfigJson,
  saveSnapshot,
  type ConfigSnapshot,
} from '../utils/configStorage';

interface ConfigBackupSectionProps {
  config: ThemeConfig;
  onApplyConfig: (next: ThemeConfig) => void;
}

export const ConfigBackupSection: React.FC<ConfigBackupSectionProps> = ({
  config,
  onApplyConfig,
}) => {
  const [snapshots, setSnapshots] = useState<ConfigSnapshot[]>(() => listSnapshots());
  const [snapshotName, setSnapshotName] = useState('');
  const [statusMessage, setStatusMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null
  );
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const notify = (type: 'ok' | 'err', text: string) => {
    setStatusMessage({ type, text });
    setTimeout(() => setStatusMessage(null), 3200);
  };

  const handleSaveSnapshot = () => {
    const next = saveSnapshot(snapshotName, config);
    setSnapshots(next);
    setSnapshotName('');
    notify('ok', 'Configuration snapshot saved locally.');
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(config, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'velvethub-theme-config.json';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    notify('ok', 'Exported theme configuration JSON.');
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      const parsed = parseImportedConfigJson(text);
      if (!parsed.ok) {
        notify('err', parsed.error);
      } else {
        onApplyConfig(parsed.config);
        notify('ok', 'Imported JSON configuration successfully.');
      }
      if (fileInputRef.current) fileInputRef.current.value = '';
    };
    reader.readAsText(file);
  };

  const handleRestoreDefaults = () => {
    onApplyConfig(structuredClone(DEFAULT_THEME_CONFIG));
    notify('ok', 'Restored default configuration.');
  };

  return (
    <div className="space-y-3 pt-3 border-t border-white/10">
      <div className="text-xs font-medium text-zinc-300">Save &amp; JSON Backup</div>

      <div className="flex gap-1.5">
        <input
          type="text"
          value={snapshotName}
          onChange={(e) => setSnapshotName(e.target.value)}
          placeholder="Snapshot label..."
          className="flex-1 min-w-0 h-8 px-2.5 rounded-lg bg-[#09090B] border border-white/10 text-xs text-white placeholder:text-zinc-600 focus:outline-none"
        />
        <button
          type="button"
          onClick={handleSaveSnapshot}
          className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg border border-white/15 bg-[#1A1A22] text-xs font-semibold text-zinc-200 hover:border-amber-500/60 cursor-pointer shrink-0"
          title="Save Snapshot"
        >
          <Save className="w-3.5 h-3.5" />
          <span>Save</span>
        </button>
      </div>

      <div className="grid grid-cols-3 gap-1.5">
        <button
          type="button"
          onClick={handleExportJson}
          className="inline-flex items-center justify-center gap-1 h-8 rounded-lg border border-white/10 bg-[#09090B] text-[11px] font-medium text-zinc-300 hover:text-white cursor-pointer"
        >
          <Download className="w-3 h-3" />
          <span>Export</span>
        </button>
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="inline-flex items-center justify-center gap-1 h-8 rounded-lg border border-white/10 bg-[#09090B] text-[11px] font-medium text-zinc-300 hover:text-white cursor-pointer"
        >
          <Upload className="w-3 h-3" />
          <span>Import</span>
        </button>
        <button
          type="button"
          onClick={handleRestoreDefaults}
          className="inline-flex items-center justify-center gap-1 h-8 rounded-lg border border-white/10 bg-[#09090B] text-[11px] font-medium text-zinc-400 hover:text-rose-300 cursor-pointer"
          title="Reset to default settings"
        >
          <RotateCcw className="w-3 h-3" />
          <span>Reset</span>
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept=".json,application/json"
          onChange={handleImportFile}
          className="hidden"
        />
      </div>

      {statusMessage && (
        <div
          className={`text-[11px] px-2.5 py-1.5 rounded-md border ${
            statusMessage.type === 'ok'
              ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
              : 'border-rose-500/30 bg-rose-500/10 text-rose-300'
          }`}
        >
          {statusMessage.text}
        </div>
      )}

      {snapshots.length > 0 && (
        <div className="space-y-1.5 max-h-36 overflow-y-auto pr-0.5">
          {snapshots.map((snap) => (
            <div
              key={snap.id}
              className="flex items-center justify-between gap-2 rounded-lg border border-white/10 bg-[#09090B] px-2.5 py-1.5 text-[11px]"
            >
              <button
                type="button"
                onClick={() => {
                  onApplyConfig(snap.config);
                  notify('ok', `Restored "${snap.name}"`);
                }}
                className="text-left truncate text-zinc-200 hover:text-amber-300 cursor-pointer flex-1"
                title={`Restore ${snap.name}`}
              >
                {snap.name}
              </button>
              <button
                type="button"
                onClick={() => setSnapshots(deleteSnapshot(snap.id))}
                className="text-zinc-500 hover:text-rose-400 cursor-pointer shrink-0"
                title="Delete snapshot"
              >
                <Trash2 className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
