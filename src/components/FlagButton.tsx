import { Flag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNav } from "@/nav";

/** Présent partout : il ne révèle rien, il pré-remplit seulement le signalement. */
export function FlagButton({ suspect, label = "Signaler" }: { suspect?: string; label?: string }) {
  const { go } = useNav();
  return (
    <Button variant="outline" size="sm" onClick={() => go("investigation", suspect ? { suspect } : {})} title="Ouvrir un signalement">
      <Flag /> {label}
    </Button>
  );
}
