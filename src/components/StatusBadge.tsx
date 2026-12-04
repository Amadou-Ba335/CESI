import type { Classification } from "../types";

const TONE: Record<string, string> = {
  PUBLIC: "ok",
  RESTREINT: "info",
  CONFIDENTIEL: "warn",
  SECRET: "danger",
  ACTIF: "ok",
  "SUPPRIMÉ": "danger",
};

export function StatusBadge({ value }: { value: Classification | string }) {
  return <span className={`badge badge-${TONE[value] ?? "muted"}`}>{value}</span>;
}
