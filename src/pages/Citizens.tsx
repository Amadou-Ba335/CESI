import { useEffect, useMemo, useState } from "react";
import { Search, UserRound } from "lucide-react";
import { CITIZENS } from "../data/citizens";
import { FlagButton } from "../components/FlagButton";
import { useNav } from "../nav";

type Tab = "dossiers" | "registre";

function initials(name: string) {
  return name.split(" ").map(p => p[0]).join("").slice(0, 2);
}

export function Citizens() {
  const { options, go } = useNav();
  const [tab, setTab] = useState<Tab>("dossiers");
  const [open, setOpen] = useState<string | null>(options.citizen ?? null);
  const [query, setQuery] = useState("");

  useEffect(() => { if (options.citizen) { setTab("dossiers"); setOpen(options.citizen); } }, [options.citizen]);

  const dossiers = CITIZENS.filter(c => c.hasDossier);
  const registry = CITIZENS.filter(c => c.registered);
  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return registry.filter(c => !q || `${c.id} ${c.name} ${c.city}`.toLowerCase().includes(q));
  }, [query, registry]);
  const current = CITIZENS.find(c => c.id === open && c.hasDossier);

  return (
    <div className="page">
      <div className="tabs tabs-lg" role="tablist">
        <button role="tab" aria-selected={tab === "dossiers"} className={tab === "dossiers" ? "active" : ""} onClick={() => setTab("dossiers")}>Dossiers détaillés</button>
        <button role="tab" aria-selected={tab === "registre"} className={tab === "registre" ? "active" : ""} onClick={() => setTab("registre")}>Registre officiel</button>
      </div>

      {tab === "dossiers" ? (
        <div className="split">
          <section className="cit-grid">
            {dossiers.map(c => (
              <button key={c.id} className={`panel cit-card ${open === c.id ? "active" : ""}`} onClick={() => setOpen(c.id)}>
                <span className="avatar">{initials(c.name)}</span>
                <span>
                  <strong>{c.name}</strong>
                  <span className="mono dim small">{c.id}</span>
                  <span className="small">{c.occupation}</span>
                </span>
              </button>
            ))}
          </section>
          {current ? (
            <article className="panel doc">
              <header className="doc-head">
                <div className="row">
                  <span className="avatar avatar-lg">{initials(current.name)}</span>
                  <div>
                    <p className="mono dim">{current.id}</p>
                    <h2>{current.name}</h2>
                  </div>
                </div>
                <FlagButton suspect={current.id} />
              </header>
              <dl className="meta">
                <div><dt>Né(e) le</dt><dd className="mono">{current.born}</dd></div>
                <div><dt>Ville</dt><dd>{current.city}</dd></div>
                <div><dt>Profession</dt><dd>{current.occupation}</dd></div>
                <div><dt>Statut</dt><dd>{current.status}</dd></div>
                <div><dt>Habilitation</dt><dd>{current.clearance}</dd></div>
              </dl>
              {current.notes.length > 0 && (
                <div className="doc-body">
                  <p className="dim small">Notes du dossier</p>
                  <ul>{current.notes.map(n => <li key={n}>{n}</li>)}</ul>
                </div>
              )}
              <footer className="doc-refs">
                <span className="dim small">Source</span>
                <button className="chip mono" onClick={() => go("archives", { doc: "DOC-2045-310" })}>DOC-2045-310</button>
              </footer>
            </article>
          ) : (
            <article className="panel empty"><UserRound size={28} /><p>Sélectionnez un dossier pour le consulter.</p></article>
          )}
        </div>
      ) : (
        <section className="panel">
          <div className="search">
            <Search size={16} />
            <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Rechercher un identifiant CIT, un nom, une ville…" aria-label="Rechercher dans le registre" />
          </div>
          <p className="dim small">Extrait du registre officiel · le registre fait foi (DOC-2045-310)</p>
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Identifiant</th><th>Nom</th><th>Naissance</th><th>Ville</th><th>Statut</th></tr></thead>
              <tbody>
                {results.map(c => (
                  <tr key={c.id}><td className="mono">{c.id}</td><td>{c.name}</td><td className="mono">{c.born}</td><td>{c.city}</td><td>{c.status}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
          {!results.length && <p className="warn-text mono small pad">Aucun citoyen enregistré sous « {query} ».</p>}
        </section>
      )}
    </div>
  );
}
