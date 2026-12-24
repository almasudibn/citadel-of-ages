import {
  BarrelLootType,
  BiomeId,
  BonusCardId,
  ClassicalDoctrine,
  DifficultyId,
  EnemyFactionId,
  EnemyUnitKind,
  EraDoctrine,
  EraId,
  IronDoctrine,
  MapId,
  PlayerFactionId,
  PlayerUnitKind,
  ResourceTileData,
  TerrainType,
  TileCoord,
  TowerKind,
  WavePreviewInfo,
} from './types';

export let GRID_SIZE = 10;
export const MAX_WAVES = 10;
export const WAVE_INTERVAL_TURNS = 3;
export const CITADEL_MAX_HP = 100;

export const STARTING_GOLD = 100;
export const STARTING_WOOD = 60;
export const TURN_GOLD_INCOME = 20;
export const TURN_WOOD_INCOME = 15;
export const RESOURCE_TILE_BONUS = 10;

// Commander constants
export const COMMANDER_AURA_BONUS = 0.2; // +20% Attack & +20% Defence for adjacent allies
export const COMMANDER_MAX_LEVEL = 3;
export const COMMANDER_XP_THRESHOLDS = [0, 30, 75]; // Total XP required for Lv1, Lv2, Lv3
export const COMMANDER_LEVEL_HP_BONUS = 15;
export const COMMANDER_LEVEL_ATK_BONUS = 5;
export const RALLY_CRY_COOLDOWN = 4;
export const RALLY_CRY_RANGE = 2;
export const RALLY_CRY_ATK_BONUS = 0.2;

// New unit & tactical ability constants
export const PRIESTESS_HEAL_AMOUNT = 25;
export const SPIKE_TRAP_WOOD_COST = 15;
export const HEAVY_SPIKES_WOOD_DISCOUNT = 5;
export const SPIKE_TRAP_DAMAGE = 30;
export const HEAVY_SPIKES_DAMAGE = 45;
export const ELEPHANT_COLLISION_DAMAGE = 12;
export const SHAMAN_HEAL_AMOUNT = 15;
export const SHAMAN_HEAL_RANGE = 2;

// Veterancy constants
export const VETERAN_KILLS_REQ = 2;
export const ELITE_KILLS_REQ = 5;

// Roguelite Bonus Card constants
export const FIRE_ARROWS_BURN_DMG = 8;
export const FIRE_ARROWS_BURN_TURNS = 2;
export const WAR_TAX_GOLD = 120;
export const WAR_TAX_ENEMY_HP_BONUS = 0.15;
export const AUTO_MASONRY_HEAL = 6;
export const FORCED_MARCH_TURNS = 3;

// Interactive Map Objectives constants
export const CAPTURE_POINT_GOLD = 15;
export const RUIN_CACHE_GOLD = 80;
export const RUIN_CACHE_WOOD = 60;

// Engineering constants
export const REPAIR_WOOD_COST = 15;
export const REPAIR_HEAL_AMOUNT = 25;
export const BARRICADE_WOOD_COST = 20;
export const BARRICADE_MAX_HP = 40;
export const STONE_GATE_WOOD_COST = 35;
export const STONE_GATE_GOLD_COST = 25;
export const STONE_GATE_MAX_HP = 120;
export const ENEMY_FORTRESS_MAX_HP = 180;

export function getEmpireRank(bestWave: number, medals: number): { title: string; badge: string } {
  const score = bestWave * 12 + medals;
  if (score >= 900) return { title: 'IMMORTAL', badge: '👑' };
  if (score >= 550) return { title: 'EMPEROR', badge: '🏛' };
  if (score >= 320) return { title: 'WARLORD', badge: '⚔' };
  if (score >= 160) return { title: 'STRATEGOS', badge: '🛡' };
  if (score >= 60) return { title: 'CENTURION', badge: '🎖' };
  return { title: 'RECRUIT', badge: '🔰' };
}

// Great Wonder constants (Iron Age unique structure)
export const WONDER_GOLD_COST = 200;
export const WONDER_WOOD_COST = 150;
export const WONDER_MAX_HP = 250;
export const WONDER_HEAL_AMOUNT = 10;

// Random Map Relic constants
export const RELIC_INTERVAL_TURNS = 4;
export const RELIC_GOLD_REWARD = 60;
export const RELIC_WOOD_REWARD = 50;
export const RELIC_HEAL_REWARD = 25;

// Dynamic Weather constants
export const WEATHER_CYCLE_TURNS = 4;
export const RAIN_MELEE_ATK_BONUS = 0.15; // +15% Attack for melee units during Rain

// New Tactical Gameplay Constants (Ancient Empires + 0 A.D. + Defenders of the Gates)
export const VILLAGE_REGEN_AMOUNT = 15;
export const GARRISON_HEAL_AMOUNT = 10;
export const GARRISON_ATK_BONUS = 0.3; // +30% ATK & bonus volley when a unit is garrisoned
export const TOWER_TERRITORY_PUSH_RADIUS = 2;
export const TOWER_SELL_REFUND_RATE = 0.6;
export const TOWER_UPGRADE_ATK_MULT = 0.35; // +35% ATK per tower level
export const TOWER_UPGRADE_HP_BONUS = 30;
export const COMMANDER_REVIVE_BASE_GOLD = 60;
export const COMMANDER_REVIVE_STEP_GOLD = 30;

// Grand Expansion Constants (Counter-Attack, Flanking, Formations, Anti-Air, Interest, Tombstones, Barracks, Sabotage)
export const FLANKING_ATK_BONUS = 0.25;
export const COUNTER_ATTACK_MULT = 0.4;
export const CAVALRY_CHARGE_BONUS = 0.35;
export const PHALANX_DEF_BONUS = 0.35;
export const ANTI_AIR_ATK_BONUS = 0.4;
export const GOLD_INTEREST_RATE = 0.1;
export const GOLD_INTEREST_CAP = 25;
export const BARRACKS_GOLD_COST = 65;
export const BARRACKS_WOOD_COST = 45;
export const BARRACKS_MAX_HP = 90;
export const SABOTAGE_WOOD_COST = 15;
export const SABOTAGE_TURNS = 3;
export const TOMBSTONE_TURNS = 2;

export let CITADEL_POS: TileCoord = { col: 4, row: 9 };

export interface BonusCardConfig {
  id: BonusCardId;
  title: string;
  tag: string;
  description: string;
  iconPath: string;
  repeatable: boolean;
}

export const BONUS_CARD_ORDER: BonusCardId[] = [
  'fire_arrows',
  'war_tax',
  'twin_bolts',
  'auto_masonry',
  'heavy_spikes',
  'forced_march',
];

export const BONUS_CARDS: Record<BonusCardId, BonusCardConfig> = {
  fire_arrows: {
    id: 'fire_arrows',
    title: 'Fire Arrows',
    tag: 'PASSIVE • RANGED',
    description: 'Archers and Watchtowers inflict Burn (8 DMG/turn for 2 turns).',
    iconPath: 'assets/sprites/archer.png',
    repeatable: false,
  },
  war_tax: {
    id: 'war_tax',
    title: 'War Tax',
    tag: 'TREASURY • RISK',
    description: 'Gain +120 Gold immediately, but enemies gain +15% HP on the next wave.',
    iconPath: 'assets/sprites/village_mine.png',
    repeatable: true,
  },
  twin_bolts: {
    id: 'twin_bolts',
    title: 'Twin Bolts',
    tag: 'PASSIVE • SIEGE',
    description: 'Ballista Towers fire twice every turn.',
    iconPath: 'assets/sprites/ballista_tower.png',
    repeatable: false,
  },
  auto_masonry: {
    id: 'auto_masonry',
    title: 'Auto-Masonry',
    tag: 'PASSIVE • DEFENCE',
    description: 'All Towers regenerate +6 HP at the start of every turn.',
    iconPath: 'assets/sprites/watchtower.png',
    repeatable: false,
  },
  heavy_spikes: {
    id: 'heavy_spikes',
    title: 'Heavy Spikes',
    tag: 'PASSIVE • TRAPS',
    description: 'Spike Traps deal +50% damage (45 DMG) and cost 5 less Wood (10W).',
    iconPath: 'assets/sprites/spike_trap.png',
    repeatable: false,
  },
  forced_march: {
    id: 'forced_march',
    title: 'Forced March',
    tag: 'TACTICAL • 3 TURNS',
    description: 'All player units gain +1 movement range for the next 3 turns.',
    iconPath: 'assets/sprites/cavalry.png',
    repeatable: true,
  },
};

// --- Player Factions ---
export interface PlayerFactionConfig {
  id: PlayerFactionId;
  name: string;
  shortTag: string;
  wonderName: string;
  primaryHex: string;
  secondaryHex: string;
  primaryColor: number;
  secondaryColor: number;
  passiveShort: string;
  commanderName: string;
  commanderTextureKey: string;
  commanderSkillName: string;
  commanderSkillDesc: string;
  mobileCatapultName: string;
  skyGuardianName: string;
  unitTint: number;
}

export interface EnemyFactionConfig {
  id: EnemyFactionId;
  name: string;
  shortTag: string;
  primaryHex: string;
  primaryColor: number;
  unitPrefix: string;
  fortressName: string;
}

