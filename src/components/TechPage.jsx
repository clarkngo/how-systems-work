import { useMemo, useState } from 'react';
import { AlertTriangle, ArrowLeft, ArrowLeftRight, ArrowRight, CheckCircle2, GraduationCap, Search } from 'lucide-react';
import { LAYERS } from '../lib/layers';
import { TECH, techById, usesOf } from '../lib/tech';
import Glossed from './Glossed';

const PAGE = 10;
const card = 'rounded-xl border border-slate-800 bg-slate-900/60 p-4';

function TechTabs({ current }) {
  return (
    <nav aria-label="Technologies" className="flex flex-wrap gap-1.5">
      {TECH.map((t) => (
        <a
          key={t.id}
          href={`#/tech/${t.id}`}
          aria-current={t.id === current ? 'page' : undefined}
          className={`rounded-full px-3 py-1 text-xs font-medium ${
            t.id === current ? 'bg-sky-500/20 text-sky-200 ring-1 ring-sky-500/50' : 'bg-slate-900 text-slate-400 hover:text-slate-200'
          }`}
        >
          {t.name}
        </a>
      ))}
    </nav>
  );
}

// Which kinds of part it plays, counted over every use: Kafka is both storage and a pipe.
function Roles({ uses }) {
  const counts = new Map();
  for (const u of uses) counts.set(u.layer, (counts.get(u.layer) ?? 0) + 1);
  const roles = [...counts].sort((a, b) => b[1] - a[1]);
  return (
    <div className="flex flex-wrap items-center gap-1.5 text-xs">
      <span className="text-slate-500">Plays the part of</span>
      {roles.map(([layer, n]) => (
        <a key={layer} href={`#/part/${layer}`} className={`rounded px-1.5 py-0.5 hover:underline ${LAYERS[layer].chip}`}>
          {LAYERS[layer].label} ×{n}
        </a>
      ))}
    </div>
  );
}

function DeepDive({ tech, system, onLearn }) {
  if (!system) return null;
  return (
    <div className={`${card} border-emerald-500/30 bg-emerald-500/5`}>
      <h3 className="text-sm font-semibold text-slate-100">See how it works inside</h3>
      <p className="mt-1 text-sm leading-relaxed text-slate-400">
        <span className="text-slate-200">{system.title}</span> explains {tech.name} step by step: {system.description}
      </p>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => onLearn(system.id)}
          className="flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400"
        >
          <GraduationCap size={14} />
          Learn it part by part
        </button>
        <a href={`#/${system.id}`} className="text-xs text-sky-400 hover:text-sky-300">
          Open the diagram
        </a>
      </div>
    </div>
  );
}

