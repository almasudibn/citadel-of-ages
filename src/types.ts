export type TerrainType = 'grass' | 'forest' | 'hills' | 'road' | 'water' | 'bridge';

export type Faction = 'player' | 'enemy';

export type PlayerFactionId = 'rome' | 'greece' | 'persia' | 'egypt' | 'nusantara';
export type EnemyFactionId = 'raiders' | PlayerFactionId;
export type GameMode = 'defense' | 'conquest';
export type MapId =
  | 'river_crossing'
  | 'mountain_pass'
  | 'twin_roads'
  | 'desert_oasis'
  | 'imperial_siege'
  | 'bronze_frontier'
  | 'alpine_citadel'
  | 'silvan_ambush'
  | 'sultan_dunes'
  | 'grand_empire';
export type BiomeId = 'grassland' | 'highland' | 'forest' | 'desert' | 'volcanic';
export type DifficultyId = 'casual' | 'standard' | 'commander';

export type DayPhase = 'day' | 'dusk' | 'night';

export interface HotseatSeatConfig {
  seatIndex: number;
  faction: PlayerFactionId;
  control: 'human' | 'ai' | 'off';
  team: 1 | 2 | 3;
}

export interface CustomMapRules {
  startingGold: number;
  startingWood: number;
  maxWaves: number;
  enemyHpMult: number;
  enemyAtkMult: number;
}

export interface CustomMapConfig {
  id: string;
  name: string;
  size: number;
  biome: BiomeId;
  rawMap: string[];
  rules: CustomMapRules;
  createdAt?: number;
}

export interface ScorchedTileData {
  col: number;
  row: number;
  turnsLeft: number;
}

export interface FieldOutpostData {
  id: string;
  col: number;
  row: number;
  hp: number;
  maxHp: number;
  owner?: 'player' | 'enemy';
}

export interface PendingPromotionInfo {
  unitId: string;
  unitName: string;
  unitKind: PlayerUnitKind;
  pathA: { id: 'A'; title: string; desc: string };
  pathB: { id: 'B'; title: string; desc: string };
}

export interface BattleSetupConfig {
  faction: PlayerFactionId;
  enemyFaction?: EnemyFactionId;
  gameMode?: GameMode;
  mapId: MapId;
  difficulty: DifficultyId;
  campaignStage?: number | null;
  fogOfWar?: boolean;
  dayNightEnabled?: boolean;
  waveCount?: 6 | 10 | 15;
}

export type MetaUpgradeId =
  | 'treasury'
  | 'lumber_guild'
  | 'reinforced_citadel'
  | 'heroic_bloodline';

export type AchievementId =
  | 'untouched_citadel'
  | 'iron_emperor'
  | 'master_trapper'
  | 'village_conqueror'
  | 'endless_legend';

export interface CampaignStageConfig {
  stage: number;
  name: string;
  mapId: MapId;
  waves: number;
  biomeLabel: string;
  accentHex: string;
  briefing: string;
  enemyFaction?: EnemyFactionId;
  gameMode?: GameMode;
}

export interface MetaUpgradeConfig {
  id: MetaUpgradeId;
  name: string;
  shortEffect: string;
  description: string;
  maxRank: number;
  costs: [number, number, number];
  iconPath: string;
}

export interface AchievementConfig {
  id: AchievementId;
  name: string;
  description: string;
  medalReward: number;
  iconPath: string;
}

export interface ProgressionState {
  version: number;
  medals: number;
  unlockedStage: number;
  stageStars: Record<number, number>;
  upgrades: Record<MetaUpgradeId, number>;
  achievements: Partial<Record<AchievementId, boolean>>;
}

export interface CommanderCalloutPayload {
  text: string;
  tone?: 'normal' | 'era' | 'boss' | 'capture';
}

export type EraId = 'bronze' | 'classical' | 'iron';

export type ClassicalDoctrine = 'roman_engineering' | 'greek_phalanx';
export type IronDoctrine = 'imperial_siege' | 'elite_legion';
export type EraDoctrine = ClassicalDoctrine | IronDoctrine;

