import { FileText, FileX } from "lucide-react";
import { motion } from "motion/react";
import type { ArchiveDoc } from "@/types";
import { StatusBadge } from "./StatusBadge";
import { cn } from "@/lib/utils";

export function ArchiveCard({ doc, active, onOpen }: { doc: ArchiveDoc; active: boolean; onOpen: () => void }) {
  const deleted = doc.status === "SUPPRIMÉ";
  return (
    <button onClick={onOpen} className={cn("relative flex w-full gap-3 rounded-lg p-3 text-left transition-colors hover:bg-secondary/60", active && "bg-transparent")}>
      {active && (
        <motion.span layoutId="archive-active" className="absolute inset-0 rounded-lg border border-primary/40 bg-primary/10" transition={{ type: "spring", stiffness: 420, damping: 34 }} />
      )}
      <span className={cn("relative pt-0.5", deleted ? "text-destructive" : "text-primary")}>{deleted ? <FileX size={18} /> : <FileText size={18} />}</span>
      <span className="relative grid gap-1 text-xs">
        <span className="font-mono text-muted-foreground">{doc.id}</span>
        <span className={cn("text-sm text-foreground", deleted && "text-muted-foreground line-through")}>{doc.title}</span>
        <span className="flex flex-wrap items-center gap-2">
          <StatusBadge value={doc.classification} /> <span className="text-muted-foreground">{doc.category}</span>
        </span>
      </span>
    </button>
  );
}
