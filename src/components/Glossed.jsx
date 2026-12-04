import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowRight, BookOpen, X } from 'lucide-react';
import { findTerms, glossaryById } from '../lib/glossary';
import { techById } from '../lib/tech';
import { useCatalog } from '../hooks/useSystems';
import { parseHash } from '../hooks/useHashRoute';
import { GLOSSARY_SEEN, markSeen } from '../lib/progress';

const WIDTH = 288;
// Only one definition is open at a time.
let closeOpen = null;

function Popover({ id, anchor, onClose, popRef }) {
  const g = glossaryById[id];
  const catalog = useCatalog();
  // No "See it in" link to the system already on screen.
  const here = parseHash(window.location.hash).id;
  const see = g.see !== here && catalog.data?.systems.find((s) => s.id === g.see && s.file);
  const tech = g.tech && techById[g.tech];

  // Below the word, or above it when there's no room; never off the sides.
  const left = Math.min(Math.max(anchor.left, 8), window.innerWidth - WIDTH - 8);
  const below = anchor.bottom + 230 < window.innerHeight;
  const style = below ? { left, top: anchor.bottom + 6, width: WIDTH } : { left, bottom: window.innerHeight - anchor.top + 6, width: WIDTH };

  return createPortal(
    <div
      ref={popRef}
      role="dialog"
      aria-label={`${g.term}: definition`}
      style={style}
      className="fixed z-[60] rounded-xl border border-slate-700 bg-slate-900 p-3 text-left shadow-2xl"
    >
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm font-semibold text-slate-100">{g.term}</p>
        <button type="button" onClick={onClose} aria-label="Close definition" className="-m-1 rounded p-1 text-slate-500 hover:text-slate-200">
          <X size={13} />
        </button>
      </div>
      <p className="mt-1 text-[13px] leading-snug text-slate-300">{g.def}</p>
      <p className="mt-1.5 text-xs leading-snug text-slate-400">
        <span className="font-medium text-slate-300">Like: </span>
        {g.example}
      </p>
      <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-slate-800 pt-2 text-xs">
        {see && (
          <a href={`#/${see.id}`} className="flex items-center gap-1 text-sky-400 hover:text-sky-300">
            See it in {see.title}
            <ArrowRight size={11} />
          </a>
        )}
        {tech && (
          <a href={`#/tech/${tech.id}`} className="text-sky-400 hover:text-sky-300">
            About {tech.name}
          </a>
        )}
        <a href={`#/glossary/${g.id}`} className="flex items-center gap-1 text-slate-400 hover:text-slate-200">
          <BookOpen size={11} />
          Glossary
        </a>
      </div>
    </div>,
    document.body,
  );
}

// A known word: dotted underline; click, tap or Enter shows its definition. It's a span
// (not a button) so it can sit inside buttons and links, and nodrag keeps a diagram card still.
function Term({ id, children }) {
  const ref = useRef(null);
  const popRef = useRef(null);
  const [anchor, setAnchor] = useState(null);
  const open = anchor != null;

  const close = () => setAnchor(null);
  const toggle = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (open) return close();
    closeOpen?.();
    markSeen(GLOSSARY_SEEN, id);
    setAnchor(ref.current.getBoundingClientRect());
    closeOpen = close;
  };

  useEffect(() => {
    if (!open) return;
    const outside = (e) => !popRef.current?.contains(e.target) && !ref.current?.contains(e.target) && close();
    // Escape closes just the definition, before page shortcuts or sheets see it.
    const onKey = (e) => {
      if (e.key !== 'Escape') return;
      e.preventDefault();
      e.stopPropagation();
      close();
      ref.current?.focus();
    };
    const onScroll = (e) => !popRef.current?.contains(e.target) && close();
    document.addEventListener('pointerdown', outside, true);
    window.addEventListener('keydown', onKey, true);
    window.addEventListener('scroll', onScroll, true);
    window.addEventListener('resize', close);
    window.addEventListener('hashchange', close);
    return () => {
      document.removeEventListener('pointerdown', outside, true);
      window.removeEventListener('keydown', onKey, true);
      window.removeEventListener('scroll', onScroll, true);
      window.removeEventListener('resize', close);
      window.removeEventListener('hashchange', close);
      if (closeOpen === close) closeOpen = null;
    };
  }, [open]);

  return (
    <>
      <span
        ref={ref}
        role="button"
        tabIndex={0}
        aria-expanded={open}
        aria-label={`${children}: show definition`}
        onClick={toggle}
        onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && toggle(e)}
        className={`nodrag nopan cursor-help underline decoration-dotted decoration-sky-400/70 underline-offset-[3px] hover:text-sky-200 ${open ? 'text-sky-200' : ''}`}
      >
        {children}
      </span>
      {open && <Popover id={id} anchor={anchor} onClose={close} popRef={popRef} />}
    </>
  );
}

// Text with its first use of each known term underlined, so a paragraph isn't all links.
export default function Glossed({ text }) {
  const hits = findTerms(text);
  if (!hits.length) return text;
  const seen = new Set();
  const parts = [];
  let at = 0;
  for (const h of hits) {
    if (seen.has(h.id)) continue;
    seen.add(h.id);
    parts.push(text.slice(at, h.start));
    parts.push(
      <Term key={h.start} id={h.id}>
        {text.slice(h.start, h.end)}
      </Term>,
    );
    at = h.end;
  }
  parts.push(text.slice(at));
  return <>{parts}</>;
}
