import { Pause, Play } from 'lucide-react';

// Play/pause plus a speed toggle. `compact` is the round phone version.
export function PlayControls({ autoplay, compact = false }) {
  const Icon = autoplay.playing ? Pause : Play;
  const label = autoplay.playing ? 'Pause walkthrough (Space)' : 'Play walkthrough (Space)';

  return (
    <span className="flex shrink-0 items-center gap-1">
      <button
        type="button"
        onClick={autoplay.toggle}
        aria-label={label}
        title={label}
        aria-pressed={autoplay.playing}
        className={
          compact
            ? `rounded-full p-2 ${autoplay.playing ? 'bg-sky-500 text-slate-950' : 'bg-slate-800 text-slate-200'}`
            : `flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium ring-1 ${
                autoplay.playing ? 'bg-sky-500/20 text-sky-200 ring-sky-500/50' : 'text-slate-300 ring-slate-700 hover:text-slate-100'
              }`
        }
      >
        <Icon size={compact ? 14 : 12} />
        {!compact && (autoplay.playing ? 'Pause' : 'Play')}
      </button>
      <button
        type="button"
        onClick={autoplay.cycleSpeed}
        aria-label={`Playback speed ${autoplay.speed}×, click to change`}
        title="Playback speed"
        className={`rounded-md px-1.5 py-0.5 font-mono text-[11px] text-slate-400 hover:text-slate-200 ${compact ? 'bg-slate-800 py-1.5' : ''}`}
      >
        {autoplay.speed}×
      </button>
    </span>
  );
}

// Thin bar that fills over the current step's playing time; restarts on each step.
export function StepProgress({ autoplay, stepKey, className = '' }) {
  if (!autoplay.duration) return null;
  return (
    <div className={`h-0.5 overflow-hidden rounded-full bg-slate-800 ${className}`}>
      <div key={`${stepKey}-${autoplay.speed}`} className="step-progress h-full bg-sky-400" style={{ animationDuration: `${autoplay.duration}ms` }} />
    </div>
  );
}