export type PlayerUnitKind =
  | 'hoplite'
  | 'archer'
  | 'priestess'
  | 'sapper'
  | 'sorceress'
  | 'skeleton'
  | 'cavalry'
  | 'war_elephant'
  | 'mobile_catapult'
  | 'sky_guardian'
  | 'assassin'
  | 'crossbowman'
  | 'banner_bearer'
  | 'berserker'
  | 'alchemist'
  | 'royal_bodyguard'
  | 'storm_mage'
  | 'war_chariot'
  | 'camel_archer'
  | 'beastmaster'
  | 'master_engineer'
  | 'commander';
export type EnemyUnitKind =
  | 'raider'
  | 'enemy_archer'
  | 'armoured_swordsman'
  | 'raider_cavalry'
  | 'sky_raider'
  | 'enemy_shaman'
  | 'battering_ram'
  | 'raider_warlord'
  | 'siege_warlord'
  | 'enemy_necromancer'
  | 'enemy_assassin'
  | 'enemy_pyromancer'
  | 'enemy_juggernaut'
  | 'enemy_drummer'
  | 'enemy_demolitionist'
  | 'enemy_wyvern'
  | 'enemy_colossus'
  | 'enemy_siege_tower'
  | 'enemy_frost_witch'
  | 'enemy_plague_archer'
  | 'enemy_scythe_chariot'
  | 'enemy_dark_herald'
  | 'enemy_tunnel_sapper';
export type UnitKind = PlayerUnitKind | EnemyUnitKind;

export type BonusCardId =
  | 'fire_arrows'
  | 'war_tax'
  | 'twin_bolts'
  | 'auto_masonry'
  | 'heavy_spikes'
  | 'forced_march';

export type TowerKind = 'watchtower' | 'ballista' | 'catapult';

export type ResourceTileKind = 'wood' | 'gold';

export type ScreenState = 'title' | 'playing' | 'victory' | 'gameover';
export type TurnPhase = 'player' | 'enemy' | 'transition';

export interface TileCoord {
  col: number;
  row: number;
}

export interface ResourceTileData {
  col: number;
  row: number;
  kind: ResourceTileKind;
  amount: number;
  label: string;
}

export interface UnitData {
  id: string;
  kind: UnitKind;
  faction: Faction;
  name: string;
  col: number;
  row: number;
  hp: number;
  maxHp: number;
  atk: number;
  moveRange: number;
  attackRange: number;
  armour: number; // 0..1 fractional damage reduction
  citadelDamageMult: number; // multiplier against Citadel, towers, and barricades
  hasMoved: boolean;
  hasAttacked: boolean;
  atkBuff: number;
  atkBuffTurns: number;
  goldReward: number;
  isCommander?: boolean;
  isBoss?: boolean;
  level?: number;
  xp?: number;
  kills?: number;
  veterancy?: 0 | 1 | 2;
  burnTurns?: number;
  burnDmg?: number;
  poisonTurns?: number;
  slowTurns?: number;
  armourBreakTurns?: number;
  rallyBuffTurns?: number;
  isFlying?: boolean;
  inPhalanx?: boolean;
  movedTilesThisTurn?: number;
  promotionPath?: 'A' | 'B';
  heroicTitle?: string;
  refreshedThisTurn?: boolean;
  seatIndex?: number;
  team?: 1 | 2 | 3;
}

export type TowerTargetPriority = 'closest' | 'lowest_hp' | 'boss_siege';

export interface TombstoneData {
  id: string;
  col: number;
  row: number;
  turnsLeft: number;
}

export interface BrokenBridgeData {
  col: number;
  row: number;
  turnsLeft: number;
}

export interface BarracksData {
  id: string;
  col: number;
  row: number;
  hp: number;
  maxHp: number;
  owner: 'player' | 'enemy';
  name: string;
}

export interface SpikeTrapData {
  id: string;
  col: number;
  row: number;
  damage: number;
}

export type CaptureOwner = 'neutral' | 'player' | 'enemy';

export interface CapturePointData {
  id: string;
  col: number;
  row: number;
  name: string;
  owner: CaptureOwner;
  resourceKind?: 'gold' | 'wood';
}

