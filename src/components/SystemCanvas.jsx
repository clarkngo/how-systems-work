import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  ConnectionMode,
  MarkerType,
  useNodesState,
  useReactFlow,
  useStore,
} from '@xyflow/react';
import { useShortcuts } from '../hooks/useShortcuts';
import { useTheme } from '../hooks/useTheme';
import SystemNode from './SystemNode';
import FlowEdge from './FlowEdge';
import { toMobileLayout, toDesktopLayout } from '../lib/mobileLayout';
import { computeImpact, STATUS } from '../lib/breakage';

const nodeTypes = { systemNode: SystemNode };
const edgeTypes = { flow: FlowEdge };
const CIRCLED = ['⓪', '①', '②', '③', '④', '⑤', '⑥', '⑦', '⑧', '⑨'];

// Visual styling is derived from edge.data.flow so the JSON stays purely semantic.
// broken: 'failed' | 'degraded' | 'delayed' when an endpoint is down in Break it mode.
function styleEdge(edge, flows, activeStep, broken) {
  const { flow, payload, steps = [], bidirectional } = edge.data;
  const { color: flowColor, animated = true } = flows[flow];
  const color = broken ? STATUS[broken].color : flowColor;
  const active = activeStep == null || steps.includes(activeStep);
  const highlight = activeStep != null && active && !broken;
  const marker = { type: MarkerType.ArrowClosed, color, width: 18, height: 18 };
  const stepLabel = steps.map((s) => CIRCLED[s]).join('');
  // Nodes start compact, so payload text only appears for the selected step; otherwise just the step number.
  const showPayload = activeStep != null && active;

  return {
    ...edge,
    type: 'flow',
    // A selected step gets travelling dots instead of the marching-ants dash.
    animated: animated && active && !highlight && !broken,
    data: { ...edge.data, highlight, stepKey: activeStep },
    label: (showPayload ? `${stepLabel} ${payload}` : stepLabel).trim() || undefined,
    markerEnd: marker,
    markerStart: bidirectional ? marker : undefined,
    style: { stroke: color, strokeWidth: active ? 2 : 1, opacity: active ? 1 : 0.15, strokeDasharray: broken ? '6 5' : undefined },
    labelStyle: { fill: 'var(--color-slate-200)', fontSize: 11, fontFamily: 'ui-monospace, monospace', opacity: active ? 1 : 0.3 },
    labelBgStyle: { fill: 'var(--color-slate-900)', fillOpacity: active ? 0.9 : 0.3 },
    labelBgPadding: [6, 3],
    labelBgBorderRadius: 4,
    zIndex: active ? 1 : 0,
  };
}

// Lives inside <ReactFlow> so it can reach the viewport.
function FitViewShortcut({ padding }) {
  const { fitView } = useReactFlow();
  // Not while a modal (shortcut help, mobile node sheet) covers the canvas.
  useShortcuts({ f: () => (document.querySelector('[aria-modal="true"]') ? false : fitView({ padding, duration: 400 })) });
  return null;
}

// Pans to a linked component once the layout has been measured.
function FocusOnNode({ id }) {
  const { fitView, getNode } = useReactFlow();
  useEffect(() => {
    if (!id) return;
    const t = setTimeout(() => getNode(id) && fitView({ nodes: [{ id }], duration: 500, maxZoom: 1.1, padding: 0.6 }), 120);
    return () => clearTimeout(t);
  }, [id, fitView, getNode]);
  return null;
}

// Learn mode: keep what's been met, and what's next, in view as the map grows.
function FitLearned({ ids }) {
  const { fitView } = useReactFlow();
  const key = ids.join(',');
  // Also when the canvas resizes, e.g. the phone's Learn panel taking its height.
  const size = useStore((s) => `${s.width}x${s.height}`);
  useEffect(() => {
    const t = setTimeout(() => fitView({ nodes: key.split(',').map((id) => ({ id })), duration: 500, maxZoom: 1.3, padding: 0.35 }), 80);
    return () => clearTimeout(t);
  }, [key, size, fitView]);
  return null;
}

// breakMode: clicks pick components (Break it, or guessing in a drill) instead of opening them.
// focusNode / onFocusNode: the component a link points at; desktop expands it, phones open its sheet.
// Learn mode: only learned components and the one being studied are shown; their
// unmet neighbours appear as dashed cards to pick next, and everything else is hidden.
function learnState(learn, id) {
  if (id === learn.current) return 'current';
  if (learn.learned.has(id)) return 'learned';
  return learn.frontier.includes(id) ? 'frontier' : 'hidden';
}

