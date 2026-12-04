import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

// Shown in the help dialog; the handlers themselves live in App and SystemCanvas.
export const SHORTCUTS = [
  { keys: ['⌘K', '/'], label: 'Search every system' },
  { keys: ['→', 'J'], label: 'Next walkthrough step' },
  { keys: ['←', 'K'], label: 'Previous step' },
  { keys: ['1–9'], label: 'Jump to step' },
  { keys: ['0', 'Esc'], label: 'Show all steps' },
  { keys: ['Space', 'P'], label: 'Play / pause the walkthrough' },
  { keys: [']', '['], label: 'Next / previous system' },
  { keys: ['F'], label: 'Fit diagram to view' },
  { keys: ['L'], label: 'Learn mode on / off' },
  { keys: ['U'], label: 'Build it up on / off (starter systems)' },
  { keys: ['B'], label: 'Break it mode on / off' },
  { keys: ['R'], label: 'Restore everything taken down' },
  { keys: ['D'], label: 'Incident drill on / off' },
  { keys: ['N'], label: 'Next drill (after one ends)' },
  { keys: ['?'], label: 'Show / hide this help' },
];

const Kbd = ({ children }) => (
  <kbd className="min-w-6 rounded border border-slate-600 border-b-2 bg-slate-800 px-1.5 py-0.5 text-center font-mono text-[11px] text-slate-200">
    {children}
  </kbd>
);

export default function ShortcutHelp({ onClose, onTour }) {
  const closeRef = useRef(null);

  // Move focus into the dialog, and give it back to whatever had it on close.
  useEffect(() => {
    const previous = document.activeElement;
    closeRef.current?.focus();
    return () => previous?.focus?.();
  }, []);

  // Tab moves between the dialog's own buttons instead of reaching the page behind.
  const trapTab = (e) => {
    if (e.key !== 'Tab') return;
    const buttons = [...e.currentTarget.querySelectorAll('button:not([tabindex="-1"])')];
    const i = buttons.indexOf(document.activeElement);
    e.preventDefault();
    buttons[(i + (e.shiftKey ? -1 : 1) + buttons.length) % buttons.length]?.focus();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Keyboard shortcuts"
      onKeyDown={trapTab}
    >
      <button type="button" tabIndex={-1} aria-label="Close shortcuts" className="absolute inset-0 bg-black/60" onClick={onClose} />
      <div className="relative w-full max-w-sm rounded-xl border border-slate-700 bg-slate-900 p-4 shadow-2xl">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-100">Keyboard shortcuts</h2>
          <button ref={closeRef} type="button" onClick={onClose} aria-label="Close" className="rounded p-1 text-slate-400 hover:bg-slate-800">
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
        {onTour && (
          <button type="button" onClick={onTour} className="mt-4 text-xs text-sky-400 hover:text-sky-300">
            Show the tour of a diagram again
          </button>
        )}
      </div>
    </div>
  );
}
