import { ArrowLeft, ArrowLeftRight, ArrowRight, Check, CheckCircle2, GraduationCap, RotateCcw, Siren, X } from 'lucide-react';
import { NodeHeader, TechChips } from './NodeDetails';
import { linksBetween } from '../lib/learn';
import Glossed from './Glossed';

const sectionTitle = 'mb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-500';
const labelOf = (system, id) => system.nodes.find((n) => n.id === id).data.label;

function Progress({ learn, onStop }) {
  const pct = learn.total ? Math.round((learn.learned.size / learn.total) * 100) : 0;
  return (
    <div className="mb-3">
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-300">
          <GraduationCap size={14} />
          Learn
        </h3>
        <div className="flex items-center gap-2 text-[11px] text-slate-400">
          <span>
            {learn.learned.size}/{learn.total} learned
          </span>
          <button type="button" onClick={onStop} className="text-sky-400 hover:text-sky-300">
            End
          </button>
        </div>
      </div>
      <div className="h-1 overflow-hidden rounded-full bg-slate-800" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Components learned">
        <div className="h-full rounded-full bg-emerald-400 transition-[width] duration-500" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

// How the component ties to the ones already learned: who sends it what.
function Links({ system, learn }) {
  const known = new Set([...learn.learned].filter((id) => id !== learn.current));
  const links = linksBetween(system, learn.current, known);
  const unexplored = linksBetween(system, learn.current, new Set(system.nodes.map((n) => n.id))).filter((l) => !learn.visible.has(l.peer));
  const unexploredPeers = new Set(unexplored.map((l) => l.peer)).size;

  if (!links.length && !unexploredPeers) return null;
  return (
    <div>
      <div className={sectionTitle}>Connects to</div>
      {links.length ? (
        <ul className="space-y-1">
          {links.map((l) => {
            const Arrow = l.bidirectional ? ArrowLeftRight : l.dir === 'in' ? ArrowLeft : ArrowRight;
            return (
              <li key={l.id} className="flex items-start gap-1.5 text-xs leading-snug">
                <Arrow size={12} className="mt-0.5 shrink-0" style={{ color: l.color }} />
                <span className="text-slate-300">
                  {l.dir === 'in' ? 'from' : 'to'} <span className="font-medium text-slate-100">{l.peerLabel}</span>
                  <span className="block font-mono text-[11px] text-slate-500">{l.payload}</span>
                </span>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="text-xs text-slate-500">Nothing you've learned yet. It's the starting point.</p>
      )}
      {unexploredPeers > 0 && (
        <p className="mt-1 text-[11px] text-slate-500">
          + {unexploredPeers} more you haven't met yet (the dashed cards).
        </p>
      )}
    </div>
  );
}

function Quiz({ quiz, onAnswer, onRetry, onClose }) {
  const answered = quiz.picked != null;
  const right = quiz.picked === quiz.answer;
  return (
    <div className="rounded-lg bg-slate-950/70 p-2.5 ring-1 ring-emerald-500/30">
      <div className="mb-2 flex items-start justify-between gap-2">
        <p className="text-xs font-medium leading-snug text-slate-100">{quiz.prompt}</p>
        <button type="button" onClick={onClose} aria-label="Close question" className="-m-1 shrink-0 rounded p-1 text-slate-500 hover:text-slate-300">
          <X size={13} />
        </button>
      </div>
      <ul className="space-y-1">
        {quiz.options.map((o) => {
          const isAnswer = o === quiz.answer;
          const look = !answered
            ? 'bg-slate-800/80 text-slate-200 hover:bg-slate-700'
            : isAnswer
            ? 'bg-emerald-500/20 text-emerald-200 ring-1 ring-emerald-500/50'
            : o === quiz.picked
            ? 'bg-red-500/15 text-red-200 ring-1 ring-red-500/40'
            : 'bg-slate-800/40 text-slate-500';
          return (
            <li key={o}>
              <button
                type="button"
                disabled={answered}
                onClick={() => onAnswer(o)}
                className={`w-full rounded-md px-2 py-1.5 text-left text-xs leading-snug ${quiz.mono ? 'font-mono text-[11px]' : ''} ${look}`}
              >
                {o}
              </button>
            </li>
          );
        })}
      </ul>
      {answered && (
        <div className="mt-2 text-xs leading-snug">
          <p className={right ? 'text-emerald-300' : 'text-red-300'}>{right ? 'Right.' : 'Not quite.'} <span className="text-slate-400">{quiz.explain}</span></p>
          {!right && (
            <button type="button" onClick={onRetry} className="mt-1.5 text-sky-400 hover:text-sky-300">
              Try another question
            </button>
          )}
        </div>
      )}
    </div>
  );
}

// The next components to meet, each with the connection that leads to it.
function NextUp({ system, learn }) {
  const options = learn.frontier.slice(0, 4);
  if (!options.length && learn.next && !learn.visible.has(learn.next)) options.push(learn.next);
  if (!options.length) return null;
  return (
    <div>
      <div className={sectionTitle}>Meet next</div>
      <ul className="space-y-1">
        {options.map((id, i) => {
          const via = linksBetween(system, id, learn.visible)[0];
          return (
            <li key={id}>
              <button
                type="button"
                onClick={() => learn.visit(id)}
                className={`flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-xs ${
                  i === 0 ? 'bg-emerald-500/15 text-emerald-100 ring-1 ring-emerald-500/40 hover:bg-emerald-500/25' : 'bg-slate-800/60 text-slate-200 hover:bg-slate-700'
                }`}
              >
                <span className="min-w-0 flex-1">
                  <span className="font-medium">{labelOf(system, id)}</span>
                  {via && <span className="block truncate font-mono text-[10px] text-slate-400">via {via.peerLabel}: {via.payload}</span>}
                </span>
                <ArrowRight size={13} className="shrink-0" />
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function Finished({ system, learn, onDrill }) {
  return (
    <div className="space-y-2 rounded-lg bg-emerald-500/10 p-2.5 text-xs ring-1 ring-emerald-500/30">
      <p className="flex items-center gap-1.5 font-medium text-emerald-200">
        <CheckCircle2 size={14} />
        You've met all {learn.total} components of {system.title}.
      </p>
      {learn.nextSystem && (
        <button
          type="button"
          onClick={learn.nextSystem.open}
          className="flex w-full items-center justify-between gap-2 rounded-md bg-emerald-500 px-3 py-1.5 text-left font-semibold text-slate-950 hover:bg-emerald-400"
        >
          <span>
            <span className="block text-[10px] font-semibold uppercase tracking-wider text-emerald-950/70">{learn.path?.next ?? 'Next on the path'}</span>
            {learn.nextSystem.title}
          </span>
          <ArrowRight size={14} className="shrink-0" />
        </button>
      )}
      {learn.onPath && !learn.nextSystem && (
        <p className="text-emerald-200">
          That's the end of the{' '}
          <a href={learn.path?.href ?? '#/path'} className="underline hover:text-emerald-100">
            {learn.path?.name ?? 'learning path'}
          </a>
          . Well done.
        </p>
      )}
      <p className="text-slate-400">Test it: in a drill one of them is down, and you find which from the symptoms.</p>
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" onClick={onDrill} className="flex items-center gap-1 rounded-full bg-orange-500 px-3 py-1 font-semibold text-slate-950">
          <Siren size={12} />
          Start a drill
        </button>
        <button type="button" onClick={learn.reset} className="flex items-center gap-1 text-slate-400 hover:text-slate-200">
          <RotateCcw size={12} />
          Start over
        </button>
      </div>
    </div>
  );
}

export default function LearnPanel({ system, learn, onStop, onDrill, compact = false }) {
  const node = system.nodes.find((n) => n.id === learn.current);
  const done = learn.learned.size === learn.total;
  const isLearned = node && learn.learned.has(node.id);

  return (
    <section className={compact ? '' : 'rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-3'}>
      <Progress learn={learn} onStop={onStop} />
      {node && (
        <div className="space-y-3">
          <NodeHeader data={node.data} />
          {!learn.quiz && (
            <>
              <TechChips tech={node.data.tech} />
              <div>
                <div className={sectionTitle}>What it does</div>
                <ul className="space-y-1 text-xs leading-snug text-slate-300">
                  {node.data.responsibilities.slice(0, compact ? 1 : 2).map((r) => (
                    <li key={r} className="flex gap-1.5">
                      <span className="text-emerald-400">•</span>
                      <span>
                        <Glossed text={r} />
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
              <Links system={system} learn={learn} />
            </>
          )}

          {learn.quiz ? (
            <Quiz quiz={learn.quiz} onAnswer={learn.answer} onRetry={learn.ask} onClose={learn.closeQuiz} />
          ) : isLearned ? (
            <p className="flex items-center justify-between gap-2 text-xs text-emerald-300">
              <span className="flex items-center gap-1">
                <Check size={13} />
                Learned
              </span>
              <button type="button" onClick={learn.ask} className="text-sky-400 hover:text-sky-300">
                Quiz me again
              </button>
            </p>
          ) : (
            <button
              type="button"
              onClick={learn.ask}
              className="w-full rounded-md bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400"
            >
              Check what you know
            </button>
          )}

          {done ? (
            !learn.quiz || learn.quiz.picked != null ? <Finished system={system} learn={learn} onDrill={onDrill} /> : null
          ) : (
            isLearned && <NextUp system={system} learn={learn} />
          )}
        </div>
      )}
    </section>
  );
}