export const ENEMY_FACTION_ORDER: EnemyFactionId[] = [
  'raiders',
  'rome',
  'greece',
  'persia',
  'egypt',
  'nusantara',
];

export const ENEMY_FACTIONS: Record<EnemyFactionId, EnemyFactionConfig> = {
  raiders: {
    id: 'raiders',
    name: 'Raiders',
    shortTag: 'RAID',
    primaryHex: '#dc2626',
    primaryColor: 0xdc2626,
    unitPrefix: 'Raider',
    fortressName: 'Raider War Keep',
  },
  rome: {
    id: 'rome',
    name: 'Rome',
    shortTag: 'ROME',
    primaryHex: '#b91c1c',
    primaryColor: 0xb91c1c,
    unitPrefix: 'Roman',
    fortressName: 'Roman Castrum',
  },
  greece: {
    id: 'greece',
    name: 'Greece',
    shortTag: 'GREECE',
    primaryHex: '#2563eb',
    primaryColor: 0x2563eb,
    unitPrefix: 'Spartan',
    fortressName: 'Hellenic Citadel',
  },
  persia: {
    id: 'persia',
    name: 'Persia',
    shortTag: 'PERSIA',
    primaryHex: '#9333ea',
    primaryColor: 0x9333ea,
    unitPrefix: 'Persian',
    fortressName: 'Persian Bastion',
  },
  egypt: {
    id: 'egypt',
    name: 'Egypt',
    shortTag: 'EGYPT',
    primaryHex: '#0d9488',
    primaryColor: 0x0d9488,
    unitPrefix: 'Pharaoh',
    fortressName: 'Solar Obelisk',
  },
  nusantara: {
    id: 'nusantara',
    name: 'Nusantara',
    shortTag: 'NUSA',
    primaryHex: '#d97706',
    primaryColor: 0xd97706,
    unitPrefix: 'Majapahit',
    fortressName: 'Kraton Fortress',
  },
};

export const PLAYER_FACTION_ORDER: PlayerFactionId[] = [
  'rome',
  'greece',
  'persia',
  'egypt',
  'nusantara',
];

export const WAVE_DURATION_OPTIONS: Array<{ waves: 6 | 10 | 15; label: string; desc: string }> = [
  { waves: 6, label: '6W QUICK', desc: 'Fast 5-min battle' },
  { waves: 10, label: '10W STD', desc: 'Classic 10-wave siege' },
  { waves: 15, label: '15W EPIC', desc: 'Grand war (best on 20×20+)' },
];

export const IDLE_REST_HEAL = 8;
export const MULTI_KILL_BONUS_3 = 15;
export const MULTI_KILL_BONUS_4 = 20;

export function getBiomeWeatherLabel(biome: BiomeId, weather: 'clear' | 'rain'): string {
  if (weather === 'clear') return 'CLEAR';
  if (biome === 'desert') return 'SANDSTORM';
  if (biome === 'highland') return 'BLIZZARD';
  if (biome === 'volcanic') return 'ASHFALL';
  return 'RAIN';
}

export const PLAYER_FACTIONS: Record<PlayerFactionId, PlayerFactionConfig> = {
  rome: {
    id: 'rome',
    name: 'Rome',
    shortTag: 'ROME',
    wonderName: 'The Colosseum',
    primaryHex: '#b91c1c',
    secondaryHex: '#fbbf24',
    primaryColor: 0xb91c1c,
    secondaryColor: 0xfbbf24,
    passiveShort: 'Towers & Barricades +25% HP, -15% Wood',
    commanderName: 'Centurion Maximus',
    commanderTextureKey: 'cmd_rome',
    commanderSkillName: 'TESTUDO ORDER',
    commanderSkillDesc: 'Allies within 2 tiles heal +14 HP, gain +20% ATK & Shield Wall',
    mobileCatapultName: 'Roman Onager',
    skyGuardianName: 'Imperial Eagle',
    unitTint: 0xffe4e6,
  },
  greece: {
    id: 'greece',
    name: 'Greece',
    shortTag: 'GREECE',
    wonderName: 'The Acropolis',
    primaryHex: '#1d4ed8',
    secondaryHex: '#f8fafc',
    primaryColor: 0x1d4ed8,
    secondaryColor: 0xf8fafc,
    passiveShort: 'Adj. Hoplites +25% DEF • Eras -15% cost',
    commanderName: 'Strategos Leonidas',
    commanderTextureKey: 'cmd_greece',
    commanderSkillName: 'SPARTAN RALLY',
    commanderSkillDesc: 'Allies within 2 tiles gain +35% ATK & +10 HP',
    mobileCatapultName: 'Greek Lithobolos',
    skyGuardianName: 'Pegasus Lancer',
    unitTint: 0xdbeafe,
  },
  persia: {
    id: 'persia',
    name: 'Persia',
    shortTag: 'PERSIA',
    wonderName: 'Royal Apadana',
    primaryHex: '#7e22ce',
    secondaryHex: '#fbbf24',
    primaryColor: 0x7e22ce,
    secondaryColor: 0xfbbf24,
    passiveShort: '+25% Gold/turn • Archers & Cavalry +1 MOV',
    commanderName: 'Shah Cyrus',
    commanderTextureKey: 'cmd_persia',
    commanderSkillName: 'GOLDEN VOLLEY',
    commanderSkillDesc: 'Allies within 2 tiles gain +25% ATK + instant +35 Gold war chest',
    mobileCatapultName: 'Persian Mangonel',
    skyGuardianName: 'Simurgh Rider',
    unitTint: 0xf3e8ff,
  },
  egypt: {
    id: 'egypt',
    name: 'Egypt',
    shortTag: 'EGYPT',
    wonderName: 'Great Pyramid',
    primaryHex: '#0f766e',
    secondaryHex: '#facc15',
    primaryColor: 0x0f766e,
    secondaryColor: 0xfacc15,
    passiveShort: '+35% Relic/Ruin loot • Watchtowers burn',
    commanderName: 'Pharaoh Ramses',
    commanderTextureKey: 'cmd_egypt',
    commanderSkillName: 'SOLAR WRATH',
    commanderSkillDesc: 'Burns all enemies within 3 tiles (14 DMG + Burn) & buffs allies',
    mobileCatapultName: 'Sun Thrower',
    skyGuardianName: 'Horus Falcon',
    unitTint: 0xccfbf1,
  },
  nusantara: {
    id: 'nusantara',
    name: 'Nusantara',
    shortTag: 'NUSA',
    wonderName: 'Candi Borobudur',
    primaryHex: '#991b1b',
    secondaryHex: '#f59e0b',
    primaryColor: 0x991b1b,
    secondaryColor: 0xf59e0b,
    passiveShort: '+25% Forest/Bridge DEF • Elephant Classical (85G)',
    commanderName: 'Mahapatih Gajah Mada',
    commanderTextureKey: 'cmd_nusantara',
    commanderSkillName: 'SUMPAH PALAPA',
    commanderSkillDesc: 'Refreshes actions & grants +25% ATK +12 HP to allies within 2 tiles',
    mobileCatapultName: 'Majapahit Cetbang',
    skyGuardianName: 'Garuda Knight',
    unitTint: 0xfef3c7,
  },
};

// --- Difficulty Levels ---
export interface DifficultyConfig {
  id: DifficultyId;
  label: string;
  shortDesc: string;
  hpMult: number;
  atkMult: number;
}

export const DIFFICULTY_ORDER: DifficultyId[] = ['casual', 'standard', 'commander'];

export const DIFFICULTIES: Record<DifficultyId, DifficultyConfig> = {
  casual: {
    id: 'casual',
    label: 'Easy',
    shortDesc: 'AI Bot Easy • Enemies -20% HP',
    hpMult: 0.8,
    atkMult: 1.0,
  },
  standard: {
    id: 'standard',
    label: 'Normal',
    shortDesc: 'AI Bot Normal • Balanced',
    hpMult: 1.0,
    atkMult: 1.0,
  },
  commander: {
    id: 'commander',
    label: 'Hard',
    shortDesc: 'AI Bot Hard • +25% HP, +15% ATK',
    hpMult: 1.25,
    atkMult: 1.15,
  },
};

export interface EraConfig {
  id: EraId;
  label: string;
  shortLabel: string;
  territoryRadius: number;
  nextEra: EraId | null;
  advanceGoldCost: number;
  advanceWoodCost: number;
}

export const ERA_ORDER: EraId[] = ['bronze', 'classical', 'iron'];

export const ERA_CONFIG: Record<EraId, EraConfig> = {
  bronze: {
    id: 'bronze',
    label: 'Bronze Age',
    shortLabel: 'BRONZE',
    territoryRadius: 3,
    nextEra: 'classical',
    advanceGoldCost: 120,
    advanceWoodCost: 80,
  },
  classical: {
    id: 'classical',
    label: 'Classical Age',
    shortLabel: 'CLASSICAL',
    territoryRadius: 4,
    nextEra: 'iron',
    advanceGoldCost: 220,
    advanceWoodCost: 140,
  },
  iron: {
    id: 'iron',
    label: 'Iron Age',
    shortLabel: 'IRON',
    territoryRadius: 5,
    nextEra: null,
    advanceGoldCost: 0,
    advanceWoodCost: 0,
  },
};

