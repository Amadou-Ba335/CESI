import { useRef, type ReactNode } from "react";
import { motion, useMotionTemplate, useMotionValue } from "motion/react";
import { cn } from "@/lib/utils";

/** Carte dont la bordure et le fond s'illuminent sous le pointeur (façon « Card Spotlight » d'Aceternity UI). */
export function GlowCard({ children, className, glow = "var(--primary)" }: { children: ReactNode; className?: string; glow?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(-400);
  const y = useMotionValue(-400);
  const bg = useMotionTemplate`radial-gradient(380px circle at ${x}px ${y}px, hsl(${glow} / 0.12), transparent 70%)`;
  const border = useMotionTemplate`radial-gradient(240px circle at ${x}px ${y}px, hsl(${glow} / 0.65), transparent 70%)`;
  return (
    <div
      ref={ref}
      onPointerMove={e => {
        const r = ref.current!.getBoundingClientRect();
        x.set(e.clientX - r.left);
        y.set(e.clientY - r.top);
      }}
      onPointerLeave={() => { x.set(-400); y.set(-400); }}
      className={cn("group relative rounded-xl border bg-card/70 backdrop-blur-sm", className)}
    >
      <motion.div aria-hidden="true" className="pointer-events-none absolute -inset-px rounded-xl opacity-0 transition-opacity duration-300 group-hover:opacity-100 [mask:linear-gradient(#000_0_0)_content-box,linear-gradient(#000_0_0)] [mask-composite:exclude] p-px" style={{ background: border }} />
      <motion.div aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-xl opacity-0 transition-opacity duration-300 group-hover:opacity-100" style={{ background: bg }} />
      <div className="relative">{children}</div>
    </div>
  );
}
