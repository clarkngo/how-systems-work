import { useMemo, useState } from 'react';
import { ArrowLeft, BarChart3, CheckCircle2, GraduationCap, RotateCcw } from 'lucide-react';
import { loadProgress } from '../lib/learn';
import { loadStats, masteredCount } from '../lib/drills';
import { PATH, nextOnPath } from '../lib/path';
import { TRACKS, trackSystems } from '../lib/tracks';
import { PATTERNS } from '../lib/patterns';
import { GLOSSARY, glossaryById } from '../lib/glossary';
import { BUILDUPS } from '../lib/buildup';
import { GLOSSARY_SEEN, PATTERNS_SEEN, loadBuildProgress, loadSeen, resetAllProgress } from '../lib/progress';

const card = 'rounded-xl border border-slate-800 bg-slate-900/60 p-4';

function Tile({ value, of, label }) {
  return (
    <div className={card}>
      <p className="text-2xl font-semibold text-slate-50">
        {value}
        {of != null && <span className="text-base font-normal text-slate-500">/{of}</span>}
      </p>
      <p className="mt-0.5 text-xs text-slate-400">{label}</p>
    </div>
  );
}

function Bar({ value, total }) {
  const pct = total ? Math.round((value / total) * 100) : 0;
  return (
    <div className="h-1.5 overflow-hidden rounded-full bg-slate-800" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
      <div className="h-full rounded-full bg-emerald-400" style={{ width: `${pct}%` }} />
    </div>
  );
}

