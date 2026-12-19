import { unstable_cache } from "next/cache";

/**
 * Page view counts sourced from the self-hosted Umami API, used only to power
 * the blog list's "popular" sort. Counts are not stored by this site.
 *
 * Requires UMAMI_API_TOKEN (a bearer token from POST /api/auth/login on the
 * Umami instance). Best-effort: if the token is missing, the instance is
 * unreachable, or the response is unexpected, the blog list falls back to
 * sorting by date.
 */

export type ViewCounts = Record<string, number>;

// Same host and website id as the tracking script in src/app/layout.tsx; both are public.
const UMAMI_URL = "https://neo.tail036a99.ts.net:8443";
const WEBSITE_ID = "6783d0f5-06b6-4076-a218-6eeea84b8034";
const CACHE_SECONDS = 3600;

const fetchCounts = async (): Promise<ViewCounts> => {
  const token = process.env.UMAMI_API_TOKEN;
  if (!token) return {};

  // Umami v3 calls the metric "path"; v2 calls it "url".
  for (const type of ["path", "url"]) {
    try {
      const res = await fetch(
        `${UMAMI_URL}/api/websites/${WEBSITE_ID}/metrics?type=${type}&startAt=0&endAt=${Date.now()}&limit=200`,
        {
          headers: { Authorization: `Bearer ${token}` },
          signal: AbortSignal.timeout(5000),
        }
      );
      if (!res.ok) continue;

      const json: unknown = await res.json();
      if (!Array.isArray(json)) continue;

      const counts: ViewCounts = {};
      for (const row of json) {
        const { x, y } = row as { x?: unknown; y?: unknown };
        if (typeof x === "string" && typeof y === "number") counts[x] = y;
      }
      return counts;
    } catch {
      // Network failure, timeout, or malformed JSON: try the next type, then fall back to date order.
    }
  }
  return {};
};

/**
 * Cached so a blog page render never waits on Umami.
 */
export const getViewCounts = unstable_cache(fetchCounts, ["umami-view-counts"], {
  revalidate: CACHE_SECONDS,
});
