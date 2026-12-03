// The five kinds of parts every system is built from, explained for newcomers, plus
// helpers that read the search index to show each kind across all systems.
import { buildHash } from '../hooks/useHashRoute';
import { LAYERS } from './layers';

// One restaurant runs through all five, so the kinds read as one familiar whole.
export const PARTS = {
  client: {
    noun: 'client',
    plain: 'What people see and tap',
    example: 'an app, a website, a dashboard',
    role: 'Where a person (or another program) meets the system. It sends requests, shows results, and decides what to show while it waits.',
    restaurant: 'You at the table: you read the menu, order, and get your food.',
    questions: ['Who uses it, and on what device?', 'What does it show while waiting for an answer?', 'What does it keep on the device if the network drops?'],
  },
  gateway: {
    noun: 'gateway',
    plain: 'The front door',
    example: 'checks who you are, turns away too many requests, sends each one to the right place',
    role: 'Every request passes through it first. It checks who is asking, limits how many come in, and routes each one to the part that handles it.',
    restaurant: 'The host at the door: checks your booking, turns people away when it is full, and shows you to a table.',
    questions: ['Who does it let in, and who does it turn away?', 'Where does it send each request?', 'If it is slow, who else is slowed down?'],
  },
  processing: {
    noun: 'processing part',
    plain: 'Does the work',
    example: 'decides, calculates, matches, transforms',
    role: 'The thinking parts. They take something in, apply the rules of the business, and hand a result on, either while the user waits or in the background.',
    restaurant: 'The kitchen: turns orders into dishes, following the recipes.',
    questions: ['What does it take in, and what does it hand off?', 'Does the user wait for it, or does it work in the background?', 'What happens if it handles the same thing twice?'],
  },
  storage: {
    noun: 'storage part',
    plain: 'Remembers things',
    example: 'databases, caches, files, queues',
    role: 'Everything the system must not forget: accounts, orders, files, events. Some is the source of truth; some is a faster copy kept close by.',
    restaurant: 'The pantry, the fridge and the order book: what the restaurant keeps between one meal and the next.',
    questions: ['What does it remember, and for how long?', 'Is it the source of truth, or a faster copy?', 'What happens if it is lost, full or slow?'],
  },
  external: {
    noun: 'external service',
    plain: "Someone else's service",
    example: 'card payments, maps, email providers, AI models',
    role: "Services run by another company that the system relies on but doesn't control. They can be slow, down or change, so the system plans for that.",
    restaurant: "The suppliers and the card machine: the restaurant depends on them but doesn't run them.",
    questions: ['What do we rely on them for?', 'What do we do when they are down or slow?', 'What do we send them, and is any of it private?'],
  },
};

export const PART_KEYS = Object.keys(LAYERS);

// Systems a newcomer already uses, so their examples come first.
const FAMILIAR = ['url-shortener', 'chat-messaging', 'food-delivery', 'ecommerce-checkout', 'notifications', 'video-streaming', 'ride-hailing', 'news-feed', 'maps-navigation', 'payment-gateway', 'email-delivery', 'hotel-booking'];
const familiarity = (id) => (FAMILIAR.includes(id) ? FAMILIAR.indexOf(id) : FAMILIAR.length);

// Every component of one kind, across all systems: familiar systems first, and one per
// system before any system's second, so the first page shows a spread.
export function componentsOf(index, layer) {
  const perSystem = [...index]
    .sort((a, b) => familiarity(a.id) - familiarity(b.id))
    .map((sys) =>
      sys.nodes
        .filter((n) => n.layer === layer)
        .map((n) => ({ key: `${sys.id}/${n.id}`, label: n.label, job: n.job, tech: n.tech, system: sys.title, href: buildHash({ id: sys.id, node: n.id }) })),
    );
  const out = [];
  for (let round = 0; perSystem.some((list) => list.length > round); round += 1) {
    for (const list of perSystem) if (list[round]) out.push(list[round]);
  }
  return out;
}

// How often each kind sends to each kind, over every connection in every system.
export function connectionCounts(index) {
  const counts = new Map();
  for (const sys of index) {
    const layerOf = new Map(sys.nodes.map((n) => [n.id, n.layer]));
    for (const [from, to] of sys.links ?? []) {
      const key = `${layerOf.get(from)}>${layerOf.get(to)}`;
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
  }
  return counts;
}

// Who a kind gets messages from and sends them to, busiest first.
export function neighboursOf(counts, layer) {
  const side = (dir) =>
    PART_KEYS.map((other) => ({ layer: other, count: counts.get(dir === 'in' ? `${other}>${layer}` : `${layer}>${other}`) ?? 0 }))
      .filter((x) => x.count)
      .sort((a, b) => b.count - a.count);
  return { from: side('in'), to: side('out') };
}

// Technologies used by more than one component of a kind. Names in the data vary, so
// one-offs are mostly noise and this is a rough guide.
export function techOf(index, layer, limit = 10) {
  const counts = new Map();
  for (const c of componentsOf(index, layer)) for (const t of c.tech) counts.set(t, (counts.get(t) ?? 0) + 1);
  return [...counts].filter(([, n]) => n > 1).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, limit).map(([name, count]) => ({ name, count }));
}

// "Spot the part": a real component's job, to be matched to its kind. Each kind is
// equally likely, so the game doesn't mostly ask about processing.
export function spotQuestion(index, previousKey) {
  const layer = PART_KEYS[Math.floor(Math.random() * PART_KEYS.length)];
  const pool = componentsOf(index, layer).filter((c) => c.job && c.key !== previousKey);
  const component = pool[Math.floor(Math.random() * pool.length)];
  return { component, answer: layer };
}
