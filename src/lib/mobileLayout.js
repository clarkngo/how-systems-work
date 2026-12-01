// Portrait phones can't fit a left-to-right graph, so we mirror it across the
// diagonal: columns become rows. Handles rotate with it (right ↔ bottom, left ↔ top)
// so edges still leave and enter the same logical side.
const ROTATE = { t: 'l', l: 't', r: 'b', b: 'r' };

// Authored spacing assumes 300px-wide full nodes; compact mobile nodes are ~150x64.
const ROW_SCALE = 0.42; // original x (380px columns) → vertical spacing
const COL_SCALE = 0.75; // original y (240/480px rows) → horizontal spacing

export function toMobileLayout(system) {
  return {
    nodes: system.nodes.map((n) => ({
      ...n,
      position: { x: n.position.y * COL_SCALE, y: n.position.x * ROW_SCALE },
      data: { ...n.data, compact: true },
    })),
    edges: system.edges.map((e) => ({
      ...e,
      sourceHandle: ROTATE[e.sourceHandle],
      targetHandle: ROTATE[e.targetHandle],
    })),
  };
}

// Desktop keeps the authored left-to-right shape, just pulled in so the ~150px
// compact cards sit closer together. Clicking a card expands it in place.
const DESKTOP_X_SCALE = 0.6; // 380px columns → ~230px
const DESKTOP_Y_SCALE = 0.4; // 240/480px rows → ~96/192px

export function toDesktopLayout(system) {
  return {
    nodes: system.nodes.map((n) => ({
      ...n,
      position: { x: n.position.x * DESKTOP_X_SCALE, y: n.position.y * DESKTOP_Y_SCALE },
    })),
    edges: system.edges,
  };
}
