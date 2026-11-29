/**
 * Shared formatting helpers for the Points & Rewards suite — pure functions
 * only (no React, no data access). lib files and screens import these so
 * date/code formatting stays identical across the tab, history, catalog,
 * detail and confirmation screens.
 */

/** "2026-03" → "March 2026" (month selector label). */
export function formatMonthLabel(monthIso: string): string {
  const [year, month] = monthIso.split("-").map(Number);
  return new Date(year, (month ?? 1) - 1, 1).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });
}

/** ISO datetime → "2026-03" (local calendar month bucket). */
export function monthOf(iso: string): string {
  const d = new Date(iso);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

/** "2026-03" shifted by `delta` months → "2026-04" / "2026-02". */
export function shiftMonth(monthIso: string, delta: number): string {
  const [year, month] = monthIso.split("-").map(Number);
  const d = new Date(year, (month ?? 1) - 1 + delta, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

/** Current local month as "2026-11". */
export function currentMonth(): string {
  return monthOf(new Date().toISOString());
}

/** ISO datetime → "March 24, 2026" (ledger row dates). */
export function formatDateLong(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

/** ISO datetime → "6 June, 2026" (redemption expiry banner). */
export function formatExpiryDate(iso: string): string {
  const d = new Date(iso);
  const month = d.toLocaleDateString("en-US", { month: "long" });
  return `${d.getDate()} ${month}, ${d.getFullYear()}`;
}

/** Whole days from now until `iso` (rounded up, floored at 0). */
export function daysUntil(iso: string): number {
  return Math.max(0, Math.ceil((new Date(iso).getTime() - Date.now()) / 86_400_000));
}

/** Demo redemption code, e.g. "TKC-9F2K-44N1" (no ambiguous glyphs). */
export function generateRedemptionCode(): string {
  const alphabet = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  const block = (len: number) =>
    Array.from(
      { length: len },
      () => alphabet[Math.floor(Math.random() * alphabet.length)],
    ).join("");
  return `TKC-${block(4)}-${block(4)}`;
}
