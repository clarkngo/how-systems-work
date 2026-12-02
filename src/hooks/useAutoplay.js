import { useEffect, useState } from 'react';

export const SPEEDS = [1, 1.5, 2];

// Long enough to watch the draw-in and read the step: ~4s for 10 words, ~13s for 48.
export function stepDuration(step, speed = 1) {
  const words = step.text.split(/\s+/).length;
  return (1500 + words * 250) / speed;
}

// Plays the walkthrough one step at a time. Starting from "All" begins at step 1;
// starting on a step plays on from there. Stops after the last step.
export function useAutoplay(walkthrough, activeStep, setActiveStep) {
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);

  useEffect(() => {
    if (!playing || !walkthrough?.length) return;
    const i = walkthrough.findIndex((w) => w.step === activeStep);
    if (i === -1) {
      setActiveStep(walkthrough[0].step);
      return;
    }
    const t = setTimeout(() => {
      if (i + 1 < walkthrough.length) setActiveStep(walkthrough[i + 1].step);
      else setPlaying(false);
    }, stepDuration(walkthrough[i], speed));
    return () => clearTimeout(t);
  }, [playing, activeStep, walkthrough, speed, setActiveStep]);

  const toggle = () => {
    // Replay from the top when pressed on the last step.
    if (!playing && walkthrough?.length && activeStep === walkthrough.at(-1).step) setActiveStep(walkthrough[0].step);
    setPlaying((p) => !p);
  };
  const cycleSpeed = () => setSpeed((s) => SPEEDS[(SPEEDS.indexOf(s) + 1) % SPEEDS.length]);
  const current = walkthrough?.find((w) => w.step === activeStep);

  return {
    playing,
    speed,
    toggle,
    stop: () => setPlaying(false),
    cycleSpeed,
    // Duration of the step on screen, for the progress bar; null when nothing is playing.
    duration: playing && current ? stepDuration(current, speed) : null,
  };
}
