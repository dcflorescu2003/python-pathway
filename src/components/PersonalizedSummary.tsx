import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, Crown, RotateCcw, Target, TrendingUp } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import type { Chapter } from "@/hooks/useChapters";
import type { UserProgress } from "@/hooks/useProgress";

interface LessonStat {
  id: string;
  title: string;
  chapterTitle: string;
  chapterId: string;
  score: number;
}

interface Props {
  chapters: Chapter[];
  progress: UserProgress;
}

const RING = 2 * Math.PI * 43;

const PersonalizedSummary = ({ chapters, progress }: Props) => {
  const [expanded, setExpanded] = useState(false);
  const navigate = useNavigate();

  const { strengths, weaknesses, improvable, avgScore, totalCompleted, solvedProblems, perfectCount } = useMemo(() => {
    const allStats: LessonStat[] = [];
    let solvedProblems = 0;

    for (const chapter of chapters) {
      for (const lesson of chapter.lessons) {
        const completed = progress.completedLessons[lesson.id];
        if (completed?.completed) {
          allStats.push({
            id: lesson.id,
            title: lesson.title,
            chapterTitle: chapter.title,
            chapterId: chapter.id,
            score: completed.score,
          });
        }
      }
    }

    for (const key of Object.keys(progress.completedLessons)) {
      if (key.startsWith("problem-") && progress.completedLessons[key]?.completed) {
        solvedProblems++;
      }
    }

    if (allStats.length === 0) {
      return { strengths: [], weaknesses: [], improvable: [], avgScore: 0, totalCompleted: 0, solvedProblems, perfectCount: 0 };
    }

    const sorted = [...allStats].sort((a, b) => a.score - b.score);
    const avg = Math.round(allStats.reduce((s, l) => s + l.score, 0) / allStats.length);

    const weak = sorted.filter((l) => l.score < 80).slice(0, 5);
    const strong = sorted.filter((l) => l.score >= 90).reverse().slice(0, 3);
    const improvable = sorted.filter((l) => l.score >= 80 && l.score < 100).slice(0, 3);
    const perfectCount = allStats.filter((l) => l.score >= 100).length;

    return { strengths: strong, weaknesses: weak, improvable, avgScore: avg, totalCompleted: allStats.length, solvedProblems, perfectCount };
  }, [chapters, progress]);


  if (totalCompleted < 3) return null;

  const scoreColor = avgScore >= 80 ? "hsl(var(--primary))" : avgScore >= 60 ? "hsl(var(--warning))" : "hsl(var(--destructive))";
  const advice = weaknesses[0] ?? improvable[0];

  const row = (l: LessonStat, tone: string, clickable: boolean) => {
    const content = (
      <>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-foreground">{l.title}</p>
          <p className="truncate text-xs text-muted-foreground">{l.chapterTitle}</p>
        </div>
        <Progress value={l.score} color={`hsl(var(--${tone}))`} className="h-2 w-14 shrink-0" aria-hidden="true" />
        <span className="w-10 shrink-0 text-right text-xs font-bold" style={{ color: `hsl(var(--${tone}))` }}>{l.score}%</span>
      </>
    );
    return clickable ? (
      <button key={l.id} type="button" onClick={() => navigate(`/lesson/${l.id}`)}
        className="option-3d flex w-full items-center gap-3 rounded-xl border border-border bg-card p-3 text-left">
        {content}
      </button>
    ) : (
      <div key={l.id} className="flex items-center gap-3 rounded-xl bg-secondary/50 p-3">{content}</div>
    );
  };

  const group = (title: string, Icon: typeof Target, tone: string, list: LessonStat[], clickable: boolean) =>
    list.length > 0 && (
      <div className="mt-5">
        <h4 className="mb-2 flex items-center gap-2 text-sm font-bold text-foreground">
          <Icon className="h-4 w-4" style={{ color: `hsl(var(--${tone}))` }} aria-hidden="true" /> {title}
        </h4>
        <div className="space-y-2">{list.map((l) => row(l, tone, clickable))}</div>
      </div>
    );

  return (
    <motion.section
      aria-label="Sumar personalizat"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.12 }}
      className="surface-3d mb-6 rounded-2xl border border-yellow-500/35 bg-card p-5"
      style={{ backgroundImage: "radial-gradient(120% 120% at 100% 0%, hsl(45 95% 55% / 0.16), transparent 60%)" }}
    >
      <button type="button" onClick={() => setExpanded(!expanded)} aria-expanded={expanded} className="flex w-full items-center gap-2 text-left">
        <Crown className="h-5 w-5 fill-yellow-500 text-yellow-500" aria-hidden="true" />
        <h3 className="flex-1 text-base font-bold text-foreground">Sumar personalizat</h3>
        <span className="text-xs font-semibold text-yellow-500">{expanded ? "Restrânge" : "Detalii"}</span>
        <ChevronDown className={`h-4 w-4 text-yellow-500 transition-transform ${expanded ? "rotate-180" : ""}`} aria-hidden="true" />
      </button>

      <div className="mt-4 flex items-center gap-5">
        <div className="relative h-24 w-24 shrink-0">
          <svg viewBox="0 0 100 100" className="-rotate-90" aria-hidden="true">
            <circle cx="50" cy="50" r="43" fill="none" strokeWidth="10" className="stroke-secondary" />
            <circle cx="50" cy="50" r="43" fill="none" strokeWidth="10" strokeLinecap="round" stroke={scoreColor}
              strokeDasharray={`${(avgScore / 100) * RING} ${RING}`} />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-xl font-extrabold leading-none text-foreground">{avgScore}%</span>
            <span className="mt-1 text-[11px] text-muted-foreground">scor mediu</span>
          </div>
        </div>
        <dl className="min-w-0 flex-1 space-y-2 text-sm">
          {[
            ["Lecții terminate", totalCompleted],
            ["Lecții cu scor maxim", perfectCount],
            ["Probleme rezolvate", solvedProblems],
          ].map(([label, value]) => (
            <div key={label} className="flex items-baseline justify-between gap-3">
              <dt className="text-muted-foreground">{label}</dt>
              <dd className="text-lg font-extrabold leading-none text-foreground">{value}</dd>
            </div>
          ))}
        </dl>
      </div>

      {!expanded && advice && (
        <button type="button" onClick={() => navigate(`/lesson/${advice.id}`)}
          className="option-3d mt-4 flex w-full items-center gap-3 rounded-xl border border-border bg-card p-3 text-left">
          <RotateCcw className="h-5 w-5 shrink-0 text-yellow-500" aria-hidden="true" />
          <span className="min-w-0 flex-1">
            <span className="block text-xs text-muted-foreground">Îți recomandăm să repeți</span>
            <span className="block truncate text-sm font-semibold text-foreground">{advice.title}</span>
          </span>
          <span className="shrink-0 text-sm font-bold text-yellow-500">{advice.score}%</span>
        </button>
      )}

      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            {group("Mai exersează", Target, "warning", weaknesses, true)}
            {group("Aproape de scorul maxim", RotateCcw, "improve", improvable, true)}
            {group("Te descurci excelent", TrendingUp, "primary", strengths, false)}
            {!advice && <p className="mt-4 text-sm text-primary">Ai scorul maxim la toate lecțiile terminate. Felicitări!</p>}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.section>
  );
};

export default PersonalizedSummary;
