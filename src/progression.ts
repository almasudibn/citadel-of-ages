import {
  AchievementConfig,
  AchievementId,
  CampaignStageConfig,
  MetaUpgradeConfig,
  MetaUpgradeId,
  ProgressionState,
} from './types';

export const PROGRESSION_STORAGE_KEY = 'citadel_of_ages_progression_v1';

export const CAMPAIGN_STAGES: CampaignStageConfig[] = [
  {
    stage: 1,
    name: 'Border Skirmish',
    mapId: 'river_crossing',
    waves: 6,
    biomeLabel: 'Grassland',
    accentHex: '#4ade80',
    briefing: 'Hold the river crossing against the first frontier raiders.',
  },
  {
    stage: 2,
    name: 'Highland Defence',
    mapId: 'mountain_pass',
    waves: 7,
    biomeLabel: 'Highland',
    accentHex: '#93c5fd',
    briefing: 'Fortify the narrow mountain pass against armoured warbands.',
  },
  {
    stage: 3,
    name: 'Forest Ambush',
    mapId: 'twin_roads',
    waves: 8,
    biomeLabel: 'Forest',
    accentHex: '#22c55e',
    briefing: 'Guard twin forest roads as raiders strike from both flanks.',
  },
  {
    stage: 4,
    name: 'Oasis Stand',
    mapId: 'desert_oasis',
    waves: 9,
    biomeLabel: 'Desert',
    accentHex: '#fbbf24',
    briefing: 'Defend the desert oasis and its vital trade routes.',
  },
  {
    stage: 5,
    name: 'Imperial Siege',
    mapId: 'imperial_siege',
    waves: 10,
    biomeLabel: 'Volcanic',
    accentHex: '#f97316',
    briefing: 'Withstand the full siege and defeat the Siege Warlord.',
  },
  {
    stage: 6,
    name: 'Hellenic Frontier',
    mapId: 'bronze_frontier',
    waves: 8,
    biomeLabel: '14×14 Conquest',
    accentHex: '#3b82f6',
    briefing: 'Cross 3 bridges & destroy the Spartan Hellenic Citadel!',
    enemyFaction: 'greece',
    gameMode: 'conquest',
  },
  {
    stage: 7,
    name: 'Persian Highlands',
    mapId: 'alpine_citadel',
    waves: 9,
    biomeLabel: '16×16 Conquest',
    accentHex: '#a855f7',
    briefing: 'Stop Shah Cyrus & shatter the Persian Bastion in the snow.',
    enemyFaction: 'persia',
    gameMode: 'conquest',
  },
  {
    stage: 8,
    name: 'Pharaoh Ambush',
    mapId: 'silvan_ambush',
    waves: 10,
    biomeLabel: '20×20 Conquest',
    accentHex: '#14b8a6',
    briefing: 'Push through dense woods to topple the Egyptian Solar Obelisk.',
    enemyFaction: 'egypt',
    gameMode: 'conquest',
  },
  {
    stage: 9,
    name: 'Majapahit Armada',
    mapId: 'sultan_dunes',
    waves: 10,
    biomeLabel: '24×24 Conquest',
    accentHex: '#f59e0b',
    briefing: 'Battle Gajah Mada, War Elephants & Garuda Knights to siege the Kraton!',
    enemyFaction: 'nusantara',
    gameMode: 'conquest',
  },
  {
    stage: 10,
    name: 'Grand Empire Finale',
    mapId: 'grand_empire',
    waves: 12,
    biomeLabel: '30×30 Epic War',
    accentHex: '#ef4444',
    briefing: 'Ultimate 30×30 Conquest: march across 2 rivers & crush the Roman Castrum!',
    enemyFaction: 'rome',
    gameMode: 'conquest',
  },
];

export const META_UPGRADE_ORDER: MetaUpgradeId[] = [
  'treasury',
  'lumber_guild',
  'reinforced_citadel',
  'heroic_bloodline',
];

