import { Star } from 'lucide-react';
import { formatStars, useGitHubStars } from '../hooks/useGitHubStars';

// "GitHub ★ 12" pill linking to the repo; the count appears once GitHub answers.
export default function GitHubStars({ repo }) {
  const count = useGitHubStars(repo);
  return (
    <a
      href={`https://github.com/${repo}`}
      target="_blank"
      rel="noopener noreferrer"
      title={count == null ? 'Source on GitHub' : `${count} stars on GitHub`}
      aria-label={count == null ? 'Source on GitHub' : `Star on GitHub, ${count} stars`}
      className="flex shrink-0 items-center gap-1.5 rounded-full py-0.5 pr-0.5 pl-2.5 text-xs font-medium text-slate-300 ring-1 ring-slate-700 hover:text-slate-100 hover:ring-slate-500"
    >
      <span className={count == null ? 'pr-2' : ''}>GitHub</span>
      {count != null && (
        <span className="flex items-center gap-1 rounded-full bg-slate-800 px-2 py-0.5 ring-1 ring-slate-700">
          <Star size={11} className="fill-amber-400 text-amber-400" />
          <span className="font-bold text-slate-100 tabular-nums">{formatStars(count)}</span>
        </span>
      )}
    </a>
  );
}
