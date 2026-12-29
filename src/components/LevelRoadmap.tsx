import { useEffect, useRef } from "react";
import { Check, Lock } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { getAllLevelTiers, GRADE_NAMES, LEVELS_PER_GRADE } from "@/data/levels";
import LevelBadge from "@/components/level/LevelBadge";
import { cn } from "@/lib/utils";

interface LevelRoadmapProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currentLevel: number;
  /** Punctele din getLevelPoints. */
  points: number;
  xp: number;
  xpPerLevel: number;
  maxLevel: number;
}

/** Pornește de la elev: la deschidere, treapta curentă este adusă în mijlocul ferestrei. */
const CurrentStep = ({ children }: { children: React.ReactNode }) => {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { ref.current?.scrollIntoView?.({ block: "center" }); }, []);
  return <div ref={ref}>{children}</div>;
};

const LevelRoadmap = ({ open, onOpenChange, currentLevel, points, xp, xpPerLevel, maxLevel }: LevelRoadmapProps) => {
  const tiers = getAllLevelTiers().filter((tier) => tier.minLevel <= maxLevel);
  const xpForLevel = (lvl: number) => Math.round((lvl - 1) * xpPerLevel);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm max-h-[85vh] overflow-y-auto rounded-2xl">
        <DialogHeader>
          <DialogTitle className="text-center text-xl font-extrabold">Drumul spre Master</DialogTitle>
          <DialogDescription className="text-center text-sm text-muted-foreground">
            Ai {xp} XP. Fiecare lecție și fiecare problemă te duc mai aproape.
          </DialogDescription>
        </DialogHeader>

        <ol className="pb-2">
          {tiers.map((tier, idx) => {
            const next = tiers[idx + 1];
            const reached = currentLevel >= tier.minLevel;
            const current = reached && (!next || currentLevel < next.minLevel);
            const from = xpForLevel(tier.minLevel);
            const to = next ? xpForLevel(next.minLevel) : from;
            const crossesGrade = !!next && next.grade !== tier.grade;
            const done = !next || crossesGrade ? 100 : Math.min(100, Math.max(0, ((points - from) / (to - from)) * 100));
            const size = current ? 84 : 60;

            const row = (
              <div className="flex items-stretch gap-4">
                <div className="flex w-[84px] shrink-0 flex-col items-center">
                  <LevelBadge tier={tier} size={size} progress={current ? done : undefined} locked={!reached} />
                  {next && (
                    <div className="my-1.5 min-h-5 w-1.5 flex-1 overflow-hidden rounded-full bg-secondary" aria-hidden="true">
                      <div className="w-full rounded-full"
                        style={{ height: `${reached && !(crossesGrade && current) ? done : 0}%`, backgroundColor: `hsl(${tier.color})` }} />
                    </div>
                  )}
                </div>
                <div
                  className={cn("mb-3 min-w-0 flex-1 self-start rounded-2xl", current ? "surface-3d border bg-card p-3" : "py-2")}
                  style={current ? {
                    borderColor: `hsl(${tier.color} / 0.5)`,
                    backgroundImage: `linear-gradient(135deg, hsl(${tier.color} / 0.2), transparent 70%)`,
                  } : undefined}
                >
                  <p className={cn("flex items-center gap-1.5 font-bold", reached ? "text-foreground" : "text-muted-foreground")}>
                    {tier.name}
                    {reached && !current && <Check className="h-4 w-4 text-primary" aria-label="Treaptă atinsă" />}
                    {!reached && <Lock className="h-3.5 w-3.5" aria-label="Treaptă neatinsă" />}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {!next ? `Nivelul ${tier.minLevel}` : next.minLevel - 1 === tier.minLevel ? `Nivelul ${tier.minLevel}` : `Nivelurile ${tier.minLevel}–${next.minLevel - 1}`} · de la {xpForLevel(((tier.minLevel - 1) % LEVELS_PER_GRADE) + 1)} XP
                  </p>
                  {current && (
                    <p className="mt-1 text-xs font-semibold" style={{ color: `hsl(${tier.color})` }}>
                      {!next ? "Ești aici, în vârf." : crossesGrade ? `Ești aici. ${next.name} te așteaptă la prima lecție de clasa a ${GRADE_NAMES[next.grade]}-a.` : `Ești aici. Încă ${Math.max(1, Math.ceil(to - points))} XP până la ${next.name}.`}
                    </p>
                  )}
                </div>
              </div>
            );
            const opensGrade = maxLevel > LEVELS_PER_GRADE && tier.grade !== tiers[idx - 1]?.grade;
            return (
              <li key={tier.minLevel}>
                {opensGrade && (
                  <div className="mb-3 mt-1">
                    <h3 className="text-sm font-bold text-foreground">Clasa a {GRADE_NAMES[tier.grade]}-a</h3>
                    {tier.grade > 9 && <p className="text-xs text-muted-foreground">Contează XP-ul câștigat la această clasă.</p>}
                  </div>
                )}
                {current ? <CurrentStep>{row}</CurrentStep> : row}
              </li>
            );
          })}
        </ol>
      </DialogContent>
    </Dialog>
  );
};

export default LevelRoadmap;