export const META_UPGRADES: Record<MetaUpgradeId, MetaUpgradeConfig> = {
  treasury: {
    id: 'treasury',
    name: 'Treasury',
    shortEffect: '+20 Starting Gold / rank',
    description: 'Begin every battle with +20 extra Gold per rank.',
    maxRank: 3,
    costs: [20, 45, 80],
    iconPath: 'assets/sprites/village_mine.png',
  },
  lumber_guild: {
    id: 'lumber_guild',
    name: 'Lumber Guild',
    shortEffect: '+20 Starting Wood / rank',
    description: 'Begin every battle with +20 extra Wood per rank.',
    maxRank: 3,
    costs: [20, 45, 80],
    iconPath: 'assets/sprites/lumber_camp.png',
  },
  reinforced_citadel: {
    id: 'reinforced_citadel',
    name: 'Reinforced Citadel',
    shortEffect: '+25 Citadel Max HP / rank',
    description: 'Increase Citadel maximum HP by +25 per rank.',
    maxRank: 3,
    costs: [25, 55, 95],
    iconPath: 'assets/sprites/citadel.png',
  },
  heroic_bloodline: {
    id: 'heroic_bloodline',
    name: 'Heroic Bloodline',
    shortEffect: '+15% Commander HP & ATK / rank',
    description: 'Empower your Commander with +15% HP and Attack per rank.',
    maxRank: 3,
    costs: [30, 65, 110],
    iconPath: 'assets/sprites/commander.png',
  },
};

export const ACHIEVEMENT_ORDER: AchievementId[] = [
  'untouched_citadel',
  'iron_emperor',
  'master_trapper',
  'village_conqueror',
  'endless_legend',
];

export const ACHIEVEMENTS: Record<AchievementId, AchievementConfig> = {
  untouched_citadel: {
    id: 'untouched_citadel',
    name: 'Untouched Citadel',
    description: 'Win a battle with 100% Citadel HP remaining.',
    medalReward: 25,
    iconPath: 'assets/sprites/citadel.png',
  },
  iron_emperor: {
    id: 'iron_emperor',
    name: 'Iron Emperor',
    description: 'Advance to the Iron Age during a battle.',
    medalReward: 20,
    iconPath: 'assets/sprites/great_wonder.png',
  },
  master_trapper: {
    id: 'master_trapper',
    name: 'Master Trapper',
    description: 'Trigger 3 Spike Traps in a single battle.',
    medalReward: 20,
    iconPath: 'assets/sprites/spike_trap.png',
  },
  village_conqueror: {
    id: 'village_conqueror',
    name: 'Village Conqueror',
    description: 'Capture 2 Villages/Gold Mines in a single battle.',
    medalReward: 20,
    iconPath: 'assets/sprites/village_mine.png',
  },
  endless_legend: {
    id: 'endless_legend',
    name: 'Endless Legend',
    description: 'Reach Wave 15 in Endless Mode.',
    medalReward: 40,
    iconPath: 'assets/sprites/siege_warlord.png',
  },
};

export function createDefaultProgression(): ProgressionState {
  return {
    version: 1,
    medals: 0,
    unlockedStage: 1,
    stageStars: {},
    upgrades: {
      treasury: 0,
      lumber_guild: 0,
      reinforced_citadel: 0,
      heroic_bloodline: 0,
    },
    achievements: {},
  };
}

