import GradeSections from '@/components/home/GradeSections';
import GradeOnboarding from '@/components/onboarding/GradeOnboarding';
import { useStudentGrade } from '@/hooks/useStudentGrade';
import { chaptersForGrade, chapterProgressLock } from '@/lib/gradePath';
import { isChallengeExpired } from "@/lib/challengeDeadline";
import { useState, useEffect, useRef } from "react";
import { Capacitor } from "@capacitor/core";
import LandingPage from "@/pages/web/LandingPage";
import PyroLogo from "@/components/brand/PyroLogo";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useChapters } from "@/hooks/useChapters";
import { useXPThresholds, getLevelFromXP, getXPForNextLevel } from "@/hooks/useXPThresholds";
import { getLevelInfo } from "@/data/levels";
import { useProgress } from "@/hooks/useProgress";
import { useChallenges } from "@/hooks/useChallenges";
import { schools, getSelectedSchool, setSelectedSchool, clearSelectedSchool } from "@/data/schools";
import { filterAndSortSchools } from "@/lib/searchUtils";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { motion, AnimatePresence } from "framer-motion";
import { Flame, Heart, Zap, Trophy, Crown, School, ChevronDown, Plus, Target, BookOpen, Code, Lock, Info } from "lucide-react";
import SkipChallengeDialog from "@/components/SkipChallengeDialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

const COOLDOWN_KEY_PREFIX = "pyro-skip-cooldown:";
import { toast } from "@/hooks/use-toast";
import PremiumDialog from "@/components/PremiumDialog";
import TeacherPremiumDialog from "@/components/TeacherPremiumDialog";
import LevelRoadmap from "@/components/LevelRoadmap";
import SchoolOnboarding from "@/components/onboarding/SchoolOnboarding";

import { useSubscription } from "@/hooks/useSubscription";
import CouponExpiredDialog from "@/components/CouponExpiredDialog";
import { supabase } from "@/integrations/supabase/client";

import NotificationBell from "@/components/NotificationBell";
import LoadingScreen from "@/components/states/LoadingScreen";
import LevelUpDialog from "@/components/LevelUpDialog";
import StreakDialog from "@/components/StreakDialog";
import PersonalizedSummary from "@/components/PersonalizedSummary";
import RefillLivesDialog from "@/components/RefillLivesDialog";
import LivesRefilledDialog from "@/components/LivesRefilledDialog";
import ComebackDialog from "@/components/ComebackDialog";
import MotivationalTipCard from "@/components/tips/MotivationalTipCard";
import { useMotivationalTip } from "@/hooks/useMotivationalTip";
import TeacherVerificationTipCard from "@/components/teacher/TeacherVerificationTipCard";
import { useTeacherVerificationTip } from "@/hooks/useTeacherVerificationTip";
import TeacherTestsCard from "@/components/home/TeacherTestsCard";
import { useSeoHead } from "@/hooks/useSeoHead";




