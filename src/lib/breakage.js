// "Break it" mode: take components down and derive what stops working.
// Everything comes from data the systems already have (criticality + edge steps).

// What happens to traffic through a component when it's down, by its criticality.
export const EFFECT = {
  critical: 'failed',
  degradable: 'degraded',
  async: 'delayed',
};

// Ordered best → worst so several outages combine to the worst one.
const RANK = { ok: 0, delayed: 1, degraded: 2, failed: 3 };

// Class strings are written out in full so Tailwind can find them at build time.
export const STATUS = {
  failed: {
    label: 'Fails',
    verb: ['fails', 'fail'], // singular, plural: "1 step fails", "2 steps fail"
    color: '#f87171',
    badge: 'bg-red-500/15 text-red-300 ring-red-500/40',
    chip: 'bg-red-500/80 text-slate-950',
  },
  degraded: {
    label: 'Degraded',
    verb: ['is degraded', 'are degraded'],
    color: '#fbbf24',
    badge: 'bg-amber-500/15 text-amber-300 ring-amber-500/40',
    chip: 'bg-amber-400/80 text-slate-950',
  },
  delayed: {
    label: 'Delayed',
    verb: ['is delayed', 'are delayed'],
    color: '#94a3b8',
    badge: 'bg-slate-500/20 text-slate-300 ring-slate-500/40',
    chip: 'bg-slate-500/80 text-slate-950',
  },
};

export const EFFECT_TEXT = {
  critical: 'On the critical path: every step that goes through it fails until it recovers.',
  degradable: 'Degradable: the system keeps answering, but with a fallback or lower quality.',
  async: 'Async: its work queues up and catches up after recovery, so results arrive late or stale.',
};

const worse = (a, b) => (RANK[b] > RANK[a ?? 'ok'] ? b : a);

// down: Set of node ids. Returns per-edge and per-step status (absent = fine).
export function computeImpact(system, down) {
  const edgeStatus = new Map();
  const stepStatus = new Map();
  if (!down?.size) return { edgeStatus, stepStatus };

  const criticality = new Map(system.nodes.map((n) => [n.id, n.data.criticality]));

  for (const e of system.edges) {
    let status;
    for (const id of [e.source, e.target]) {
      if (down.has(id)) status = worse(status, EFFECT[criticality.get(id)]);
    }
    if (!status) continue;
    edgeStatus.set(e.id, status);
    for (const step of e.data.steps ?? []) stepStatus.set(step, worse(stepStatus.get(step), status));
  }
  return { edgeStatus, stepStatus };
}
