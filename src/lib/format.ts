export function fmtDuration(totalSec: number): string {
  const s = Math.max(0, Math.round(totalSec));
  const h = Math.floor(s / 3600);
  const min = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  if (h > 0) return `${h}h ${pad(min)}m ${pad(sec)}s`;
  return `${min}m ${pad(sec)}s`;
}

export const NOT_CAPTURED = "—";

export function fmtCaptured(value: string | null): string {
  return value ?? NOT_CAPTURED;
}

export function fmtUsd(v: number | null): string {
  return v === null ? NOT_CAPTURED : `$${v.toFixed(2)}`;
}

export function fmtTokens(v: number | null): string {
  if (v === null) return NOT_CAPTURED;
  if (v >= 1_000_000) return `${(v / 1_000_000).toFixed(2)}M`;
  if (v >= 1_000) return `${Math.round(v / 1_000)}k`;
  return String(v);
}
