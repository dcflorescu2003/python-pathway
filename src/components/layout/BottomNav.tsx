import type { CSSProperties } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Home, Trophy, Code, UserCircle } from "lucide-react";
import { motion } from "framer-motion";
import { useIsTeacher } from "@/hooks/useIsTeacher";

const BottomNav = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { isTeacher } = useIsTeacher();

  const tabs = [
    { path: "/", icon: Home, label: "Acasă", color: "--primary" },
    { path: "/problems", icon: Code, label: "Probleme", color: "--accent" },
    { path: "/leaderboard", icon: Trophy, label: "Clasament", color: "--warning" },
    { path: "/auth", icon: UserCircle, label: isTeacher ? "Prof" : "Cont", color: "--xp" },
  ];

  return (
    <nav
      aria-label="Navigare principală"
      className="app-dock-wrap pointer-events-none fixed inset-x-0 bottom-0 z-50 px-3 pt-6 pb-[calc(var(--sab)-12px)]"
    >
      <div className="app-dock pointer-events-auto mx-auto flex h-16 max-w-md items-stretch gap-1 rounded-[1.4rem] p-1.5">
        {tabs.map((tab) => {
          const isActive = location.pathname === tab.path;
          const Icon = tab.icon;

          return (
            <button
              key={tab.path}
              onClick={() => navigate(tab.path)}
              aria-current={isActive ? "page" : undefined}
              style={{ "--tab": `var(${tab.color})` } as CSSProperties}
              className="relative flex min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-2xl active:scale-95 transition-transform"
            >
              {isActive && (
                <motion.span
                  layoutId="bottomNavIndicator"
                  className="app-dock-active absolute inset-0 rounded-2xl"
                  transition={{ type: "spring", stiffness: 500, damping: 34 }}
                />
              )}
              <Icon
                strokeWidth={isActive ? 2.5 : 2}
                className={`relative h-[22px] w-[22px] transition-colors ${
                  isActive ? "app-dock-icon" : "text-muted-foreground"
                }`}
              />
              <span
                className={`relative text-[11px] leading-tight transition-colors ${
                  isActive ? "font-bold text-foreground" : "font-medium text-muted-foreground"
                }`}
              >
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};

export default BottomNav;
