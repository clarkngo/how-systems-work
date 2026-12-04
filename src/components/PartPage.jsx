import { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Search, Shuffle } from 'lucide-react';
import { LAYERS } from '../lib/layers';
import { techFor } from '../lib/tech';
import { PARTS, PART_KEYS, componentsOf, connectionCounts, neighboursOf, spotQuestion, techOf } from '../lib/parts';

const sectionTitle = 'text-lg font-semibold text-slate-100';
const PAGE = 12;

function KindTabs({ layer }) {
  return (
    <nav aria-label="Kinds of parts" className="flex flex-wrap gap-1.5">
      {PART_KEYS.map((key) => {
        const l = LAYERS[key];
        const Icon = l.icon;
        const active = key === layer;
        return (
          <a
            key={key}
            href={`#/part/${key}`}
            aria-current={active ? 'page' : undefined}
            className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${active ? `${l.chip} ring-1 ring-current` : 'bg-slate-900 text-slate-400 hover:text-slate-200'}`}
          >
            <Icon size={13} />
            {l.label}
          </a>
        );
      })}
    </nav>
  );
}

// Previous / next kind of part, so the five pages read as one sequence.
function Pager({ layer }) {
  const i = PART_KEYS.indexOf(layer);
  const prev = PART_KEYS[i - 1];
  const next = PART_KEYS[i + 1];
  const link = (key, dir) => {
    const Arrow = dir === 'prev' ? ArrowLeft : ArrowRight;
    return (
      <a
        href={`#/part/${key}`}
        className={`group flex flex-1 flex-col rounded-xl border border-slate-800 bg-slate-900/60 px-4 py-3 hover:border-sky-500/50 ${dir === 'next' ? 'items-end text-right' : ''}`}
      >
        <span className="flex items-center gap-1 text-[11px] text-slate-500">
          {dir === 'prev' && <Arrow size={11} />}
          {dir === 'prev' ? 'Previous' : 'Next'}
          {dir === 'next' && <Arrow size={11} />}
        </span>
        <span className="text-sm font-medium text-slate-100 group-hover:text-sky-200">{LAYERS[key].label}</span>
        <span className="text-xs text-slate-400">{PARTS[key].plain}</span>
      </a>
    );
  };
  return (
    <nav aria-label="Other kinds of parts" className="flex flex-col gap-3 border-t border-slate-800 pt-6 sm:flex-row">
      {prev ? link(prev, 'prev') : <span className="hidden flex-1 sm:block" />}
      {next ? link(next, 'next') : <a href="#/" className="flex flex-1 items-center justify-end rounded-xl border border-slate-800 bg-slate-900/60 px-4 py-3 text-sm font-medium text-sky-300 hover:border-sky-500/50">Back to home</a>}
    </nav>
  );
}

// The whole restaurant in one row, with this kind's role lit up.
function Restaurant({ layer }) {
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
      <h3 className="text-sm font-semibold text-slate-100">In a restaurant</h3>
      <p className="mt-1 text-sm leading-relaxed text-slate-300">{PARTS[layer].restaurant}</p>
      <ul className="mt-3 space-y-1">
        {PART_KEYS.map((key) => {
          const l = LAYERS[key];
          return (
            <li key={key} className={`flex gap-2 rounded-md px-2 py-1 text-xs ${key === layer ? l.chip : 'text-slate-500'}`}>
              <span className="w-24 shrink-0 font-medium">{l.label}</span>
              <span className="min-w-0">{PARTS[key].restaurant.split(':')[0]}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function Bars({ title, items, max }) {
  return (
    <div>
      <h4 className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">{title}</h4>
      <ul className="space-y-1">
        {items.map(({ layer, count }) => (
          <li key={layer} className="flex items-center gap-2 text-xs">
            <a href={`#/part/${layer}`} className={`w-32 shrink-0 truncate rounded px-1.5 py-0.5 hover:underline ${LAYERS[layer].chip}`}>
              {LAYERS[layer].label}
            </a>
            <span className="h-2 rounded-full bg-slate-600" style={{ width: `${Math.max(4, (count / max) * 100)}%` }} />
            <span className="shrink-0 text-slate-500">{count}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

// Who this kind talks to, counted over every connection in every system.
function TalksTo({ index, layer }) {
  const { from, to } = useMemo(() => neighboursOf(connectionCounts(index), layer), [index, layer]);
  const max = Math.max(1, ...from.map((x) => x.count), ...to.map((x) => x.count));
  const top = (list) => list[0] && LAYERS[list[0].layer].label;
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
      <h3 className="text-sm font-semibold text-slate-100">Who it talks to</h3>
      <p className="mt-1 text-xs leading-relaxed text-slate-400">
        Across all systems, {LAYERS[layer].label} hears most often from <span className="text-slate-200">{top(from) ?? 'nobody'}</span> and sends most often to{' '}
        <span className="text-slate-200">{top(to) ?? 'nobody'}</span>.
      </p>
      <div className="mt-3 space-y-3">
        {from.length > 0 && <Bars title="Gets messages from" items={from} max={max} />}
        {to.length > 0 && <Bars title="Sends messages to" items={to} max={max} />}
      </div>
    </div>
  );
}

function Examples({ index, layer, onSearch }) {
  const all = useMemo(() => componentsOf(index, layer), [index, layer]);
  const tech = useMemo(() => techOf(index, layer), [index, layer]);
  const [filter, setFilter] = useState('');
  const [showAll, setShowAll] = useState(false);
  const q = filter.trim().toLowerCase();
  const matches = q ? all.filter((c) => [c.label, c.system, c.job, ...c.tech].some((t) => t.toLowerCase().includes(q))) : all;
  const shown = showAll || q ? matches : matches.slice(0, PAGE);

  return (
    <section>
      <h3 className={sectionTitle}>Real examples</h3>
      <p className="mt-1 text-sm text-slate-400">
        {all.length} of them across {new Set(all.map((c) => c.system)).size} systems. Each opens in its system.
      </p>

      {tech.length > 0 && (
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-xs text-slate-500">Common technologies:</span>
          {tech.map((t) => {
            // A technology with its own page links there; the rest open search.
            const page = techFor(t.name);
            const look = 'flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px]';
            return page ? (
              <a key={t.name} href={`#/tech/${page.id}`} title={`About ${page.name}`} className={`${look} bg-sky-500/15 text-sky-200 hover:bg-sky-500/25`}>
                {t.name}
                <span className="text-sky-400/70">×{t.count}</span>
              </a>
            ) : (
              <button
                key={t.name}
                type="button"
                onClick={() => onSearch(t.name)}
                title={`Search every system for ${t.name}`}
                className={`${look} bg-slate-800 text-slate-300 hover:bg-slate-700`}
              >
                {t.name}
                <span className="text-slate-500">×{t.count}</span>
              </button>
            );
          })}
        </div>
      )}

      <label className="mt-4 flex max-w-sm items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-2.5">
        <Search size={14} className="shrink-0 text-slate-500" />
        <input
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          placeholder={`Filter ${LAYERS[layer].label} examples…`}
          aria-label="Filter examples"
          className="min-w-0 flex-1 bg-transparent py-1.5 text-base text-slate-100 placeholder:text-slate-500 focus:outline-none sm:text-sm"
        />
      </label>

      <ul className="mt-3 grid gap-2 sm:grid-cols-2">
        {shown.map((c) => (
          <li key={c.key}>
            <a href={c.href} className={`block h-full rounded-lg border-l-2 bg-slate-900 p-3 hover:bg-slate-800/80 ${LAYERS[layer].accent}`}>
              <span className="flex items-baseline justify-between gap-2">
                <span className="text-sm font-medium text-slate-100">{c.label}</span>
                <span className="shrink-0 text-[11px] text-slate-500">{c.system}</span>
              </span>
              <span className="mt-0.5 line-clamp-2 block text-xs leading-snug text-slate-400">{c.job}</span>
            </a>
          </li>
        ))}
      </ul>
      {!q && !showAll && matches.length > PAGE && (
        <button type="button" onClick={() => setShowAll(true)} className="mt-3 text-sm text-sky-400 hover:text-sky-300">
          Show all {matches.length}
        </button>
      )}
      {q && matches.length === 0 && <p className="mt-3 text-sm text-slate-500">Nothing matches “{filter}”.</p>}
    </section>
  );
}

// A real component's job: which kind of part is it?
export function SpotThePart({ index }) {
  const [question, setQuestion] = useState(() => spotQuestion(index));
  const [picked, setPicked] = useState(null);
  const [score, setScore] = useState({ right: 0, total: 0 });
  const { component, answer } = question;
  const right = picked === answer;

  const pick = (key) => {
    if (picked) return;
    setPicked(key);
    setScore((s) => ({ right: s.right + (key === answer ? 1 : 0), total: s.total + 1 }));
  };
  const next = () => {
    setQuestion(spotQuestion(index, component.key));
    setPicked(null);
  };

  return (
    <section className="rounded-xl border border-sky-500/30 bg-sky-500/5 p-4">
      <div className="flex items-center justify-between gap-2">
        <h3 className="flex items-center gap-2 text-lg font-semibold text-slate-100">
          <Shuffle size={16} className="text-sky-300" />
          Spot the part
        </h3>
        {score.total > 0 && (
          <span className="text-xs text-slate-400">
            {score.right}/{score.total} right
          </span>
        )}
      </div>
      <p className="mt-1 text-sm text-slate-400">A real component's job. Which kind of part does it?</p>

      <blockquote className="mt-3 rounded-lg bg-slate-950/70 p-3 text-sm leading-relaxed text-slate-100 ring-1 ring-slate-800">
        “{component.job}”
        <footer className="mt-1 text-xs text-slate-500">from {component.system}</footer>
      </blockquote>

      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-5">
        {PART_KEYS.map((key) => {
          const l = LAYERS[key];
          const Icon = l.icon;
          const look = !picked
            ? 'bg-slate-900 text-slate-200 ring-slate-700 hover:ring-slate-500'
            : key === answer
            ? 'bg-emerald-500/15 text-emerald-200 ring-emerald-500/60'
            : key === picked
            ? 'bg-red-500/15 text-red-200 ring-red-500/50'
            : 'bg-slate-900/50 text-slate-500 ring-slate-800';
          return (
            <button key={key} type="button" disabled={!!picked} onClick={() => pick(key)} className={`flex items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-medium ring-1 ${look}`}>
              <span className={`rounded p-1 ${l.chip}`}>
                <Icon size={13} />
              </span>
              <span>
                {l.label}
                <span className="block text-[10px] font-normal text-slate-500">{PARTS[key].plain}</span>
              </span>
            </button>
          );
        })}
      </div>

      {picked && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm">
          <p className={right ? 'text-emerald-300' : 'text-red-300'}>
            {right ? 'Right!' : 'Not quite.'}{' '}
            <span className="text-slate-300">
              It's <a href={component.href} className="font-medium text-sky-300 hover:underline">{component.label}</a>, {LAYERS[answer].label.toLowerCase()}: {PARTS[answer].plain.toLowerCase()}.
            </span>
          </p>
          <button type="button" onClick={next} className="flex items-center gap-1 rounded-full bg-sky-500 px-3 py-1 text-xs font-semibold text-slate-950 hover:bg-sky-400">
            Next
            <ArrowRight size={12} />
          </button>
        </div>
      )}
    </section>
  );
}

// One kind of part, across every system: what it is, what to ask, who it talks to, real examples.
export default function PartPage({ layer, index, onSearch }) {
  const l = LAYERS[layer];
  const Icon = l.icon;
  const part = PARTS[layer];

  return (
    // key: each kind opens at the top with a fresh filter and game.
    <main key={layer} className="min-h-0 flex-1 overflow-y-auto">
      <div className="mx-auto max-w-5xl space-y-10 px-4 py-8 sm:px-6 sm:py-10">
        <div className="space-y-4">
          <a href="#/" className="inline-flex items-center gap-1 text-sm text-sky-400 hover:text-sky-300">
            <ArrowLeft size={14} />
            Home
          </a>
          <KindTabs layer={layer} />
        </div>

        <header className="flex items-start gap-4">
          <span className={`rounded-xl p-3 ${l.chip}`}>
            <Icon size={28} />
          </span>
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{l.label}</p>
            <h2 className="text-3xl font-semibold tracking-tight text-slate-50">{part.plain}</h2>
            <p className="mt-2 max-w-2xl text-base leading-relaxed text-slate-400">{part.role}</p>
            <p className="mt-1 text-sm text-slate-500">For example: {part.example}.</p>
          </div>
        </header>

        {!index ? (
          <p className="text-sm text-slate-500">Loading examples…</p>
        ) : (
          <>
            <div className="grid gap-4 lg:grid-cols-3">
              <Restaurant layer={layer} />
              <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
                <h3 className="text-sm font-semibold text-slate-100">Questions to ask about any {part.noun}</h3>
                <ol className="mt-2 space-y-2 text-sm text-slate-300">
                  {part.questions.map((q, i) => (
                    <li key={q} className="flex gap-2">
                      <span className="text-slate-500">{i + 1}.</span>
                      {q}
                    </li>
                  ))}
                </ol>
              </div>
              <TalksTo index={index} layer={layer} />
            </div>

            <Examples index={index} layer={layer} onSearch={onSearch} />
            <SpotThePart index={index} />
          </>
        )}
        <Pager layer={layer} />
      </div>
    </main>
  );
}
