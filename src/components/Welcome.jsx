import { useMemo, useRef } from 'react';
import { ArrowRight, BarChart3, CheckCircle2, GraduationCap, Hammer, PlayCircle, Repeat, Route, ShieldCheck, Siren } from 'lucide-react';
import SectionNav from './SectionNav';
import { LAYERS } from '../lib/layers';
import { loadProgress } from '../lib/learn';
import { PARTS } from '../lib/parts';
import { TECH } from '../lib/tech';
import { PATTERNS } from '../lib/patterns';
import { PATH_SYSTEMS } from '../lib/path';
import { TRACKS } from '../lib/tracks';
import { BUILDUPS } from '../lib/buildup';

// Systems newcomers already use every day, in the order to meet them.
const STARTERS = [
  { id: 'url-shortener', hook: 'Paste a long link, get a short one. The classic first system.' },
  { id: 'notifications', hook: 'Every ping on your phone, from event to lock screen.' },
  { id: 'ecommerce-checkout', hook: 'What happens between pressing Buy and the receipt.' },
  { id: 'chat-messaging', hook: 'Sending a message and seeing it arrive.' },
];

const WAYS = [
  { icon: GraduationCap, title: 'Learn', when: 'Start here', text: 'Meet one part at a time, then the parts it talks to, with a quick check for each.' },
  { icon: PlayCircle, title: 'Watch', when: 'Next', text: 'Play the walkthrough and follow one request through the whole system, step by step.' },
  { icon: Siren, title: 'Break it & Drill', when: 'When you are ready', text: 'Take parts down to see what fails, then find a hidden outage from its symptoms.' },
];

function Progress({ learned, total }) {
  if (!total || !learned) return null;
  if (learned >= total)
    return (
      <span className="flex items-center gap-1 text-[11px] text-emerald-300">
        <CheckCircle2 size={12} />
        Learned
      </span>
    );
  return (
    <span className="text-[11px] text-emerald-300">
      {learned}/{total} learned
    </span>
  );
}

// Home page for first-time visitors: what this is, how to read a diagram, where to begin.
const SECTIONS = [
  { id: 'welcome', label: 'Welcome' },
  { id: 'parts', label: 'Five kinds of parts' },
  { id: 'start-here', label: 'Start here' },
  { id: 'ways', label: 'Ways to explore' },
  { id: 'patterns', label: 'Patterns' },
  { id: 'all-systems', label: 'All systems' },
];

