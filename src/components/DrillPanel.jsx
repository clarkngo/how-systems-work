import { useEffect, useState } from 'react';
import { Check, Copy, Flame, Siren, Trophy, X } from 'lucide-react';
import { CRITICALITY } from '../lib/layers';
import { EFFECT_TEXT } from '../lib/breakage';
import { MAX_GUESSES, elapsedSeconds, masteredCount, shareText } from '../lib/drills';
import { FailureModes } from './NodeDetails';
import { StatusBadge } from './BreakPanel';

const label = (system, id) => system.nodes.find((n) => n.id === id).data.label;

// Re-render every second while the clock runs.
function useTicker(running) {
  const [, setTick] = useState(0);
  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setTick((n) => n + 1), 1000);
    return () => clearInterval(t);
  }, [running]);
}

function Header({ stats, totalSystems, onStop }) {
  return (
    <div className="mb-2 flex items-center justify-between gap-2">
      <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-orange-300">
        <Siren size={13} />
        Incident drill
      </h3>
      <div className="flex items-center gap-2 text-[11px] text-slate-400">
        <span className="flex items-center gap-0.5" title={`Streak (best ${stats.best})`}>
          <Flame size={12} className={stats.streak ? 'text-orange-400' : ''} />
          {stats.streak}
        </span>
        <span className="flex items-center gap-0.5" title="Systems mastered (3 first-try solves each)">
          <Trophy size={12} className="text-amber-300" />
          {masteredCount(stats)}/{totalSystems}
        </span>
        <button type="button" onClick={onStop} className="text-sky-400 hover:text-sky-300">
          End
        </button>
      </div>
    </div>
  );
}

function Symptoms({ system, drill }) {
  const steps = system.walkthrough.filter((w) => drill.symptoms.has(w.step));
  return (
    <div className="rounded-lg bg-slate-950/70 p-2.5 ring-1 ring-orange-500/30">
      <div className="mb-1.5 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-orange-300">
        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-orange-400" />
        Pager · {system.title}
      </div>
      <ul className="space-y-1">
        {steps.map((w) => (
          <li key={w.step} className="flex items-center gap-2 text-xs text-slate-200">
            <span className="text-slate-500">{w.step}.</span>
            <span className="min-w-0 flex-1">{w.title}</span>
            <StatusBadge status={drill.symptoms.get(w.step)} />
          </li>
        ))}
      </ul>
      {drill.report && <p className="mt-2 border-t border-slate-800 pt-2 text-xs italic text-slate-400">Users report: “{drill.report}”</p>}
    </div>
  );
}

function Guesses({ system, drill }) {
  if (!drill.guesses.some((g) => !g.correct)) return null;
  return (
    <ul className="space-y-1.5">
      {drill.guesses
        .filter((g) => !g.correct)
        .map((g) => (
          <li key={g.id} className="flex gap-1.5 text-xs leading-snug text-slate-300">
            <X size={13} className="mt-0.5 shrink-0 text-red-400" />
            <span>{g.feedback ?? `Not ${label(system, g.id)}.`}</span>
          </li>
        ))}
    </ul>
  );
}

function Result({ system, drill, onNext }) {
  const [copied, setCopied] = useState(false);
  const culprit = system.nodes.find((n) => n.id === drill.culprit);
  const solved = drill.outcome === 'solved';
  const lookalikes = drill.equivalents.map((id) => label(system, id));
  const copy = async () => {
    await navigator.clipboard?.writeText(shareText(system, drill));
    setCopied(true);
  };

  return (
    <div className="space-y-3">
      <div className={`rounded-lg p-2.5 ring-1 ${solved ? 'bg-emerald-500/10 ring-emerald-500/40' : 'bg-red-500/10 ring-red-500/40'}`}>
        <div className={`text-sm font-semibold ${solved ? 'text-emerald-300' : 'text-red-300'}`}>
          {solved
            ? `Found it in ${drill.guesses.length} ${drill.guesses.length === 1 ? 'guess' : 'guesses'} · ${elapsedSeconds(drill)}s`
            : 'Out of guesses'}
        </div>
        <div className="mt-1 text-lg leading-none">{drill.guesses.map((g) => (g.correct ? '🟩' : '🟥')).join('')}</div>
      </div>

      <Guesses system={system} drill={drill} />

      <div className="space-y-2">
        <div className="text-xs text-slate-400">
          It was <span className="font-semibold text-slate-100">{culprit.data.label}</span>{' '}
          <span className={`ml-1 rounded-full px-1.5 py-0.5 text-[10px] font-medium ring-1 ${CRITICALITY[culprit.data.criticality].className}`}>
            {CRITICALITY[culprit.data.criticality].label}
          </span>
        </div>
        <p className="text-xs leading-relaxed text-slate-400">{EFFECT_TEXT[culprit.data.criticality]}</p>
        {lookalikes.length > 0 && (
          <p className="text-xs leading-relaxed text-slate-500">
            {lookalikes.join(' or ')} would have caused exactly the same symptoms, so {lookalikes.length > 1 ? 'those also count' : 'that also counts'}.
          </p>
        )}
        <FailureModes items={culprit.data.failureModes} />
      </div>

      <div className="flex gap-2">
        <button
          type="button"
          onClick={onNext}
          className="flex-1 rounded-lg bg-orange-500 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-orange-400"
        >
          Next drill <span className="opacity-60">(N)</span>
        </button>
        <button
          type="button"
          onClick={copy}
          className="flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs text-slate-300 ring-1 ring-slate-700 hover:text-slate-100"
        >
          {copied ? <Check size={12} /> : <Copy size={12} />}
          {copied ? 'Copied' : 'Share'}
        </button>
      </div>
    </div>
  );
}

export default function DrillPanel({ system, drill, stats, totalSystems, onNext, onStop }) {
  useTicker(!drill.outcome);
  const left = MAX_GUESSES - drill.guesses.length;

  return (
    <section className="rounded-xl border border-orange-500/30 bg-orange-500/5 p-3">
      <Header stats={stats} totalSystems={totalSystems} onStop={onStop} />
      {drill.outcome ? (
        <Result system={system} drill={drill} onNext={onNext} />
      ) : (
        <div className="space-y-3">
          <Symptoms system={system} drill={drill} />
          <div className="flex items-center justify-between text-xs text-slate-300">
            <span>Click the component you think is down.</span>
            <span className="flex shrink-0 items-center gap-2 font-mono text-[11px] text-slate-500">
              {elapsedSeconds(drill)}s
              <span className="flex gap-0.5" aria-label={`${left} guesses left`}>
                {Array.from({ length: MAX_GUESSES }, (_, i) => (
                  <span key={i} className={`h-2 w-2 rounded-full ${i < left ? 'bg-orange-400' : 'bg-slate-700'}`} />
                ))}
              </span>
            </span>
          </div>
          <Guesses system={system} drill={drill} />
          <p className="text-[11px] leading-relaxed text-slate-500">
            Tip: click a step below to see which components it passes through.
          </p>
        </div>
      )}
    </section>
  );
}
