import { useEffect, useMemo, useState } from 'react';
import { useCatalog, useSearchIndex, useSystem } from './hooks/useSystems';
import SearchPalette from './components/SearchPalette';
import Welcome from './components/Welcome';
import PartPage from './components/PartPage';
import TechPage from './components/TechPage';
import GlossaryPage from './components/GlossaryPage';
import PathPage from './components/PathPage';
import PatternPage from './components/PatternPage';
import ProgressPage from './components/ProgressPage';
import Tour from './components/Tour';
import { buildStage, hasBuildup } from './lib/buildup';
import { PATH_SYSTEMS } from './lib/path';
import { TRACKS, trackById, trackSystems, activeTrackId, setActiveTrack } from './lib/tracks';
import { saveBuildStage, tourDone } from './lib/progress';
import { techById } from './lib/tech';
import { LAYERS } from './lib/layers';
import { useHashRoute, replaceHash } from './hooks/useHashRoute';
import { setTheme, useTheme } from './hooks/useTheme';
import GitHubStars from './components/GitHubStars';
import SystemSwitcher from './components/SystemSwitcher';
import SystemCanvas from './components/SystemCanvas';
import Sidebar from './components/Sidebar';
import MobileView from './components/MobileView';
import { useIsMobile } from './hooks/useIsMobile';
import { useShortcuts } from './hooks/useShortcuts';
import ShortcutHelp from './components/ShortcutHelp';
import { BarChart3, Check, GraduationCap, Hammer, Keyboard, Link2, Moon, Search, Siren, Sun, Unplug } from 'lucide-react';
import { useLearn } from './hooks/useLearn';
import { useDrill } from './hooks/useDrill';
import { useAutoplay } from './hooks/useAutoplay';

function Message({ children }) {
  return <div className="flex flex-1 items-center justify-center p-8 text-sm text-slate-400">{children}</div>;
}

