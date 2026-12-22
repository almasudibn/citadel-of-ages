import {
  BarrelLootType,
  BiomeId,
  BonusCardId,
  ClassicalDoctrine,
  DifficultyId,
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

export const GRID_SIZE = 10;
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

export const CITADEL_POS: TileCoord = { col: 4, row: 9 };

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
}

export const PLAYER_FACTION_ORDER: PlayerFactionId[] = ['rome', 'greece', 'persia'];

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
    label: 'Casual',
    shortDesc: 'Enemies -20% HP',
    hpMult: 0.8,
    atkMult: 1.0,
  },
  standard: {
    id: 'standard',
    label: 'Standard',
    shortDesc: 'Balanced challenge',
    hpMult: 1.0,
    atkMult: 1.0,
  },
  commander: {
    id: 'commander',
    label: 'Commander',
    shortDesc: 'Enemies +25% HP, +15% ATK',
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
}

export interface MapConfig {
  id: MapId;
  name: string;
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

export const MAP_ORDER: MapId[] = [
  'river_crossing',
  'mountain_pass',
  'twin_roads',
  'desert_oasis',
  'imperial_siege',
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
      { col: 3, row: 5, name: 'River Village' },
      { col: 7, row: 3, name: 'Bridge Gold Mine' },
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
      { col: 3, row: 4, name: 'Highland Village' },
      { col: 6, row: 5, name: 'Silver Mine' },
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
      { col: 4, row: 4, name: 'Woodland Village' },
      { col: 5, row: 5, name: 'Crossroads Mine' },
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
      { col: 1, row: 5, name: 'Oasis Village' },
      { col: 8, row: 4, name: 'Dune Gold Mine' },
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
      { col: 2, row: 4, name: 'Fortress Village' },
      { col: 7, row: 4, name: 'Volcanic Gold Mine' },
    ],
    ancientRuins: [
      { col: 0, row: 5 },
      { col: 9, row: 5 },
    ],
  },
};

let activeMapId: MapId = 'river_crossing';

export function setActiveMap(mapId: MapId): void {
  if (mapId in MAPS) {
    activeMapId = mapId;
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
  'cavalry',
  'war_elephant',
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

export function getWaveSpecs(waveNum: number): WaveSpawnSpec[] {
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

  // Wave 5 Mini-Boss: Raider Warlord + escort
  if (waveNum === 5) {
    specs.push({ kind: 'raider_warlord', hpBonus: 0, atkBonus: 0 });
    specs.push({ kind: 'armoured_swordsman', hpBonus: baseHpScale, atkBonus: baseAtkScale });
    specs.push({ kind: 'raider_cavalry', hpBonus: baseHpScale, atkBonus: baseAtkScale });
    specs.push({ kind: 'enemy_archer', hpBonus: baseHpScale, atkBonus: baseAtkScale });
    return specs;
  }

  // Wave 10 Final Boss: Siege Warlord + elite escort
  if (waveNum === 10) {
    specs.push({ kind: 'siege_warlord', hpBonus: 0, atkBonus: 0 });
    specs.push({ kind: 'battering_ram', hpBonus: baseHpScale, atkBonus: baseAtkScale });
    specs.push({ kind: 'armoured_swordsman', hpBonus: baseHpScale, atkBonus: baseAtkScale });
    specs.push({ kind: 'raider_cavalry', hpBonus: baseHpScale, atkBonus: baseAtkScale });
    specs.push({ kind: 'enemy_archer', hpBonus: baseHpScale, atkBonus: baseAtkScale });
    specs.push({ kind: 'enemy_shaman', hpBonus: baseHpScale, atkBonus: baseAtkScale });
    return specs;
  }

  // Standard waves (1..9) mixing in Enemy Archers (W3+), Raider Cavalry (W4+), and Enemy Shamans (W6+)
  const ramCount = waveNum >= 9 ? 2 : waveNum >= 7 ? 1 : 0;
  const shamanCount = waveNum >= 6 ? 1 : 0;
  const cavCount = waveNum >= 8 ? 2 : waveNum >= 4 ? 1 : 0;
  const archerCount = waveNum >= 6 ? 1 : waveNum >= 3 ? 1 : 0;
  const swordsmanCount = waveNum >= 8 ? 1 : waveNum >= 4 ? 1 : 0;
  const totalCount = Math.min(2 + Math.floor((waveNum + 1) / 2), 6);
  const used = ramCount + shamanCount + cavCount + archerCount + swordsmanCount;
  const raiderCount = Math.max(waveNum <= 2 ? totalCount : 0, totalCount - used);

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
