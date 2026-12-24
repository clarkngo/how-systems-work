import { useEffect, useMemo, useState } from 'react';
import { X, ArrowRight, ArrowLeft, ChevronDown } from 'lucide-react';
import SystemCanvas from './SystemCanvas';
import { Legend } from './Sidebar';
import { NodeHeader, NodeDetailsFull } from './NodeDetails';
import BreakPanel from './BreakPanel';
import { PlayControls, StepProgress } from './Autoplay';
import DrillPanel from './DrillPanel';
import LearnPanel from './LearnPanel';
import BuildPanel from './BuildPanel';
import { MAX_GUESSES } from '../lib/drills';
import { computeImpact, STATUS } from '../lib/breakage';
import Glossed from './Glossed';
import { ANIMATED } from '../lib/animated';

// Incoming and outgoing edges for one node, with the peer node's label.
function connectionsFor(system, nodeId) {
  const label = (id) => system.nodes.find((n) => n.id === id).data.label;
  const toItem = (e, peer, dir) => ({ id: e.id, dir, peer: label(peer), payload: e.data.payload, color: system.flows[e.data.flow].color });
  return [
    ...system.edges.filter((e) => e.target === nodeId).map((e) => toItem(e, e.source, 'in')),
    ...system.edges.filter((e) => e.source === nodeId).map((e) => toItem(e, e.target, 'out')),
  ];
}

function Connections({ system, nodeId }) {
  return (
    <ul className="space-y-1">
      {connectionsFor(system, nodeId).map((c) => {
        const Arrow = c.dir === 'in' ? ArrowLeft : ArrowRight;
        return (
          <li key={c.id} className="flex items-start gap-1.5 text-xs leading-snug">
            <Arrow size={12} className="mt-0.5 shrink-0" style={{ color: c.color }} />
            <span className="text-slate-300">
              {c.dir === 'in' ? 'from' : 'to'} <span className="font-medium text-slate-100">{c.peer}</span>
              <span className="block font-mono text-[11px] text-slate-500">{c.payload}</span>
            </span>
          </li>
        );
      })}
    </ul>
  );
}

function NodeSheet({ system, nodeId, onClose }) {
  const node = system.nodes.find((n) => n.id === nodeId);

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-end" role="dialog" aria-modal="true" aria-label={node.data.label}>
      <button type="button" aria-label="Close details" className="absolute inset-0 bg-black/60" onClick={onClose} />
      <div className="relative max-h-[80dvh] overflow-y-auto overscroll-contain rounded-t-2xl border-t border-slate-700 bg-slate-900 px-4 pt-2 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-slate-700" />
        <div className="flex items-start gap-2">
          <div className="min-w-0 flex-1">
            <NodeHeader data={node.data} size="lg" />
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="-mr-1 rounded-lg p-1 text-slate-400 hover:bg-slate-800">
            <X size={20} />
          </button>
        </div>
        <div className="mt-3 space-y-3">
          <Connections system={system} nodeId={nodeId} />
          <NodeDetailsFull data={node.data} />
        </div>
      </div>
    </div>
  );
}

// Phone version of the drill status: one line above the step chips, full details under Components.
function DrillLine({ system, drill: { drill, start } }) {
  const last = drill.guesses.at(-1);
  if (drill.outcome) {
    const culprit = system.nodes.find((n) => n.id === drill.culprit).data.label;
    return (
      <div className="flex items-center justify-between gap-2">
        <p className={drill.outcome === 'solved' ? 'text-emerald-300' : 'text-red-300'}>
          {drill.outcome === 'solved' ? `Found it: ${culprit}.` : `It was ${culprit}.`} Details under Components.
        </p>
        <button type="button" onClick={start} className="shrink-0 rounded-full bg-orange-500 px-3 py-1 font-semibold text-slate-950">
          Next
        </button>
      </div>
    );
  }
  return (
    <p className="text-orange-200">
      {last && !last.correct
        ? last.feedback
        : 'Pager: the coloured steps are failing. Tap the component you think is down.'}{' '}
      <span className="text-slate-500">({MAX_GUESSES - drill.guesses.length} left)</span>
    </p>
  );
}

function StepBar({ system, activeStep, onStepChange, breakMode, down, stepStatus, drill, autoplay }) {
  const step = system.walkthrough.find((w) => w.step === activeStep);
  const chip = (active, status) =>
    `shrink-0 rounded-full px-3 py-1.5 text-xs font-medium ${
      active ? 'bg-sky-500 text-slate-950 ring-2 ring-white/60' : status ? STATUS[status].chip : 'bg-slate-800 text-slate-300'
    }`;

  return (
    <div data-tour="steps" className="border-t border-slate-800 bg-slate-950 pb-[env(safe-area-inset-bottom)]">
      <StepProgress autoplay={autoplay} stepKey={activeStep} className="rounded-none" />
      <div className="px-4 pt-3 text-xs leading-relaxed">
        {drill?.drill && !step ? (
          <DrillLine system={system} drill={drill} />
        ) : breakMode && !step ? (
          <p className="text-red-300">
            {down.size === 0
              ? 'Break it: tap a component to take it down.'
              : `${down.size} down. Coloured steps fail, degrade or lag. Details under Components.`}
          </p>
        ) : step ? (
          <>
            <div className="font-semibold text-slate-100">
              {step.step}. {step.title}
              {stepStatus.get(step.step) && (
                <span className="ml-1.5" style={{ color: STATUS[stepStatus.get(step.step)].color }}>
                  ({STATUS[stepStatus.get(step.step)].label})
                </span>
              )}
            </div>
            <p className="mt-0.5 text-slate-400">
              <Glossed text={step.text} />
            </p>
          </>
        ) : (
          <p className="text-slate-500">Tap a step to trace it, or tap a component for details.</p>
        )}
      </div>
      <div className="flex items-center gap-1.5 overflow-x-auto px-4 py-3">
        <PlayControls autoplay={autoplay} compact />
        <button type="button" className={chip(activeStep == null)} onClick={() => onStepChange(null)}>
          All
        </button>
        {system.walkthrough.map((w) => (
          <button
            key={w.step}
            type="button"
            className={chip(activeStep === w.step, stepStatus.get(w.step))}
            onClick={() => onStepChange(activeStep === w.step ? null : w.step)}
            aria-label={`Step ${w.step}: ${w.title}`}
          >
            {w.step}
          </button>
        ))}
      </div>
    </div>
  );
}

