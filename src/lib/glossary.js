// Plain-words definitions for the jargon the systems use. Known words are underlined
// wherever text is shown, and tapping one pops up its definition (see Glossed.jsx).
// `match` finds the word in free text; `see` is the system that shows it best.
// Dependency-free so scripts can import it too.

export const GLOSSARY = [
  // Requests and speed
  { id: 'api', term: 'API', match: /\bAPIs?\b/g, def: 'Application programming interface: the agreed way one program asks another for something, and what it gets back.', example: 'A restaurant menu: you can only order what is on it, and you know what you will get.', see: 'url-shortener' },
  { id: 'latency', term: 'Latency', match: /\blatenc(?:y|ies)\b/gi, def: 'How long one request takes, from asking to getting the answer.', example: 'How long you wait for your coffee after ordering.', see: 'live-streaming' },
  { id: 'throughput', term: 'Throughput', match: /\bthroughput\b/gi, def: 'How much work gets done per second, however long each piece takes.', example: 'How many coffees the café serves per hour.', see: 'message-queue' },
  { id: 'p99', term: 'p99 (percentile)', match: /\bp9[059]\b/gi, def: 'p99 is the time that 99% of requests beat. It shows the slow tail that an average hides.', example: 'If p99 is 2 seconds, 1 customer in 100 waits at least that long.', see: 'product-search' },
  { id: 'sla', term: 'SLA / SLO', match: /\bSL[AOI]s?\b/g, def: 'A promised target for a service, such as "99.9% of requests succeed" or "answers in under 200 ms".', example: 'A pizza place promising delivery in 30 minutes or it is free.', see: 'observability' },
  { id: 'rate-limit', term: 'Rate limit', match: /\brate[- ]limit\w*/gi, def: 'A cap on how many requests a client may make per second or minute, so one client cannot overwhelm the system.', example: 'A buffet allowing one plate per trip.', see: 'api-rate-limiter' },
  { id: 'token-bucket', term: 'Token bucket', match: /\btoken buckets?\b/gi, def: 'A way to rate-limit: each client has a bucket that refills at a steady rate. Each request spends a token; an empty bucket means wait.', example: 'An arcade card topped up with 10 credits a minute.', see: 'api-rate-limiter' },
  { id: 'quota', term: 'Quota', match: /\bquotas?\b/gi, def: 'A total allowance over a longer period, such as requests per day or storage per account.', example: 'A monthly phone data allowance.', see: 'api-rate-limiter' },

  // Copies and memory
  { id: 'cache', term: 'Cache', match: /\bcach(?:e|es|ed|ing)\b/gi, def: 'A fast copy of data kept close by, so the slow original is not fetched every time.', example: 'Keeping milk in your fridge instead of going to the shop for every cup of tea.', see: 'distributed-cache' },
  { id: 'ttl', term: 'TTL (time to live)', match: /\bTTLs?\b|\btime[- ]to[- ]live\b/g, def: 'How long a copy or record is kept before it expires and is thrown away or refreshed.', example: 'The "best before" date on food.', see: 'distributed-cache' },
  { id: 'replica', term: 'Replica / replication', match: /\breplica(?:s|tion|ted|te)?\b|\breplicat(?:e|es|ed|ing|ion)\b/gi, def: 'A copy of data kept on another machine, for safety and to spread the reading load. Keeping the copies in step is replication.', example: 'A photocopy of your passport kept in another bag.', see: 'cdc-replication' },
  { id: 'leader', term: 'Leader', match: /\bleaders?\b|\bleader election\b/gi, def: 'The one copy that accepts writes; the other copies (followers) copy from it. If it fails, a new leader is chosen.', example: 'The one person allowed to edit the team spreadsheet while others read.', see: 'message-queue' },
  { id: 'failover', term: 'Failover', match: /\bfail[- ]?overs?\b/gi, def: 'Switching to a standby automatically when the main machine or region fails.', example: "A hospital's backup generator starting in a power cut.", see: 'distributed-cache' },
  { id: 'snapshot', term: 'Snapshot', match: /\bsnapshots?\b/gi, def: 'A saved copy of data exactly as it was at one moment.', example: 'A photo of the whiteboard before it is wiped.', see: 'data-lakehouse' },
  { id: 'checkpoint', term: 'Checkpoint', match: /\bcheckpoint(?:s|ed|ing)?\b/gi, def: 'A saved point a long job can restart from after a crash, instead of starting over.', example: 'A save point in a video game.', see: 'clickstream-analytics' },
  { id: 'consistency', term: 'Consistency', match: /\b(?:strong(?:ly)? |eventual(?:ly)? )?consisten(?:t|cy)\b/gi, def: 'Whether everyone reading the data sees the latest change. Strong: always the latest. Eventual: copies catch up after a short delay.', example: 'A shared calendar that might show the old meeting time for a few seconds.', see: 'cdc-replication' },
  { id: 'tombstone', term: 'Tombstone', match: /\btombstones?\b/gi, def: 'A marker that says "this was deleted", kept so copies elsewhere learn about the delete.', example: 'A "moved away" sticker left on a letterbox.', see: 'cdc-replication' },

  // Splitting the work
  { id: 'partition', term: 'Partition', match: /\bpartition(?:s|ed|ing)?\b/gi, def: 'One slice of data or of a stream, split by a key so many machines can share the work.', example: 'Splitting the phone book A–M and N–Z between two desks.', see: 'message-queue' },
  { id: 'shard', term: 'Shard', match: /\bshard(?:s|ed|ing)?\b/gi, def: 'One piece of a database that has been split across machines; each shard holds part of the data.', example: 'Separate filing cabinets for different surnames.', see: 'distributed-cache' },
  { id: 'hot-key', term: 'Hot key / hot spot', match: /\bhot (?:keys?|spots?|partitions?|shards?)\b|\bhotspots?\b/gi, def: 'One key, shard or partition getting far more traffic than the rest, overloading the machine that holds it.', example: 'Everyone queueing at one checkout while the others stand idle.', see: 'distributed-cache' },
  { id: 'consistent-hashing', term: 'Consistent hashing', match: /\bconsistent[- ]hash(?:ing)?\b/gi, def: 'A way to spread keys across servers so adding or removing a server moves only a small share of them.', example: 'Guests around a round table: a new chair only displaces its two neighbours.', see: 'distributed-cache' },
  { id: 'hash', term: 'Hash', match: /\bhash(?:es|ed|ing)?\b/gi, def: 'A function that turns any input into a short, fixed-size fingerprint. The same input always gives the same result.', example: 'Sorting post into pigeonholes by the first letter of the surname.', see: 'distributed-cache' },
  { id: 'load-balancer', term: 'Load balancer', match: /\bload[- ]balanc\w*/gi, def: 'Spreads incoming requests across many servers and skips any that are unhealthy.', example: 'A host seating guests across all the waiters’ tables.', see: 'load-balancer' },
  { id: 'autoscaling', term: 'Autoscaling', match: /\bauto-?scal\w*/gi, def: 'Adding or removing machines automatically as traffic rises and falls.', example: 'Opening more checkouts when the queue gets long.', see: 'kubernetes-deploy' },

  // Messages
  { id: 'queue', term: 'Queue', match: /\bqueue(?:s|d)?\b/gi, def: 'A waiting line for work: producers add items, and workers take them off and handle them at their own pace.', example: 'Order tickets lined up on the kitchen rail.', see: 'message-queue' },
  { id: 'fan-out', term: 'Fan-out', match: /\bfan[- ]?out\b/gi, def: 'Sending one thing to many places at once.', example: "One post copied into every follower's feed.", see: 'news-feed' },
  { id: 'webhook', term: 'Webhook', match: /\bwebhooks?\b/gi, def: 'A call a service makes to your server when something happens, instead of you checking again and again.', example: 'The shop texting you when your order ships, rather than you refreshing the website.', see: 'payment-gateway' },
  { id: 'ack', term: 'Ack', match: /\back(?:s|ed)?\b|\backnowledg\w*/gi, def: 'Acknowledgement: a reply saying "got it", so the sender knows it can stop retrying.', example: 'Signing for a parcel.', see: 'message-queue' },
  { id: 'offset', term: 'Offset', match: /\boffsets?\b/gi, def: 'A position in a log: how far a reader has got, so it can carry on from there after a restart.', example: 'A bookmark.', see: 'message-queue' },
  { id: 'dlq', term: 'Dead-letter queue', match: /\bdead[- ]letter(?: queues?| topics?)?\b|\bDLQs?\b/gi, def: 'Where messages go after failing too many times, so they stop blocking the rest and someone can look at them.', example: "The post office's undeliverable-mail room.", see: 'message-queue' },
  { id: 'delivery-guarantee', term: 'At-least-once / exactly-once', match: /\b(?:exactly|at[- ]least|at[- ]most)[- ]once\b/gi, def: 'Delivery promises. At-least-once may repeat a message; at-most-once may lose one; exactly-once means each takes effect once (usually at-least-once plus deduplication).', example: 'A courier who might deliver twice, might skip, or always delivers exactly one parcel.', see: 'message-queue' },

  // When things fail
  { id: 'retry', term: 'Retry', match: /\bretr(?:y|ies|ied|ying)\b/gi, def: 'Trying a failed request again, usually after a short wait, because many failures are temporary.', example: 'Redialling when the line is busy.', see: 'message-queue' },
  { id: 'backoff', term: 'Backoff', match: /\b(?:exponential )?back-?off\b/gi, def: 'Waiting longer between each retry (1 s, 2 s, 4 s…) so a struggling service has room to recover.', example: 'Knocking again, but waiting a bit longer each time nobody answers.', see: 'email-delivery' },
  { id: 'jitter', term: 'Jitter', match: /\bjitter(?:ed)?\b/gi, def: "A small random amount added to waiting times, so thousands of clients don't all retry at the same instant.", example: 'Staggering school home time so the corridor does not jam.', see: 'distributed-cache' },
  { id: 'idempotent', term: 'Idempotent', match: /\bidempoten(?:t|cy)\b/gi, def: 'Safe to repeat: doing it twice has the same effect as doing it once. Systems attach an idempotency key to spot repeats.', example: 'Pressing the lift button twice still calls one lift.', see: 'payment-gateway' },
  { id: 'dedupe', term: 'Deduplication', match: /\bde-?dup\w*/gi, def: 'Spotting and dropping extra copies of the same message or record.', example: 'Binning the second copy of a letter you already read.', see: 'notifications' },
  { id: 'circuit-breaker', term: 'Circuit breaker', match: /\bcircuit[- ]breakers?\b/gi, def: "Stops calling a failing service for a while and fails fast instead, so one outage doesn't drag everything else down.", example: 'A fuse that trips to protect the rest of the house.', see: 'payment-gateway' },
  { id: 'heartbeat', term: 'Heartbeat', match: /\bheartbeats?\b/gi, def: 'A small "I\'m alive" signal sent regularly; when it stops, others assume the sender is down.', example: 'A night watchman checking in by radio every hour.', see: 'job-scheduler' },
  { id: 'lease', term: 'Lease', match: /\bleas(?:e|es|ed)\b/gi, def: 'A lock that expires by itself, so if its holder crashes the work is not stuck forever.', example: 'Hiring a bike for an hour: if you vanish, it goes back to the rack.', see: 'job-scheduler' },
  { id: 'lock', term: 'Lock', match: /\block(?:s|ed|ing)?\b/gi, def: 'A way to make sure only one worker changes something at a time.', example: 'The "engaged" sign on a toilet door.', see: 'ecommerce-checkout' },

  // Changing data safely
  { id: 'transaction', term: 'Transaction', match: /\btransactions?\b/gi, def: 'In databases: a group of changes that all succeed or all fail together, never half-done. (In payments it can also just mean a purchase.)', example: 'A bank transfer: money leaves one account only if it arrives in the other.', see: 'ledger' },
  { id: 'saga', term: 'Saga', match: /\bsagas?\b/gi, def: 'A multi-step process across services where each step has an undo step, used when one transaction cannot cover everything.', example: 'Booking a trip: if the hotel fails, cancel the flight you already booked.', see: 'ecommerce-checkout' },
  { id: 'upsert', term: 'Upsert', match: /\bupsert(?:s|ed)?\b/gi, def: 'Insert or update in one step: add the record if it is new, update it if it already exists.', example: 'Writing a contact into your phone: new name adds, existing name updates.', see: 'data-lakehouse' },
  { id: 'schema', term: 'Schema', match: /\bschemas?\b/gi, def: 'The agreed shape of data: which fields exist and what type each one is.', example: 'The boxes printed on a paper form.', see: 'cdc-replication' },
  { id: 'index', term: 'Index', match: /\bindex(?:es|ed|ing)?\b/gi, def: 'A lookup structure that finds data without scanning everything.', example: 'The index at the back of a book.', see: 'product-search' },
  { id: 'wal', term: 'WAL (write-ahead log)', match: /\bWAL\b|\bwrite-ahead log\b/g, def: 'A database writes each change to an append-only log before applying it, so it can recover after a crash.', example: 'A cashier noting each sale in a notebook before touching the till.', see: 'cdc-replication' },
  { id: 'cdc', term: 'CDC (change data capture)', match: /\bCDC\b|\bchange data capture\b/gi, def: "Streaming every change a database makes to other systems, by reading the database's own log.", example: 'A newsagent forwarding every new edition to subscribers as it arrives.', see: 'cdc-replication' },

  // Shipping software
  { id: 'canary', term: 'Canary release', match: /\bcanar(?:y|ies)\b/gi, def: 'Releasing a new version to a small share of traffic first, and widening it only if nothing breaks.', example: 'Tasting a spoonful before serving the whole pot.', see: 'ci-cd' },
  { id: 'rollback', term: 'Rollback', match: /\broll[- ]?backs?\b|\brolled back\b/gi, def: 'Undoing a change and going back to the previous version.', example: "Restoring yesterday's version of a document.", see: 'ci-cd' },
  { id: 'trace', term: 'Trace', match: /\btraces?\b|\btracing\b/gi, def: "A record of one request's journey through every service, made of timed steps called spans.", example: 'A parcel tracking page showing every depot it passed through.', see: 'observability' },

  // The web and security
  { id: 'cdn', term: 'CDN', match: /\bCDNs?\b/g, def: 'Content delivery network: servers close to users that keep copies of content, so most requests never reach your own servers.', example: 'Corner shops stocking popular items so nobody drives to the warehouse.', see: 'cdn', tech: 'cdn' },
  { id: 'dns', term: 'DNS', match: /\bDNS\b/g, def: "The internet's phone book: turns names like example.com into the addresses of servers.", example: 'Looking up a friend’s number by their name.', see: 'dns-resolution' },
  { id: 'tls', term: 'TLS', match: /\bm?TLS\b/g, def: 'The encryption behind https: it keeps data private on the way and proves the server is who it says. mTLS checks both sides.', example: 'A sealed envelope with a signature you can check.', see: 'cdn' },
  { id: 'jwt', term: 'JWT', match: /\bJWTs?\b/g, def: 'JSON Web Token: a signed pass saying who you are, which any server can check without asking the login service.', example: 'A wristband at a festival.', see: 'auth-flow' },
  { id: 'oauth', term: 'OAuth / OIDC', match: /\bOAuth(?: ?2(?:\.0)?)?\b|\bOIDC\b|\bOpenID Connect\b/g, def: 'Standards for logging in with another account and letting apps act for you without handing over your password.', example: 'Showing ID at reception and getting a visitor badge.', see: 'auth-flow' },
  { id: 'kms', term: 'KMS', match: /\bKMS\b/g, def: 'Key management service: keeps encryption keys safe and does the encrypting for you, so keys never sit in app code.', example: 'A bank vault that seals envelopes for you without ever handing out the key.', see: 'secrets-management' },
  { id: 'websocket', term: 'WebSocket', match: /\bWebSockets?\b/gi, def: 'A connection that stays open, so the server can send messages the moment something happens.', example: 'An open phone line instead of calling back every minute.', see: 'chat-messaging', tech: 'websocket' },

  // AI and search
  { id: 'embedding', term: 'Embedding', match: /\bembeddings?\b/gi, def: 'A list of numbers that captures the meaning of text or images, so similar things end up close together.', example: 'A map of words where "cat" sits right next to "kitten".', see: 'rag-ai' },
  { id: 'ann', term: 'Nearest-neighbour search', match: /\bANN\b|\b(?:approximate )?nearest[- ]neighbou?rs?\b/g, def: 'Quickly finds the stored embeddings closest to a query; "approximate" (ANN) trades a little accuracy for a lot of speed.', example: 'Finding the songs most like the one you are playing.', see: 'rag-ai' },
  { id: 'chunk', term: 'Chunk', match: /\bchunk(?:s|ed|ing)?\b/gi, def: 'A small piece of a long document, cut so it can be embedded and found on its own.', example: 'Cutting a textbook into index cards.', see: 'rag-ai' },
  { id: 'rerank', term: 'Re-rank', match: /\bre-?rank(?:s|ed|ing|er|ers)?\b/gi, def: 'A second, slower pass that puts the top results in a better order.', example: 'Shortlisting 50 CVs quickly, then reading the top 10 carefully.', see: 'rag-ai' },
  { id: 'geohash', term: 'Geohash / map cells', match: /\bgeohash(?:es|ing)?\b|\bH3\b|\bS2 cells?\b/g, def: 'Splitting the map into numbered cells, so "what is nearby" becomes a quick look at neighbouring cells.', example: 'Grid squares on a paper map.', see: 'proximity-search' },
];

export const glossaryById = Object.fromEntries(GLOSSARY.map((g) => [g.id, g]));

// Where each known term appears in a piece of text: [{ start, end, id }], earliest
// first, longer match winning a tie, no overlaps.
const cache = new Map();
export function findTerms(text) {
  if (!text) return [];
  if (cache.has(text)) return cache.get(text);
  const hits = [];
  for (const g of GLOSSARY) {
    g.match.lastIndex = 0;
    for (const m of text.matchAll(g.match)) hits.push({ start: m.index, end: m.index + m[0].length, id: g.id });
  }
  hits.sort((a, b) => a.start - b.start || b.end - a.end);
  const out = [];
  for (const h of hits) if (!out.length || h.start >= out.at(-1).end) out.push(h);
  if (cache.size > 2000) cache.clear();
  cache.set(text, out);
  return out;
}