export interface AncientRuinData {
  id: string;
  col: number;
  row: number;
  explored: boolean;
}

export interface RuinDiscoveryInfo {
  title: string;
  tag: string;
  description: string;
  kind: 'reinforcement' | 'cache' | 'ambush';
  iconPath: string;
}

export interface TowerData {
  id: string;
  kind: TowerKind;
  name: string;
  col: number;
  row: number;
  hp: number;
  maxHp: number;
  atk: number;
  range: number;
  splash: boolean;
  upgraded: boolean;
  level?: 1 | 2 | 3;
  investedGold?: number;
  investedWood?: number;
  garrisonedUnit?: UnitData | null;
  targetPriority?: TowerTargetPriority;
}

export interface BarricadeData {
  id: string;
  col: number;
  row: number;
  hp: number;
  maxHp: number;
  level?: 1 | 2;
}

export interface EnemyFortressData {
  col: number;
  row: number;
  hp: number;
  maxHp: number;
  name?: string;
  faction?: EnemyFactionId;
  lastStandTriggered?: boolean;
}

export interface SaveSlotSummary {
  id: string;
  savedAt: number;
  summary: string;
  faction: PlayerFactionId;
  enemyFaction: EnemyFactionId;
  gameMode: GameMode;
  mapName: string;
  waveText: string;
  turn: number;
}

export type BarrelLootType = 'gold' | 'atk_buff' | 'heal';

export interface BarrelData {
  id: string;
  col: number;
  row: number;
  hp: number;
  maxHp: number;
  lootType: BarrelLootType;
  lootAmount: number;
}

export type WeatherType = 'clear' | 'rain';

export interface WonderData {
  id: string;
  name: string;
  col: number;
  row: number;
  hp: number;
  maxHp: number;
}

export interface RelicData {
  id: string;
  col: number;
  row: number;
}

export type ActiveMenuState =
  | { type: 'build'; col: number; row: number; terrainLabel: string; hasHillBonus: boolean }
  | { type: 'barricade'; col: number; row: number }
  | {
      type: 'barricade_upgrade';
      barricadeId: string;
      col: number;
      row: number;
      level: 1 | 2;
      hp: number;
      maxHp: number;
      upgradeGoldCost: number;
      upgradeWoodCost: number;
      sellWoodRefund: number;
    }
  | {
      type: 'tower';
      towerId: string;
      name: string;
      kind: TowerKind;
      level: 1 | 2 | 3;
      hp: number;
      maxHp: number;
      atk: number;
      range: number;
      upgradeGoldCost: number;
      upgradeWoodCost: number;
      canUpgrade: boolean;
      sellGoldRefund: number;
      sellWoodRefund: number;
      garrisonedUnitName: string | null;
      canUngarrison: boolean;
      targetPriority: TowerTargetPriority;
    }
  | { type: 'recruit'; origin?: TileCoord; sourceName?: string }
  | null;

export interface NextEraInfo {
  id: EraId;
  label: string;
  shortLabel: string;
  goldCost: number;
  woodCost: number;
}

export interface WavePreviewInfo {
  waveNum: number;
  label: string;
  iconPath: string;
  isBoss: boolean;
  isCurrentFinal?: boolean;
}

export interface UndoMoveRecord {
  unitId: string;
  fromCol: number;
  fromRow: number;
  toCol: number;
  toRow: number;
}