function ComponentList({ system, breakMode, down, stepStatus, onToggleDown, onRestore, drill }) {
  return (
    <div className="h-full space-y-3 overflow-y-auto p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
      <section>
        <h2 className="text-base font-semibold text-slate-100">{system.title}</h2>
        <p className="mt-1 text-sm leading-relaxed text-slate-400">
          <Glossed text={system.summary} />
        </p>
        {ANIMATED[system.id] && (
          <a href={ANIMATED[system.id]} target="_blank" rel="noopener" className="mt-2 inline-block text-sm font-medium text-sky-300 hover:underline">
            Watch it as an animated explainer ↗
          </a>
        )}
      </section>
      {drill?.drill && (
        <DrillPanel system={system} drill={drill.drill} stats={drill.stats} totalSystems={drill.totalSystems} onNext={drill.start} onStop={drill.stop} />
      )}
      {breakMode && !drill?.drill && <BreakPanel system={system} down={down} stepStatus={stepStatus} onToggleDown={onToggleDown} onRestore={onRestore} />}
      {system.nodes.map((n) => (
        <details key={n.id} className="group rounded-xl border border-slate-800 bg-slate-900">
          <summary className="flex cursor-pointer list-none items-start gap-2 p-3 [&::-webkit-details-marker]:hidden">
            <div className="min-w-0 flex-1">
              <NodeHeader data={n.data} />
            </div>
            <ChevronDown size={16} className="mt-1 shrink-0 text-slate-500 transition-transform group-open:rotate-180" />
          </summary>
          <div className="space-y-3 border-t border-slate-800 p-3">
            <Connections system={system} nodeId={n.id} />
            <NodeDetailsFull data={n.data} />
          </div>
        </details>
      ))}
      <Legend flows={system.flows} />
    </div>
  );
}

export default function MobileView({ system, activeStep, onStepChange, breakMode, down, onToggleDown, onRestore, drill, eliminated, pickTitle, autoplay, focusNode, onFocusNode, learn, build }) {
  const impact = useMemo(() => computeImpact(system, down), [system, down]);
  const stepStatus = drill?.drill ? drill.drill.symptoms : impact.stepStatus;
  const breakProps = { breakMode, down, stepStatus, onToggleDown, onRestore, drill, autoplay };
  const [tab, setTab] = useState('diagram');
  // The open sheet is the linked component, so it round-trips through the URL.
  const selected = focusNode;
  const setSelected = onFocusNode;
  const tabClass = (t) =>
    `flex-1 rounded-md py-1.5 text-sm font-medium ${tab === t ? 'bg-slate-700 text-slate-100' : 'text-slate-400'}`;

  return (
    <main className="flex min-h-0 flex-1 flex-col">
      <div className="flex gap-1 border-b border-slate-800 p-2" role="tablist">
        <button type="button" role="tab" aria-selected={tab === 'diagram'} className={tabClass('diagram')} onClick={() => setTab('diagram')}>
          Diagram
        </button>
        <button type="button" role="tab" aria-selected={tab === 'list'} className={tabClass('list')} onClick={() => setTab('list')}>
          Components
        </button>
      </div>

      {tab === 'diagram' ? (
        <>
          <div className="min-h-0 flex-1">
            <SystemCanvas
              key={system.id}
              system={system}
              activeStep={activeStep}
              compact
              onNodeSelect={setSelected}
              focusNode={focusNode}
              breakMode={breakMode}
              down={down}
              onToggleDown={onToggleDown}
              eliminated={eliminated}
              pickTitle={pickTitle}
              learn={learn}
              build={build?.stage}
            />
          </div>
          {learn ? (
            // Learn replaces the step bar: the walkthrough would light up components not met yet.
            <div className="max-h-[50dvh] overflow-y-auto overscroll-contain border-t border-slate-800 bg-slate-950 p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
              <LearnPanel system={system} learn={learn} onStop={learn.stop} onDrill={learn.drill} compact />
            </div>
          ) : build ? (
            <div className="max-h-[50dvh] overflow-y-auto overscroll-contain border-t border-slate-800 bg-slate-950 p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
              <BuildPanel system={system} build={build} compact />
            </div>
          ) : (
            <StepBar system={system} activeStep={activeStep} onStepChange={onStepChange} {...breakProps} />
          )}
        </>
      ) : (
        <div className="min-h-0 flex-1">
          <ComponentList system={system} {...breakProps} />
        </div>
      )}

      {selected && !learn && <NodeSheet system={system} nodeId={selected} onClose={() => setSelected(null)} />}
    </main>
  );
}
