import { memo, useState } from 'react';
import { Handle, Position } from '@xyflow/react';
import { Check, ChevronDown, Minimize2, PowerOff } from 'lucide-react';
import { LAYERS, CRITICALITY } from '../lib/layers';
import { NodeHeader, TechChips, IoList, Responsibilities, FailureModes } from './NodeDetails';

// Every side gets one handle. The canvas runs in ConnectionMode.Loose, so an edge
// can attach to any side and the JSON picks sides via sourceHandle/targetHandle.
const SIDES = [
  { id: 't', position: Position.Top },
  { id: 'r', position: Position.Right },
  { id: 'b', position: Position.Bottom },
  { id: 'l', position: Position.Left },
];

const Handles = () =>
  SIDES.map((side) => (
    <Handle key={side.id} id={side.id} type="source" position={side.position} className="!h-2 !w-2 !border-0 !bg-slate-500" />
  ));

// Border and hint for Break it mode; falls back to the layer colour otherwise.
function breakStyle(data, accent) {
  if (data.learnState === 'frontier') return { border: 'border-dashed border-slate-500 opacity-60 hover:opacity-100', title: 'Not met yet. Click to learn it next' };
  if (data.learnState === 'current') return { border: `${accent} ring-2 ring-emerald-400/70`, title: 'Learning this one' };
  if (data.learnState === 'learned') return { border: accent, title: 'Learned. Click to review' };
  if (data.buildState === 'new') return { border: `${accent} ring-2 ring-amber-400/70`, title: 'Just added. Click for details' };
  if (data.down) return { border: 'border-dashed border-red-500 bg-red-950/60', title: 'Down. Click to bring it back' };
  if (data.eliminated) return { border: 'border-slate-700 grayscale brightness-50 line-through', title: 'Ruled out' };
  if (data.breakMode) return { border: `${accent} cursor-crosshair`, title: data.pickTitle ?? 'Click to take it down' };
  return { border: accent, title: 'Click for details' };
}

const DownBadge = () => (
  <span className="flex shrink-0 items-center gap-1 rounded-full bg-red-500/20 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-red-300 ring-1 ring-red-500/40">
    <PowerOff size={10} />
    Down
  </span>
);

// Title and status only. Click expands it (desktop) or opens the bottom sheet (mobile).
function CompactNode({ data, selected }) {
  const layer = LAYERS[data.layer];
  const Icon = layer.icon;
  const look = breakStyle(data, layer.accent);

  return (
    <div
      title={look.title}
      className={`flex w-[150px] cursor-pointer items-center gap-1.5 rounded-lg border-2 bg-slate-900 p-2 shadow-lg transition-opacity duration-200 ${look.border} ${
        selected ? 'ring-2 ring-white/50' : ''
      } ${data.dimmed ? 'opacity-25' : data.learnState === 'frontier' ? '' : 'opacity-100'}`}
    >
      <Handles />
      <div className={`shrink-0 rounded p-1 ${layer.chip}`}>
        <Icon size={14} />
      </div>
      <div className={`min-w-0 flex-1 text-[11px] leading-tight font-semibold ${data.down ? 'text-red-200' : 'text-slate-100'}`}>
        {data.label}
      </div>
      {data.learnState === 'learned' ? (
        <Check size={12} className="shrink-0 text-emerald-400" aria-label="Learned" />
      ) : data.down ? (
        <PowerOff size={12} className="shrink-0 text-red-400" aria-label="Down" />
      ) : (
        <span
          className={`h-2 w-2 shrink-0 rounded-full ${CRITICALITY[data.criticality].dot}`}
          title={CRITICALITY[data.criticality].label}
        />
      )}
    </div>
  );
}

function FullNode({ data, selected }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div
      title={data.breakMode || data.learnState ? breakStyle(data, '').title : undefined}
      // Opaque and dimmed with brightness (not opacity) so overlapping cards never show through.
      className={`w-[300px] cursor-default rounded-xl border-2 bg-slate-900 text-left shadow-xl transition-[filter] duration-200 ${
        breakStyle(data, LAYERS[data.layer].accent).border
      } ${selected ? 'ring-2 ring-white/40' : ''} ${data.dimmed ? 'brightness-[.35]' : ''}`}
    >
      <Handles />

      <header className="flex items-start gap-1 border-b border-slate-800 p-3">
        <div className="min-w-0 flex-1">
          <NodeHeader data={data} />
        </div>
        {data.down && <DownBadge />}
        {data.onCollapse && (
          <button
            type="button"
            onClick={data.onCollapse}
            aria-label={`Collapse ${data.label}`}
            title="Collapse"
            className="nodrag -mr-1 rounded p-1 text-slate-500 hover:bg-slate-800 hover:text-slate-200"
          >
            <Minimize2 size={14} />
          </button>
        )}
      </header>

      <div className="space-y-2 p-3">
        <TechChips tech={data.tech} />
        <IoList title="In" items={data.io.input} clamp={!expanded} />
        <IoList title="Out" items={data.io.output} clamp={!expanded} />
      </div>

      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        className="nodrag flex w-full items-center justify-between border-t border-slate-800 px-3 py-2 text-xs text-slate-400 hover:bg-slate-800/60 hover:text-slate-200"
        aria-expanded={expanded}
      >
        <span>
          {expanded ? 'Hide' : 'Show'} internals · {data.failureModes.length} failure modes
        </span>
        <ChevronDown size={14} className={`transition-transform ${expanded ? 'rotate-180' : ''}`} />
      </button>

      {/* Drawer: nodrag/nowheel so text can be selected and scrolled without panning the canvas */}
      {expanded && (
        <div className="nodrag nowheel max-h-80 cursor-auto space-y-3 overflow-y-auto border-t border-slate-800 p-3 select-text">
          <Responsibilities items={data.responsibilities} />
          <FailureModes items={data.failureModes} />
        </div>
      )}
    </div>
  );
}

function SystemNode(props) {
  return props.data.compact ? <CompactNode {...props} /> : <FullNode {...props} />;
}

export default memo(SystemNode);
