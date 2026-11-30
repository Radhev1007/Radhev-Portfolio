import { createClient } from "next-sanity";
import { apiVersion, dataset, isSanityConfigured, projectId } from "../env";

/** Reads published content from Sanity's CDN. Null until a project is configured. */
export const client = isSanityConfigured ? createClient({ projectId, dataset, apiVersion, useCdn: true, perspective: "published" }) : null;

/** Every Sanity read carries this tag, so the publish webhook (/api/revalidate) can refresh the whole site at once. */
export const SANITY_TAG = "sanity";

/**
 * Runs a GROQ query. Results are cached by Next and refreshed when the publish webhook fires, or after an hour
 * at the latest. Returns null when Sanity is not configured or cannot be reached, so callers fall back to the
 * built-in content instead of failing the page.
 */
export async function sanityFetch<T>(query: string, params: Record<string, unknown> = {}): Promise<T | null> {
  if (!client) return null;
  try {
    return await client.fetch<T>(query, params, { next: { revalidate: 3600, tags: [SANITY_TAG] } });
  } catch (e) {
    console.error("[sanity] fetch failed, using built-in content", e);
    return null;
  }
}
