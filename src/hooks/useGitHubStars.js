import { useEffect, useState } from 'react';

const TTL = 60 * 60 * 1000; // cache the count for an hour: the API allows 60 unauthenticated calls an hour

// Stargazer count for a public repo, or null while loading or if GitHub can't be reached.
export function useGitHubStars(repo) {
  const key = `gh-stars:${repo}`;
  const [count, setCount] = useState(() => {
    try {
      const cached = JSON.parse(localStorage.getItem(key));
      return cached && Date.now() - cached.at < TTL ? cached.count : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    if (count != null) return;
    let live = true;
    fetch(`https://api.github.com/repos/${repo}`, { headers: { Accept: 'application/vnd.github+json' } })
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((d) => {
        if (!live || typeof d.stargazers_count !== 'number') return;
        setCount(d.stargazers_count);
        try {
          localStorage.setItem(key, JSON.stringify({ count: d.stargazers_count, at: Date.now() }));
        } catch {
          /* storage full or blocked: just don't cache */
        }
      })
      .catch(() => {}); // leave the count hidden
    return () => {
      live = false;
    };
  }, [key, repo, count]);

  return count;
}

export const formatStars = (n) => (n >= 1000 ? `${(n / 1000).toFixed(n >= 10000 ? 0 : 1).replace(/\.0$/, '')}k` : String(n));