function styleLearnEdge(edge, styled, learn) {
  const ends = [learnState(learn, edge.source), learnState(learn, edge.target)];
  if (ends.includes('hidden')) return { ...styled, hidden: true };
  if (ends.includes('frontier')) {
    // A hint of where the next component is, with nothing to read yet.
    return { ...styled, animated: false, label: undefined, style: { ...styled.style, strokeWidth: 1, opacity: 0.35, strokeDasharray: '3 5' } };
  }
  // Between known components the payload is the lesson, except while it's the quiz answer.
  return { ...styled, animated: true, label: learn.quiz ? undefined : edge.data.payload };
}

// Build it up: a stand-in connection between two parts whose real path isn't built yet.
// Its sides are picked from where the two cards sit.
function shortcutEdge(shortcut, i, layout, flows) {
  const at = (id) => layout.nodes.find((n) => n.id === id)?.position ?? { x: 0, y: 0 };
  const [a, b] = [at(shortcut.source), at(shortcut.target)];
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const [sourceHandle, targetHandle] = Math.abs(dx) >= Math.abs(dy) ? (dx >= 0 ? ['r', 'l'] : ['l', 'r']) : dy >= 0 ? ['b', 't'] : ['t', 'b'];
  const edge = { id: `shortcut-${i}`, source: shortcut.source, target: shortcut.target, sourceHandle, targetHandle, data: { flow: Object.keys(flows)[0], payload: shortcut.payload, steps: [] } };
  const styled = styleEdge(edge, flows, null);
  return { ...styled, animated: true, label: shortcut.payload, style: { ...styled.style, strokeDasharray: '6 5', stroke: 'var(--color-slate-400)' }, markerEnd: { ...styled.markerEnd, color: 'var(--color-slate-400)' } };
}

// Build it up: only the parts added so far; connections to the newest parts are labelled.
function styleBuildEdge(edge, styled, build) {
  if (!build.visible.has(edge.source) || !build.visible.has(edge.target)) return { ...styled, hidden: true };
  const fresh = build.added.has(edge.source) || build.added.has(edge.target);
  return { ...styled, animated: true, label: fresh ? edge.data.payload : undefined, style: { ...styled.style, opacity: fresh ? 1 : 0.55 } };
}

