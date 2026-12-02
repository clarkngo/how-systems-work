// Incident drills: a component is secretly down; the learner reads the symptoms
// (which walkthrough steps fail, degrade or lag) and guesses the culprit.
// Built entirely from Break it's impact model, so every system gets drills for free.
import { computeImpact, STATUS } from './breakage';

export const MAX_GUESSES = 3;

const one = (id) => new Set([id]);
export const symptomsOf = (system, id) => computeImpact(system, one(id)).stepStatus;

// Comparable form of a step → status map: "3:failed,4:failed".
const signature = (steps) =>
  [...steps]
    .sort((a, b) => a[0] - b[0])
    .map(([step, status]) => `${step}:${status}`)
    .join(',');

const labelOf = (system, id) => system.nodes.find((n) => n.id === id).data.label;
const stepList = (steps) => (steps.length === 1 ? `step ${steps[0]}` : `steps ${steps.join(', ')}`);

// A failure-mode impact that reads like an outage symptom and doesn't name the
// component (that would give the answer away). Null when none fits.
const OUTAGE = /down|unavailable|outage|crash|timeout|times out|fail|lost|partition|unreachable|overload/i;
function userReport(node) {
  const words = node.data.label.toLowerCase().split(/\W+/).filter((w) => w.length > 3);
  const fits = (fm) => !words.some((w) => fm.impact.toLowerCase().includes(w));
  const pick = node.data.failureModes.find((fm) => OUTAGE.test(fm.scenario) && fits(fm));
  return pick?.impact ?? null;
}

// Pick a culprit whose outage shows up in at least one step; avoid repeating the last one.
export function createDrill(system, previousCulprit) {
  const playable = system.nodes.filter((n) => symptomsOf(system, n.id).size > 0);
  const pool = playable.length > 1 ? playable.filter((n) => n.id !== previousCulprit) : playable;
  const culprit = pool[Math.floor(Math.random() * pool.length)];
  const symptoms = symptomsOf(system, culprit.id);
  const sig = signature(symptoms);
  // Components that would look identical from the symptoms alone also count as right.
  const equivalents = playable.filter((n) => n.id !== culprit.id && signature(symptomsOf(system, n.id)) === sig).map((n) => n.id);

  return {
    culprit: culprit.id,
    equivalents,
    symptoms,
    report: userReport(culprit),
    guesses: [], // [{ id, correct, feedback }]
    outcome: null, // 'solved' | 'failed'
    startedAt: Date.now(),
    endedAt: null,
  };
}

// Why a wrong guess doesn't fit: what it would break that isn't broken, what it
// can't explain, and where the severity differs.
export function explainGuess(system, id, symptoms) {
  const label = labelOf(system, id);
  const would = symptomsOf(system, id);
  if (would.size === 0) return `${label} isn't used by any walkthrough step, so it can't cause these symptoms.`;

  const extra = [...would.keys()].filter((s) => !symptoms.has(s)).sort((a, b) => a - b);
  const missing = [...symptoms.keys()].filter((s) => !would.has(s)).sort((a, b) => a - b);
  const differs = [...would].filter(([s, st]) => symptoms.has(s) && symptoms.get(s) !== st);

  const parts = [];
  if (extra.length) parts.push(`it would also break ${stepList(extra)}`);
  if (missing.length) parts.push(`it doesn't explain ${stepList(missing)}`);
  for (const [s, st] of differs) {
    parts.push(`step ${s} would be ${STATUS[st].label.toLowerCase()}, not ${STATUS[symptoms.get(s)].label.toLowerCase()}`);
  }
  return `Not ${label}: ${parts.join('; ')}.`;
}

export function applyGuess(system, drill, id) {
  if (drill.outcome || drill.guesses.some((g) => g.id === id)) return drill;
  const correct = id === drill.culprit || drill.equivalents.includes(id);
  const guesses = [...drill.guesses, { id, correct, feedback: correct ? null : explainGuess(system, id, drill.symptoms) }];
  const outcome = correct ? 'solved' : guesses.length >= MAX_GUESSES ? 'failed' : null;
  return { ...drill, guesses, outcome, endedAt: outcome ? Date.now() : null };
}

export const elapsedSeconds = (drill, now = Date.now()) => Math.round(((drill.endedAt ?? now) - drill.startedAt) / 1000);

// Wordle-style result: one square per guess.
export function shareText(system, drill) {
  const squares = drill.guesses.map((g) => (g.correct ? '🟩' : '🟥')).join('');
  const verdict = drill.outcome === 'solved' ? `found in ${drill.guesses.length}/${MAX_GUESSES}` : 'not found';
  return `How Systems Work · ${system.title} incident drill\n${squares} ${verdict} · ${elapsedSeconds(drill)}s\n${location.href}`;
}

// ---- Progress, kept in localStorage --------------------------------------
const KEY = 'drillStats';
export const MASTERY_FIRST_TRIES = 3; // first-try solves needed to master a system

export function loadStats() {
  try {
    return { systems: {}, streak: 0, best: 0, ...JSON.parse(localStorage.getItem(KEY)) };
  } catch {
    return { systems: {}, streak: 0, best: 0 };
  }
}

export function recordResult(stats, systemId, drill) {
  const solved = drill.outcome === 'solved';
  const prev = stats.systems[systemId] ?? { played: 0, solved: 0, firstTry: 0 };
  const streak = solved ? stats.streak + 1 : 0;
  const next = {
    systems: {
      ...stats.systems,
      [systemId]: {
        played: prev.played + 1,
        solved: prev.solved + (solved ? 1 : 0),
        firstTry: prev.firstTry + (solved && drill.guesses.length === 1 ? 1 : 0),
      },
    },
    streak,
    best: Math.max(stats.best, streak),
  };
  localStorage.setItem(KEY, JSON.stringify(next));
  return next;
}

export const masteredCount = (stats) => Object.values(stats.systems).filter((s) => s.firstTry >= MASTERY_FIRST_TRIES).length;