export function getEraAdvanceCosts(
  era: EraId,
  playerFaction: PlayerFactionId
): { goldCost: number; woodCost: number } {
  const cfg = ERA_CONFIG[era];
  const mult = playerFaction === 'greece' ? 0.85 : 1;
  return {
    goldCost: Math.round(cfg.advanceGoldCost * mult),
    woodCost: Math.round(cfg.advanceWoodCost * mult),
  };
}

export interface DoctrineOption {
  id: EraDoctrine;
  era: 'classical' | 'iron';
  title: string;
  tag: string;
  description: string;
  iconPath: string;
}

export const DOCTRINE_CHOICES: Record<'classical' | 'iron', [DoctrineOption, DoctrineOption]> = {
  classical: [
    {
      id: 'roman_engineering' as ClassicalDoctrine,
      era: 'classical',
      title: 'Roman Engineering',
      tag: 'FORTIFICATION',
      description: 'All Towers cost -20% resources and gain +30% Max HP.',
      iconPath: 'assets/sprites/watchtower.png',
    },
    {
      id: 'greek_phalanx' as ClassicalDoctrine,
      era: 'classical',
      title: 'Greek Phalanx',
      tag: 'SHIELD WALL',
      description: 'Hoplites gain +30% Defence when standing next to another allied unit.',
      iconPath: 'assets/sprites/hoplite.png',
    },
  ],
  iron: [
    {
      id: 'imperial_siege' as IronDoctrine,
      era: 'iron',
      title: 'Imperial Siege',
      tag: 'ARTILLERY',
      description: 'Catapults and Ballistas gain +35% damage and larger splash impact.',
      iconPath: 'assets/sprites/catapult_tower.png',
    },
    {
      id: 'elite_legion' as IronDoctrine,
      era: 'iron',
      title: 'Elite Legion',
      tag: 'VETERAN ARMY',
      description: 'All player units gain +25% Max HP, +25% Attack, and heal +20 HP immediately.',
      iconPath: 'assets/sprites/commander.png',
    },
  ],
};

export function isEraAtLeast(current: EraId, required: EraId): boolean {
  return ERA_ORDER.indexOf(current) >= ERA_ORDER.indexOf(required);
}

export interface TerrainInfo {
  label: string;
  bonusText: string;
  defenceBonus: number; // 0.2 = 20% damage reduction
  rangeBonus: number;
  enemyPathCost: number;
  passable: boolean;
}

export const TERRAIN_INFO: Record<TerrainType, TerrainInfo> = {
  grass: {
    label: 'Grassland',
    bonusText: 'Open ground • Buildable',
    defenceBonus: 0,
    rangeBonus: 0,
    enemyPathCost: 1.0,
    passable: true,
  },
  forest: {
    label: 'Forest',
    bonusText: '+20% Defence',
    defenceBonus: 0.2,
    rangeBonus: 0,
    enemyPathCost: 1.15,
    passable: true,
  },
  hills: {
    label: 'Hills',
    bonusText: '+1 Attack Range • Buildable',
    defenceBonus: 0,
    rangeBonus: 1,
    enemyPathCost: 1.1,
    passable: true,
  },
  road: {
    label: 'Stone Road',
    bonusText: 'Raider march route • Barricade site',
    defenceBonus: 0,
    rangeBonus: 0,
    enemyPathCost: 0.7,
    passable: true,
  },
  water: {
    label: 'River Water',
    bonusText: 'Impassable • Cross via Stone Bridges',
    defenceBonus: 0,
    rangeBonus: 0,
    enemyPathCost: Infinity,
    passable: false,
  },
  bridge: {
    label: 'Stone Bridge',
    bonusText: 'River crossing chokepoint',
    defenceBonus: 0,
    rangeBonus: 0,
    enemyPathCost: 0.7,
    passable: true,
  },
};

export interface BarrelPlacement {
  col: number;
  row: number;
  lootType: BarrelLootType;
  lootAmount: number;
}

export interface CapturePointSpec {
  col: number;
  row: number;
  name: string;
  resourceKind?: 'gold' | 'wood';
}

export interface MapConfig {
  id: MapId;
  name: string;
  size?: number;
  citadelPos?: TileCoord;
  biome: BiomeId;
  biomeLabel: string;
  biomeAccentHex: string;
  shortDesc: string;
  rawMap: string[];
  grid: TerrainType[][];
  spawnTiles: TileCoord[];
  spawnMarkerTiles: TileCoord[];
  previewEnemyTiles: TileCoord[];
  resourceTiles: ResourceTileData[];
  initialBarrels: BarrelPlacement[];
  capturePoints: CapturePointSpec[];
  ancientRuins: TileCoord[];
  enemyCamps?: TileCoord[];
}

const CHAR_TO_TERRAIN: Record<string, TerrainType> = {
  G: 'grass',
  F: 'forest',
  H: 'hills',
  R: 'road',
  W: 'water',
  B: 'bridge',
};

function parseRawMap(rawMap: string[]): TerrainType[][] {
  return rawMap.map((rowStr) => rowStr.split('').map((ch) => CHAR_TO_TERRAIN[ch] ?? 'grass'));
}

const STANDARD_RESOURCE_TILES: ResourceTileData[] = [
  {
    col: 2,
    row: 8,
    kind: 'wood',
    amount: RESOURCE_TILE_BONUS,
    label: 'Lumber Grove',
  },
  {
    col: 6,
    row: 7,
    kind: 'gold',
    amount: RESOURCE_TILE_BONUS,
    label: 'Timber Gold Camp',
  },
];

const DESERT_RESOURCE_TILES: ResourceTileData[] = [
  {
    col: 2,
    row: 8,
    kind: 'wood',
    amount: RESOURCE_TILE_BONUS,
    label: 'Oasis Date Grove',
  },
  {
    col: 7,
    row: 7,
    kind: 'gold',
    amount: RESOURCE_TILE_BONUS,
    label: 'Caravan Gold Camp',
  },
];

const IMPERIAL_RESOURCE_TILES: ResourceTileData[] = [
  {
    col: 2,
    row: 8,
    kind: 'wood',
    amount: RESOURCE_TILE_BONUS,
    label: 'Charred Timber Camp',
  },
  {
    col: 6,
    row: 8,
    kind: 'gold',
    amount: RESOURCE_TILE_BONUS,
    label: 'Obsidian Gold Camp',
  },
  {
    col: 3,
    row: 6,
    kind: 'wood',
    amount: RESOURCE_TILE_BONUS,
    label: 'Fortress Lumber',
  },
  {
    col: 7,
    row: 6,
    kind: 'gold',
    amount: RESOURCE_TILE_BONUS,
    label: 'Basalt Gold Vein',
  },
];

// Legend: G = grass/ground, F = forest/palms, H = hills, R = stone road, W = water/oasis, B = stone bridge
const RIVER_CROSSING_RAW: string[] = [
  'GGGRRRGGGG',
  'GGFGRRGGGG',
  'GGFFRRHGFF',
  'GFFHRRGFGG',
  'WWWWBWWBWW',
  'GGFGRHGGGG',
  'GGHRRRFGGG',
  'GFGRRHFFGG',
  'GGFHRGHGGG',
  'GGGGRGGGGG',
];

const MOUNTAIN_PASS_RAW: string[] = [
  'HHHHRRHHHH',
  'GHHHRRHHHG',
  'GFHHRRHHFG',
  'GGHHRHHHFG',
  'GFHHRHHHFG',
  'GGHHRRHHGG',
  'GFGHRRGHFG',
  'GFGRRHFFGG',
  'GGFGRGHGGG',
  'GGGGRGGGGG',
];

const TWIN_ROADS_RAW: string[] = [
  'RRGGFFGGRR',
  'GRRGFGGRRG',
  'FGRGFGGRGF',
  'GGRGHHGRGG',
  'FGRRGGRRGF',
  'GFGRHHRGFG',
  'FFGRRRRFFG',
  'GFGGRHFFGG',
  'GGFGRGHGGG',
  'GGGGRGGGGG',
];

const DESERT_OASIS_RAW: string[] = [
  'GGGRRRGGGG',
  'GGGRRRGGGG',
  'GFGRRRGFGG',
  'GGGRFRGGGG',
  'GGWWRBWWGG',
  'GGFGRRGFGG',
  'GHGRRRGHGG',
  'GFGRRGGFGG',
  'GGFGRGGHGG',
  'GGGGRGGGGG',
];

const IMPERIAL_SIEGE_RAW: string[] = [
  'GRGGRRGGRG',
  'GRGHRRGGRG',
  'GRGGRRGGRG',
  'GRRGRRGRRG',
  'GGRHRRHRGG',
  'GGRRRRRRGG',
  'GHGRRRGHGG',
  'GGGRRGGGGG',
  'GGHGRGHGGG',
  'GGGGRGGGGG',
];

