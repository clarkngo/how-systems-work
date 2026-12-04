// A curated set of technologies, each with a page that shows how it works (one system
// explains it in depth), everywhere it's used, and what else you could pick instead.
// The `match` pattern ties the free-text technology names in the system files
// ("Kafka consumers", "Redis / Cassandra"…) to one page, so those files stay as written.
import { buildHash } from '../hooks/useHashRoute';

export const TECH = [
  {
    id: 'kafka',
    name: 'Kafka',
    match: /kafka/i,
    oneLine: 'A durable, distributed log. Services append events to it, and any number of other services read them, each at its own pace.',
    deepDive: 'message-queue',
    goodAt: [
      'Decoupling: the service that produces an event never waits for, or even knows about, the services that use it.',
      'Replay: events are kept for days or forever, so a new or fixed consumer can rewind and process history again.',
      'High throughput with order kept within each partition (for example, all events for one order arrive in order).',
    ],
    watchOut: [
      'Order is only guaranteed within a partition, so the partition key matters.',
      'Consumers see some messages twice after a failure, so processing must be safe to repeat.',
      'Running a cluster (brokers, replication, rebalancing) is real operational work.',
    ],
    alternatives: [
      { name: 'Amazon SQS / RabbitMQ', when: 'You want a simple job queue: each message is handled once by one worker and then gone.' },
      { name: 'Kinesis / Google Pub/Sub', when: 'You want managed streams on one cloud with less to operate.' },
      { name: 'Redis Streams', when: 'You already run Redis and the volume is modest.' },
    ],
  },
  {
    id: 'redis',
    name: 'Redis',
    match: /redis/i,
    oneLine: 'An in-memory data store: small values kept in RAM, so reads and writes take well under a millisecond.',
    deepDive: 'distributed-cache',
    goodAt: [
      'Caching hot data in front of a slower database.',
      'Counters and rate limits, using atomic increments.',
      'Sessions, presence, leaderboards and short-lived locks.',
    ],
    watchOut: [
      'Memory is limited and costly, so data needs expiry or eviction.',
      'Data can be lost in a crash unless persistence is set up, so it is rarely the source of truth.',
      'A cache can serve stale values; something must update or expire them.',
    ],
    alternatives: [
      { name: 'Memcached', when: 'You only need a plain cache of keys and values, nothing more.' },
      { name: 'DynamoDB / Cassandra', when: 'The data must survive and will outgrow RAM.' },
      { name: 'In-process cache', when: 'Each server can keep its own copy of small, rarely changing data.' },
    ],
  },
  {
    id: 'postgres',
    name: 'Postgres',
    match: /postgres|pgvector/i,
    oneLine: 'A relational database: tables, SQL and transactions that keep data correct even when many changes happen at once.',
    deepDive: 'ledger',
    goodAt: [
      'The source of truth for orders, accounts and money.',
      'Transactions and constraints: all of a change happens, or none of it.',
      'Flexible queries, plus extensions such as pgvector for AI search.',
    ],
    watchOut: [
      'One primary takes all writes, so very high write volumes need sharding or a different store.',
      'Missing indexes and long transactions slow everything else down.',
    ],
    alternatives: [
      { name: 'MySQL', when: 'Much the same job; common in large web companies.' },
      { name: 'Cassandra / DynamoDB', when: 'Huge write volumes across regions, with simple lookups and no joins.' },
      { name: 'Spanner / CockroachDB', when: 'You need SQL transactions spread across regions.' },
    ],
  },
  {
    id: 's3',
    name: 'S3 (object storage)',
    match: /\bs3\b|\bgcs\b|object storage/i,
    oneLine: 'Object storage: practically unlimited, cheap and very durable storage for files, reached over HTTP.',
    deepDive: 'object-storage',
    goodAt: [
      'Images, video, documents, backups and model weights.',
      'Data lake files (such as Parquet) that many engines query.',
      'Durability: copies are kept across several data centres.',
    ],
    watchOut: [
      'It is not a file system or database: no partial updates, and each request takes tens of milliseconds.',
      'Request and download (egress) costs add up at scale.',
    ],
    alternatives: [
      { name: 'Google Cloud Storage / Azure Blob', when: 'The same idea on another cloud.' },
      { name: 'Block storage (EBS, disks)', when: 'One machine needs a fast disk.' },
      { name: 'A CDN in front', when: 'Users all over the world download the same files.' },
    ],
  },
  {
    id: 'elasticsearch',
    name: 'Elasticsearch / OpenSearch',
    match: /elasticsearch|opensearch/i,
    oneLine: 'A search engine: it builds an index of every word, so text searches with filters and ranking come back in milliseconds.',
    deepDive: 'product-search',
    goodAt: ['Full-text search with typo tolerance, filters and facets.', 'Searching logs and events.', 'Hybrid search: keywords plus vector similarity.'],
    watchOut: [
      'It is a copy, not the source of truth: it is rebuilt from the database.',
      'New writes show up after a short delay (about a second).',
      'Clusters need care: shard sizes, memory, reindexing.',
    ],
    alternatives: [
      { name: 'Postgres full-text search', when: 'A small catalogue that already lives in Postgres.' },
      { name: 'Algolia / Typesense', when: 'You want hosted search running quickly.' },
      { name: 'A vector database', when: 'You search by meaning rather than by words.' },
    ],
  },
  {
    id: 'flink',
    name: 'Flink',
    match: /flink/i,
    oneLine: 'A stream processor: it runs continuous calculations over events as they arrive, keeping state and producing exactly-once results.',
    deepDive: 'clickstream-analytics',
    goodAt: [
      'Real-time totals, such as counts per minute or per user.',
      'Features for fraud detection and recommendations, kept fresh within seconds.',
      'Joining streams and handling events that arrive late.',
    ],
    watchOut: ['Stateful jobs need checkpoints and careful upgrades.', 'More to run and tune than a simple consumer.'],
    alternatives: [
      { name: 'Kafka Streams', when: 'A library inside your own service, when everything is in Kafka.' },
      { name: 'Spark Structured Streaming', when: 'Batch and streaming share code, and a few seconds of delay is fine.' },
      { name: 'Plain consumers', when: 'Each event is handled on its own, with no state to keep.' },
    ],
  },
  {
    id: 'spark',
    name: 'Spark',
    match: /\bspark\b/i,
    oneLine: 'A batch engine: it splits big data jobs across many machines, for example a nightly job over terabytes.',
    deepDive: 'data-lakehouse',
    goodAt: ['Transforming and cleaning large datasets (ETL).', 'Building training data for machine learning.', 'Large joins and SQL over the data lake.'],
    watchOut: ['Results take minutes to hours.', 'Moving data between machines (shuffles) is the main cost.', 'Overkill for data that fits on one machine.'],
    alternatives: [
      { name: 'A SQL warehouse (BigQuery, Snowflake)', when: 'SQL is enough and you want it managed.' },
      { name: 'Flink', when: 'You need results in seconds, not hours.' },
      { name: 'DuckDB / pandas', when: 'The data fits on one machine.' },
    ],
  },
  {
    id: 'cassandra',
    name: 'Cassandra',
    match: /cassandra|scylla/i,
    oneLine: 'A wide-column database spread across many machines and regions, built for huge write volumes and staying up when machines fail.',
    deepDive: 'chat-messaging',
    goodAt: ['Data that is mostly appended: messages, events, trip history.', 'Fast lookups by a known key.', 'Running in several regions at once.'],
    watchOut: [
      'Tables are designed around each query; there are no joins.',
      'Reads can briefly miss the latest write unless you ask for stronger consistency.',
      'Deletes leave markers (tombstones) that slow reads if not managed.',
    ],
    alternatives: [
      { name: 'DynamoDB', when: 'The managed equivalent on AWS.' },
      { name: 'Postgres', when: 'You need joins or transactions and the data fits one primary.' },
      { name: 'ScyllaDB', when: 'Cassandra-compatible, with more speed per machine.' },
    ],
  },
  {
    id: 'clickhouse',
    name: 'ClickHouse',
    match: /clickhouse/i,
    oneLine: 'A column-oriented analytics database: it scans billions of rows to answer "how many, how much" questions in under a second.',
    deepDive: 'clickstream-analytics',
    goodAt: ['Dashboards and usage analytics.', 'Metering for billing.', 'Storing and querying logs and events.'],
    watchOut: ['Not for updating single rows or for transactions.', 'Inserts work best in batches.'],
    alternatives: [
      { name: 'Druid / Pinot', when: 'Analytics shown to many users at once, in real time.' },
      { name: 'A warehouse (BigQuery, Snowflake)', when: 'Managed, ad hoc analysis where a few seconds is fine.' },
      { name: 'Postgres', when: 'The volumes are small.' },
    ],
  },
  {
    id: 'cdn',
    name: 'CDN',
    match: /\bcdn\b|cloudfront|akamai|fastly|open connect/i,
    oneLine: 'A network of servers close to users that keep copies of content, so most requests never travel to your own servers.',
    deepDive: 'cdn',
    goodAt: ['Images, video and static files.', 'Absorbing traffic spikes.', 'TLS and attack protection at the edge.'],
    watchOut: ['Content can be stale until it expires or is purged.', 'Personalised responses cannot simply be cached for everyone.'],
    alternatives: [
      { name: 'A cache in front of your servers (Varnish)', when: 'Users are mostly in one region.' },
      { name: 'Edge functions (Cloudflare Workers)', when: 'You also need to run code close to users.' },
      { name: 'No CDN', when: 'A small, local audience.' },
    ],
  },
  {
    id: 'kubernetes',
    name: 'Kubernetes',
    match: /kubernetes|\bk8s\b/i,
    oneLine: 'A platform that runs containers across a cluster: it places them on machines, restarts them when they fail, and rolls out new versions.',
    deepDive: 'kubernetes-deploy',
    goodAt: ['Running many services on shared machines.', 'Rolling deploys and automatic restarts.', 'Scaling services up and down with load.'],
    watchOut: ['A steep learning curve and many moving parts.', 'Overkill for one small app.'],
    alternatives: [
      { name: 'Managed containers (Cloud Run, ECS / Fargate)', when: 'You want containers without running a cluster.' },
      { name: 'Virtual machines with autoscaling', when: 'A few services that change rarely.' },
      { name: 'Serverless functions', when: 'Short tasks triggered by events.' },
    ],
  },
  {
    id: 'websocket',
    name: 'WebSocket',
    match: /websocket/i,
    oneLine: 'A connection that stays open, so the server can send messages the moment something happens instead of the client asking again and again.',
    deepDive: 'chat-messaging',
    goodAt: ['Chat and live notifications inside the app.', 'Live locations and dashboards.', 'Collaborative editing.'],
    watchOut: [
      'Every open connection uses server memory.',
      'The system must track which server holds each user.',
      'Clients drop and reconnect, so messages must be resumable.',
    ],
    alternatives: [
      { name: 'Server-Sent Events', when: 'Only the server sends; simpler and works over plain HTTP.' },
      { name: 'Push notifications (APNs / FCM)', when: 'The app is closed.' },
      { name: 'MQTT', when: 'Devices on poor networks.' },
    ],
  },
];

export const techById = Object.fromEntries(TECH.map((t) => [t.id, t]));

// The page for a free-text technology name, if it has one.
export const techFor = (name) => TECH.find((t) => t.match.test(name)) ?? null;

// Every component using a technology (by its technologies or its name), with what flows in and out.
export function usesOf(index, tech) {
  return index.flatMap((sys) => {
    const label = new Map(sys.nodes.map((n) => [n.id, n.label]));
    return sys.nodes
      .filter((n) => tech.match.test(n.label) || n.tech.some((t) => tech.match.test(t)))
      .map((n) => ({
        key: `${sys.id}/${n.id}`,
        systemId: sys.id,
        system: sys.title,
        label: n.label,
        layer: n.layer,
        job: n.job,
        matched: n.tech.filter((t) => tech.match.test(t)),
        href: buildHash({ id: sys.id, node: n.id }),
        flows: [
          ...(sys.links ?? []).filter(([, to]) => to === n.id).map(([from, , payload]) => ({ dir: 'in', peer: label.get(from), payload })),
          ...(sys.links ?? []).filter(([from]) => from === n.id).map(([, to, payload]) => ({ dir: 'out', peer: label.get(to), payload })),
        ],
      }));
  });
}
