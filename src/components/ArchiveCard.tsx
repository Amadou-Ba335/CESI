import { FileText, FileX } from "lucide-react";
import type { ArchiveDoc } from "../types";
import { StatusBadge } from "./StatusBadge";

export function ArchiveCard({ doc, active, onOpen }: { doc: ArchiveDoc; active: boolean; onOpen: () => void }) {
  const deleted = doc.status === "SUPPRIMÉ";
  return (
    <button className={`archive-card ${active ? "active" : ""} ${deleted ? "deleted" : ""}`} onClick={onOpen}>
      <span className="archive-card-icon">{deleted ? <FileX size={18} /> : <FileText size={18} />}</span>
      <span className="archive-card-body">
        <span className="mono dim">{doc.id}</span>
        <span className="archive-card-title">{doc.title}</span>
        <span className="archive-card-meta">
          <StatusBadge value={doc.classification} /> <span className="dim">{doc.category}</span>
        </span>
      </span>
    </button>
  );
}
