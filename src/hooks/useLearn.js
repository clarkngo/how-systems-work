import { useEffect, useMemo, useState } from 'react';
import { frontierOf, loadProgress, makeQuestion, nextUp, saveProgress } from '../lib/learn';

// Learn mode for the current system. The component being studied is the app's focused
// component, so it lives in the link like any other.
export function useLearn(system, active, current, setCurrent) {
  const [progress, setProgress] = useState(loadProgress);
  const [quiz, setQuiz] = useState(null); // { ...question, picked }

  const learned = useMemo(() => new Set(progress[system?.id] ?? []), [progress, system?.id]);
  const visible = useMemo(() => (current ? new Set(learned).add(current) : learned), [learned, current]);
  const frontier = useMemo(() => (system ? frontierOf(system, visible) : []), [system, visible]);
  const total = system?.nodes.length ?? 0;

  // Turning Learn on (or switching systems in it) picks up where the learner left off.
  // Progress is re-read from storage first, in case another tab moved it on.
  useEffect(() => {
    if (!active || !system) return;
    const fresh = loadProgress();
    setProgress(fresh);
    if (!current) setCurrent(nextUp(system, new Set(fresh[system.id] ?? [])) ?? system.nodes[0].id);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only when the mode or system changes
  }, [active, system?.id]);

  // A new component starts with no question open.
  useEffect(() => setQuiz(null), [current, system?.id]);

  const setLearned = (ids) => setProgress((p) => saveProgress({ ...p, [system.id]: [...ids] }));

  const ask = () => setQuiz((q) => ({ ...makeQuestion(system, current, learned, q?.prompt), picked: null }));
  const answer = (option) => {
    if (!quiz || quiz.picked != null) return;
    setQuiz({ ...quiz, picked: option });
    if (option === quiz.answer && !learned.has(current)) setLearned(new Set(learned).add(current));
  };
  const reset = () => {
    setLearned([]);
    setCurrent(nextUp(system, new Set()));
  };

  return {
    active,
    current,
    learned,
    visible,
    frontier,
    total,
    quiz,
    next: system ? nextUp(system, learned) : null,
    visit: setCurrent,
    ask,
    answer,
    closeQuiz: () => setQuiz(null),
    reset,
  };
}