function buildLargeMapConfig(opts: {
  id: MapId;
  name: string;
  size: number;
  biome: BiomeId;
  biomeLabel: string;
  biomeAccentHex: string;
  shortDesc: string;
  lanes: number[];
  riverRows: number[];
  forestDensity: number;
  hillDensity: number;
  seed: number;
}): MapConfig {
  const N = opts.size;
  const citCol = Math.floor(N / 2);
  const citRow = N - 1;
  const grid: TerrainType[][] = Array.from({ length: N }, () =>
    Array.from({ length: N }, () => 'grass' as TerrainType)
  );

  // Deterministic PRNG for consistent tactical layouts
  let s = opts.seed >>> 0;
  const rand = (): number => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };

  // Scatter forests & hills organically
  for (let r = 1; r < N - 1; r++) {
    for (let c = 0; c < N; c++) {
      const v = rand();
      if (v < opts.forestDensity) {
        grid[r][c] = 'forest';
      } else if (v < opts.forestDensity + opts.hillDensity) {
        grid[r][c] = 'hills';
      }
    }
  }

  // Carve rivers
  for (const rr of opts.riverRows) {
    if (rr > 1 && rr < N - 2) {
      for (let c = 0; c < N; c++) {
        grid[rr][c] = 'water';
      }
    }
  }

  // Carve highways from each lane spawn down to Citadel
  const convergeRow = Math.max(2, N - 3);
  for (const laneCol of opts.lanes) {
    for (let r = 0; r <= convergeRow; r++) {
      grid[r][laneCol] = opts.riverRows.includes(r) ? 'bridge' : 'road';
    }
    const step = laneCol <= citCol ? 1 : -1;
    for (let c = laneCol; c !== citCol; c += step) {
      grid[convergeRow][c] = 'road';
    }
  }
  for (let r = convergeRow; r <= citRow; r++) {
    grid[r][citCol] = 'road';
  }
  // Clear immediate Citadel deployment ring so units always have room
  for (let dr = -1; dr <= 0; dr++) {
    for (let dc = -2; dc <= 2; dc++) {
      const rr = citRow + dr;
      const cc = citCol + dc;
      if (rr >= 0 && rr < N && cc >= 0 && cc < N && grid[rr][cc] === 'water') {
        grid[rr][cc] = 'grass';
      }
    }
  }
  grid[citRow][citCol] = 'road';

  const spawnTiles: TileCoord[] = [];
  const spawnMarkerTiles: TileCoord[] = [];
  const previewEnemyTiles: TileCoord[] = [];
  for (const c of opts.lanes) {
    spawnTiles.push({ col: c, row: 0 });
    spawnMarkerTiles.push({ col: c, row: 0 });
    previewEnemyTiles.push({ col: c, row: 1 });
    if (c - 1 >= 0) spawnTiles.push({ col: c - 1, row: 0 });
    if (c + 1 < N) spawnTiles.push({ col: c + 1, row: 0 });
  }

  // Resource camps near player territory
  const resourceTiles: ResourceTileData[] = [];
  const campOffsets = [
    { dc: -2, dr: -1, kind: 'wood' as const, label: 'Lumber Grove' },
    { dc: 2, dr: -1, kind: 'gold' as const, label: 'Gold Seam' },
    { dc: -3, dr: -3, kind: 'wood' as const, label: 'Timber Camp' },
    { dc: 3, dr: -3, kind: 'gold' as const, label: 'Imperial Vein' },
  ];
  const campCount = N >= 20 ? 4 : 2;
  for (let i = 0; i < campCount; i++) {
    const o = campOffsets[i];
    const c = Math.max(1, Math.min(N - 2, citCol + o.dc));
    const r = Math.max(2, Math.min(N - 2, citRow + o.dr));
    grid[r][c] = o.kind === 'wood' ? 'forest' : 'hills';
    resourceTiles.push({
      col: c,
      row: r,
      kind: o.kind,
      amount: RESOURCE_TILE_BONUS,
      label: o.label,
    });
  }

  // Contested Villages / Gold Mines across mid-map
  const capturePoints: CapturePointSpec[] = [];
  const cpCount = N >= 24 ? 6 : N >= 18 ? 4 : 3;
  const cpNames: Array<{ name: string; kind: 'gold' | 'wood' }> = [
    { name: 'Timber Lumber Mill', kind: 'wood' },
    { name: 'River Gold Mine', kind: 'gold' },
    { name: 'Highland Sawmill', kind: 'wood' },
    { name: 'Caravan Gold Mine', kind: 'gold' },
    { name: 'Ironwood Mill', kind: 'wood' },
    { name: 'Crown Gold Mine', kind: 'gold' },
  ];
  for (let i = 0; i < cpCount; i++) {
    const rFrac = 0.32 + (i % 2) * 0.24;
    const cFrac = (i + 1) / (cpCount + 1);
    let r = Math.max(2, Math.min(N - 4, Math.round(N * rFrac)));
    const c = Math.max(1, Math.min(N - 2, Math.round(N * cFrac)));
    if (grid[r][c] === 'water') r = Math.max(2, r - 1);
    grid[r][c] = 'grass';
    const spec = cpNames[i % cpNames.length];
    capturePoints.push({ col: c, row: r, name: spec.name, resourceKind: spec.kind });
  }

  // Ancient Ruins on map flanks
  const ancientRuins: TileCoord[] = [];
  const ruinRows = N >= 24 ? [Math.floor(N * 0.3), Math.floor(N * 0.65)] : [Math.floor(N * 0.45)];
  for (const rr of ruinRows) {
    const rSafe = grid[rr][1] === 'water' ? Math.max(2, rr - 1) : rr;
    grid[rSafe][1] = 'grass';
    grid[rSafe][N - 2] = 'grass';
    ancientRuins.push({ col: 1, row: rSafe }, { col: N - 2, row: rSafe });
  }

  // Supply barrels along approaches
  const initialBarrels: BarrelPlacement[] = [];
  const lootCycle: Array<{ t: 'gold' | 'atk_buff' | 'heal'; a: number }> = [
    { t: 'gold', a: 30 },
    { t: 'atk_buff', a: 5 },
    { t: 'heal', a: 20 },
  ];
  const barrelCount = Math.min(10, Math.floor(N / 3));
  for (let i = 0; i < barrelCount; i++) {
    const c = Math.max(1, Math.min(N - 2, Math.floor(((i + 0.5) / barrelCount) * (N - 2)) + 1));
    let r = Math.max(2, Math.min(N - 3, Math.floor(N * (0.25 + (i % 3) * 0.22))));
    if (grid[r][c] === 'water') r = Math.max(2, r - 1);
    const lc = lootCycle[i % lootCycle.length];
    initialBarrels.push({ col: c, row: r, lootType: lc.t, lootAmount: lc.a });
  }

  // Enemy Forward Camps on larger maps (capturable into player Forward Barracks!)
  const enemyCamps: TileCoord[] = [];
  if (N >= 14 && opts.lanes.length > 0) {
    const campRow = Math.max(2, Math.floor(N * 0.24));
    for (let i = 0; i < Math.min(2, opts.lanes.length); i++) {
      const c = opts.lanes[i];
      const safeR = grid[campRow][c] === 'water' ? Math.max(2, campRow - 1) : campRow;
      grid[safeR][c] = 'road';
      enemyCamps.push({ col: c, row: safeR });
    }
  }

  const rawMap = grid.map((row) =>
    row
      .map((t) =>
        t === 'forest'
          ? 'F'
          : t === 'hills'
            ? 'H'
            : t === 'road'
              ? 'R'
              : t === 'water'
                ? 'W'
                : t === 'bridge'
                  ? 'B'
                  : 'G'
      )
      .join('')
  );

  return {
    id: opts.id,
    name: opts.name,
    size: N,
    citadelPos: { col: citCol, row: citRow },
    biome: opts.biome,
    biomeLabel: opts.biomeLabel,
    biomeAccentHex: opts.biomeAccentHex,
    shortDesc: opts.shortDesc,
    rawMap,
    grid,
    spawnTiles,
    spawnMarkerTiles,
    previewEnemyTiles,
    resourceTiles,
    initialBarrels,
    capturePoints,
    ancientRuins,
    enemyCamps,
  };
}

export const MAP_ORDER: MapId[] = [
  'river_crossing',
  'mountain_pass',
  'twin_roads',
  'desert_oasis',
  'imperial_siege',
  'bronze_frontier',
  'alpine_citadel',
  'silvan_ambush',
  'sultan_dunes',
  'grand_empire',
];

