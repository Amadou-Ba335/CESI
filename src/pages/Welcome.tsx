import { ArrowRight } from "lucide-react";

export function Welcome({ onStart }: { onStart: () => void }) {
  return (
    <div className="screen welcome">
      <div className="welcome-inner">
        <p className="eyebrow">Central Intelligence Archive · Système classifié</p>
        <h1 className="glitch" data-text="ARCHIVE 0">ARCHIVE 0</h1>
        <p className="slogan">« Toutes les vérités sont archivées. Sauf celle qui nous concerne. »</p>
        <div className="welcome-story">
          <p>2049. CENTRAL conserve la mémoire de l'humanité : événements historiques, dossiers des citoyens, rapports scientifiques. Chaque donnée est vérifiée, sécurisée, certifiée.</p>
          <p>Pourtant, une anomalie inconnue est apparue dans les archives. Le système tente de la supprimer. Elle revient toujours.</p>
          <p>Vous recevez un accès temporaire en tant qu'<b>auditeur</b>. Votre mission : vérifier la cohérence des archives et signaler tout ce qui ne peut pas être vrai.</p>
        </div>
        <button className="btn btn-primary btn-lg" onClick={onStart}>
          Accepter la mission <ArrowRight size={18} />
        </button>
        <p className="dim small">Progression sauvegardée sur cet appareil · aucune donnée envoyée</p>
      </div>
    </div>
  );
}
