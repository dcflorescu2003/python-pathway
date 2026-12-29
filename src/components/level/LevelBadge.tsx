import { cn } from "@/lib/utils";
import type { LevelInfo } from "@/data/levels";

interface Props {
  tier: LevelInfo;
  /** Diametrul inelului, în pixeli. */
  size?: number;
  /** 0–100; fără valoare, inelul nu se desenează. */
  progress?: number;
  locked?: boolean;
  className?: string;
}

const STROKE = 6;

/** Insigna treptei: imaginea, cu inelul de progres în jurul ei. */
const LevelBadge = ({ tier, size = 88, progress, locked, className }: Props) => {
  const r = (100 - STROKE) / 2;
  const length = 2 * Math.PI * r;
  const value = Math.min(100, Math.max(0, progress ?? 0));
  const ring = progress !== undefined;

  return (
    <div
      className={cn("relative shrink-0 rounded-full", className)}
      style={{
        width: size,
        height: size,
        background: locked ? undefined : `radial-gradient(circle, hsl(${tier.color} / 0.35), transparent 72%)`,
        filter: locked ? undefined : `drop-shadow(0 ${Math.round(size / 18)}px ${Math.round(size / 9)}px hsl(${tier.color} / 0.35))`,
      }}
    >
      {ring && (
        <svg viewBox="0 0 100 100" className="absolute inset-0 -rotate-90" aria-hidden="true">
          <circle cx="50" cy="50" r={r} fill="none" strokeWidth={STROKE} className="stroke-secondary" />
          {value > 0 && (
            <circle
              cx="50" cy="50" r={r} fill="none" strokeWidth={STROKE} strokeLinecap="round"
              stroke={`hsl(${tier.color})`}
              strokeDasharray={`${(value / 100) * length} ${length}`}
              className="transition-[stroke-dasharray] duration-700"
            />
          )}
        </svg>
      )}
      <img
        src={tier.image}
        alt=""
        className={cn("absolute rounded-full object-contain", locked && "opacity-50 grayscale")}
        style={ring ? { inset: "10%", width: "80%", height: "80%" } : { inset: 0, width: "100%", height: "100%" }}
      />
    </div>
  );
};

export default LevelBadge;
