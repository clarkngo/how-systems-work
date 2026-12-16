import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, ArrowLeft, ArrowRight, GraduationCap, Repeat, Search } from 'lucide-react';
import { PATTERNS, patternById } from '../lib/patterns';
import { glossaryById } from '../lib/glossary';
import { LAYERS } from '../lib/layers';
import { buildHash } from '../hooks/useHashRoute';
import { markSeen, PATTERNS_SEEN } from '../lib/progress';

const PAGE = 12;
const card = 'rounded-xl border border-slate-800 bg-slate-900/60 p-4';

// How many systems use each pattern, from the search index.
const countsOf = (index) => {
  const counts = {};
  for (const s of index ?? []) for (const id of Object.keys(s.patterns ?? {})) counts[id] = (counts[id] ?? 0) + 1;
  return counts;
};

function PatternTabs({ current }) {
  return (
    <nav aria-label="Patterns" className="flex flex-wrap gap-1.5">
      {PATTERNS.map((p) => (
        <a
          key={p.id}
          href={`#/pattern/${p.id}`}
          aria-current={p.id === current ? 'page' : undefined}
          className={`rounded-full px-3 py-1 text-xs font-medium ${
            p.id === current ? 'bg-violet-500/20 text-violet-200 ring-1 ring-violet-500/50' : 'bg-slate-900 text-slate-400 hover:text-slate-200'
          }`}
        >
          {p.name}
        </a>
      ))}
    </nav>
  );
}

