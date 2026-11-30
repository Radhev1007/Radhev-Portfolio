/**
 * Sanity connection settings, from the environment (Vercel → project → Settings → Environment Variables, and
 * .env.local for development). Until NEXT_PUBLIC_SANITY_PROJECT_ID is set, the site reads its built-in content
 * from lib/content.ts, exactly as before, and /studio says what is missing.
 */
export const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || "";
export const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || "production";
export const apiVersion = process.env.NEXT_PUBLIC_SANITY_API_VERSION || "2026-11-01";
export const isSanityConfigured = /^[a-z0-9-]+$/.test(projectId);
