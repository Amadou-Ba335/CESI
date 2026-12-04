import { ArrowRight } from "lucide-react";
import { motion } from "motion/react";
import { Spotlight } from "@/components/aceternity/Spotlight";
import { TextGenerate } from "@/components/aceternity/TextGenerate";
import { Button } from "@/components/ui/button";

export function Welcome({ onStart }: { onStart: () => void }) {
  return (
    <div className="relative grid min-h-screen place-items-center overflow-hidden px-4 py-12">
      <Spotlight className="-left-10 -top-40 md:-left-32 md:-top-20" fill="hsl(161 89% 64%)" />
      <div className="relative z-10 grid max-w-3xl justify-items-center gap-6 text-center">
        <motion.p className="eyebrow" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8 }}>
          Central Intelligence Archive · Système classifié
        </motion.p>
        <motion.h1
          className="glitch glow-text bg-gradient-to-b from-white to-white/60 bg-clip-text font-mono text-6xl font-bold tracking-tight text-transparent sm:text-8xl md:text-9xl"
          data-text="ARCHIVE 0"
          initial={{ opacity: 0, y: 20, filter: "blur(10px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        >
          ARCHIVE 0
        </motion.h1>
        <TextGenerate
          text="« Toutes les vérités sont archivées. Sauf celle qui nous concerne. »"
          className="max-w-2xl text-lg italic text-primary sm:text-xl"
          delay={0.6}
        />
        <motion.div
          className="grid gap-3 border-l-2 border-primary/70 pl-5 text-left text-[15px] text-foreground/75"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.2, duration: 0.6 }}
        >
          <p>2049. CENTRAL conserve la mémoire de l'humanité : événements historiques, dossiers des citoyens, rapports scientifiques. Chaque donnée est vérifiée, sécurisée, certifiée.</p>
          <p>Pourtant, une anomalie inconnue est apparue dans les archives. Le système tente de la supprimer. Elle revient toujours.</p>
          <p>Vous recevez un accès temporaire en tant qu'<b className="text-foreground">auditeur</b>. Votre mission : vérifier la cohérence des archives et signaler tout ce qui ne peut pas être vrai.</p>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.5 }} className="grid justify-items-center gap-3">
          <Button size="lg" onClick={onStart}>Accepter la mission <ArrowRight /></Button>
          <p className="text-xs text-muted-foreground">Progression sauvegardée sur cet appareil · aucune donnée envoyée</p>
        </motion.div>
      </div>
    </div>
  );
}
