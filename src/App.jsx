import { useEffect, useState } from 'react';
import { useCatalog, useSystem } from './hooks/useSystems';
import { useHashRoute } from './hooks/useHashRoute';
import SystemSwitcher from './components/SystemSwitcher';
import SystemCanvas from './components/SystemCanvas';
import Sidebar from './components/Sidebar';
import MobileView from './components/MobileView';
import { useIsMobile } from './hooks/useIsMobile';
import { useShortcuts } from './hooks/useShortcuts';
import ShortcutHelp from './components/ShortcutHelp';
import { Keyboard } from 'lucide-react';

function Message({ children }) {
  return <div className="flex flex-1 items-center justify-center p-8 text-sm text-slate-400">{children}</div>;
}

export default function App() {
  const catalog = useCatalog();
  const [route, navigate] = useHashRoute();
  const [activeStep, setActiveStep] = useState(null);
  const isMobile = useIsMobile();

  const available = catalog.data?.systems.filter((s) => s.file) ?? [];
  const entry = available.find((s) => s.id === route) ?? available[0];
  const system = useSystem(entry?.file);

  useEffect(() => setActiveStep(null), [entry?.id]);

  const [helpOpen, setHelpOpen] = useState(false);
  const steps = system.data?.walkthrough.map((w) => w.step) ?? [];

  // Walk the step list with null ("All") before the first step.
  const moveStep = (delta) => {
    const order = [null, ...steps];
    const i = order.indexOf(activeStep);
    setActiveStep(order[Math.min(Math.max(i + delta, 0), order.length - 1)]);
  };
  const moveSystem = (delta) => {
    if (!entry || available.length < 2) return;
    const i = available.indexOf(entry);
    navigate(available[(i + delta + available.length) % available.length].id);
  };
  const jumpTo = (e) => {
    const n = Number(e.key);
    if (!steps.includes(n)) return false;
    setActiveStep(n);
  };
  // The mobile node sheet handles its own Escape.
  const otherDialogOpen = () => document.querySelector('[role="dialog"]:not([aria-label="Keyboard shortcuts"])');

  useShortcuts(
    helpOpen
      ? { Escape: () => setHelpOpen(false), '?': () => setHelpOpen(false) }
      : {
          ArrowRight: () => moveStep(1),
          j: () => moveStep(1),
          ArrowLeft: () => moveStep(-1),
          k: () => moveStep(-1),
          ...Object.fromEntries([1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => [String(n), jumpTo])),
          0: () => setActiveStep(null),
          Escape: () => (otherDialogOpen() ? false : setActiveStep(null)),
          ']': () => moveSystem(1),
          '[': () => moveSystem(-1),
          '?': () => setHelpOpen(true),
        },
  );

  return (
    <div className="flex h-dvh flex-col bg-slate-950 text-slate-100">
      <header className="flex items-center justify-between gap-4 border-b border-slate-800 px-4 py-3">
        <h1 className="shrink-0 text-sm font-semibold tracking-tight whitespace-nowrap sm:text-base">
          How Systems Work
        </h1>
        <div className="flex min-w-0 items-center gap-2">
          <button
            type="button"
            onClick={() => setHelpOpen(true)}
            aria-label="Keyboard shortcuts"
            title="Keyboard shortcuts (?)"
            className="hidden shrink-0 rounded-md p-1.5 text-slate-400 ring-1 ring-slate-700 hover:text-slate-200 sm:block"
          >
            <Keyboard size={14} />
          </button>
          {catalog.data && entry && (
            <SystemSwitcher systems={catalog.data.systems} value={entry.id} onChange={navigate} />
          )}
        </div>
      </header>

      {catalog.error || system.error ? (
        <Message>Could not load system data: {(catalog.error || system.error).message}</Message>
      ) : !system.data || system.loading ? (
        <Message>Loading…</Message>
      ) : isMobile ? (
        <MobileView key={system.data.id} system={system.data} activeStep={activeStep} onStepChange={setActiveStep} />
      ) : (
        <main className="flex min-h-0 flex-1">
          <div className="min-h-0 flex-1">
            <SystemCanvas key={system.data.id} system={system.data} activeStep={activeStep} />
          </div>
          <Sidebar system={system.data} activeStep={activeStep} onStepChange={setActiveStep} />
        </main>
      )}
      {helpOpen && <ShortcutHelp onClose={() => setHelpOpen(false)} />}
    </div>
  );
}
