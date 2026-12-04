// The learning path: 16 of the systems in an order where each adds only a few new
// ideas to what came before. `ideas` are glossary ids the system uses (checked against
// the system files), shown as "new here". The first system of chapters 1–4 are the
// welcome page's starters.
export const PATH = [
  {
    id: 'basics',
    title: 'Ask, store, answer',
    blurb: 'A request comes in, data is looked up, an answer goes back. Then: making that fast.',
    systems: [
      { id: 'url-shortener', why: 'The smallest real system: save a link, look it up on every click, and keep the lookups fast.', ideas: ['api', 'cache', 'rate-limit', 'p99'] },
      { id: 'dns-resolution', why: 'Before any request, a name becomes an address. Caching again, now with expiry times.', ideas: ['dns', 'ttl'] },
      { id: 'cdn', why: 'Copies of content kept close to users, so most requests never reach your servers.', ideas: ['cdn', 'tls'] },
      { id: 'load-balancer', why: 'One server is not enough. How requests are shared between many of them.', ideas: ['load-balancer', 'autoscaling'] },
    ],
  },
  {
    id: 'later',
    title: 'Work that happens later',
    blurb: 'Not everything has to finish before you answer. Queues, workers and retries.',
    systems: [
      { id: 'notifications', why: 'Put the work in a queue, answer at once, and let workers send it at a steady pace.', ideas: ['queue', 'retry', 'backoff', 'webhook'] },
      { id: 'job-scheduler', why: 'Jobs that run on a timetable, and making sure each runs once even when machines die.', ideas: ['lease', 'heartbeat'] },
    ],
  },
  {
    id: 'money',
    title: 'Getting money right',
    blurb: 'When a mistake costs real money: no double charges, no lost orders.',
    systems: [
      { id: 'ecommerce-checkout', why: 'Several services must all succeed, or all be undone, while the customer waits.', ideas: ['idempotent', 'saga', 'transaction'] },
      { id: 'payment-gateway', why: 'Talking to banks that are slow or down, without charging anyone twice.', ideas: ['circuit-breaker'] },
      { id: 'ledger', why: 'Every movement of money recorded twice, so the books always balance.', ideas: ['consistency'] },
    ],
  },
  {
    id: 'scale',
    title: 'Live, and at scale',
    blurb: 'Millions of users at once: open connections, splitting data, copies everywhere.',
    systems: [
      { id: 'chat-messaging', why: 'Messages pushed the moment they are sent, over connections that stay open.', ideas: ['websocket', 'ack', 'partition'] },
      { id: 'news-feed', why: 'One post, millions of feeds: copy it out ahead of time, or gather it when asked?', ideas: ['fan-out', 'hot-key'] },
      { id: 'distributed-cache', why: 'The cache from chapter 1, now split across many machines and kept alive through failures.', ideas: ['shard', 'consistent-hashing', 'replica', 'failover'] },
      { id: 'message-queue', why: 'The queue from chapter 2, as a durable log many services read at their own pace.', ideas: ['offset', 'leader', 'delivery-guarantee'] },
    ],
  },
  {
    id: 'data',
    title: 'Data and AI',
    blurb: 'Moving data between systems, counting it as it streams, and searching by meaning.',
    systems: [
      { id: 'cdc-replication', why: "Copying every change out of a database as it happens, from the database's own log.", ideas: ['cdc', 'wal', 'tombstone'] },
      { id: 'clickstream-analytics', why: 'Counting millions of events per second and surviving crashes halfway through.', ideas: ['checkpoint'] },
      { id: 'rag-ai', why: 'An AI assistant that looks things up in your documents before it answers.', ideas: ['embedding', 'chunk', 'ann', 'rerank'] },
    ],
  },
];

export const PATH_SYSTEMS = PATH.flatMap((chapter, c) => chapter.systems.map((s) => ({ ...s, chapter: c })));

// The first system on the path not fully learned, given learnProgress and each system's size.
export function nextOnPath(progress, sizeOf, after) {
  const order = after ? PATH_SYSTEMS.slice(PATH_SYSTEMS.findIndex((s) => s.id === after) + 1) : PATH_SYSTEMS;
  return order.find((s) => (progress[s.id] ?? []).length < (sizeOf(s.id) ?? Infinity)) ?? null;
}
