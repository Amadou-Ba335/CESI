import { Flag } from "lucide-react";
import { useNav } from "../nav";

/** Présent sur tous les éléments : il ne révèle rien, il pré-remplit seulement le signalement. */
export function FlagButton({ suspect, label = "Signaler" }: { suspect?: string; label?: string }) {
  const { go } = useNav();
  return (
    <button className="btn btn-ghost btn-sm" onClick={() => go("investigation", suspect ? { suspect } : {})} title="Ouvrir un signalement sur cet élément">
      <Flag size={14} /> {label}
    </button>
  );
}
