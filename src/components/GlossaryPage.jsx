import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, Search } from 'lucide-react';
import { GLOSSARY } from '../lib/glossary';
import { techById } from '../lib/tech';

const alphabetical = [...GLOSSARY].sort((a, b) => a.term.localeCompare(b.term));

// Every term in one place. #/glossary/<id> opens with that term highlighted.
export default function GlossaryPage({ termId, systems }) {
  const [filter, setFilter] = useState('');
  const titles = useMemo(() => new Map(systems.filter((s) => s.file).map((s) => [s.id, s.title])), [systems]);
  const q = filter.trim().toLowerCase();
  const shown = q ? alphabetical.filter((g) => `${g.term} ${g.def} ${g.example}`.toLowerCase().includes(q)) : alphabetical;

  useEffect(() => {
    if (termId) document.getElementById(`term-${termId}`)?.scrollIntoView({ block: 'center' });
  }, [termId]);

  return (
    <main className="min-h-0 flex-1 overflow-y-auto">
      <div className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6 sm:py-10">
        <a href="#/" className="inline-flex items-center gap-1 text-sm text-sky-400 hover:text-sky-300">
          <ArrowLeft size={14} />
          Home
        </a>
        <header className="max-w-2xl">
          <h2 className="flex items-center gap-2 text-3xl font-semibold tracking-tight text-slate-50">
            <BookOpen size={26} className="text-sky-300" />
            Glossary
          </h2>
          <p className="mt-2 text-base leading-relaxed text-slate-400">
            {GLOSSARY.length} words the systems use, in plain words with an everyday example. Anywhere on the site, a word with a{' '}
            <span className="underline decoration-dotted decoration-sky-400/70 underline-offset-[3px]">dotted underline</span> shows its definition when you tap it.
          </p>
        </header>

        <label className="flex max-w-sm items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-2.5">
          <Search size={14} className="shrink-0 text-slate-500" />
          <input
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Find a word…"
            aria-label="Find a word"
            className="min-w-0 flex-1 bg-transparent py-1.5 text-base text-slate-100 placeholder:text-slate-500 focus:outline-none sm:text-sm"
          />
        </label>

        <dl className="grid gap-3 sm:grid-cols-2">
          {shown.map((g) => {
            const tech = g.tech && techById[g.tech];
            return (
              <div
                key={g.id}
                id={`term-${g.id}`}
                className={`scroll-mt-4 rounded-xl border p-4 ${g.id === termId ? 'border-sky-500/60 bg-sky-500/10' : 'border-slate-800 bg-slate-900/60'}`}
              >
                <dt className="text-base font-semibold text-slate-100">{g.term}</dt>
                <dd className="mt-1 space-y-1.5">
                  <p className="text-sm leading-snug text-slate-300">{g.def}</p>
                  <p className="text-xs leading-snug text-slate-400">
                    <span className="font-medium text-slate-300">Like: </span>
                    {g.example}
                  </p>
                  <p className="flex flex-wrap gap-x-3 pt-1 text-xs">
                    {titles.has(g.see) && (
                      <a href={`#/${g.see}`} className="flex items-center gap-1 text-sky-400 hover:text-sky-300">
                        See it in {titles.get(g.see)}
                        <ArrowRight size={11} />
                      </a>
                    )}
                    {tech && (
                      <a href={`#/tech/${tech.id}`} className="text-sky-400 hover:text-sky-300">
                        About {tech.name}
                      </a>
                    )}
                  </p>
                </dd>
              </div>
            );
          })}
        </dl>
        {q && shown.length === 0 && <p className="text-sm text-slate-500">No word matches “{filter}”.</p>}
      </div>
    </main>
  );
}
