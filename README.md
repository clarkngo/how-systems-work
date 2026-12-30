# How Systems Work

Interactive explainers for complex system architectures, built with React, React Flow (`@xyflow/react`), and Tailwind. Every system is a static JSON file, so the site deploys to GitHub Pages with no backend.

```bash
npm install
npm run dev        # http://localhost:5173/how-systems-work/
npm run build      # validates public/systems/*.json, then builds dist/
```


## Animated prototypes

[Rate limiter explainer](https://clarkngo.github.io/animation-styles/clean-vector/) animates `public/systems/api-rate-limiter.json` in a clean vector style: the walkthrough steps light up in turn, and a live token bucket drains and starts returning 429s.

[Edge Town](https://clarkngo.github.io/animation-styles/iso-cdn/) draws `public/systems/cdn.json` as an isometric town: users find the nearest edge through DNS, edges serve hits or ask the origin shield, a 40-user rush collapses into one origin fetch, and a purge empties every cache.

## Adding a system

1. Create `public/systems/<id>.json` (copy `rag-ai.json` as a template).
2. In `public/systems/index.json`, set `"file": "<id>.json"` on its entry, or add a new entry with `id`, `title`, `category`, and `description`. Entries with `"file": null` show as "coming soon", grouped by category.
3. Run `npm run validate`. The build fails on dangling edges, unknown layers, or missing fields.

It is then reachable at `#/<id>`, appears in the switcher, and is searchable (⌘K). Search reads `public/systems/search-index.json`, which `npm run dev` and `npm run build` regenerate from the system files, so it is not committed.

### Links

The address bar always links to what's on screen, so any view can be shared:

| Link | Opens |
|---|---|
| `#/` (or no hash) | the welcome page for newcomers: how to read a diagram and where to start |
| `#/part/<kind>` | one kind of part across every system (`client`, `gateway`, `processing`, `storage`, `external`) |
| `#/tech/<tech>` | one technology: how it works, where it's used, alternatives (ids in `src/lib/tech.js`) |
| `#/glossary/<term>` | the glossary, opened at one term (terms and their matching patterns in `src/lib/glossary.js`) |
| `#/path` | the learning path: 16 systems in five chapters (`src/lib/path.js`) |
| `#/pattern/<id>` | a design that repeats across systems, and where it's used (`src/lib/patterns.js`; `#/pattern` lists them) |
| `#/track/<id>` | a study track: systems in order for one goal, such as `security-engineering` (`src/lib/tracks.js`) |
| `#/progress` | everything learned so far, kept in this browser |
| `#/<id>` | the system |
| `#/<id>/step/3` | with walkthrough step 3 selected |
| `#/<id>/node/<node-id>` | with that component opened (expanded on desktop, details sheet on phones) |
| `#/<id>/step/3/node/<node-id>` | both |

A step or component the system doesn't have is ignored.

## Data schema

```jsonc
{
  "schemaVersion": 1,
  "id": "rag-ai",                       // must match index.json
  "title": "…", "summary": "…",
  "flows": {                            // edge categories, used for color and legend
    "query": { "label": "Query (online)", "color": "#38bdf8", "animated": true }  // animated defaults to true
  },
  "walkthrough": [                      // numbered steps; edges opt in via data.steps
    { "step": 1, "title": "…", "text": "…" }
  ],
  "nodes": [{
    "id": "vector-db",
    "type": "systemNode",
    "position": { "x": 1140, "y": 0 },
    "data": {
      "label": "Vector Database",
      "layer": "client | gateway | processing | storage | external",
      "criticality": "critical | degradable | async",  // header badge: behaviour when down
      "tech": ["pgvector", "Pinecone"],
      "io": {
        "input":  [{ "name": "Query", "type": "JSON: { vector: float32[1536], topK }" }],
        "output": [{ "name": "Matches", "type": "JSON: Match[]" }]
      },
      "responsibilities": ["2-3 items"],
      "failureModes": [{ "scenario": "…", "impact": "…", "mitigation": "…" }]
    }
  }],
  "edges": [{
    "id": "e-embed-vdb",
    "source": "embeddings", "sourceHandle": "r",   // handles: t | r | b | l
    "target": "vector-db",  "targetHandle": "l",
    "data": { "flow": "query", "payload": "float32[1536]", "steps": [3], "bidirectional": false }
  }]
}
```

The JSON holds meaning only. Colors, arrowheads, animation, and labels are derived in `src/components/SystemCanvas.jsx` from `data.flow` and `data.steps`, so restyling never requires touching data files.