export const MAPS: Record<MapId, MapConfig> = {
  river_crossing: {
    id: 'river_crossing',
    name: 'River Crossing',
    biome: 'grassland',
    biomeLabel: 'Lush Grassland',
    biomeAccentHex: '#4ade80',
    shortDesc: '2 stone bridges',
    rawMap: RIVER_CROSSING_RAW,
    grid: parseRawMap(RIVER_CROSSING_RAW),
    spawnTiles: [
      { col: 4, row: 0 },
      { col: 5, row: 0 },
      { col: 3, row: 0 },
      { col: 6, row: 0 },
      { col: 2, row: 0 },
      { col: 7, row: 0 },
    ],
    spawnMarkerTiles: [
      { col: 4, row: 0 },
      { col: 5, row: 0 },
    ],
    previewEnemyTiles: [
      { col: 4, row: 1 },
      { col: 5, row: 1 },
    ],
    resourceTiles: STANDARD_RESOURCE_TILES,
    initialBarrels: [
      { col: 1, row: 2, lootType: 'gold', lootAmount: 25 },
      { col: 8, row: 3, lootType: 'atk_buff', lootAmount: 4 },
      { col: 1, row: 6, lootType: 'heal', lootAmount: 16 },
      { col: 8, row: 6, lootType: 'gold', lootAmount: 25 },
      { col: 1, row: 8, lootType: 'gold', lootAmount: 20 },
      { col: 8, row: 8, lootType: 'atk_buff', lootAmount: 4 },
    ],
    capturePoints: [
      { col: 3, row: 5, name: 'Timber Lumber Mill', resourceKind: 'wood' },
      { col: 7, row: 3, name: 'Bridge Gold Mine', resourceKind: 'gold' },
    ],
    ancientRuins: [
      { col: 0, row: 2 },
      { col: 9, row: 6 },
    ],
  },
  mountain_pass: {
    id: 'mountain_pass',
    name: 'Mountain Pass',
    biome: 'highland',
    biomeLabel: 'Greek Highland',
    biomeAccentHex: '#cbd5e1',
    shortDesc: 'Canyon & snowy Hills',
    rawMap: MOUNTAIN_PASS_RAW,
    grid: parseRawMap(MOUNTAIN_PASS_RAW),
    spawnTiles: [
      { col: 4, row: 0 },
      { col: 5, row: 0 },
      { col: 3, row: 0 },
      { col: 6, row: 0 },
      { col: 2, row: 0 },
      { col: 7, row: 0 },
    ],
    spawnMarkerTiles: [
      { col: 4, row: 0 },
      { col: 5, row: 0 },
    ],
    previewEnemyTiles: [
      { col: 4, row: 1 },
      { col: 5, row: 1 },
    ],
    resourceTiles: STANDARD_RESOURCE_TILES,
    initialBarrels: [
      { col: 1, row: 2, lootType: 'gold', lootAmount: 25 },
      { col: 8, row: 2, lootType: 'atk_buff', lootAmount: 4 },
      { col: 1, row: 5, lootType: 'heal', lootAmount: 16 },
      { col: 8, row: 5, lootType: 'gold', lootAmount: 25 },
      { col: 1, row: 8, lootType: 'gold', lootAmount: 20 },
      { col: 8, row: 8, lootType: 'atk_buff', lootAmount: 4 },
    ],
    capturePoints: [
      { col: 3, row: 4, name: 'Pine Lumber Mill', resourceKind: 'wood' },
      { col: 6, row: 5, name: 'Silver Gold Mine', resourceKind: 'gold' },
    ],
    ancientRuins: [
      { col: 0, row: 3 },
      { col: 9, row: 6 },
    ],
  },
  twin_roads: {
    id: 'twin_roads',
    name: 'Twin Roads',
    biome: 'forest',
    biomeLabel: 'Roman Forest',
    biomeAccentHex: '#22c55e',
    shortDesc: 'Converging forest roads',
    rawMap: TWIN_ROADS_RAW,
    grid: parseRawMap(TWIN_ROADS_RAW),
    spawnTiles: [
      { col: 0, row: 0 },
      { col: 9, row: 0 },
      { col: 1, row: 0 },
      { col: 8, row: 0 },
      { col: 2, row: 0 },
      { col: 7, row: 0 },
    ],
    spawnMarkerTiles: [
      { col: 0, row: 0 },
      { col: 9, row: 0 },
    ],
    previewEnemyTiles: [
      { col: 1, row: 1 },
      { col: 8, row: 1 },
    ],
    resourceTiles: STANDARD_RESOURCE_TILES,
    initialBarrels: [
      { col: 4, row: 1, lootType: 'gold', lootAmount: 25 },
      { col: 5, row: 2, lootType: 'atk_buff', lootAmount: 4 },
      { col: 0, row: 5, lootType: 'heal', lootAmount: 16 },
      { col: 9, row: 5, lootType: 'gold', lootAmount: 25 },
      { col: 1, row: 8, lootType: 'gold', lootAmount: 20 },
      { col: 8, row: 8, lootType: 'atk_buff', lootAmount: 4 },
    ],
    capturePoints: [
      { col: 4, row: 4, name: 'Woodland Lumber Mill', resourceKind: 'wood' },
      { col: 5, row: 5, name: 'Crossroads Gold Mine', resourceKind: 'gold' },
    ],
    ancientRuins: [
      { col: 0, row: 3 },
      { col: 9, row: 3 },
    ],
  },
  desert_oasis: {
    id: 'desert_oasis',
    name: 'Desert Oasis',
    biome: 'desert',
    biomeLabel: 'Persian Dunes',
    biomeAccentHex: '#f59e0b',
    shortDesc: 'Oasis chokepoint',
    rawMap: DESERT_OASIS_RAW,
    grid: parseRawMap(DESERT_OASIS_RAW),
    spawnTiles: [
      { col: 4, row: 0 },
      { col: 5, row: 0 },
      { col: 3, row: 0 },
      { col: 6, row: 0 },
      { col: 2, row: 0 },
      { col: 7, row: 0 },
    ],
    spawnMarkerTiles: [
      { col: 4, row: 0 },
      { col: 5, row: 0 },
    ],
    previewEnemyTiles: [
      { col: 4, row: 1 },
      { col: 5, row: 1 },
    ],
    resourceTiles: DESERT_RESOURCE_TILES,
    initialBarrels: [
      { col: 1, row: 2, lootType: 'gold', lootAmount: 25 },
      { col: 8, row: 2, lootType: 'atk_buff', lootAmount: 4 },
      { col: 1, row: 7, lootType: 'heal', lootAmount: 16 },
      { col: 8, row: 7, lootType: 'gold', lootAmount: 25 },
      { col: 2, row: 6, lootType: 'gold', lootAmount: 20 },
      { col: 7, row: 6, lootType: 'atk_buff', lootAmount: 4 },
    ],
    capturePoints: [
      { col: 1, row: 5, name: 'Palm Lumber Mill', resourceKind: 'wood' },
      { col: 8, row: 4, name: 'Dune Gold Mine', resourceKind: 'gold' },
    ],
    ancientRuins: [
      { col: 0, row: 2 },
      { col: 9, row: 6 },
    ],
  },
  imperial_siege: {
    id: 'imperial_siege',
    name: 'Imperial Siege',
    biome: 'volcanic',
    biomeLabel: 'Volcanic Fortress',
    biomeAccentHex: '#f97316',
    shortDesc: '3-lane siege • 4 camps',
    rawMap: IMPERIAL_SIEGE_RAW,
    grid: parseRawMap(IMPERIAL_SIEGE_RAW),
    spawnTiles: [
      { col: 1, row: 0 },
      { col: 4, row: 0 },
      { col: 8, row: 0 },
      { col: 5, row: 0 },
      { col: 2, row: 0 },
      { col: 7, row: 0 },
    ],
    spawnMarkerTiles: [
      { col: 1, row: 0 },
      { col: 4, row: 0 },
      { col: 8, row: 0 },
    ],
    previewEnemyTiles: [
      { col: 1, row: 1 },
      { col: 4, row: 1 },
      { col: 8, row: 1 },
    ],
    resourceTiles: IMPERIAL_RESOURCE_TILES,
    initialBarrels: [
      { col: 0, row: 2, lootType: 'gold', lootAmount: 30 },
      { col: 9, row: 2, lootType: 'atk_buff', lootAmount: 5 },
      { col: 3, row: 2, lootType: 'heal', lootAmount: 18 },
      { col: 6, row: 2, lootType: 'gold', lootAmount: 30 },
      { col: 0, row: 7, lootType: 'gold', lootAmount: 25 },
      { col: 9, row: 7, lootType: 'atk_buff', lootAmount: 4 },
    ],
    capturePoints: [
      { col: 2, row: 4, name: 'Obsidian Lumber Mill', resourceKind: 'wood' },
      { col: 7, row: 4, name: 'Volcanic Gold Mine', resourceKind: 'gold' },
    ],
    ancientRuins: [
      { col: 0, row: 5 },
      { col: 9, row: 5 },
    ],
  },
  bronze_frontier: buildLargeMapConfig({
    id: 'bronze_frontier',
    name: 'Bronze Frontier',
    size: 14,
    biome: 'grassland',
    biomeLabel: '14×14 Grassland',
    biomeAccentHex: '#4ade80',
    shortDesc: '14×14 • 3 river bridges',
    lanes: [3, 7, 10],
    riverRows: [6],
    forestDensity: 0.16,
    hillDensity: 0.1,
    seed: 1401,
  }),
  alpine_citadel: buildLargeMapConfig({
    id: 'alpine_citadel',
    name: 'Alpine Citadel',
    size: 16,
    biome: 'highland',
    biomeLabel: '16×16 Highland',
    biomeAccentHex: '#93c5fd',
    shortDesc: '16×16 • Twin ridges',
    lanes: [4, 11],
    riverRows: [7],
    forestDensity: 0.1,
    hillDensity: 0.24,
    seed: 1602,
  }),
  silvan_ambush: buildLargeMapConfig({
    id: 'silvan_ambush',
    name: 'Silvan Ambush',
    size: 20,
    biome: 'forest',
    biomeLabel: '20×20 Forest',
    biomeAccentHex: '#22c55e',
    shortDesc: '20×20 • Dense woods & 4 mines',
    lanes: [4, 10, 15],
    riverRows: [9],
    forestDensity: 0.26,
    hillDensity: 0.08,
    seed: 2003,
  }),
  sultan_dunes: buildLargeMapConfig({
    id: 'sultan_dunes',
    name: "Sultan's Dunes",
    size: 24,
    biome: 'desert',
    biomeLabel: '24×24 Desert',
    biomeAccentHex: '#fbbf24',
    shortDesc: '24×24 • Twin oases & caravans',
    lanes: [5, 12, 18],
    riverRows: [8, 15],
    forestDensity: 0.08,
    hillDensity: 0.14,
    seed: 2404,
  }),
  grand_empire: buildLargeMapConfig({
    id: 'grand_empire',
    name: 'Grand Empire',
    size: 30,
    biome: 'volcanic',
    biomeLabel: '30×30 Epic',
    biomeAccentHex: '#f87171',
    shortDesc: '30×30 • 3 highways, 2 rivers, 6 mines',
    lanes: [6, 15, 23],
    riverRows: [10, 19],
    forestDensity: 0.12,
    hillDensity: 0.16,
    seed: 3005,
  }),
};

