// Learn mode: meet a system one component at a time, starting where requests come in
// and growing outward to each neighbour, with a short check before a component counts
// as learned. Questions are built from data every system already has (payloads on
// connections, responsibilities, criticality), so every system gets Learn mode for free.
import { EFFECT_TEXT } from './breakage';

const labelOf = (system, id) => system.nodes.find((n) => n.id === id).data.label;
const shuffle = (items) => {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const firstStep = (edge) => Math.min(...(edge.data.steps?.length ? edge.data.steps : [Infinity]));

// Where a request enters: the source of the first walkthrough step's first connection.
export function startNode(system) {
  const edges = [...system.edges].sort((a, b) => firstStep(a) - firstStep(b));
  return edges[0]?.source ?? system.nodes[0].id;
}

// Neighbours in either direction, earliest walkthrough step first.
function neighbours(system, id) {
  return system.edges
    .filter((e) => e.source === id || e.target === id)
    .sort((a, b) => firstStep(a) - firstStep(b))
    .map((e) => (e.source === id ? e.target : e.source));
}

// The learning order: breadth-first from the entry point, so each component is met
// right after one it connects to. Anything unconnected goes last.
export function learningOrder(system) {
  const order = [startNode(system)];
  for (let i = 0; i < order.length; i += 1) {
    for (const n of neighbours(system, order[i])) if (!order.includes(n)) order.push(n);
  }
  for (const n of system.nodes) if (!order.includes(n.id)) order.push(n.id);
  return order;
}

// Unlearned components one connection away from what's on screen, in learning order.
export function frontierOf(system, visible) {
  const near = new Set([...visible].flatMap((id) => neighbours(system, id)).filter((id) => !visible.has(id)));
  return learningOrder(system).filter((id) => near.has(id));
}

// The component to study next: the first one in learning order that touches something
// already learned (or the entry point when starting out).
export function nextUp(system, learned) {
  const order = learningOrder(system).filter((id) => !learned.has(id));
  if (!learned.size) return order[0] ?? null;
  return order.find((id) => neighbours(system, id).some((n) => learned.has(n))) ?? order[0] ?? null;
}

// Connections between a component and others in a set, with who sends what to whom.
export function linksBetween(system, id, others) {
  return system.edges
    .filter((e) => (e.source === id && others.has(e.target)) || (e.target === id && others.has(e.source)))
    .map((e) => ({
      id: e.id,
      dir: e.source === id ? 'out' : 'in',
      peer: e.source === id ? e.target : e.source,
      peerLabel: labelOf(system, e.source === id ? e.target : e.source),
      payload: e.data.payload,
      color: system.flows[e.data.flow].color,
      bidirectional: !!e.data.bidirectional,
    }));
}

const pick = (items) => items[Math.floor(Math.random() * items.length)];
const options = (correct, wrong) => {
  const distinct = [...new Set(wrong.filter((w) => w && w !== correct))];
  return shuffle([correct, ...shuffle(distinct).slice(0, 3)]);
};

// "What flows from the Console to Config?": ties a component to a neighbour by what they exchange.
function payloadQuestion(system, id, link) {
  const [from, to] = link.dir === 'out' ? [id, link.peer] : [link.peer, id];
  const others = system.edges.map((e) => e.data.payload).filter((p) => p !== link.payload);
  if (new Set(others).size < 2) return null;
  return {
    prompt: `What flows from ${labelOf(system, from)} to ${labelOf(system, to)}?`,
    options: options(link.payload, others),
    answer: link.payload,
    mono: true,
    explain: `${labelOf(system, from)} → ${labelOf(system, to)}: ${link.payload}.`,
  };
}

// "'definition v3' flows between the Console and which component?"
function peerQuestion(system, id, link) {
  const near = new Set([id, ...neighbours(system, id)]);
  const others = system.nodes.filter((n) => !near.has(n.id)).map((n) => n.data.label);
  if (others.length < 2) return null;
  return {
    prompt: `“${link.payload}” flows between ${labelOf(system, id)} and which component?`,
    options: options(link.peerLabel, others),
    answer: link.peerLabel,
    explain: `${labelOf(system, id)} ${link.dir === 'out' ? 'sends it to' : 'gets it from'} ${link.peerLabel}.`,
  };
}

// "What is the Console's job?": its first responsibility against other components' ones.
function roleQuestion(system, id) {
  const node = system.nodes.find((n) => n.id === id);
  const correct = node.data.responsibilities?.[0];
  const others = system.nodes.filter((n) => n.id !== id).map((n) => n.data.responsibilities?.[0]);
  if (!correct || others.filter(Boolean).length < 2) return null;
  return {
    prompt: `Which of these is ${node.data.label}'s job?`,
    options: options(correct, others),
    answer: correct,
    // A second fact instead of repeating the answer.
    explain: node.data.responsibilities[1] ? `It also: ${node.data.responsibilities[1]}` : '',
  };
}

// "If the Console goes down…": the three criticality behaviours, without their names.
function outageQuestion(system, id) {
  const node = system.nodes.find((n) => n.id === id);
  const plain = (text) => text.slice(text.indexOf(':') + 1).trim();
  const correct = plain(EFFECT_TEXT[node.data.criticality]);
  return {
    prompt: `If ${node.data.label} goes down, what happens?`,
    options: shuffle(Object.values(EFFECT_TEXT).map(plain)),
    answer: correct,
    explain: EFFECT_TEXT[node.data.criticality],
  };
}

// One check for a component. Once a neighbour is learned, ask about the connection to
// it, so each new component is tied to one already known.
export function makeQuestion(system, id, learned, previousPrompt) {
  const links = linksBetween(system, id, learned);
  const candidates = links.length
    ? links.flatMap((l) => [payloadQuestion(system, id, l), peerQuestion(system, id, l)])
    : [roleQuestion(system, id), outageQuestion(system, id)];
  const usable = candidates.filter(Boolean);
  const fresh = usable.filter((q) => q.prompt !== previousPrompt);
  return pick(fresh.length ? fresh : usable) ?? outageQuestion(system, id);
}

// ---- Progress, kept in localStorage --------------------------------------
const KEY = 'learnProgress';

export function loadProgress() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) ?? {};
  } catch {
    return {};
  }
}

export function saveProgress(progress) {
  localStorage.setItem(KEY, JSON.stringify(progress));
  return progress;
}
