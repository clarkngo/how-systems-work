import { useEffect, useState } from 'react';

// Menu of a long page's sections: fixed in the left margin on wide screens, a row of
// buttons on narrow ones. Buttons, not #anchors, because the hash is the app's router.
export default function SectionNav({ sections, scrollRef }) {
  const [current, setCurrent] = useState(sections[0]?.id);

  useEffect(() => {
    const root = scrollRef.current;
    if (!root) return;
    const onScroll = () => {
      const top = root.getBoundingClientRect().top + 120;
      let id = sections[0]?.id;
      for (const s of sections) {
        const el = document.getElementById(s.id);
        if (el && el.getBoundingClientRect().top <= top) id = s.id;
      }
      // At the bottom, the last section counts even if it's too short to reach the top.
      if (root.scrollTop + root.clientHeight >= root.scrollHeight - 4) id = sections.at(-1).id;
      setCurrent(id);
    };
    onScroll();
    root.addEventListener('scroll', onScroll, { passive: true });
    return () => root.removeEventListener('scroll', onScroll);
  }, [sections, scrollRef]);

  const go = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });

  return (
    <nav aria-label="On this page" className="flex flex-wrap gap-1.5 2xl:fixed 2xl:top-28 2xl:left-6 2xl:w-44 2xl:flex-col 2xl:gap-0.5">
      <p className="hidden px-2 pb-1 text-[10px] font-semibold tracking-wider text-slate-500 uppercase 2xl:block">On this page</p>
      {sections.map((s) => {
        const active = s.id === current;
        return (
          <button
            key={s.id}
            type="button"
            onClick={() => go(s.id)}
            aria-current={active ? 'location' : undefined}
            className={`rounded-full px-3 py-1 text-left text-xs font-medium 2xl:rounded-md 2xl:border-l-2 2xl:px-2 2xl:py-1.5 ${
              active
                ? 'bg-sky-500/15 text-sky-200 2xl:border-sky-400'
                : 'bg-slate-900 text-slate-400 hover:text-slate-200 2xl:border-transparent 2xl:bg-transparent'
            }`}
          >
            {s.label}
          </button>
        );
      })}
    </nav>
  );
}
