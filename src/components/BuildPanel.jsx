import { ArrowLeft, ArrowRight, GraduationCap, Hammer, PlayCircle } from 'lucide-react';
import { LAYERS } from '../lib/layers';
import Glossed from './Glossed';

const sectionTitle = 'mb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-500';

// "Build it up": one stage of the story at a time, with the problem that forced the change.
export default function BuildPanel({ system, build, compact = false }) {
  const { stage } = build;
  const last = stage.index === stage.count - 1;
  const added = stage.add.map((id) => system.nodes.find((n) => n.id === id)).filter(Boolean);

  return (
    <section className={compact ? '' : 'rounded-xl border border-amber-500/30 bg-amber-500/5 p-3'}>
      <div className="mb-2 flex items-center justify-between gap-2">
        <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-amber-300">
          <Hammer size={14} />
          Build it up
        </h3>
        <div className="flex items-center gap-2 text-[11px] text-slate-400">
          <span>
            Stage {stage.index + 1} of {stage.count}
          </span>
          <button type="button" onClick={build.stop} className="text-sky-400 hover:text-sky-300">
            End
          </button>
        </div>
      </div>
      <div className="mb-3 flex gap-1" aria-hidden="true">
        {Array.from({ length: stage.count }, (_, i) => (
          <button
            key={i}
            type="button"
            tabIndex={-1}
            onClick={() => build.go(i)}
            className={`h-1 flex-1 rounded-full ${i <= stage.index ? 'bg-amber-400' : 'bg-slate-800 hover:bg-slate-700'}`}
          />
        ))}
      </div>

      <p className="text-sm font-semibold text-slate-100">{stage.title}</p>
      <div className="mt-2 space-y-2.5 text-xs leading-snug">
        {stage.index > 0 && (
          <div>
            <div className={sectionTitle}>The problem</div>
            <p className="text-slate-300">
              <Glossed text={stage.problem} />
            </p>
          </div>
        )}
        <div>
          <div className={sectionTitle}>{stage.index === 0 ? 'Start simple' : 'So we add'}</div>
          <ul className="mb-1.5 flex flex-wrap gap-1">
            {added.map((n) => (
              <li key={n.id} className={`rounded px-1.5 py-0.5 text-[11px] font-medium ${LAYERS[n.data.layer].chip}`}>
                {n.data.label}
              </li>
            ))}
          </ul>
          <p className="text-slate-300">
            <Glossed text={stage.change} />
          </p>
        </div>
        {stage.shortcuts.length > 0 && <p className="text-[11px] text-slate-500">Dashed lines are a shortcut for now. Later stages put real parts in between.</p>}
      </div>

      <div className="mt-3 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => build.go(stage.index - 1)}
          disabled={stage.index === 0}
          className="flex items-center gap-1 rounded-md px-2 py-1 text-xs text-slate-300 ring-1 ring-slate-700 hover:text-slate-100 disabled:opacity-40"
        >
          <ArrowLeft size={12} />
          Back
        </button>
        {!last && (
          <button
            type="button"
            onClick={() => build.go(stage.index + 1)}
            className="flex items-center gap-1 rounded-md bg-amber-400 px-3 py-1 text-xs font-semibold text-slate-950 hover:bg-amber-300"
          >
            Next problem
            <ArrowRight size={12} />
          </button>
        )}
      </div>

      {last && (
        <div className="mt-3 space-y-2 rounded-lg bg-amber-500/10 p-2.5 text-xs ring-1 ring-amber-500/30">
          <p className="font-medium text-amber-100">That's the full design: every part is there because of a problem you just saw.</p>
          <div className="flex flex-wrap items-center gap-3">
            <button type="button" onClick={build.learn} className="flex items-center gap-1 rounded-full bg-emerald-500 px-3 py-1 font-semibold text-slate-950">
              <GraduationCap size={12} />
              Learn it part by part
            </button>
            <button type="button" onClick={build.stop} className="flex items-center gap-1 text-sky-400 hover:text-sky-300">
              <PlayCircle size={12} />
              Watch the walkthrough
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