export interface BattleSaveData {
  version: number;
  savedAt: number;
  turn: number;
  wave: number;
  maxWaves?: number;
  campaignStage?: number | null;
  citadelHp: number;
  citadelMaxHp?: number;
  gold: number;
  wood: number;
  era: EraId;
  playerFaction: PlayerFactionId;
  enemyFaction?: EnemyFactionId;
  gameMode?: GameMode;
  mapId: MapId;
  difficulty: DifficultyId;
  endlessMode: boolean;
  classicalDoctrine: ClassicalDoctrine | null;
  ironDoctrine: IronDoctrine | null;
  kills: number;
  nextEntityId: number;
  enemySpeedMultiplier: 1 | 2;
  units: UnitData[];
  towers: TowerData[];
  barricades: BarricadeData[];
  barrels: BarrelData[];
  wonder?: WonderData | null;
  wonderBuilt?: boolean;
  relics?: RelicData[];
  weather?: WeatherType;
  spikeTraps?: SpikeTrapData[];
  capturePoints?: CapturePointData[];
  ancientRuins?: AncientRuinData[];
  activeBonusCards?: BonusCardId[];
  lastBonusCardWave?: number;
  nextWaveEnemyHpMult?: number;
  forcedMarchTurns?: number;
  rallyCryCooldown?: number;
  trapsTriggered?: number;
  villagesCaptured?: number;
  saveSlotId?: string;
  enemyFortress?: EnemyFortressData | null;
  barracks?: BarracksData[];
  tombstones?: TombstoneData[];
  brokenBridges?: BrokenBridgeData[];
  fogOfWar?: boolean;
  dayPhase?: DayPhase;
  dayNightEnabled?: boolean;
  scorchedTiles?: ScorchedTileData[];
  fieldOutposts?: FieldOutpostData[];
  customRules?: CustomMapRules | null;
  commanderDeaths?: number;
  commanderLastLevel?: number;
  commanderLastXp?: number;
}

export interface HudSnapshot {
  screen: ScreenState;
  phase: TurnPhase;
  turn: number;
  wave: number;
  maxWaves: number;
  campaignStage: number | null;
  campaignStageName: string;
  endlessMode: boolean;
  bestWave: number;
  medals: number;
  totalCampaignStars: number;
  unlockedAchievementsCount: number;
  playerFaction: PlayerFactionId;
  enemyFaction?: EnemyFactionId;
  gameMode?: GameMode;
  mapId: MapId;
  difficulty: DifficultyId;
  nextWaveIn: number;
  nextWavePreview: WavePreviewInfo | null;
  citadelHp: number;
  citadelMaxHp: number;
  gold: number;
  wood: number;
  era: EraId;
  eraLabel: string;
  nextEra: NextEraInfo | null;
  canAdvanceEra: boolean;
  classicalDoctrine: ClassicalDoctrine | null;
  ironDoctrine: IronDoctrine | null;
  pendingDoctrineEra: 'classical' | 'iron' | null;
  pendingBonusCards: BonusCardId[] | null;
  pendingBonusWave: number;
  activeBonusCards: BonusCardId[];
  forcedMarchTurns: number;
  pendingRuinDiscovery: RuinDiscoveryInfo | null;
  towerWoodMult: number;
  towerGoldMult: number;
  barricadeWoodCost: number;
  barricadeMaxHp: number;
  hasWonder: boolean;
  wonderBuilt: boolean;
  wonderName: string;
  wonderGoldCost: number;
  wonderWoodCost: number;
  weather: WeatherType;
  nextWeatherIn: number;
  showRepairBtn: boolean;
  canAffordRepair: boolean;
  repairTargetLabel: string;
  showTrapBtn: boolean;
  canAffordTrap: boolean;
  trapWoodCost: number;
  trapPlacementMode: boolean;
  showRallyBtn: boolean;
  rallyCryCooldown: number;
  canUseRally: boolean;
  showGarrisonBtn: boolean;
  garrisonTargetLabel: string;
  canReviveCommander: boolean;
  reviveCommanderCost: number;
  commanderDead: boolean;
  showPhalanxBtn: boolean;
  isSelectedInPhalanx: boolean;
  showRaiseSkeletonBtn: boolean;
  showSabotageBtn: boolean;
  canAffordSabotage: boolean;
  fogOfWar: boolean;
  waveCount: 6 | 10 | 15;
  weatherLabel: string;
  biome: BiomeId;
  barracksGoldCost: number;
  barracksWoodCost: number;
  tutorialStep: 0 | 1 | 2 | 3;
  offscreenEnemyCount: number;
  offscreenEnemyDir: 'N' | 'S' | 'E' | 'W' | null;
  commanderSkillName: string;
  commanderSkillDesc: string;
  empireRank: { title: string; badge: string };
  saveSlots: SaveSlotSummary[];
  enemyFortressHp: number;
  enemyFortressMaxHp: number;
  livingEnemiesCount: number;
  canCallNextWave: boolean;
  popUsed: number;
  popCap: number;
  towerCount: number;
  towerCap: number;
  dayNightEnabled: boolean;
  dayPhase: DayPhase;
  showGrid: boolean;
  hapticsEnabled: boolean;
  dangerZoneEnabled: boolean;
  batterySaver: boolean;
  unitAnimationsEnabled: boolean;
  combatLog: string[];
  pendingPromotion: PendingPromotionInfo | null;
  showOutpostBtn: boolean;
  canAffordOutpost: boolean;
  outpostWoodCost: number;
  hotseatMode: boolean;
  hotseatSeats: HotseatSeatConfig[];
  activeHotseatSeatIdx: number;
  ownedCapturePoints: number;
  totalCapturePoints: number;
  canUndo: boolean;
  idleUnitCount: number;
  enemySpeed: 1 | 2;
  hasSavedBattle: boolean;
  savedBattleSummary: string;
  kills: number;
  activeMenu: ActiveMenuState;
  hasRecruitSpace: boolean;
  infoTitle: string;
  infoSub: string;
  isMuted: boolean;
  musicEnabled: boolean;
  sfxEnabled: boolean;
}