let activeMapId: MapId = 'river_crossing';

export function setActiveMap(mapId: MapId): void {
  if (mapId in MAPS) {
    activeMapId = mapId;
    const m = MAPS[mapId];
    GRID_SIZE = m.size ?? m.grid.length;
    CITADEL_POS = m.citadelPos ? { ...m.citadelPos } : { col: 4, row: 9 };
  }
}

export function getActiveMapId(): MapId {
  return activeMapId;
}

export function getActiveMap(): MapConfig {
  return MAPS[activeMapId];
}

export function getActiveSpawnTiles(): TileCoord[] {
  return MAPS[activeMapId].spawnTiles;
}

export function getActiveSpawnMarkerTiles(): TileCoord[] {
  return MAPS[activeMapId].spawnMarkerTiles;
}

export function getActiveResourceTiles(): ResourceTileData[] {
  return MAPS[activeMapId].resourceTiles;
}

export function getActiveInitialBarrels(): BarrelPlacement[] {
  return MAPS[activeMapId].initialBarrels;
}

export function getActiveCapturePointSpecs(): CapturePointSpec[] {
  return MAPS[activeMapId].capturePoints;
}

export function getActiveAncientRuinSpecs(): TileCoord[] {
  return MAPS[activeMapId].ancientRuins;
}

export function getTerrainAt(col: number, row: number): TerrainType {
  if (row < 0 || row >= GRID_SIZE || col < 0 || col >= GRID_SIZE) {
    return 'grass';
  }
  return MAPS[activeMapId].grid[row][col];
}

export function isTilePassable(col: number, row: number): boolean {
  if (row < 0 || row >= GRID_SIZE || col < 0 || col >= GRID_SIZE) {
    return false;
  }
  return TERRAIN_INFO[MAPS[activeMapId].grid[row][col]].passable;
}

export function setMapTerrainAt(col: number, row: number, terrain: TerrainType): void {
  if (row < 0 || row >= GRID_SIZE || col < 0 || col >= GRID_SIZE) return;
  MAPS[activeMapId].grid[row][col] = terrain;
}

export function restoreActiveMapTerrain(): void {
  MAPS[activeMapId].grid = parseRawMap(MAPS[activeMapId].rawMap);
}

export function getResourceTileAt(col: number, row: number): ResourceTileData | undefined {
  return MAPS[activeMapId].resourceTiles.find((r) => r.col === col && r.row === row);
}

export interface PlayerUnitBlueprint {
  kind: PlayerUnitKind;
  name: string;
  maxHp: number;
  atk: number;
  moveRange: number;
  attackRange: number;
  armour?: number;
  cost: number;
  minEra: EraId;
  recruitable: boolean;
  textureKey: string;
  iconPath: string;
  shortDesc: string;
}

export const RECRUITABLE_UNIT_ORDER: PlayerUnitKind[] = [
  'hoplite',
  'archer',
  'priestess',
  'sapper',
  'sorceress',
  'cavalry',
  'war_elephant',
  'mobile_catapult',
  'sky_guardian',
];

export const PLAYER_UNIT_BLUEPRINTS: Record<PlayerUnitKind, PlayerUnitBlueprint> = {
  commander: {
    kind: 'commander',
    name: 'Commander',
    maxHp: 50,
    atk: 15,
    moveRange: 2,
    attackRange: 1,
    cost: 0,
    minEra: 'bronze',
    recruitable: false,
    textureKey: 'commander',
    iconPath: 'assets/sprites/commander.png',
    shortDesc: 'Hero Aura & Rally Cry',
  },
  hoplite: {
    kind: 'hoplite',
    name: 'Hoplite',
    maxHp: 42,
    atk: 13,
    moveRange: 2,
    attackRange: 1,
    cost: 40,
    minEra: 'bronze',
    recruitable: true,
    textureKey: 'hoplite',
    iconPath: 'assets/sprites/hoplite.png',
    shortDesc: 'HP 42 • ATK 13 • Repair',
  },
  archer: {
    kind: 'archer',
    name: 'Archer',
    maxHp: 26,
    atk: 11,
    moveRange: 2,
    attackRange: 2,
    cost: 50,
    minEra: 'bronze',
    recruitable: true,
    textureKey: 'archer',
    iconPath: 'assets/sprites/archer.png',
    shortDesc: 'HP 26 • ATK 11 • RNG 2',
  },
  priestess: {
    kind: 'priestess',
    name: 'Priestess',
    maxHp: 28,
    atk: 0,
    moveRange: 2,
    attackRange: 0,
    cost: 55,
    minEra: 'bronze',
    recruitable: true,
    textureKey: 'priestess',
    iconPath: 'assets/sprites/priestess.png',
    shortDesc: 'HP 28 • Heal +25 & Cleanse',
  },
  sapper: {
    kind: 'sapper',
    name: 'Sapper',
    maxHp: 34,
    atk: 11,
    moveRange: 2,
    attackRange: 1,
    cost: 50,
    minEra: 'bronze',
    recruitable: true,
    textureKey: 'sapper',
    iconPath: 'assets/sprites/sapper.png',
    shortDesc: 'HP 34 • ATK 11 • Spike Trap',
  },
  cavalry: {
    kind: 'cavalry',
    name: 'Cavalry',
    maxHp: 38,
    atk: 18,
    moveRange: 4,
    attackRange: 1,
    cost: 70,
    minEra: 'classical',
    recruitable: true,
    textureKey: 'cavalry',
    iconPath: 'assets/sprites/cavalry.png',
    shortDesc: 'HP 38 • ATK 18 • MOV 4',
  },
  war_elephant: {
    kind: 'war_elephant',
    name: 'War Elephant',
    maxHp: 95,
    atk: 24,
    moveRange: 2,
    attackRange: 1,
    armour: 0.15,
    cost: 110,
    minEra: 'iron',
    recruitable: true,
    textureKey: 'war_elephant',
    iconPath: 'assets/sprites/war_elephant.png',
    shortDesc: 'HP 95 • ATK 24 • Knockback',
  },
  sorceress: {
    kind: 'sorceress',
    name: 'Sorceress',
    maxHp: 30,
    atk: 13,
    moveRange: 2,
    attackRange: 2,
    cost: 65,
    minEra: 'bronze',
    recruitable: true,
    textureKey: 'sorceress',
    iconPath: 'assets/sprites/sorceress.png',
    shortDesc: 'HP 30 • RNG 2 • Raise Skeleton',
  },
  skeleton: {
    kind: 'skeleton',
    name: 'Skeleton',
    maxHp: 24,
    atk: 11,
    moveRange: 2,
    attackRange: 1,
    cost: 0,
    minEra: 'bronze',
    recruitable: false,
    textureKey: 'skeleton',
    iconPath: 'assets/sprites/skeleton.png',
    shortDesc: 'Summoned Undead Warrior',
  },
  mobile_catapult: {
    kind: 'mobile_catapult',
    name: 'Field Catapult',
    maxHp: 46,
    atk: 24,
    moveRange: 2,
    attackRange: 3,
    armour: 0.1,
    cost: 90,
    minEra: 'classical',
    recruitable: true,
    textureKey: 'mobile_catapult',
    iconPath: 'assets/sprites/mobile_catapult.png',
    shortDesc: 'HP 46 • RNG 3 • Splash AoE (Move OR Fire)',
  },
  sky_guardian: {
    kind: 'sky_guardian',
    name: 'Sky Guardian',
    maxHp: 44,
    atk: 19,
    moveRange: 4,
    attackRange: 2,
    armour: 0.1,
    cost: 115,
    minEra: 'iron',
    recruitable: true,
    textureKey: 'sky_guardian',
    iconPath: 'assets/sprites/sky_guardian.png',
    shortDesc: 'HP 44 • Flying • MOV 4 • Anti-Air',
  },
};

