import { useEffect, useRef } from 'react';

// Skip keys meant for something else: browser/OS shortcuts, typing, native selects,
// or a focused canvas node (React Flow moves selected nodes with the arrow keys).
function shouldIgnore(e) {
  if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return true;
  const t = e.target;
  return Boolean(t.closest?.('input, textarea, select, [contenteditable="true"], .react-flow__node'));
}

// keymap: { [event.key]: handler }. Handlers return false to let the event through.
export function useShortcuts(keymap, enabled = true) {
  const ref = useRef(keymap);
  ref.current = keymap;

  useEffect(() => {
    if (!enabled) return;
    const onKey = (e) => {
      if (shouldIgnore(e)) return;
      const handler = ref.current[e.key];
      if (handler && handler(e) !== false) e.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [enabled]);
}