function sanitizeProgression(raw: unknown): ProgressionState {
  const def = createDefaultProgression();
  if (!raw || typeof raw !== 'object') return def;
  const r = raw as Record<string, unknown>;

  const medals =
    typeof r.medals === 'number' && Number.isFinite(r.medals)
      ? Math.max(0, Math.floor(r.medals))
      : 0;
  const unlockedStage =
    typeof r.unlockedStage === 'number' && Number.isFinite(r.unlockedStage)
      ? Math.max(1, Math.min(CAMPAIGN_STAGES.length, Math.floor(r.unlockedStage)))
      : 1;

  const stageStars: Record<number, number> = {};
  if (r.stageStars && typeof r.stageStars === 'object') {
    for (const [k, v] of Object.entries(r.stageStars as Record<string, unknown>)) {
      const stageNum = Number(k);
      if (
        Number.isInteger(stageNum) &&
        stageNum >= 1 &&
        stageNum <= CAMPAIGN_STAGES.length &&
        typeof v === 'number' &&
        Number.isFinite(v)
      ) {
        stageStars[stageNum] = Math.max(0, Math.min(3, Math.floor(v)));
      }
    }
  }

  const upgrades = { ...def.upgrades };
  if (r.upgrades && typeof r.upgrades === 'object') {
    const rawUpg = r.upgrades as Record<string, unknown>;
    for (const id of META_UPGRADE_ORDER) {
      const val = rawUpg[id];
      if (typeof val === 'number' && Number.isFinite(val)) {
        upgrades[id] = Math.max(0, Math.min(META_UPGRADES[id].maxRank, Math.floor(val)));
      }
    }
  }

  const achievements: Partial<Record<AchievementId, boolean>> = {};
  if (r.achievements && typeof r.achievements === 'object') {
    const rawAch = r.achievements as Record<string, unknown>;
    for (const id of ACHIEVEMENT_ORDER) {
      if (rawAch[id] === true) {
        achievements[id] = true;
      }
    }
  }

  return {
    version: 1,
    medals,
    unlockedStage,
    stageStars,
    upgrades,
    achievements,
  };
}

let cachedProgression: ProgressionState | null = null;

export function loadProgressionSync(): ProgressionState {
  if (cachedProgression) {
    return structuredClone(cachedProgression);
  }
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const rawStr = window.localStorage.getItem(PROGRESSION_STORAGE_KEY);
      if (rawStr) {
        cachedProgression = sanitizeProgression(JSON.parse(rawStr));
        return structuredClone(cachedProgression);
      }
    }
  } catch {
    // Ignore restricted frame or JSON parse errors
  }
  cachedProgression = createDefaultProgression();
  return structuredClone(cachedProgression);
}

export function saveProgression(state: ProgressionState): void {
  const clean = sanitizeProgression(state);
  cachedProgression = structuredClone(clean);

  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(PROGRESSION_STORAGE_KEY, JSON.stringify(clean));
    }
  } catch {
    // Ignore SecurityError or quota errors
  }

  try {
    const pfStorage = (
      window as unknown as {
        pillowfort?: { storage?: { set?: (k: string, v: unknown) => Promise<void> } };
      }
    ).pillowfort?.storage;
    if (pfStorage?.set) {
      void pfStorage.set(PROGRESSION_STORAGE_KEY, clean).catch(() => {});
    }
  } catch {
    // Ignore platform bridge errors
  }
}

export async function hydrateProgressionFromPlatform(): Promise<ProgressionState> {
  const local = loadProgressionSync();
  try {
    const pfStorage = (
      window as unknown as {
        pillowfort?: { storage?: { get?: (k: string, def: unknown) => Promise<unknown> } };
      }
    ).pillowfort?.storage;
    if (pfStorage?.get) {
      const remoteRaw = await pfStorage.get(PROGRESSION_STORAGE_KEY, null);
      if (remoteRaw && typeof remoteRaw === 'object') {
        const remote = sanitizeProgression(remoteRaw);
        // Merge preferring higher progress so cloud sync never regresses local progress
        const merged: ProgressionState = {
          version: 1,
          medals: Math.max(local.medals, remote.medals),
          unlockedStage: Math.max(local.unlockedStage, remote.unlockedStage),
          stageStars: { ...remote.stageStars },
          upgrades: { ...local.upgrades },
          achievements: { ...remote.achievements, ...local.achievements },
        };
        for (const [k, v] of Object.entries(local.stageStars)) {
          const s = Number(k);
          merged.stageStars[s] = Math.max(merged.stageStars[s] ?? 0, v);
        }
        for (const id of META_UPGRADE_ORDER) {
          merged.upgrades[id] = Math.max(local.upgrades[id], remote.upgrades[id]);
        }
        saveProgression(merged);
        return merged;
      }
    }
  } catch {
    // Ignore host storage errors
  }
  return local;
}

export function getCampaignStageConfig(stage: number): CampaignStageConfig | null {
  return CAMPAIGN_STAGES.find((s) => s.stage === stage) ?? null;
}