export interface TowerBlueprint {
  kind: TowerKind;
  name: string;
  maxHp: number;
  atk: number;
  range: number;
  splash: boolean;
  woodCost: number;
  goldCost: number;
  minEra: EraId;
  textureKey: string;
  iconPath: string;
  shortDesc: string;
}

export const TOWER_BLUEPRINTS: Record<TowerKind, TowerBlueprint> = {
  watchtower: {
    kind: 'watchtower',
    name: 'Watchtower',
    maxHp: 45,
    atk: 10,
    range: 2,
    splash: false,
    woodCost: 30,
    goldCost: 20,
    minEra: 'bronze',
    textureKey: 'watchtower',
    iconPath: 'assets/sprites/watchtower.png',
    shortDesc: 'ATK 10 • RNG 2 • Auto-fire',
  },
  ballista: {
    kind: 'ballista',
    name: 'Ballista Tower',
    maxHp: 55,
    atk: 18,
    range: 3,
    splash: false,
    woodCost: 50,
    goldCost: 40,
    minEra: 'bronze',
    textureKey: 'ballista_tower',
    iconPath: 'assets/sprites/ballista_tower.png',
    shortDesc: 'ATK 18 • RNG 3 • Heavy bolt',
  },
  catapult: {
    kind: 'catapult',
    name: 'Catapult Tower',
    maxHp: 65,
    atk: 16,
    range: 4,
    splash: true,
    woodCost: 80,
    goldCost: 70,
    minEra: 'iron',
    textureKey: 'catapult_tower',
    iconPath: 'assets/sprites/catapult_tower.png',
    shortDesc: 'ATK 16 • RNG 4 • Splash AoE',
  },
};

export interface StartingUnitPlacement {
  kind: PlayerUnitKind;
  col: number;
  row: number;
}

export const STARTING_UNITS: StartingUnitPlacement[] = [
  { kind: 'commander', col: 3, row: 9 },
  { kind: 'hoplite', col: 4, row: 8 },
  { kind: 'archer', col: 5, row: 7 },
];

export interface WaveSpawnSpec {
  kind: EnemyUnitKind;
  hpBonus: number;
  atkBonus: number;
}

export function getFactionUnitTextureKey(
  kind: PlayerUnitKind,
  faction: PlayerFactionId
): string {
  if (kind === 'commander') return PLAYER_FACTIONS[faction].commanderTextureKey;
  if (
    kind === 'hoplite' ||
    kind === 'archer' ||
    kind === 'cavalry' ||
    kind === 'priestess' ||
    kind === 'war_elephant' ||
    kind === 'mobile_catapult' ||
    kind === 'sky_guardian'
  ) {
    return `${kind}_${faction}`;
  }
  return PLAYER_UNIT_BLUEPRINTS[kind].textureKey;
}

export function getFactionUnitName(kind: PlayerUnitKind, faction: PlayerFactionId): string {
  const fac = PLAYER_FACTIONS[faction];
  if (kind === 'commander') return fac.commanderName;
  if (kind === 'mobile_catapult') return fac.mobileCatapultName;
  if (kind === 'sky_guardian') return fac.skyGuardianName;
  const table: Partial<Record<PlayerUnitKind, Record<PlayerFactionId, string>>> = {
    hoplite: {
      rome: 'Legionary',
      greece: 'Spartan Hoplite',
      persia: 'Immortal Guard',
      egypt: 'Medjay Guard',
      nusantara: 'Bhayangkara',
    },
    archer: {
      rome: 'Sagittarius',
      greece: 'Cretan Archer',
      persia: 'Persian Bowman',
      egypt: 'Nile Archer',
      nusantara: 'Pemanah Wilwatikta',
    },
    cavalry: {
      rome: 'Equites',
      greece: 'Companion Cav',
      persia: 'Cataphract',
      egypt: 'Desert Chariot',
      nusantara: 'Kavaleri Tumapel',
    },
    priestess: {
      rome: 'Vestal Priestess',
      greece: 'Oracle of Delphi',
      persia: 'Magi Healer',
      egypt: 'Isis Priestess',
      nusantara: 'Empu Penyembuh',
    },
    war_elephant: {
      rome: 'Imperial Elephant',
      greece: 'Epirus Elephant',
      persia: 'Royal Elephant',
      egypt: 'Nubian Elephant',
      nusantara: 'Gajah Perang',
    },
  };
  return table[kind]?.[faction] ?? PLAYER_UNIT_BLUEPRINTS[kind].name;
}

export function getEnemyFactionTextureKey(
  kind: EnemyUnitKind,
  enemyFaction: EnemyFactionId
): string {
  if (enemyFaction === 'raiders') return ENEMY_BASE_STATS[kind].textureKey;
  if (kind === 'raider_warlord' || kind === 'siege_warlord') {
    return PLAYER_FACTIONS[enemyFaction].commanderTextureKey;
  }
  if (kind === 'raider' || kind === 'armoured_swordsman') return `hoplite_${enemyFaction}`;
  if (kind === 'enemy_archer') return `archer_${enemyFaction}`;
  if (kind === 'raider_cavalry') return `cavalry_${enemyFaction}`;
  if (kind === 'enemy_shaman') return `priestess_${enemyFaction}`;
  if (kind === 'sky_raider') return `sky_guardian_${enemyFaction}`;
  if (kind === 'battering_ram' && (enemyFaction === 'nusantara' || enemyFaction === 'persia')) {
    return `war_elephant_${enemyFaction}`;
  }
  return ENEMY_BASE_STATS[kind].textureKey;
}

export function getTowerCapForEra(era: EraId): number {
  if (era === 'iron') return 10;
  if (era === 'classical') return 7;
  return 4;
}

