import { useState } from 'react';
import { applyGuess, createDrill, loadStats, recordResult } from '../lib/drills';

// One incident drill at a time for the current system, plus progress across systems.
export function useDrill(system) {
  const [drill, setDrill] = useState(null);
  const [stats, setStats] = useState(loadStats);

  const start = () => system && setDrill((d) => createDrill(system, d?.culprit));
  const stop = () => setDrill(null);

  const guess = (id) => {
    if (!drill) return;
    const next = applyGuess(system, drill, id);
    if (next === drill) return;
    setDrill(next);
    if (next.outcome) setStats((s) => recordResult(s, system.id, next));
  };

  return { drill, stats, start, stop, guess, active: drill != null };
}
