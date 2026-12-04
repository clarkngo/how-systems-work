// Search across every system: systems, components (by name or technology) and
// walkthrough steps. Each result links straight to its system/step/component.
import { buildHash } from '../hooks/useHashRoute';
import { LAYERS } from './layers';
import { TECH } from './tech';

const LIMITS = { tech: 2, system: 5, component: 8, step: 5 };

// Case- and hyphen-insensitive, so "rerank" finds "Re-ranker" and "re-rank" finds "Rerank".
const normalize = (text) => text.toLowerCase().replace(/-/g, '');

// Flatten the search index into scorable entries with weighted fields.
export function buildEntries(index) {
  const entries = TECH.map((t) => ({
    kind: 'tech',
    key: `tech/${t.id}`,
    title: t.name,
    subtitle: 'Technology: how it works, where it is used, alternatives',
    href: `#/tech/${t.id}`,
    fields: [[`${t.name} ${t.id}`, 12]],
  }));
  for (const sys of index) {
    entries.push({
      kind: 'system',
      key: sys.id,
      title: sys.title,
      subtitle: sys.category,
      href: buildHash({ id: sys.id }),
      fields: [[sys.title, 10], [sys.category, 3], [sys.description, 2]],
    });
    for (const n of sys.nodes) {
      entries.push({
        kind: 'component',
        key: `${sys.id}/${n.id}`,
        title: n.label,
        subtitle: sys.title,
        layer: n.layer,
        tech: n.tech,
        href: buildHash({ id: sys.id, node: n.id }),
        fields: [[n.label, 8], ...n.tech.map((t) => [t, 6]), [sys.title, 2], [LAYERS[n.layer]?.label ?? '', 1]],
      });
    }
    for (const w of sys.steps) {
      entries.push({
        kind: 'step',
        key: `${sys.id}#${w.step}`,
        title: w.title,
        subtitle: `${sys.title} · step ${w.step}`,
        href: buildHash({ id: sys.id, step: w.step }),
        fields: [[w.title, 6], [sys.title, 2]],
      });
    }
  }
  return entries.map((e) => ({ ...e, fields: e.fields.map(([text, w]) => [normalize(text), w]) }));
}

const tokenize = (q) => normalize(q).split(/\s+/).filter(Boolean);
const wordStart = (text, token) => text.startsWith(token) || text.includes(` ${token}`) || text.includes(`/${token}`);

// Every token must appear in some field; a token scores its best field's weight,
// with a bonus when it starts a word there.
function score(entry, tokens) {
  let total = 0;
  for (const token of tokens) {
    let best = 0;
    for (const [text, weight] of entry.fields) {
      if (!text.includes(token)) continue;
      best = Math.max(best, weight * (wordStart(text, token) ? 1.5 : 1));
    }
    if (best === 0) return 0;
    total += best;
  }
  return total;
}

export function search(entries, query) {
  const tokens = tokenize(query);
  if (!tokens.length) return { groups: [], techSummary: null };

  const scored = entries
    .map((e) => ({ e, s: score(e, tokens) }))
    .filter((r) => r.s > 0)
    .sort((a, b) => b.s - a.s || a.e.title.localeCompare(b.e.title));

  const groups = ['tech', 'system', 'component', 'step']
    .map((kind) => ({ kind, items: scored.filter((r) => r.e.kind === kind).slice(0, LIMITS[kind]).map((r) => r.e) }))
    .filter((g) => g.items.length);

  // "Where is Kafka used?" — when the query names a technology, say how widely.
  const matchesTech = (t) => tokens.every((tok) => normalize(t).includes(tok));
  const users = entries.filter((e) => e.kind === 'component' && e.tech.some(matchesTech));
  const techSummary = users.length
    ? { components: users.length, systems: new Set(users.map((e) => e.subtitle)).size }
    : null;

  return { groups, techSummary };
}

// The tech chips on a component result that matched the query, for highlighting.
export const matchedTech = (entry, query) => {
  const tokens = tokenize(query);
  return (entry.tech ?? []).filter((t) => tokens.some((tok) => normalize(t).includes(tok)));
};
