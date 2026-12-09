/**
 * Where the admin saves. Locally it writes the files in /content directly (no sign-in, only while `npm run dev` runs).
 * On the live site it saves to GitHub and asks visitors to sign in with GitHub, but only once NEXT_PUBLIC_KEYSTATIC_STORAGE=github
 * and the four KEYSTATIC_ keys are set (CMS.md). Until then the live /keystatic stays closed.
 */
export const githubMode = process.env.NEXT_PUBLIC_KEYSTATIC_STORAGE === "github";
export const adminClosed = process.env.NODE_ENV === "production" && !githubMode;
