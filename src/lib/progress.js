// Small pieces of progress kept in localStorage alongside Learn progress (learnProgress)
// and drill results (drillStats): glossary words looked up, pattern pages read, and how
// far each "Build it up" story got. Everything stays in this browser.
const read = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
};
const write = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Private mode or full storage: progress just isn't kept.
  }
  return value;
};

export const GLOSSARY_SEEN = 'glossarySeen';
export const PATTERNS_SEEN = 'patternsSeen';
export const BUILD_PROGRESS = 'buildProgress';
export const TOUR_DONE = 'tourDone';

// A list of ids, each recorded once.
export const loadSeen = (key) => new Set(read(key, []));
export function markSeen(key, id) {
  const seen = loadSeen(key);
  if (!seen.has(id)) write(key, [...seen, id]);
}

// "Build it up": the furthest stage reached in each system, counted from 1.
export const loadBuildProgress = () => read(BUILD_PROGRESS, {});
export function saveBuildStage(systemId, stage) {
  const all = loadBuildProgress();
  if ((all[systemId] ?? 0) < stage) write(BUILD_PROGRESS, { ...all, [systemId]: stage });
}

export const tourDone = () => read(TOUR_DONE, false) === true;
export const setTourDone = (done = true) => write(TOUR_DONE, done);

// Wipes every kind of progress the site keeps.
export function resetAllProgress() {
  for (const key of ['learnProgress', 'drillStats', GLOSSARY_SEEN, PATTERNS_SEEN, BUILD_PROGRESS]) localStorage.removeItem(key);
}
