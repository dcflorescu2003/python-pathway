import { ChevronRight, Crown } from "lucide-react";
import { getLevelInfo, getNextTier, GRADE_NAMES } from "@/data/levels";
import LevelBadge from "./LevelBadge";

interface Props {
  level: number;
  /** Punctele din getLevelPoints. */
  points: number;
  xpPerLevel: number;
  maxLevel: number;
  isPremium: boolean;
  onOpen: () => void;
}

/** Cardul de pe prima pagină: nivelul curent și cât mai este până la treapta următoare. */
const LevelCard = ({ level, points: xp, xpPerLevel, maxLevel, isPremium, onOpen }: Props) => {
  const tier = getLevelInfo(level);
  const next = getNextTier(level, maxLevel);
  const start = (tier.minLevel - 1) * xpPerLevel;
  const end = next ? (next.minLevel - 1) * xpPerLevel : start;
  const steps = next ? next.minLevel - tier.minLevel : 1;
  const levelStart = (level - 1) * xpPerLevel;
  // Treapta următoare este a altei clase: se deschide la prima lecție de acolo, nu prin XP.
  const nextGrade = next && next.grade !== tier.grade ? GRADE_NAMES[next.grade] : null;
  const inLevel = next && !nextGrade ? Math.min(100, Math.max(0, ((xp - levelStart) / xpPerLevel) * 100)) : 100;
  const toLevel = Math.max(1, Math.ceil(level * xpPerLevel - xp));
  const toTier = Math.max(1, Math.ceil(end - xp));

  return (
    <button
      type="button"
      onClick={onOpen}
      className="surface-3d mb-6 block w-full rounded-2xl border bg-card p-5 text-left transition-transform active:scale-[0.98]"
      style={{
        borderColor: `hsl(${tier.color} / 0.35)`,
        backgroundImage: `radial-gradient(120% 140% at 0% 0%, hsl(${tier.color} / 0.18), transparent 60%)`,
      }}
    >
      <div className="flex items-center gap-4">
        <LevelBadge tier={tier} size={92} progress={inLevel} />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold" style={{ color: `hsl(${tier.color})` }}>Nivelul {level}</p>
          <p className="flex items-center gap-1.5 text-xl font-extrabold leading-tight text-foreground">
            {tier.name}
            {isPremium && <Crown className="h-4 w-4 shrink-0 fill-yellow-500 text-yellow-500" aria-label="Premium" />}
          </p>
          <p className="mt-1 text-balance text-sm text-muted-foreground">
            {next && !nextGrade ? `${toLevel} XP până la nivelul ${level + 1}` : `Ai terminat drumul clasei a ${GRADE_NAMES[tier.grade]}-a`}
          </p>
        </div>
        <ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground" aria-hidden="true" />
      </div>

      {next && (
        <div className="mt-4 flex items-center gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex gap-1.5" aria-hidden="true">
              {Array.from({ length: steps }, (_, i) => {
                const from = start + i * xpPerLevel;
                const width = nextGrade ? 100 : Math.min(100, Math.max(0, ((xp - from) / xpPerLevel) * 100));
                return (
                  <div key={i} className="bar-3d h-3 flex-1 overflow-hidden rounded-full bg-secondary">
                    <div className="h-full rounded-full transition-[width] duration-700"
                      style={{ width: `${width}%`, backgroundColor: `hsl(${tier.color})` }} />
                  </div>
                );
              })}
            </div>
            <p className="mt-2 text-xs text-muted-foreground">
              Urmează <span className="font-semibold text-foreground">{next.name}</span>{nextGrade ? `, la prima lecție de clasa a ${nextGrade}-a` : `, peste ${toTier} XP`}
            </p>
          </div>
          <LevelBadge tier={next} size={44} locked />
        </div>
      )}
    </button>
  );
};

export default LevelCard;
