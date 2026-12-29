import { Play } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";

interface Props {
  chapter: { number: number; title: string; icon: string; color: string; lessons: unknown[] };
  lesson: { id: string; title: string };
  index: number;
  isFirst: boolean;
}

const ContinueLessonCard = ({ chapter, lesson, index, isFirst }: Props) => {
  const navigate = useNavigate();
  return (
    <section
      aria-label="Lecția următoare"
      className="surface-3d mb-4 rounded-2xl border bg-card p-5"
      style={{
        borderColor: `hsl(${chapter.color} / 0.35)`,
        backgroundImage: `linear-gradient(135deg, hsl(${chapter.color} / 0.22), hsl(${chapter.color} / 0.03) 65%)`,
      }}
    >
      <div className="flex items-center gap-4">
        <div className="icon-3d flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-2xl"
          style={{ backgroundColor: `hsl(${chapter.color} / 0.25)` }}>
          {chapter.icon}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xs text-muted-foreground">
            Capitolul {chapter.number} · Lecția {index + 1} din {chapter.lessons.length}
          </p>
          <h2 className="text-lg font-bold leading-snug text-foreground line-clamp-2">{lesson.title}</h2>
        </div>
      </div>
      <Button onClick={() => navigate(`/lesson/${lesson.id}`)} className="mt-4 h-14 w-full rounded-xl text-lg font-bold">
        <Play className="fill-current" /> {isFirst ? "Începe" : "Continuă lecția"}
      </Button>
    </section>
  );
};

export default ContinueLessonCard;
