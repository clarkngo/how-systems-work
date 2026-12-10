import { useEffect, useState } from 'react';

// Hash routing keeps deep links working on GitHub Pages without a 404.html fallback:
//   #/rag-ai                     a system
//   #/rag-ai/step/3              …with walkthrough step 3 selected
//   #/rag-ai/node/vector-db      …with that component opened
//   #/rag-ai/step/3/node/vector-db
//   #/part/storage               a kind of part, across all systems
//   #/tech/kafka                 a technology: how it works, where it's used, alternatives
//   #/glossary/idempotent        the glossary, optionally opened at one term
//   #/pattern/cache              a design that repeats across systems (#/pattern lists them)
//   #/path, #/progress           the learning path, and what you've done so far
//   #/track/security-engineering a study track: systems in order for one goal
export function parseHash(hash) {
  const [id = '', ...rest] = hash.replace(/^#\/?/, '').split('/').map(decodeURIComponent);
  const route = { id, step: null, node: null, part: id === 'part' ? rest[0] ?? null : null, tech: id === 'tech' ? rest[0] ?? null : null, term: id === 'glossary' ? rest[0] ?? null : null, pattern: id === 'pattern' ? rest[0] ?? null : null, track: id === 'track' ? rest[0] ?? null : null };
  for (let i = 0; i < rest.length - 1; i += 2) {
    if (rest[i] === 'step' && /^\d+$/.test(rest[i + 1])) route.step = Number(rest[i + 1]);
    if (rest[i] === 'node' && rest[i + 1]) route.node = rest[i + 1];
  }
  return route;
}

export function buildHash({ id, step, node }) {
  let hash = `#/${encodeURIComponent(id)}`;
  if (step != null) hash += `/step/${step}`;
  if (node) hash += `/node/${encodeURIComponent(node)}`;
  return hash;
}

const read = () => parseHash(window.location.hash);

export function useHashRoute() {
  const [route, setRoute] = useState(read);

  useEffect(() => {
    const onChange = () => setRoute(read());
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);

  const navigate = (id) => {
    window.location.hash = `/${id}`;
  };

  return [route, navigate];
}

// Reflect the current view in the address bar without adding history entries
// (and without firing hashchange, so this never feeds back into the route).
export function replaceHash(state) {
  const hash = buildHash(state);
  if (hash !== window.location.hash) history.replaceState(null, '', hash);
}
