// Designs that repeat across the systems. Each pattern page explains the idea once and
// then lists every system that uses it, found by `match` over each component's text at
// build time (scripts/build-search-index.mjs). `seeIt` is the system that shows it best.
// Dependency-free so the index script can import it.
export const PATTERNS = [
  {
    id: 'cache',
    name: 'A cache in front',
    oneLine: 'Keep a fast copy of popular data close by, and only go to the slow original when the copy is missing.',
    problem: 'The database is the slowest, most expensive part to scale, and most requests ask for the same few things.',
    how: [
      'Look in the cache first. If the answer is there (a hit), return it.',
      'On a miss, read the database, return the answer, and store a copy in the cache.',
      'Give each copy an expiry time, or remove it when the data changes, so it is never stale for long.',
    ],
    watchOut: ['Copies can be out of date until they expire.', 'If the cache empties, every request hits the database at once.'],
    terms: ['cache', 'ttl', 'hot-key'],
    match: /\bcach(?:e|es|ed|ing)\b/i,
    seeIt: 'url-shortener',
  },
  {
    id: 'queue',
    name: 'A queue in between',
    oneLine: 'Write the work down in a queue, answer straight away, and let workers do it at their own pace.',
    problem: 'Bursts of work arrive faster than the slow part (an email provider, a GPU, a warehouse) can handle them.',
    how: [
      'The fast side adds a job to the queue and returns at once.',
      'Workers take jobs off the queue as fast as the slow side allows.',
      'A job is only removed once a worker confirms it is done, so a crash does not lose it.',
    ],
    watchOut: ['Work happens later, so the user may not see the result at once.', 'A job can be handed out twice after a crash, so handling it must be safe to repeat.'],
    terms: ['queue', 'ack', 'dlq'],
    match: /\bqueue[sd]?\b|\benqueue/i,
    seeIt: 'notifications',
  },
  {
    id: 'retry',
    name: 'Retry with backoff',
    oneLine: 'When a call fails for a passing reason, try again, waiting a little longer each time.',
    problem: 'Networks drop requests and services restart. Most failures go away if you simply try again.',
    how: [
      'Retry only errors that may pass (timeouts, "busy"), not ones that never will (bad input).',
      'Wait longer before each try (1 s, 2 s, 4 s…), plus a random extra so clients don’t retry in sync.',
      'Give up after a few tries and set the work aside for a person or a later job.',
    ],
    watchOut: ['Retries multiply the load on a service that is already struggling.', 'The same request may arrive twice, so the receiver must handle duplicates.'],
    terms: ['retry', 'backoff', 'jitter'],
    match: /\bretr(?:y|ies|ied|ying)\b|\bbackoff\b/i,
    seeIt: 'job-scheduler',
  },
  {
    id: 'idempotency',
    name: 'Safe to repeat (idempotency)',
    oneLine: 'Give each request a unique key, so doing it twice has the same effect as doing it once.',
    problem: 'Retries, double-clicks and redelivered messages mean the same request often arrives more than once.',
    how: [
      'The sender attaches a unique key to each request (an idempotency key or message id).',
      'The receiver records each key it has handled, along with its result.',
      'If a key comes back, the receiver returns the stored result instead of doing the work again.',
    ],
    watchOut: ['Keys must be kept for at least as long as retries can arrive.', 'The check and the work must be saved together, or a crash can slip between them.'],
    terms: ['idempotent', 'dedupe'],
    match: /idempoten|\bdedup/i,
    seeIt: 'payment-gateway',
  },
  {
    id: 'fan-out',
    name: 'Fan-out',
    oneLine: 'One event, copied to many receivers: every follower, every device, every viewer.',
    problem: 'One post, message or video segment has to reach thousands or millions of people quickly.',
    how: [
      'On write: copy the item to every receiver’s inbox as soon as it is created, so reading is quick.',
      'On read: store it once, and gather items from everyone a person follows when they look.',
      'Large systems mix both: copy for most people, gather for accounts with huge audiences.',
    ],
    watchOut: ['One celebrity post can mean millions of writes at once.', 'Gathering on read makes every read slower.'],
    terms: ['fan-out', 'hot-key'],
    match: /fan[- ]?out/i,
    seeIt: 'news-feed',
  },
  {
    id: 'outbox',
    name: 'The outbox',
    oneLine: 'Save the change and the event announcing it in the same database transaction, then send the event afterwards.',
    problem: 'Saving an order and telling other services about it are two steps. A crash between them leaves the two out of step.',
    how: [
      'In one transaction, save the change and add an event to an outbox table.',
      'A separate process reads the outbox and publishes each event, retrying until it succeeds.',
      'Receivers ignore events they have already handled, since one may be published twice.',
    ],
    watchOut: ['Events arrive shortly after the change, not at the same instant.', 'The outbox table needs cleaning up once events are sent.'],
    terms: ['transaction', 'delivery-guarantee'],
    match: /outbox/i,
    seeIt: 'ecommerce-checkout',
  },
  {
    id: 'partition',
    name: 'Split by key',
    oneLine: 'Divide data or work into slices by a key (user, conversation, order), so many machines share it.',
    problem: 'One machine can no longer hold all the data or handle all the requests.',
    how: [
      'Pick a key that spreads the load evenly and keeps related data together.',
      'Hash the key to choose which slice (partition or shard) holds it.',
      'Each machine owns some slices. Adding machines moves slices, not single records.',
    ],
    watchOut: ['A very popular key (a hot key) overloads its one slice.', 'Questions that span many slices are slow.'],
    terms: ['partition', 'shard', 'consistent-hashing', 'hot-key'],
    match: /\bpartition(?:s|ed|ing)?\b|\bshard(?:s|ed|ing)?\b/i,
    seeIt: 'message-queue',
  },
  {
    id: 'replicas',
    name: 'Copies for safety',
    oneLine: 'Keep copies of the data on other machines, so one failure loses nothing and reads are spread out.',
    problem: 'Machines and disks fail, and one copy can only serve so many reads.',
    how: [
      'One copy (the leader) takes the writes and sends each change to the others.',
      'Reads can go to any copy, accepting that a copy may lag slightly behind.',
      'If the leader fails, a copy is promoted to take its place.',
    ],
    watchOut: ['Copies can briefly disagree.', 'Waiting for every copy to confirm makes writes slower.'],
    terms: ['replica', 'leader', 'failover', 'consistency'],
    match: /\breplica(?:s|ted|tion)?\b|\breplicat(?:e|es|ed|ing|ion)\b/i,
    seeIt: 'distributed-cache',
  },
  {
    id: 'rate-limit',
    name: 'Rate limiting',
    oneLine: 'Cap how fast each client may send requests, so no one client can overwhelm the system.',
    problem: 'A buggy script, a scraper or an attacker sends far more requests than any real user would.',
    how: [
      'Count each client’s requests in a shared, fast store.',
      'Over the limit, answer "429 Too Many Requests" with how long to wait.',
      'A token bucket allows short bursts while holding the average rate.',
    ],
    watchOut: ['Limits set too low block real users.', 'The counter store is itself on every request’s path.'],
    terms: ['rate-limit', 'token-bucket', 'quota'],
    match: /\brate[- ]limit/i,
    seeIt: 'api-rate-limiter',
  },
  {
    id: 'normalise-key',
    name: 'Normalise the key',
    oneLine: 'Before you look something up or store it, rewrite its key into one standard form, so things that are the same also look the same.',
    problem: 'The same thing can be written many ways: a link ending a=1&b=2 or b=2&a=1, "Shoes" and "shoes ", the same settings saved in a different order. Each spelling gets its own cache entry or record, so the cache misses, memory fills with copies, and duplicates slip through.',
    how: [
      'Decide what makes two requests the same thing, and what makes them different.',
      'Rewrite every key into one form before using it: sort the parts, lowercase and trim text, and drop parts that never change the answer, like tracking tags and session ids.',
      'Use that one form everywhere the key appears: the cache, the duplicate check, and the database.',
    ],
    watchOut: [
      'Normalise too much and different things share a key: someone gets the wrong page, or another person’s data.',
      'Every writer and reader must apply the same rules, or they stop finding each other’s entries.',
    ],
    story: {
      title: '720 orders, one state',
      text: [
        'A test tool played every path through a branching story, and remembered each state it had seen so it never explored the same one twice. The key was the state written out as text, in the order things had happened.',
        'So a player who checked the dashboard and then the logs, and one who checked the logs and then the dashboard, got two different keys for the same state. With six checks there are 720 orders. The tool ran out of 8 GB of memory.',
        'Sorting the parts before building the key cut 3.65 million states to 168,000, 4½ minutes to 6 seconds, and 8 GB to a third of one. It was safe because nothing in the story cared about the order of those checks.',
      ],
    },
    terms: ['cache', 'dedupe', 'hash'],
    match: /\bbuilds cache keys|\bcache key includes|\bnormali[sz](?:e|es|ed|ing) (?:and strip|the query|urls|every scanner)|\bcanonical[_ ](?:id|customer)/i,
    seeIt: 'cdn',
  },
];

export const patternById = Object.fromEntries(PATTERNS.map((p) => [p.id, p]));

// The components of one system whose text mentions each pattern: { patternId: [nodeId…] }.
export function patternsIn(system) {
  const found = {};
  for (const p of PATTERNS) {
    const nodes = system.nodes
      .filter((n) => {
        const d = n.data;
        const text = [d.label, ...(d.responsibilities ?? []), ...(d.failureModes ?? []).flatMap((f) => [f.scenario, f.impact, f.mitigation])].join(' ');
        return p.match.test(text);
      })
      .map((n) => n.id);
    if (nodes.length) found[p.id] = nodes;
  }
  return found;
}
