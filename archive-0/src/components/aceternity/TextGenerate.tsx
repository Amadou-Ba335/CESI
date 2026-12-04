import { motion } from "motion/react";
import { cn } from "@/lib/utils";

/** Texte qui apparaît mot à mot (façon « Text Generate Effect » d'Aceternity UI). */
export function TextGenerate({ text, className, delay = 0, step = 0.035 }: { text: string; className?: string; delay?: number; step?: number }) {
  const words = text.split(" ");
  return (
    <p className={cn(className)}>
      {words.map((w, i) => (
        <motion.span
          key={i}
          className="inline-block"
          initial={{ opacity: 0, filter: "blur(6px)" }}
          animate={{ opacity: 1, filter: "blur(0px)" }}
          transition={{ delay: delay + i * step, duration: 0.4 }}
        >
          {w}&nbsp;
        </motion.span>
      ))}
    </p>
  );
}
