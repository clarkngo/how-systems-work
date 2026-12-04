import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowRight, X } from 'lucide-react';
import { setTourDone } from '../lib/progress';

const WIDTH = 300;
const PAD = 6;

// How to read a diagram, in five short tips pointing at the real thing. Shown the first
// time someone opens a system; the shortcut help can show it again.
const steps = (mobile) => [
  {
    target: '.react-flow__node',
    title: 'Each card is one part',
    text: `Its colour shows which of the five kinds of part it is. ${mobile ? 'Tap' : 'Click'} a card to see what it does and what can go wrong.`,
  },
  {
    target: '.react-flow__edge',
    title: 'Lines are messages',
    text: 'Each line is something one part sends to another. The small numbers say which step of the walkthrough uses it.',
  },
  {
    target: '[data-tour="steps"]',
    title: 'Follow one request',
    text: `The walkthrough traces a single request through the system. Press play, or ${mobile ? 'tap' : 'pick'} a step to light up its path.`,
  },
  {
    target: '[data-tour="learn"]',
    title: 'New to all of this? Learn',
    text: 'Learn mode starts with one part and adds its neighbours one at a time, with a quick question for each.',
  },
  {
    target: null,
    title: 'Stuck on a word?',
    text: 'Words with a dotted underline have a plain definition: tap one. The home page has a learning path and the patterns that repeat across systems.',
  },
];

// The first matching element that is actually on screen.
function findTarget(selector) {
  if (!selector) return null;
  for (const el of document.querySelectorAll(selector)) {
    const r = el.getBoundingClientRect();
    if (r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < window.innerHeight && getComputedStyle(el).visibility !== 'hidden') return r;
  }
  return null;
}

// Below the target, else above it, else beside it; always on screen.
function placeCard(rect, height) {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const width = Math.min(WIDTH, vw - 16);
  if (!rect) return { left: (vw - width) / 2, top: Math.max(16, (vh - height) / 2), width };
  const clampX = (x) => Math.min(Math.max(x, 8), vw - width - 8);
  const clampY = (y) => Math.min(Math.max(y, 8), vh - height - 8);
  if (rect.bottom + PAD + 10 + height < vh) return { left: clampX(rect.left), top: rect.bottom + PAD + 10, width };
  if (rect.top - PAD - 10 - height > 0) return { left: clampX(rect.left), top: rect.top - PAD - 10 - height, width };
  if (rect.left - width - 16 > 0) return { left: rect.left - width - 16, top: clampY(rect.top), width };
  return { left: clampX(rect.right + 16), top: clampY(rect.top), width };
}

export default function Tour({ mobile, onClose }) {
  const all = steps(mobile);
  const [i, setI] = useState(0);
  const [rect, setRect] = useState(null);
  const [height, setHeight] = useState(160);
  const cardRef = useRef(null);
  const nextRef = useRef(null);
  const step = all[i];
  const last = i === all.length - 1;

  const finish = () => {
    setTourDone();
    onClose();
  };

  // Follow the target as the diagram lays out, pans or resizes.
  useEffect(() => {
    const measure = () => {
      setRect(findTarget(step.target));
      if (cardRef.current) setHeight(cardRef.current.offsetHeight);
    };
    measure();
    const t = setInterval(measure, 250);
    window.addEventListener('resize', measure);
    return () => {
      clearInterval(t);
      window.removeEventListener('resize', measure);
    };
  }, [step.target]);

  useEffect(() => nextRef.current?.focus(), [i]);

  // Escape ends the tour before the page's own shortcuts see it.
  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== 'Escape') return;
      e.preventDefault();
      e.stopPropagation();
      finish();
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- finish only closes
  }, []);

  const place = placeCard(rect, height);

  return createPortal(
    <div className="fixed inset-0 z-[55]">
      {/* Dims everything except the part being explained; clicks pass through to nothing. */}
      {rect ? (
        <div
          className="pointer-events-none fixed rounded-lg ring-2 ring-sky-400 transition-all duration-300"
          style={{
            left: rect.left - PAD,
            top: rect.top - PAD,
            width: rect.width + PAD * 2,
            height: rect.height + PAD * 2,
            boxShadow: '0 0 0 9999px rgb(2 6 23 / 0.6)',
          }}
        />
      ) : (
        <div className="fixed inset-0 bg-slate-950/60" />
      )}
      <div
        ref={cardRef}
        role="dialog"
        aria-label={`Tour, tip ${i + 1} of ${all.length}: ${step.title}`}
        style={place}
        className="fixed rounded-xl border border-slate-700 bg-slate-900 p-4 shadow-2xl transition-all duration-300"
      >
        <div className="flex items-start justify-between gap-2">
          <p className="text-sm font-semibold text-slate-100">{step.title}</p>
          <button type="button" onClick={finish} aria-label="Close the tour" className="-m-1 rounded p-1 text-slate-500 hover:text-slate-200">
            <X size={14} />
          </button>
        </div>
        <p className="mt-1 text-[13px] leading-snug text-slate-300">{step.text}</p>
        <div className="mt-3 flex items-center justify-between gap-2">
          <span className="flex gap-1" aria-hidden="true">
            {all.map((_, n) => (
              <span key={n} className={`h-1.5 w-1.5 rounded-full ${n === i ? 'bg-sky-400' : 'bg-slate-700'}`} />
            ))}
          </span>
          <span className="flex items-center gap-3 text-xs">
            {!last && (
              <button type="button" onClick={finish} className="text-slate-400 hover:text-slate-200">
                Skip
              </button>
            )}
            <button
              ref={nextRef}
              type="button"
              onClick={() => (last ? finish() : setI(i + 1))}
              className="flex items-center gap-1 rounded-full bg-sky-500 px-3 py-1 font-semibold text-slate-950 hover:bg-sky-400"
            >
              {last ? 'Got it' : 'Next'}
              {!last && <ArrowRight size={12} />}
            </button>
          </span>
        </div>
      </div>
    </div>,
    document.body,
  );
}
