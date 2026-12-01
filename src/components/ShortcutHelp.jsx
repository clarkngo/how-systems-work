import { X } from 'lucide-react';

// Shown in the help dialog; the handlers themselves live in App and SystemCanvas.
export const SHORTCUTS = [
  { keys: ['→', 'J'], label: 'Next walkthrough step' },
  { keys: ['←', 'K'], label: 'Previous step' },
  { keys: ['1–9'], label: 'Jump to step' },
  { keys: ['0', 'Esc'], label: 'Show all steps' },
  { keys: [']', '['], label: 'Next / previous system' },
  { keys: ['F'], label: 'Fit diagram to view' },
  { keys: ['?'], label: 'Show / hide this help' },
];

const Kbd = ({ children }) => (
  <kbd className="min-w-6 rounded border border-slate-600 border-b-2 bg-slate-800 px-1.5 py-0.5 text-center font-mono text-[11px] text-slate-200">
    {children}
  </kbd>
);

export default function ShortcutHelp({ onClose }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label="Keyboard shortcuts">
      <button type="button" aria-label="Close shortcuts" className="absolute inset-0 bg-black/60" onClick={onClose} />
      <div className="relative w-full max-w-sm rounded-xl border border-slate-700 bg-slate-900 p-4 shadow-2xl">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-100">Keyboard shortcuts</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="rounded p-1 text-slate-400 hover:bg-slate-800">
            <X size={16} />
          </button>
        </div>
        <ul className="space-y-2">
          {SHORTCUTS.map((s) => (
            <li key={s.label} className="flex items-center justify-between gap-4 text-xs text-slate-300">
              {s.label}
              <span className="flex shrink-0 gap-1">
                {s.keys.map((k) => (
                  <Kbd key={k}>{k}</Kbd>
                ))}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
