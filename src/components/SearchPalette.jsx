import { useEffect, useMemo, useRef, useState } from 'react';
import { Boxes, CornerDownLeft, Package, ListOrdered, Search, Workflow } from 'lucide-react';
import { LAYERS } from '../lib/layers';
import { buildEntries, matchedTech, search } from '../lib/search';

const GROUP = {
  tech: { label: 'Technologies', icon: Package },
  system: { label: 'Systems', icon: Workflow },
  component: { label: 'Components', icon: Boxes },
  step: { label: 'Walkthrough steps', icon: ListOrdered },
};
const EXAMPLES = ['Kafka', 'cache', 'rate limit', 'webhook', 'Postgres'];

function ResultIcon({ entry }) {
  if (entry.kind === 'component') {
    const layer = LAYERS[entry.layer];
    const Icon = layer.icon;
    return (
      <span className={`rounded p-1 ${layer.chip}`}>
        <Icon size={13} />
      </span>
    );
  }
  const Icon = GROUP[entry.kind].icon;
  return (
    <span className="rounded bg-slate-800 p-1 text-slate-300">
      <Icon size={13} />
    </span>
  );
}

// ⌘K palette: type to search every system; ↑/↓ to move, Enter to open, Esc to close.
export default function SearchPalette({ index, loading, onClose, initialQuery = '' }) {
  const [query, setQuery] = useState(initialQuery);
  const [cursor, setCursor] = useState(0);
  const inputRef = useRef(null);
  const listRef = useRef(null);

  const entries = useMemo(() => (index ? buildEntries(index) : []), [index]);
  const { groups, techSummary } = useMemo(() => search(entries, query), [entries, query]);
  const flat = groups.flatMap((g) => g.items);

  useEffect(() => {
    const previous = document.activeElement;
    inputRef.current?.focus();
    return () => previous?.focus?.();
  }, []);
  useEffect(() => setCursor(0), [query]);
  useEffect(() => {
    listRef.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' });
  }, [cursor]);

  const open = (entry) => {
    window.location.hash = entry.href;
    onClose();
  };

  const onKeyDown = (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (flat.length) setCursor((c) => (c + (e.key === 'ArrowDown' ? 1 : -1) + flat.length) % flat.length);
    } else if (e.key === 'Enter' && flat[cursor]) {
      e.preventDefault();
      open(flat[cursor]);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    } else if (e.key === 'Tab') {
      e.preventDefault(); // keep focus in the dialog
    }
  };

  let i = -1;
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center p-4 pt-[10vh]" role="dialog" aria-modal="true" aria-label="Search">
      <button type="button" tabIndex={-1} aria-label="Close search" className="absolute inset-0 bg-black/60" onClick={onClose} />
      <div className="relative flex max-h-[75vh] w-full max-w-xl flex-col overflow-hidden rounded-xl border border-slate-700 bg-slate-900 shadow-2xl">
        <div className="flex items-center gap-2 border-b border-slate-800 px-3">
          <Search size={16} className="shrink-0 text-slate-500" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder="Search systems, components, technologies, steps…"
            aria-label="Search"
            aria-controls="search-results"
            aria-activedescendant={flat[cursor] ? `result-${cursor}` : undefined}
            className="min-w-0 flex-1 bg-transparent py-3 text-base text-slate-100 placeholder:text-slate-500 focus:outline-none sm:text-sm"
          />
          <kbd className="hidden rounded border border-slate-700 px-1.5 py-0.5 font-mono text-[10px] text-slate-500 sm:block">Esc</kbd>
        </div>

        <div ref={listRef} id="search-results" role="listbox" className="overflow-y-auto overscroll-contain p-2">
          {loading && !index ? (
            <p className="p-3 text-sm text-slate-500">Loading the index…</p>
          ) : !query.trim() ? (
            <div className="space-y-2 p-3 text-sm text-slate-400">
              <p>Find any system, component, technology or walkthrough step.</p>
              <div className="flex flex-wrap gap-1.5">
                {EXAMPLES.map((ex) => (
                  <button
                    key={ex}
                    type="button"
                    onClick={() => setQuery(ex)}
                    className="rounded-full bg-slate-800 px-2.5 py-1 text-xs text-slate-300 hover:bg-slate-700"
                  >
                    {ex}
                  </button>
                ))}
              </div>
            </div>
          ) : flat.length === 0 ? (
            <p className="p-3 text-sm text-slate-500">Nothing matches “{query}”.</p>
          ) : (
            <>
              {techSummary && (
                <p className="px-2 pb-2 text-xs text-slate-400">
                  “{query.trim()}” is used by {techSummary.components} component{techSummary.components > 1 ? 's' : ''} across{' '}
                  {techSummary.systems} system{techSummary.systems > 1 ? 's' : ''}.
                </p>
              )}
              {groups.map((g) => (
                <section key={g.kind} className="mb-2">
                  <h3 className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-500">{GROUP[g.kind].label}</h3>
                  {g.items.map((entry) => {
                    i += 1;
                    const idx = i;
                    const active = idx === cursor;
                    const tech = matchedTech(entry, query);
                    return (
                      <div
                        key={entry.key}
                        id={`result-${idx}`}
                        role="option"
                        aria-selected={active}
                        onMouseMove={() => setCursor(idx)}
                        onClick={() => open(entry)}
                        className={`flex cursor-pointer items-center gap-2.5 rounded-lg px-2 py-1.5 ${active ? 'bg-sky-500/15 ring-1 ring-sky-500/40' : ''}`}
                      >
                        <ResultIcon entry={entry} />
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-sm text-slate-100">{entry.title}</div>
                          <div className="flex min-w-0 items-center gap-1.5 text-xs text-slate-500">
                            <span className="truncate">{entry.subtitle}</span>
                            {tech.slice(0, 2).map((t) => (
                              <span key={t} className="shrink-0 rounded bg-sky-500/15 px-1 text-[10px] text-sky-300">
                                {t}
                              </span>
                            ))}
                          </div>
                        </div>
                        {active && <CornerDownLeft size={13} className="shrink-0 text-slate-500" />}
                      </div>
                    );
                  })}
                </section>
              ))}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