const Index = (): JSX.Element => {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const gradeSettings = useStudentGrade();
  // Descrierea tabloului de bord doar pentru utilizatori conectați; vizitatorii
  // (și crawlerele) primesc descrierea paginii publice din LandingPage.
  useSeoHead({
    title: user ? "PyRo — Învață Python pas cu pas" : undefined,
    description: user ? "Tablou de bord PyRo: lecții interactive de Python, probleme rezolvate, XP și clasamente pentru elevi de liceu." : undefined,
    canonicalPath: "/",
  });
  const { progress, setLivesFromReward, pendingAwards } = useProgress();
  const { data: chapters, isLoading: chaptersLoading } = useChapters();
  const { challenges: allChallenges, isChallenge } = useChallenges();
  const challenges = allChallenges.filter((c) => !isChallengeExpired(c.due_date));
  
  const [needsOnboarding, setNeedsOnboarding] = useState<boolean | null>(null);
  const [selectedSchool, setSchool] = useState(getSelectedSchool());
  const [showSchoolPicker, setShowSchoolPicker] = useState(false);
  const [showAddSchool, setShowAddSchool] = useState(false);
  const [newSchoolName, setNewSchoolName] = useState("");
  const [showPremium, setShowPremium] = useState(false);
  const [showChallenges, setShowChallenges] = useState(false);
  const [showRoadmap, setShowRoadmap] = useState(false);
  const [showRefillLives, setShowRefillLives] = useState(false);
  const { couponExpired, couponType, dismissCouponExpired, startCheckout } = useSubscription();
  const [schoolSearch, setSchoolSearch] = useState("");
  const [showLevelUp, setShowLevelUp] = useState(false);
  const [showStreak, setShowStreak] = useState(false);
  const [bestStreak, setBestStreak] = useState(0);
  const [teacherStatus, setTeacherStatus] = useState<string | null>(null);
  const [showTeacherPremium, setShowTeacherPremium] = useState(false);
  const [lockedChapterInfo, setLockedChapterInfo] = useState<{
    chapterTitle: string;
    firstLessonId: string;
    firstLessonTitle: string;
    prevChapterTitle: string | null;
    cooldownMs: number;
  } | null>(null);
  const [skipDialog, setSkipDialog] = useState<{ lessonId: string; title: string; cooldownMs: number } | null>(null);
  const [showTeacherPremiumPopup, setShowTeacherPremiumPopup] = useState(false);
  const [showLivesRefilled, setShowLivesRefilled] = useState(false);
  const [showComeback, setShowComeback] = useState(false);
  const [comebackDays, setComebackDays] = useState(0);

  const { type: tipType, markShown: markTipShown, dismiss: dismissTip } = useMotivationalTip();
  const { show: showTeacherVerifyTip, dismiss: dismissTeacherVerifyTip, details: teacherVerifyDetails } = useTeacherVerificationTip();
  useEffect(() => {
    if (tipType) markTipShown(tipType);
  }, [tipType, markTipShown]);

  // În aplicația nativă, vizitatorii fără sesiune merg direct la autentificare.
  // Pe web rămân pe "/" și văd pagina publică de prezentare (indexabilă de Google).
  useEffect(() => {
    if (authLoading) return;
    if (!user && Capacitor.isNativePlatform()) {
      // Wait a beat for auth state to settle after OAuth redirects
      const timeout = setTimeout(() => {
        navigate("/auth", { replace: true });
      }, 1500);
      return () => clearTimeout(timeout);
    }
  }, [authLoading, user, navigate]);

  // Fetch best_streak + teacher_status + check comeback / lives refilled
  useEffect(() => {
    if (!user) return;
    supabase
      .from("profiles")
      .select("best_streak, teacher_status, last_activity_date, last_comeback_shown_at, lives, lives_refilled_dialog_shown_at, is_premium")
      .eq("user_id", user.id)
      .single()
      .then(({ data }) => {
        if (data?.best_streak != null) setBestStreak(data.best_streak);
        if (data?.teacher_status != null) setTeacherStatus(data.teacher_status);

        const todayStr = new Date().toISOString().split("T")[0];

        // Comeback: ultima activitate >7 zile, dialog nemaifișat în ultimele 7 zile
        if (data?.last_activity_date) {
          const lastDate = new Date(data.last_activity_date);
          const diffMs = Date.now() - lastDate.getTime();
          const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
          if (diffDays >= 7) {
            const lastComeback = data.last_comeback_shown_at;
            const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split("T")[0];
            if (!lastComeback || lastComeback < sevenDaysAgo) {
              setComebackDays(diffDays);
              setShowComeback(true);
              supabase
                .from("profiles")
                .update({ last_comeback_shown_at: todayStr })
                .eq("user_id", user.id)
                .then();
            }
          }
        }

        // Lives refilled: lives = 5, fără inimi nelimitate (Premium sau profesor verificat), dialog nemaifișat azi
        const hasUnlimited = data?.is_premium || data?.teacher_status === "verified";
        if (data?.lives === 5 && !hasUnlimited && data?.lives_refilled_dialog_shown_at !== todayStr) {
          setShowLivesRefilled(true);
          supabase
            .from("profiles")
            .update({ lives_refilled_dialog_shown_at: todayStr })
            .eq("user_id", user.id)
            .then();
        }
      });
  }, [user]);

  useEffect(() => {
    if (!user) return;
    const checkOnboarding = async () => {
      const { data } = await supabase
        .from("profiles")
        .select("school_id")
        .eq("user_id", user.id)
        .single();
      if (data?.school_id && data.school_id !== "skipped") {
        setSelectedSchool(data.school_id);
        setSchool(data.school_id);
      }
      setNeedsOnboarding(!data?.school_id);
    };
    checkOnboarding();
  }, [user]);

  const { xpPerLevel } = useXPThresholds();
  const level = getLevelFromXP(progress.xp, xpPerLevel);
  const xpToNext = getXPForNextLevel(progress.xp, xpPerLevel);
  const xpInLevel = Math.round(xpPerLevel) - xpToNext;
  const levelInfo = getLevelInfo(level);

  // Show premium popup max once per day for non-premium users
  const [showPremiumPopup, setShowPremiumPopup] = useState(false);
  useEffect(() => {
    if (!user || progress.isPremium || authLoading) return;
    const today = new Date().toDateString();
    const lastShown = localStorage.getItem("pyro-premium-popup-date");
    if (lastShown === today) return;
    const timer = setTimeout(() => {
      if (teacherStatus === "verified") {
        setShowTeacherPremiumPopup(true);
      } else {
        setShowPremiumPopup(true);
      }
      localStorage.setItem("pyro-premium-popup-date", today);
    }, 1500);
    return () => clearTimeout(timer);
  }, [user, progress.isPremium, authLoading, teacherStatus]);

  // Level Up dialog: show exactly once per level reached (lifetime, per user)
  const levelInitialized = useRef(false);
  useEffect(() => {
    if (!user) return;
    // Wait for real data — skip if XP is still 0 (default/loading state)
    if (progress.xp <= 0 && level <= 0) return;

    const celebratedKey = `pyro-max-level-celebrated-${user.id}`;
    const maxCelebrated = parseInt(localStorage.getItem(celebratedKey) || "0", 10);

    if (!levelInitialized.current) {
      levelInitialized.current = true;
      if (maxCelebrated === 0) {
        // First-ever load for this user — seed without popup
        localStorage.setItem(celebratedKey, String(level));
        return;
      }
    }

    if (level > maxCelebrated && maxCelebrated > 0) {
      setShowLevelUp(true);
      localStorage.setItem(celebratedKey, String(level));
    }
  }, [level, progress.xp, user]);

  if (user && gradeSettings.isLoading) return <LoadingScreen />;
  if (user && gradeSettings.isError) return <div className="p-8" role="alert">Nu am putut încărca profilul. <Button onClick={() => gradeSettings.refetch()}>Reîncearcă</Button></div>;

  if (needsOnboarding === true) {
    return <SchoolOnboarding onComplete={async () => {
      await gradeSettings.refetch();
      setNeedsOnboarding(false);
      setSchool(getSelectedSchool());
    }} />;
  }

  if (user && gradeSettings.needsSelection) return <GradeOnboarding />;

  const isReady = !chaptersLoading && !!chapters;

  const filteredSchools = filterAndSortSchools(schools, schoolSearch, 50);

  const handleSelectSchool = (schoolId: string) => {
    setSelectedSchool(schoolId);
    setSchool(schoolId);
    setShowSchoolPicker(false);
  };

  const handleAddSchool = () => {
    if (!newSchoolName.trim()) return;
    toast({
      title: "Cerere trimisă! 📬",
      description: `Liceul "${newSchoolName}" va fi adăugat după aprobare.`,
    });
    setNewSchoolName("");
    setShowAddSchool(false);
  };

  const handleRemoveSchool = () => {
    clearSelectedSchool();
    setSchool(null);
    setShowSchoolPicker(false);
  };

  const currentSchool = schools.find((s) => s.id === selectedSchool);

  // Vizitator web fără cont: pagina publică de prezentare (indexabilă).
  if (!authLoading && !user && !Capacitor.isNativePlatform()) {
    return <LandingPage />;
  }

  return (
    <AnimatePresence mode="wait">
      {!isReady ? (
        <motion.div
          key="skeleton"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
        >
          <LoadingScreen />
        </motion.div>
      ) : (
        <motion.div
          key="content"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
          className="min-h-screen bg-background"
        >
      <AnimatePresence>
        {showTeacherVerifyTip && (
          <TeacherVerificationTipCard
            key="tip-teacher-verify"
            onDismiss={dismissTeacherVerifyTip}
            details={teacherVerifyDetails}
          />
        )}
        {!showTeacherVerifyTip && tipType === "lessons" && (
          <MotivationalTipCard
            key="tip-lessons"
            icon="🎯"
            title="Poți mai mult!"
            message="Ai lecții unde ai obținut sub 70%. Reia-le și urcă până la 100% 💪"
            gradientClass="from-primary via-primary to-accent"
            onDismiss={dismissTip}
          />
        )}
        {!showTeacherVerifyTip && tipType === "problems" && (
          <MotivationalTipCard
            key="tip-problems"
            icon="💻"
            title="Antrenează-te la probleme"
            message="Deschide pyroskill.info pe PC — experiența la probleme e mult mai confortabilă pe ecran mare 🧩"
            gradientClass="from-accent via-cyan-500 to-primary"
            onDismiss={dismissTip}
          />
        )}
      </AnimatePresence>

      <header className={`sticky top-0 z-40 border-b backdrop-blur-md pt-[var(--sat)] ${
        progress.isPremium 
          ? "border-yellow-500/30 bg-gradient-to-r from-yellow-500/10 via-background/90 to-yellow-500/10" 
          : "border-border bg-background/80"
      }`}>
        <div className="flex items-center justify-between px-4 py-3">
          <PyroLogo size="sm" premium={progress.isPremium} />

          <div className="flex items-center gap-3">
            <NotificationBell />
            {!progress.isPremium && (
              <button onClick={() => teacherStatus === "verified" ? setShowTeacherPremium(true) : setShowPremium(true)} className="text-yellow-500 active:scale-95 transition-transform" aria-label="Upgrade la Premium">
                <Crown className="h-5 w-5" />
              </button>
            )}
            <button onClick={() => setShowStreak(true)} className="flex items-center gap-1 text-warning relative" aria-label={`Streak: ${progress.streak} zile`}>
              <motion.div
                animate={progress.streak > 0 ? {
                  scale: [1, 1.2, 1],
                  rotate: [0, -5, 5, 0],
                } : {}}
                transition={{
                  duration: 1.5,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              >
                <Flame className={`h-5 w-5 ${progress.streak > 0 ? "text-orange-500 drop-shadow-[0_0_6px_rgba(249,115,22,0.6)]" : "text-muted-foreground"}`} />
              </motion.div>
              {progress.streak > 0 && (
                <motion.div
                  className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-orange-400"
                  animate={{ opacity: [0.4, 1, 0.4], scale: [0.8, 1.1, 0.8] }}
                  transition={{ duration: 1, repeat: Infinity }}
                />
              )}
              <span className={`text-sm font-bold ${progress.streak > 0 ? "text-orange-500" : "text-muted-foreground"}`}>{progress.streak}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                if (progress.hasUnlimitedLives) {
                  toast({
                    title: "Ai inimi nelimitate ❤️",
                    description: progress.isPremium ? "Beneficiu Premium." : "Inimile tale nu se consumă.",
                  });
                  return;
                }
                if (progress.lives >= 5) {
                  toast({ title: "Inimile sunt pline ❤️", description: "Ai deja maxim de inimi." });
                  return;
                }
                setShowRefillLives(true);
              }}
              className="flex items-center gap-1 text-destructive touch-target px-1 -mx-1 rounded-md hover:bg-destructive/10 active:scale-95 transition-all"
              aria-label="Reîncarcă inimile"
            >
              <Heart className="h-5 w-5" />
              <span className="text-sm font-bold">{progress.hasUnlimitedLives ? "∞" : progress.lives}</span>
            </button>
            <div className="flex items-center gap-1 text-xp" title={pendingAwards > 0 ? "Se sincronizează XP-ul…" : undefined}>
              <Zap className="h-5 w-5" />
              <span className="text-sm font-bold">{progress.xp}</span>
              {pendingAwards > 0 && (
                <span className="ml-0.5 h-1.5 w-1.5 animate-pulse rounded-full bg-muted-foreground" aria-label="Se sincronizează XP-ul" />
              )}
            </div>

          </div>
        </div>
      </header>

      <main className="px-4 pt-6 pb-32">
        <h1 className="text-2xl font-bold text-foreground mb-4">{gradeSettings.isTeacher ? "Lecții pentru toate clasele" : "Parcursul tău Python"}</h1>
        <TeacherTestsCard />


        


        

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-4">
          <button
            onClick={() => setShowSchoolPicker(!showSchoolPicker)}
            className="w-full flex items-center gap-2 rounded-xl border border-border bg-card p-3 text-left active:scale-[0.98] transition-all"
          >
            <School className="h-5 w-5 text-primary shrink-0" />
            <span className="flex-1 text-sm text-foreground font-medium truncate">
              {currentSchool ? `${currentSchool.name}` : "Alege liceul tău"}
            </span>
            <ChevronDown className={`h-4 w-4 text-muted-foreground transition-transform ${showSchoolPicker ? "rotate-180" : ""}`} />
          </button>

          {showSchoolPicker && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="mt-2 rounded-xl border border-border bg-card overflow-hidden">
              <div className="p-2 border-b border-border">
                <Input placeholder="Caută liceu sau oraș..." value={schoolSearch} onChange={(e) => setSchoolSearch(e.target.value)} className="h-9 text-sm" autoFocus />
              </div>
              {filteredSchools.length > 0 ? (
                <div className="max-h-48 overflow-y-auto">
                  {filteredSchools.map((school) => (
                    <button key={school.id} onClick={() => handleSelectSchool(school.id)}
                      className={`w-full text-left px-4 py-3 text-sm border-b border-border last:border-0 transition-colors ${
                        selectedSchool === school.id ? "bg-primary/10 text-primary font-bold" : "text-foreground hover:bg-secondary"
                      }`}>
                      {school.name} <span className="text-foreground/50">— {school.city}</span>
                    </button>
                  ))}
                  {!schoolSearch.trim() && schools.length > 50 && (
                    <p className="px-4 py-2 text-xs text-muted-foreground text-center">Caută pentru a vedea mai multe...</p>
                  )}
                </div>
              ) : (
                <p className="px-4 py-3 text-sm text-foreground/50">Niciun liceu găsit.</p>
              )}
              {selectedSchool && (
                <button onClick={handleRemoveSchool} className="w-full text-left px-4 py-3 text-sm text-destructive border-t border-border">Elimină selecția</button>
              )}
              {!showAddSchool ? (
                <button onClick={() => setShowAddSchool(true)} className="w-full flex items-center gap-2 px-4 py-3 text-sm text-primary border-t border-border">
                  <Plus className="h-4 w-4" /> Adaugă liceul tău
                </button>
              ) : (
                <div className="p-3 border-t border-border space-y-2">
                  <Input placeholder="Numele liceului..." value={newSchoolName} onChange={(e) => setNewSchoolName(e.target.value)} className="text-sm" />
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" onClick={() => setShowAddSchool(false)} className="flex-1">Anulează</Button>
                    <Button size="sm" onClick={handleAddSchool} disabled={!newSchoolName.trim()} className="flex-1">Trimite cererea</Button>
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}
          onClick={() => setShowRoadmap(true)}
          className="mb-6 rounded-xl border border-border bg-card p-5 glow-primary cursor-pointer active:scale-[0.98] transition-transform">
          <div className="flex items-center justify-between mb-3">
            <div>
              <p className="text-sm text-muted-foreground">Nivel {level}</p>
              <p className="text-lg font-bold text-foreground">
                {levelInfo.name} {progress.isPremium && <span className="text-yellow-500">👑</span>}
              </p>
            </div>
            <img src={levelInfo.image} alt={levelInfo.name}
              className="rounded-full object-cover"
              style={{ width: `${Math.round(48 * levelInfo.scale)}px`, height: `${Math.round(48 * levelInfo.scale)}px` }} />
          </div>
          <button onClick={() => setShowRoadmap(true)} className="w-full text-left active:scale-[0.98] transition-transform">
            <Progress value={(xpInLevel / Math.round(xpPerLevel)) * 100} className="h-2 cursor-pointer" />
            <p className="mt-1 text-xs text-muted-foreground">{xpInLevel}/{Math.round(xpPerLevel)} XP pentru nivelul {level + 1} · <span className="text-primary">Drumul spre Master of Python →</span></p>
          </button>
        </motion.div>

        {/* Active challenges */}
        {challenges.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }} className="mb-4">
            <Card className="border-primary/30 bg-primary/5">
              <CardContent className="p-4">
                <button
                  onClick={() => setShowChallenges(!showChallenges)}
                  className="w-full flex items-center gap-2"
                >
                  <Target className="h-5 w-5 text-primary" />
                  <h3 className="text-sm font-bold text-foreground">Vezi provocări ({challenges.filter(c => !progress.completedLessons[c.item_id]?.completed).length})</h3>
                  <span className="ml-auto text-[10px] font-bold text-primary bg-primary/10 px-2 py-0.5 rounded-full">+10% XP</span>
                  <ChevronDown className={`h-4 w-4 text-muted-foreground transition-transform ${showChallenges ? "rotate-180" : ""}`} />
                </button>
                {showChallenges && (
                  <div className="space-y-2 mt-3">
                    {challenges
                      .filter((c) => !progress.completedLessons[c.item_id]?.completed)
                      .slice(0, 5)
                      .map((c) => (
                        <button
                          key={c.id}
                          onClick={() =>
                            c.item_type === "lesson"
                              ? navigate(`/lesson/${c.item_id}`)
                              : c.tandem_enabled
                              ? navigate(`/tandem/${c.id}`)
                              : navigate(`/problem/${c.item_id}`)
                          }
                          className="w-full flex items-center gap-2 rounded-lg bg-card border border-border p-2.5 text-left hover:border-primary/50 transition-colors"
                        >
                          {c.item_type === "lesson" ? (
                            <BookOpen className="h-4 w-4 text-primary shrink-0" />
                          ) : (
                            <Code className="h-4 w-4 text-accent-foreground shrink-0" />
                          )}
                          <span className="text-sm text-foreground truncate flex-1">{c.item_title}</span>
                          <span className="text-[10px] text-muted-foreground">{c.class_name}</span>
                        </button>
                      ))}
                    {challenges.filter((c) => !progress.completedLessons[c.item_id]?.completed).length === 0 && (
                      <p className="text-xs text-muted-foreground text-center py-1">✅ Toate provocările completate!</p>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        )}

        {progress.isPremium && chapters && (
          <PersonalizedSummary chapters={chapters} progress={progress} />
        )}

        <GradeSections availableGrades={[...new Set(chapters.filter(c => c.lessons.length > 0).map(c => c.grade ?? 9))]}>
          {(grade) => chaptersForGrade(chapters, grade).map((chapter, idx) => {
            const completedCount = chapter.lessons.filter((l) => !!progress.completedLessons[l.id]).length;
            const totalLessons = chapter.lessons.length;
            
            const lock = chapterProgressLock(chapters, chapter, progress.completedLessons, gradeSettings.startGrade, gradeSettings.isTeacher);
            const isLocked = !!lock;

            const handleChapterClick = () => {
              if (!isLocked) {
                navigate(`/chapter/${chapter.id}`);
                return;
              }
              const firstLesson = chapter.lessons[0];
              if (!firstLesson) return;
              let cooldownMs = 0;
              try {
                const stored = localStorage.getItem(`${COOLDOWN_KEY_PREFIX}${firstLesson.id}`);
                if (stored) cooldownMs = Math.max(0, parseInt(stored, 10) - Date.now());
              } catch {}
              const prevChapter = lock?.previous;
              setLockedChapterInfo({
                chapterTitle: chapter.title,
                firstLessonId: firstLesson.id,
                firstLessonTitle: firstLesson.title,
                prevChapterTitle: prevChapter?.title ?? null,
                cooldownMs,
              });
            };

            return (
              <motion.div key={chapter.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.06 }}
                onClick={handleChapterClick}
                className={`group relative overflow-hidden rounded-xl border p-4 transition-all active:scale-[0.98] cursor-pointer ${
                  isLocked ? "border-yellow-500/30 bg-card/50 opacity-70 hover:opacity-90 hover:border-yellow-500/60" : "border-border bg-card hover:border-primary/50"
                }`}>
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-xl"
                    style={{ backgroundColor: `hsl(${chapter.color} / 0.15)` }}>
                    {chapter.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-mono text-muted-foreground uppercase tracking-wider">Capitol {chapter.number}</p>
                    <h2 className="text-base font-bold text-foreground truncate">{chapter.title}</h2>
                    <div className="mt-2 flex items-center gap-2">
                      <Progress value={totalLessons ? (completedCount / totalLessons) * 100 : 0} className="h-1.5 flex-1" />
                      <span className="text-[10px] font-mono text-muted-foreground whitespace-nowrap">{completedCount}/{totalLessons}</span>
                    </div>
                  </div>
                  {isLocked && (
                    <div className="relative flex items-center">
                      <Lock className="h-5 w-5 text-muted-foreground" />
                      <span className="absolute -top-1.5 -right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-yellow-500 text-black shadow-md">
                        <Zap className="h-2.5 w-2.5" />
                      </span>
                    </div>
                  )}
                  {completedCount === totalLessons && totalLessons > 0 && <Trophy className="h-5 w-5 text-warning" />}
                </div>
              </motion.div>
            );
          })}
        </GradeSections>

        {/* Support footer link */}
        <div className="mt-8 pt-6 border-t border-border flex flex-col items-center gap-2">
          <button
            onClick={() => navigate("/support")}
            className="text-xs text-muted-foreground hover:text-foreground underline underline-offset-4 transition-colors"
          >
            Ajutor & Suport
          </button>
          <div className="flex flex-wrap justify-center gap-2 text-[10px] text-muted-foreground">
            <button onClick={() => navigate("/privacy-policy")} className="hover:text-foreground">
              Confidențialitate
            </button>
            <span>·</span>
            <button onClick={() => navigate("/terms-of-use")} className="hover:text-foreground">
              Termeni (EULA)
            </button>
            <span>·</span>
            <button onClick={() => navigate("/delete-account")} className="hover:text-foreground">
              Șterge cont
            </button>
          </div>
        </div>
      </main>

      <PremiumDialog open={showPremium || showPremiumPopup} onOpenChange={(open) => { setShowPremium(open); setShowPremiumPopup(open); }} />
      <TeacherPremiumDialog open={showTeacherPremium || showTeacherPremiumPopup} onOpenChange={(open) => { setShowTeacherPremium(open); setShowTeacherPremiumPopup(open); }} />
      <LevelRoadmap open={showRoadmap} onOpenChange={setShowRoadmap} currentLevel={level} xpPerLevel={xpPerLevel} />
      <CouponExpiredDialog open={couponExpired} onOpenChange={(open) => { if (!open) dismissCouponExpired(); }} onSubscribe={startCheckout} onStayFree={dismissCouponExpired} couponType={couponType} />
      <LevelUpDialog open={showLevelUp} onOpenChange={setShowLevelUp} levelInfo={levelInfo} newLevel={level} />
      <StreakDialog open={showStreak} onOpenChange={setShowStreak} streak={progress.streak} bestStreak={Math.max(bestStreak, progress.streak)} lastActivityDate={progress.lastActivityDate} />
      <RefillLivesDialog open={showRefillLives} onOpenChange={setShowRefillLives} lives={progress.lives} isPremium={progress.hasUnlimitedLives} onLivesGranted={setLivesFromReward} />
      <LivesRefilledDialog open={showLivesRefilled} onOpenChange={setShowLivesRefilled} onStartLesson={() => { setShowLivesRefilled(false); }} />
      <ComebackDialog open={showComeback} onOpenChange={setShowComeback} daysAway={comebackDays} onResume={() => setShowComeback(false)} />

      <AlertDialog open={!!lockedChapterInfo} onOpenChange={(o) => { if (!o) setLockedChapterInfo(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <Lock className="h-5 w-5 text-yellow-500" />
              Capitol blocat
            </AlertDialogTitle>
            <AlertDialogDescription asChild>
              <div className="space-y-3 text-left">
                <p>
                  Capitolul <span className="font-semibold text-foreground">„{lockedChapterInfo?.chapterTitle}"</span> nu este încă disponibil.
                </p>
                <div className="rounded-lg border border-border bg-muted/40 p-3 text-sm">
                  <p className="flex items-center gap-2 font-medium text-foreground mb-1">
                    <Info className="h-4 w-4 text-primary" />
                    Cum îl deblochezi?
                  </p>
                  {lockedChapterInfo?.prevChapterTitle ? (
                    <p>
                      Termină cel puțin 50% din lecțiile capitolului anterior: <span className="font-semibold text-foreground">„{lockedChapterInfo.prevChapterTitle}"</span>.
                    </p>
                  ) : (
                    <p>Termină capitolul anterior pentru a continua.</p>
                  )}
                  <p className="mt-2 text-muted-foreground">
                    Alternativ, poți încerca o <span className="font-medium text-yellow-500">provocare de skip</span> — răspunzi corect la 20 de întrebări din lecțiile parcurse și deblochezi tot până la acest capitol.
                  </p>
                </div>
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Înțeles</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (!lockedChapterInfo) return;
                const info = lockedChapterInfo;
                setLockedChapterInfo(null);
                setSkipDialog({ lessonId: info.firstLessonId, title: info.firstLessonTitle, cooldownMs: info.cooldownMs });
              }}
              className="gap-1.5"
            >
              <Zap className="h-4 w-4" /> Încearcă skip challenge
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {skipDialog && (
        <SkipChallengeDialog
          open={!!skipDialog}
          onOpenChange={(o) => { if (!o) setSkipDialog(null); }}
          lessonId={skipDialog.lessonId}
          lessonTitle={skipDialog.title}
          realLives={progress.lives}
          cooldownRemainingMs={skipDialog.cooldownMs}
        />
      )}
    </motion.div>
      )}
    </AnimatePresence>
  );
};

export default Index;
