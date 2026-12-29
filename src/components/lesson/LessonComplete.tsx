import { useEffect, useState, type ReactNode } from "react";
import { animate, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getLevelInfo } from "@/data/levels";
import { getLevelFromXP, useXPThresholds } from "@/hooks/useXPThresholds";

interface Props {
  percent: number;
  correct: number;
  total: number;
  xp: number;
  totalXp: number;
  note: ReactNode;
  nextTitle: string | null;
  onNext: () => void;
  onBack: () => void;
}

const R = 66;
const LENGTH = 2 * Math.PI * R;

const LessonComplete = ({ percent, correct, total, xp, totalXp, note, nextTitle, onNext, onBack }: Props) => {
  const still = useReducedMotion();
  const { xpPerLevel, maxLevel } = useXPThresholds();
  const avatar = getLevelInfo(getLevelFromXP(totalXp, xpPerLevel, maxLevel));
  const [shownXp, setShownXp] = useState(still ? xp : 0);

  useEffect(() => {
    if (still) { setShownXp(xp); return; }
    const run = animate(0, xp, { duration: 0.8, delay: 0.5, ease: "easeOut", onUpdate: (v) => setShownXp(Math.round(v)) });
    return () => run.stop();
  }, [xp, still]);

  return (
    <>
      <div className="relative mx-auto mb-5 h-40 w-40">
        <svg viewBox="0 0 160 160" className="h-full w-full -rotate-90" aria-hidden>
          <circle cx="80" cy="80" r={R} fill="none" strokeWidth="12" className="stroke-secondary" />
          <motion.circle cx="80" cy="80" r={R} fill="none" strokeWidth="12" strokeLinecap="round" className="stroke-primary"
            strokeDasharray={LENGTH}
            initial={{ strokeDashoffset: still ? LENGTH * (1 - percent / 100) : LENGTH }}
            animate={{ strokeDashoffset: LENGTH * (1 - percent / 100) }}
            transition={{ duration: still ? 0 : 1, delay: still ? 0 : 0.2, ease: "easeOut" }} />
        </svg>
        <img src={avatar.image} alt="" className="absolute inset-0 m-auto h-24 w-24 rounded-full object-cover" />
        <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 rounded-full border border-primary/40 bg-card px-3 py-0.5 text-sm font-bold text-primary">
          {percent}%
        </span>
      </div>
      <h2 className="mb-1 text-2xl font-bold text-foreground">Lecție completă!</h2>
      <p className="mb-4 text-sm text-muted-foreground">Ai răspuns corect la {correct}/{total} exerciții</p>
      <div className={`mb-2 inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-lg font-bold tabular-nums ${xp > 0 ? "bg-xp/15 text-xp" : "bg-muted text-muted-foreground"}`}>
        <Zap className="h-5 w-5" /> {xp > 0 ? `+${shownXp}` : 0} XP
      </div>
      <div className="mb-6 min-h-4 text-xs text-muted-foreground">{note}</div>
      <div className="space-y-3">
        <Button className="h-auto min-h-14 w-full whitespace-normal rounded-xl py-2 text-base font-bold" onClick={nextTitle ? onNext : onBack}>
          {nextTitle ? "Lecția următoare" : "Vezi capitolul"} <ArrowRight />
        </Button>
        {nextTitle && (
          <>
            <p className="text-xs text-muted-foreground">Urmează: <span className="text-foreground">{nextTitle}</span></p>
            <Button variant="ghost" className="touch-target w-full" onClick={onBack}>Înapoi la capitol</Button>
          </>
        )}
      </div>
    </>
  );
};

export default LessonComplete;