export function calculateCampaignStars(citadelHp: number, citadelMaxHp: number): 0 | 1 | 2 | 3 {
  if (citadelHp <= 0 || citadelMaxHp <= 0) return 0;
  const ratio = citadelHp / citadelMaxHp;
  if (ratio >= 0.8) return 3;
  if (ratio >= 0.4) return 2;
  return 1;
}

export function calculateBattleMedals(params: {
  victory: boolean;
  wavesSurvived: number;
  campaignStage: number | null;
  starsEarned: number;
}): number {
  const safeWaves = Math.max(1, Math.floor(params.wavesSurvived));
  if (params.victory) {
    const base = safeWaves * 4;
    const victoryBonus = 15 + (params.campaignStage ? params.campaignStage * 3 : 5);
    const starBonus = params.starsEarned * 4;
    return base + victoryBonus + starBonus;
  }
  // Defeat still rewards effort scaled by waves survived
  return Math.max(4, safeWaves * 3);
}

export function getMetaBonuses(state?: ProgressionState): {
  bonusGold: number;
  bonusWood: number;
  bonusCitadelHp: number;
  commanderStatMult: number;
} {
  const prog = state ?? loadProgressionSync();
  return {
    bonusGold: prog.upgrades.treasury * 20,
    bonusWood: prog.upgrades.lumber_guild * 20,
    bonusCitadelHp: prog.upgrades.reinforced_citadel * 25,
    commanderStatMult: 1 + prog.upgrades.heroic_bloodline * 0.15,
  };
}

export function awardMedals(amount: number): ProgressionState {
  const prog = loadProgressionSync();
  const safeAmt = Math.max(0, Math.floor(amount));
  if (safeAmt > 0) {
    prog.medals += safeAmt;
    saveProgression(prog);
  }
  return prog;
}

export function recordCampaignCompletion(
  stage: number,
  stars: 1 | 2 | 3
): { state: ProgressionState; unlockedNextStage: boolean } {
  const prog = loadProgressionSync();
  const prevStars = prog.stageStars[stage] ?? 0;
  prog.stageStars[stage] = Math.max(prevStars, stars);

  let unlockedNextStage = false;
  if (stage < CAMPAIGN_STAGES.length && prog.unlockedStage <= stage) {
    prog.unlockedStage = stage + 1;
    unlockedNextStage = true;
  }
  saveProgression(prog);
  return { state: prog, unlockedNextStage };
}

export function purchaseMetaUpgrade(id: MetaUpgradeId): {
  ok: boolean;
  newRank: number;
  state: ProgressionState;
} {
  const prog = loadProgressionSync();
  const cfg = META_UPGRADES[id];
  const currentRank = prog.upgrades[id] ?? 0;
  if (currentRank >= cfg.maxRank) {
    return { ok: false, newRank: currentRank, state: prog };
  }
  const cost = cfg.costs[currentRank];
  if (prog.medals < cost) {
    return { ok: false, newRank: currentRank, state: prog };
  }
  prog.medals -= cost;
  prog.upgrades[id] = currentRank + 1;
  saveProgression(prog);
  return { ok: true, newRank: currentRank + 1, state: prog };
}

export function unlockAchievement(id: AchievementId): {
  newlyUnlocked: boolean;
  reward: number;
  config: AchievementConfig;
  state: ProgressionState;
} {
  const prog = loadProgressionSync();
  const config = ACHIEVEMENTS[id];
  if (prog.achievements[id]) {
    return { newlyUnlocked: false, reward: 0, config, state: prog };
  }
  prog.achievements[id] = true;
  prog.medals += config.medalReward;
  saveProgression(prog);
  return { newlyUnlocked: true, reward: config.medalReward, config, state: prog };
}

export function getTotalCampaignStars(state?: ProgressionState): number {
  const prog = state ?? loadProgressionSync();
  return Object.values(prog.stageStars).reduce((sum, s) => sum + (Number.isFinite(s) ? s : 0), 0);
}

export function getUnlockedAchievementsCount(state?: ProgressionState): number {
  const prog = state ?? loadProgressionSync();
  return ACHIEVEMENT_ORDER.filter((id) => Boolean(prog.achievements[id])).length;
}
