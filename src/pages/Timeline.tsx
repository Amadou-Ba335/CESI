import { EVENTS } from "../data/events";
import { FlagButton } from "../components/FlagButton";
import { useNav } from "../nav";

export function Timeline() {
  const { go } = useNav();
  return (
    <div className="page">
      <p className="lead">Chronologie officielle certifiée par CENTRAL. Chaque événement renvoie à son archive source.</p>
      <ol className="timeline">
        {EVENTS.map(e => (
          <li key={e.id} className="panel">
            <span className="tl-year mono">{e.year}</span>
            <div className="tl-body">
              <p className="mono dim small">{e.date}</p>
              <h3>{e.title}</h3>
              <p>{e.description}</p>
              <div className="row">
                {e.source !== "—" && <button className="chip mono" onClick={() => go("archives", { doc: e.source })}>Source : {e.source}</button>}
                <FlagButton suspect={e.id} />
              </div>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
