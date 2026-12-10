import { useMemo } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, GraduationCap, Hammer, Route, ShieldCheck } from 'lucide-react';
import { PATH } from '../lib/path';
import { TRACKS } from '../lib/tracks';
import { loadProgress } from '../lib/learn';
import { loadBuildProgress } from '../lib/progress';
import { BUILDUPS } from '../lib/buildup';
import { glossaryById } from '../lib/glossary';

// The learning path (#/path), or a study track (#/track/<id>): systems in chapters, each
// with its progress, the words it introduces or the skills it covers, opening in Learn mode.
export default function PathPage({ systems, index, onLearn, onBuild, track = null }) {
  const chapters = track ? track.chapters : PATH;
  const progress = useMemo(loadProgress, []);
  const built = useMemo(loadBuildProgress, []);
  const sizes = useMemo(() => new Map((index ?? []).map((s) => [s.id, s.nodes.length])), [index]);
  const byId = new Map(systems.map((s) => [s.id, s]));
  const learnedIn = (id) => (progress[id] ?? []).length;
  const done = (id) => sizes.has(id) && learnedIn(id) >= sizes.get(id);
  const all = chapters.flatMap((c) => c.systems).filter((s) => byId.get(s.id)?.file);
  const next = index ? all.find((s) => learnedIn(s.id) < (sizes.get(s.id) ?? Infinity)) ?? null : null;
  const finished = all.filter((s) => done(s.id)).length;

  return (
    <main className="min-h-0 flex-1 overflow-y-auto">
      <div className="mx-auto max-w-3xl space-y-8 px-4 py-8 sm:px-6 sm:py-10">
        <a href="#/" className="inline-flex items-center gap-1 text-sm text-sky-400 hover:text-sky-300">
          <ArrowLeft size={14} />
          Home
        </a>
        <header>
          <h2 className="flex items-center gap-2 text-3xl font-semibold tracking-tight text-slate-50">
            {track ? <ShieldCheck size={26} className="text-emerald-300" /> : <Route size={26} className="text-emerald-300" />}
            {track ? track.title : 'The learning path'}
          </h2>
          <p className="mt-2 text-base leading-relaxed text-slate-400">
            {track
              ? `${track.blurb} ${all.length} systems in order; every one opens in Learn mode.`
              : `${all.length} systems in order. Each one adds only a few new ideas to what you've already seen, so nothing arrives all at once. Every system opens in Learn mode.`}
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-4">
            {next && byId.get(next.id) && (
              <button
                type="button"
                onClick={() => onLearn(next.id)}
                className="flex items-center gap-2 rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-emerald-400"
              >
                <GraduationCap size={16} />
                {learnedIn(next.id) || finished ? 'Continue' : 'Start'} with {byId.get(next.id).title}
              </button>
            )}
            <span className="text-sm text-slate-400">
              {finished}/{all.length} systems learned
            </span>
          </div>
        </header>

        <ol className="space-y-8">
          {chapters.map((chapter, c) => (
            <li key={chapter.id}>
              <h3 className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Chapter {c + 1}</h3>
              <p className="text-lg font-semibold text-slate-100">{chapter.title}</p>
              <p className="text-sm text-slate-400">{chapter.blurb}</p>
              <ol className="mt-3 space-y-2 border-l border-slate-800 pl-4">
                {chapter.systems.map((s) => {
                  const sys = byId.get(s.id);
                  if (!sys?.file) return null;
                  const learned = learnedIn(s.id);
                  const size = sizes.get(s.id);
                  const isNext = next?.id === s.id;
                  const stages = BUILDUPS[s.id]?.length;
                  return (
                    <li
                      key={s.id}
                      className={`relative rounded-xl border p-4 ${isNext ? 'border-emerald-500/50 bg-emerald-500/5' : 'border-slate-800 bg-slate-900/60'}`}
                    >
                      <span
                        className={`absolute top-5 -left-[21.5px] h-2.5 w-2.5 rounded-full ring-4 ring-slate-950 ${
                          done(s.id) ? 'bg-emerald-400' : isNext ? 'bg-emerald-400/60' : 'bg-slate-700'
                        }`}
                      />
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <p className="font-semibold text-slate-100">{sys.title}</p>
                          <p className="mt-0.5 text-sm leading-snug text-slate-400">{s.why}</p>
                        </div>
                        {done(s.id) ? (
                          <span className="flex items-center gap-1 text-xs text-emerald-300">
                            <CheckCircle2 size={13} />
                            Learned
                          </span>
                        ) : learned && size ? (
                          <span className="text-xs text-emerald-300">
                            {learned}/{size} learned
                          </span>
                        ) : null}
                      </div>
                      <div className="mt-2 flex flex-wrap items-center gap-1.5 text-xs">
                        <span className="text-slate-500">{s.ideas ? 'New here:' : 'Covers:'}</span>
                        {s.ideas
                          ? s.ideas.map((g) => (
                              <a key={g} href={`#/glossary/${g}`} className="rounded bg-slate-800 px-1.5 py-0.5 text-slate-300 hover:text-sky-200">
                                {glossaryById[g].term}
                              </a>
                            ))
                          : s.skills.map((k) => (
                              <span key={k} className="rounded bg-violet-500/15 px-1.5 py-0.5 text-violet-200">
                                {k}
                              </span>
                            ))}
                      </div>
                      <div className="mt-3 flex flex-wrap items-center gap-3 text-xs">
                        <button
                          type="button"
                          onClick={() => onLearn(s.id)}
                          className={`flex items-center gap-1 rounded-full px-3 py-1 font-semibold ${
                            isNext ? 'bg-emerald-500 text-slate-950 hover:bg-emerald-400' : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                          }`}
                        >
                          <GraduationCap size={12} />
                          {done(s.id) ? 'Review' : learned ? 'Continue' : 'Learn'}
                        </button>
                        {stages && (
                          <button type="button" onClick={() => onBuild(s.id)} className="flex items-center gap-1 text-amber-300 hover:text-amber-200">
                            <Hammer size={12} />
                            Build it up{built[s.id] ? ` (${Math.min(built[s.id], stages)}/${stages})` : ` in ${stages} stages`}
                          </button>
                        )}
                        <a href={`#/${s.id}`} className="flex items-center gap-1 text-sky-400 hover:text-sky-300">
                          Just look
                          <ArrowRight size={11} />
                        </a>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </li>
          ))}
        </ol>
        {!track && TRACKS.length > 0 && (
          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 text-sm">
            <p className="font-semibold text-slate-100">Studying for a role?</p>
            <ul className="mt-1 space-y-1">
              {TRACKS.map((t) => (
                <li key={t.id}>
                  <a href={`#/track/${t.id}`} className="text-sky-400 hover:text-sky-300">
                    {t.title}
                  </a>
                  <span className="text-slate-400"> · {t.chapters.reduce((n, c) => n + c.systems.length, 0)} systems</span>
                </li>
              ))}
            </ul>
          </div>
        )}
        <p className="text-sm text-slate-400">
          Finished the {track ? 'track' : 'path'}? Every other system is on the{' '}
          <a href="#/" className="text-sky-400 hover:text-sky-300">
            home page
          </a>
          , and the{' '}
          <a href="#/pattern" className="text-sky-400 hover:text-sky-300">
            patterns
          </a>{' '}
          show the ideas they share.
        </p>
      </div>
    </main>
  );
}
