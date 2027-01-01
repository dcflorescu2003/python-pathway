import type { CSSProperties } from "react";
import { useState, useMemo, useCallback, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getSelectedSchool, setSelectedSchool, schools } from "@/data/schools";
import { filterAndSortSchools, isBucharestSchool } from "@/lib/searchUtils";
import { getLevelInfo } from "@/data/levels";
import LevelBadge from "@/components/level/LevelBadge";
import { getLevelFromXP, getLevelPoints, useXPThresholds, type UpperGradeXP } from "@/hooks/useXPThresholds";
import { Flame, Zap, Medal, Loader2, Search, Trophy } from "lucide-react";
import { motion } from "framer-motion";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { getClassLeaderboardName, getPublicName } from "@/lib/leaderboardIdentity";

const medalColors = [
  "text-yellow-400",
  "text-gray-300",
  "text-amber-600",
];

type Tab = "class" | "school" | "city" | "national";

interface LeaderboardEntry {
  user_id: string;
  display_name: string | null;
  nickname: string | null;
  xp: number;
  streak: number;
  avatar_url: string | null;
  school_id: string | null;
  is_teacher?: boolean | null;
}

/** Aur, argint, bronz (HSL). */
const PODIUM_COLORS = ["45 95% 58%", "215 20% 75%", "25 70% 55%"];

