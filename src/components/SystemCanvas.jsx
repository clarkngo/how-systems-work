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
} from '@xyflow/react';
import { useShortcuts } from '../hooks/useShortcuts';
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
    labelStyle: { fill: '#e2e8f0', fontSize: 11, fontFamily: 'ui-monospace, monospace', opacity: active ? 1 : 0.3 },
    labelBgStyle: { fill: '#0f172a', fillOpacity: active ? 0.9 : 0.3 },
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

// breakMode: clicks pick components (Break it, or guessing in a drill) instead of opening them.
// focusNode / onFocusNode: the component a link points at; desktop expands it, phones open its sheet.
export default function SystemCanvas({ system, activeStep, compact = false, onNodeSelect, breakMode = false, down, onToggleDown, eliminated, pickTitle, focusNode, onFocusNode }) {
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
  useEffect(() => {
    if (!compact && focusNode && system.nodes.some((n) => n.id === focusNode)) {
      setExpanded((prev) => (prev.has(focusNode) ? prev : new Set(prev).add(focusNode)));
    }
  }, [compact, focusNode, system.nodes]);

  // Local state so users can drag nodes; the parent remounts this per system/layout via `key`.
  const [nodes, , onNodesChange] = useNodesState(layout.nodes);

  const { edgeStatus } = useMemo(() => computeImpact(system, down), [system, down]);

  const edges = useMemo(
    () => layout.edges.map((e) => styleEdge(e, system.flows, activeStep, edgeStatus.get(e.id))),
    [layout, system.flows, activeStep, edgeStatus],
  );

  const displayNodes = useMemo(() => {
    const involved =
      activeStep == null
        ? null
        : new Set(system.edges.filter((e) => e.data.steps?.includes(activeStep)).flatMap((e) => [e.source, e.target]));
    const order = [...expanded];
    return nodes.map((n) => {
      const open = !compact && expanded.has(n.id);
      return {
        ...n,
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
          onCollapse: open ? () => toggleExpanded(n.id) : undefined,
        },
      };
    });
  }, [nodes, system.edges, activeStep, compact, expanded, toggleExpanded, breakMode, down, eliminated, pickTitle]);

  // In Break it mode a click/Enter takes the component down (or brings it back) instead.
  const openNode = (id) => {
    if (breakMode) onToggleDown(id);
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
      colorMode="dark"
      proOptions={{ hideAttribution: true }}
    >
      <FitViewShortcut padding={compact ? 0.14 : 0.15} />
      <FocusOnNode id={focusNode} />
      <Background gap={24} color="#1e293b" />
      <Controls showInteractive={false} showZoom={!compact} />
      {!compact && (
        <MiniMap
          pannable
          zoomable
          nodeColor="#334155"
          bgColor="#020617"
          maskColor="rgba(15,23,42,0.6)"
          style={{ width: 160, height: 100 }}
        />
      )}
    </ReactFlow>
  );
}