// Everything this browser remembers: Learn progress, drills, the path, build-ups, words and patterns.
export default function ProgressPage({ systems, index, onLearn }) {
  const [version, setVersion] = useState(0);
  // Re-read after a reset.
  const data = useMemo(
    () => ({
      learn: loadProgress(),
      drills: loadStats(),
      words: loadSeen(GLOSSARY_SEEN),
      patterns: loadSeen(PATTERNS_SEEN),
      built: loadBuildProgress(),
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- version forces a fresh read
    [version],
  );
  const sizes = useMemo(() => new Map((index ?? []).map((s) => [s.id, s.nodes.length])), [index]);
  const byId = new Map(systems.map((s) => [s.id, s]));
  const learnedIn = (id) => (data.learn[id] ?? []).length;

  const started = Object.keys(data.learn)
    .filter((id) => byId.get(id)?.file && learnedIn(id) > 0)
    .map((id) => ({ id, title: byId.get(id).title, learned: learnedIn(id), total: sizes.get(id) }))
    .sort((a, b) => b.learned / (b.total ?? 1) - a.learned / (a.total ?? 1));
  const complete = started.filter((s) => s.total && s.learned >= s.total).length;
  const parts = started.reduce((n, s) => n + s.learned, 0);
  const drillsSolved = Object.values(data.drills.systems).reduce((n, s) => n + s.solved, 0);
  const buildsDone = Object.entries(data.built).filter(([id, n]) => BUILDUPS[id] && n >= BUILDUPS[id].length).length;
  const next = index ? nextOnPath(data.learn, (id) => sizes.get(id)) : null;
  const words = [...data.words].filter((id) => glossaryById[id]);
  const nothingYet = !started.length && !drillsSolved && !words.length && !data.patterns.size && !Object.keys(data.built).length;

  const reset = () => {
    if (!window.confirm('Forget all your progress on this site? This cannot be undone.')) return;
    resetAllProgress();
    setVersion((v) => v + 1);
  };

  return (
    <main className="min-h-0 flex-1 overflow-y-auto">
      <div className="mx-auto max-w-4xl space-y-8 px-4 py-8 sm:px-6 sm:py-10">
        <a href="#/" className="inline-flex items-center gap-1 text-sm text-sky-400 hover:text-sky-300">
          <ArrowLeft size={14} />
          Home
        </a>
        <header className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 text-3xl font-semibold tracking-tight text-slate-50">
              <BarChart3 size={26} className="text-emerald-300" />
              My progress
            </h2>
            <p className="mt-2 text-sm text-slate-400">Kept in this browser only. Nothing is sent anywhere.</p>
          </div>
          {next && byId.get(next.id) && (
            <button
              type="button"
              onClick={() => onLearn(next.id)}
              className="flex items-center gap-2 rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-emerald-400"
            >
              <GraduationCap size={16} />
              Next: {byId.get(next.id).title}
            </button>
          )}
        </header>

        {nothingYet && (
          <p className={`${card} text-sm text-slate-400`}>
            Nothing here yet. Start the{' '}
            <a href="#/path" className="text-sky-400 hover:text-sky-300">
              learning path
            </a>{' '}
            and your progress will show up here.
          </p>
        )}

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <Tile value={complete} of={systems.filter((s) => s.file).length} label="systems fully learned" />
          <Tile value={parts} label={`parts learned, across ${started.length} system${started.length === 1 ? '' : 's'}`} />
          <Tile value={drillsSolved} label={`drills solved · best streak ${data.drills.best} · ${masteredCount(data.drills)} mastered`} />
          <Tile value={buildsDone} of={Object.keys(BUILDUPS).length} label="systems built up" />
          <Tile value={data.patterns.size} of={PATTERNS.length} label="patterns read" />
          <Tile value={words.length} of={GLOSSARY.length} label="words looked up" />
        </div>

        <section>
          <h3 className="text-lg font-semibold text-slate-100">The learning path</h3>
          <ol className="mt-3 space-y-3">
            {PATH.map((chapter, c) => {
              const inChapter = chapter.systems.filter((s) => byId.get(s.id)?.file);
              const learned = inChapter.reduce((n, s) => n + Math.min(learnedIn(s.id), sizes.get(s.id) ?? 0), 0);
              const total = inChapter.reduce((n, s) => n + (sizes.get(s.id) ?? 0), 0);
              return (
                <li key={chapter.id} className={card}>
                  <div className="mb-2 flex items-center justify-between gap-2 text-sm">
                    <span className="font-medium text-slate-100">
                      {c + 1}. {chapter.title}
                    </span>
                    <a href="#/path" className="text-xs text-sky-400 hover:text-sky-300">
                      Open
                    </a>
                  </div>
                  <Bar value={learned} total={total} />
                  <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs">
                    {inChapter.map((s) => {
                      const done = sizes.has(s.id) && learnedIn(s.id) >= sizes.get(s.id);
                      return (
                        <li key={s.id} className={`flex items-center gap-1 ${done ? 'text-emerald-300' : learnedIn(s.id) ? 'text-slate-200' : 'text-slate-500'}`}>
                          {done ? <CheckCircle2 size={12} /> : <span className="h-1.5 w-1.5 rounded-full bg-current" />}
                          {byId.get(s.id).title}
                        </li>
                      );
                    })}
                  </ul>
                </li>
              );
            })}
          </ol>
        </section>

        <section>
          <h3 className="text-lg font-semibold text-slate-100">Study tracks</h3>
          <ul className="mt-3 space-y-3">
            {TRACKS.map((t) => {
              const inTrack = trackSystems(t).filter((s) => byId.get(s.id)?.file);
              const learned = inTrack.reduce((n, s) => n + Math.min(learnedIn(s.id), sizes.get(s.id) ?? 0), 0);
              const total = inTrack.reduce((n, s) => n + (sizes.get(s.id) ?? 0), 0);
              const doneCount = inTrack.filter((s) => sizes.has(s.id) && learnedIn(s.id) >= sizes.get(s.id)).length;
              return (
                <li key={t.id} className={card}>
                  <div className="mb-2 flex items-center justify-between gap-2 text-sm">
                    <span className="font-medium text-slate-100">{t.title}</span>
                    <span className="flex items-center gap-3 text-xs">
                      <span className="text-slate-400">
                        {doneCount}/{inTrack.length} learned
                      </span>
                      <a href={`#/track/${t.id}`} className="text-sky-400 hover:text-sky-300">
                        Open
                      </a>
                    </span>
                  </div>
                  <Bar value={learned} total={total} />
                </li>
              );
            })}
          </ul>
        </section>

        {started.length > 0 && (
          <section>
            <h3 className="text-lg font-semibold text-slate-100">Systems you've started</h3>
            <ul className="mt-3 grid gap-2 sm:grid-cols-2">
              {started.map((s) => (
                <li key={s.id}>
                  <button type="button" onClick={() => onLearn(s.id)} className={`${card} block w-full p-3 text-left hover:border-emerald-500/50`}>
                    <span className="mb-1.5 flex items-center justify-between gap-2 text-sm">
                      <span className="font-medium text-slate-100">{s.title}</span>
                      <span className="text-xs text-slate-400">
                        {s.learned}/{s.total ?? '?'}
                      </span>
                    </span>
                    <Bar value={s.learned} total={s.total} />
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section className="grid gap-6 md:grid-cols-2">
          <div>
            <h3 className="text-lg font-semibold text-slate-100">Patterns</h3>
            <ul className="mt-2 space-y-1 text-sm">
              {PATTERNS.map((p) => (
                <li key={p.id} className="flex items-center gap-2">
                  {data.patterns.has(p.id) ? <CheckCircle2 size={13} className="text-emerald-400" /> : <span className="ml-1 h-1.5 w-1.5 rounded-full bg-slate-600" />}
                  <a href={`#/pattern/${p.id}`} className={data.patterns.has(p.id) ? 'text-slate-200 hover:text-sky-200' : 'text-sky-400 hover:text-sky-300'}>
                    {p.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="text-lg font-semibold text-slate-100">Words you've looked up</h3>
            {words.length ? (
              <ul className="mt-2 flex flex-wrap gap-1.5">
                {words.map((id) => (
                  <li key={id}>
                    <a href={`#/glossary/${id}`} className="block rounded bg-slate-800 px-1.5 py-0.5 text-xs text-slate-300 hover:text-sky-200">
                      {glossaryById[id].term}
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-sm text-slate-500">Tap any word with a dotted underline to see what it means.</p>
            )}
          </div>
        </section>

        {!nothingYet && (
          <button type="button" onClick={reset} className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-red-300">
            <RotateCcw size={14} />
            Reset all progress
          </button>
        )}
      </div>
    </main>
  );
}
