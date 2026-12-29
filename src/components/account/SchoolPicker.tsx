import { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ChevronDown, School } from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { clearSelectedSchool, schools, setSelectedSchool } from "@/data/schools";
import { filterAndSortSchools } from "@/lib/searchUtils";

/** Alegerea liceului, în Cont. Sursa este profilul din baza de date, ca în Clasament. */
const SchoolPicker = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [saving, setSaving] = useState(false);
  const { data: selected } = useQuery({
    queryKey: ["leaderboard-my-school", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase.from("profiles").select("school_id").eq("user_id", user!.id).single();
      if (error) throw error;
      const id = (data?.school_id as string | null) ?? null;
      return id && id !== "skipped" ? id : null;
    },
  });
  const current = schools.find((s) => s.id === selected);

  const save = async (id: string | null) => {
    if (!user || saving) return;
    setSaving(true);
    const { error } = await supabase.from("profiles").update({ school_id: id ?? "skipped" }).eq("user_id", user.id);
    setSaving(false);
    if (error) {
      toast.error("Nu am putut salva liceul. Încearcă din nou.");
      return;
    }
    if (id) setSelectedSchool(id);
    else clearSelectedSchool();
    for (const key of ["leaderboard-my-school", "leaderboard-top", "leaderboard-user-rank"]) {
      queryClient.invalidateQueries({ queryKey: [key] });
    }
    setOpen(false);
    setSearch("");
    toast.success(id ? "Liceul a fost salvat." : "Liceul a fost eliminat.");
  };

  return (
    <section className="surface-3d w-full max-w-md overflow-hidden rounded-2xl border border-border bg-card">
      <button onClick={() => setOpen(!open)} aria-expanded={open} className="flex min-h-14 w-full items-center gap-3 p-4 text-left">
        <School className="h-5 w-5 shrink-0 text-primary" />
        <span className="min-w-0 flex-1">
          <span className="block text-xs text-muted-foreground">Liceul tău</span>
          <span className="block truncate text-sm font-medium text-foreground">{current ? current.name : "Alege liceul"}</span>
        </span>
        <ChevronDown className={`h-4 w-4 text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="border-t border-border">
          <div className="p-3">
            <Input placeholder="Caută liceu sau oraș..." value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <div className="max-h-56 overflow-y-auto">
            {filterAndSortSchools(schools, search, 50).map((s) => (
              <button key={s.id} disabled={saving} onClick={() => save(s.id)}
                className={`w-full border-t border-border px-4 py-3 text-left text-sm ${s.id === selected ? "bg-primary/10 font-bold text-primary" : "text-foreground hover:bg-secondary"}`}>
                {s.name} <span className="text-foreground/50">— {s.city}</span>
              </button>
            ))}
          </div>
          <div className="flex items-center justify-between gap-3 border-t border-border px-4 text-sm">
            <Link to="/support" className="py-3 text-primary">Nu îl găsești? Scrie-ne</Link>
            {current && <button disabled={saving} onClick={() => save(null)} className="py-3 text-destructive">Elimină</button>}
          </div>
        </div>
      )}
    </section>
  );
};

export default SchoolPicker;
