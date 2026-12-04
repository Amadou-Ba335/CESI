import { useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";
import { ARCHIVES, getArchive } from "../data/archives";
import { ArchiveCard } from "../components/ArchiveCard";
import { StatusBadge } from "../components/StatusBadge";
import { FlagButton } from "../components/FlagButton";
import { useNav } from "../nav";

type Filter = "all" | "active" | "deleted";

export function Archives() {
  const { options } = useNav();
  const [selected, setSelected] = useState(options.doc ?? ARCHIVES[0].id);
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");

  useEffect(() => { if (options.doc) setSelected(options.doc); }, [options.doc]);

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ARCHIVES.filter(a =>
      (filter === "all" || (filter === "active" ? a.status === "ACTIF" : a.status === "SUPPRIMÉ")) &&
      (!q || `${a.id} ${a.title} ${a.category}`.toLowerCase().includes(q)));
  }, [filter, query]);

  const doc = getArchive(selected);

  return (
    <div className="page split">
      <section className="panel list-panel">
        <div className="search">
          <Search size={16} />
          <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Rechercher une archive (ID, titre…)" aria-label="Rechercher une archive" />
        </div>
        <div className="tabs" role="tablist">
          {(["all", "active", "deleted"] as Filter[]).map(f => (
            <button key={f} role="tab" aria-selected={filter === f} className={filter === f ? "active" : ""} onClick={() => setFilter(f)}>
              {f === "all" ? "Toutes" : f === "active" ? "Actives" : "Supprimées"}
            </button>
          ))}
        </div>
        <div className="list">
          {list.map(a => <ArchiveCard key={a.id} doc={a} active={a.id === selected} onOpen={() => setSelected(a.id)} />)}
          {!list.length && <p className="dim small pad">Aucune archive ne correspond à cette recherche.</p>}
        </div>
      </section>

      {doc && (
        <article className={`panel doc ${doc.status === "SUPPRIMÉ" ? "doc-deleted" : ""}`}>
          <header className="doc-head">
            <div>
              <p className="mono dim">{doc.id}</p>
              <h2>{doc.title}</h2>
            </div>
            <FlagButton suspect={doc.id} />
          </header>
          <dl className="meta">
            <div><dt>Catégorie</dt><dd>{doc.category}</dd></div>
            <div><dt>Classification</dt><dd><StatusBadge value={doc.classification} /></dd></div>
            <div><dt>Auteur</dt><dd>{doc.author}</dd></div>
            <div><dt>Créé le</dt><dd className="mono">{doc.createdAt}</dd></div>
            <div><dt>Dernière modification</dt><dd className="mono">{doc.modifiedAt}</dd></div>
            <div><dt>Statut</dt><dd><StatusBadge value={doc.status} /></dd></div>
          </dl>
          <p className="doc-summary">{doc.summary}</p>
          <div className="doc-body">
            {doc.body.map((p, i) => <p key={i}>{p}</p>)}
          </div>
          {doc.references.length > 0 && (
            <footer className="doc-refs">
              <span className="dim small">Références croisées</span>
              {doc.references.map(r => <button key={r} className="chip mono" onClick={() => setSelected(r)}>{r}</button>)}
            </footer>
          )}
        </article>
      )}
    </div>
  );
}