export default function Welcome({ systems, index, onLearn, onBuild, onOpen }) {
  const scrollRef = useRef(null);
  const progress = useMemo(loadProgress, []);
  const sizes = useMemo(() => new Map((index ?? []).map((s) => [s.id, { parts: s.nodes.length, steps: s.steps.length }])), [index]);
  const learnedIn = (id) => (progress[id] ?? []).length;
  const byId = new Map(systems.map((s) => [s.id, s]));
  const starters = STARTERS.filter((s) => byId.get(s.id)?.file);
  const next = starters.find((s) => learnedIn(s.id) < (sizes.get(s.id)?.parts ?? Infinity)) ?? starters[0];
  const hasProgress = Object.values(progress).some((ids) => ids.length);

  const categories = useMemo(() => {
    const groups = new Map();
    for (const s of systems.filter((x) => x.file)) {
      if (!groups.has(s.category)) groups.set(s.category, []);
      groups.get(s.category).push(s);
    }
    return [...groups];
  }, [systems]);

  return (
    <main ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto">
      <div className="mx-auto max-w-5xl space-y-12 px-4 py-10 sm:px-6 sm:py-14">
        {/* Hero */}
        <section id="welcome" className="max-w-2xl scroll-mt-4">
          <h2 className="text-3xl font-semibold tracking-tight text-slate-50 sm:text-4xl">See how the apps you use every day work inside.</h2>
          <p className="mt-4 text-base leading-relaxed text-slate-400">
            Each system here is a map of a handful of parts and the messages between them. You don't need to know any of it
            yet. Start with one part, then meet the parts it talks to.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            {next && (
              <button
                type="button"
                onClick={() => onLearn(next.id)}
                className="flex items-center gap-2 rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-emerald-400"
              >
                <GraduationCap size={16} />
                {learnedIn(next.id) ? 'Continue' : 'Start'} with {byId.get(next.id).title}
              </button>
            )}
            {/* A button, not an #anchor: the hash is the app's router. */}
            <button
              type="button"
              onClick={() => document.getElementById('all-systems')?.scrollIntoView({ behavior: 'smooth' })}
              className="text-sm text-sky-400 hover:text-sky-300"
            >
              Or browse all {systems.filter((s) => s.file).length} systems
            </button>
            <a href="#/path" className="flex items-center gap-1 text-sm text-sky-400 hover:text-sky-300">
              <Route size={14} />
              The learning path
            </a>
            {TRACKS.map((t) => (
              <a key={t.id} href={`#/track/${t.id}`} className="flex items-center gap-1 text-sm text-sky-400 hover:text-sky-300">
                <ShieldCheck size={14} />
                Track: {t.title}
              </a>
            ))}
            <a href="#/glossary" className="text-sm text-sky-400 hover:text-sky-300">
              Stuck on a word? Glossary
            </a>
            {hasProgress && (
              <a href="#/progress" className="flex items-center gap-1 text-sm text-sky-400 hover:text-sky-300">
                <BarChart3 size={14} />
                My progress
              </a>
            )}
          </div>
          <div className="mt-8">
            <SectionNav sections={SECTIONS} scrollRef={scrollRef} />
          </div>
        </section>

        {/* How to read a diagram */}
        <section id="parts" className="scroll-mt-4">
          <h3 className="text-lg font-semibold text-slate-100">Every system is built from five kinds of parts</h3>
          <p className="mt-1 text-sm text-slate-400">
            The colour of a card tells you which kind it is. Lines between cards are messages, labelled with what's sent.
            Open one to see what it does, who it talks to, and real examples from every system.
          </p>
          <ul className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-5">
            {Object.entries(LAYERS).map(([key, layer]) => {
              const Icon = layer.icon;
              return (
                <li key={key}>
                  <a href={`#/part/${key}`} className={`group block h-full rounded-xl border-2 bg-slate-900 p-3 hover:bg-slate-800/80 ${layer.accent}`}>
                    <div className="flex items-center gap-2">
                      <span className={`rounded-lg p-1.5 ${layer.chip}`}>
                        <Icon size={16} />
                      </span>
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">{layer.label}</span>
                    </div>
                    <p className="mt-2 text-sm font-medium text-slate-100">{PARTS[key].plain}</p>
                    <p className="mt-0.5 text-xs leading-snug text-slate-400">{PARTS[key].example}</p>
                    <span className="mt-2 flex items-center gap-1 text-[11px] text-sky-400 group-hover:text-sky-300">
                      Explore
                      <ArrowRight size={11} />
                    </span>
                  </a>
                </li>
              );
            })}
          </ul>
        </section>

        {/* Starter path */}
        <section id="start-here" className="scroll-mt-4">
          <h3 className="text-lg font-semibold text-slate-100">Start here</h3>
          <p className="mt-1 text-sm text-slate-400">
            Four systems you already use, in order. Each opens in Learn mode, or press{' '}
            <span className="text-amber-300">Build it up</span> to watch it grow from one server to the real design. They begin the{' '}
            <a href="#/path" className="text-sky-400 hover:text-sky-300">
              {PATH_SYSTEMS.length}-system learning path
            </a>
            .
          </p>
          <ol className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {starters.map((s, i) => {
              const size = sizes.get(s.id);
              return (
                <li key={s.id} className="flex flex-col gap-1.5">
                  <button
                    type="button"
                    onClick={() => onLearn(s.id)}
                    className={`group flex w-full flex-1 flex-col rounded-xl border bg-slate-900 p-4 text-left hover:border-emerald-500/60 ${
                      s.id === next?.id ? 'border-emerald-500/40' : 'border-slate-800'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-800 text-xs font-semibold text-slate-300">{i + 1}</span>
                      <Progress learned={learnedIn(s.id)} total={size?.parts} />
                    </div>
                    <span className="mt-3 font-semibold text-slate-100">{byId.get(s.id).title}</span>
                    <span className="mt-1 flex-1 text-sm leading-snug text-slate-400">{s.hook}</span>
                    <span className="mt-3 flex items-center justify-between text-xs text-slate-500">
                      {size ? `${size.parts} parts · ${size.steps} steps` : ' '}
                      <ArrowRight size={14} className="text-emerald-400 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </button>
                  {BUILDUPS[s.id] && (
                    <button type="button" onClick={() => onBuild(s.id)} className="flex items-center gap-1 self-start px-1 text-xs text-amber-300 hover:text-amber-200">
                      <Hammer size={12} />
                      Build it up in {BUILDUPS[s.id].length} stages
                    </button>
                  )}
                </li>
              );
            })}
          </ol>
        </section>

        {/* Ways to explore */}
        <section id="ways" className="scroll-mt-4">
          <h3 className="text-lg font-semibold text-slate-100">Three ways to explore a system</h3>
          <ul className="mt-4 grid gap-3 sm:grid-cols-3">
            {WAYS.map((w) => {
              const Icon = w.icon;
              return (
                <li key={w.title} className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-2 font-semibold text-slate-100">
                      <Icon size={16} className="text-slate-400" />
                      {w.title}
                    </span>
                    <span className="text-[11px] text-slate-500">{w.when}</span>
                  </div>
                  <p className="mt-2 text-sm leading-snug text-slate-400">{w.text}</p>
                </li>
              );
            })}
          </ul>
          <p className="mt-3 text-xs text-slate-500">
            The buttons are at the top of every system. Press <kbd className="rounded border border-slate-700 px-1 font-mono">?</kbd> for keyboard shortcuts.
          </p>
        </section>

        {/* Patterns */}
        <section id="patterns" className="scroll-mt-4">
          <h3 className="text-lg font-semibold text-slate-100">Ideas that repeat</h3>
          <p className="mt-1 text-sm text-slate-400">
            The same few designs show up again and again. Learn one and you'll start to spot it in every system.
          </p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {PATTERNS.map((p) => (
              <li key={p.id}>
                <a href={`#/pattern/${p.id}`} className="flex items-center gap-1.5 rounded-full bg-slate-900 px-3 py-1.5 text-sm text-slate-200 ring-1 ring-slate-700 hover:ring-violet-500/60">
                  <Repeat size={12} className="text-violet-300" />
                  {p.name}
                </a>
              </li>
            ))}
          </ul>
        </section>

        {/* Technologies */}
        <section>
          <h3 className="text-lg font-semibold text-slate-100">Heard of Kafka or Redis?</h3>
          <p className="mt-1 text-sm text-slate-400">
            See what a technology is for, how it works inside, where it's used here, and what you could pick instead.
          </p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {TECH.map((t) => (
              <li key={t.id}>
                <a href={`#/tech/${t.id}`} className="block rounded-full bg-slate-900 px-3 py-1.5 text-sm text-slate-200 ring-1 ring-slate-700 hover:ring-sky-500/60">
                  {t.name}
                </a>
              </li>
            ))}
          </ul>
        </section>

        {/* Everything */}
        <section id="all-systems" className="scroll-mt-4">
          <h3 className="text-lg font-semibold text-slate-100">All systems</h3>
          <div className="mt-4 grid gap-x-8 gap-y-6 sm:grid-cols-2">
            {categories.map(([category, items]) => (
              <div key={category}>
                <h4 className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">{category}</h4>
                <ul className="space-y-0.5">
                  {items.map((s) => (
                    <li key={s.id}>
                      <button type="button" onClick={() => onOpen(s.id)} className="w-full rounded-lg px-2 py-1.5 text-left hover:bg-slate-900">
                        <span className="flex items-center justify-between gap-2">
                          <span className="text-sm font-medium text-slate-200">{s.title}</span>
                          <Progress learned={learnedIn(s.id)} total={sizes.get(s.id)?.parts} />
                        </span>
                        <span className="block text-xs leading-snug text-slate-500">{s.description}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