export default function SystemCanvas({ system, activeStep, compact = false, onNodeSelect, breakMode = false, down, onToggleDown, eliminated, pickTitle, focusNode, onFocusNode, learn, build }) {
  const theme = useTheme();
  const layout = useMemo(() => (compact ? toMobileLayout(system) : toDesktopLayout(system)), [system, compact]);

  // Desktop: every node starts as a compact card; clicked ones expand to the full card.
  const [expanded, setExpanded] = useState(() => (focusNode && !compact ? new Set([focusNode]) : new Set()));
  const toggleExpanded = useCallback(
    (id) => {
      const opening = !expanded.has(id);
      setExpanded((prev) => {
        const next = new Set(prev);
        opening ? next.add(id) : next.delete(id);
        return next;
      });
      // The link follows the card most recently opened; closing it drops it from the link.
      if (opening) onFocusNode?.(id);
      else if (focusNode === id) onFocusNode?.(null);
    },
    [expanded, focusNode, onFocusNode],
  );

  // A link opened (or changed) while this canvas is up expands that card.
  // (Learn mode opens only the component being studied, so it leaves this set alone.)
  // (Build it up starts each stage with every card closed; a click still opens one.)
  const learnOn = learn != null;
  const buildIndex = build ? build.index : null;
  useEffect(() => {
    if (!learnOn && buildIndex == null && !compact && focusNode && system.nodes.some((n) => n.id === focusNode)) {
      setExpanded((prev) => (prev.has(focusNode) ? prev : new Set(prev).add(focusNode)));
    }
  }, [compact, focusNode, system.nodes, learnOn, buildIndex]);
  useEffect(() => {
    if (buildIndex != null) setExpanded(new Set());
  }, [buildIndex]);

  // Local state so users can drag nodes; the parent remounts this per system/layout via `key`.
  const [nodes, , onNodesChange] = useNodesState(layout.nodes);

  const { edgeStatus } = useMemo(() => computeImpact(system, down), [system, down]);

  const edges = useMemo(() => {
    const styledEdges = layout.edges.map((e) => {
      const styled = styleEdge(e, system.flows, learn || build ? null : activeStep, edgeStatus.get(e.id));
      return learn ? styleLearnEdge(e, styled, learn) : build ? styleBuildEdge(e, styled, build) : styled;
    });
    return build ? [...styledEdges, ...build.shortcuts.map((sc, i) => shortcutEdge(sc, i, layout, system.flows))] : styledEdges;
  }, [layout, system.flows, activeStep, edgeStatus, learn, build]);

  const displayNodes = useMemo(() => {
    const involved =
      activeStep == null || build
        ? null
        : new Set(system.edges.filter((e) => e.data.steps?.includes(activeStep)).flatMap((e) => [e.source, e.target]));
    const order = [...expanded];
    if (learn) {
      return nodes.map((n) => {
        const state = learnState(learn, n.id);
        // Cards stay compact (the Learn panel has the details), so the map stays readable as it grows.
        return {
          ...n,
          hidden: state === 'hidden',
          data: { ...n.data, compact: true, learnState: state },
        };
      });
    }
    return nodes.map((n) => {
      const open = !compact && expanded.has(n.id);
      return {
        ...n,
        hidden: build ? !build.visible.has(n.id) : false,
        // Expanded cards float over compact ones; among them the most recently opened is
        // on top, and cards in the selected step sit above dimmed ones.
        zIndex: open ? 10 + order.indexOf(n.id) + (involved && !involved.has(n.id) ? 0 : 100) : 0,
        data: {
          ...n.data,
          compact: !open,
          dimmed: involved ? !involved.has(n.id) : false,
          breakMode,
          down: down?.has(n.id) ?? false,
          eliminated: eliminated?.has(n.id) ?? false,
          pickTitle,
          buildState: build?.added.has(n.id) ? 'new' : null,
          onCollapse: open ? () => toggleExpanded(n.id) : undefined,
        },
      };
    });
  }, [nodes, system.edges, activeStep, compact, expanded, toggleExpanded, breakMode, down, eliminated, pickTitle, learn, build]);

  // In Break it mode a click/Enter takes the component down (or brings it back) instead.
  const openNode = (id) => {
    if (learn) learn.visit(id);
    else if (breakMode) onToggleDown(id);
    else if (onNodeSelect) onNodeSelect(id);
    else if (!expanded.has(id)) toggleExpanded(id);
    // Clicking a card that's already open brings it to the front.
    else
      setExpanded((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next.add(id);
      });
  };
  const onNodeClick = (_, node) => openNode(node.id);

  // React Flow only fires onNodeClick for the mouse; Enter/Space on a focused node
  // (the wrapper carries data-id) opens it too, so keyboard users can reach details.
  const onKeyDown = (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    if (!e.target.classList?.contains('react-flow__node')) return;
    const id = e.target.getAttribute('data-id');
    if (id) openNode(id);
  };

  return (
    <ReactFlow
      nodes={displayNodes}
      edges={edges}
      onNodesChange={onNodesChange}
      onNodeClick={onNodeClick}
      onKeyDown={onKeyDown}
      // Selection must not lift a compact card above an expanded neighbour.
      elevateNodesOnSelect={false}
      nodeTypes={nodeTypes}
      edgeTypes={edgeTypes}
      connectionMode={ConnectionMode.Loose}
      nodesConnectable={false}
      nodesDraggable={!compact}
      fitView
      fitViewOptions={{ padding: compact ? 0.14 : 0.15 }}
      minZoom={0.2}
      colorMode={theme}
      proOptions={{ hideAttribution: true }}
    >
      <FitViewShortcut padding={compact ? 0.14 : 0.15} />
      {learn ? (
        <FitLearned ids={[...learn.visible, ...learn.frontier]} />
      ) : build ? (
        <FitLearned ids={[...build.visible]} />
      ) : (
        <FocusOnNode id={focusNode} />
      )}
      <Background gap={24} color="var(--color-slate-800)" />
      <Controls showInteractive={false} showZoom={!compact} />
      {!compact && (
        <MiniMap
          pannable
          zoomable
          nodeColor="var(--color-slate-700)"
          bgColor="var(--color-slate-950)"
          maskColor="color-mix(in oklab, var(--color-slate-900) 60%, transparent)"
          style={{ width: 160, height: 100 }}
        />
      )}
    </ReactFlow>
  );
}