export interface GameHandle {
  state: {
    screen: string;
    score: number;
    lives: number;
    turn: number;
    wave: number;
    maxWaves: number;
    campaignStage: number | null;
    endlessMode: boolean;
    bestWave: number;
    medals: number;
    musicEnabled: boolean;
    sfxEnabled: boolean;
    faction: PlayerFactionId;
    mapId: MapId;
    difficulty: DifficultyId;
    gold: number;
    wood: number;
    era: EraId;
    phase: string;
    playerUnits: number;
    enemyUnits: number;
    towers: number;
    barricades: number;
    barrels: number;
    spikeTraps: number;
    ownedCapturePoints: number;
    unexploredRuins: number;
    activeBonusCards: BonusCardId[];
    pendingBonusCards: BonusCardId[] | null;
    forcedMarchTurns: number;
    rallyCryCooldown: number;
    hasWonder: boolean;
    wonderBuilt: boolean;
    wonderHp: number;
    relics: number;
    weather: WeatherType;
    commanderLevel: number;
    commanderXp: number;
    classicalDoctrine: ClassicalDoctrine | null;
    ironDoctrine: IronDoctrine | null;
    canUndo: boolean;
    idleUnitCount: number;
    enemySpeed: 1 | 2;
    hasSavedBattle: boolean;
    selectedUnitId: string | null;
    player: { x: number; y: number } | null;
    layout: {
      tileSize: number;
      gridOriginX: number;
      gridOriginY: number;
      boardPx: number;
      viewportW: number;
      viewportH: number;
    };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(setup?: Partial<BattleSetupConfig>): void;
  startCampaignStage(stage: number): boolean;
  setSetup(setup: Partial<BattleSetupConfig>): void;
  continueGame(): boolean;
  continueEndless(): boolean;
  returnToTitle(): void;
  restartGame(): void;
  endTurn(): void;
  undoMove(): boolean;
  nextIdleUnit(): boolean;
  toggleEnemySpeed(): 1 | 2;
  toggleMusic(): boolean;
  toggleSfx(): boolean;
  buyMetaUpgrade(id: MetaUpgradeId): boolean;
  getProgression(): ProgressionState;
  hasSavedGame(): boolean;
  clearSave(): void;
  advanceEra(doctrine?: EraDoctrine): void;
  buildTower(kind: TowerKind, col: number, row: number): boolean;
  buildWonder(col: number, row: number): boolean;
  buildBarricade(col: number, row: number): boolean;
  recruitUnit(kind: PlayerUnitKind): boolean;
  repairSelected(): boolean;
  activateRallyCry(): boolean;
  toggleTrapPlacement(): boolean;
  placeSpikeTrap(col: number, row: number): boolean;
  claimBonusCard(cardId: BonusCardId): boolean;
  dismissRuinPopup(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
