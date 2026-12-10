/** Reguli pentru formarea echipelor în tandem (perechi; ultima echipă de 3 la număr impar). */

export type TandemMode = "student_choice" | "random" | "manual";

export const TANDEM_MODE_LABEL: Record<TandemMode, string> = {
  student_choice: "Elevii își aleg partenerul",
  random: "Aleator",
  manual: "Manual (aleg eu perechile)",
};

/** Împarte elevii în perechi; dacă rămâne unul singur, ultima echipă devine de 3. */
export function splitIntoTeams<T>(ids: T[], rand: () => number = Math.random): T[][] {
  const arr = [...ids];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  if (arr.length < 2) return [];
  const teams: T[][] = [];
  let i = 0;
  while (i < arr.length) {
    const size = arr.length - i === 3 ? 3 : 2;
    teams.push(arr.slice(i, i + size));
    i += size;
  }
  return teams;
}

/** Validează echipele alese manual. Întoarce mesajul de eroare sau null. */
export function validateManualTeams(teams: string[][], classStudentIds: string[]): string | null {
  const inClass = new Set(classStudentIds);
  const seen = new Set<string>();
  for (const team of teams) {
    if (team.length < 2) return "Fiecare echipă trebuie să aibă cel puțin 2 elevi.";
    if (team.length > 4) return "O echipă poate avea cel mult 4 elevi.";
    for (const id of team) {
      if (!inClass.has(id)) return "Un elev nu mai este în clasă.";
      if (seen.has(id)) return "Un elev apare în două echipe.";
      seen.add(id);
    }
  }
  return null;
}

/** Transformă alegerea „echipa nr. X” pentru fiecare elev în liste de echipe. */
export function groupByTeamNumber(assignments: Record<string, number | null | undefined>): string[][] {
  const map = new Map<number, string[]>();
  for (const [id, n] of Object.entries(assignments)) {
    if (!n) continue;
    if (!map.has(n)) map.set(n, []);
    map.get(n)!.push(id);
  }
  return [...map.keys()].sort((a, b) => a - b).map((k) => map.get(k)!);
}

/** Intervalele fixe de schimb al rolurilor (null = toți scriu simultan). */
export const TANDEM_ROTATION_OPTIONS = [null, 5, 10] as const;
export type TandemRotation = (typeof TANDEM_ROTATION_OPTIONS)[number];

/** Cine scrie acum: rândul trece la următorul membru după fiecare interval, pornind de la crearea echipei. */
export function rotationTurn(startMs: number, nowMs: number, minutes: number, memberCount: number) {
  const period = minutes * 60_000;
  const elapsed = Math.max(0, nowMs - startMs);
  const turn = Math.floor(elapsed / period);
  return { driverIndex: memberCount > 0 ? turn % memberCount : 0, remainingMs: period - (elapsed % period) };
}