// #/pattern: every pattern on one page.
function PatternList({ index }) {
  const counts = useMemo(() => countsOf(index), [index]);
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {PATTERNS.map((p) => (
        <li key={p.id}>
          <a href={`#/pattern/${p.id}`} className={`group block h-full ${card} hover:border-violet-500/50`}>
            <span className="flex items-center justify-between gap-2">
              <span className="font-semibold text-slate-100">{p.name}</span>
              {counts[p.id] && <span className="text-[11px] text-slate-500">in {counts[p.id]} systems</span>}
            </span>
            <span className="mt-1 block text-sm leading-snug text-slate-400">{p.oneLine}</span>
            <span className="mt-2 flex items-center gap-1 text-xs text-sky-400 group-hover:text-sky-300">
              Read
              <ArrowRight size={11} />
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}

// Every system using the pattern, with the components that do it.
function Uses({ pattern, index }) {
  const [filter, setFilter] = useState('');
  const [shown, setShown] = useState(PAGE);
  const uses = useMemo(
    () =>
      (index ?? [])
        .filter((s) => s.patterns?.[pattern.id])
        .map((s) => ({ ...s, parts: s.patterns[pattern.id].map((id) => s.nodes.find((n) => n.id === id)).filter(Boolean) }))
        // The system that shows it best first, then the ones where more parts take part.
        .sort((a, b) => (b.id === pattern.seeIt) - (a.id === pattern.seeIt) || b.parts.length - a.parts.length),
    [index, pattern],
  );
  if (!index) return <p className="text-sm text-slate-500">Loading where it's used…</p>;
  const q = filter.trim().toLowerCase();
  const matching = q ? uses.filter((u) => `${u.title} ${u.parts.map((p) => p.label).join(' ')}`.toLowerCase().includes(q)) : uses;

  return (
    <section>
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h3 className="text-lg font-semibold text-slate-100">Where it's used</h3>
          <p className="text-sm text-slate-400">
            {uses.length} of {index.length} systems. Open a part to see it in place.
          </p>
        </div>
        {uses.length > PAGE && (
          <label className="flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-2.5">
            <Search size={14} className="shrink-0 text-slate-500" />
            <input
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              placeholder="Filter systems…"
              aria-label="Filter systems"
              className="w-40 bg-transparent py-1.5 text-base text-slate-100 placeholder:text-slate-500 focus:outline-none sm:text-sm"
            />
          </label>
        )}
      </div>
      <ul className="mt-3 grid gap-2 sm:grid-cols-2">
        {matching.slice(0, q ? undefined : shown).map((u) => (
          <li key={u.id} className={`${card} p-3`}>
            <a href={`#/${u.id}`} className="text-sm font-semibold text-slate-100 hover:text-sky-200">
              {u.title}
            </a>
            <ul className="mt-1.5 flex flex-wrap gap-1.5">
              {u.parts.slice(0, 4).map((n) => (
                <li key={n.id}>
                  <a href={buildHash({ id: u.id, node: n.id })} className={`block rounded px-1.5 py-0.5 text-[11px] hover:underline ${LAYERS[n.layer].chip}`}>
                    {n.label}
                  </a>
                </li>
              ))}
              {u.parts.length > 4 && <li className="py-0.5 text-[11px] text-slate-500">+{u.parts.length - 4} more</li>}
            </ul>
          </li>
        ))}
      </ul>
      {!q && matching.length > shown && (
        <button type="button" onClick={() => setShown((n) => n + PAGE)} className="mt-3 text-sm text-sky-400 hover:text-sky-300">
          Show more ({matching.length - shown} left)
        </button>
      )}
    </section>
  );
}

export default function PatternPage({ patternId, index, systems, onLearn }) {
  const pattern = patternById[patternId];
  const see = pattern && systems.find((s) => s.id === pattern.seeIt && s.file);

  useEffect(() => {
    if (pattern) markSeen(PATTERNS_SEEN, pattern.id);
  }, [pattern]);

  return (
    <main key={patternId ?? 'all'} className="min-h-0 flex-1 overflow-y-auto">
      <div className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-6 sm:py-10">
        <a href={pattern ? '#/pattern' : '#/'} className="inline-flex items-center gap-1 text-sm text-sky-400 hover:text-sky-300">
          <ArrowLeft size={14} />
          {pattern ? 'All patterns' : 'Home'}
        </a>

        {!pattern ? (
          <>
            <header className="max-w-2xl">
              <h2 className="flex items-center gap-2 text-3xl font-semibold tracking-tight text-slate-50">
                <Repeat size={26} className="text-violet-300" />
                Patterns
              </h2>
              <p className="mt-2 text-base leading-relaxed text-slate-400">
                The same few ideas come back again and again across all the systems. Learn one here and you'll start to spot it
                everywhere.
              </p>
            </header>
            <PatternList index={index} />
          </>
        ) : (
          <>
            <PatternTabs current={pattern.id} />
            <header className="max-w-2xl">
              <h2 className="text-3xl font-semibold tracking-tight text-slate-50">{pattern.name}</h2>
              <p className="mt-2 text-base leading-relaxed text-slate-300">{pattern.oneLine}</p>
            </header>

            <div className="grid gap-3 md:grid-cols-2">
              <div className={card}>
                <h3 className="text-sm font-semibold text-slate-100">The problem</h3>
                <p className="mt-1 text-sm leading-relaxed text-slate-400">{pattern.problem}</p>
                <h3 className="mt-4 text-sm font-semibold text-slate-100">How it works</h3>
                <ol className="mt-1 space-y-1.5 text-sm leading-snug text-slate-300">
                  {pattern.how.map((h, i) => (
                    <li key={h} className="flex gap-2">
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-violet-500/20 text-[11px] font-semibold text-violet-200">
                        {i + 1}
                      </span>
                      {h}
                    </li>
                  ))}
                </ol>
              </div>
              <div className="space-y-3">
                <div className={card}>
                  <h3 className="flex items-center gap-1.5 text-sm font-semibold text-slate-100">
                    <AlertTriangle size={14} className="text-amber-300" />
                    What it costs
                  </h3>
                  <ul className="mt-1 space-y-1 text-sm leading-snug text-slate-400">
                    {pattern.watchOut.map((w) => (
                      <li key={w} className="flex gap-1.5">
                        <span className="text-amber-400">•</span>
                        {w}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-3 flex flex-wrap items-center gap-1.5 text-xs">
                    <span className="text-slate-500">Words:</span>
                    {pattern.terms.map((t) => (
                      <a key={t} href={`#/glossary/${t}`} className="rounded bg-slate-800 px-1.5 py-0.5 text-slate-300 hover:text-sky-200">
                        {glossaryById[t].term}
                      </a>
                    ))}
                  </div>
                </div>
                {pattern.story && (
                  <div className={card}>
                    <h3 className="text-sm font-semibold text-slate-100">When it goes wrong: {pattern.story.title}</h3>
                    {pattern.story.text.map((t) => (
                      <p key={t} className="mt-1.5 text-sm leading-relaxed text-slate-400">
                        {t}
                      </p>
                    ))}
                  </div>
                )}
                {see && (
                  <div className={`${card} border-emerald-500/30 bg-emerald-500/5`}>
                    <h3 className="text-sm font-semibold text-slate-100">See it in a real system</h3>
                    <p className="mt-1 text-sm leading-snug text-slate-400">
                      <span className="text-slate-200">{see.title}</span>: {see.description}
                    </p>
                    <div className="mt-3 flex flex-wrap items-center gap-3 text-xs">
                      <button
                        type="button"
                        onClick={() => onLearn(see.id)}
                        className="flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3 py-1.5 font-semibold text-slate-950 hover:bg-emerald-400"
                      >
                        <GraduationCap size={14} />
                        Learn {see.title}
                      </button>
                      <a href={`#/${see.id}`} className="flex items-center gap-1 text-sky-400 hover:text-sky-300">
                        Just look
                        <ArrowRight size={11} />
                      </a>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <Uses key={pattern.id} pattern={pattern} index={index} />
          </>
        )}
      </div>
    </main>
  );
}
