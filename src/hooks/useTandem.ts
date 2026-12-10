import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { TandemMode } from "@/lib/tandemTeams";

export interface TandemMember { id: string; name: string }
export interface TandemState {
  challenge_id: string;
  problem_id: string;
  mode: TandemMode;
  me: string;
  rotation_minutes?: number | null;
  server_now?: string;
  team: { id: string; created_at?: string; ydoc_state: string | null; code_text: string; solved_at: string | null; members: TandemMember[] } | null;
  available?: TandemMember[];
  incoming?: { id: string; from: string; name: string }[];
  outgoing?: string[];
}

export function useTandemState(challengeId: string | undefined) {
  return useQuery({
    queryKey: ["tandem-state", challengeId],
    enabled: !!challengeId,
    queryFn: async () => {
      const { data, error } = await supabase.rpc("tandem_get_state", { _challenge_id: challengeId! });
      if (error) throw error;
      return data as unknown as TandemState;
    },
    // Cât timp nu are echipă (invitații), verificăm periodic.
    refetchInterval: (q) => ((q.state.data as TandemState | undefined)?.team ? false : 8000),
  });
}

export function useTandemInvite(challengeId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (to: string) => {
      const { error } = await supabase.rpc("tandem_invite", { _challenge_id: challengeId, _to: to });
      if (error) throw error;
    },
    onSettled: () => qc.invalidateQueries({ queryKey: ["tandem-state", challengeId] }),
  });
}

export function useTandemRespond(challengeId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ inviteId, accept }: { inviteId: string; accept: boolean }) => {
      const { error } = await supabase.rpc("tandem_respond_invite", { _invite_id: inviteId, _accept: accept });
      if (error) throw error;
    },
    onSettled: () => qc.invalidateQueries({ queryKey: ["tandem-state", challengeId] }),
  });
}

export interface TandemOverview {
  mode: TandemMode;
  students: TandemMember[];
  teams: { id: string; code_text: string; solved_at: string | null; updated_at: string; members: string[] }[];
}

export function useTandemOverview(challengeId: string | null) {
  return useQuery({
    queryKey: ["tandem-overview", challengeId],
    enabled: !!challengeId,
    queryFn: async () => {
      const { data, error } = await supabase.rpc("tandem_teacher_overview", { _challenge_id: challengeId! });
      if (error) throw error;
      return data as unknown as TandemOverview;
    },
  });
}

export function useTandemTeacherActions(challengeId: string) {
  const qc = useQueryClient();
  const done = () => qc.invalidateQueries({ queryKey: ["tandem-overview", challengeId] });
  const random = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.rpc("tandem_assign_random", { _challenge_id: challengeId });
      if (error) throw error;
    },
    onSettled: done,
  });
  const setTeams = useMutation({
    mutationFn: async (teams: string[][]) => {
      const { error } = await supabase.rpc("tandem_set_teams", { _challenge_id: challengeId, _teams: teams });
      if (error) throw error;
    },
    onSettled: done,
  });
  return { random, setTeams };
}