export function getWaveSpecs(
  waveNum: number,
  enemyFaction: EnemyFactionId = 'raiders'
): WaveSpawnSpec[] {
  const specs: WaveSpawnSpec[] = [];
  const baseHpScale = Math.floor((waveNum - 1) * 2);
  const baseAtkScale = Math.floor((waveNum - 1) / 3);

  // Endless Mode waves (Wave 11+)
  if (waveNum > MAX_WAVES) {
    const extra = waveNum - MAX_WAVES;
    const endlessHpBonus = baseHpScale + extra * 5;
    const endlessAtkBonus = baseAtkScale + Math.floor(extra / 2);

    // Boss every 5 waves (Wave 15, 20, 25, ...)
    if (waveNum % 5 === 0) {
      const bossKind: EnemyUnitKind = waveNum % 10 === 0 ? 'siege_warlord' : 'raider_warlord';
      specs.push({
        kind: bossKind,
        hpBonus: extra * 16,
        atkBonus: Math.floor(extra * 0.7),
      });
      specs.push({ kind: 'enemy_shaman', hpBonus: endlessHpBonus, atkBonus: endlessAtkBonus });
      const ramEscort = Math.min(2, 1 + Math.floor(extra / 5));
      for (let i = 0; i < ramEscort; i++) {
        specs.push({ kind: 'battering_ram', hpBonus: endlessHpBonus, atkBonus: endlessAtkBonus });
      }
      specs.push({ kind: 'raider_cavalry', hpBonus: endlessHpBonus, atkBonus: endlessAtkBonus });
      specs.push({ kind: 'enemy_archer', hpBonus: endlessHpBonus, atkBonus: endlessAtkBonus });
      specs.push({ kind: 'armoured_swordsman', hpBonus: endlessHpBonus, atkBonus: endlessAtkBonus });
      return specs;
    }

    const totalCount = Math.min(6 + Math.floor((extra + 1) / 2), 9);
    const ramCount = Math.min(2, 1 + Math.floor(extra / 4));
    const shamanCount = 1;
    const cavCount = Math.min(2, 1 + Math.floor(extra / 5));
    const archerCount = Math.min(2, 1 + Math.floor(extra / 6));
    const swordCount = Math.max(1, totalCount - ramCount - shamanCount - cavCount - archerCount);

    for (let i = 0; i < ramCount; i++) {
      specs.push({ kind: 'battering_ram', hpBonus: endlessHpBonus, atkBonus: endlessAtkBonus });
    }
    for (let i = 0; i < swordCount; i++) {
      specs.push({ kind: 'armoured_swordsman', hpBonus: endlessHpBonus, atkBonus: endlessAtkBonus });
    }
    for (let i = 0; i < cavCount; i++) {
      specs.push({ kind: 'raider_cavalry', hpBonus: endlessHpBonus, atkBonus: endlessAtkBonus });
    }
    for (let i = 0; i < archerCount; i++) {
      specs.push({ kind: 'enemy_archer', hpBonus: endlessHpBonus, atkBonus: endlessAtkBonus });
    }
    for (let i = 0; i < shamanCount; i++) {
      specs.push({ kind: 'enemy_shaman', hpBonus: endlessHpBonus, atkBonus: endlessAtkBonus });
    }
    return specs;
  }

  // Wave 5 Mini-Boss: Raider Warlord + escort + Sky Raider
  if (waveNum === 5) {
    specs.push({ kind: 'raider_warlord', hpBonus: 0, atkBonus: 0 });
    specs.push({ kind: 'sky_raider', hpBonus: baseHpScale, atkBonus: baseAtkScale });
    specs.push({ kind: 'armoured_swordsman', hpBonus: baseHpScale, atkBonus: baseAtkScale });
    specs.push({ kind: 'raider_cavalry', hpBonus: baseHpScale, atkBonus: baseAtkScale });
    specs.push({ kind: 'enemy_archer', hpBonus: baseHpScale, atkBonus: baseAtkScale });
    return specs;
  }

  // Wave 10 Final Boss: Siege Warlord + elite escort + Sky Raiders
  if (waveNum === 10) {
    specs.push({ kind: 'siege_warlord', hpBonus: 0, atkBonus: 0 });
    specs.push({ kind: 'sky_raider', hpBonus: baseHpScale, atkBonus: baseAtkScale });
    specs.push({ kind: 'battering_ram', hpBonus: baseHpScale, atkBonus: baseAtkScale });
    specs.push({ kind: 'armoured_swordsman', hpBonus: baseHpScale, atkBonus: baseAtkScale });
    specs.push({ kind: 'raider_cavalry', hpBonus: baseHpScale, atkBonus: baseAtkScale });
    specs.push({ kind: 'enemy_archer', hpBonus: baseHpScale, atkBonus: baseAtkScale });
    specs.push({ kind: 'enemy_shaman', hpBonus: baseHpScale, atkBonus: baseAtkScale });
    return specs;
  }

  // Standard waves (1..9) tailored by Enemy Faction identity!
  const ramCount = waveNum >= 9 ? 2 : waveNum >= 7 ? 1 : enemyFaction === 'nusantara' && waveNum >= 6 ? 1 : 0;
  const shamanCount = waveNum >= 6 ? 1 : enemyFaction === 'egypt' && waveNum >= 4 ? 1 : 0;
  const skyCount =
    waveNum === 4 || waveNum === 7 || waveNum === 9 || (enemyFaction === 'nusantara' && waveNum === 6)
      ? 1
      : 0;
  const cavCount =
    enemyFaction === 'persia'
      ? waveNum >= 3 ? 2 : 1
      : waveNum >= 8 ? 2 : waveNum >= 4 ? 1 : 0;
  const archerCount =
    enemyFaction === 'egypt' || enemyFaction === 'persia'
      ? waveNum >= 3 ? 2 : 1
      : waveNum >= 6 ? 1 : waveNum >= 3 ? 1 : 0;
  const swordsmanCount =
    enemyFaction === 'rome' || enemyFaction === 'greece'
      ? waveNum >= 3 ? 2 : 1
      : waveNum >= 8 ? 1 : waveNum >= 4 ? 1 : 0;
  const totalCount = Math.min(2 + Math.floor((waveNum + 1) / 2), 6);
  const used = ramCount + shamanCount + skyCount + cavCount + archerCount + swordsmanCount;
  const raiderCount = Math.max(waveNum <= 2 ? totalCount : 0, totalCount - used);

  for (let i = 0; i < skyCount; i++) {
    specs.push({ kind: 'sky_raider', hpBonus: baseHpScale, atkBonus: baseAtkScale });
  }
  for (let i = 0; i < ramCount; i++) {
    specs.push({ kind: 'battering_ram', hpBonus: baseHpScale, atkBonus: baseAtkScale });
  }
  for (let i = 0; i < swordsmanCount; i++) {
    specs.push({ kind: 'armoured_swordsman', hpBonus: baseHpScale, atkBonus: baseAtkScale });
  }
  for (let i = 0; i < cavCount; i++) {
    specs.push({ kind: 'raider_cavalry', hpBonus: baseHpScale, atkBonus: baseAtkScale });
  }
  for (let i = 0; i < raiderCount; i++) {
    specs.push({ kind: 'raider', hpBonus: baseHpScale, atkBonus: baseAtkScale });
  }
  for (let i = 0; i < archerCount; i++) {
    specs.push({ kind: 'enemy_archer', hpBonus: baseHpScale, atkBonus: baseAtkScale });
  }
  for (let i = 0; i < shamanCount; i++) {
    specs.push({ kind: 'enemy_shaman', hpBonus: baseHpScale, atkBonus: baseAtkScale });
  }
  return specs;
}

export function getWavePreviewInfo(
  currentWave: number,
  endlessMode = false,
  maxWaves = MAX_WAVES
): WavePreviewInfo {
  if (!endlessMode && currentWave >= maxWaves) {
    const isSiegeFinal = maxWaves >= 10;
    return {
      waveNum: maxWaves,
      label: isSiegeFinal ? 'BOSS' : 'FINAL',
      iconPath: isSiegeFinal ? 'assets/sprites/siege_warlord.png' : 'assets/sprites/raider_warlord.png',
      isBoss: isSiegeFinal,
      isCurrentFinal: true,
    };
  }
  const nextWave = currentWave + 1;
  if (nextWave % 5 === 0) {
    const isSiege = nextWave % 10 === 0;
    return {
      waveNum: nextWave,
      label: 'BOSS',
      iconPath: isSiege ? 'assets/sprites/siege_warlord.png' : 'assets/sprites/raider_warlord.png',
      isBoss: true,
    };
  }
  if (nextWave >= 7) {
    return {
      waveNum: nextWave,
      label: 'Siege Ram',
      iconPath: 'assets/sprites/battering_ram.png',
      isBoss: false,
    };
  }
  if (nextWave === 6) {
    return {
      waveNum: nextWave,
      label: 'Shamans',
      iconPath: 'assets/sprites/enemy_shaman.png',
      isBoss: false,
    };
  }
  if (nextWave === 4) {
    return {
      waveNum: nextWave,
      label: 'Cavalry',
      iconPath: 'assets/sprites/raider_cavalry.png',
      isBoss: false,
    };
  }
  if (nextWave === 3) {
    return {
      waveNum: nextWave,
      label: 'Archers',
      iconPath: 'assets/sprites/enemy_archer.png',
      isBoss: false,
    };
  }
  return {
    waveNum: nextWave,
    label: 'Raiders',
    iconPath: 'assets/sprites/raider.png',
    isBoss: false,
  };
}

export const ENEMY_BASE_STATS: Record<
  EnemyUnitKind,
  {
    name: string;
    maxHp: number;
    atk: number;
    moveRange: number;
    attackRange: number;
    armour: number;
    citadelDamageMult: number;
    goldReward: number;
    isBoss?: boolean;
    isFlying?: boolean;
    textureKey: string;
  }
> = {
  raider: {
    name: 'Raider',
    maxHp: 22,
    atk: 8,
    moveRange: 2,
    attackRange: 1,
    armour: 0,
    citadelDamageMult: 1,
    goldReward: 15,
    textureKey: 'raider',
  },
  enemy_archer: {
    name: 'Enemy Archer',
    maxHp: 20,
    atk: 9,
    moveRange: 2,
    attackRange: 2,
    armour: 0,
    citadelDamageMult: 1,
    goldReward: 18,
    textureKey: 'enemy_archer',
  },
  armoured_swordsman: {
    name: 'Armoured Swordsman',
    maxHp: 40,
    atk: 12,
    moveRange: 2,
    attackRange: 1,
    armour: 0.25,
    citadelDamageMult: 1,
    goldReward: 18,
    textureKey: 'armoured_swordsman',
  },
  raider_cavalry: {
    name: 'Raider Cavalry',
    maxHp: 30,
    atk: 11,
    moveRange: 3,
    attackRange: 1,
    armour: 0,
    citadelDamageMult: 1.1,
    goldReward: 22,
    textureKey: 'raider_cavalry',
  },
  sky_raider: {
    name: 'Sky Raider',
    maxHp: 28,
    atk: 11,
    moveRange: 3,
    attackRange: 1,
    armour: 0,
    citadelDamageMult: 1.15,
    goldReward: 24,
    isFlying: true,
    textureKey: 'sky_raider',
  },
  enemy_shaman: {
    name: 'Enemy Shaman',
    maxHp: 28,
    atk: 7,
    moveRange: 2,
    attackRange: 1,
    armour: 0,
    citadelDamageMult: 1,
    goldReward: 25,
    textureKey: 'enemy_shaman',
  },
  battering_ram: {
    name: 'Battering Ram',
    maxHp: 64,
    atk: 14,
    moveRange: 1,
    attackRange: 1,
    armour: 0.2,
    citadelDamageMult: 2.0,
    goldReward: 22,
    textureKey: 'battering_ram',
  },
  raider_warlord: {
    name: 'Raider Warlord',
    maxHp: 115,
    atk: 20,
    moveRange: 2,
    attackRange: 1,
    armour: 0.2,
    citadelDamageMult: 1.5,
    goldReward: 60,
    isBoss: true,
    textureKey: 'raider_warlord',
  },
  siege_warlord: {
    name: 'Siege Warlord',
    maxHp: 200,
    atk: 24,
    moveRange: 1,
    attackRange: 1,
    armour: 0.3,
    citadelDamageMult: 2.2,
    goldReward: 120,
    isBoss: true,
    textureKey: 'siege_warlord',
  },
};
