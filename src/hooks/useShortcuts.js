import { useEffect, useRef } from 'react';

// Skip keys meant for something else: browser/OS shortcuts, typing, native selects,
// and arrow keys on a focused canvas node (React Flow uses those to move it).
function shouldIgnore(e) {
  if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return true;
  const t = e.target;
  if (t.closest?.('input, textarea, select, [contenteditable="true"]')) return true;
  return e.key.startsWith('Arrow') && Boolean(t.closest?.('.react-flow__node'));
}

// keymap: { [key]: handler }, letter keys in lowercase (so Caps Lock/Shift still match).
// Handlers return false to let the event through.
export function useShortcuts(keymap, enabled = true) {
  const ref = useRef(keymap);
  ref.current = keymap;

  useEffect(() => {
    if (!enabled) return;
    const onKey = (e) => {
      if (shouldIgnore(e)) return;
      const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      const handler = ref.current[key];
      if (handler && handler(e) !== false) e.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [enabled]);
}
