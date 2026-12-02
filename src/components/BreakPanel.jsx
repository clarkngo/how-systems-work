import { PowerOff, RotateCcw, Unplug } from 'lucide-react';
import { CRITICALITY } from '../lib/layers';
import { EFFECT, EFFECT_TEXT, STATUS } from '../lib/breakage';
import { FailureModes } from './NodeDetails';

export function StatusBadge({ status }) {
  if (!status) return null;
  return (
    <span className={`shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-medium ring-1 ${STATUS[status].badge}`}>
      {STATUS[status].label}
    </span>
  );
}

// "Break it" summary: what's down, what that does, and how each failure is handled.
export default function BreakPanel({ system, down, stepStatus, onToggleDown, onRestore }) {
  const downNodes = system.nodes.filter((n) => down.has(n.id));
  const counts = Object.keys(STATUS)
    .map((s) => [s, [...stepStatus.values()].filter((v) => v === s).length])
    .filter(([, n]) => n > 0);

  return (
    <section className="rounded-xl border border-red-500/30 bg-red-500/5 p-3">
      <div className="mb-2 flex items-center justify-between gap-2">
        <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-red-300">
          <Unplug size={13} />
          Break it
        </h3>
        {downNodes.length > 0 && (
          <button type="button" onClick={onRestore} className="flex items-center gap-1 text-xs text-sky-400 hover:text-sky-300">
            <RotateCcw size={12} />
            Restore all
          </button>
        )}
      </div>

      {downNodes.length === 0 ? (
        <p className="text-xs leading-relaxed text-slate-400">
          Click a component to take it down and see which steps fail, degrade, or fall behind.
        </p>
      ) : (
        <div className="space-y-3">
          <p className="text-xs text-slate-300">
            {counts.length === 0
              ? 'No walkthrough step goes through what is down.'
              : counts.map(([s, n]) => `${n} step${n > 1 ? 's' : ''} ${STATUS[s].verb[n > 1 ? 1 : 0]}`).join(' · ')}
          </p>
          {downNodes.map((n) => (
            <div key={n.id} className="space-y-2 rounded-lg bg-slate-950/60 p-2">
              <div className="flex items-start gap-2">
                <PowerOff size={14} className="mt-0.5 shrink-0 text-red-400" />
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-semibold text-slate-100">{n.data.label}</div>
                  <div className="mt-0.5 flex flex-wrap items-center gap-1">
                    <span className={`rounded-full px-1.5 py-0.5 text-[10px] font-medium ring-1 ${CRITICALITY[n.data.criticality].className}`}>
                      {CRITICALITY[n.data.criticality].label}
                    </span>
                    <StatusBadge status={EFFECT[n.data.criticality]} />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onToggleDown(n.id)}
                  className="shrink-0 rounded px-1.5 py-0.5 text-[11px] text-slate-400 ring-1 ring-slate-700 hover:text-slate-200"
                >
                  Bring back
                </button>
              </div>
              <p className="text-xs leading-relaxed text-slate-400">{EFFECT_TEXT[n.data.criticality]}</p>
              <FailureModes items={n.data.failureModes} />
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
