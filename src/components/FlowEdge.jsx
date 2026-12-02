import { memo, useEffect, useRef } from 'react';
import { EdgeLabelRenderer, getSmoothStepPath } from '@xyflow/react';

const DOTS = 3;
const DOT_DURATION = 1.8; // seconds for one dot to travel the edge
const DRAW_IN = 0.6; // matches the flow-draw CSS animation

// Smoothstep edge with a walkthrough mode: when data.highlight is set (the edge belongs
// to the selected step) it draws the line in and sends dots along it in the flow direction.
function FlowEdge({ id, sourceX, sourceY, targetX, targetY, sourcePosition, targetPosition, data, style = {}, markerEnd, markerStart, label, labelStyle = {}, labelBgStyle = {} }) {
  const { highlight, stepKey, bidirectional } = data;
  const [d, labelX, labelY] = getSmoothStepPath({ sourceX, sourceY, targetX, targetY, sourcePosition, targetPosition, borderRadius: 12 });
  const pathId = `flow-path-${id}`;
  const dotsRef = useRef(null);

  // SMIL `begin` offsets count from page load, so start the dots from here instead:
  // after the draw-in, staggered, each hidden until its own animation begins.
  useEffect(() => {
    if (!highlight || !dotsRef.current) return;
    dotsRef.current.querySelectorAll('animateMotion').forEach((anim, i) => {
      const show = () => (anim.parentElement.style.opacity = 1);
      anim.addEventListener('beginEvent', show, { once: true });
      anim.beginElementAt?.(DRAW_IN + (i * DOT_DURATION) / DOTS);
    });
  }, [highlight, stepKey]);

  return (
    <>
      {/* Reference path: carries the markers and is what the dots ride along. */}
      <path id={pathId} d={d} fill="none" stroke="transparent" strokeWidth={style.strokeWidth} markerEnd={markerEnd} markerStart={markerStart} style={{ opacity: style.opacity }} />

      {/* Keyed by step so the draw-in replays each time a step is picked. */}
      <g key={highlight ? `on-${stepKey}` : 'off'} className={highlight ? 'flow-draw' : undefined}>
        <path
          className="react-flow__edge-path"
          d={d}
          pathLength={highlight ? 1 : undefined}
          fill="none"
          style={{ stroke: style.stroke, strokeWidth: style.strokeWidth, strokeDasharray: style.strokeDasharray, opacity: style.opacity, strokeLinecap: 'round' }}
        />
      </g>

      {highlight && (
        <g className="flow-dots" key={`dots-${stepKey}`} ref={dotsRef}>
          {Array.from({ length: DOTS }, (_, i) => (
            <circle key={i} r={3} fill={style.stroke} style={{ opacity: 0, filter: `drop-shadow(0 0 4px ${style.stroke})` }}>
              <animateMotion
                dur={`${DOT_DURATION}s`}
                begin="indefinite"
                repeatCount="indefinite"
                calcMode="spline"
                keyTimes="0;1"
                keySplines="0.4 0 0.6 1"
                {...(bidirectional && i % 2 ? { keyPoints: '1;0' } : {})}
              >
                {/* xlinkHref as well: older WebKit only resolves mpath through xlink:href. */}
                <mpath href={`#${pathId}`} xlinkHref={`#${pathId}`} />
              </animateMotion>
            </circle>
          ))}
        </g>
      )}

      <path d={d} fill="none" stroke="transparent" strokeWidth={20} className="react-flow__edge-interaction" />

      {label && (
        <EdgeLabelRenderer>
          <div
            className="pointer-events-none absolute rounded px-1.5 py-0.5 font-mono text-[11px] leading-tight transition-opacity duration-200"
            style={{
              transform: `translate(-50%, -50%) translate(${labelX}px, ${labelY}px)`,
              color: labelStyle.fill,
              opacity: labelStyle.opacity,
              background: `color-mix(in srgb, ${labelBgStyle.fill} ${(labelBgStyle.fillOpacity ?? 1) * 100}%, transparent)`,
              zIndex: highlight ? 1 : 0,
            }}
          >
            {label}
          </div>
        </EdgeLabelRenderer>
      )}
    </>
  );
}

export default memo(FlowEdge);