export default function App() {
  const catalog = useCatalog();
  const [route, navigate] = useHashRoute();
  const [activeStep, setActiveStep] = useState(null);
  const isMobile = useIsMobile();

  const available = catalog.data?.systems.filter((s) => s.file) ?? [];
  // Pages that aren't a system: the welcome page (#/ or no hash, i.e. a first visit), one
  // page per kind of part (#/part/storage) and per technology (#/tech/kafka), and the
  // glossary (#/glossary), the learning path (#/path), patterns (#/pattern, #/pattern/cache)
  // progress (#/progress) and study tracks (#/track/<id>). An unknown kind or technology
  // falls back to the welcome page; an unknown track to the first one.
  const onPage = ['', 'part', 'tech', 'glossary', 'path', 'pattern', 'progress', 'track'].includes(route.id);
  const glossary = route.id === 'glossary';
  const pathPage = route.id === 'path';
  const track = route.id === 'track' ? trackById[route.track] ?? TRACKS[0] : null;
  const patternPage = route.id === 'pattern';
  const progressPage = route.id === 'progress';
  const partLayer = route.id === 'part' && LAYERS[route.part] ? route.part : null;
  const techId = route.id === 'tech' && techById[route.tech] ? route.tech : null;
  const home = onPage && !partLayer && !techId && !glossary && !pathPage && !track && !patternPage && !progressPage;
  const entry = onPage ? null : available.find((s) => s.id === route.id) ?? available[0];
  const system = useSystem(entry?.file);
  // The system data on screen belongs to the current entry (not still the previous one loading out).
  const loaded = system.data && !system.loading && system.data.id === entry?.id;

  // The component opened from a link or by the user: expanded on desktop, in the sheet on phones.
  const [focusNode, setFocusNode] = useState(null);

  // Break it mode: which components are taken down. Outages belong to one system.
  const [breakMode, setBreakMode] = useState(false);
  const [down, setDown] = useState(() => new Set());
  const toggleDown = (id) =>
    setDown((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  const restoreAll = () => setDown(new Set());
  const toggleBreakMode = () => {
    setBreakMode((on) => !on);
    setBuildMode(false);
    setDrillMode(false);
    setLearnMode(false);
    restoreAll();
  };

  // Incident drills: a fresh drill whenever drill mode is on and the system changes.
  const [drillMode, setDrillMode] = useState(false);
  const drills = useDrill(system.data);
  const toggleDrillMode = () => {
    setDrillMode((on) => !on);
    setBuildMode(false);
    setBreakMode(false);
    setLearnMode(false);
    restoreAll();
  };
  useEffect(() => {
    if (drillMode && system.data) drills.start();
    else drills.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- restart only on mode/system change
  }, [drillMode, system.data?.id]);

  const current = drills.drill;
  const drillProps = current && {
    drill: { ...drills, totalSystems: available.length, stop: () => setDrillMode(false) },
  };
  // While guessing, clicks are guesses and nothing is shown as down; afterwards the culprit is.
  const guessing = current != null && !current.outcome;
  const revealed = useMemo(() => (current?.outcome ? new Set([current.culprit]) : new Set()), [current?.outcome, current?.culprit]);
  const eliminated = useMemo(
    () => new Set(current?.guesses.filter((g) => !g.correct).map((g) => g.id) ?? []),
    [current?.guesses],
  );
  const modeProps = current
    ? { breakMode: guessing, down: revealed, onToggleDown: drills.guess, eliminated, pickTitle: 'Is this the one? Click to guess', ...drillProps }
    : { breakMode, down, onToggleDown: toggleDown, onRestore: restoreAll };

  const autoplay = useAutoplay(system.data?.walkthrough, activeStep, setActiveStep);
  // Picking "All" (or Esc / 0) ends playback; picking a step keeps playing from there.
  const changeStep = (step) => {
    if (step == null) autoplay.stop();
    setActiveStep(step);
  };

  // Learn mode: one component at a time, outward from the entry point. The component
  // being studied is the focused one, so a link reopens the same lesson.
  const [learnMode, setLearnMode] = useState(false);
  const learning = useLearn(system.data, learnMode && loaded, focusNode, setFocusNode);
  const toggleLearnMode = () => {
    setLearnMode((on) => !on);
    setBuildMode(false);
    setBreakMode(false);
    setDrillMode(false);
    restoreAll();
    changeStep(null);
  };
  // Build it up: the starter systems told from the simplest version to the real design.
  const [buildMode, setBuildMode] = useState(false);
  const [buildIndex, setBuildIndex] = useState(0);
  const canBuild = !onPage && entry && hasBuildup(entry.id);
  const building = buildMode && canBuild && loaded;
  const stage = useMemo(() => (building ? buildStage(entry.id, buildIndex) : null), [building, entry?.id, buildIndex]);
  useEffect(() => {
    if (stage) saveBuildStage(entry.id, stage.index + 1);
  }, [stage, entry?.id]);
  const goStage = (i) => stage && setBuildIndex(Math.min(Math.max(i, 0), stage.count - 1));
  const toggleBuildMode = () => {
    if (!canBuild) return false;
    setBuildMode((on) => !on);
    setBuildIndex(0);
    // The story starts with every card closed, including one Learn had open.
    setFocusNode(null);
    setLearnMode(false);
    setBreakMode(false);
    setDrillMode(false);
    restoreAll();
    changeStep(null);
  };
  const buildProps = stage
    ? {
        build: {
          stage,
          go: goStage,
          stop: () => setBuildMode(false),
          learn: () => {
            setBuildMode(false);
            setLearnMode(true);
          },
        },
      }
    : {};

  // From the other pages: open a system plainly, in Learn mode, or built up from scratch.
  const openSystem = (id, mode = null) => {
    setBreakMode(false);
    setDrillMode(false);
    restoreAll();
    setLearnMode(mode === 'learn' || mode === true);
    setBuildMode(mode === 'build');
    setBuildIndex(0);
    navigate(id);
  };
  // After finishing a system, the next one on the track it was opened from, else on the learning path.
  const activeTrack = trackById[activeTrackId()];
  const inTrack = activeTrack && trackSystems(activeTrack).some((s) => s.id === entry?.id);
  const order = inTrack ? trackSystems(activeTrack) : PATH_SYSTEMS;
  const pathIndex = order.findIndex((s) => s.id === entry?.id);
  const nextPathId = pathIndex >= 0 ? order[pathIndex + 1]?.id : null;
  const nextSystem = nextPathId ? available.find((s) => s.id === nextPathId) : null;
  const pathInfo = inTrack ? { name: activeTrack.title, href: `#/track/${activeTrack.id}`, next: 'Next on the track' } : { name: 'learning path', href: '#/path', next: 'Next on the path' };
  const learnProps = learnMode
    ? {
        learn: {
          ...learning,
          stop: () => setLearnMode(false),
          drill: () => {
            setLearnMode(false);
            setDrillMode(true);
          },
          onPath: pathIndex >= 0,
          path: pathInfo,
          nextSystem: nextSystem && { title: nextSystem.title, open: () => openSystem(nextSystem.id, 'learn') },
        },
      }
    : {};

  // A link (on load, pasted, or back/forward) decides the step and component;
  // switching systems clears them because the new hash has neither.
  useEffect(() => {
    if (!entry) return;
    const own = route.id === entry.id;
    setActiveStep(own ? route.step : null);
    setFocusNode(own ? route.node : null);
  }, [entry?.id, route]);

  // Drop a step or component the link named but this system doesn't have.
  useEffect(() => {
    if (!loaded) return;
    if (activeStep != null && !system.data.walkthrough.some((w) => w.step === activeStep)) setActiveStep(null);
    if (focusNode && !system.data.nodes.some((n) => n.id === focusNode)) setFocusNode(null);
  }, [loaded, system.data, activeStep, focusNode]);

  // Keep the address bar a shareable link to what's on screen.
  useEffect(() => {
    if (loaded) replaceHash({ id: entry.id, step: activeStep, node: focusNode });
  }, [loaded, entry?.id, activeStep, focusNode]);

  const [copied, setCopied] = useState(false);
  const copyLink = async () => {
    await navigator.clipboard?.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  useEffect(() => {
    setDown(new Set());
    setBuildIndex(0);
    autoplay.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- reset only when the system changes
  }, [entry?.id]);

  const theme = useTheme();
  const [helpOpen, setHelpOpen] = useState(false);
  const [tourOpen, setTourOpen] = useState(() => !tourDone());

  // Search: the index downloads the first time it's opened, then stays cached.
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchUsed, setSearchUsed] = useState(false);
  // The welcome and part pages use it too.
  const searchIndex = useSearchIndex(searchUsed || onPage);
  const [searchQuery, setSearchQuery] = useState('');
  const openSearch = () => {
    setSearchQuery('');
    setSearchUsed(true);
    setSearchOpen(true);
  };
  // Opened from a technology chip, already searching for it.
  const searchFor = (query) => {
    setSearchQuery(query);
    setSearchUsed(true);
    setSearchOpen(true);
  };
  // ⌘K / Ctrl+K works everywhere, even while typing in the search box itself.
  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchUsed(true);
        setSearchOpen((o) => !o);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  const steps = system.data?.walkthrough.map((w) => w.step) ?? [];

  // Walk the step list with null ("All") before the first step.
  const moveStep = (delta) => {
    const order = [null, ...steps];
    const i = order.indexOf(activeStep);
    changeStep(order[Math.min(Math.max(i + delta, 0), order.length - 1)]);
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
    // The search box handles its own keys.
    searchOpen
      ? {}
      : onPage
      ? { '?': () => setHelpOpen((o) => !o), Escape: () => setHelpOpen(false), '/': openSearch }
      : helpOpen
      ? { Escape: () => setHelpOpen(false), '?': () => setHelpOpen(false) }
      : stage
      ? {
          ArrowRight: () => goStage(stage.index + 1),
          j: () => goStage(stage.index + 1),
          ArrowLeft: () => goStage(stage.index - 1),
          k: () => goStage(stage.index - 1),
          Escape: () => (otherDialogOpen() ? false : setBuildMode(false)),
          ']': () => moveSystem(1),
          '[': () => moveSystem(-1),
          '?': () => setHelpOpen(true),
          '/': openSearch,
          u: toggleBuildMode,
          l: toggleLearnMode,
          b: toggleBreakMode,
          d: toggleDrillMode,
        }
      : learnMode
      ? {
          ']': () => moveSystem(1),
          '[': () => moveSystem(-1),
          '?': () => setHelpOpen(true),
          '/': openSearch,
          l: toggleLearnMode,
          u: toggleBuildMode,
          b: toggleBreakMode,
          d: toggleDrillMode,
        }
      : {
          ArrowRight: () => moveStep(1),
          j: () => moveStep(1),
          ArrowLeft: () => moveStep(-1),
          k: () => moveStep(-1),
          ...Object.fromEntries([1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => [String(n), jumpTo])),
          0: () => changeStep(null),
          Escape: () => (otherDialogOpen() ? false : changeStep(null)),
          // Space on a focused button or card should still press or open it.
          ' ': (e) => (e.target.closest?.('button, a, summary, .react-flow__node') ? false : autoplay.toggle()),
          p: autoplay.toggle,
          ']': () => moveSystem(1),
          '[': () => moveSystem(-1),
          '?': () => setHelpOpen(true),
          '/': openSearch,
          b: toggleBreakMode,
          r: () => (breakMode ? restoreAll() : false),
          d: toggleDrillMode,
          l: toggleLearnMode,
          u: toggleBuildMode,
          n: () => (current?.outcome ? drills.start() : false),
        },
  );

  return (
    <div className="flex h-dvh flex-col bg-slate-950 text-slate-100">
      <header className="flex items-center justify-between gap-4 border-b border-slate-800 px-4 py-3">
        <h1 className="shrink-0 text-sm font-semibold tracking-tight whitespace-nowrap sm:text-base">
          <a href="#/" title="Home: where to start" className="hover:text-sky-300">
            How Systems Work
          </a>
        </h1>
        <div className="flex min-w-0 items-center gap-2">
          <button
            type="button"
            onClick={openSearch}
            aria-label="Search all systems"
            title="Search all systems (⌘K or /)"
            className="flex shrink-0 items-center gap-1.5 rounded-md px-2 py-1 text-xs text-slate-400 ring-1 ring-slate-700 hover:text-slate-200"
          >
            <Search size={13} />
            <span className="hidden lg:inline">Search</span>
            <kbd className="hidden font-mono text-[10px] text-slate-500 lg:inline">⌘K</kbd>
          </button>
          {/* Modes act on a system, so the other pages leave them out. */}
          {!onPage && (
            <>
              {canBuild && (
                <button
                  type="button"
                  onClick={toggleBuildMode}
                  aria-pressed={buildMode}
                  title="Build it up from the simplest version (U)"
                  className={`flex shrink-0 items-center gap-1 rounded-md px-2 py-1 text-xs font-medium ring-1 ${
                    buildMode ? 'bg-amber-500/20 text-amber-200 ring-amber-500/50' : 'text-slate-400 ring-slate-700 hover:text-slate-200'
                  }`}
                >
                  <Hammer size={13} />
                  <span className="hidden md:inline">Build it up</span>
                </button>
              )}
              <button
                type="button"
                data-tour="learn"
                onClick={toggleLearnMode}
                aria-pressed={learnMode}
                title="Learn one component at a time (L)"
                className={`flex shrink-0 items-center gap-1 rounded-md px-2 py-1 text-xs font-medium ring-1 ${
                  learnMode ? 'bg-emerald-500/20 text-emerald-200 ring-emerald-500/50' : 'text-slate-400 ring-slate-700 hover:text-slate-200'
                }`}
              >
                <GraduationCap size={13} />
                <span className="hidden sm:inline">Learn</span>
              </button>
              <button
                type="button"
                onClick={toggleDrillMode}
                aria-pressed={drillMode}
                title="Incident drill: find what's down (D)"
                className={`flex shrink-0 items-center gap-1 rounded-md px-2 py-1 text-xs font-medium ring-1 ${
                  drillMode ? 'bg-orange-500/20 text-orange-200 ring-orange-500/50' : 'text-slate-400 ring-slate-700 hover:text-slate-200'
                }`}
              >
                <Siren size={13} />
                <span className="hidden sm:inline">Drill</span>
              </button>
              <button
                type="button"
                onClick={toggleBreakMode}
                aria-pressed={breakMode}
                title="Break it: take components down (B)"
                className={`flex shrink-0 items-center gap-1 rounded-md px-2 py-1 text-xs font-medium ring-1 ${
                  breakMode ? 'bg-red-500/20 text-red-200 ring-red-500/50' : 'text-slate-400 ring-slate-700 hover:text-slate-200'
                }`}
              >
                <Unplug size={13} />
                <span className="hidden sm:inline">Break it</span>
              </button>
              <button
                type="button"
                onClick={copyLink}
                aria-label={copied ? 'Link copied' : 'Copy link to this view'}
                title="Copy link to this system, step and component"
                className="hidden shrink-0 rounded-md p-1.5 text-slate-400 ring-1 ring-slate-700 hover:text-slate-200 sm:block"
              >
                {copied ? <Check size={14} className="text-emerald-400" /> : <Link2 size={14} />}
              </button>
            </>
          )}
          <a
            href="#/progress"
            aria-label="My progress"
            title="My progress"
            className={`hidden shrink-0 rounded-md p-1.5 ring-1 ring-slate-700 hover:text-slate-200 sm:block ${progressPage ? 'text-emerald-300' : 'text-slate-400'}`}
          >
            <BarChart3 size={14} />
          </a>
          <button
            type="button"
            onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
            aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
            title={theme === 'light' ? 'Dark mode' : 'Light mode'}
            className="shrink-0 rounded-md p-1.5 text-slate-400 ring-1 ring-slate-700 hover:text-slate-200"
          >
            {theme === 'light' ? <Moon size={14} /> : <Sun size={14} />}
          </button>
          <button
            type="button"
            onClick={() => setHelpOpen(true)}
            aria-label="Keyboard shortcuts"
            title="Keyboard shortcuts (?)"
            className="hidden shrink-0 rounded-md p-1.5 text-slate-400 ring-1 ring-slate-700 hover:text-slate-200 sm:block"
          >
            <Keyboard size={14} />
          </button>
          {catalog.data && (entry || onPage) && (
            <SystemSwitcher systems={catalog.data.systems} value={entry?.id ?? ''} onChange={navigate} />
          )}
          {/* Phones are short on header room; the pill shows from sm up. */}
          <div className="hidden sm:block">
            <GitHubStars repo="clarkngo/how-systems-work" />
          </div>
        </div>
      </header>

      {pathPage ? (
        catalog.data ? (
          <PathPage
            systems={catalog.data.systems}
            index={searchIndex.data}
            onLearn={(id) => {
              setActiveTrack(null);
              openSystem(id, 'learn');
            }}
            onBuild={(id) => openSystem(id, 'build')}
          />
        ) : (
          <Message>Loading…</Message>
        )
      ) : track ? (
        catalog.data ? (
          <PathPage
            key={track.id}
            track={track}
            systems={catalog.data.systems}
            index={searchIndex.data}
            onLearn={(id) => {
              setActiveTrack(track.id);
              openSystem(id, 'learn');
            }}
            onBuild={(id) => openSystem(id, 'build')}
          />
        ) : (
          <Message>Loading…</Message>
        )
      ) : patternPage ? (
        <PatternPage patternId={route.pattern} index={searchIndex.data} systems={catalog.data?.systems ?? []} onLearn={(id) => openSystem(id, 'learn')} />
      ) : progressPage ? (
        catalog.data ? (
          <ProgressPage systems={catalog.data.systems} index={searchIndex.data} onLearn={(id) => openSystem(id, 'learn')} />
        ) : (
          <Message>Loading…</Message>
        )
      ) : glossary ? (
        <GlossaryPage termId={route.term} systems={catalog.data?.systems ?? []} />
      ) : techId ? (
        catalog.data ? (
          <TechPage techId={techId} index={searchIndex.data} systems={catalog.data.systems} onLearn={(id) => openSystem(id, 'learn')} />
        ) : (
          <Message>Loading…</Message>
        )
      ) : partLayer ? (
        <PartPage layer={partLayer} index={searchIndex.data} onSearch={searchFor} />
      ) : home ? (
        catalog.data ? (
          <Welcome
            systems={catalog.data.systems}
            index={searchIndex.data}
            onLearn={(id) => openSystem(id, 'learn')}
            onBuild={(id) => openSystem(id, 'build')}
            onOpen={(id) => openSystem(id)}
          />
        ) : (
          <Message>{catalog.error ? `Could not load system data: ${catalog.error.message}` : 'Loading…'}</Message>
        )
      ) : catalog.error || system.error ? (
        <Message>Could not load system data: {(catalog.error || system.error).message}</Message>
      ) : !system.data || system.loading ? (
        <Message>Loading…</Message>
      ) : isMobile ? (
        <MobileView key={system.data.id} system={system.data} activeStep={activeStep} onStepChange={changeStep} autoplay={autoplay} focusNode={focusNode} onFocusNode={setFocusNode} {...modeProps} {...learnProps} {...buildProps} />
      ) : (
        <main className="flex min-h-0 flex-1">
          <div className="min-h-0 flex-1">
            <SystemCanvas key={system.data.id} system={system.data} activeStep={activeStep} focusNode={focusNode} onFocusNode={setFocusNode} {...modeProps} {...learnProps} build={stage} />
          </div>
          <Sidebar system={system.data} activeStep={activeStep} onStepChange={changeStep} autoplay={autoplay} focusNode={focusNode} onFocusNode={setFocusNode} {...modeProps} {...learnProps} {...buildProps} />
        </main>
      )}
      {helpOpen && <ShortcutHelp onClose={() => setHelpOpen(false)} onTour={onPage ? undefined : () => { setHelpOpen(false); setTourOpen(true); }} />}
      {/* The first time someone opens a system, a short tour of how to read it. */}
      {tourOpen && loaded && !onPage && !learnMode && !stage && !drillMode && !breakMode && (
        <Tour mobile={isMobile} onClose={() => setTourOpen(false)} />
      )}
      {searchOpen && (
        <SearchPalette index={searchIndex.data} loading={searchIndex.loading} initialQuery={searchQuery} onClose={() => setSearchOpen(false)} />
      )}
    </div>
  );
}
