import level1 from "@/assets/levels/1_ou.png";
import level2 from "@/assets/levels/2_baby_python.png";
import level3 from "@/assets/levels/3_little_snake.png";
import level4 from "@/assets/levels/4_code_crawler.png";
import level5 from "@/assets/levels/5_script_serpent.png";
import level6 from "@/assets/levels/6_loop_viper.png";
import level7 from "@/assets/levels/7_data_cobra.png";
import level8 from "@/assets/levels/8_algorithm_anaconda.png";
import level9 from "@/assets/levels/9_recursion_king.png";
import level10 from "@/assets/levels/10_master_of_python.png";
import level11 from "@/assets/levels/11_binary_boa.png";
import level12 from "@/assets/levels/12_set_sidewinder.png";
import level13 from "@/assets/levels/13_string_constrictor.png";
import level14 from "@/assets/levels/14_dict_rattler.png";
import level15 from "@/assets/levels/15_matrix_mamba.png";
import level16 from "@/assets/levels/16_recursive_ouroboros.png";
import level17 from "@/assets/levels/17_divide_hydra.png";
import level18 from "@/assets/levels/18_greedy_basilisk.png";
import level19 from "@/assets/levels/19_grandmaster_of_python.png";

export interface LevelInfo {
  minLevel: number;
  name: string;
  emoji: string;
  image: string;
  scale: number;
  /** Nuanța treptei (HSL fără hsl()), folosită la inel, bară și drumul spre Master. */
  color: string;
  /** Clasa din care face parte treapta. */
  grade: number;
}

/** Fiecare clasă aduce 25 de niveluri: a IX-a 1–25, a X-a 26–50, a XI-a 51–75. */
export const LEVELS_PER_GRADE = 25;
const FIRST_GRADE = 9;
export const GRADE_NAMES: Record<number, string> = { 9: "IX", 10: "X", 11: "XI", 12: "XII" };

const tierData: Omit<LevelInfo, "grade">[] = [
  { minLevel: 50, name: "Grandmaster of Python", emoji: "💎", image: level19, scale: 1.6, color: "250 100% 84%" },
  { minLevel: 47, name: "Greedy Basilisk", emoji: "🐉", image: level18, scale: 1.6, color: "2 90% 63%" },
  { minLevel: 44, name: "Divide Hydra", emoji: "🐲", image: level17, scale: 1.6, color: "350 88% 64%" },
  { minLevel: 41, name: "Recursive Ouroboros", emoji: "♾️", image: level16, scale: 1.6, color: "290 88% 68%" },
  { minLevel: 38, name: "Matrix Mamba", emoji: "🐍", image: level15, scale: 1.6, color: "322 88% 66%" },
  { minLevel: 35, name: "Dict Rattler", emoji: "🗝️", image: level14, scale: 1.6, color: "312 88% 66%" },
  { minLevel: 32, name: "String Constrictor", emoji: "🐍", image: level13, scale: 1.6, color: "275 85% 70%" },
  { minLevel: 29, name: "Set Sidewinder", emoji: "🐍", image: level12, scale: 1.6, color: "268 88% 70%" },
  { minLevel: 26, name: "Binary Boa", emoji: "🐍", image: level11, scale: 1.6, color: "262 90% 72%" },
  { minLevel: 25, name: "Master of Python", emoji: "👑🐍", image: level10, scale: 1.6, color: "48 100% 60%" },
  { minLevel: 22, name: "Recursion King", emoji: "🐉", image: level9, scale: 1.5, color: "44 95% 58%" },
  { minLevel: 19, name: "Algorithm Anaconda", emoji: "🐍", image: level8, scale: 1.4, color: "40 95% 57%" },
  { minLevel: 16, name: "Data Cobra", emoji: "🐍", image: level7, scale: 1.3, color: "34 95% 58%" },
  { minLevel: 13, name: "Loop Viper", emoji: "🐍", image: level6, scale: 1.2, color: "208 95% 60%" },
  { minLevel: 10, name: "Script Serpent", emoji: "🐍", image: level5, scale: 1.15, color: "192 95% 55%" },
  { minLevel: 7, name: "Code Crawler", emoji: "🐍", image: level4, scale: 1.1, color: "140 60% 50%" },
  { minLevel: 4, name: "Little Snake", emoji: "🐍", image: level3, scale: 1.05, color: "92 60% 55%" },
  { minLevel: 2, name: "Baby Python", emoji: "🐣", image: level2, scale: 1.0, color: "200 90% 66%" },
  { minLevel: 1, name: "Oul Misterios", emoji: "🥚", image: level1, scale: 0.9, color: "224 85% 70%" },
];

const levelTiers: LevelInfo[] = tierData.map((tier) => ({
  ...tier,
  grade: FIRST_GRADE + Math.floor((tier.minLevel - 1) / LEVELS_PER_GRADE),
}));

export const getLevelInfo = (level: number): LevelInfo => {
  for (const tier of levelTiers) {
    if (level >= tier.minLevel) return { ...tier, name: tier.minLevel === 2 ? `Baby Python Lvl ${level - 1}` : tier.name };
  }
  return levelTiers[levelTiers.length - 1];
};

export const getAllLevelTiers = (): LevelInfo[] => [...levelTiers].reverse();

/** Cea mai mare clasă pentru care există trepte. */
export const LAST_TIER_GRADE = Math.max(...levelTiers.map((tier) => tier.grade));

/** Treapta următoare sau null, dacă s-a ajuns la ultima treaptă disponibilă. */
export const getNextTier = (level: number, maxLevel: number): LevelInfo | null =>
  getAllLevelTiers().find((tier) => tier.minLevel > level && tier.minLevel <= maxLevel) ?? null;
