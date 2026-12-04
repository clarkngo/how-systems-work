// Builds public/systems/search-index.json: just the searchable fields of every live
// system (names, technologies, main job, step titles, connections), so search and the
// part pages don't download every file.
// Runs before `vite` and `vite build`; the output is generated, not committed.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { patternsIn } from '../src/lib/patterns.js';

const DIR = 'public/systems';
const { systems } = JSON.parse(readFileSync(join(DIR, 'index.json'), 'utf8'));

const index = systems
  .filter((s) => s.file)
  .map((entry) => {
    const sys = JSON.parse(readFileSync(join(DIR, entry.file), 'utf8'));
    return {
      id: entry.id,
      title: entry.title,
      category: entry.category,
      description: entry.description,
      nodes: sys.nodes.map((n) => ({ id: n.id, label: n.data.label, layer: n.data.layer, tech: n.data.tech, job: n.data.responsibilities?.[0] ?? '' })),
      // [source, target, payload]: which kinds of part talk to which, and what they send.
      links: sys.edges.map((e) => [e.source, e.target, e.data.payload]),
      steps: sys.walkthrough.map((w) => ({ step: w.step, title: w.title })),
      // Which repeating designs it uses, and in which components (see src/lib/patterns.js).
      patterns: patternsIn(sys),
    };
  });

writeFileSync(join(DIR, 'search-index.json'), JSON.stringify(index));
const kb = Math.round(JSON.stringify(index).length / 1024);
console.log(`Search index: ${index.length} systems, ${kb} KB.`);
