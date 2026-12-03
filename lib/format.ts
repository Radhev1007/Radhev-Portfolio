/** A post's date as the site writes it: "3 Dec 2026" in the list, "3 December 2026" on the post itself. */
export const formatDate = (iso: string, month: "short" | "long" = "short") =>
  new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month, year: "numeric" });