function List({ title, icon: Icon, tone, items }) {
  return (
    <div className={card}>
      <h3 className="flex items-center gap-1.5 text-sm font-semibold text-slate-100">
        <Icon size={15} className={tone} />
        {title}
      </h3>
      <ul className="mt-2 space-y-1.5 text-sm leading-snug text-slate-300">
        {items.map((item) => (
          <li key={item} className="flex gap-2">
            <span className={tone}>•</span>
            <span>
              <Glossed text={item} />
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Uses({ tech, uses }) {
  const [filter, setFilter] = useState('');
  const [showAll, setShowAll] = useState(false);
  const q = filter.trim().toLowerCase();
  const matches = q ? uses.filter((u) => [u.label, u.system, u.job, ...u.flows.map((f) => f.payload ?? '')].some((t) => t.toLowerCase().includes(q))) : uses;
  const shown = showAll || q ? matches : matches.slice(0, PAGE);

  return (
    <section>
      <h3 className="text-lg font-semibold text-slate-100">Where it's used</h3>
      <p className="mt-1 text-sm text-slate-400">
        {uses.length} component{uses.length === 1 ? '' : 's'} in {new Set(uses.map((u) => u.systemId)).size} system
        {new Set(uses.map((u) => u.systemId)).size === 1 ? '' : 's'}, with what flows through each. Some list {tech.name} as one of several options.
      </p>
      {uses.length > PAGE && (
        <label className="mt-3 flex max-w-sm items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-2.5">
          <Search size={14} className="shrink-0 text-slate-500" />
          <input
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Filter by system, component or message…"
            aria-label="Filter uses"
            className="min-w-0 flex-1 bg-transparent py-1.5 text-base text-slate-100 placeholder:text-slate-500 focus:outline-none sm:text-sm"
          />
        </label>
      )}
      <ul className="mt-3 grid gap-2 lg:grid-cols-2">
        {shown.map((u) => {
          const layer = LAYERS[u.layer];
          const Icon = layer.icon;
          return (
            <li key={u.key}>
              <a href={u.href} className={`block h-full rounded-lg border-l-2 bg-slate-900 p-3 hover:bg-slate-800/80 ${layer.accent}`}>
                <span className="flex items-start gap-2">
                  <span className={`mt-0.5 rounded p-1 ${layer.chip}`}>
                    <Icon size={12} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-baseline justify-between gap-x-2">
                      <span className="text-sm font-medium text-slate-100">{u.label}</span>
                      <span className="text-[11px] text-slate-500">{u.system}</span>
                    </span>
                    {u.matched.length > 0 && <span className="block font-mono text-[10px] text-sky-300">{u.matched.join(' · ')}</span>}
                  </span>
                </span>
                <ul className="mt-2 space-y-0.5 pl-7">
                  {u.flows.slice(0, 4).map((f, i) => {
                    const Arrow = f.dir === 'in' ? ArrowLeft : ArrowRight;
                    return (
                      <li key={i} className="flex items-start gap-1.5 text-[11px] leading-snug text-slate-400">
                        <Arrow size={11} className="mt-0.5 shrink-0 text-slate-500" />
                        <span>
                          {f.dir === 'in' ? 'from' : 'to'} <span className="text-slate-300">{f.peer}</span>: <span className="font-mono text-slate-500">{f.payload}</span>
                        </span>
                      </li>
                    );
                  })}
                  {u.flows.length > 4 && <li className="text-[11px] text-slate-500">+ {u.flows.length - 4} more connections</li>}
                </ul>
              </a>
            </li>
          );
        })}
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

// One technology: what it is, how it works inside, where it's used, and what to pick instead.
export default function TechPage({ techId, index, systems, onLearn }) {
  const tech = techById[techId];
  const uses = useMemo(() => (index ? usesOf(index, tech) : []), [index, tech]);
  const system = systems.find((s) => s.id === tech.deepDive && s.file);

  return (
    // key: each technology opens at the top with a fresh filter.
    <main key={techId} className="min-h-0 flex-1 overflow-y-auto">
      <div className="mx-auto max-w-5xl space-y-10 px-4 py-8 sm:px-6 sm:py-10">
        <div className="space-y-4">
          <a href="#/" className="inline-flex items-center gap-1 text-sm text-sky-400 hover:text-sky-300">
            <ArrowLeft size={14} />
            Home
          </a>
          <TechTabs current={techId} />
        </div>

        <header className="max-w-3xl space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Technology</p>
          <h2 className="text-3xl font-semibold tracking-tight text-slate-50">{tech.name}</h2>
          <p className="text-base leading-relaxed text-slate-400">
            <Glossed text={tech.oneLine} />
          </p>
          {uses.length > 0 && <Roles uses={uses} />}
        </header>

        <div className="grid gap-4 lg:grid-cols-3">
          <DeepDive tech={tech} system={system} onLearn={onLearn} />
          <List title="Good at" icon={CheckCircle2} tone="text-emerald-400" items={tech.goodAt} />
          <List title="Watch out for" icon={AlertTriangle} tone="text-amber-400" items={tech.watchOut} />
        </div>

        <section>
          <h3 className="flex items-center gap-2 text-lg font-semibold text-slate-100">
            <ArrowLeftRight size={16} className="text-slate-400" />
            Instead of {tech.name}
          </h3>
          <p className="mt-1 text-sm text-slate-400">No technology is always right. Pick another when…</p>
          <ul className="mt-3 grid gap-2 sm:grid-cols-3">
            {tech.alternatives.map((a) => (
              <li key={a.name} className={card}>
                <p className="text-sm font-medium text-slate-100">{a.name}</p>
                <p className="mt-1 text-sm leading-snug text-slate-400">
                  <Glossed text={a.when} />
                </p>
              </li>
            ))}
          </ul>
        </section>

        {index ? <Uses tech={tech} uses={uses} /> : <p className="text-sm text-slate-500">Loading where it's used…</p>}
      </div>
    </main>
  );
}
