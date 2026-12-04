import { Badge, type BadgeProps } from "@/components/ui/badge";

const TONE: Record<string, BadgeProps["variant"]> = {
  PUBLIC: "default",
  RESTREINT: "info",
  CONFIDENTIEL: "warn",
  SECRET: "destructive",
  ACTIF: "default",
  "SUPPRIMÉ": "destructive",
};

export function StatusBadge({ value }: { value: string }) {
  return <Badge variant={TONE[value] ?? "outline"}>{value}</Badge>;
}