const LeaderboardPage = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { xpPerLevel, maxLevel } = useXPThresholds();
  const [tab, setTab] = useState<Tab>("school");
  const [tabInitialized, setTabInitialized] = useState(false);
  const [schoolSearch, setSchoolSearch] = useState("");
  const [changingSchool, setChangingSchool] = useState(false);

  // Source of truth for the user's school: the DB profile, not localStorage.
  // 'skipped' (onboarding placeholder) is treated as "no school".
  const { data: myProfileSchool } = useQuery({
    queryKey: ["leaderboard-my-school", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data } = await supabase
        .from("profiles")
        .select("school_id")
        .eq("user_id", user!.id)
        .maybeSingle();
      const sid = (data?.school_id as string | null) ?? null;
      return sid && sid !== "skipped" ? sid : null;
    },
  });

  const localSchool = getSelectedSchool();
  const localSchoolValid = localSchool && localSchool !== "skipped" ? localSchool : null;
  const userSchool = myProfileSchool ?? localSchoolValid ?? null;

  const userSchoolObj = userSchool ? schools.find(s => s.id === userSchool) : null;
  const userCity = userSchoolObj?.city ?? null;
  const userInBucharest = userSchoolObj ? isBucharestSchool(userSchoolObj) : false;
  const cityLabel = userInBucharest ? "București" : userCity;
  const citySchoolIds = userCity
    ? (userInBucharest
        ? schools.filter(s => isBucharestSchool(s))
        : schools.filter(s => s.city === userCity)
      ).map(s => s.id)
    : [];


  const filteredSchools = useMemo(() => {
    if (!schoolSearch.trim()) return [];
    return filterAndSortSchools(schools, schoolSearch, 8);
  }, [schoolSearch]);

  const handleSelectSchool = useCallback(async (schoolId: string) => {
    if (user) {
      const { error } = await supabase
        .from("profiles")
        .update({ school_id: schoolId })
        .eq("user_id", user.id);
      if (error) {
        console.error("[handleSelectSchool] profile update failed", error);
        toast.error("Nu am putut salva liceul: " + (error.message || "eroare necunoscută"));
        return;
      }
    }
    setSelectedSchool(schoolId);
    setSchoolSearch("");
    queryClient.invalidateQueries({ queryKey: ["leaderboard-my-school"] });
    queryClient.invalidateQueries({ queryKey: ["leaderboard-top"] });
    queryClient.invalidateQueries({ queryKey: ["leaderboard-user-rank"] });
    toast.success("Liceu selectat!");
  }, [user, queryClient]);

  // Query: Active class membership (RLS lets a student see only their own row,
  // so the classmate list comes from the SECURITY DEFINER RPC below).
  const { data: classData } = useQuery({
    queryKey: ["leaderboard-class", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data: membership } = await supabase
        .from("class_members")
        .select("class_id")
        .eq("student_id", user!.id)
        .order("joined_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (!membership) return null;

      const { data: classInfoRows } = await supabase.rpc("get_class_basic_info", {
        p_class_id: membership.class_id,
      });
      const classInfo = classInfoRows?.[0] ?? null;

      return {
        classId: membership.class_id as string,
        className: classInfo?.name ?? "Clasa ta",
      };
    },
  });

  // Query: clasele proprii ale profesorului (pentru topul clasei).
  const { data: teacherClasses } = useQuery({
    queryKey: ["leaderboard-teacher-classes", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data } = await supabase
        .from("teacher_classes")
        .select("id, name")
        .eq("teacher_id", user!.id)
        .order("created_at", { ascending: true });
      return (data ?? []) as { id: string; name: string }[];
    },
  });

  const [selectedTeacherClass, setSelectedTeacherClass] = useState<string | null>(null);
  const teacherClassList = teacherClasses ?? [];
  const isTeacherClassView = !classData && teacherClassList.length > 0;
  const activeClassId =
    classData?.classId ?? selectedTeacherClass ?? teacherClassList[0]?.id ?? null;
  const activeClassName =
    classData?.className ?? teacherClassList.find(c => c.id === activeClassId)?.name ?? null;
  const hasClassTab = !!classData || isTeacherClassView;

  // Default to "class" tab if the user has one (only on first load)
  useEffect(() => {
    if (tabInitialized || classData === undefined || teacherClasses === undefined) return;
    if (hasClassTab) setTab("class");
    setTabInitialized(true);
  }, [classData, teacherClasses, hasClassTab, tabInitialized]);

  // Tabul "oraș" este valid doar dacă liceul din profil există în catalogul local
  // (build-uri mobile mai vechi pot avea alt catalog) — altfel am afișa un
  // clasament greșit (fără filtru = național).
  const cityUnavailable = tab === "city" && (!userSchool || citySchoolIds.length === 0);

  // Query: topul clasei (elevi + profesorul clasei), via RPC.
  const { data: classRows = [], isLoading: classLoading } = useQuery({
    queryKey: ["leaderboard-class-rows", activeClassId, user?.id],
    enabled: tab === "class" && !!activeClassId,
    staleTime: 15_000,
    refetchOnWindowFocus: true,
    refetchOnMount: "always",
    queryFn: async () => {
      const { data, error } = await supabase.rpc("get_class_leaderboard", {
        p_class_id: activeClassId!,
      });
      if (error) throw error;
      return ((data ?? []) as unknown) as LeaderboardEntry[];
    },
  });

  // Query 1: Top 15 filtered by tab (fără tabul "clasă")
  const { data: top15 = [], isLoading } = useQuery({
    queryKey: ["leaderboard-top", tab, userSchool],
    enabled: tab !== "class" && !cityUnavailable,
    staleTime: 15_000,
    refetchOnWindowFocus: true,
    refetchOnMount: "always",
    queryFn: async () => {
      // Conturile de profesor nu participă la clasamente.
      let query = supabase
        .from("public_profiles" as any)
        .select("user_id, display_name, nickname, xp, streak, avatar_url, school_id, is_teacher")
        .eq("is_teacher", false)
        .order("xp", { ascending: false })
        .limit(15);

      if (tab === "school" && userSchool) {
        query = query.eq("school_id", userSchool);
      } else if (tab === "city" && citySchoolIds.length > 0) {
        query = query.in("school_id", citySchoolIds);
      }

      const { data, error } = await query;
      if (error) throw error;
      return ((data || []) as unknown) as LeaderboardEntry[];
    },
  });

  // Query 2: Current user's profile + rank
  const { data: userRankData } = useQuery({
    queryKey: ["leaderboard-user-rank", tab, userSchool, activeClassId, user?.id],
    enabled: !!user && (tab !== "class" || !!activeClassId) && !cityUnavailable,
    staleTime: 15_000,
    refetchOnWindowFocus: true,
    refetchOnMount: "always",
    queryFn: async () => {
      const { data: profile } = await supabase
        .from("public_profiles" as any)
        .select("user_id, display_name, nickname, xp, streak, avatar_url, school_id, is_teacher")
        .eq("user_id", user!.id)
        .maybeSingle();
      if (!profile) return null;
      const myProfile = (profile as unknown) as LeaderboardEntry;

      // Profesorii nu sunt luați în calcul: le arătăm doar propriul XP, fără loc.
      if (myProfile.is_teacher) {
        return { ...myProfile, rank: null } as LeaderboardEntry & { rank: number | null };
      }

      // Pe tabul "clasă" locul se calculează din lista completă returnată de RPC.
      if (tab === "class") {
        return { ...myProfile, rank: null } as LeaderboardEntry & { rank: number | null };
      }

      // Guard: don't compute a rank on school/city tabs when the user's DB
      // school doesn't match the active filter — otherwise we'd show a phantom
      // rank in a school the user doesn't actually belong to.
      const mySchool = myProfile.school_id && myProfile.school_id !== "skipped" ? myProfile.school_id : null;
      if (tab === "school" && mySchool !== userSchool) return null;
      if (tab === "city" && (!mySchool || !citySchoolIds.includes(mySchool))) return null;

      let countQuery = supabase
        .from("public_profiles" as any)
        .select("user_id", { count: "exact", head: true })
        .eq("is_teacher", false)
        .gt("xp", myProfile.xp);

      if (tab === "school" && userSchool) {
        countQuery = countQuery.eq("school_id", userSchool);
      } else if (tab === "city" && citySchoolIds.length > 0) {
        countQuery = countQuery.in("school_id", citySchoolIds);
      }

      const { count } = await countQuery;
      return { ...myProfile, rank: (count || 0) + 1 } as LeaderboardEntry & { rank: number | null };
    },
  });

  // Reîmprospătare la revenirea aplicației native în prim-plan (Capacitor nu
  // declanșează fiabil `focus` / `visibilitychange`).
  useEffect(() => {
    let remove: (() => void) | undefined;
    void (async () => {
      try {
        const { Capacitor } = await import("@capacitor/core");
        if (!Capacitor.isNativePlatform()) return;
        const { App } = await import("@capacitor/app");
        const handle = await App.addListener("appStateChange", ({ isActive }) => {
          if (!isActive) return;
          queryClient.invalidateQueries({ queryKey: ["leaderboard-top"] });
          queryClient.invalidateQueries({ queryKey: ["leaderboard-class-rows"] });
          queryClient.invalidateQueries({ queryKey: ["leaderboard-user-rank"] });
        });
        remove = () => { void handle.remove(); };
      } catch {}
    })();
    return () => remove?.();
  }, [queryClient]);

  const entries = tab === "class" ? classRows : top15;
  const listLoading = tab === "class" ? classLoading : isLoading;
  const isTeacherAccount = !!userRankData?.is_teacher;

  const classRankEntry = useMemo(() => {
    if (tab !== "class" || !user) return null;
    const idx = classRows.findIndex(e => e.user_id === user.id);
    return idx >= 0
      ? ({ ...classRows[idx], rank: idx + 1 } as LeaderboardEntry & { rank: number })
      : null;
  }, [tab, classRows, user]);

  const rankEntry =
    tab === "class"
      ? classRankEntry
      : userRankData && userRankData.rank !== null
        ? (userRankData as LeaderboardEntry & { rank: number })
        : null;

  const userInTop15 = user ? entries.some(e => e.user_id === user.id) : false;
  const showUserBelow = !!rankEntry && !userInTop15 && !isTeacherAccount;

  // XP-ul câștigat la clasele de după a IX-a, din care vin nivelurile 26+.
  // Fără el (funcția lipsește sau rețeaua cade), treptele se opresc la Master of Python.
  const shownIds = [...new Set([...entries.map((e) => e.user_id), ...(user ? [user.id] : [])])].sort();
  const { data: upperXp } = useQuery({
    queryKey: ["leaderboard-upper-xp", shownIds],
    enabled: maxLevel > 25 && shownIds.length > 0,
    staleTime: 15_000,
    queryFn: async () => {
      const { data, error } = await (supabase.rpc as any)("get_upper_grade_xp", { p_user_ids: shownIds });
      if (error) throw error;
      const result: Record<string, UpperGradeXP> = {};
      for (const row of (data ?? []) as { user_id: string; grade: number; xp: number }[]) {
        (result[row.user_id] ??= {})[row.grade] = row.xp;
      }
      return result;
    },
  });
  const levelOf = (entry: LeaderboardEntry) =>
    getLevelFromXP(getLevelPoints(entry.xp, upperXp?.[entry.user_id], xpPerLevel), xpPerLevel, maxLevel);

  const renderTeacherCard = (entry: LeaderboardEntry) => {
    const level = levelOf(entry);
    const tier = getLevelInfo(level);
    return (
      <div className="flex items-center gap-3 rounded-xl border border-dashed border-primary/50 bg-primary/5 p-3">
        <img
          src={tier.image}
          alt={tier.name}
          title={tier.name}
          className="h-11 w-11 shrink-0 rounded-full object-contain"
        />
        <div className="flex-1 min-w-0">
          <p className="text-sm font-bold text-primary">Tu</p>
          <div className="flex items-center gap-3 mt-0.5">
            <span className="flex items-center gap-1 text-[10px] text-muted-foreground">
              <Zap className="h-3 w-3 text-xp" />
              {entry.xp} XP
            </span>
            <span className="flex items-center gap-1 text-[10px] text-muted-foreground">
              <Flame className="h-3 w-3 text-warning" />
              {entry.streak}d
            </span>
          </div>
          <p className="text-[10px] text-muted-foreground mt-1">
            Nu intri în clasament (cont de profesor)
          </p>
        </div>
      </div>
    );
  };

  const renderRow = (entry: LeaderboardEntry, idx: number, animDelay: number) => {
    const isUser = entry.user_id === user?.id;
    // Pe tabul Clasă: elevii văd doar nickname-uri, profesorii văd numele din catalog
    const displayName = tab === "class"
      ? getClassLeaderboardName(entry, isTeacherAccount || isTeacherClassView)
      : getPublicName(entry);
    const level = levelOf(entry);
    const tier = getLevelInfo(level);
    return (
      <motion.div
        key={entry.user_id}
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: animDelay * 0.03 }}
        className={`flex items-center gap-3 rounded-xl border p-3 active:scale-[0.98] transition-all ${
          isUser
            ? "border-primary bg-primary/10 glow-primary"
            : "surface-3d border-border bg-card"
        }`}
      >
        <div className="flex h-8 w-8 shrink-0 items-center justify-center">
          {idx < 3 ? (
            <Medal className={`h-5 w-5 ${medalColors[idx]}`} />
          ) : (
            <span className="text-xs font-mono text-muted-foreground font-bold">
              {idx + 1}
            </span>
          )}
        </div>

        <img
          src={tier.image}
          alt={tier.name}
          title={tier.name}
          className="h-11 w-11 shrink-0 rounded-full object-contain"
        />

        <div className="flex-1 min-w-0">
          <p className={`text-sm font-bold truncate ${isUser ? "text-primary" : "text-foreground"}`}>
            {isUser ? "Tu" : displayName}
          </p>
          <div className="flex items-center gap-3 mt-0.5">
            <span className="flex items-center gap-1 whitespace-nowrap text-xs text-muted-foreground">
              <span className="hidden whitespace-nowrap min-[360px]:inline">{tier.name} ·</span> <Flame className="h-3 w-3 shrink-0 text-warning" aria-hidden="true" /> {entry.streak === 1 ? "o zi" : `${entry.streak} zile`}
            </span>
          </div>
        </div>

        <div className="shrink-0 rounded-full bg-secondary px-2.5 py-1">
          <span className="text-xs font-mono font-bold text-xp">{entry.xp} XP</span>
        </div>
      </motion.div>
    );
  };

  const hasPodium = entries.length >= 3;

  const renderPodium = (entry: LeaderboardEntry, place: number) => {
    const isUser = entry.user_id === user?.id;
    const name = tab === "class"
      ? getClassLeaderboardName(entry, isTeacherAccount || isTeacherClassView)
      : getPublicName(entry);
    const color = PODIUM_COLORS[place];
    return (
      <motion.li
        key={entry.user_id}
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: (2 - place) * 0.1 }}
        className={`flex min-w-0 flex-col items-center ${["order-2", "order-1", "order-3"][place]}`}
      >
        <LevelBadge tier={getLevelInfo(levelOf(entry))} size={place === 0 ? 76 : 58} />
        <p className={`mt-2 w-full truncate text-center text-sm font-bold ${isUser ? "text-primary" : "text-foreground"}`}>{isUser ? "Tu" : name}</p>
        <p className="mb-2 text-xs text-muted-foreground">{entry.xp} XP</p>
        <div
          className="surface-3d flex w-full items-start justify-center rounded-t-xl border-x border-t pt-2 text-2xl font-extrabold"
          style={{
            height: [96, 72, 56][place],
            color: `hsl(${color})`,
            borderColor: `hsl(${color} / 0.5)`,
            backgroundImage: `linear-gradient(hsl(${color} / 0.3), hsl(${color} / 0.06))`,
          }}
        >
          <span className="sr-only">Locul </span>{place + 1}
        </div>
      </motion.li>
    );
  };

  const tabBtnClass = (active: boolean) =>
    `flex-1 py-2 rounded-lg text-sm font-bold transition-all whitespace-nowrap px-2 ${
      active ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground"
    }`;

  return (
    <div className="min-h-screen bg-background">
      <header className="app-topbar sticky top-0 z-40 backdrop-blur-md pt-[var(--sat)]">
        <div className="app-col flex items-center gap-3 px-4 py-3">
          <span className="topbar-icon" style={{ "--tab": "var(--warning)" } as CSSProperties}><Trophy className="h-5 w-5" /></span>
          <h1 className="text-lg font-bold text-foreground">Clasament</h1>
        </div>
        <div className="app-col flex px-4 pb-2 gap-2">
          {hasClassTab && (
            <button onClick={() => setTab("class")} className={tabBtnClass(tab === "class")}>
              👥 Clasă
            </button>
          )}
          <button onClick={() => setTab("school")} className={tabBtnClass(tab === "school")}>
            🏫 Liceu
          </button>
          <button onClick={() => setTab("city")} className={tabBtnClass(tab === "city")}>
            🏙️ Oraș
          </button>
          <button onClick={() => setTab("national")} className={tabBtnClass(tab === "national")}>
            🌍 Național
          </button>
        </div>
      </header>

      <main className="app-col px-4 py-4 pb-28">
        {tab === "class" && activeClassName && (
          <div className="rounded-xl border border-border bg-card px-4 py-2.5 mb-4">
            <p className="text-xs text-muted-foreground">
              {isTeacherClassView ? "Topul clasei" : "Clasa ta"}
            </p>
            <p className="text-sm font-medium text-foreground truncate">{activeClassName}</p>
            {isTeacherClassView && teacherClassList.length > 1 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {teacherClassList.map(c => (
                  <button
                    key={c.id}
                    onClick={() => setSelectedTeacherClass(c.id)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-all ${
                      c.id === activeClassId
                        ? "bg-primary text-primary-foreground"
                        : "bg-secondary text-muted-foreground"
                    }`}
                  >
                    {c.name}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {(tab === "school" || tab === "city") && !userSchool && (
          <div className="rounded-xl border border-border bg-card p-4 mb-4">
            <p className="text-sm text-foreground/70 text-center mb-3">
              Alege liceul tău pentru a vedea clasamentul pe {tab === "city" ? "oraș" : "liceu"}.
            </p>
            <div className="relative mb-2">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Caută liceul..."
                value={schoolSearch}
                onChange={e => setSchoolSearch(e.target.value)}
                className="pl-9"
              />
            </div>
            {filteredSchools.length > 0 && (
              <div className="space-y-1 max-h-60 overflow-y-auto">
                {filteredSchools.map(s => (
                  <button
                    key={s.id}
                    onClick={() => handleSelectSchool(s.id)}
                    className="w-full text-left px-3 py-2.5 rounded-lg text-sm bg-secondary/50 hover:bg-primary/20 transition-colors"
                  >
                    <span className="font-medium text-foreground">{s.name}</span>
                    <span className="text-xs text-muted-foreground ml-2">{s.city}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {(tab === "school" || tab === "city") && userSchool && (
          <div className="flex items-center justify-between rounded-xl border border-border bg-card px-4 py-2.5 mb-4">
            <div className="min-w-0 flex-1">
              <p className="text-xs text-muted-foreground">
                {tab === "city" ? `Clasament ${cityLabel}` : "Liceul tău"}
              </p>
              <p className="text-sm font-medium text-foreground truncate">
                {userSchoolObj?.name}
              </p>

            </div>
            {!changingSchool ? (
              <button
                onClick={() => setChangingSchool(true)}
                className="shrink-0 ml-3 text-xs font-bold text-primary hover:underline"
              >
                Schimbă
              </button>
            ) : (
              <button
                onClick={() => { setChangingSchool(false); setSchoolSearch(""); }}
                className="shrink-0 ml-3 text-xs font-bold text-muted-foreground hover:underline"
              >
                Anulează
              </button>
            )}
          </div>
        )}

        {(tab === "school" || tab === "city") && userSchool && changingSchool && (
          <div className="rounded-xl border border-border bg-card p-4 mb-4">
            <div className="relative mb-2">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Caută alt liceu..."
                value={schoolSearch}
                onChange={e => setSchoolSearch(e.target.value)}
                className="pl-9"
                autoFocus
              />
            </div>
            {filteredSchools.length > 0 && (
              <div className="space-y-1 max-h-60 overflow-y-auto">
                {filteredSchools.map(s => (
                  <button
                    key={s.id}
                    onClick={() => { handleSelectSchool(s.id); setChangingSchool(false); }}
                    className="w-full text-left px-3 py-2.5 rounded-lg text-sm bg-secondary/50 hover:bg-primary/20 transition-colors"
                  >
                    <span className="font-medium text-foreground">{s.name}</span>
                    <span className="text-xs text-muted-foreground ml-2">{s.city}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === "city" && userSchool && citySchoolIds.length === 0 && (
          <div className="rounded-xl border border-border bg-card p-4 mb-4 text-center text-sm text-foreground/70">
            Nu putem determina orașul liceului tău. Apasă „Schimbă" și selectează din nou liceul
            pentru a vedea clasamentul pe oraș.
          </div>
        )}

        {listLoading ? (

          <div className="flex justify-center py-12">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <div className="space-y-2">
            {hasPodium && (
              <ol className="mb-5 grid grid-cols-3 items-end gap-2" aria-label="Primele trei locuri">
                {[1, 0, 2].map((place) => renderPodium(entries[place], place))}
              </ol>
            )}
            {entries.map((entry, idx) => (hasPodium && idx < 3 ? null : renderRow(entry, idx, idx)))}

            {showUserBelow && rankEntry && (
              <>
                <div className="flex items-center justify-center py-2 gap-2">
                  <span className="text-muted-foreground text-lg tracking-[0.3em]">• • •</span>
                </div>
                {renderRow(rankEntry, rankEntry.rank - 1, 16)}
              </>
            )}

            {isTeacherAccount && userRankData && (
              <div className="pt-2">{renderTeacherCard(userRankData)}</div>
            )}

            {entries.length === 0 && (
              <div className="text-center py-8 text-muted-foreground text-sm">
                {tab === "class" ? "Niciun elev în clasă încă." : "Niciun utilizator încă."}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
};

export default LeaderboardPage;
