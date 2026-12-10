// Study tracks: a set of systems in order for one goal, such as preparing for a kind of
// job. Same shape as the learning path's chapters, but each system says which skills it
// covers instead of which glossary words it introduces. Open one at #/track/<id>.
export const TRACKS = [
  {
    id: 'security-engineering',
    title: 'Engineering systems & security',
    blurb:
      'For engineers who keep a whole company’s code secure and its developers productive: finding vulnerable code, fixing it across thousands of repositories with bots and AI agents, and running those services on call.',
    chapters: [
      {
        id: 'source',
        title: 'Where vulnerable code comes from',
        blurb: 'Most code you ship is other people’s. Keep what goes in trustworthy, and keep it up to date.',
        systems: [
          {
            id: 'supply-chain',
            why: 'Vetted dependencies, isolated builds, signed artifacts with a parts list, and checks before deploy.',
            skills: ['Integrity checking', 'Certificates & signing', 'Isolation', 'Defense in depth'],
          },
          {
            id: 'secret-scanning',
            why: 'Stop credentials at push time, find the ones already in history, and revoke them before they are used.',
            skills: ['Security guardrails', 'Credential hygiene', 'Incident response'],
          },
          {
            id: 'dependency-updates',
            why: 'A bot that bumps vulnerable packages across thousands of repositories with safe, reviewable pull requests.',
            skills: ['Updating components', 'High-quality pull requests', 'Working at scale'],
          },
        ],
      },
      {
        id: 'fix',
        title: 'Fixing it across the fleet',
        blurb: 'Millions of findings become a short, ranked list per team, and automation does as much of the fixing as it safely can.',
        systems: [
          {
            id: 'vuln-remediation',
            why: 'Deduplicate findings, route them to owners, rank by real risk, fix in campaigns, and track the KPIs.',
            skills: ['Remediations & policies', 'Security KPIs', 'Prioritizing with data'],
          },
          {
            id: 'policy-guardrails',
            why: 'Security rules as code, checked on every repository and rolled out from audit to enforce.',
            skills: ['New policies', 'Security guardrails', 'Compliance KPIs'],
          },
          {
            id: 'ai-fix-agent',
            why: 'An agent that writes a code fix, proves it in a sandbox, and is measured before anyone trusts it.',
            skills: ['Building agents', 'Evaluating agents', 'Sandboxing'],
          },
        ],
      },
      {
        id: 'platform',
        title: 'The platform underneath',
        blurb: 'What every fix depends on: pipelines, agents in general, experiments, secrets and permissions.',
        systems: [
          { id: 'ci-cd', why: 'Every fix pull request is built and tested before it merges, then rolled out safely.', skills: ['Build & release', 'Guardrails in the pipeline'] },
          { id: 'ai-agent', why: 'The general shape of an agent: a planning loop, tools, memory and guardrails.', skills: ['Agent design', 'Tool use'] },
          { id: 'sandbox-execution', why: 'Where agents and fork builds run code nobody has reviewed, without risking anything else.', skills: ['Isolation', 'Defense in depth', 'Sandboxing'] },
          { id: 'ab-testing', why: 'How to show that a change, a policy or an agent actually made things better.', skills: ['Measuring effectiveness', 'Analyzing data'] },
          { id: 'secrets-management', why: 'Keys, certificates and short-lived credentials, and rotating them without outages.', skills: ['Certificates', 'Credential hygiene'] },
          { id: 'pki', why: 'How services prove who they are: certificate authorities, short-lived certificates, mutual TLS and revocation.', skills: ['Certificates', 'Integrity checking'] },
          { id: 'authorization', why: 'Least privilege for people and for bots that can write to thousands of repositories.', skills: ['Access control', 'Threat modeling'] },
        ],
      },
      {
        id: 'data',
        title: 'Where the data lives',
        blurb: 'Every one of these services stores findings, campaigns and state somewhere: know both kinds of database.',
        systems: [
          { id: 'relational-db', why: 'Transactions, indexes, the write-ahead log and replicas: what an RDBMS does under your queries.', skills: ['RDBMS', 'Query performance'] },
          { id: 'kv-store', why: 'Partitioning, replication and tunable consistency: how NoSQL stores stay up at scale.', skills: ['NoSQL', 'Trade-offs at scale'] },
        ],
      },
      {
        id: 'scale',
        title: 'Running it at scale',
        blurb: 'One fix, thousands of repositories: background jobs, rate limits, and gradual rollouts.',
        systems: [
          { id: 'job-scheduler', why: 'Fanning a campaign out into thousands of jobs that each run once, even when machines fail.', skills: ['Scalable services', 'Retries'] },
          { id: 'code-search', why: 'Finding every call site of a vulnerable API across all repositories in seconds.', skills: ['Indexing at scale', 'Scoping a fix campaign'] },
          { id: 'distributed-build', why: 'Cached, remote builds that keep checks fast enough for thousands of fix pull requests.', skills: ['Build performance', 'Hermetic builds', 'Integrity'] },
          { id: 'api-rate-limiter', why: 'Opening thousands of pull requests runs into API limits, on both sides.', skills: ['Protecting shared services'] },
          { id: 'feature-flags', why: 'Turning a new policy on for a few teams first, and off again in seconds.', skills: ['Safe rollout', 'Kill switches'] },
        ],
      },
      {
        id: 'oncall',
        title: 'On call',
        blurb: 'You run what you build: knowing when it breaks, and restoring it quickly.',
        systems: [
          { id: 'observability', why: 'Metrics, logs and traces: how you know a service is unhealthy, and why.', skills: ['Monitoring at scale', 'Observability'] },
          { id: 'incident-response', why: 'Alerts, paging, the on-call DRI, mitigating first, and blameless postmortems.', skills: ['DRI on-call', 'Reliability'] },
        ],
      },
    ],
  },
];

export const trackById = Object.fromEntries(TRACKS.map((t) => [t.id, t]));

export const trackSystems = (track) => track.chapters.flatMap((c) => c.systems);

// The first system in the track not fully learned, given learnProgress and each system's size.
export function nextInTrack(track, progress, sizeOf) {
  return trackSystems(track).find((s) => (progress[s.id] ?? []).length < (sizeOf(s.id) ?? Infinity)) ?? null;
}

// Which list "Next" follows after Learn mode: the track opened last, else the learning path.
const ACTIVE = 'activeTrack';
export const activeTrackId = () => sessionStorage.getItem(ACTIVE);
export const setActiveTrack = (id) => (id ? sessionStorage.setItem(ACTIVE, id) : sessionStorage.removeItem(ACTIVE));
