import Phaser from 'phaser';
import EventEmitter from 'eventemitter3';
import {
  ANTI_AIR_ATK_BONUS,
  AUTO_MASONRY_HEAL,
  BARRACKS_GOLD_COST,
  BARRACKS_MAX_HP,
  BARRACKS_WOOD_COST,
  BARRICADE_MAX_HP,
  BARRICADE_WOOD_COST,
  BONUS_CARDS,
  BONUS_CARD_ORDER,
  CAPTURE_POINT_GOLD,
  CITADEL_MAX_HP,
  CITADEL_POS,
  COMMANDER_LEVEL_ATK_BONUS,
  COMMANDER_LEVEL_HP_BONUS,
  COMMANDER_MAX_LEVEL,
  COMMANDER_REVIVE_BASE_GOLD,
  COMMANDER_REVIVE_STEP_GOLD,
  COMMANDER_XP_THRESHOLDS,
  COUNTER_ATTACK_MULT,
  DIFFICULTIES,
  ELEPHANT_COLLISION_DAMAGE,
  ELITE_KILLS_REQ,
  ENEMY_BASE_STATS,
  ENEMY_FACTIONS,
  ENEMY_FORTRESS_MAX_HP,
  ERA_CONFIG,
  ERA_ORDER,
  FIRE_ARROWS_BURN_DMG,
  FIRE_ARROWS_BURN_TURNS,
  FORCED_MARCH_TURNS,
  GARRISON_ATK_BONUS,
  GARRISON_HEAL_AMOUNT,
  GOLD_INTEREST_CAP,
  GOLD_INTEREST_RATE,
  GRID_SIZE,
  HEAVY_SPIKES_DAMAGE,
  HEAVY_SPIKES_WOOD_DISCOUNT,
  IDLE_REST_HEAL,
  MAPS,
  MAX_SKELETONS,
  MAX_WAVES,
  MULTI_KILL_BONUS_3,
  MULTI_KILL_BONUS_4,
  OUTPOST_WOOD_COST,
  PASSIVE_REGEN_CAP,
  PLAYER_FACTIONS,
  PLAYER_FACTION_ORDER,
  PLAYER_UNIT_BLUEPRINTS,
  PRIESTESS_HEAL_AMOUNT,
  RALLY_CRY_COOLDOWN,
  RALLY_CRY_RANGE,
  RELIC_GOLD_REWARD,
  RELIC_HEAL_REWARD,
  RELIC_INTERVAL_TURNS,
  RELIC_WOOD_REWARD,
  REPAIR_HEAL_AMOUNT,
  REPAIR_WOOD_COST,
  RUIN_CACHE_GOLD,
  RUIN_CACHE_WOOD,
  SABOTAGE_TURNS,
  SABOTAGE_WOOD_COST,
  SHAMAN_HEAL_AMOUNT,
  SHAMAN_HEAL_RANGE,
  SPIKE_TRAP_DAMAGE,
  SPIKE_TRAP_WOOD_COST,
  STARTING_GOLD,
  STARTING_UNITS,
  STARTING_WOOD,
  STONE_GATE_GOLD_COST,
  STONE_GATE_MAX_HP,
  STONE_GATE_WOOD_COST,
  TERRAIN_INFO,
  TOMBSTONE_TURNS,
  TOWER_BLUEPRINTS,
  TOWER_SELL_REFUND_RATE,
  TOWER_UPGRADE_ATK_MULT,
  TOWER_UPGRADE_HP_BONUS,
  TURN_GOLD_INCOME,
  TURN_WOOD_INCOME,
  UNIT_PROMOTIONS,
  VETERAN_KILLS_REQ,
  VILLAGE_REGEN_AMOUNT,
  WAR_TAX_ENEMY_HP_BONUS,
  WAR_TAX_GOLD,
  WAVE_INTERVAL_TURNS,
  WEATHER_CYCLE_TURNS,
  WONDER_GOLD_COST,
  WONDER_HEAL_AMOUNT,
  WONDER_MAX_HP,
  WONDER_WOOD_COST,
  applyCustomMapToEngine,
  getActiveAncientRuinSpecs,
  getActiveCapturePointSpecs,
  getActiveInitialBarrels,
  getActiveMap,
  getActiveResourceTiles,
  getActiveSpawnMarkerTiles,
  getActiveSpawnTiles,
  getBiomeWeatherLabel,
  getEmpireRank,
  getEnemyFactionTextureKey,
  getEraAdvanceCosts,
  getFactionUnitName,
  getFactionUnitTextureKey,
  getHeroicTitle,
  getResourceTileAt,
  getTerrainAt,
  getTowerCapForEra,
  getWavePreviewInfo,
  getWaveSpecs,
  isEraAtLeast,
  isTilePassable,
  restoreActiveMapTerrain,
  setActiveMap,
  setMapTerrainAt,
} from '../mapData';
import {
  ActiveMenuState,
  AncientRuinData,
  BarracksData,
  BarricadeData,
  BarrelData,
  BattleSaveData,
  BattleSetupConfig,
  BonusCardId,
  BrokenBridgeData,
  CapturePointData,
  ClassicalDoctrine,
  CustomMapConfig,
  CustomMapRules,
  DayPhase,
  DifficultyId,
  EnemyFactionId,
  EnemyFortressData,
  EnemyUnitKind,
  EraDoctrine,
  EraId,
  FieldOutpostData,
  GameMode,
  HotseatSeatConfig,
  HudSnapshot,
  IronDoctrine,
  MapId,
  PendingPromotionInfo,
  PlayerFactionId,
  PlayerUnitKind,
  RelicData,
  RuinDiscoveryInfo,
  ScorchedTileData,
  ScreenState,
  SpikeTrapData,
  TileCoord,
  TombstoneData,
  TowerData,
  TowerKind,
  TowerTargetPriority,
  TurnPhase,
  UndoMoveRecord,
  UnitData,
  WeatherType,
  WonderData,
} from '../types';
import {
  AttackTarget,
  canBuildBarricadeAt,
  canBuildTowerAt,
  chebyshev,
  chooseEnemyMove,
  computeDamage,
  computeDamageFromPower,
  coordKey,
  findClosestEnemyForTower,
  getAdjacentRecruitTiles,
  getAttackTargets,
  getEffectiveAttackPower,
  getEffectiveAttackRange,
  getEnemyCounterHint,
  getEnemyDangerTiles,
  getHardCounterTag,
  getHealTargets,
  getReachableRelicSpawnTiles,
  getReachableTiles,
  getTowerEffectiveRange,
  getValidSpikeTrapTiles,
  hasAdjacentAlly,
  isAdjacentToCommander,
  isCitadelTile,
  isFlankedByPlayer,
  isInsideGrid,
  isInsideTerritory,
  isPlayerMeleeUnit,
  manhattan,
} from '../tactics';
import { gameAudio } from '../audio';
import { gameHaptics } from '../haptics';
import {
  clearBattleSave,
  deleteBattleSaveById,
  formatSaveSummary,
  listBattleSaveSlots,
  readBattleSaveById,
  readBattleSaveSync,
  readBestWaveSync,
  writeBattleSave,
  writeBestWave,
} from '../saveState';
import {
  awardMedals,
  calculateBattleMedals,
  calculateCampaignStars,
  getCampaignStageConfig,
  getMetaBonuses,
  getTotalCampaignStars,
  getUnlockedAchievementsCount,
  loadProgressionSync,
  recordCampaignCompletion,
  unlockAchievement,
} from '../progression';
import type { AchievementId } from '../types';

export const gameEvents = new EventEmitter();

interface UnitVisual {
  container: Phaser.GameObjects.Container;
  shadow: Phaser.GameObjects.Ellipse;
  ring: Phaser.GameObjects.Ellipse;
  sprite: Phaser.GameObjects.Sprite;
  baseKey: string;
  hpBg: Phaser.GameObjects.Rectangle;
  hpFill: Phaser.GameObjects.Rectangle;
  badge: Phaser.GameObjects.Text;
  crownGfx: Phaser.GameObjects.Graphics;
  crownBadge: Phaser.GameObjects.Text;
  auraPip: Phaser.GameObjects.Arc;
  bobTween?: Phaser.Tweens.Tween;
}

interface TowerVisual {
  container: Phaser.GameObjects.Container;
  shadow: Phaser.GameObjects.Ellipse;
  sprite: Phaser.GameObjects.Image;
  hpBg: Phaser.GameObjects.Rectangle;
  hpFill: Phaser.GameObjects.Rectangle;
  badge: Phaser.GameObjects.Text;
  torchGlow?: Phaser.GameObjects.Arc;
  torchFlame?: Phaser.GameObjects.Arc;
  torchPhase?: number;
}

interface WonderVisual {
  container: Phaser.GameObjects.Container;
  shadow: Phaser.GameObjects.Ellipse;
  auraRing: Phaser.GameObjects.Ellipse;
  sprite: Phaser.GameObjects.Image;
  hpBg: Phaser.GameObjects.Rectangle;
  hpFill: Phaser.GameObjects.Rectangle;
  badge: Phaser.GameObjects.Text;
}

interface BarricadeVisual {
  container: Phaser.GameObjects.Container;
  shadow: Phaser.GameObjects.Ellipse;
  sprite: Phaser.GameObjects.Image;
  hpBg: Phaser.GameObjects.Rectangle;
  hpFill: Phaser.GameObjects.Rectangle;
}

interface BarrelVisual {
  container: Phaser.GameObjects.Container;
  shadow: Phaser.GameObjects.Ellipse;
  sprite: Phaser.GameObjects.Image;
  glint: Phaser.GameObjects.Arc;
}

interface RelicVisual {
  container: Phaser.GameObjects.Container;
  halo: Phaser.GameObjects.Arc;
  shadow: Phaser.GameObjects.Ellipse;
  sprite: Phaser.GameObjects.Image;
  glint: Phaser.GameObjects.Arc;
}

interface SpikeTrapVisual {
  container: Phaser.GameObjects.Container;
  sprite: Phaser.GameObjects.Image;
  ring: Phaser.GameObjects.Rectangle;
}

interface CapturePointVisual {
  container: Phaser.GameObjects.Container;
  ring: Phaser.GameObjects.Ellipse;
  sprite: Phaser.GameObjects.Image;
  tagBg: Phaser.GameObjects.Rectangle;
  tagText: Phaser.GameObjects.Text;
}

interface AncientRuinVisual {
  container: Phaser.GameObjects.Container;
  halo: Phaser.GameObjects.Arc;
  sprite: Phaser.GameObjects.Image;
}

interface RainDrop {
  x: number;
  y: number;
  len: number;
  speed: number;
  alpha: number;
}

interface ResourceVisual {
  col: number;
  row: number;
  container: Phaser.GameObjects.Container;
  sprite: Phaser.GameObjects.Image;
  tagBg: Phaser.GameObjects.Rectangle;
  tagText: Phaser.GameObjects.Text;
}

type ProjectileStyle = 'arrow' | 'bolt' | 'boulder';

interface RepairTargetInfo {
  type: 'citadel' | 'wonder' | 'tower' | 'barricade';
  id?: string;
  label: string;
  col: number;
  row: number;
}

export class BattleScene extends Phaser.Scene {
  // Board layout metrics
  private boardX = 0;
  private boardY = 0;
  private tileSize = 64;

  // Camera zoom & pan metrics (full-screen mobile + pinch-to-zoom)
  private cameraZoom = 1;
  private minZoom = 0.5;
  private fitZoom = 0.5;
  private fillZoom = 1;
  private maxZoom = 2.4;
  private zoomMode: 'fit' | 'fill' | 'custom' = 'fill';
  private hudTopMarginPx = 64;
  private hudBottomMarginPx = 96;
  private isDraggingCamera = false;
  private isPinching = false;
  private pointerDownId: number | null = null;
  private dragStartX = 0;
  private dragStartY = 0;
  private dragStartCamCenterX = 0;
  private dragStartCamCenterY = 0;
  private pinchStartDist = 0;
  private pinchStartZoom = 1;
  private hasInitialCameraFocus = false;
  private forecastLayer!: Phaser.GameObjects.Container;
  private fogGraphics!: Phaser.GameObjects.Graphics;
  public fogOfWar = false;
  public dayNightEnabled = true;
  public dayPhase: DayPhase = 'day';
  public showGrid = true;
  public dangerZoneEnabled = false;
  public batterySaver = typeof window !== 'undefined' && window.localStorage?.getItem('citadel_battery_saver_v1') === '1';
  public unitAnimationsEnabled =
    typeof window === 'undefined' || window.localStorage?.getItem('citadel_unit_anims_v1') !== '0';
  private busyWatchdogSec = 0;
  private enemyTurnWatchdogSec = 0;
  private waveCheckpoint: BattleSaveData | null = null;
  private totalDamageDealt = 0;
  private unitsLost = 0;
  private totalGoldEarned = 0;
  private lastTapAt = 0;
  private lastTapCoord: TileCoord | null = null;
  private combatLog: string[] = [];
  private dayNightOverlay!: Phaser.GameObjects.Rectangle;
  private scorchedTiles: ScorchedTileData[] = [];
  private scorchedVisuals = new Map<string, Phaser.GameObjects.Rectangle>();
  private fieldOutposts: FieldOutpostData[] = [];
  private outpostVisuals = new Map<string, { container: Phaser.GameObjects.Container; sprite: Phaser.GameObjects.Image }>();
  public pendingPromotion: PendingPromotionInfo | null = null;
  public hotseatMode = false;
  public hotseatSeats: HotseatSeatConfig[] = [];
  public activeHotseatSeatIdx = 0;
  private hotseatTreasuries = new Map<number, { gold: number; wood: number }>();
  private customRules: CustomMapRules | null = null;
  private commanderDeaths = 0;
  private commanderLastLevel = 1;
  private commanderLastXp = 0;
  private tombstones: TombstoneData[] = [];
  private tombstoneVisuals = new Map<string, { container: Phaser.GameObjects.Container; sprite: Phaser.GameObjects.Image }>();
  private brokenBridges: BrokenBridgeData[] = [];
  private bridgeCooldowns = new Map<string, number>();
  private barracks: BarracksData[] = [];
  private barracksVisuals = new Map<string, { container: Phaser.GameObjects.Container; sprite: Phaser.GameObjects.Image; tag: Phaser.GameObjects.Text }>();
  private inspectedEnemyId: string | null = null;
  private killsThisTurn = 0;
  private towersBuiltCount = 0;
  private tutorialStep: 0 | 1 | 2 | 3 = 0;

  // Game state
  public screenState: ScreenState = 'title';
  public phase: TurnPhase = 'player';
  public turn = 1;
  public wave = 0;
  public targetMaxWaves = MAX_WAVES;
  public campaignStage: number | null = null;
  public citadelHp = CITADEL_MAX_HP;
  public citadelMaxHp = CITADEL_MAX_HP;
  public gold = STARTING_GOLD;
  public wood = STARTING_WOOD;
  public era: EraId = 'bronze';
  public playerFaction: PlayerFactionId = 'rome';
  public enemyFaction: EnemyFactionId = 'raiders';
  public gameMode: GameMode = 'defense';
  public mapId: MapId = 'river_crossing';
  public difficulty: DifficultyId = 'standard';
  public waveCount: 6 | 10 | 15 = 10;
  private activeSaveSlotId = '';
  private enemyFortress: EnemyFortressData | null = null;
  private enemyFortressVisual: {
    container: Phaser.GameObjects.Container;
    sprite: Phaser.GameObjects.Image;
    hpBg: Phaser.GameObjects.Rectangle;
    hpFill: Phaser.GameObjects.Rectangle;
    tag: Phaser.GameObjects.Text;
  } | null = null;
  public endlessMode = false;
  public bestWave = 0;
  public classicalDoctrine: ClassicalDoctrine | null = null;
  public ironDoctrine: IronDoctrine | null = null;
  public pendingDoctrineEra: 'classical' | 'iron' | null = null;
  public kills = 0;
  public outcome: 'victory' | 'defeat' | null = null;
  public weather: WeatherType = 'clear';
  private trapsTriggeredThisBattle = 0;
  private villagesCapturedThisBattle = 0;
  private sessionUnlockedAchievements: AchievementId[] = [];

  // Roguelite Bonus Cards, Commander Skill, and Interactive Objectives state
  public activeBonusCards: BonusCardId[] = [];
  public pendingBonusCards: BonusCardId[] | null = null;
  public pendingBonusWave = 0;
  private lastBonusCardWave = 0;
  private nextWaveEnemyHpMult = 1;
  public forcedMarchTurns = 0;
  public rallyCryCooldown = 0;
  public pendingRuinDiscovery: RuinDiscoveryInfo | null = null;

  private units: UnitData[] = [];
  private towers: TowerData[] = [];
  private barricades: BarricadeData[] = [];
  private barrels: BarrelData[] = [];
  private wonder: WonderData | null = null;
  private wonderBuiltThisBattle = false;
  private relics: RelicData[] = [];
  private spikeTraps: SpikeTrapData[] = [];
  private capturePoints: CapturePointData[] = [];
  private ancientRuins: AncientRuinData[] = [];
  private nextEntityId = 1;

  // Selection & interaction state
  private selectedUnitId: string | null = null;
  private inspectedTowerId: string | null = null;
  private selectedTile: TileCoord | null = null;
  private reachableTiles: TileCoord[] = [];
  private attackTargets: AttackTarget[] = [];
  private healTargets: UnitData[] = [];
  private trapPlacementMode = false;
  private trapTargetTiles: TileCoord[] = [];
  private activeMenu: ActiveMenuState = null;
  private infoTitle = 'YOUR TURN';
  private infoSub = 'Tap a unit to act, empty ground to build, or the Citadel to recruit.';
  private busyAnimating = false;
  private undoHistory: UndoMoveRecord[] = [];
  public enemySpeedMultiplier: 1 | 2 = 1;

  // Display layers
  private bgRect!: Phaser.GameObjects.Rectangle;
  private boardFrame!: Phaser.GameObjects.Graphics;
  private terrainLayer!: Phaser.GameObjects.Container;
  private waterRippleGraphics!: Phaser.GameObjects.Graphics;
  private gridGraphics!: Phaser.GameObjects.Graphics;
  private territoryGraphics!: Phaser.GameObjects.Graphics;
  private auraGraphics!: Phaser.GameObjects.Graphics;
  private highlightGraphics!: Phaser.GameObjects.Graphics;
  private pulseHighlightGraphics!: Phaser.GameObjects.Graphics;
  private highlightPulseTween?: Phaser.Tweens.Tween;
  private propLayer!: Phaser.GameObjects.Container;
  private unitLayer!: Phaser.GameObjects.Container;
  private fxLayer!: Phaser.GameObjects.Container;
  private rainGraphics!: Phaser.GameObjects.Graphics;
  private rainDrops: RainDrop[] = [];
  private rainCleared = true;
  private damageFlashRect!: Phaser.GameObjects.Rectangle;

  // Living world animation state (lightweight throttled redraws)
  private waterTiles: TileCoord[] = [];
  private ambientTime = 0;
  private ambientRedrawAcc = 0;

  // Redraw caches (ensure Graphics only redraw when state or layout actually changes)
  private lastLayoutSig = '';
  private lastTerritorySig = '';
  private lastAuraSig = '';
  private hasDrawnHighlights = false;

  // Tile & Citadel visuals
  private tileBaseImages: Phaser.GameObjects.Image[][] = [];
  private tileFeatureImages: Array<{ col: number; row: number; img: Phaser.GameObjects.Image }> = [];
  private resourceVisuals: ResourceVisual[] = [];
  private spawnMarkers: Phaser.GameObjects.Graphics[] = [];
  private citadelContainer!: Phaser.GameObjects.Container;
  private citadelSprite!: Phaser.GameObjects.Image;
  private citadelFlagGfx!: Phaser.GameObjects.Graphics;
  private citadelHpBg!: Phaser.GameObjects.Rectangle;
  private citadelHpFill!: Phaser.GameObjects.Rectangle;

  private unitVisuals = new Map<string, UnitVisual>();
  private towerVisuals = new Map<string, TowerVisual>();
  private wonderVisual: WonderVisual | null = null;
  private barricadeVisuals = new Map<string, BarricadeVisual>();
  private barrelVisuals = new Map<string, BarrelVisual>();
  private relicVisuals = new Map<string, RelicVisual>();
  private spikeTrapVisuals = new Map<string, SpikeTrapVisual>();
  private capturePointVisuals = new Map<string, CapturePointVisual>();
  private ancientRuinVisuals = new Map<string, AncientRuinVisual>();

  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'BattleScene' });
  }

  private hasModalOpen(): boolean {
    return (
      this.pendingDoctrineEra !== null ||
      this.pendingBonusCards !== null ||
      this.pendingRuinDiscovery !== null ||
      this.pendingPromotion !== null
    );
  }

  private animatedUnitKeys: string[] = [];

  public preload(): void {
    this.load.image('tile_grass', 'assets/tiles/grass.png');
    this.load.image('tile_sand', 'assets/tiles/sand.png');
    this.load.image('tile_volcanic', 'assets/tiles/volcanic.png');
    this.load.image('tile_highland', 'assets/tiles/highland.png');
    this.load.image('tile_road', 'assets/tiles/road.png');
    this.load.image('tile_water', 'assets/tiles/water.png');
    this.load.image('tile_bridge', 'assets/tiles/bridge.png');
    this.load.image('prop_forest', 'assets/sprites/forest_tile.png');
    this.load.image('prop_palm', 'assets/sprites/palm_oasis.png');
    this.load.image('prop_hills', 'assets/sprites/hills_tile.png');
    this.load.image('citadel', 'assets/sprites/citadel.png');
    this.load.image('commander', 'assets/sprites/commander.png');
    this.load.image('hoplite', 'assets/sprites/hoplite.png');
    this.load.image('archer', 'assets/sprites/archer.png');
    this.load.image('priestess', 'assets/sprites/priestess.png');
    this.load.image('sapper', 'assets/sprites/sapper.png');
    this.load.image('cavalry', 'assets/sprites/cavalry.png');
    this.load.image('war_elephant', 'assets/sprites/war_elephant.png');
    this.load.image('raider', 'assets/sprites/raider.png');
    this.load.image('enemy_archer', 'assets/sprites/enemy_archer.png');
    this.load.image('armoured_swordsman', 'assets/sprites/armoured_swordsman.png');
    this.load.image('raider_cavalry', 'assets/sprites/raider_cavalry.png');
    this.load.image('enemy_shaman', 'assets/sprites/enemy_shaman.png');
    this.load.image('battering_ram', 'assets/sprites/battering_ram.png');
    this.load.image('raider_warlord', 'assets/sprites/raider_warlord.png');
    this.load.image('siege_warlord', 'assets/sprites/siege_warlord.png');
    this.load.image('watchtower', 'assets/sprites/watchtower.png');
    this.load.image('ballista_tower', 'assets/sprites/ballista_tower.png');
    this.load.image('catapult_tower', 'assets/sprites/catapult_tower.png');
    this.load.image('wooden_barricade', 'assets/sprites/wooden_barricade.png');
    this.load.image('lumber_camp', 'assets/sprites/lumber_camp.png');
    this.load.image('barrel', 'assets/sprites/barrel.png');
    this.load.image('great_wonder', 'assets/sprites/great_wonder.png');
    this.load.image('relic_chest', 'assets/sprites/relic_chest.png');
    this.load.image('spike_trap', 'assets/sprites/spike_trap.png');
    this.load.image('village_mine', 'assets/sprites/village_mine.png');
    this.load.image('lumber_mill', 'assets/sprites/lumber_mill.png');
    this.load.image('ancient_ruins', 'assets/sprites/ancient_ruins.png');
    this.load.image('sorceress', 'assets/sprites/sorceress.png');
    this.load.image('skeleton', 'assets/sprites/skeleton.png');
    this.load.image('tombstone', 'assets/sprites/tombstone.png');
    this.load.image('sky_raider', 'assets/sprites/sky_raider.png');
    this.load.image('barracks', 'assets/sprites/barracks.png');
    this.load.image('enemy_camp', 'assets/sprites/enemy_camp.png');
    this.load.image('cmd_rome', 'assets/sprites/cmd_rome.png');
    this.load.image('cmd_greece', 'assets/sprites/cmd_greece.png');
    this.load.image('cmd_persia', 'assets/sprites/cmd_persia.png');
    this.load.image('cmd_egypt', 'assets/sprites/cmd_egypt.png');
    this.load.image('cmd_nusantara', 'assets/sprites/cmd_nusantara.png');
    this.load.image('sky_guardian', 'assets/sprites/sky_guardian.png');
    this.load.image('mobile_catapult', 'assets/sprites/mobile_catapult.png');
    this.load.image('stone_gate', 'assets/sprites/stone_gate.png');
    this.load.image('enemy_fortress', 'assets/sprites/enemy_fortress.png');
    const facUnitKinds = [
      'hoplite',
      'archer',
      'cavalry',
      'priestess',
      'war_elephant',
      'mobile_catapult',
      'sky_guardian',
    ];
    for (const fid of PLAYER_FACTION_ORDER) {
      for (const uk of facUnitKinds) {
        this.load.image(`${uk}_${fid}`, `assets/sprites/${uk}_${fid}.png`);
      }
      this.load.image(`hoplite_${fid}_guard`, `assets/sprites/hoplite_${fid}_guard.png`);
      this.load.image(`hoplite_${fid}_hurt`, `assets/sprites/hoplite_${fid}_hurt.png`);
      this.load.image(`wonder_${fid}`, `assets/sprites/wonder_${fid}.png`);
      this.load.image(`citadel_${fid}`, `assets/sprites/citadel_${fid}.png`);
    }
    this.load.image('watchtower_lv3', 'assets/sprites/watchtower_lv3.png');
    this.load.image('ballista_lv3', 'assets/sprites/ballista_lv3.png');
    this.load.image('catapult_lv3', 'assets/sprites/catapult_lv3.png');
    const specialistUnits = [
      'assassin',
      'crossbowman',
      'banner_bearer',
      'berserker',
      'alchemist',
      'royal_bodyguard',
      'storm_mage',
      'war_chariot',
      'camel_archer',
      'beastmaster',
      'master_engineer',
    ];
    for (const su of specialistUnits) {
      this.load.image(su, `assets/sprites/${su}.png`);
    }
    const newEnemyUnits = [
      'enemy_necromancer',
      'enemy_assassin',
      'enemy_pyromancer',
      'enemy_juggernaut',
      'enemy_drummer',
      'enemy_demolitionist',
      'enemy_wyvern',
      'enemy_colossus',
      'enemy_siege_tower',
      'enemy_frost_witch',
      'enemy_plague_archer',
      'enemy_scythe_chariot',
      'enemy_dark_herald',
      'enemy_tunnel_sapper',
    ];
    for (const ne of newEnemyUnits) {
      this.load.image(ne, `assets/sprites/${ne}.png`);
    }
    const classicEnemyAtk = [
      'raider',
      'enemy_archer',
      'armoured_swordsman',
      'raider_cavalry',
      'enemy_shaman',
      'battering_ram',
      'sky_raider',
      'raider_warlord',
      'siege_warlord',
    ];
    const vfxSheets = [
      'fx_arrow',
      'fx_javelin',
      'fx_boulder',
      'fx_fireball',
      'fx_magic_orb',
      'fx_slash',
      'fx_hit_blood',
      'fx_explosion',
      'fx_burn',
      'fx_shield_block',
      'fx_heal',
      'fx_armour_break',
      'fx_poison',
      'fx_ice_freeze',
      'fx_lightning',
      'fx_necro_raise',
      'fx_war_aura',
      'fx_earthquake',
      'fx_level_up',
      'fx_spike_snap',
      'fx_dust_step',
    ];
    for (const fx of vfxSheets) {
      this.load.spritesheet(fx, `assets/sprites/${fx}.png`, { frameWidth: 128, frameHeight: 128 });
    }

    const facSpecialistKinds = ['banner_bearer', 'royal_bodyguard', 'assassin', 'sapper'];
    const nonRomeFactions = PLAYER_FACTION_ORDER.filter((f) => f !== 'rome');
    const facSpecialistKeys: string[] = [];
    for (const fid of nonRomeFactions) {
      for (const sk of facSpecialistKinds) {
        const key = `${sk}_${fid}`;
        facSpecialistKeys.push(key);
        this.load.image(key, `assets/sprites/${key}.png`);
      }
    }

    // Load full 4x3 animated Pillowfort character spritesheets (Row 0 = Calm Idle, Row 1 = Attack, Row 2 = Post-Kill!)
    this.animatedUnitKeys = [
      ...PLAYER_FACTION_ORDER.flatMap((fid) => facUnitKinds.map((uk) => `${uk}_${fid}`)),
      ...PLAYER_FACTION_ORDER.map((fid) => `cmd_${fid}`),
      'sapper',
      'sorceress',
      'skeleton',
      ...specialistUnits,
      ...facSpecialistKeys,
      ...classicEnemyAtk,
      ...newEnemyUnits,
    ];
    for (const k of this.animatedUnitKeys) {
      this.load.spritesheet(`${k}_sheet`, `assets/sprites/sheets/${k}_sheet.png`, {
        frameWidth: 128,
        frameHeight: 128,
      });
    }
  }

  public init(): void {
    this.screenState = 'title';
    this.phase = 'player';
    this.turn = 1;
    this.wave = 0;
    this.targetMaxWaves = MAX_WAVES;
    this.campaignStage = null;
    this.citadelMaxHp = CITADEL_MAX_HP;
    this.citadelHp = CITADEL_MAX_HP;
    this.gold = STARTING_GOLD;
    this.wood = STARTING_WOOD;
    this.era = 'bronze';
    this.endlessMode = false;
    this.bestWave = readBestWaveSync();
    setActiveMap(this.mapId);
    this.classicalDoctrine = null;
    this.ironDoctrine = null;
    this.pendingDoctrineEra = null;
    this.activeBonusCards = [];
    this.pendingBonusCards = null;
    this.pendingBonusWave = 0;
    this.lastBonusCardWave = 0;
    this.nextWaveEnemyHpMult = 1;
    this.forcedMarchTurns = 0;
    this.rallyCryCooldown = 0;
    this.pendingRuinDiscovery = null;
    this.kills = 0;
    this.outcome = null;
    this.weather = 'clear';
    this.trapsTriggeredThisBattle = 0;
    this.villagesCapturedThisBattle = 0;
    this.sessionUnlockedAchievements = [];
    this.units = [];
    this.towers = [];
    this.barricades = [];
    this.barrels = [];
    this.wonder = null;
    this.wonderBuiltThisBattle = false;
    this.enemyFortress = null;
    this.relics = [];
    this.spikeTraps = [];
    this.capturePoints = [];
    this.ancientRuins = [];
    this.nextEntityId = 1;
    this.selectedUnitId = null;
    this.inspectedTowerId = null;
    this.inspectedEnemyId = null;
    this.selectedTile = null;
    this.reachableTiles = [];
    this.attackTargets = [];
    this.healTargets = [];
    this.trapPlacementMode = false;
    this.trapTargetTiles = [];
    this.activeMenu = null;
    this.busyAnimating = false;
    this.undoHistory = [];
    this.enemySpeedMultiplier = 1;
    this.lastLayoutSig = '';
    this.lastTerritorySig = '';
    this.lastAuraSig = '';
    this.hasDrawnHighlights = false;
    this.rainCleared = true;
    this.waterTiles = [];
    this.ambientTime = 0;
    this.ambientRedrawAcc = 0;
    this.unitVisuals.clear();
    this.towerVisuals.clear();
    this.wonderVisual = null;
    this.barricadeVisuals.clear();
    this.barrelVisuals.clear();
    this.relicVisuals.clear();
    this.spikeTrapVisuals.clear();
    this.capturePointVisuals.clear();
    this.ancientRuinVisuals.clear();
    this.tileBaseImages = [];
    this.tileFeatureImages = [];
    this.resourceVisuals = [];
    this.spawnMarkers = [];
  }

  public create(): void {
    this.bgRect = this.add
      .rectangle(this.scale.width / 2, this.scale.height / 2, this.scale.width * 4, this.scale.height * 4, 0x1a1612)
      .setOrigin(0.5, 0.5)
      .setScrollFactor(0);
    this.boardFrame = this.add.graphics();
    this.terrainLayer = this.add.container(0, 0);
    this.waterRippleGraphics = this.add.graphics();
    this.gridGraphics = this.add.graphics();
    this.territoryGraphics = this.add.graphics();
    this.auraGraphics = this.add.graphics();
    this.highlightGraphics = this.add.graphics();
    this.pulseHighlightGraphics = this.add.graphics();
    this.propLayer = this.add.container(0, 0);
    this.unitLayer = this.add.container(0, 0);
    this.forecastLayer = this.add.container(0, 0).setDepth(35);
    this.fogGraphics = this.add.graphics().setDepth(38);
    this.fxLayer = this.add.container(0, 0);
    this.rainGraphics = this.add.graphics().setDepth(40);
    this.initRainDrops();
    const vfxAnims = [
      'fx_arrow',
      'fx_javelin',
      'fx_boulder',
      'fx_fireball',
      'fx_magic_orb',
      'fx_slash',
      'fx_hit_blood',
      'fx_explosion',
      'fx_burn',
      'fx_shield_block',
      'fx_heal',
      'fx_armour_break',
      'fx_poison',
      'fx_ice_freeze',
      'fx_lightning',
      'fx_necro_raise',
      'fx_war_aura',
      'fx_earthquake',
      'fx_level_up',
      'fx_spike_snap',
      'fx_dust_step',
    ];
    for (const fx of vfxAnims) {
      if (!this.anims.exists(`anim_${fx}`) && this.textures.exists(fx)) {
        this.anims.create({
          key: `anim_${fx}`,
          frames: this.anims.generateFrameNumbers(fx, { start: 0, end: 3 }),
          frameRate: 14,
          repeat: 0,
        });
      }
    }
    // Register authentic 4-frame Idle & 4-frame Attack animations from Pillowfort 4x2 sheets
    for (const k of this.animatedUnitKeys) {
      const sheetKey = `${k}_sheet`;
      if (!this.textures.exists(sheetKey)) continue;
      if (!this.anims.exists(`anim_${k}_idle`)) {
        this.anims.create({
          key: `anim_${k}_idle`,
          frames: this.anims.generateFrameNumbers(sheetKey, { start: 0, end: 3 }),
          frameRate: 6,
          repeat: -1,
        });
      }
      if (!this.anims.exists(`anim_${k}_atk`)) {
        this.anims.create({
          key: `anim_${k}_atk`,
          frames: this.anims.generateFrameNumbers(sheetKey, { start: 4, end: 7 }),
          frameRate: 12,
          repeat: 0,
        });
      }
      if (!this.anims.exists(`anim_${k}_kill`)) {
        this.anims.create({
          key: `anim_${k}_kill`,
          frames: this.anims.generateFrameNumbers(sheetKey, { start: 8, end: 11 }),
          frameRate: 8,
          repeat: 0,
        });
      }
    }
    this.dayNightOverlay = this.add
      .rectangle(this.scale.width / 2, this.scale.height / 2, this.scale.width * 4, this.scale.height * 4, 0x0b1026, 0)
      .setOrigin(0.5, 0.5)
      .setScrollFactor(0)
      .setDepth(45);
    this.damageFlashRect = this.add
      .rectangle(this.scale.width / 2, this.scale.height / 2, this.scale.width * 4, this.scale.height * 4, 0xdc2626, 1)
      .setOrigin(0.5, 0.5)
      .setScrollFactor(0)
      .setAlpha(0)
      .setDepth(50);

    this.startHighlightPulseTween();

    this.buildTerrainVisuals();
    this.buildResourceVisuals();
    this.buildCitadelVisual();
    this.setupNewMatchData();
    this.layoutBoard(true);

    // Enable 2-finger pinch-to-zoom on touch screens
    this.input.addPointer(1);

    // Smart Pointer interaction: Tap (select/move/attack) vs 1-Finger Drag (pan) vs 2-Finger Pinch (zoom)
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      gameAudio.unlockAudio();
      if (this.screenState !== 'playing' || this.hasModalOpen()) {
        return;
      }

      const p1 = this.input.pointer1;
      const p2 = this.input.pointer2;
      if (p1.isDown && p2.isDown) {
        this.isPinching = true;
        this.isDraggingCamera = false;
        this.pointerDownId = null;
        this.pinchStartDist = Math.max(10, Phaser.Math.Distance.Between(p1.x, p1.y, p2.x, p2.y));
        this.pinchStartZoom = this.cameraZoom;
        return;
      }

      this.pointerDownId = pointer.id;
      this.isDraggingCamera = false;
      this.dragStartX = pointer.x;
      this.dragStartY = pointer.y;
      const cam = this.cameras.main;
      this.dragStartCamCenterX = cam.scrollX + cam.width * 0.5;
      this.dragStartCamCenterY = cam.scrollY + cam.height * 0.5;
    });

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (this.screenState !== 'playing' || this.hasModalOpen()) {
        return;
      }

      const p1 = this.input.pointer1;
      const p2 = this.input.pointer2;
      if (p1.isDown && p2.isDown) {
        if (!this.isPinching) {
          this.isPinching = true;
          this.isDraggingCamera = false;
          this.pointerDownId = null;
          this.pinchStartDist = Math.max(10, Phaser.Math.Distance.Between(p1.x, p1.y, p2.x, p2.y));
          this.pinchStartZoom = this.cameraZoom;
          return;
        }
        const dist = Math.max(10, Phaser.Math.Distance.Between(p1.x, p1.y, p2.x, p2.y));
        const nextZoom = this.pinchStartZoom * (dist / this.pinchStartDist);
        this.applyCameraZoom(nextZoom, 'custom');
        return;
      }

      if (!pointer.isDown || this.pointerDownId !== pointer.id || this.isPinching) {
        return;
      }

      const dx = pointer.x - this.dragStartX;
      const dy = pointer.y - this.dragStartY;
      if (!this.isDraggingCamera && Math.hypot(dx, dy) > 10) {
        this.isDraggingCamera = true;
      }

      if (this.isDraggingCamera) {
        const z = Math.max(0.25, this.cameraZoom);
        const targetCx = this.dragStartCamCenterX - dx / z;
        const targetCy = this.dragStartCamCenterY - dy / z;
        this.cameras.main.centerOn(targetCx, targetCy);
        this.clampCameraScroll();
      }
    });

    this.input.on('pointerup', (pointer: Phaser.Input.Pointer) => {
      const p1 = this.input.pointer1;
      const p2 = this.input.pointer2;

      if (this.isPinching) {
        if (!p1.isDown && !p2.isDown) {
          this.isPinching = false;
        }
        return;
      }

      if (this.pointerDownId !== pointer.id) {
        return;
      }
      const wasDragging = this.isDraggingCamera;
      this.pointerDownId = null;
      this.isDraggingCamera = false;

      if (
        wasDragging ||
        this.screenState !== 'playing' ||
        this.phase !== 'player' ||
        this.busyAnimating ||
        this.hasModalOpen()
      ) {
        return;
      }

      const worldPt = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
      const coord = this.screenToTile(worldPt.x, worldPt.y);
      if (coord) {
        const nowTap = Date.now();
        const isSameTile =
          this.lastTapCoord !== null &&
          this.lastTapCoord.col === coord.col &&
          this.lastTapCoord.row === coord.row;
        const isEmptyGround =
          !this.units.some((u) => u.hp > 0 && u.col === coord.col && u.row === coord.row) &&
          !this.towers.some((t) => t.hp > 0 && t.col === coord.col && t.row === coord.row) &&
          !isCitadelTile(coord.col, coord.row);
        if (isSameTile && isEmptyGround && nowTap - this.lastTapAt < 320 && !this.selectedUnitId) {
          this.lastTapAt = 0;
          this.lastTapCoord = null;
          const nextZoom = this.cameraZoom > this.fitZoom * 1.25 ? this.fitZoom : Math.min(this.maxZoom, this.fillZoom * 1.45);
          this.applyCameraZoom(nextZoom, nextZoom <= this.fitZoom + 0.02 ? 'fit' : 'custom');
          this.panCameraToTile(coord.col, coord.row);
          gameHaptics.light();
          return;
        }
        this.lastTapAt = nowTap;
        this.lastTapCoord = { col: coord.col, row: coord.row };
        this.handleTileTap(coord.col, coord.row);
      } else {
        this.clearSelection();
      }
    });

    this.input.on(
      'wheel',
      (_pointer: Phaser.Input.Pointer, _gos: unknown, _dx: number, deltaY: number) => {
        if (this.screenState !== 'playing' || this.hasModalOpen()) return;
        const factor = deltaY > 0 ? 0.9 : 1.12;
        this.applyCameraZoom(this.cameraZoom * factor, 'custom');
      }
    );

    // Keyboard shortcuts for desktop convenience
    this.input.keyboard?.on('keydown-SPACE', () => {
      if (
        this.screenState === 'playing' &&
        this.phase === 'player' &&
        !this.busyAnimating &&
        !this.hasModalOpen()
      ) {
        this.endPlayerTurn();
      }
    });
    this.input.keyboard?.on('keydown-Z', () => {
      if (
        this.screenState === 'playing' &&
        this.phase === 'player' &&
        !this.busyAnimating &&
        !this.hasModalOpen()
      ) {
        this.undoLastMove();
      }
    });
    this.input.keyboard?.on('keydown-TAB', (event: KeyboardEvent) => {
      if (
        this.screenState === 'playing' &&
        this.phase === 'player' &&
        !this.busyAnimating &&
        !this.hasModalOpen()
      ) {
        event.preventDefault();
        this.selectNextIdleUnit();
      }
    });
    this.input.keyboard?.on('keydown-ESC', () => {
      if (this.screenState === 'playing') {
        if (this.pendingDoctrineEra !== null) {
          this.cancelDoctrineChoice();
        } else if (this.pendingRuinDiscovery !== null) {
          this.dismissRuinPopup();
        } else if (this.pendingBonusCards === null) {
          this.clearSelection();
        }
      }
    });

    this.resizeHandler = () => {
      this.layoutBoard(false);
    };
    this.scale.on('resize', this.resizeHandler);

    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
      }
    });

    gameEvents.emit('scene-ready');
    this.emitHud();
  }

  private initRainDrops(): void {
    this.rainDrops = [];
    for (let i = 0; i < 38; i++) {
      this.rainDrops.push({
        x: Math.random(),
        y: Math.random(),
        len: 0.024 + Math.random() * 0.022,
        speed: 0.55 + Math.random() * 0.35,
        alpha: 0.22 + Math.random() * 0.22,
      });
    }
  }

  private updateBgmMood(): void {
    if (this.screenState !== 'playing') {
      gameAudio.setBgmMood('title');
      return;
    }
    const hasLivingBoss = this.units.some((u) => u.faction === 'enemy' && u.hp > 0 && u.isBoss);
    if (hasLivingBoss) {
      gameAudio.setBgmMood('boss');
    } else if (this.era === 'iron') {
      gameAudio.setBgmMood('iron');
    } else if (this.era === 'classical') {
      gameAudio.setBgmMood('classical');
    } else {
      gameAudio.setBgmMood('bronze');
    }
  }

  private emitCommanderCallout(
    text: string,
    tone: 'normal' | 'era' | 'boss' | 'capture' = 'normal'
  ): void {
    gameEvents.emit('commander-callout', { text, tone });
  }

  private tryUnlockAchievement(id: AchievementId): void {
    const res = unlockAchievement(id);
    if (!res.newlyUnlocked) return;
    if (!this.sessionUnlockedAchievements.includes(id)) {
      this.sessionUnlockedAchievements.push(id);
    }
    gameAudio.playSfx('buff', 0.9);
    gameEvents.emit('achievement-unlocked', {
      id,
      name: res.config.name,
      reward: res.reward,
      iconPath: res.config.iconPath,
    });
    this.emitHud();
  }

  private redrawWaterRipples(): void {
    if (!this.waterRippleGraphics) return;
    this.waterRippleGraphics.clear();
    if (this.waterTiles.length === 0 || this.tileSize <= 0) return;

    const biome = getActiveMap().biome;
    const rippleColor = biome === 'desert' ? 0xcffafe : 0xbae6fd;
    const t = this.ambientTime;
    const half = this.tileSize * 0.5;

    for (let i = 0; i < this.waterTiles.length; i++) {
      const wt = this.waterTiles[i];
      const pos = this.tileToScreen(wt.col, wt.row);
      const phase = t * 2.1 + wt.col * 0.9 + wt.row * 1.3;
      const shiftA = Math.sin(phase) * this.tileSize * 0.12;
      const shiftB = Math.cos(phase * 0.85 + 1.4) * this.tileSize * 0.11;
      const alphaA = 0.24 + 0.16 * Math.sin(phase + 0.6);
      const alphaB = 0.18 + 0.14 * Math.cos(phase * 0.9);

      const lineW = Math.max(4, this.tileSize * 0.28);
      const lineW2 = Math.max(3, this.tileSize * 0.2);

      this.waterRippleGraphics.lineStyle(1.5, rippleColor, alphaA);
      this.waterRippleGraphics.lineBetween(
        pos.x - lineW * 0.5 + shiftA,
        pos.y - half * 0.28,
        pos.x + lineW * 0.5 + shiftA,
        pos.y - half * 0.28
      );

      this.waterRippleGraphics.lineStyle(1.2, rippleColor, alphaB);
      this.waterRippleGraphics.lineBetween(
        pos.x - lineW2 * 0.5 + shiftB,
        pos.y + half * 0.3,
        pos.x + lineW2 * 0.5 + shiftB,
        pos.y + half * 0.3
      );
    }
  }

  private updateWatchtowerTorches(): void {
    const t = this.ambientTime;
    for (const tv of this.towerVisuals.values()) {
      if (!tv.torchGlow || !tv.torchFlame) continue;
      const p = (tv.torchPhase ?? 0) + t * 8.5;
      const flicker = 0.5 + 0.5 * Math.sin(p) * Math.cos(p * 0.43 + 0.8);
      tv.torchGlow.setAlpha(0.24 + flicker * 0.26);
      tv.torchGlow.setScale(0.88 + flicker * 0.28);
      tv.torchFlame.setAlpha(0.78 + flicker * 0.22);
      tv.torchFlame.setScale(0.85 + flicker * 0.3);
    }
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(0.05, delta / 1000);
    // Safety watchdogs: never allow player OR enemy turn animations to permanently hang on mobile!
    if (this.busyAnimating && this.phase === 'player' && this.screenState === 'playing') {
      this.busyWatchdogSec += dt;
      if (this.busyWatchdogSec >= 1.8) {
        this.busyWatchdogSec = 0;
        this.busyAnimating = false;
        this.clearSelection();
        this.emitHud();
      }
    } else {
      this.busyWatchdogSec = 0;
    }

    if ((this.phase === 'enemy' || this.phase === 'transition') && this.screenState === 'playing') {
      this.enemyTurnWatchdogSec += dt;
      if (this.enemyTurnWatchdogSec >= 4.5) {
        this.enemyTurnWatchdogSec = 0;
        this.busyAnimating = false;
        this.finishEnemyTurn();
      }
    } else {
      this.enemyTurnWatchdogSec = 0;
    }

    this.ambientTime += dt;
    this.ambientRedrawAcc += dt;

    // Lightweight throttled living world animations (4.5 Hz normal; minimal in Battery Saver)
    const throttle = this.batterySaver ? 0.5 : 0.22;
    if (this.ambientRedrawAcc >= throttle) {
      this.ambientRedrawAcc = 0;
      if (!this.batterySaver) {
        this.redrawCitadelFlag(this.ambientTime);
        this.redrawWaterRipples();
        this.updateWatchtowerTorches();
      }
    }

    if (!this.rainGraphics) return;
    const showRain = this.weather === 'rain' && this.screenState === 'playing' && !this.batterySaver;
    if (!showRain) {
      if (!this.rainCleared) {
        this.rainGraphics.clear();
        this.rainCleared = true;
      }
      return;
    }

    this.rainCleared = false;
    const boardPx = this.tileSize * GRID_SIZE;
    this.rainGraphics.clear();

    // Biome-specific weather atmosphere (Rain / Sandstorm / Blizzard / Ashfall)
    const biome = getActiveMap().biome;
    const tintColor =
      biome === 'desert'
        ? 0xf59e0b
        : biome === 'highland'
          ? 0xe2e8f0
          : biome === 'volcanic'
            ? 0xf97316
            : 0x38bdf8;
    const streakColor =
      biome === 'desert'
        ? 0xfde68a
        : biome === 'highland'
          ? 0xffffff
          : biome === 'volcanic'
            ? 0xfb923c
            : 0xbae6fd;
    this.rainGraphics.fillStyle(tintColor, biome === 'desert' ? 0.09 : 0.065);
    this.rainGraphics.fillRect(this.boardX, this.boardY, boardPx, boardPx);

    const slantRatio = biome === 'desert' ? 0.65 : biome === 'highland' ? 0.14 : 0.26;
    for (let i = 0; i < this.rainDrops.length; i++) {
      const d = this.rainDrops[i];
      d.y += d.speed * (biome === 'highland' ? 0.55 : 1) * dt;
      d.x -= d.speed * slantRatio * dt;
      if (d.y > 1) {
        d.y -= 1;
        d.x = Math.random();
      }
      if (d.x < 0) {
        d.x += 1;
      }
      const x1 = this.boardX + d.x * boardPx;
      const y1 = this.boardY + d.y * boardPx;
      const dx = d.len * slantRatio * boardPx;
      const dy = d.len * boardPx;
      const x2 = Math.max(this.boardX, x1 - dx);
      const y2 = Math.min(this.boardY + boardPx, y1 + dy);
      if (biome === 'highland' || biome === 'volcanic') {
        this.rainGraphics.fillStyle(streakColor, d.alpha);
        this.rainGraphics.fillCircle(x1, y1, biome === 'volcanic' ? 2.2 : 1.8);
      } else {
        this.rainGraphics.lineStyle(1.25, streakColor, d.alpha);
        this.rainGraphics.lineBetween(x1, y1, x2, y2);
      }
    }
  }

  private startHighlightPulseTween(): void {
    this.highlightPulseTween?.stop();
    this.pulseHighlightGraphics.setAlpha(0.62);
    this.highlightPulseTween = this.tweens.add({
      targets: this.pulseHighlightGraphics,
      alpha: { from: 0.56, to: 1.0 },
      duration: 760,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }

  private triggerDamageFlash(
    flashAlpha = 0.28,
    flashDuration = 260,
    shakeDuration = 160,
    shakeIntensity = 0.006
  ): void {
    this.cameras.main.shake(shakeDuration, shakeIntensity);
    gameHaptics.heavy();
    if (!this.damageFlashRect || !this.damageFlashRect.active) return;
    this.tweens.killTweensOf(this.damageFlashRect);
    this.damageFlashRect.setAlpha(flashAlpha);
    this.tweens.add({
      targets: this.damageFlashRect,
      alpha: 0,
      duration: flashDuration,
      ease: 'Quad.easeOut',
    });
  }

  public setBattleSetup(setup: Partial<BattleSetupConfig>): void {
    const prevMap = this.mapId;
    if (setup.faction && setup.faction in PLAYER_FACTIONS) {
      this.playerFaction = setup.faction;
      gameAudio.setActiveFaction(this.playerFaction);
    }
    if (setup.enemyFaction && setup.enemyFaction in ENEMY_FACTIONS) {
      this.enemyFaction = setup.enemyFaction;
    }
    if (setup.gameMode === 'defense' || setup.gameMode === 'conquest') {
      this.gameMode = setup.gameMode;
    }
    if (setup.mapId && setup.mapId in MAPS) {
      this.mapId = setup.mapId;
    }
    if (setup.difficulty && setup.difficulty in DIFFICULTIES) {
      this.difficulty = setup.difficulty;
    }
    if (typeof setup.fogOfWar === 'boolean') {
      this.fogOfWar = setup.fogOfWar;
    }
    if (setup.waveCount === 6 || setup.waveCount === 10 || setup.waveCount === 15) {
      this.waveCount = setup.waveCount;
    }

    if (this.screenState === 'title') {
      if (this.mapId !== prevMap) {
        setActiveMap(this.mapId);
        this.rebuildMapVisuals();
      }
      this.resetMatch(false);
    } else {
      this.redrawCitadelFlag(this.ambientTime);
      this.emitHud();
    }
  }

  public startNewGame(setup?: Partial<BattleSetupConfig>): void {
    gameAudio.unlockAudio();
    if (setup) {
      if (setup.faction && setup.faction in PLAYER_FACTIONS) this.playerFaction = setup.faction;
      if (setup.enemyFaction && setup.enemyFaction in ENEMY_FACTIONS) this.enemyFaction = setup.enemyFaction;
      if (setup.gameMode === 'defense' || setup.gameMode === 'conquest') this.gameMode = setup.gameMode;
      if (setup.mapId && setup.mapId in MAPS) this.mapId = setup.mapId;
      if (setup.difficulty && setup.difficulty in DIFFICULTIES) this.difficulty = setup.difficulty;
    }
    gameAudio.setActiveFaction(this.playerFaction);
    this.activeSaveSlotId = `slot_${Date.now()}`;
    const stageNum = setup?.campaignStage ?? null;
    if (stageNum !== null) {
      const cfg = getCampaignStageConfig(stageNum);
      if (cfg) {
        this.campaignStage = cfg.stage;
        this.mapId = cfg.mapId;
        this.targetMaxWaves = cfg.waves;
      } else {
        this.campaignStage = null;
        this.targetMaxWaves = MAX_WAVES;
      }
    } else {
      this.campaignStage = null;
      this.targetMaxWaves = this.waveCount;
    }
    setActiveMap(this.mapId);
    this.hotseatMode = false;
    this.customRules = null;
    this.pendingPromotion = null;
    this.dayPhase = 'day';
    this.clearScorchedAndOutposts();
    this.rebuildMapVisuals();
    this.refreshCitadelTexture();
    this.endlessMode = false;
    this.resetMatch(true);
    this.updateDayNightVisual();
  }

  private refreshCitadelTexture(): void {
    if (!this.citadelSprite) return;
    const citKey = this.textures.exists(`citadel_${this.playerFaction}`)
      ? `citadel_${this.playerFaction}`
      : 'citadel';
    if (this.citadelSprite.texture.key !== citKey) {
      this.citadelSprite.setTexture(citKey);
      this.citadelSprite.setDisplaySize(this.tileSize * 1.15, this.tileSize * 1.15);
    }
  }

  private clearScorchedAndOutposts(): void {
    this.scorchedTiles = [];
    for (const r of this.scorchedVisuals.values()) r.destroy();
    this.scorchedVisuals.clear();
    this.fieldOutposts = [];
    for (const o of this.outpostVisuals.values()) o.container.destroy();
    this.outpostVisuals.clear();
  }

  public setShowGrid(val: boolean): void {
    this.showGrid = val;
    this.lastLayoutSig = '';
    this.layoutBoard(true);
    this.emitHud();
  }

  public setDayNightEnabled(val: boolean): void {
    this.dayNightEnabled = val;
    this.updateDayNightVisual();
    this.emitHud();
  }

  public setHapticsEnabled(val: boolean): void {
    gameHaptics.setEnabled(val);
    this.emitHud();
  }

  public setBatterySaver(val: boolean): void {
    this.batterySaver = val;
    try {
      window.localStorage?.setItem('citadel_battery_saver_v1', val ? '1' : '0');
    } catch {
      // ignore
    }
    if (val && this.waterRippleGraphics) this.waterRippleGraphics.clear();
    this.emitHud();
  }

  public setUnitAnimationsEnabled(val: boolean): void {
    this.unitAnimationsEnabled = val;
    try {
      window.localStorage?.setItem('citadel_unit_anims_v1', val ? '1' : '0');
    } catch {
      // ignore
    }
    for (const u of this.units) {
      if (u.hp <= 0) continue;
      const v = this.unitVisuals.get(u.id);
      if (!v || !v.sprite || !v.sprite.active) continue;
      if (val && this.anims.exists(`anim_${v.baseKey}_idle`) && !u.inPhalanx) {
        v.sprite.play(`anim_${v.baseKey}_idle`, true);
      } else {
        v.sprite.stop();
        if (u.inPhalanx && this.textures.exists(`${v.baseKey}_guard`)) {
          v.sprite.setTexture(`${v.baseKey}_guard`);
        } else if (this.textures.exists(v.baseKey)) {
          v.sprite.setTexture(v.baseKey);
        }
      }
      this.positionUnitVisual(u);
    }
    this.emitHud();
  }

  public toggleDangerZone(): void {
    this.dangerZoneEnabled = !this.dangerZoneEnabled;
    this.redrawHighlights();
    this.emitHud();
  }

  private pushCombatLog(msg: string): void {
    this.combatLog.unshift(`T${this.turn}: ${msg}`);
    if (this.combatLog.length > 14) this.combatLog.length = 14;
  }

  private syncDynamicAmbience(): void {
    if (this.screenState !== 'playing') {
      gameAudio.setAmbience('none');
      return;
    }
    if (this.weather === 'rain') {
      gameAudio.setAmbience('rain');
    } else if (this.dayNightEnabled && this.dayPhase === 'night') {
      gameAudio.setAmbience('night');
    } else {
      gameAudio.setAmbience('none');
    }
  }

  private updateDayNightVisual(): void {
    this.syncDynamicAmbience();
    if (!this.dayNightOverlay) return;
    if (!this.dayNightEnabled || this.screenState !== 'playing') {
      this.dayNightOverlay.setAlpha(0);
      return;
    }
    if (this.dayPhase === 'dusk') {
      this.dayNightOverlay.setFillStyle(0x7c2d12, 0.16);
      this.dayNightOverlay.setAlpha(1);
    } else if (this.dayPhase === 'night') {
      this.dayNightOverlay.setFillStyle(0x0b1026, 0.28);
      this.dayNightOverlay.setAlpha(1);
    } else {
      this.dayNightOverlay.setAlpha(0);
    }
  }

  public choosePromotion(unitId: string, path: 'A' | 'B'): boolean {
    if (!this.pendingPromotion || this.pendingPromotion.unitId !== unitId) return false;
    const unit = this.units.find((u) => u.id === unitId && u.hp > 0);
    const promoCfg = unit ? (UNIT_PROMOTIONS[unit.kind] ?? UNIT_PROMOTIONS.default) : null;
    if (!unit || !promoCfg) {
      this.pendingPromotion = null;
      this.emitHud();
      return false;
    }
    const chosenTitle = path === 'A' ? promoCfg.pathAName : promoCfg.pathBName;
    unit.promotionPath = path;
    const isDefaultOrCavA =
      path === 'A' &&
      (unit.kind === 'cavalry' || !(unit.kind in UNIT_PROMOTIONS));
    if (isDefaultOrCavA) {
      unit.armour = Math.min(0.6, unit.armour + 0.15);
      unit.maxHp += 10;
      unit.hp = Math.min(unit.maxHp, unit.hp + 10);
    } else {
      unit.maxHp += 6;
      unit.hp = Math.min(unit.maxHp, unit.hp + 10);
    }
    this.pendingPromotion = null;
    const pos = this.tileToScreen(unit.col, unit.row);
    gameAudio.playSfx('era_fanfare', 0.85);
    gameHaptics.success();
    this.playVfxAnim('fx_level_up', pos.x, pos.y - 8, 1.35);
    this.spawnFloatingText(pos.x, pos.y - 36, `★ ${chosenTitle}!`, '#fde047');
    this.refreshUnitVisual(unit);
    this.saveBattleState();
    this.emitHud();
    return true;
  }

  public buildFieldOutpost(): boolean {
    if (this.screenState !== 'playing' || this.phase !== 'player' || this.busyAnimating) return false;
    const u = this.units.find((x) => x.id === this.selectedUnitId && x.hp > 0);
    if (!u || (u.kind !== 'sapper' && u.kind !== 'master_engineer') || u.hasAttacked) return false;
    if (this.wood < OUTPOST_WOOD_COST) return false;
    const free = this.getFreeAdjacentTile(u.col, u.row);
    if (!free) return false;
    if (this.fieldOutposts.some((o) => o.col === free.col && o.row === free.row)) return false;

    this.wood -= OUTPOST_WOOD_COST;
    u.hasAttacked = true;
    u.hasMoved = true;
    const op: FieldOutpostData = {
      id: `outpost_${this.nextEntityId++}`,
      col: free.col,
      row: free.row,
      hp: 40,
      maxHp: 40,
      owner: 'player',
    };
    this.fieldOutposts.push(op);
    const pos = this.tileToScreen(op.col, op.row);
    const container = this.add.container(pos.x, pos.y);
    const sprite = this.add.image(0, -4, 'watchtower').setDisplaySize(this.tileSize * 0.72, this.tileSize * 0.72).setTint(0x93c5fd);
    container.add(sprite);
    this.propLayer.add(container);
    this.outpostVisuals.set(op.id, { container, sprite });
    gameAudio.playSfx('tower_build');
    gameHaptics.medium();
    this.spawnBurst(pos.x, pos.y, 0x38bdf8, 14);
    this.spawnFloatingText(pos.x, pos.y - 24, 'FIELD OUTPOST (+6 HP/T)!', '#7dd3fc');
    this.refreshUnitVisual(u);
    this.redrawFogOfWar();
    this.clearSelection();
    this.emitHud();
    return true;
  }

  private addScorchedTile(col: number, row: number, turns = 2): void {
    const key = coordKey(col, row);
    const existing = this.scorchedTiles.find((s) => s.col === col && s.row === row);
    if (existing) {
      existing.turnsLeft = Math.max(existing.turnsLeft, turns);
      return;
    }
    this.scorchedTiles.push({ col, row, turnsLeft: turns });
    const pos = this.tileToScreen(col, row);
    const rect = this.add
      .rectangle(pos.x, pos.y, this.tileSize * 0.88, this.tileSize * 0.88, 0xf97316, 0.28)
      .setStrokeStyle(2, 0xfb923c, 0.75);
    this.propLayer.add(rect);
    this.scorchedVisuals.set(key, rect);
    this.playVfxAnim('fx_burn', pos.x, pos.y - 4, 1.15);
  }

  public startCustomMapGame(cfg: CustomMapConfig): void {
    gameAudio.unlockAudio();
    applyCustomMapToEngine(cfg);
    this.customRules = { ...cfg.rules };
    this.hotseatMode = false;
    this.pendingPromotion = null;
    this.dayPhase = 'day';
    this.clearScorchedAndOutposts();
    this.campaignStage = null;
    this.gameMode = 'defense';
    this.targetMaxWaves = cfg.rules.maxWaves;
    this.waveCount = (cfg.rules.maxWaves <= 6 ? 6 : cfg.rules.maxWaves >= 15 ? 15 : 10);
    gameAudio.setActiveFaction(this.playerFaction);
    this.rebuildMapVisuals();
    this.refreshCitadelTexture();
    this.endlessMode = false;
    this.resetMatch(true);
    this.gold = cfg.rules.startingGold;
    this.wood = cfg.rules.startingWood;
    this.updateDayNightVisual();
    gameEvents.emit('banner', { text: `CUSTOM MAP: ${cfg.name.toUpperCase()}!`, kind: 'era' });
    this.emitHud();
  }

  public startHotseatGame(seats: HotseatSeatConfig[]): void {
    const active = seats.filter((s) => s.control !== 'off');
    if (active.length < 2) return;
    gameAudio.unlockAudio();
    this.hotseatMode = true;
    this.hotseatSeats = active.map((s) => ({ ...s }));
    this.activeHotseatSeatIdx = 0;
    this.playerFaction = this.hotseatSeats[0].faction;
    this.enemyFaction = this.hotseatSeats[1].faction;
    this.gameMode = 'conquest';
    this.campaignStage = null;
    this.customRules = null;
    this.pendingPromotion = null;
    this.dayPhase = 'day';
    this.clearScorchedAndOutposts();
    setActiveMap(this.mapId);
    gameAudio.setActiveFaction(this.playerFaction);
    this.rebuildMapVisuals();
    this.refreshCitadelTexture();
    this.endlessMode = false;
    this.resetMatch(true);

    // Spawn allied/rival Hotseat armies based on Team assignments!
    const team0 = this.hotseatSeats[0].team;
    for (let i = 1; i < this.hotseatSeats.length; i++) {
      const seat = this.hotseatSeats[i];
      const spawnCol = Math.min(GRID_SIZE - 2, Math.max(1, Math.round(((i + 0.5) / this.hotseatSeats.length) * (GRID_SIZE - 1))));
      const spawnRow = seat.team === team0 ? GRID_SIZE - 2 : 1;
      const open = this.findNearestOpenTile(spawnCol, spawnRow);
      if (!open) continue;
      if (seat.team === team0) {
        const ally = this.spawnPlayerUnit('hoplite', open.col, open.row, false);
        ally.seatIndex = i;
        ally.team = seat.team;
        ally.name = `[T${seat.team}] ${getFactionUnitName('hoplite', seat.faction)}`;
        this.refreshUnitVisual(ally);
      } else {
        const rival = this.spawnEnemyUnit('armoured_swordsman', open.col, open.row, 10, 2);
        rival.seatIndex = i;
        rival.team = seat.team;
        rival.name = `[T${seat.team}] ${PLAYER_FACTIONS[seat.faction].name} Guard`;
        this.refreshUnitVisual(rival);
      }
    }
      if (this.enemyFortressVisual && this.textures.exists(`citadel_${this.enemyFaction}`)) {
        this.enemyFortressVisual.sprite.setTexture(`citadel_${this.enemyFaction}`);
        this.enemyFortressVisual.sprite.setDisplaySize(this.tileSize * 1.15, this.tileSize * 1.15);
      }
      this.updateDayNightVisual();
    const s0 = this.hotseatSeats[0];
    gameEvents.emit('banner', {
      text: `HOTSEAT (${this.hotseatSeats.length}P) — P1 ${PLAYER_FACTIONS[s0.faction].name.toUpperCase()} (TEAM ${s0.team}) TURN!`,
      kind: 'era',
    });
    this.emitHud();
  }

  public startCampaignStage(stage: number): boolean {
    const cfg = getCampaignStageConfig(stage);
    if (!cfg) return false;
    const prog = loadProgressionSync();
    if (stage > prog.unlockedStage) return false;
    this.startNewGame({
      faction: this.playerFaction,
      enemyFaction: cfg.enemyFaction ?? 'raiders',
      gameMode: cfg.gameMode ?? 'defense',
      difficulty: this.difficulty,
      mapId: cfg.mapId,
      campaignStage: cfg.stage,
    });
    return true;
  }

  public startEndlessBattle(): void {
    gameAudio.unlockAudio();
    gameAudio.setActiveFaction(this.playerFaction);
    this.activeSaveSlotId = `slot_${Date.now()}`;
    this.campaignStage = null;
    this.gameMode = 'defense';
    this.targetMaxWaves = this.waveCount;
    setActiveMap(this.mapId);
    this.rebuildMapVisuals();
    this.endlessMode = true;
    this.resetMatch(true);
    gameEvents.emit('banner', { text: 'ENDLESS BATTLE ∞ — SURVIVE AS LONG AS YOU CAN!', kind: 'era' });
  }

  public restartGame(): void {
    gameAudio.unlockAudio();
    if (this.campaignStage !== null) {
      const cfg = getCampaignStageConfig(this.campaignStage);
      if (cfg) {
        this.mapId = cfg.mapId;
        this.targetMaxWaves = cfg.waves;
      }
    } else {
      this.targetMaxWaves = this.waveCount;
    }
    setActiveMap(this.mapId);
    this.rebuildMapVisuals();
    if (this.campaignStage !== null) {
      this.endlessMode = false;
    }
    clearBattleSave();
    this.resetMatch(true);
  }

  public returnToTitle(): void {
    gameAudio.unlockAudio();
    this.endlessMode = false;
    this.campaignStage = null;
    this.targetMaxWaves = MAX_WAVES;
    this.bestWave = readBestWaveSync();
    setActiveMap(this.mapId);
    this.rebuildMapVisuals();
    this.resetMatch(false);
    this.updateBgmMood();
  }

  public continueEndlessMode(): boolean {
    if (this.screenState !== 'victory' && this.wave < this.targetMaxWaves) return false;
    gameAudio.unlockAudio();
    this.endlessMode = true;
    this.screenState = 'playing';
    this.outcome = null;
    this.phase = 'player';
    this.busyAnimating = false;
    this.undoHistory = [];

    // Refresh living player units so the player can immediately defend the next Endless wave
    for (const u of this.units) {
      if (u.hp > 0 && u.faction === 'player') {
        u.hasMoved = false;
        u.hasAttacked = false;
        this.refreshUnitVisual(u);
      }
    }

    this.spawnNextWave(false);
    this.saveBattleState();
    this.infoTitle = `ENDLESS MODE — WAVE ${this.wave}`;
    this.infoSub = 'Survive as many waves as you can! Bosses arrive every 5 waves.';
    this.redrawHighlights();
    this.updateBgmMood();
    this.emitHud();
    return true;
  }

  public hasSavedBattle(): boolean {
    return readBattleSaveSync() !== null;
  }

  public clearSavedBattle(): void {
    clearBattleSave();
    this.emitHud();
  }

  public toggleEnemySpeed(): 1 | 2 {
    this.enemySpeedMultiplier = this.enemySpeedMultiplier === 1 ? 2 : 1;
    gameAudio.playSfx('select', 0.8);
    this.emitHud();
    return this.enemySpeedMultiplier;
  }

  private enemyDur(ms: number): number {
    return Math.max(16, Math.round(ms / this.enemySpeedMultiplier));
  }

  private isTileOccupied(col: number, row: number, excludeUnitId?: string): boolean {
    if (isCitadelTile(col, row)) return true;
    if (this.units.some((u) => u.hp > 0 && u.id !== excludeUnitId && u.col === col && u.row === row)) return true;
    if (this.towers.some((t) => t.hp > 0 && t.col === col && t.row === row)) return true;
    if (this.wonder && this.wonder.hp > 0 && this.wonder.col === col && this.wonder.row === row) return true;
    if (this.barricades.some((b) => b.hp > 0 && b.col === col && b.row === row)) return true;
    if (this.barrels.some((b) => b.hp > 0 && b.col === col && b.row === row)) return true;
    return false;
  }

  public canUndoMove(): boolean {
    if (
      this.screenState !== 'playing' ||
      this.phase !== 'player' ||
      this.busyAnimating ||
      this.hasModalOpen() ||
      this.undoHistory.length === 0
    ) {
      return false;
    }
    const last = this.undoHistory[this.undoHistory.length - 1];
    const unit = this.units.find((u) => u.id === last.unitId && u.hp > 0);
    if (!unit || unit.faction !== 'player' || !unit.hasMoved || unit.hasAttacked) return false;
    if (unit.col !== last.toCol || unit.row !== last.toRow) return false;
    if (this.isTileOccupied(last.fromCol, last.fromRow, unit.id)) return false;
    return true;
  }

  public undoLastMove(): boolean {
    if (!this.canUndoMove()) return false;
    const rec = this.undoHistory.pop();
    if (!rec) return false;

    const unit = this.units.find((u) => u.id === rec.unitId && u.hp > 0);
    if (!unit) return false;

    this.busyAnimating = true;
    this.activeMenu = null;
    this.selectedTile = null;
    this.inspectedTowerId = null;
    this.inspectedEnemyId = null;
    this.trapPlacementMode = false;
    this.trapTargetTiles = [];
    gameAudio.playSfx('move', 0.75);

    unit.col = rec.fromCol;
    unit.row = rec.fromRow;
    unit.hasMoved = false;
    unit.movedTilesThisTurn = 0;

    const v = this.unitVisuals.get(unit.id);
    const targetPos = this.tileToScreen(rec.fromCol, rec.fromRow);
    const hillLift = getTerrainAt(rec.fromCol, rec.fromRow) === 'hills' ? -this.tileSize * 0.08 : 0;

    const finishUndo = () => {
      this.busyAnimating = false;
      this.redrawCommanderAura();
      this.refreshAllPlayerAuraVisuals();
      if (this.screenState === 'playing' && this.citadelHp > 0) {
        this.waveCheckpoint = this.buildBattleSavePayload();
      }
      this.redrawFogOfWar();
      this.spawnFloatingText(targetPos.x, targetPos.y - 18, 'MOVE UNDONE', '#93c5fd');
      this.selectUnit(unit);
    };

    if (v) {
      if (rec.fromCol < rec.toCol) v.sprite.setFlipX(true);
      else if (rec.fromCol > rec.toCol) v.sprite.setFlipX(false);
      this.tweens.add({
        targets: v.container,
        x: targetPos.x,
        y: targetPos.y + hillLift,
        duration: 150,
        ease: 'Quad.easeOut',
        onComplete: finishUndo,
      });
    } else {
      finishUndo();
    }
    return true;
  }

  public getIdlePlayerUnits(): UnitData[] {
    return this.units.filter((u) => {
      if (u.faction !== 'player' || u.hp <= 0 || u.hasAttacked) return false;
      if (!u.hasMoved) return true;
      if (u.kind === 'priestess') {
        return getHealTargets(u, this.units).length > 0;
      }
      if (
        (u.kind === 'sapper' || u.kind === 'master_engineer') &&
        (this.getRepairTargetForUnit(u) !== null ||
          (this.wood >= OUTPOST_WOOD_COST && this.getFreeAdjacentTile(u.col, u.row) !== null))
      ) {
        return true;
      }
      if (
        u.kind === 'sorceress' &&
        this.tombstones.some((ts) => manhattan({ col: u.col, row: u.row }, { col: ts.col, row: ts.row }) === 1)
      ) {
        return true;
      }
      if (
        u.kind === 'sapper' &&
        this.wood >= this.getSpikeTrapWoodCost() &&
        getValidSpikeTrapTiles(
          u,
          this.units,
          this.barrels,
          this.towers,
          this.barricades,
          this.wonder,
          this.spikeTraps
        ).length > 0
      ) {
        return true;
      }
      return (
        getAttackTargets(u, this.units, this.barrels, this.weather, this.enemyFortress).length > 0 ||
        this.getRepairTargetForUnit(u) !== null
      );
    });
  }

  public selectNextIdleUnit(): boolean {
    if (
      this.screenState !== 'playing' ||
      this.phase !== 'player' ||
      this.busyAnimating ||
      this.hasModalOpen()
    ) {
      return false;
    }

    const idleUnits = this.getIdlePlayerUnits();
    if (idleUnits.length === 0) {
      this.clearSelection();
      this.infoTitle = 'ALL UNITS HAVE ACTED';
      this.infoSub = 'Tap END TURN to fire towers and advance to the next turn.';
      this.emitHud();
      return false;
    }

    const currentIdx = idleUnits.findIndex((u) => u.id === this.selectedUnitId);
    const nextUnit = idleUnits[currentIdx >= 0 ? (currentIdx + 1) % idleUnits.length : 0];

    this.activeMenu = null;
    this.inspectedTowerId = null;
    this.inspectedEnemyId = null;
    this.selectedTile = null;
    this.trapPlacementMode = false;
    this.trapTargetTiles = [];
    this.selectUnit(nextUnit);

    const pos = this.tileToScreen(nextUnit.col, nextUnit.row);
    this.panCameraToTile(nextUnit.col, nextUnit.row);
    this.spawnFocusRing(pos.x, pos.y);
    return true;
  }

  private spawnFocusRing(x: number, y: number): void {
    const ring = this.add
      .circle(x, y, Math.max(12, this.tileSize * 0.28), 0xfacc15, 0.14)
      .setStrokeStyle(3, 0xfde047, 1);
    this.fxLayer.add(ring);
    this.tweens.add({
      targets: ring,
      scale: 1.7,
      alpha: 0,
      duration: 360,
      ease: 'Quad.easeOut',
      onComplete: () => ring.destroy(),
    });
  }

  private buildBattleSavePayload(): BattleSaveData {
    if (!this.activeSaveSlotId) this.activeSaveSlotId = `slot_${Date.now()}`;
    return {
      version: 1,
      saveSlotId: this.activeSaveSlotId,
      savedAt: Date.now(),
      turn: this.turn,
      wave: Math.max(1, this.wave),
      maxWaves: this.targetMaxWaves,
      campaignStage: this.campaignStage,
      citadelHp: this.citadelHp,
      citadelMaxHp: this.citadelMaxHp,
      gold: this.gold,
      wood: this.wood,
      era: this.era,
      playerFaction: this.playerFaction,
      enemyFaction: this.enemyFaction,
      gameMode: this.gameMode,
      enemyFortress: this.enemyFortress ? { ...this.enemyFortress } : null,
      barracks: this.barracks.filter((b) => b.hp > 0).map((b) => ({ ...b })),
      tombstones: this.tombstones.map((t) => ({ ...t })),
      brokenBridges: this.brokenBridges.map((bb) => ({ ...bb })),
      fogOfWar: this.fogOfWar,
      dayPhase: this.dayPhase,
      dayNightEnabled: this.dayNightEnabled,
      scorchedTiles: this.scorchedTiles.map((s) => ({ ...s })),
      fieldOutposts: this.fieldOutposts.map((o) => ({ ...o })),
      customRules: this.customRules ? { ...this.customRules } : null,
      mapId: this.mapId,
      difficulty: this.difficulty,
      endlessMode: this.endlessMode,
      classicalDoctrine: this.classicalDoctrine,
      ironDoctrine: this.ironDoctrine,
      kills: this.kills,
      nextEntityId: this.nextEntityId,
      enemySpeedMultiplier: this.enemySpeedMultiplier,
      units: this.units.filter((u) => u.hp > 0).map((u) => ({ ...u })),
      towers: this.towers
        .filter((t) => t.hp > 0)
        .map((t) => ({
          ...t,
          garrisonedUnit: t.garrisonedUnit ? { ...t.garrisonedUnit } : null,
        })),
      barricades: this.barricades.filter((b) => b.hp > 0).map((b) => ({ ...b })),
      barrels: this.barrels.filter((b) => b.hp > 0).map((b) => ({ ...b })),
      wonder: this.wonder && this.wonder.hp > 0 ? { ...this.wonder } : null,
      wonderBuilt: this.wonderBuiltThisBattle,
      relics: this.relics.map((r) => ({ ...r })),
      weather: this.weather,
      spikeTraps: this.spikeTraps.map((st) => ({ ...st })),
      capturePoints: this.capturePoints.map((cp) => ({ ...cp })),
      ancientRuins: this.ancientRuins.map((ar) => ({ ...ar })),
      activeBonusCards: [...this.activeBonusCards],
      lastBonusCardWave: this.lastBonusCardWave,
      nextWaveEnemyHpMult: this.nextWaveEnemyHpMult,
      forcedMarchTurns: this.forcedMarchTurns,
      rallyCryCooldown: this.rallyCryCooldown,
      trapsTriggered: this.trapsTriggeredThisBattle,
      villagesCaptured: this.villagesCapturedThisBattle,
    };
  }

  private saveBattleState(): void {
    if (this.screenState !== 'playing' || this.citadelHp <= 0) return;
    writeBattleSave(this.buildBattleSavePayload());
  }

  public retryCurrentWave(): boolean {
    if (!this.waveCheckpoint) return false;
    const ckpt = this.waveCheckpoint;
    writeBattleSave(ckpt);
    const ok = this.continueSavedBattle(ckpt.saveSlotId);
    if (ok) {
      this.waveCheckpoint = ckpt;
      gameEvents.emit('banner', { text: `↺ RETRYING WAVE ${ckpt.wave}!`, kind: 'era' });
    }
    return ok;
  }

  public deleteSavedBattleSlot(slotId: string): void {
    deleteBattleSaveById(slotId);
    this.emitHud();
  }

  public continueSavedBattle(slotId?: string): boolean {
    const save = slotId ? readBattleSaveById(slotId) : readBattleSaveSync();
    if (!save) return false;
    gameAudio.unlockAudio();

    this.clearDynamicVisuals();

    this.activeSaveSlotId = save.saveSlotId ?? `slot_${save.savedAt}`;
    this.phase = 'player';
    this.turn = save.turn;
    this.wave = save.wave;
    this.campaignStage = save.campaignStage ?? null;
    this.targetMaxWaves = save.maxWaves ?? MAX_WAVES;
    this.citadelMaxHp = save.citadelMaxHp ?? CITADEL_MAX_HP;
    this.citadelHp = Math.min(this.citadelMaxHp, save.citadelHp);
    this.gold = save.gold;
    this.wood = save.wood;
    this.era = save.era;
    this.playerFaction = save.playerFaction;
    this.enemyFaction = save.enemyFaction ?? 'raiders';
    this.gameMode = save.gameMode ?? 'defense';
    this.enemyFortress = save.enemyFortress ? { ...save.enemyFortress } : null;
    this.fogOfWar = Boolean(save.fogOfWar);
    this.dayPhase = save.dayPhase ?? 'day';
    this.dayNightEnabled = save.dayNightEnabled !== false;
    this.customRules = save.customRules ? { ...save.customRules } : null;
    this.clearScorchedAndOutposts();
    gameAudio.setActiveFaction(this.playerFaction);
    this.mapId = save.mapId;
    this.difficulty = save.difficulty;
    this.endlessMode = save.endlessMode;
    this.bestWave = readBestWaveSync();
    setActiveMap(this.mapId);
    this.rebuildMapVisuals();
    this.refreshCitadelTexture();
    for (const st of save.scorchedTiles ?? []) {
      this.addScorchedTile(st.col, st.row, st.turnsLeft);
    }
    for (const op of save.fieldOutposts ?? []) {
      this.fieldOutposts.push({ ...op });
      const pos = this.tileToScreen(op.col, op.row);
      const container = this.add.container(pos.x, pos.y);
      const sprite = this.add.image(0, -4, 'watchtower').setDisplaySize(this.tileSize * 0.72, this.tileSize * 0.72).setTint(0x93c5fd);
      container.add(sprite);
      this.propLayer.add(container);
      this.outpostVisuals.set(op.id, { container, sprite });
    }
    this.updateDayNightVisual();

    this.classicalDoctrine = save.classicalDoctrine;
    this.ironDoctrine = save.ironDoctrine;
    this.pendingDoctrineEra = null;
    this.activeBonusCards = [...(save.activeBonusCards ?? [])];
    this.pendingBonusCards = null;
    this.pendingBonusWave = 0;
    this.lastBonusCardWave = save.lastBonusCardWave ?? 0;
    this.nextWaveEnemyHpMult = save.nextWaveEnemyHpMult ?? 1;
    this.forcedMarchTurns = save.forcedMarchTurns ?? 0;
    this.rallyCryCooldown = save.rallyCryCooldown ?? 0;
    this.trapsTriggeredThisBattle = save.trapsTriggered ?? 0;
    this.villagesCapturedThisBattle = save.villagesCaptured ?? 0;
    this.sessionUnlockedAchievements = [];
    this.pendingRuinDiscovery = null;
    this.kills = save.kills;
    this.outcome = null;
    this.nextEntityId = Math.max(save.nextEntityId, 100);
    this.enemySpeedMultiplier = save.enemySpeedMultiplier;
    this.units = save.units.map((u) => ({ ...u }));
    this.towers = save.towers.map((t) => ({
      ...t,
      garrisonedUnit: t.garrisonedUnit ? { ...t.garrisonedUnit } : null,
    }));
    this.barracks = (save.barracks ?? []).map((b) => ({ ...b }));
    this.tombstones = (save.tombstones ?? []).map((ts) => ({ ...ts }));
    this.brokenBridges = (save.brokenBridges ?? []).map((bb) => ({ ...bb }));
    for (const bb of this.brokenBridges) {
      setMapTerrainAt(bb.col, bb.row, 'water');
    }
    this.barricades = save.barricades.map((b) => ({ ...b }));
    this.barrels = save.barrels.map((b) => ({ ...b }));
    this.wonder = save.wonder ? { ...save.wonder } : null;
    this.wonderBuiltThisBattle = Boolean(save.wonderBuilt) || this.wonder !== null;
    this.relics = (save.relics ?? []).map((r) => ({ ...r }));
    this.spikeTraps = (save.spikeTraps ?? []).map((st) => ({ ...st }));
    this.capturePoints =
      save.capturePoints && save.capturePoints.length > 0
        ? save.capturePoints.map((cp) => ({ ...cp }))
        : getActiveCapturePointSpecs().map((cp, idx) => ({
            id: `cp_${idx + 1}`,
            col: cp.col,
            row: cp.row,
            name: cp.name,
            owner: 'neutral',
          }));
    this.ancientRuins =
      save.ancientRuins && save.ancientRuins.length > 0
        ? save.ancientRuins.map((ar) => ({ ...ar }))
        : getActiveAncientRuinSpecs().map((ar, idx) => ({
            id: `ruin_${idx + 1}`,
            col: ar.col,
            row: ar.row,
            explored: false,
          }));
    this.weather = save.weather ?? 'clear';
    this.selectedUnitId = null;
    this.inspectedTowerId = null;
    this.inspectedEnemyId = null;
    this.selectedTile = null;
    this.reachableTiles = [];
    this.attackTargets = [];
    this.healTargets = [];
    this.trapPlacementMode = false;
    this.trapTargetTiles = [];
    this.activeMenu = null;
    this.undoHistory = [];
    this.busyAnimating = false;
    this.lastTerritorySig = '';
    this.lastAuraSig = '';
    this.screenState = 'playing';

    for (const cp of this.capturePoints) {
      this.createCapturePointVisual(cp);
    }
    for (const ar of this.ancientRuins) {
      this.createAncientRuinVisual(ar);
    }
    for (const st of this.spikeTraps) {
      this.createSpikeTrapVisual(st);
    }
    for (const barrel of this.barrels) {
      this.createBarrelVisual(barrel);
    }
    for (const relic of this.relics) {
      this.createRelicVisual(relic);
    }
    for (const barricade of this.barricades) {
      this.createBarricadeVisual(barricade);
    }
    for (const tower of this.towers) {
      this.createTowerVisual(tower);
    }
    if (this.wonder && this.wonder.hp > 0) {
      this.createWonderVisual(this.wonder);
    }
    if (this.enemyFortress && this.enemyFortress.hp > 0) {
      this.createEnemyFortressVisual(this.enemyFortress);
    }
    for (const bk of this.barracks) {
      this.createBarracksVisual(bk);
    }
    for (const ts of this.tombstones) {
      this.createTombstoneVisual(ts);
    }
    for (const unit of this.units) {
      this.createUnitVisual(unit);
    }

    this.layoutBoard(true);
    this.updateCitadelHpBar();
    this.redrawCitadelFlag(this.ambientTime);
    this.redrawTerritoryBorder();
    this.redrawCommanderAura();
    this.redrawHighlights();
    this.updateBgmMood();

    const waveLabel = this.endlessMode
      ? `WAVE ${this.wave} ∞`
      : `WAVE ${this.wave}/${this.targetMaxWaves}`;
    this.infoTitle = `${ERA_CONFIG[this.era].label.toUpperCase()} — TURN ${this.turn}`;
    this.infoSub = 'Battle resumed! Command your forces.';
    gameEvents.emit('banner', {
      text: `BATTLE RESUMED — ${waveLabel} (TURN ${this.turn})`,
      kind: 'wave',
    });
    this.emitHud();
    return true;
  }

  public closeMenu(): void {
    if (this.activeMenu) {
      this.activeMenu = null;
      this.selectedTile = null;
      this.redrawHighlights();
      this.emitHud();
    }
  }

  public requestRelayout(): void {
    if (this.scene.isActive()) {
      this.layoutBoard(false);
    }
  }

  private clearDynamicVisuals(): void {
    this.time.removeAllEvents();
    this.tweens.killAll();
    this.damageFlashRect?.setAlpha(0);
    this.rainGraphics?.clear();
    this.rainCleared = true;
    this.startHighlightPulseTween();

    for (const v of this.unitVisuals.values()) {
      v.container.destroy();
    }
    this.unitVisuals.clear();

    for (const tv of this.towerVisuals.values()) {
      tv.container.destroy();
    }
    this.towerVisuals.clear();

    if (this.wonderVisual) {
      this.wonderVisual.container.destroy();
      this.wonderVisual = null;
    }
    if (this.enemyFortressVisual) {
      this.enemyFortressVisual.container.destroy();
      this.enemyFortressVisual = null;
    }

    for (const bv of this.barricadeVisuals.values()) {
      bv.container.destroy();
    }
    this.barricadeVisuals.clear();

    for (const b of this.barrelVisuals.values()) {
      b.container.destroy();
    }
    this.barrelVisuals.clear();

    for (const rv of this.relicVisuals.values()) {
      rv.container.destroy();
    }
    this.relicVisuals.clear();

    for (const sv of this.spikeTrapVisuals.values()) {
      sv.container.destroy();
    }
    this.spikeTrapVisuals.clear();

    for (const cv of this.capturePointVisuals.values()) {
      cv.container.destroy();
    }
    this.capturePointVisuals.clear();

    for (const av of this.ancientRuinVisuals.values()) {
      av.container.destroy();
    }
    this.ancientRuinVisuals.clear();

    this.fxLayer.removeAll(true);
  }

  private resetMatch(beginPlaying: boolean): void {
    this.clearDynamicVisuals();
    this.clearScorchedAndOutposts();
    this.dayPhase = 'day';
    this.pendingPromotion = null;
    this.combatLog = [];
    this.dangerZoneEnabled = false;
    this.totalDamageDealt = 0;
    this.unitsLost = 0;
    this.totalGoldEarned = 0;
    this.waveCheckpoint = null;
    if (!beginPlaying) {
      this.hotseatMode = false;
      this.customRules = null;
    }
    this.updateDayNightVisual();

    const meta = getMetaBonuses();
    this.phase = 'player';
    this.turn = 1;
    this.wave = 0;
    this.citadelMaxHp = CITADEL_MAX_HP + meta.bonusCitadelHp;
    this.citadelHp = this.citadelMaxHp;
    this.gold = STARTING_GOLD + meta.bonusGold;
    this.wood = STARTING_WOOD + meta.bonusWood;
    this.era = 'bronze';
    this.classicalDoctrine = null;
    this.ironDoctrine = null;
    this.pendingDoctrineEra = null;
    this.activeBonusCards = [];
    this.pendingBonusCards = null;
    this.pendingBonusWave = 0;
    this.lastBonusCardWave = 0;
    this.nextWaveEnemyHpMult = 1;
    this.forcedMarchTurns = 0;
    this.rallyCryCooldown = 0;
    this.pendingRuinDiscovery = null;
    this.kills = 0;
    this.outcome = null;
    this.weather = 'clear';
    this.trapsTriggeredThisBattle = 0;
    this.villagesCapturedThisBattle = 0;
    this.sessionUnlockedAchievements = [];
    this.units = [];
    this.towers = [];
    this.barricades = [];
    this.barrels = [];
    this.wonder = null;
    this.wonderBuiltThisBattle = false;
    this.enemyFortress = null;
    this.relics = [];
    this.spikeTraps = [];
    this.capturePoints = [];
    this.ancientRuins = [];
    this.selectedUnitId = null;
    this.inspectedTowerId = null;
    this.inspectedEnemyId = null;
    this.selectedTile = null;
    this.reachableTiles = [];
    this.attackTargets = [];
    this.healTargets = [];
    this.trapPlacementMode = false;
    this.trapTargetTiles = [];
    this.activeMenu = null;
    this.undoHistory = [];
    this.busyAnimating = false;
    this.lastTerritorySig = '';
    this.lastAuraSig = '';
    this.screenState = beginPlaying ? 'playing' : 'title';

    this.setupNewMatchData();
    this.layoutBoard(true);
    this.updateCitadelHpBar();
    this.redrawCitadelFlag(this.ambientTime);

    if (beginPlaying) {
      if (this.gameMode === 'conquest') {
        const spawns = getActiveSpawnTiles();
        const fortPos = spawns[Math.floor(spawns.length / 2)] ?? { col: Math.floor(GRID_SIZE / 2), row: 0 };
        const ef = ENEMY_FACTIONS[this.enemyFaction];
        this.enemyFortress = {
          col: fortPos.col,
          row: fortPos.row,
          hp: ENEMY_FORTRESS_MAX_HP,
          maxHp: ENEMY_FORTRESS_MAX_HP,
          name: ef.fortressName,
        };
        this.createEnemyFortressVisual(this.enemyFortress);
        this.positionEnemyFortressVisual();
      }
      this.spawnNextWave(true);
      const stageCfg = this.campaignStage ? getCampaignStageConfig(this.campaignStage) : null;
      this.infoTitle = stageCfg
        ? `STAGE ${stageCfg.stage}: ${stageCfg.name.toUpperCase()} — BRONZE AGE`
        : `${PLAYER_FACTIONS[this.playerFaction].name.toUpperCase()} — BRONZE AGE`;
      this.infoSub = `${PLAYER_FACTIONS[this.playerFaction].passiveShort}. Capture Villages (+15G/T) & explore Ancient Ruins!`;
      this.saveBattleState();
      this.emitCommanderCallout(
        stageCfg
          ? `${stageCfg.name}! Hold the line and defend the Citadel!`
          : 'Form ranks! Hold the line and defend the Citadel!',
        'normal'
      );
    }
    this.redrawTerritoryBorder();
    this.redrawCommanderAura();
    this.redrawHighlights();
    this.updateBgmMood();
    this.emitHud();
  }

  private setupNewMatchData(): void {
    this.commanderDeaths = 0;
    this.commanderLastLevel = 1;
    this.commanderLastXp = 0;
    this.killsThisTurn = 0;
    this.towersBuiltCount = 0;
    this.inspectedEnemyId = null;
    let tutDone = false;
    try {
      tutDone = window.localStorage?.getItem('citadel_tutorial_done_v1') === '1';
    } catch {
      tutDone = true;
    }
    this.tutorialStep = tutDone ? 0 : 1;
    this.hasInitialCameraFocus = false;
    restoreActiveMapTerrain();
    for (const v of this.tombstoneVisuals.values()) v.container.destroy();
    this.tombstoneVisuals.clear();
    this.tombstones = [];
    this.brokenBridges = [];
    for (const v of this.barracksVisuals.values()) v.container.destroy();
    this.barracksVisuals.clear();
    this.barracks = [];

    // Spawn capturable Enemy Forward Camps on larger maps (14x14..30x30)
    for (const ec of getActiveMap().enemyCamps ?? []) {
      const b: BarracksData = {
        id: `barracks_${this.nextEntityId++}`,
        col: ec.col,
        row: ec.row,
        hp: BARRACKS_MAX_HP,
        maxHp: BARRACKS_MAX_HP,
        owner: 'enemy',
        name: 'Enemy War Camp',
      };
      this.barracks.push(b);
      this.createBarracksVisual(b);
    }
    // Interactive Map Objectives: 2 Neutral Villages/Gold Mines + 2 Ancient Ruins
    for (const spec of getActiveCapturePointSpecs()) {
      const cp: CapturePointData = {
        id: `cp_${this.nextEntityId++}`,
        col: spec.col,
        row: spec.row,
        name: spec.name,
        owner: 'neutral',
        resourceKind: spec.resourceKind ?? 'gold',
      };
      this.capturePoints.push(cp);
      this.createCapturePointVisual(cp);
    }

    for (const pos of getActiveAncientRuinSpecs()) {
      const ruin: AncientRuinData = {
        id: `ruin_${this.nextEntityId++}`,
        col: pos.col,
        row: pos.row,
        explored: false,
      };
      this.ancientRuins.push(ruin);
      this.createAncientRuinVisual(ruin);
    }

    for (const bp of getActiveInitialBarrels()) {
      const barrel: BarrelData = {
        id: `barrel_${this.nextEntityId++}`,
        col: bp.col,
        row: bp.row,
        hp: 10,
        maxHp: 10,
        lootType: bp.lootType,
        lootAmount: bp.lootAmount,
      };
      this.barrels.push(barrel);
      this.createBarrelVisual(barrel);
    }

    // Spawn starting units relative to CITADEL_POS so all map sizes (10x10..30x30) work seamlessly
    const startSlots: Array<{ kind: PlayerUnitKind; dc: number; dr: number }> = [
      { kind: 'commander', dc: -1, dr: 0 },
      { kind: 'hoplite', dc: 0, dr: -1 },
      { kind: 'archer', dc: 1, dr: -1 },
    ];
    for (const sp of startSlots) {
      const sc = Math.max(0, Math.min(GRID_SIZE - 1, CITADEL_POS.col + sp.dc));
      const sr = Math.max(0, Math.min(GRID_SIZE - 1, CITADEL_POS.row + sp.dr));
      this.spawnPlayerUnit(sp.kind, sc, sr, false);
    }

    // Live title-screen preview enemies
    if (this.screenState === 'title') {
      for (const pe of getActiveMap().previewEnemyTiles) {
        this.spawnEnemyUnit('raider', pe.col, pe.row, 0, 0);
      }
    }
  }

  private rebuildMapVisuals(): void {
    if (!this.terrainLayer) return;
    this.terrainLayer.removeAll(true);
    this.tileBaseImages = [];
    this.tileFeatureImages = [];
    this.resourceVisuals = [];
    this.spawnMarkers = [];
    this.waterTiles = [];
    this.buildTerrainVisuals();
    this.buildResourceVisuals();
    this.lastLayoutSig = '';
    this.hasInitialCameraFocus = false;
  }

  private buildTerrainVisuals(): void {
    this.tileBaseImages = [];
    this.tileFeatureImages = [];
    this.spawnMarkers = [];
    this.waterTiles = [];
    const biome = getActiveMap().biome;

    const groundKey =
      biome === 'desert'
        ? 'tile_sand'
        : biome === 'volcanic'
          ? 'tile_volcanic'
          : biome === 'highland'
            ? 'tile_highland'
            : 'tile_grass';

    for (let row = 0; row < GRID_SIZE; row++) {
      const rowArr: Phaser.GameObjects.Image[] = [];
      for (let col = 0; col < GRID_SIZE; col++) {
        const terrain = getTerrainAt(col, row);
        if (terrain === 'water') {
          this.waterTiles.push({ col, row });
        }
        const baseKey =
          terrain === 'road'
            ? 'tile_road'
            : terrain === 'water'
              ? 'tile_water'
              : terrain === 'bridge'
                ? 'tile_bridge'
                : groundKey;
        const img = this.add.image(0, 0, baseKey).setOrigin(0.5);

        // Biome-specific organic visual tinting (deterministic micro-variation reduces tiling on large maps)
        const organicHash = (col * 31 + row * 17 + col * row * 7) % 5;
        if (terrain === 'grass' || terrain === 'forest' || terrain === 'hills') {
          if (biome === 'forest') {
            img.setTint(organicHash === 0 ? 0xc6e2be : organicHash === 2 ? 0xd2ebcb : 0xdbf0d5);
          } else if (biome === 'grassland') {
            img.setTint(organicHash === 0 ? 0xebeedf : organicHash === 2 ? 0xf5f7ec : 0xffffff);
          } else if (biome === 'desert') {
            img.setTint(organicHash === 0 ? 0xf2e4c4 : organicHash === 2 ? 0xfaefd6 : 0xffffff);
          } else if (biome === 'highland') {
            img.setTint(organicHash === 0 ? 0xe4edf7 : organicHash === 2 ? 0xf1f6fc : 0xffffff);
          } else if (biome === 'volcanic') {
            img.setTint(organicHash === 0 ? 0xdfd3ce : organicHash === 2 ? 0xeee4e0 : 0xffffff);
          }
        } else if (terrain === 'road') {
          if (biome === 'desert') {
            img.setTint((col + row) % 2 === 1 ? 0xf5d6a1 : 0xedd097);
          } else if (biome === 'volcanic') {
            img.setTint((col + row) % 2 === 1 ? 0x8f827c : 0x7d716b);
          } else if (biome === 'highland') {
            img.setTint((col + row) % 2 === 1 ? 0xdbe5f0 : 0xcdd8e6);
          } else if ((col + row) % 2 === 1) {
            img.setTint(0xf7f1e3);
          }
        } else if (terrain === 'water' && biome === 'desert') {
          img.setTint(0x67e8f9);
        }

        this.terrainLayer.add(img);
        rowArr.push(img);

        if (terrain === 'forest') {
          const propKey = biome === 'desert' ? 'prop_palm' : 'prop_forest';
          const prop = this.add.image(0, 0, propKey).setOrigin(0.5, 0.56);
          if (biome === 'highland') {
            prop.setTint(0xc7e2d4);
          } else if (biome === 'volcanic') {
            prop.setTint(0x9e8c82);
          }
          this.terrainLayer.add(prop);
          this.tileFeatureImages.push({ col, row, img: prop });
        } else if (terrain === 'hills') {
          const prop = this.add.image(0, 0, 'prop_hills').setOrigin(0.5, 0.54);
          if (biome === 'highland') {
            prop.setTint(0xe2eef8);
          } else if (biome === 'desert') {
            prop.setTint(0xf5cf86);
          } else if (biome === 'volcanic') {
            prop.setTint(0x8c7065);
          }
          this.terrainLayer.add(prop);
          this.tileFeatureImages.push({ col, row, img: prop });
        }
      }
      this.tileBaseImages.push(rowArr);
    }

    for (const sp of getActiveSpawnMarkerTiles()) {
      const g = this.add.graphics();
      this.terrainLayer.add(g);
      this.spawnMarkers.push(g);
      g.setData('col', sp.col);
      g.setData('row', sp.row);
    }
  }

  private buildResourceVisuals(): void {
    this.resourceVisuals = [];
    for (const rt of getActiveResourceTiles()) {
      const container = this.add.container(0, 0);
      const sprite = this.add.image(0, 0, 'lumber_camp').setOrigin(0.5, 0.55);
      const isWood = rt.kind === 'wood';
      const tagBg = this.add
        .rectangle(0, 0, 34, 13, isWood ? 0x244021 : 0x4d3810, 0.92)
        .setOrigin(0.5);
      tagBg.setStrokeStyle(1, isWood ? 0x86efac : 0xfde047, 0.95);
      const tagText = this.add
        .text(0, 0, isWood ? '+10W' : '+10G', {
          fontFamily: 'Silkscreen, monospace',
          fontSize: '9px',
          fontStyle: 'bold',
          color: isWood ? '#bbf7d0' : '#fef08a',
        })
        .setOrigin(0.5);

      container.add([sprite, tagBg, tagText]);
      this.terrainLayer.add(container);
      this.resourceVisuals.push({ col: rt.col, row: rt.row, container, sprite, tagBg, tagText });
    }
  }

  private buildCitadelVisual(): void {
    this.citadelContainer = this.add.container(0, 0);
    const citKey = this.textures.exists(`citadel_${this.playerFaction}`)
      ? `citadel_${this.playerFaction}`
      : 'citadel';
    this.citadelSprite = this.add.image(0, 0, citKey).setOrigin(0.5, 0.6);
    this.citadelFlagGfx = this.add.graphics();
    this.citadelHpBg = this.add.rectangle(0, 0, 48, 7, 0x1c120d).setOrigin(0.5);
    this.citadelHpBg.setStrokeStyle(1, 0xd4af63);
    this.citadelHpFill = this.add.rectangle(0, 0, 46, 5, 0x4caf50).setOrigin(0, 0.5);

    this.citadelContainer.add([this.citadelSprite, this.citadelFlagGfx, this.citadelHpBg, this.citadelHpFill]);
    this.propLayer.add(this.citadelContainer);
    this.redrawCitadelFlag(0);
  }

  private redrawCitadelFlag(waveTime = 0): void {
    if (!this.citadelFlagGfx) return;
    const fac = PLAYER_FACTIONS[this.playerFaction];
    const poleX = this.tileSize * 0.24;
    const poleTopY = -this.tileSize * 0.68;
    const poleBotY = -this.tileSize * 0.34;
    const flagW = Math.max(10, this.tileSize * 0.3);
    const flagH = Math.max(7, this.tileSize * 0.19);
    const midWave = Math.sin(waveTime * 4.8) * Math.max(1.2, flagH * 0.18);
    const tipWave = Math.sin(waveTime * 4.8 - 1.2) * Math.max(1.8, flagH * 0.26);

    this.citadelFlagGfx.clear();
    // Flagpole
    this.citadelFlagGfx.lineStyle(2, 0xe5d3b3, 1);
    this.citadelFlagGfx.lineBetween(poleX, poleBotY, poleX, poleTopY);
    // Waving pennant banner in faction primary colour with secondary trim
    this.citadelFlagGfx.fillStyle(fac.primaryColor, 1);
    this.citadelFlagGfx.lineStyle(1.5, fac.secondaryColor, 1);
    this.citadelFlagGfx.beginPath();
    this.citadelFlagGfx.moveTo(poleX + 1, poleTopY);
    this.citadelFlagGfx.lineTo(poleX + 1 + flagW * 0.52, poleTopY + flagH * 0.14 + midWave);
    this.citadelFlagGfx.lineTo(poleX + 1 + flagW, poleTopY + flagH * 0.38 + tipWave);
    this.citadelFlagGfx.lineTo(poleX + 1 + flagW * 0.52, poleTopY + flagH * 0.78 + midWave);
    this.citadelFlagGfx.lineTo(poleX + 1, poleTopY + flagH);
    this.citadelFlagGfx.closePath();
    this.citadelFlagGfx.fillPath();
    this.citadelFlagGfx.strokePath();
  }

  private createBarrelVisual(barrel: BarrelData): void {
    const container = this.add.container(0, 0);
    const shadow = this.add.ellipse(0, 8, 28, 12, 0x000000, 0.35);
    const sprite = this.add.image(0, 0, 'barrel').setOrigin(0.5, 0.58);
    const glint = this.add.circle(6, -6, 3, 0xffdf6b, 0.9);
    this.tweens.add({
      targets: glint,
      alpha: 0.2,
      scale: 1.4,
      duration: 850,
      yoyo: true,
      repeat: -1,
    });
    container.add([shadow, sprite, glint]);
    this.propLayer.add(container);
    this.barrelVisuals.set(barrel.id, { container, shadow, sprite, glint });
  }

  private createTowerVisual(tower: TowerData): void {
    const container = this.add.container(0, 0);
    const shadow = this.add.ellipse(0, 12, 32, 13, 0x000000, 0.4);
    const bp = TOWER_BLUEPRINTS[tower.kind];
    const sprite = this.add.image(0, 0, bp.textureKey).setOrigin(0.5, 0.65);

    const hpBg = this.add.rectangle(0, -26, 34, 6, 0x1a1410).setOrigin(0.5);
    hpBg.setStrokeStyle(1, 0x000000);
    const hpFill = this.add.rectangle(-16, -26, 32, 4, 0x38bdf8).setOrigin(0, 0.5);

    const badge = this.add
      .text(14, -26, '', {
        fontFamily: 'Silkscreen, monospace',
        fontSize: '10px',
        color: '#fde047',
        stroke: '#1a120b',
        strokeThickness: 3,
      })
      .setOrigin(0.5);

    let torchGlow: Phaser.GameObjects.Arc | undefined;
    let torchFlame: Phaser.GameObjects.Arc | undefined;
    let torchPhase: number | undefined;
    const children: Phaser.GameObjects.GameObject[] = [shadow, sprite];
    if (tower.kind === 'watchtower') {
      torchGlow = this.add.circle(0, -14, 10, 0xf97316, 0.34);
      torchFlame = this.add.circle(0, -14, 3, 0xfef08a, 0.92);
      torchPhase = (tower.col * 1.7 + tower.row * 2.3) % (Math.PI * 2);
      children.push(torchGlow, torchFlame);
    }
    children.push(hpBg, hpFill, badge);

    container.add(children);
    this.propLayer.add(container);
    this.towerVisuals.set(tower.id, {
      container,
      shadow,
      sprite,
      hpBg,
      hpFill,
      badge,
      torchGlow,
      torchFlame,
      torchPhase,
    });
    this.positionTowerVisual(tower);
  }

  private positionTowerVisual(tower: TowerData): void {
    const tv = this.towerVisuals.get(tower.id);
    if (!tv) return;
    const pos = this.tileToScreen(tower.col, tower.row);
    const hillLift = getTerrainAt(tower.col, tower.row) === 'hills' ? -this.tileSize * 0.08 : 0;
    tv.container.setPosition(pos.x, pos.y + hillLift);

    const scale = tower.kind === 'catapult' ? 1.02 : 0.96;
    tv.sprite.setDisplaySize(this.tileSize * scale, this.tileSize * scale);
    tv.shadow.setPosition(0, this.tileSize * 0.25).setSize(this.tileSize * 0.64, this.tileSize * 0.24);

    if (tv.torchGlow && tv.torchFlame) {
      const tx = this.tileSize * 0.14;
      const ty = -this.tileSize * 0.32;
      tv.torchGlow.setPosition(tx, ty).setRadius(Math.max(5, this.tileSize * 0.22));
      tv.torchFlame.setPosition(tx, ty).setRadius(Math.max(2, this.tileSize * 0.065));
    }

    const barW = Math.max(20, Math.round(this.tileSize * 0.68));
    const barH = Math.max(4, Math.round(this.tileSize * 0.12));
    const barY = -this.tileSize * 0.48;
    tv.hpBg.setPosition(0, barY).setSize(barW + 2, barH);
    tv.hpFill.setPosition(-barW / 2, barY);
    tv.badge.setPosition(barW / 2 + Math.max(4, this.tileSize * 0.11), barY);
    tv.badge.setFontSize(`${Math.max(8, Math.round(this.tileSize * 0.2))}px`);
    this.refreshTowerVisual(tower);
  }

  private refreshTowerVisual(tower: TowerData): void {
    const tv = this.towerVisuals.get(tower.id);
    if (!tv) return;
    const barW = Math.max(20, Math.round(this.tileSize * 0.68));
    const barInnerH = Math.max(2, Math.round(this.tileSize * 0.12) - 2);
    const ratio = Phaser.Math.Clamp(tower.hp / tower.maxHp, 0, 1);
    tv.hpFill.setSize(Math.max(1, barW * ratio), barInnerH);
    tv.hpFill.setFillStyle(ratio > 0.4 ? 0x38bdf8 : 0xfbbf24);
    const lv = tower.level ?? 1;
    const stars = lv >= 3 ? '★★' : lv === 2 ? '★' : tower.upgraded ? '★' : '';
    const garTag = tower.garrisonedUnit ? '🛡' : '';
    tv.badge.setText(`${garTag}${stars}`);
    const lv3Key =
      tower.kind === 'watchtower'
        ? 'watchtower_lv3'
        : tower.kind === 'ballista'
          ? 'ballista_lv3'
          : 'catapult_lv3';
    const targetTex = lv >= 3 && this.textures.exists(lv3Key) ? lv3Key : TOWER_BLUEPRINTS[tower.kind].textureKey;
    if (tv.sprite.texture.key !== targetTex && this.textures.exists(targetTex)) {
      tv.sprite.setTexture(targetTex);
      tv.sprite.setDisplaySize(this.tileSize * 0.94, this.tileSize * 0.94);
    }
  }

  private createWonderVisual(wonder: WonderData): void {
    if (this.wonderVisual) {
      this.wonderVisual.container.destroy();
      this.wonderVisual = null;
    }
    const container = this.add.container(0, 0);
    const shadow = this.add.ellipse(0, 14, 38, 15, 0x000000, 0.44);
    const auraRing = this.add.ellipse(0, 12, 44, 18, 0xfacc15, 0.2);
    auraRing.setStrokeStyle(2, 0xfde047, 0.85);
    this.tweens.add({
      targets: auraRing,
      alpha: 0.45,
      scaleX: 1.08,
      scaleY: 1.08,
      duration: 1100,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    const wonderKey = this.textures.exists(`wonder_${this.playerFaction}`)
      ? `wonder_${this.playerFaction}`
      : 'great_wonder';
    const sprite = this.add.image(0, 0, wonderKey).setOrigin(0.5, 0.62);
    const hpBg = this.add.rectangle(0, -30, 42, 7, 0x1a1410).setOrigin(0.5);
    hpBg.setStrokeStyle(1, 0xf5c542);
    const hpFill = this.add.rectangle(-20, -30, 40, 5, 0xfacc15).setOrigin(0, 0.5);

    const badge = this.add
      .text(0, -40, '★ WONDER', {
        fontFamily: 'Silkscreen, monospace',
        fontSize: '9px',
        fontStyle: 'bold',
        color: '#fef08a',
        stroke: '#1a120b',
        strokeThickness: 3,
      })
      .setOrigin(0.5);

    container.add([shadow, auraRing, sprite, hpBg, hpFill, badge]);
    this.propLayer.add(container);
    this.wonderVisual = { container, shadow, auraRing, sprite, hpBg, hpFill, badge };
    this.positionWonderVisual(wonder);
  }

  private positionWonderVisual(wonder: WonderData): void {
    const wv = this.wonderVisual;
    if (!wv) return;
    const pos = this.tileToScreen(wonder.col, wonder.row);
    const hillLift = getTerrainAt(wonder.col, wonder.row) === 'hills' ? -this.tileSize * 0.08 : 0;
    wv.container.setPosition(pos.x, pos.y + hillLift);

    wv.sprite.setDisplaySize(this.tileSize * 1.18, this.tileSize * 1.18);
    wv.shadow.setPosition(0, this.tileSize * 0.26).setSize(this.tileSize * 0.82, this.tileSize * 0.28);
    wv.auraRing.setPosition(0, this.tileSize * 0.24).setSize(this.tileSize * 0.92, this.tileSize * 0.34);

    const barW = Math.max(26, Math.round(this.tileSize * 0.82));
    const barH = Math.max(5, Math.round(this.tileSize * 0.13));
    const barY = -this.tileSize * 0.54;
    wv.hpBg.setPosition(0, barY).setSize(barW + 2, barH);
    wv.hpFill.setPosition(-barW / 2, barY);
    wv.badge.setPosition(0, barY - Math.max(8, Math.round(this.tileSize * 0.2)));
    wv.badge.setFontSize(`${Math.max(7, Math.round(this.tileSize * 0.18))}px`);
    this.refreshWonderVisual(wonder);
  }

  private refreshWonderVisual(wonder: WonderData): void {
    const wv = this.wonderVisual;
    if (!wv) return;
    const barW = Math.max(26, Math.round(this.tileSize * 0.82));
    const barInnerH = Math.max(3, Math.round(this.tileSize * 0.13) - 2);
    const ratio = Phaser.Math.Clamp(wonder.hp / wonder.maxHp, 0, 1);
    wv.hpFill.setSize(Math.max(1, barW * ratio), barInnerH);
    wv.hpFill.setFillStyle(ratio > 0.35 ? 0xfacc15 : 0xf97316);
  }

  private createRelicVisual(relic: RelicData): void {
    const container = this.add.container(0, 0);
    const halo = this.add.circle(0, 2, 18, 0xfacc15, 0.24);
    halo.setStrokeStyle(2, 0xfef08a, 0.8);
    this.tweens.add({
      targets: halo,
      scale: 1.28,
      alpha: 0.08,
      duration: 950,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
    const shadow = this.add.ellipse(0, 10, 28, 11, 0x000000, 0.36);
    const sprite = this.add.image(0, 0, 'relic_chest').setOrigin(0.5, 0.58);
    const glint = this.add.circle(7, -8, 3.5, 0xfef08a, 0.95);
    this.tweens.add({
      targets: glint,
      alpha: 0.15,
      scale: 1.6,
      duration: 720,
      yoyo: true,
      repeat: -1,
    });
    container.add([halo, shadow, sprite, glint]);
    this.propLayer.add(container);
    this.relicVisuals.set(relic.id, { container, halo, shadow, sprite, glint });
    this.positionRelicVisual(relic);
  }

  private positionRelicVisual(relic: RelicData): void {
    const rv = this.relicVisuals.get(relic.id);
    if (!rv) return;
    const pos = this.tileToScreen(relic.col, relic.row);
    const hillLift = getTerrainAt(relic.col, relic.row) === 'hills' ? -this.tileSize * 0.06 : 0;
    rv.container.setPosition(pos.x, pos.y + hillLift);
    rv.halo.setRadius(Math.max(12, this.tileSize * 0.34));
    rv.sprite.setDisplaySize(this.tileSize * 0.72, this.tileSize * 0.72);
    rv.shadow.setPosition(0, this.tileSize * 0.22).setSize(this.tileSize * 0.54, this.tileSize * 0.2);
    rv.glint.setPosition(this.tileSize * 0.14, -this.tileSize * 0.16);
  }

  private createSpikeTrapVisual(trap: SpikeTrapData): void {
    const container = this.add.container(0, 0);
    const ring = this.add.rectangle(0, 0, 34, 34, 0xf59e0b, 0.12).setOrigin(0.5);
    ring.setStrokeStyle(1.5, 0xfbbf24, 0.55);
    const sprite = this.add.image(0, 0, 'spike_trap').setOrigin(0.5, 0.52).setAlpha(0.76);
    container.add([ring, sprite]);
    this.propLayer.add(container);
    this.spikeTrapVisuals.set(trap.id, { container, sprite, ring });
    this.positionSpikeTrapVisual(trap);
  }

  private positionSpikeTrapVisual(trap: SpikeTrapData): void {
    const sv = this.spikeTrapVisuals.get(trap.id);
    if (!sv) return;
    const pos = this.tileToScreen(trap.col, trap.row);
    sv.container.setPosition(pos.x, pos.y);
    sv.ring.setSize(this.tileSize * 0.82, this.tileSize * 0.82);
    sv.sprite.setDisplaySize(this.tileSize * 0.74, this.tileSize * 0.74);
  }

  private createCapturePointVisual(cp: CapturePointData): void {
    const isWood = cp.resourceKind === 'wood';
    const container = this.add.container(0, 0);
    const ring = this.add.ellipse(0, 8, 38, 16, isWood ? 0x22c55e : 0x94a3b8, 0.28);
    ring.setStrokeStyle(2, isWood ? 0x86efac : 0xe2e8f0, 0.85);
    const sprite = this.add
      .image(0, 0, isWood ? 'lumber_mill' : 'village_mine')
      .setOrigin(0.5, 0.58);
    const tagBg = this.add.rectangle(0, 16, 38, 13, 0x262626, 0.92).setOrigin(0.5);
    tagBg.setStrokeStyle(1, isWood ? 0x86efac : 0xcbd5e1, 0.9);
    const tagText = this.add
      .text(0, 16, isWood ? 'MILL' : 'MINE', {
        fontFamily: 'Silkscreen, monospace',
        fontSize: '9px',
        fontStyle: 'bold',
        color: isWood ? '#bbf7d0' : '#e2e8f0',
      })
      .setOrigin(0.5);
    container.add([ring, sprite, tagBg, tagText]);
    this.propLayer.add(container);
    this.tweens.add({
      targets: ring,
      alpha: { from: 0.25, to: 0.55 },
      duration: 1200,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
    this.capturePointVisuals.set(cp.id, { container, ring, sprite, tagBg, tagText });
    this.positionCapturePointVisual(cp);
  }

  private positionCapturePointVisual(cp: CapturePointData): void {
    const cv = this.capturePointVisuals.get(cp.id);
    if (!cv) return;
    const pos = this.tileToScreen(cp.col, cp.row);
    const hillLift = getTerrainAt(cp.col, cp.row) === 'hills' ? -this.tileSize * 0.06 : 0;
    cv.container.setPosition(pos.x, pos.y + hillLift);
    cv.ring.setPosition(0, this.tileSize * 0.22).setSize(this.tileSize * 0.86, this.tileSize * 0.3);
    cv.sprite.setDisplaySize(this.tileSize * 0.78, this.tileSize * 0.78);
    const tagW = Math.max(30, Math.round(this.tileSize * 0.84));
    const tagH = Math.max(11, Math.round(this.tileSize * 0.26));
    cv.tagBg.setPosition(0, this.tileSize * 0.36).setSize(tagW, tagH);
    cv.tagText.setPosition(0, this.tileSize * 0.36);
    cv.tagText.setFontSize(`${Math.max(7, Math.round(this.tileSize * 0.19))}px`);
    this.refreshCapturePointVisual(cp);
  }

  private refreshCapturePointVisual(cp: CapturePointData): void {
    const cv = this.capturePointVisuals.get(cp.id);
    if (!cv) return;
    const isWood = cp.resourceKind === 'wood';
    if (cp.owner === 'player') {
      const fac = PLAYER_FACTIONS[this.playerFaction];
      cv.ring.setFillStyle(isWood ? 0x16a34a : fac.primaryColor, 0.42);
      cv.ring.setStrokeStyle(2.5, isWood ? 0x86efac : fac.secondaryColor, 0.98);
      cv.tagBg.setFillStyle(isWood ? 0x14532d : fac.primaryColor, 0.95);
      cv.tagBg.setStrokeStyle(1, isWood ? 0x86efac : fac.secondaryColor, 1);
      cv.tagText.setText(isWood ? '+15W' : '+15G');
      cv.tagText.setColor(isWood ? '#86efac' : '#fef08a');
    } else {
      cv.ring.setFillStyle(isWood ? 0x22c55e : 0x94a3b8, 0.24);
      cv.ring.setStrokeStyle(2, isWood ? 0x86efac : 0xe2e8f0, 0.8);
      cv.tagBg.setFillStyle(isWood ? 0x143322 : 0x1f2937, 0.9);
      cv.tagBg.setStrokeStyle(1, isWood ? 0x4ade80 : 0x94a3b8, 0.85);
      cv.tagText.setText(isWood ? 'MILL' : 'MINE');
      cv.tagText.setColor(isWood ? '#bbf7d0' : '#cbd5e1');
    }
  }

  private createAncientRuinVisual(ruin: AncientRuinData): void {
    const container = this.add.container(0, 0);
    const halo = this.add.circle(0, 2, 18, 0x22d3ee, 0.22);
    halo.setStrokeStyle(2, 0x67e8f9, 0.85);
    this.tweens.add({
      targets: halo,
      scale: 1.24,
      alpha: 0.08,
      duration: 1050,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
    const sprite = this.add.image(0, 0, 'ancient_ruins').setOrigin(0.5, 0.58);
    container.add([halo, sprite]);
    this.propLayer.add(container);
    this.ancientRuinVisuals.set(ruin.id, { container, halo, sprite });
    this.positionAncientRuinVisual(ruin);
  }

  private positionAncientRuinVisual(ruin: AncientRuinData): void {
    const av = this.ancientRuinVisuals.get(ruin.id);
    if (!av) return;
    const pos = this.tileToScreen(ruin.col, ruin.row);
    av.container.setPosition(pos.x, pos.y);
    av.halo.setRadius(Math.max(10, this.tileSize * 0.36));
    av.sprite.setDisplaySize(this.tileSize * 0.82, this.tileSize * 0.82);
    this.refreshAncientRuinVisual(ruin);
  }

  private refreshAncientRuinVisual(ruin: AncientRuinData): void {
    const av = this.ancientRuinVisuals.get(ruin.id);
    if (!av) return;
    if (ruin.explored) {
      av.halo.setVisible(false);
      av.sprite.setAlpha(0.45);
      av.sprite.setTint(0x9ca3af);
    } else {
      av.halo.setVisible(true);
      av.sprite.setAlpha(1);
      av.sprite.clearTint();
    }
  }

  private createEnemyFortressVisual(fort: EnemyFortressData): void {
    if (this.enemyFortressVisual) {
      this.enemyFortressVisual.container.destroy();
      this.enemyFortressVisual = null;
    }
    const container = this.add.container(0, 0);
    const sprite = this.add.image(0, 0, 'enemy_fortress').setOrigin(0.5, 0.56);
    const hpBg = this.add.rectangle(0, -34, 42, 6, 0x1a1410).setOrigin(0.5).setStrokeStyle(1, 0x000000);
    const hpFill = this.add.rectangle(-20, -34, 40, 4, 0xef4444).setOrigin(0, 0.5);
    const tag = this.add
      .text(0, -44, '⚔ FORTRESS', {
        fontFamily: 'Silkscreen, monospace',
        fontSize: '9px',
        fontStyle: 'bold',
        color: '#fca5a5',
        stroke: '#1a0f0a',
        strokeThickness: 3,
      })
      .setOrigin(0.5);
    container.add([sprite, hpBg, hpFill, tag]);
    this.propLayer.add(container);
    this.enemyFortressVisual = { container, sprite, hpBg, hpFill, tag };
    this.positionEnemyFortressVisual();
    void fort;
  }

  private positionEnemyFortressVisual(): void {
    if (!this.enemyFortress || !this.enemyFortressVisual) return;
    const pos = this.tileToScreen(this.enemyFortress.col, this.enemyFortress.row);
    const fv = this.enemyFortressVisual;
    fv.container.setPosition(pos.x, pos.y);
    fv.sprite.setDisplaySize(this.tileSize * 1.15, this.tileSize * 1.15);
    const barW = Math.max(24, Math.round(this.tileSize * 0.85));
    const barH = Math.max(4, Math.round(this.tileSize * 0.1));
    const barY = -this.tileSize * 0.64;
    fv.hpBg.setPosition(0, barY).setSize(barW + 2, barH);
    fv.hpFill.setPosition(-barW / 2, barY);
    fv.tag.setPosition(0, barY - Math.max(8, Math.round(this.tileSize * 0.18)));
    this.refreshEnemyFortressVisual();
  }

  private refreshEnemyFortressVisual(): void {
    if (!this.enemyFortress || !this.enemyFortressVisual) return;
    const barW = Math.max(24, Math.round(this.tileSize * 0.85));
    const barInnerH = Math.max(2, Math.round(this.tileSize * 0.1) - 2);
    const ratio = Phaser.Math.Clamp(this.enemyFortress.hp / this.enemyFortress.maxHp, 0, 1);
    this.enemyFortressVisual.hpFill.setSize(Math.max(1, barW * ratio), barInnerH);
  }

  private createBarricadeVisual(barricade: BarricadeData): void {
    const container = this.add.container(0, 0);
    const shadow = this.add.ellipse(0, 10, 30, 12, 0x000000, 0.38);
    const tex = (barricade.level ?? 1) >= 2 ? 'stone_gate' : 'wooden_barricade';
    const sprite = this.add.image(0, 0, tex).setOrigin(0.5, 0.56);

    const hpBg = this.add.rectangle(0, -22, 32, 5, 0x1a1410).setOrigin(0.5);
    hpBg.setStrokeStyle(1, 0x000000);
    const hpFill = this.add.rectangle(-15, -22, 30, 3, 0xd97706).setOrigin(0, 0.5);

    container.add([shadow, sprite, hpBg, hpFill]);
    this.propLayer.add(container);
    this.barricadeVisuals.set(barricade.id, { container, shadow, sprite, hpBg, hpFill });
    this.positionBarricadeVisual(barricade);
  }

  private positionBarricadeVisual(barricade: BarricadeData): void {
    const bv = this.barricadeVisuals.get(barricade.id);
    if (!bv) return;
    const pos = this.tileToScreen(barricade.col, barricade.row);
    bv.container.setPosition(pos.x, pos.y);
    bv.sprite.setDisplaySize(this.tileSize * 0.9, this.tileSize * 0.9);
    bv.shadow.setPosition(0, this.tileSize * 0.22).setSize(this.tileSize * 0.64, this.tileSize * 0.22);

    const barW = Math.max(18, Math.round(this.tileSize * 0.62));
    const barH = Math.max(3, Math.round(this.tileSize * 0.09));
    const barY = -this.tileSize * 0.56;
    bv.hpBg.setPosition(0, barY).setSize(barW + 2, barH);
    bv.hpFill.setPosition(-barW / 2, barY);
    this.refreshBarricadeVisual(barricade);
  }

  private refreshBarricadeVisual(barricade: BarricadeData): void {
    const bv = this.barricadeVisuals.get(barricade.id);
    if (!bv) return;
    const barW = Math.max(18, Math.round(this.tileSize * 0.62));
    const barInnerH = Math.max(2, Math.round(this.tileSize * 0.12) - 2);
    const ratio = Phaser.Math.Clamp(barricade.hp / barricade.maxHp, 0, 1);
    bv.hpFill.setSize(Math.max(1, barW * ratio), barInnerH);
    bv.hpFill.setFillStyle(ratio > 0.4 ? 0xf59e0b : 0xef4444);
  }

  private createUnitVisual(unit: UnitData): void {
    const container = this.add.container(0, 0);
    const shadow = this.add.ellipse(0, 12, 30, 12, 0x000000, 0.38);

    const isCommander = Boolean(unit.isCommander);
    const isBoss = Boolean(unit.isBoss);
    const fac = PLAYER_FACTIONS[this.playerFaction];
    const ef = ENEMY_FACTIONS[this.enemyFaction];
    const ringFill = isCommander ? fac.primaryColor : isBoss ? 0xef4444 : unit.faction === 'player' ? fac.primaryColor : ef.primaryColor;
    const ringStroke = isCommander ? fac.secondaryColor : isBoss ? 0xfca5a5 : unit.faction === 'player' ? fac.secondaryColor : ef.primaryColor;
    const ringAlpha = isCommander || isBoss ? 0.44 : 0.36;
    const ring = this.add.ellipse(0, 12, 34, 14, ringFill, ringAlpha);
    ring.setStrokeStyle(isCommander || isBoss ? 2.5 : 2, ringStroke, 0.95);

    const texKey =
      unit.faction === 'player'
        ? getFactionUnitTextureKey(unit.kind as PlayerUnitKind, this.playerFaction)
        : getEnemyFactionTextureKey(unit.kind as EnemyUnitKind, this.enemyFaction);

    const sheetKey = `${texKey}_sheet`;
    const hasAnimSheet =
      this.unitAnimationsEnabled &&
      this.textures.exists(sheetKey) &&
      this.anims.exists(`anim_${texKey}_idle`);
    const sprite = this.add.sprite(0, 0, hasAnimSheet ? sheetKey : texKey, 0).setOrigin(0.5, 0.62);
    if (hasAnimSheet) {
      sprite.play(`anim_${texKey}_idle`);
      sprite.anims.setProgress(((this.nextEntityId % 4) * 0.25) % 1);
    }
    if (unit.faction === 'enemy' && this.enemyFaction !== 'raiders') {
      // Face enemy civilization units left/south toward the player
      sprite.setFlipX(true);
    }

    const hpBg = this.add.rectangle(0, -24, 34, 6, 0x1a1410).setOrigin(0.5);
    hpBg.setStrokeStyle(1, 0x000000);
    const hpColor = isCommander ? 0xfacc15 : unit.faction === 'player' ? 0x4ade80 : isBoss ? 0xef4444 : 0xf87171;
    const hpFill = this.add.rectangle(-16, -24, 32, 4, hpColor).setOrigin(0, 0.5);

    const badge = this.add
      .text(14, -22, '', {
        fontFamily: 'Silkscreen, monospace',
        fontSize: '10px',
        color: '#ffe082',
        stroke: '#1a120b',
        strokeThickness: 3,
      })
      .setOrigin(0.5);

    const crownGfx = this.add.graphics();
    crownGfx.setVisible(false);

    const crownBadge = this.add
      .text(0, -34, '', {
        fontFamily: 'Silkscreen, monospace',
        fontSize: '10px',
        fontStyle: 'bold',
        color: isCommander ? '#fde047' : '#ff4d4d',
        stroke: '#1a0f0a',
        strokeThickness: 3,
      })
      .setOrigin(0.5, 0.5);

    const auraPip = this.add.circle(-16, -24, 3.5, 0xfacc15, 0.95);
    auraPip.setStrokeStyle(1, 0x451a03, 1);
    auraPip.setVisible(false);

    container.add([shadow, ring, sprite, hpBg, hpFill, badge, crownGfx, crownBadge, auraPip]);
    this.unitLayer.add(container);

    // Only flying units keep a gentle vertical hover; ground units never use old artificial wobble!
    const bobTween = unit.isFlying
      ? this.tweens.add({
          targets: sprite,
          y: { from: -6, to: -13 },
          duration: 680 + (this.nextEntityId % 4) * 70,
          yoyo: true,
          repeat: -1,
          ease: 'Sine.easeInOut',
        })
      : undefined;

    this.unitVisuals.set(unit.id, {
      container,
      shadow,
      ring,
      sprite,
      baseKey: texKey,
      hpBg,
      hpFill,
      badge,
      crownGfx,
      crownBadge,
      auraPip,
      bobTween,
    });
    this.refreshUnitVisual(unit);
  }

  private spawnPlayerUnit(kind: PlayerUnitKind, col: number, row: number, playSfx: boolean): UnitData {
    const bp = PLAYER_UNIT_BLUEPRINTS[kind];
    const hasEliteLegion = this.ironDoctrine === 'elite_legion';
    const isCommander = kind === 'commander';
    const commanderMult = isCommander ? getMetaBonuses().commanderStatMult : 1;
    const baseHp = Math.round(bp.maxHp * commanderMult);
    const baseAtk = bp.atk > 0 ? Math.round(bp.atk * commanderMult) : 0;
    const maxHp = hasEliteLegion ? Math.round(baseHp * 1.25) : baseHp;
    const atk = baseAtk > 0 && hasEliteLegion ? Math.round(baseAtk * 1.25) : baseAtk;
    const persiaMoveBonus =
      this.playerFaction === 'persia' && (kind === 'archer' || kind === 'cavalry') ? 1 : 0;

    const unitName = getFactionUnitName(kind, this.playerFaction);

    const unit: UnitData = {
      id: `unit_${this.nextEntityId++}`,
      kind,
      faction: 'player',
      name: unitName,
      col,
      row,
      hp: maxHp,
      maxHp,
      atk,
      moveRange: bp.moveRange + persiaMoveBonus,
      attackRange: bp.attackRange,
      armour: bp.armour ?? 0,
      citadelDamageMult: 1,
      hasMoved: false,
      hasAttacked: false,
      atkBuff: 0,
      atkBuffTurns: 0,
      goldReward: 0,
      isCommander,
      isFlying: kind === 'sky_guardian',
      level: isCommander ? 1 : undefined,
      xp: isCommander ? 0 : undefined,
      kills: 0,
      veterancy: 0,
      burnTurns: 0,
      burnDmg: 0,
      rallyBuffTurns: 0,
    };
    this.units.push(unit);
    this.createUnitVisual(unit);
    this.positionUnitVisual(unit);
    if (playSfx) {
      gameAudio.playSfx('recruit');
      const pos = this.tileToScreen(col, row);
      this.spawnBurst(pos.x, pos.y, PLAYER_FACTIONS[this.playerFaction].secondaryColor, 12);
      this.spawnFloatingText(pos.x, pos.y - 16, `${bp.name} Ready!`, '#93c5fd');
    }
    this.refreshAllPlayerAuraVisuals();
    return unit;
  }

  private spawnEnemyUnit(
    kind: EnemyUnitKind,
    col: number,
    row: number,
    hpBonus: number,
    atkBonus: number,
    extraHpMult = 1
  ): UnitData {
    const base = ENEMY_BASE_STATS[kind];
    const diff = DIFFICULTIES[this.difficulty];
    const customHpMult = this.customRules?.enemyHpMult ?? 1;
    const customAtkMult = this.customRules?.enemyAtkMult ?? 1;
    const scaledMaxHp = Math.max(1, Math.round((base.maxHp + hpBonus) * diff.hpMult * extraHpMult * customHpMult));
    const scaledAtk = Math.max(1, Math.round((base.atk + atkBonus) * diff.atkMult * customAtkMult));
    const ef = ENEMY_FACTIONS[this.enemyFaction];
    const enemyName =
      this.enemyFaction === 'raiders'
        ? base.name
        : base.isBoss
          ? PLAYER_FACTIONS[this.enemyFaction].commanderName
          : `${ef.unitPrefix} ${base.name.replace(/^Raider\s+/i, '')}`;
    const factionArmourBonus = this.enemyFaction === 'rome' ? 0.15 : 0;
    const factionMoveBonus =
      this.enemyFaction === 'persia' && (kind === 'raider_cavalry' || kind === 'enemy_archer') ? 1 : 0;
    const unit: UnitData = {
      id: `unit_${this.nextEntityId++}`,
      kind,
      faction: 'enemy',
      name: enemyName,
      col,
      row,
      hp: scaledMaxHp,
      maxHp: scaledMaxHp,
      atk: scaledAtk,
      moveRange: base.moveRange + factionMoveBonus,
      attackRange: base.attackRange,
      armour: Math.min(0.65, base.armour + factionArmourBonus),
      citadelDamageMult: base.citadelDamageMult,
      hasMoved: false,
      hasAttacked: false,
      atkBuff: 0,
      atkBuffTurns: 0,
      goldReward: base.goldReward,
      isBoss: Boolean(base.isBoss),
      isFlying: Boolean(base.isFlying),
      burnTurns: 0,
      burnDmg: 0,
    };
    this.units.push(unit);
    this.createUnitVisual(unit);
    this.positionUnitVisual(unit);
    return unit;
  }

  public get gridOriginX(): number {
    return this.boardX;
  }

  public get gridOriginY(): number {
    return this.boardY;
  }

  private tileToScreen(col: number, row: number): { x: number; y: number } {
    return {
      x: this.gridOriginX + col * this.tileSize + this.tileSize * 0.5,
      y: this.gridOriginY + row * this.tileSize + this.tileSize * 0.5,
    };
  }

  private screenToTile(x: number, y: number): TileCoord | null {
    if (this.tileSize <= 0) return null;
    const col = Math.floor((x - this.gridOriginX) / this.tileSize);
    const row = Math.floor((y - this.gridOriginY) / this.tileSize);
    if (!isInsideGrid(col, row)) return null;
    return { col, row };
  }

  private layoutBoard(force = false): void {
    const w = this.scale.width;
    const h = this.scale.height;
    if (w <= 0 || h <= 0) return;

    this.cameras.main?.setViewport(0, 0, w, h);

    const hudLayer = document.getElementById('hud-layer');
    const hudVisible = hudLayer !== null && !hudLayer.classList.contains('hud-hidden');
    const topEl = document.getElementById('top-hud');
    const bottomStackEl = document.getElementById('bottom-stack');
    const isShortLandscape = h < 460;
    const isNarrowPortrait = w < 700 && h >= 460;

    let measuredTop = 0;
    let measuredBottom = 0;
    if (hudVisible) {
      const topRect = topEl?.getBoundingClientRect();
      if (topRect && topRect.height > 0) {
        measuredTop = Math.ceil(topRect.bottom);
      }
      const bottomRect = bottomStackEl?.getBoundingClientRect();
      if (bottomRect && bottomRect.height > 0) {
        measuredBottom = Math.ceil(h - bottomRect.top);
      }
    }

    const padY = isShortLandscape ? 4 : 6;
    const topMargin =
      measuredTop > 0
        ? measuredTop + padY
        : isShortLandscape
          ? 48
          : isNarrowPortrait
            ? 66
            : 60;
    const bottomMargin =
      measuredBottom > 0
        ? measuredBottom + padY
        : isShortLandscape
          ? 52
          : isNarrowPortrait
            ? 94
            : 76;

    this.hudTopMarginPx = topMargin;
    this.hudBottomMarginPx = bottomMargin;

    const availW = Math.max(160, w - (isNarrowPortrait ? 4 : 12));
    const availH = Math.max(160, h - topMargin - bottomMargin);

    // High-resolution base tile size capped cleanly so 10x10..30x30 maps stay crisp & lag-free
    const nextTileSize = Math.max(46, Math.min(76, Math.floor(Math.max(w, h) / Math.min(12, GRID_SIZE))));
    const boardPx = nextTileSize * GRID_SIZE;
    const nextBoardX = 0;
    const nextBoardY = 0;

    this.fitZoom = Math.min(availW / boardPx, availH / boardPx);
    this.fillZoom = Math.max(w / boardPx, h / boardPx);
    this.minZoom = this.fitZoom * 0.92;
    this.maxZoom = Math.max(this.fillZoom * 1.65, this.fitZoom * 2.8);

    const layoutSig = `${w}x${h}:${topMargin},${bottomMargin}:${nextTileSize}`;
    if (!force && layoutSig === this.lastLayoutSig) {
      this.clampCameraScroll();
      return;
    }
    this.lastLayoutSig = layoutSig;

    this.tileSize = nextTileSize;
    this.boardX = nextBoardX;
    this.boardY = nextBoardY;

    this.bgRect.setPosition(w / 2, h / 2).setSize(w * 4, h * 4);
    this.damageFlashRect?.setPosition(w / 2, h / 2).setSize(w * 4, h * 4);

    // Outer stone frame around the tactical board
    const framePad = 5;
    this.boardFrame.clear();
    this.boardFrame.fillStyle(0x2a2118, 1);
    this.boardFrame.fillRoundedRect(
      this.boardX - framePad,
      this.boardY - framePad,
      boardPx + framePad * 2,
      boardPx + framePad * 2,
      6
    );
    this.boardFrame.lineStyle(2, 0xb89352, 0.9);
    this.boardFrame.strokeRoundedRect(
      this.boardX - framePad,
      this.boardY - framePad,
      boardPx + framePad * 2,
      boardPx + framePad * 2,
      Math.min(6, framePad + 1)
    );

    // Static tactical grid lines (toggleable in Settings/Pause)
    this.gridGraphics.clear();
    if (this.showGrid) {
      this.gridGraphics.lineStyle(1, 0x000000, 0.22);
      for (let i = 0; i <= GRID_SIZE; i++) {
        const gx = this.boardX + i * this.tileSize;
        const gy = this.boardY + i * this.tileSize;
        this.gridGraphics.lineBetween(gx, this.boardY, gx, this.boardY + boardPx);
        this.gridGraphics.lineBetween(this.boardX, gy, this.boardX + boardPx, gy);
      }
    }

    // Terrain tiles
    for (let row = 0; row < GRID_SIZE; row++) {
      for (let col = 0; col < GRID_SIZE; col++) {
        const img = this.tileBaseImages[row]?.[col];
        if (!img) continue;
        const pos = this.tileToScreen(col, row);
        img.setPosition(pos.x, pos.y);
        img.setDisplaySize(this.tileSize, this.tileSize);
      }
    }

    for (const feat of this.tileFeatureImages) {
      const pos = this.tileToScreen(feat.col, feat.row);
      feat.img.setPosition(pos.x, pos.y);
      feat.img.setDisplaySize(this.tileSize * 0.92, this.tileSize * 0.92);
    }

    // Reposition Scorched Fire tiles & Field Outposts cleanly on resize / Portrait <-> Landscape
    for (const st of this.scorchedTiles) {
      const rect = this.scorchedVisuals.get(coordKey(st.col, st.row));
      if (rect) {
        const pos = this.tileToScreen(st.col, st.row);
        rect.setPosition(pos.x, pos.y);
        rect.setSize(this.tileSize * 0.88, this.tileSize * 0.88);
      }
    }
    for (const op of this.fieldOutposts) {
      const ov = this.outpostVisuals.get(op.id);
      if (ov) {
        const pos = this.tileToScreen(op.col, op.row);
        ov.container.setPosition(pos.x, pos.y);
        ov.sprite.setDisplaySize(this.tileSize * 0.72, this.tileSize * 0.72);
      }
    }

    // Resource tile overlays
    for (const rv of this.resourceVisuals) {
      const pos = this.tileToScreen(rv.col, rv.row);
      rv.container.setPosition(pos.x, pos.y);
      rv.sprite.setDisplaySize(this.tileSize * 0.56, this.tileSize * 0.56);
      rv.sprite.setPosition(-this.tileSize * 0.14, this.tileSize * 0.14);
      const tagW = Math.max(28, Math.round(this.tileSize * 0.8));
      const tagH = Math.max(11, Math.round(this.tileSize * 0.26));
      rv.tagBg.setPosition(0, this.tileSize * 0.34).setSize(tagW, tagH);
      rv.tagText.setPosition(0, this.tileSize * 0.34);
      rv.tagText.setFontSize(`${Math.max(7, Math.round(this.tileSize * 0.19))}px`);
    }

    // Spawn markers
    for (const g of this.spawnMarkers) {
      const col = g.getData('col') as number;
      const row = g.getData('row') as number;
      const pos = this.tileToScreen(col, row);
      const s = Math.max(5, this.tileSize * 0.18);
      g.clear();
      g.fillStyle(0xef4444, 0.85);
      g.fillTriangle(
        pos.x - s,
        pos.y - this.tileSize * 0.42,
        pos.x + s,
        pos.y - this.tileSize * 0.42,
        pos.x,
        pos.y - this.tileSize * 0.22
      );
    }

    // Citadel
    const cPos = this.tileToScreen(CITADEL_POS.col, CITADEL_POS.row);
    this.citadelContainer.setPosition(cPos.x, cPos.y);
    this.citadelSprite.setDisplaySize(this.tileSize * 1.24, this.tileSize * 1.24);
    const barW = Math.max(28, Math.round(this.tileSize * 0.86));
    const barH = Math.max(5, Math.round(this.tileSize * 0.13));
    this.citadelHpBg.setPosition(0, this.tileSize * 0.36).setSize(barW + 2, barH);
    this.citadelHpFill.setPosition(-barW / 2, this.tileSize * 0.36);
    this.updateCitadelHpBar();
    this.redrawCitadelFlag(this.ambientTime);
    this.redrawWaterRipples();

    // Barrels
    for (const b of this.barrels) {
      if (b.hp <= 0) continue;
      const v = this.barrelVisuals.get(b.id);
      if (!v) continue;
      const pos = this.tileToScreen(b.col, b.row);
      v.container.setPosition(pos.x, pos.y);
      v.sprite.setDisplaySize(this.tileSize * 0.66, this.tileSize * 0.66);
      v.shadow.setPosition(0, this.tileSize * 0.22).setSize(this.tileSize * 0.5, this.tileSize * 0.2);
      v.glint.setPosition(this.tileSize * 0.12, -this.tileSize * 0.14);
      v.glint.setRadius(Math.max(2, this.tileSize * 0.06));
    }

    // Capture Points
    for (const cp of this.capturePoints) {
      this.positionCapturePointVisual(cp);
    }

    // Ancient Ruins
    for (const ar of this.ancientRuins) {
      this.positionAncientRuinVisual(ar);
    }

    // Spike Traps
    for (const st of this.spikeTraps) {
      this.positionSpikeTrapVisual(st);
    }

    // Relics
    for (const r of this.relics) {
      this.positionRelicVisual(r);
    }

    // Barricades
    for (const br of this.barricades) {
      if (br.hp <= 0) continue;
      this.positionBarricadeVisual(br);
    }
    this.positionEnemyFortressVisual();

    // Towers
    for (const t of this.towers) {
      if (t.hp <= 0) continue;
      this.positionTowerVisual(t);
    }

    // Great Wonder
    if (this.wonder && this.wonder.hp > 0) {
      this.positionWonderVisual(this.wonder);
    }

    // Units
    for (const u of this.units) {
      if (u.hp <= 0) continue;
      this.positionUnitVisual(u);
    }

    // Tombstones & Forward Barracks / Enemy Camps
    for (const ts of this.tombstones) {
      this.positionTombstoneVisual(ts);
    }
    for (const bk of this.barracks) {
      if (bk.hp > 0) this.positionBarracksVisual(bk);
    }

    this.redrawTerritoryBorder();
    this.redrawCommanderAura();
    this.redrawHighlights();
    this.redrawFogOfWar();
    this.syncCameraAfterLayout();
  }

  private createTombstoneVisual(ts: TombstoneData): void {
    const container = this.add.container(0, 0);
    const mist = this.add.ellipse(0, 8, 34, 14, 0xa855f7, 0.28);
    mist.setStrokeStyle(1.5, 0xd8b4fe, 0.75);
    const sprite = this.add.image(0, 0, 'tombstone').setOrigin(0.5, 0.56);
    container.add([mist, sprite]);
    this.propLayer.add(container);
    this.tweens.add({
      targets: mist,
      alpha: { from: 0.2, to: 0.65 },
      scaleX: { from: 0.92, to: 1.12 },
      duration: 900,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
    this.tombstoneVisuals.set(ts.id, { container, sprite });
    this.positionTombstoneVisual(ts);
  }

  private positionTombstoneVisual(ts: TombstoneData): void {
    const v = this.tombstoneVisuals.get(ts.id);
    if (!v) return;
    const pos = this.tileToScreen(ts.col, ts.row);
    v.container.setPosition(pos.x, pos.y);
    v.sprite.setDisplaySize(this.tileSize * 0.72, this.tileSize * 0.72);
  }

  private spawnTombstoneAt(col: number, row: number): void {
    if (this.tombstones.some((t) => t.col === col && t.row === row)) return;
    const ts: TombstoneData = {
      id: `tomb_${this.nextEntityId++}`,
      col,
      row,
      turnsLeft: TOMBSTONE_TURNS,
    };
    this.tombstones.push(ts);
    this.createTombstoneVisual(ts);
  }

  private createBarracksVisual(bk: BarracksData): void {
    const container = this.add.container(0, 0);
    const key = bk.owner === 'player' ? 'barracks' : 'enemy_camp';
    const sprite = this.add.image(0, 0, key).setOrigin(0.5, 0.58);
    const tag = this.add
      .text(0, 18, bk.owner === 'player' ? 'BARRACKS' : 'ENEMY CAMP', {
        fontFamily: 'Silkscreen, monospace',
        fontSize: '8px',
        color: bk.owner === 'player' ? '#93c5fd' : '#fca5a5',
        backgroundColor: '#1a1410cc',
        padding: { x: 2, y: 1 },
      })
      .setOrigin(0.5);
    container.add([sprite, tag]);
    this.propLayer.add(container);
    this.barracksVisuals.set(bk.id, { container, sprite, tag });
    this.positionBarracksVisual(bk);
  }

  private positionBarracksVisual(bk: BarracksData): void {
    const v = this.barracksVisuals.get(bk.id);
    if (!v) return;
    const pos = this.tileToScreen(bk.col, bk.row);
    v.container.setPosition(pos.x, pos.y);
    v.sprite.setDisplaySize(this.tileSize * 0.96, this.tileSize * 0.96);
    v.tag.setPosition(0, this.tileSize * 0.36);
    v.tag.setFontSize(`${Math.max(7, Math.round(this.tileSize * 0.16))}px`);
  }

  private redrawFogOfWar(): void {
    if (!this.fogGraphics) return;
    this.fogGraphics.clear();
    if (!this.fogOfWar || this.screenState !== 'playing') {
      for (const u of this.units) {
        const uv = this.unitVisuals.get(u.id);
        if (uv) uv.container.setVisible(true);
      }
      return;
    }

    const vis = new Uint8Array(GRID_SIZE * GRID_SIZE);
    const reveal = (cx: number, cy: number, r: number) => {
      for (let row = Math.max(0, cy - r); row <= Math.min(GRID_SIZE - 1, cy + r); row++) {
        for (let col = Math.max(0, cx - r); col <= Math.min(GRID_SIZE - 1, cx + r); col++) {
          if (manhattan({ col: cx, row: cy }, { col, row }) <= r) {
            vis[row * GRID_SIZE + col] = 1;
          }
        }
      }
    };

    reveal(CITADEL_POS.col, CITADEL_POS.row, 4);
    for (const u of this.units) {
      if (u.hp > 0 && u.faction === 'player') {
        const r = u.kind === 'cavalry' || u.isCommander ? 4 : 3;
        reveal(u.col, u.row, r);
      }
    }
    for (const t of this.towers) {
      if (t.hp > 0) reveal(t.col, t.row, t.range + 2);
    }
    for (const bk of this.barracks) {
      if (bk.hp > 0 && bk.owner === 'player') reveal(bk.col, bk.row, 3);
    }
    for (const cp of this.capturePoints) {
      if (cp.owner === 'player') reveal(cp.col, cp.row, 3);
    }
    for (const op of this.fieldOutposts) {
      if (op.hp > 0) reveal(op.col, op.row, 3);
    }

    this.fogGraphics.fillStyle(0x0b0a09, 0.72);
    for (let row = 0; row < GRID_SIZE; row++) {
      for (let col = 0; col < GRID_SIZE; col++) {
        if (vis[row * GRID_SIZE + col] === 0) {
          this.fogGraphics.fillRect(
            this.boardX + col * this.tileSize,
            this.boardY + row * this.tileSize,
            this.tileSize,
            this.tileSize
          );
        }
      }
    }

    for (const u of this.units) {
      if (u.hp <= 0 || u.faction !== 'enemy') continue;
      const uv = this.unitVisuals.get(u.id);
      if (uv) {
        uv.container.setVisible(vis[u.row * GRID_SIZE + u.col] === 1);
      }
    }
  }

  public getMiniMapSnapshot(): {
    size: number;
    citadel: TileCoord;
    playerUnits: TileCoord[];
    enemyUnits: TileCoord[];
    towers: TileCoord[];
    barracks: Array<{ col: number; row: number; owner: 'player' | 'enemy' }>;
    villages: Array<{ col: number; row: number; owner: string }>;
    enemyFortress: TileCoord | null;
    camRect: { x: number; y: number; w: number; h: number };
  } {
    const cam = this.cameras.main;
    const boardPx = Math.max(1, this.tileSize * GRID_SIZE);
    const z = Math.max(0.25, this.cameraZoom);
    const viewW = (cam?.width ?? 400) / z;
    const viewH = (cam?.height ?? 800) / z;
    const cx = (cam?.scrollX ?? 0) + (cam?.width ?? 400) * 0.5;
    const cy = (cam?.scrollY ?? 0) + (cam?.height ?? 800) * 0.5;
    const left = (cx - viewW * 0.5) / boardPx;
    const top = (cy - viewH * 0.5) / boardPx;

    return {
      size: GRID_SIZE,
      citadel: { ...CITADEL_POS },
      playerUnits: this.units.filter((u) => u.hp > 0 && u.faction === 'player').map((u) => ({ col: u.col, row: u.row })),
      enemyUnits: this.units
        .filter((u) => {
          if (u.hp <= 0 || u.faction !== 'enemy') return false;
          if (!this.fogOfWar) return true;
          const uv = this.unitVisuals.get(u.id);
          return uv ? uv.container.visible : true;
        })
        .map((u) => ({ col: u.col, row: u.row })),
      towers: this.towers.filter((t) => t.hp > 0).map((t) => ({ col: t.col, row: t.row })),
      barracks: this.barracks.filter((b) => b.hp > 0).map((b) => ({ col: b.col, row: b.row, owner: b.owner })),
      villages: this.capturePoints.map((c) => ({ col: c.col, row: c.row, owner: c.owner })),
      enemyFortress:
        this.enemyFortress && this.enemyFortress.hp > 0
          ? { col: this.enemyFortress.col, row: this.enemyFortress.row }
          : null,
      camRect: {
        x: Phaser.Math.Clamp(left, 0, 1),
        y: Phaser.Math.Clamp(top, 0, 1),
        w: Phaser.Math.Clamp(viewW / boardPx, 0.08, 1),
        h: Phaser.Math.Clamp(viewH / boardPx, 0.08, 1),
      },
    };
  }

  public jumpCameraToNormalized(nx: number, ny: number): void {
    const cam = this.cameras.main;
    if (!cam) return;
    const boardPx = this.tileSize * GRID_SIZE;
    cam.centerOn(Phaser.Math.Clamp(nx, 0, 1) * boardPx, Phaser.Math.Clamp(ny, 0, 1) * boardPx);
    this.clampCameraScroll();
    gameHaptics.light();
  }

  private getDefaultZoom(): { zoom: number; mode: 'fit' | 'fill' } {
    const w = this.scale.width;
    const h = this.scale.height;
    const isTallPortrait = h > w * 1.25;
    if (isTallPortrait) {
      // Fill the full portrait screen vertically so there are no black gaps & units are large and clear
      const target = Math.min(this.fillZoom, this.fitZoom * 1.85);
      return { zoom: Phaser.Math.Clamp(target, this.fitZoom, this.maxZoom), mode: 'fill' };
    }
    return { zoom: this.fitZoom, mode: 'fit' };
  }

  private syncCameraAfterLayout(): void {
    const cam = this.cameras.main;
    if (!cam) return;
    const boardPx = this.tileSize * GRID_SIZE;
    if (!this.hasInitialCameraFocus) {
      this.hasInitialCameraFocus = true;
      const def = this.getDefaultZoom();
      this.cameraZoom = def.zoom;
      this.zoomMode = def.mode;
      cam.setZoom(this.cameraZoom);
      // Focus slightly toward player's Citadel & frontline on portrait full-screen fill
      const focusY = def.mode === 'fill' ? boardPx * 0.64 : boardPx * 0.5;
      cam.centerOn(boardPx * 0.5, focusY);
      this.clampCameraScroll();
      gameEvents.emit('zoom-mode', this.zoomMode);
      return;
    }

    if (this.zoomMode === 'fit') {
      this.cameraZoom = this.fitZoom;
    } else if (this.zoomMode === 'fill') {
      this.cameraZoom = this.getDefaultZoom().zoom;
    } else {
      this.cameraZoom = Phaser.Math.Clamp(this.cameraZoom, this.minZoom, this.maxZoom);
    }
    cam.setZoom(this.cameraZoom);
    this.clampCameraScroll();
  }

  private applyCameraZoom(nextZoom: number, mode: 'fit' | 'fill' | 'custom'): 'fit' | 'fill' | 'custom' {
    const cam = this.cameras.main;
    if (!cam) return this.zoomMode;
    this.cameraZoom = Phaser.Math.Clamp(nextZoom, this.minZoom, this.maxZoom);
    if (mode === 'custom') {
      if (Math.abs(this.cameraZoom - this.fitZoom) < 0.04) {
        this.zoomMode = 'fit';
      } else {
        this.zoomMode = 'custom';
      }
    } else {
      this.zoomMode = mode;
    }
    cam.setZoom(this.cameraZoom);
    this.clampCameraScroll();
    gameEvents.emit('zoom-mode', this.zoomMode);
    return this.zoomMode;
  }

  private clampCameraScroll(): void {
    const cam = this.cameras.main;
    if (!cam || this.tileSize <= 0) return;

    const w = this.scale.width;
    const h = this.scale.height;
    const z = Math.max(0.25, this.cameraZoom);
    const boardPx = this.tileSize * GRID_SIZE;

    const viewW = w / z;
    const viewH = h / z;
    const topWorld = this.hudTopMarginPx / z;
    const bottomWorld = this.hudBottomMarginPx / z;
    const playableH = Math.max(40, viewH - topWorld - bottomWorld);

    let cx = cam.scrollX + cam.width * 0.5;
    let cy = cam.scrollY + cam.height * 0.5;

    if (boardPx <= viewW) {
      cx = boardPx * 0.5;
    } else {
      const padX = 10 / z;
      const minCx = viewW * 0.5 - padX;
      const maxCx = boardPx - viewW * 0.5 + padX;
      cx = Phaser.Math.Clamp(cx, minCx, maxCx);
    }

    if (boardPx <= playableH) {
      // Center cleanly between top HUD and bottom HUD
      cy = boardPx * 0.5 - (topWorld - bottomWorld) * 0.5;
    } else {
      const padY = 10 / z;
      const minCy = viewH * 0.5 - topWorld - padY;
      const maxCy = boardPx - viewH * 0.5 + bottomWorld + padY;
      cy = Phaser.Math.Clamp(cy, minCy, maxCy);
    }

    cam.centerOn(cx, cy);
  }

  public panCameraToTile(col: number, row: number): void {
    const cam = this.cameras.main;
    if (!cam) return;
    const pos = this.tileToScreen(col, row);
    cam.centerOn(pos.x, pos.y);
    this.clampCameraScroll();
  }

  public zoomIn(): 'fit' | 'fill' | 'custom' {
    return this.applyCameraZoom(this.cameraZoom * 1.25, 'custom');
  }

  public zoomOut(): 'fit' | 'fill' | 'custom' {
    return this.applyCameraZoom(this.cameraZoom * 0.8, 'custom');
  }

  public toggleZoomFit(): 'fit' | 'fill' | 'custom' {
    const boardPx = this.tileSize * GRID_SIZE;
    if (this.zoomMode === 'fit') {
      const target = Math.min(this.fillZoom, Math.max(this.fitZoom * 1.85, this.fillZoom));
      const mode = this.applyCameraZoom(target, 'fill');
      this.cameras.main?.centerOn(boardPx * 0.5, boardPx * 0.64);
      this.clampCameraScroll();
      return mode;
    }
    const mode = this.applyCameraZoom(this.fitZoom, 'fit');
    this.cameras.main?.centerOn(boardPx * 0.5, boardPx * 0.5);
    this.clampCameraScroll();
    return mode;
  }

  private getUnitSpriteScale(unit: UnitData): number {
    return unit.kind === 'siege_warlord' || unit.kind === 'enemy_colossus'
      ? 1.28
      : unit.kind === 'raider_warlord' || unit.kind === 'enemy_wyvern'
        ? 1.24
        : unit.kind === 'war_elephant' ||
            unit.kind === 'mobile_catapult' ||
            unit.kind === 'battering_ram' ||
            unit.kind === 'enemy_juggernaut' ||
            unit.kind === 'enemy_siege_tower' ||
            unit.kind === 'banner_bearer' ||
            unit.kind === 'royal_bodyguard'
          ? 1.2
          : unit.kind === 'commander' ||
              unit.kind === 'cavalry' ||
              unit.kind === 'war_chariot' ||
              unit.kind === 'camel_archer' ||
              unit.kind === 'sky_guardian' ||
              unit.kind === 'raider_cavalry' ||
              unit.kind === 'enemy_scythe_chariot' ||
              unit.kind === 'sky_raider' ||
              unit.kind === 'armoured_swordsman'
            ? 1.1
            : 1.04;
  }

  private applyUnitSpriteDisplaySize(unit: UnitData | undefined, v: UnitVisual): void {
    const scale = unit ? this.getUnitSpriteScale(unit) : 1.04;
    const targetPx = this.tileSize * scale;
    v.sprite.setDisplaySize(targetPx, targetPx);
  }

  private positionUnitVisual(unit: UnitData): void {
    const v = this.unitVisuals.get(unit.id);
    if (!v) return;
    const pos = this.tileToScreen(unit.col, unit.row);
    const terrain = getTerrainAt(unit.col, unit.row);
    const hillLift = terrain === 'hills' ? -this.tileSize * 0.08 : 0;
    v.container.setPosition(pos.x, pos.y + hillLift);

    this.applyUnitSpriteDisplaySize(unit, v);
    const ringScale =
      unit.isBoss || unit.kind === 'war_elephant' ? 0.84 : unit.isCommander ? 0.78 : 0.72;
    v.shadow.setPosition(0, this.tileSize * 0.25).setSize(this.tileSize * 0.62, this.tileSize * 0.24);
    v.ring.setPosition(0, this.tileSize * 0.25).setSize(this.tileSize * ringScale, this.tileSize * 0.3);

    const barW = Math.max(
      20,
      Math.round(this.tileSize * (unit.isBoss || unit.kind === 'war_elephant' ? 0.78 : 0.62))
    );
    const barH = Math.max(3, Math.round(this.tileSize * 0.09));
    const barY = -this.tileSize * (unit.isBoss || unit.kind === 'war_elephant' ? 0.70 : 0.60);
    v.hpBg.setPosition(0, barY).setSize(barW + 2, barH);
    v.hpFill.setPosition(-barW / 2, barY);
    v.badge.setPosition(barW / 2 + Math.max(4, this.tileSize * 0.12), barY);
    v.badge.setFontSize(`${Math.max(8, Math.round(this.tileSize * 0.19))}px`);
    v.crownBadge.setOrigin(0.5, 0.5).setPosition(0, barY - Math.max(8, Math.round(this.tileSize * 0.18)));
    v.crownBadge.setFontSize(`${Math.max(8, Math.round(this.tileSize * 0.18))}px`);
    v.auraPip.setPosition(-barW / 2 - Math.max(4, this.tileSize * 0.1), barY);
    v.auraPip.setRadius(Math.max(2.5, this.tileSize * 0.068));
    this.refreshUnitVisual(unit);
  }

  private refreshUnitVisual(unit: UnitData): void {
    const v = this.unitVisuals.get(unit.id);
    if (!v) return;

    const barW = Math.max(
      20,
      Math.round(this.tileSize * (unit.isBoss || unit.kind === 'war_elephant' ? 0.82 : 0.66))
    );
    const barInnerH = Math.max(2, Math.round(this.tileSize * 0.12) - 2);
    const ratio = Phaser.Math.Clamp(unit.hp / unit.maxHp, 0, 1);
    v.hpFill.setSize(Math.max(1, barW * ratio), barInnerH);
    if (unit.isCommander) {
      v.hpFill.setFillStyle(ratio > 0.35 ? 0xfacc15 : 0xf97316);
    } else if (unit.faction === 'player') {
      v.hpFill.setFillStyle(ratio > 0.4 ? 0x4ade80 : 0xfbbf24);
    } else {
      v.hpFill.setFillStyle(unit.isBoss ? 0xef4444 : 0xf87171);
    }

    const vetStars = unit.veterancy === 2 ? '★★' : unit.veterancy === 1 ? '★' : '';
    if (unit.isCommander) {
      v.crownBadge.setText(`♛ Lv${unit.level ?? 1}${vetStars ? ' ' + vetStars : ''}`);
      v.crownBadge.setColor('#fde047');
    } else if (unit.isBoss) {
      v.crownBadge.setText('♛ BOSS');
      v.crownBadge.setColor('#ff4d4d');
    } else if (vetStars) {
      v.crownBadge.setText(vetStars);
      v.crownBadge.setColor('#fde047');
    } else {
      v.crownBadge.setText('');
    }

    const hasAura = isAdjacentToCommander(unit, this.units) || (unit.rallyBuffTurns ?? 0) > 0;
    v.auraPip.setVisible(hasAura);
    if (unit.faction === 'player') {
      const fac = PLAYER_FACTIONS[this.playerFaction];
      if (unit.isCommander) {
        v.ring.setFillStyle(fac.primaryColor, 0.44);
        v.ring.setStrokeStyle(2.5, fac.secondaryColor, 0.98);
      } else {
        v.ring.setFillStyle(fac.primaryColor, hasAura ? 0.42 : 0.34);
        v.ring.setStrokeStyle(2, hasAura ? 0xfacc15 : fac.secondaryColor, 0.95);
      }
    }

    const isBurning = (unit.burnTurns ?? 0) > 0;
    const isPoisoned = (unit.poisonTurns ?? 0) > 0;
    const isSlowed = (unit.slowTurns ?? 0) > 0;
    const isBroken = (unit.armourBreakTurns ?? 0) > 0;
    const statusIcons = `${isBurning ? '🔥' : ''}${isPoisoned ? '☠' : ''}${isSlowed ? '❄' : ''}${isBroken ? '💔' : ''}`;
    // Apply authentic Shield-Guard stance texture for Hoplites in Phalanx mode!
    if (unit.kind === 'hoplite' && unit.faction === 'player') {
      const baseKey = v.baseKey;
      const guardKey = `${baseKey}_guard`;
      const curKey = v.sprite.texture.key;
      const isPlayingAtk = v.sprite.anims.isPlaying && v.sprite.anims.currentAnim?.key === `anim_${baseKey}_atk`;
      if (unit.inPhalanx && this.textures.exists(guardKey) && !isPlayingAtk && curKey !== `${baseKey}_atk` && curKey !== `${baseKey}_hurt`) {
        v.sprite.stop();
        v.sprite.setTexture(guardKey);
        this.applyUnitSpriteDisplaySize(unit, v);
      } else if (!unit.inPhalanx && curKey === guardKey) {
        if (this.unitAnimationsEnabled && this.anims.exists(`anim_${baseKey}_idle`)) {
          v.sprite.play(`anim_${baseKey}_idle`);
        } else if (this.textures.exists(baseKey)) {
          v.sprite.stop();
          v.sprite.setTexture(baseKey);
        }
        this.applyUnitSpriteDisplaySize(unit, v);
      }
    }
    const exhausted = unit.faction === 'player' && unit.hasAttacked;
    if (exhausted) {
      v.sprite.setTint(0x7c7c7c);
      v.container.setAlpha(0.76);
      v.badge.setText(statusIcons || '✓');
      v.badge.setColor(statusIcons ? '#fb923c' : '#cbd5e1');
    } else {
      if (isBurning) {
        v.sprite.setTint(0xffb480);
      } else if (isPoisoned) {
        v.sprite.setTint(0x86efac);
      } else if (isSlowed) {
        v.sprite.setTint(0x93c5fd);
      } else {
        v.sprite.clearTint();
      }
      v.container.setAlpha(1);
      if (statusIcons) {
        v.badge.setText(statusIcons);
        v.badge.setColor(isBurning ? '#fb923c' : isPoisoned ? '#4ade80' : '#7dd3fc');
      } else if ((unit.rallyBuffTurns ?? 0) > 0) {
        v.badge.setText('▲');
        v.badge.setColor('#fde047');
      } else if (unit.atkBuffTurns > 0) {
        v.badge.setText(`+${unit.atkBuff}`);
        v.badge.setColor('#fde047');
      } else {
        v.badge.setText('');
      }
    }
  }

  private refreshAllPlayerAuraVisuals(): void {
    for (const u of this.units) {
      if (u.hp > 0 && u.faction === 'player') {
        this.refreshUnitVisual(u);
      }
    }
  }

  /**
   * Draws a subtle golden aura indicator on tiles adjacent to the living Commander (Chebyshev distance 1).
   * Cached so it only redraws when the Commander moves, dies, or board geometry changes.
   */
  private redrawCommanderAura(): void {
    const cmd = this.units.find((u) => u.isCommander && u.hp > 0);
    const sig = cmd
      ? `${cmd.col},${cmd.row}:${this.boardX},${this.boardY}:${this.tileSize}`
      : `none:${this.boardX},${this.boardY}:${this.tileSize}`;
    if (sig === this.lastAuraSig) return;
    this.lastAuraSig = sig;

    this.auraGraphics.clear();
    if (!cmd) {
      this.refreshAllPlayerAuraVisuals();
      return;
    }

    this.auraGraphics.fillStyle(0xfacc15, 0.13);
    this.auraGraphics.lineStyle(Math.max(1.2, this.tileSize * 0.03), 0xfde047, 0.45);
    const pad = Math.max(2, Math.round(this.tileSize * 0.06));
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (dc === 0 && dr === 0) continue;
        const c = cmd.col + dc;
        const r = cmd.row + dr;
        if (!isInsideGrid(c, r) || isCitadelTile(c, r)) continue;
        const terrain = getTerrainAt(c, r);
        if (terrain === 'water') continue;
        const x = this.boardX + c * this.tileSize;
        const y = this.boardY + r * this.tileSize;
        this.auraGraphics.fillRect(x + pad, y + pad, this.tileSize - pad * 2, this.tileSize - pad * 2);
        this.auraGraphics.strokeRect(x + pad, y + pad, this.tileSize - pad * 2, this.tileSize - pad * 2);
      }
    }
    this.refreshAllPlayerAuraVisuals();
  }

  private updateCitadelHpBar(): void {
    const barW = Math.max(28, Math.round(this.tileSize * 0.86));
    const barInnerH = Math.max(3, Math.round(this.tileSize * 0.13) - 2);
    const ratio = Phaser.Math.Clamp(this.citadelHp / this.citadelMaxHp, 0, 1);
    this.citadelHpFill.setSize(Math.max(0, barW * ratio), barInnerH);
    this.citadelHpFill.setFillStyle(ratio > 0.35 ? 0x4caf50 : 0xe53935);
  }

  /**
   * Draws a subtle glowing territory perimeter around the Citadel's buildable radius.
   * Only redraws when the Era or board geometry actually changes.
   */
  private redrawTerritoryBorder(): void {
    const sig = `${this.era}:${this.playerFaction}:${this.boardX},${this.boardY}:${this.tileSize}`;
    if (sig === this.lastTerritorySig) return;
    this.lastTerritorySig = sig;

    this.territoryGraphics.clear();
    const radius = ERA_CONFIG[this.era].territoryRadius;
    const fac = PLAYER_FACTIONS[this.playerFaction];

    // Subtle interior tint on buildable territory (Citadel + 0 A.D. Tower Territory Push)
    this.territoryGraphics.fillStyle(fac.primaryColor, 0.08);
    for (let row = 0; row < GRID_SIZE; row++) {
      for (let col = 0; col < GRID_SIZE; col++) {
        if (!isInsideTerritory(col, row, radius, this.towers)) continue;
        const x = this.boardX + col * this.tileSize;
        const y = this.boardY + row * this.tileSize;
        this.territoryGraphics.fillRect(x, y, this.tileSize, this.tileSize);
      }
    }

    // Collect outer perimeter segments
    const segments: Array<{ x1: number; y1: number; x2: number; y2: number }> = [];
    for (let row = 0; row < GRID_SIZE; row++) {
      for (let col = 0; col < GRID_SIZE; col++) {
        if (!isInsideTerritory(col, row, radius, this.towers)) continue;
        const x = this.boardX + col * this.tileSize;
        const y = this.boardY + row * this.tileSize;
        const s = this.tileSize;
        if (!isInsideTerritory(col, row - 1, radius, this.towers)) {
          segments.push({ x1: x, y1: y, x2: x + s, y2: y });
        }
        if (!isInsideTerritory(col, row + 1, radius, this.towers)) {
          segments.push({ x1: x, y1: y + s, x2: x + s, y2: y + s });
        }
        if (!isInsideTerritory(col - 1, row, radius, this.towers)) {
          segments.push({ x1: x, y1: y, x2: x, y2: y + s });
        }
        if (!isInsideTerritory(col + 1, row, radius, this.towers)) {
          segments.push({ x1: x + s, y1: y, x2: x + s, y2: y + s });
        }
      }
    }

    // Soft outer glow in faction primary color (scaled proportionally to tileSize)
    this.territoryGraphics.lineStyle(Math.max(3, this.tileSize * 0.11), fac.primaryColor, 0.34);
    for (const seg of segments) {
      this.territoryGraphics.lineBetween(seg.x1, seg.y1, seg.x2, seg.y2);
    }

    // Crisp inner edge in faction secondary color
    this.territoryGraphics.lineStyle(Math.max(1.5, this.tileSize * 0.04), fac.secondaryColor, 0.92);
    for (const seg of segments) {
      this.territoryGraphics.lineBetween(seg.x1, seg.y1, seg.x2, seg.y2);
    }
  }

  private redrawHighlights(): void {
    const hasAnything =
      this.dangerZoneEnabled ||
      this.inspectedTowerId !== null ||
      this.inspectedEnemyId !== null ||
      this.reachableTiles.length > 0 ||
      this.attackTargets.length > 0 ||
      this.healTargets.length > 0 ||
      (this.trapPlacementMode && this.trapTargetTiles.length > 0) ||
      this.selectedUnitId !== null ||
      this.selectedTile !== null;

    if (!hasAnything && !this.hasDrawnHighlights) {
      return;
    }

    this.highlightGraphics.clear();
    this.pulseHighlightGraphics.clear();
    this.forecastLayer?.removeAll(true);
    this.hasDrawnHighlights = hasAnything;
    if (!hasAnything) {
      return;
    }

    // Enemy Danger Zone Overlay (all tiles reachable + attackable by living enemies next turn!)
    if (this.dangerZoneEnabled && this.screenState === 'playing') {
      const dangerTiles = getEnemyDangerTiles(this.units);
      this.highlightGraphics.fillStyle(0xdc2626, 0.22);
      this.highlightGraphics.lineStyle(1, 0xf87171, 0.45);
      for (const dt of dangerTiles) {
        const dx = this.boardX + dt.col * this.tileSize;
        const dy = this.boardY + dt.row * this.tileSize;
        this.highlightGraphics.fillRect(dx + 2, dy + 2, this.tileSize - 4, this.tileSize - 4);
        this.highlightGraphics.strokeRect(dx + 2, dy + 2, this.tileSize - 4, this.tileSize - 4);
      }
    }

    // Inspected tower range preview
    if (this.inspectedTowerId) {
      const tower = this.towers.find((t) => t.id === this.inspectedTowerId && t.hp > 0);
      if (tower) {
        const range = getTowerEffectiveRange(tower, this.weather);
        this.highlightGraphics.fillStyle(0x38bdf8, 0.18);
        this.highlightGraphics.lineStyle(1, 0x7dd3fc, 0.55);
        for (let row = 0; row < GRID_SIZE; row++) {
          for (let col = 0; col < GRID_SIZE; col++) {
            const dist = manhattan({ col, row }, { col: tower.col, row: tower.row });
            if (dist > 0 && dist <= range) {
              const x = this.boardX + col * this.tileSize;
              const y = this.boardY + row * this.tileSize;
              this.highlightGraphics.fillRect(x + 2, y + 2, this.tileSize - 4, this.tileSize - 4);
              this.highlightGraphics.strokeRect(x + 2, y + 2, this.tileSize - 4, this.tileSize - 4);
            }
          }
        }
        const tx = this.boardX + tower.col * this.tileSize;
        const ty = this.boardY + tower.row * this.tileSize;
        this.highlightGraphics.lineStyle(3, 0xfacc15, 1);
        this.highlightGraphics.strokeRect(tx + 2, ty + 2, this.tileSize - 4, this.tileSize - 4);
      }
    }

    // Enemy Intent Preview (threat zone for inspected enemy)
    if (this.inspectedEnemyId) {
      const enemy = this.units.find((u) => u.id === this.inspectedEnemyId && u.hp > 0);
      if (enemy) {
        const threatRange = enemy.moveRange + getEffectiveAttackRange(enemy, this.weather);
        this.highlightGraphics.fillStyle(0xef4444, 0.16);
        this.highlightGraphics.lineStyle(1, 0xf87171, 0.45);
        for (let row = Math.max(0, enemy.row - threatRange); row <= Math.min(GRID_SIZE - 1, enemy.row + threatRange); row++) {
          for (let col = Math.max(0, enemy.col - threatRange); col <= Math.min(GRID_SIZE - 1, enemy.col + threatRange); col++) {
            const dist = manhattan({ col, row }, { col: enemy.col, row: enemy.row });
            if (dist > 0 && dist <= threatRange && (enemy.isFlying || isTilePassable(col, row))) {
              const x = this.boardX + col * this.tileSize;
              const y = this.boardY + row * this.tileSize;
              this.highlightGraphics.fillRect(x + 3, y + 3, this.tileSize - 6, this.tileSize - 6);
              this.highlightGraphics.strokeRect(x + 3, y + 3, this.tileSize - 6, this.tileSize - 6);
            }
          }
        }
        const ex = this.boardX + enemy.col * this.tileSize;
        const ey = this.boardY + enemy.row * this.tileSize;
        this.highlightGraphics.lineStyle(3, 0xf87171, 1);
        this.highlightGraphics.strokeRect(ex + 2, ey + 2, this.tileSize - 4, this.tileSize - 4);
      }
    }

    if (this.trapPlacementMode && this.trapTargetTiles.length > 0) {
      // Amber Spike Trap placement tiles
      for (const t of this.trapTargetTiles) {
        const x = this.boardX + t.col * this.tileSize;
        const y = this.boardY + t.row * this.tileSize;
        this.pulseHighlightGraphics.fillStyle(0xf59e0b, 0.38);
        this.pulseHighlightGraphics.fillRect(x + 2, y + 2, this.tileSize - 4, this.tileSize - 4);
        this.pulseHighlightGraphics.lineStyle(4, 0xfbbf24, 0.45);
        this.pulseHighlightGraphics.strokeRect(x + 2, y + 2, this.tileSize - 4, this.tileSize - 4);
        this.pulseHighlightGraphics.lineStyle(2, 0xfef08a, 1);
        this.pulseHighlightGraphics.strokeRect(x + 2, y + 2, this.tileSize - 4, this.tileSize - 4);
      }
    } else {
      // Blue movement tiles (pulsing glow layer — zero per-frame redraws)
      if (this.reachableTiles.length > 0) {
        for (const t of this.reachableTiles) {
          const x = this.boardX + t.col * this.tileSize;
          const y = this.boardY + t.row * this.tileSize;
          this.pulseHighlightGraphics.fillStyle(0x3b82f6, 0.34);
          this.pulseHighlightGraphics.fillRect(x + 2, y + 2, this.tileSize - 4, this.tileSize - 4);
          this.pulseHighlightGraphics.lineStyle(4, 0x60a5fa, 0.35);
          this.pulseHighlightGraphics.strokeRect(x + 2, y + 2, this.tileSize - 4, this.tileSize - 4);
          this.pulseHighlightGraphics.lineStyle(2, 0xbfdbfe, 0.95);
          this.pulseHighlightGraphics.strokeRect(x + 2, y + 2, this.tileSize - 4, this.tileSize - 4);
        }
      }

      // Red attack targets + Ancient Empires Damage Forecast badges
      if (this.attackTargets.length > 0) {
        const selUnit = this.selectedUnitId
          ? this.units.find((u) => u.id === this.selectedUnitId && u.hp > 0)
          : undefined;
        for (const target of this.attackTargets) {
          const x = this.boardX + target.col * this.tileSize;
          const y = this.boardY + target.row * this.tileSize;
          this.pulseHighlightGraphics.fillStyle(0xef4444, 0.38);
          this.pulseHighlightGraphics.fillRect(x + 2, y + 2, this.tileSize - 4, this.tileSize - 4);
          this.pulseHighlightGraphics.lineStyle(4, 0xf87171, 0.42);
          this.pulseHighlightGraphics.strokeRect(x + 2, y + 2, this.tileSize - 4, this.tileSize - 4);
          this.pulseHighlightGraphics.lineStyle(2, 0xfecaca, 1);
          this.pulseHighlightGraphics.strokeRect(x + 2, y + 2, this.tileSize - 4, this.tileSize - 4);

          if (selUnit && target.type === 'unit' && this.forecastLayer) {
            const enemy = this.units.find((u) => u.id === target.id && u.hp > 0);
            if (enemy) {
              const dmgRes = computeDamage(
                selUnit,
                enemy,
                true,
                this.units,
                this.classicalDoctrine,
                this.playerFaction,
                this.weather,
                this.enemyFaction,
                this.dayPhase
              );
              const damage = dmgRes.damage;
              const isKill = damage >= enemy.hp;
              const willCounter =
                !isKill && selUnit.attackRange === 1 && enemy.attackRange === 1 && !enemy.isFlying;
              const counterDmg = willCounter
                ? computeDamageFromPower(
                    Math.max(1, Math.round(enemy.atk * COUNTER_ATTACK_MULT)),
                    selUnit.col,
                    selUnit.row,
                    selUnit.armour,
                    true,
                    selUnit.inPhalanx ? 0.65 : 1
                  ).damage
                : 0;
              const isFlank = isFlankedByPlayer(enemy, this.units);
              const isCharge = (selUnit.kind === 'cavalry' || selUnit.kind === 'war_chariot') && (selUnit.movedTilesThisTurn ?? 0) >= 2;
              const isAimed = selUnit.kind === 'archer' && !selUnit.hasMoved;
              const hc = getHardCounterTag(selUnit, enemy);
              const comboTag = hc.tag
                ? ` ${hc.tag}`
                : isCharge
                  ? ' CHG'
                  : isAimed
                    ? ' AIM'
                    : isFlank
                      ? ' FLANK'
                      : '';
              const labelText = isKill
                ? `KILL! -${damage}`
                : willCounter
                  ? `-${damage}${comboTag} ⚔-${counterDmg}`
                  : `-${damage}${comboTag}`;
              const pos = this.tileToScreen(enemy.col, enemy.row);
              const pillW = Math.max(36, Math.round(this.tileSize * (isKill || willCounter ? 1.05 : 0.64)));
              const pillH = Math.max(13, Math.round(this.tileSize * 0.25));
              const pillY = pos.y + this.tileSize * 0.46;
              const bg = this.add
                .rectangle(pos.x, pillY, pillW, pillH, isKill ? 0x7f1d1d : 0x1a1410, 0.94)
                .setStrokeStyle(1.5, isKill ? 0xfacc15 : 0xf87171, 1);
              const txt = this.add
                .text(pos.x, pillY, labelText, {
                  fontFamily: 'Silkscreen, monospace',
                  fontSize: `${Math.max(7.5, Math.round(this.tileSize * 0.16))}px`,
                  color: isKill ? '#fde047' : '#fecaca',
                  fontStyle: 'bold',
                })
                .setOrigin(0.5);
              this.forecastLayer.add([bg, txt]);
            }
          }
        }
      }

      // Emerald heal targets for Priestess
      if (this.healTargets.length > 0) {
        for (const ally of this.healTargets) {
          const x = this.boardX + ally.col * this.tileSize;
          const y = this.boardY + ally.row * this.tileSize;
          this.pulseHighlightGraphics.fillStyle(0x22c55e, 0.36);
          this.pulseHighlightGraphics.fillRect(x + 2, y + 2, this.tileSize - 4, this.tileSize - 4);
          this.pulseHighlightGraphics.lineStyle(4, 0x4ade80, 0.42);
          this.pulseHighlightGraphics.strokeRect(x + 2, y + 2, this.tileSize - 4, this.tileSize - 4);
          this.pulseHighlightGraphics.lineStyle(2, 0xbbf7d0, 1);
          this.pulseHighlightGraphics.strokeRect(x + 2, y + 2, this.tileSize - 4, this.tileSize - 4);
        }
      }
    }

    // Selected unit gold highlight
    if (this.selectedUnitId) {
      const u = this.units.find((x) => x.id === this.selectedUnitId && x.hp > 0);
      if (u) {
        const x = this.boardX + u.col * this.tileSize;
        const y = this.boardY + u.row * this.tileSize;
        this.highlightGraphics.lineStyle(3, 0xfacc15, 1);
        this.highlightGraphics.strokeRect(x + 2, y + 2, this.tileSize - 4, this.tileSize - 4);
      }
    }

    // Selected tile highlight (for build menu or Citadel recruit menu)
    if (this.selectedTile) {
      const x = this.boardX + this.selectedTile.col * this.tileSize;
      const y = this.boardY + this.selectedTile.row * this.tileSize;
      this.highlightGraphics.fillStyle(0x22c55e, 0.24);
      this.highlightGraphics.fillRect(x + 2, y + 2, this.tileSize - 4, this.tileSize - 4);
      this.highlightGraphics.lineStyle(3, 0x86efac, 1);
      this.highlightGraphics.strokeRect(x + 2, y + 2, this.tileSize - 4, this.tileSize - 4);
    }
  }

  private clearSelection(): void {
    this.selectedUnitId = null;
    this.inspectedTowerId = null;
    this.inspectedEnemyId = null;
    this.selectedTile = null;
    this.reachableTiles = [];
    this.attackTargets = [];
    this.healTargets = [];
    this.trapPlacementMode = false;
    this.trapTargetTiles = [];
    this.activeMenu = null;
    if (this.phase === 'player') {
      this.infoTitle = `${ERA_CONFIG[this.era].label.toUpperCase()} — TURN ${this.turn}`;
      this.infoSub = 'Tap a unit to act, Grass/Hills for towers, Road for barricades, or Citadel to recruit.';
    }
    this.redrawHighlights();
    this.emitHud();
  }

  private getSpikeTrapWoodCost(): number {
    return this.activeBonusCards.includes('heavy_spikes')
      ? SPIKE_TRAP_WOOD_COST - HEAVY_SPIKES_WOOD_DISCOUNT
      : SPIKE_TRAP_WOOD_COST;
  }

  private getSpikeTrapDamage(): number {
    return this.activeBonusCards.includes('heavy_spikes') ? HEAVY_SPIKES_DAMAGE : SPIKE_TRAP_DAMAGE;
  }

  public toggleTrapPlacement(): boolean {
    if (this.screenState !== 'playing' || this.phase !== 'player' || this.busyAnimating || this.hasModalOpen()) {
      return false;
    }
    const unit = this.units.find((u) => u.id === this.selectedUnitId && u.hp > 0);
    if (!unit || unit.kind !== 'sapper' || unit.hasAttacked) return false;
    const cost = this.getSpikeTrapWoodCost();
    if (this.wood < cost) return false;

    const valid = getValidSpikeTrapTiles(
      unit,
      this.units,
      this.barrels,
      this.towers,
      this.barricades,
      this.wonder,
      this.spikeTraps
    );
    if (valid.length === 0) return false;

    this.trapPlacementMode = !this.trapPlacementMode;
    this.trapTargetTiles = this.trapPlacementMode ? valid : [];
    gameAudio.playSfx('select', 0.85);
    if (this.trapPlacementMode) {
      this.infoTitle = `PLACE SPIKE TRAP (${cost} WOOD • ${this.getSpikeTrapDamage()} DMG)`;
      this.infoSub = 'Tap a highlighted amber road tile to lay a hidden Spike Trap (or tap button again to cancel).';
    } else {
      this.selectUnit(unit);
      return true;
    }
    this.redrawHighlights();
    this.emitHud();
    return true;
  }

  public placeSpikeTrap(col: number, row: number): boolean {
    if (this.screenState !== 'playing' || this.phase !== 'player' || this.busyAnimating || this.hasModalOpen()) {
      return false;
    }
    const unit = this.units.find((u) => u.id === this.selectedUnitId && u.hp > 0);
    if (!unit || unit.kind !== 'sapper' || unit.hasAttacked) return false;
    const cost = this.getSpikeTrapWoodCost();
    if (this.wood < cost) return false;

    const valid = getValidSpikeTrapTiles(
      unit,
      this.units,
      this.barrels,
      this.towers,
      this.barricades,
      this.wonder,
      this.spikeTraps
    );
    if (!valid.some((t) => t.col === col && t.row === row)) return false;

    this.wood -= cost;
    unit.hasAttacked = true;
    unit.hasMoved = true;
    this.undoHistory = [];
    this.trapPlacementMode = false;
    this.trapTargetTiles = [];

    const trap: SpikeTrapData = {
      id: `trap_${this.nextEntityId++}`,
      col,
      row,
      damage: this.getSpikeTrapDamage(),
    };
    this.spikeTraps.push(trap);
    this.createSpikeTrapVisual(trap);

    const pos = this.tileToScreen(col, row);
    gameAudio.playSfx('trap_set');
    this.spawnBurst(pos.x, pos.y, 0xf59e0b, 12);
    this.spawnFloatingText(pos.x, pos.y - 18, `SPIKE TRAP SET! (${trap.damage} DMG)`, '#fde047');

    this.refreshUnitVisual(unit);
    this.clearSelection();
    this.saveBattleState();
    return true;
  }

  public activateRallyCry(): boolean {
    if (this.screenState !== 'playing' || this.phase !== 'player' || this.busyAnimating || this.hasModalOpen()) {
      return false;
    }
    if (this.rallyCryCooldown > 0) return false;
    const cmd = this.units.find((u) => u.isCommander && u.hp > 0);
    if (!cmd) return false;

    this.rallyCryCooldown = this.playerFaction === 'nusantara' ? 5 : RALLY_CRY_COOLDOWN;
    this.undoHistory = [];

    const cPos = this.tileToScreen(cmd.col, cmd.row);
    const fac = PLAYER_FACTIONS[this.playerFaction];
    gameAudio.playFactionHorn(this.playerFaction);
    gameHaptics.medium();
    this.playVfxAnim('fx_war_aura', cPos.x, cPos.y - 6, 1.5);
    this.spawnSplashRing(cPos.x, cPos.y, true);
    this.spawnBurst(cPos.x, cPos.y, fac.secondaryColor, 22);
    this.cameras.main.shake(120, 0.004);

    let ralliedCount = 0;
    for (const u of this.units) {
      if (u.hp <= 0 || u.faction !== 'player') continue;
      if (manhattan({ col: u.col, row: u.row }, { col: cmd.col, row: cmd.row }) <= RALLY_CRY_RANGE) {
        u.rallyBuffTurns = 1;
        const up = this.tileToScreen(u.col, u.row);
        if (this.playerFaction === 'rome') {
          u.hp = Math.min(u.maxHp, u.hp + 14);
          u.inPhalanx = true;
          this.spawnFloatingText(up.x, up.y - 26, 'TESTUDO +14HP', '#fde047', ralliedCount * 55);
        } else if (this.playerFaction === 'greece') {
          u.hp = Math.min(u.maxHp, u.hp + 10);
          u.atkBuff = Math.max(u.atkBuff, Math.max(2, Math.round(u.atk * 0.15)));
          u.atkBuffTurns = Math.max(u.atkBuffTurns, 1);
          this.spawnFloatingText(up.x, up.y - 26, 'SPARTA +35% ATK', '#93c5fd', ralliedCount * 55);
        } else if (this.playerFaction === 'persia') {
          u.atkBuff = Math.max(u.atkBuff, 2);
          u.atkBuffTurns = Math.max(u.atkBuffTurns, 1);
          this.spawnFloatingText(up.x, up.y - 26, 'GOLDEN VOLLEY!', '#e9d5ff', ralliedCount * 55);
        } else if (this.playerFaction === 'egypt') {
          this.spawnFloatingText(up.x, up.y - 26, 'SOLAR BLESSING!', '#5eead4', ralliedCount * 55);
        } else {
          // Nusantara: Sumpah Palapa — refreshes non-siege actions (75% ATK on 2nd action) + heals +12 HP!
          if (u.kind !== 'mobile_catapult') {
            u.hasMoved = false;
            u.hasAttacked = false;
            u.refreshedThisTurn = true;
          }
          u.hp = Math.min(u.maxHp, u.hp + 12);
          this.spawnFloatingText(
            up.x,
            up.y - 26,
            u.kind === 'mobile_catapult' ? 'PALAPA +12HP' : 'PALAPA! REFRESH',
            '#fde047',
            ralliedCount * 55
          );
        }
        this.refreshUnitVisual(u);
        ralliedCount += 1;
      }
    }

    if (this.playerFaction === 'persia') {
      this.gold += 35;
      this.spawnFloatingText(cPos.x, cPos.y - 44, '+35 GOLD WAR CHEST!', '#fde047', 80);
    } else if (this.playerFaction === 'egypt') {
      for (const e of this.units) {
        if (e.hp <= 0 || e.faction !== 'enemy') continue;
        if (manhattan({ col: e.col, row: e.row }, { col: cmd.col, row: cmd.row }) <= 3) {
          e.burnTurns = 2;
          e.burnDmg = 8;
          this.applyDamageToUnit(e, 14, true, false, false, true, cmd);
        }
      }
    }

    gameEvents.emit('banner', {
      text: `${fac.commanderSkillName}! (${ralliedCount} ALLIES INSPIRED)`,
      kind: 'era',
    });

    this.selectUnit(cmd);
    this.saveBattleState();
    return true;
  }

  public dismissRuinPopup(): void {
    if (this.pendingRuinDiscovery) {
      this.pendingRuinDiscovery = null;
      gameAudio.playSfx('select', 0.8);
      this.emitHud();
    }
  }

  private triggerBonusCardChoiceIfEligible(milestoneWave: number): boolean {
    if (milestoneWave < 3 || milestoneWave % 3 !== 0) return false;
    if (milestoneWave <= this.lastBonusCardWave) return false;
    if (this.pendingBonusCards !== null) return false;

    this.lastBonusCardWave = milestoneWave;
    const eligible = BONUS_CARD_ORDER.filter((id) => {
      const cfg = BONUS_CARDS[id];
      return cfg.repeatable || !this.activeBonusCards.includes(id);
    });

    // Shuffle and pick 3 distinct cards
    const shuffled = [...eligible];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    const choices = shuffled.slice(0, 3);
    if (choices.length === 0) return false;

    this.activeMenu = null;
    this.selectedTile = null;
    this.trapPlacementMode = false;
    this.trapTargetTiles = [];
    this.pendingBonusWave = milestoneWave;

    // Brief pause before showing the 3 Roguelite Upgrade Cards
    this.time.delayedCall(320, () => {
      if (this.screenState !== 'playing') return;
      this.pendingBonusCards = choices;
      gameAudio.playSfx('buff', 0.9);
      this.emitHud();
    });
    return true;
  }

  public claimBonusCard(cardId: BonusCardId): boolean {
    if (!this.pendingBonusCards || !this.pendingBonusCards.includes(cardId)) return false;

    const cfg = BONUS_CARDS[cardId];
    this.pendingBonusCards = null;
    this.pendingBonusWave = 0;

    if (!cfg.repeatable && !this.activeBonusCards.includes(cardId)) {
      this.activeBonusCards.push(cardId);
    }

    const cPos = this.tileToScreen(CITADEL_POS.col, CITADEL_POS.row);
    gameAudio.playSfx('era_fanfare');
    this.spawnBurst(cPos.x, cPos.y, 0xfacc15, 22);

    if (cardId === 'war_tax') {
      this.gold += WAR_TAX_GOLD;
      this.nextWaveEnemyHpMult += WAR_TAX_ENEMY_HP_BONUS;
      this.spawnFloatingText(cPos.x, cPos.y - 24, `+${WAR_TAX_GOLD} GOLD!`, '#fde047');
    } else if (cardId === 'forced_march') {
      this.forcedMarchTurns = FORCED_MARCH_TURNS;
      this.spawnFloatingText(cPos.x, cPos.y - 24, '+1 MOV (3 TURNS)!', '#7dd3fc');
    } else if (cardId === 'heavy_spikes') {
      for (const st of this.spikeTraps) {
        st.damage = HEAVY_SPIKES_DAMAGE;
      }
      this.spawnFloatingText(cPos.x, cPos.y - 24, 'HEAVY SPIKES!', '#fb923c');
    } else {
      this.spawnFloatingText(cPos.x, cPos.y - 24, `${cfg.title.toUpperCase()}!`, '#fde047');
    }

    gameEvents.emit('banner', {
      text: `UPGRADE CLAIMED: ${cfg.title.toUpperCase()} — ${cfg.description}`,
      kind: 'era',
    });

    this.infoTitle = `UPGRADE: ${cfg.title.toUpperCase()}`;
    this.infoSub = cfg.description;
    this.saveBattleState();
    this.emitHud();
    return true;
  }

  private getTowerCostMultipliers(): { woodMult: number; goldMult: number } {
    const docMult = this.classicalDoctrine === 'roman_engineering' ? 0.8 : 1;
    const romeWoodMult = this.playerFaction === 'rome' ? 0.85 : 1;
    return {
      woodMult: docMult * romeWoodMult,
      goldMult: docMult,
    };
  }

  private getTowerCosts(kind: TowerKind): { woodCost: number; goldCost: number } {
    const bp = TOWER_BLUEPRINTS[kind];
    const { woodMult, goldMult } = this.getTowerCostMultipliers();
    return {
      woodCost: Math.round(bp.woodCost * woodMult),
      goldCost: Math.round(bp.goldCost * goldMult),
    };
  }

  private getBarricadeWoodCost(): number {
    return this.playerFaction === 'rome' ? Math.round(BARRICADE_WOOD_COST * 0.85) : BARRICADE_WOOD_COST;
  }

  private getBarricadeMaxHp(): number {
    return this.playerFaction === 'rome' ? Math.round(BARRICADE_MAX_HP * 1.25) : BARRICADE_MAX_HP;
  }

  private getRepairTargetForUnit(unit: UnitData | undefined): RepairTargetInfo | null {
    if (
      !unit ||
      unit.faction !== 'player' ||
      (unit.kind !== 'hoplite' && unit.kind !== 'sapper' && unit.kind !== 'master_engineer') ||
      unit.hp <= 0 ||
      unit.hasAttacked
    ) {
      return null;
    }

    // Priority 1: Adjacent damaged Citadel
    if (
      this.citadelHp < this.citadelMaxHp &&
      chebyshev({ col: unit.col, row: unit.row }, CITADEL_POS) === 1
    ) {
      return {
        type: 'citadel',
        label: 'Citadel',
        col: CITADEL_POS.col,
        row: CITADEL_POS.row,
      };
    }

    // Priority 1b: Adjacent damaged Great Wonder
    if (
      this.wonder &&
      this.wonder.hp > 0 &&
      this.wonder.hp < this.wonder.maxHp &&
      chebyshev({ col: unit.col, row: unit.row }, { col: this.wonder.col, row: this.wonder.row }) === 1
    ) {
      return {
        type: 'wonder',
        id: this.wonder.id,
        label: this.wonder.name,
        col: this.wonder.col,
        row: this.wonder.row,
      };
    }

    // Priority 2: Most damaged adjacent Tower
    const damagedTowers = this.towers
      .filter(
        (t) =>
          t.hp > 0 &&
          t.hp < t.maxHp &&
          chebyshev({ col: unit.col, row: unit.row }, { col: t.col, row: t.row }) === 1
      )
      .sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp);

    if (damagedTowers.length > 0) {
      const t = damagedTowers[0];
      return { type: 'tower', id: t.id, label: t.name, col: t.col, row: t.row };
    }

    // Priority 3: Most damaged adjacent Barricade
    const damagedBarricades = this.barricades
      .filter(
        (b) =>
          b.hp > 0 &&
          b.hp < b.maxHp &&
          chebyshev({ col: unit.col, row: unit.row }, { col: b.col, row: b.row }) === 1
      )
      .sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp);

    if (damagedBarricades.length > 0) {
      const b = damagedBarricades[0];
      return { type: 'barricade', id: b.id, label: 'Barricade', col: b.col, row: b.row };
    }

    return null;
  }

  public repairSelected(): boolean {
    if (this.screenState !== 'playing' || this.phase !== 'player' || this.busyAnimating) return false;
    if (this.wood < REPAIR_WOOD_COST) return false;

    const unit = this.units.find((u) => u.id === this.selectedUnitId && u.hp > 0);
    const target = this.getRepairTargetForUnit(unit);
    if (!unit || !target) return false;

    this.wood -= REPAIR_WOOD_COST;
    unit.hasAttacked = true;
    unit.hasMoved = true;
    this.undoHistory = [];

    const repairAmt = unit.kind === 'master_engineer' ? 40 : REPAIR_HEAL_AMOUNT;
    let healed = 0;
    const pos = this.tileToScreen(target.col, target.row);

    if (target.type === 'citadel') {
      healed = Math.min(this.citadelMaxHp - this.citadelHp, repairAmt);
      this.citadelHp = Math.min(this.citadelMaxHp, this.citadelHp + repairAmt);
      this.updateCitadelHpBar();
    } else if (target.type === 'wonder' && this.wonder && this.wonder.hp > 0) {
      healed = Math.min(this.wonder.maxHp - this.wonder.hp, repairAmt);
      this.wonder.hp = Math.min(this.wonder.maxHp, this.wonder.hp + repairAmt);
      this.refreshWonderVisual(this.wonder);
    } else if (target.type === 'tower' && target.id) {
      const t = this.towers.find((x) => x.id === target.id && x.hp > 0);
      if (t) {
        healed = Math.min(t.maxHp - t.hp, repairAmt);
        t.hp = Math.min(t.maxHp, t.hp + repairAmt);
        this.refreshTowerVisual(t);
      }
    } else if (target.type === 'barricade' && target.id) {
      const b = this.barricades.find((x) => x.id === target.id && x.hp > 0);
      if (b) {
        healed = Math.min(b.maxHp - b.hp, repairAmt);
        b.hp = Math.min(b.maxHp, b.hp + repairAmt);
        this.refreshBarricadeVisual(b);
      }
    }

    gameAudio.playSfx('tower_build');
    this.spawnBurst(pos.x, pos.y, 0x4ade80, 14);
    this.spawnFloatingText(pos.x, pos.y - 18, `REPAIRED! +${healed} HP`, '#4ade80');
    this.refreshUnitVisual(unit);
    this.clearSelection();
    return true;
  }

  private handleTileTap(col: number, row: number): void {
    // 1. Check if tapping a valid trap tile, heal target, attack target, or move tile for currently selected unit
    const selected = this.units.find((u) => u.id === this.selectedUnitId && u.hp > 0);
    if (selected) {
      if (this.trapPlacementMode) {
        if (this.trapTargetTiles.some((t) => t.col === col && t.row === row)) {
          this.placeSpikeTrap(col, row);
          return;
        }
        this.trapPlacementMode = false;
        this.trapTargetTiles = [];
      }

      const healTarget = this.healTargets.find((u) => u.col === col && u.row === row);
      if (healTarget) {
        this.activeMenu = null;
        this.performPriestessHeal(selected, healTarget);
        return;
      }

      const target = this.attackTargets.find((t) => t.col === col && t.row === row);
      if (target) {
        this.activeMenu = null;
        this.performPlayerAttack(selected, target);
        return;
      }

      const canMoveHere = this.reachableTiles.some((t) => t.col === col && t.row === row);
      if (canMoveHere) {
        this.activeMenu = null;
        this.performPlayerMove(selected, col, row);
        return;
      }
    }

    // Reset transient selection before inspecting the tapped tile
    this.selectedUnitId = null;
    this.inspectedTowerId = null;
    this.inspectedEnemyId = null;
    this.selectedTile = null;
    this.reachableTiles = [];
    this.attackTargets = [];
    this.healTargets = [];
    this.trapPlacementMode = false;
    this.trapTargetTiles = [];
    this.activeMenu = null;

    // 2. Clicking a player unit -> select it
    const tappedUnit = this.units.find((u) => u.hp > 0 && u.col === col && u.row === row);
    if (tappedUnit && tappedUnit.faction === 'player') {
      this.selectUnit(tappedUnit);
      return;
    }

    // 3. Clicking the Citadel -> open Recruit Menu
    if (isCitadelTile(col, row)) {
      gameAudio.playSfx('select');
      this.selectedTile = { col, row };
      this.activeMenu = { type: 'recruit' };
      const adjCount = getAdjacentRecruitTiles(
        this.units,
        this.barrels,
        this.towers,
        this.barricades,
        this.wonder
      ).length;
      this.infoTitle = `CITADEL — HP ${this.citadelHp}/${this.citadelMaxHp} • ${ERA_CONFIG[this.era].label}`;
      this.infoSub =
        adjCount > 0
          ? `Territory radius ${ERA_CONFIG[this.era].territoryRadius} • Choose a unit to recruit on an adjacent tile.`
          : 'All adjacent tiles are occupied! Move a unit away before recruiting.';
      this.redrawHighlights();
      this.emitHud();
      return;
    }

    // 3b. Clicking the Great Wonder -> inspect it
    if (this.wonder && this.wonder.hp > 0 && this.wonder.col === col && this.wonder.row === row) {
      gameAudio.playSfx('select');
      this.infoTitle = `${this.wonder.name.toUpperCase()} (GREAT WONDER) — HP ${this.wonder.hp}/${this.wonder.maxHp}`;
      this.infoSub = `Heals all allied units & the Citadel by +${WONDER_HEAL_AMOUNT} HP at the start of every Player Turn.`;
      this.redrawHighlights();
      this.emitHud();
      return;
    }

    // 3c. Clicking a Player Forward Barracks -> open Recruit Menu at this Barracks!
    const tappedBarracks = this.barracks.find(
      (b) => b.hp > 0 && b.col === col && b.row === row
    );
    if (tappedBarracks) {
      gameAudio.playSfx('select');
      gameHaptics.light();
      if (tappedBarracks.owner === 'player') {
        this.selectedTile = { col, row };
        this.activeMenu = {
          type: 'recruit',
          origin: { col, row },
          sourceName: tappedBarracks.name,
        };
        this.infoTitle = `${tappedBarracks.name.toUpperCase()} — FORWARD RECRUITMENT`;
        this.infoSub = 'Recruit fresh troops directly on the front line!';
      } else {
        this.infoTitle = 'ENEMY WAR CAMP';
        this.infoSub = 'Move any allied unit onto this camp to capture it into a Forward Barracks!';
      }
      this.redrawHighlights();
      this.emitHud();
      return;
    }

    // 4. Clicking an existing Tower -> inspect it + show range + Upgrade / Sell / Garrison menu
    const tappedTower = this.towers.find((t) => t.hp > 0 && t.col === col && t.row === row);
    if (tappedTower) {
      gameAudio.playSfx('select');
      gameHaptics.light();
      this.inspectedTowerId = tappedTower.id;
      this.activeMenu = this.buildTowerMenuState(tappedTower);
      const effRange = getTowerEffectiveRange(tappedTower, this.weather);
      const terrain = getTerrainAt(col, row);
      const hillNote = terrain === 'hills' ? ' (+1 Hill)' : '';
      const rainNote = this.weather === 'rain' ? ' (-1 Rain)' : '';
      const splashNote = tappedTower.splash ? ' • Splash AoE' : '';
      const lv = tappedTower.level ?? 1;
      const garNote = tappedTower.garrisonedUnit
        ? ` • 🛡 ${tappedTower.garrisonedUnit.name} (+30% ATK, +1 Shot)`
        : '';
      this.infoTitle = `${tappedTower.name.toUpperCase()} LV${lv} — HP ${tappedTower.hp}/${tappedTower.maxHp}`;
      this.infoSub = `ATK ${tappedTower.atk} • RNG ${effRange}${hillNote}${rainNote}${splashNote}${garNote}`;
      this.redrawHighlights();
      this.emitHud();
      return;
    }

    // 4b. Clicking an existing Barricade / Stone Gate -> open Upgrade / Sell menu
    const tappedBarricade = this.barricades.find((b) => b.hp > 0 && b.col === col && b.row === row);
    if (tappedBarricade) {
      gameAudio.playSfx('select');
      const lv = tappedBarricade.level ?? 1;
      const woodCost = Math.round(STONE_GATE_WOOD_COST * (this.playerFaction === 'rome' ? 0.85 : 1));
      const sellWoodRefund = Math.round((lv >= 2 ? this.getBarricadeWoodCost() + woodCost : this.getBarricadeWoodCost()) * 0.5);
      this.activeMenu = {
        type: 'barricade_upgrade',
        barricadeId: tappedBarricade.id,
        col: tappedBarricade.col,
        row: tappedBarricade.row,
        level: lv,
        hp: tappedBarricade.hp,
        maxHp: tappedBarricade.maxHp,
        upgradeGoldCost: STONE_GATE_GOLD_COST,
        upgradeWoodCost: woodCost,
        sellWoodRefund,
      };
      this.infoTitle = `${lv >= 2 ? 'STONE GATE' : 'WOODEN BARRICADE'} — HP ${tappedBarricade.hp}/${tappedBarricade.maxHp}`;
      this.infoSub = lv >= 2
        ? 'Fortified Stone Gate blocking enemy march.'
        : 'Upgrade to Stone Gate (120 HP) or sell for 50% Wood.';
      this.redrawHighlights();
      this.emitHud();
      return;
    }

    // 5. Clicking an enemy -> inspect stats + show Enemy Intent Threat Zone!
    if (tappedUnit && tappedUnit.faction === 'enemy') {
      gameAudio.playSfx('select');
      gameHaptics.light();
      this.inspectedEnemyId = tappedUnit.id;
      const terrain = getTerrainAt(col, row);
      const armourStr = tappedUnit.armour > 0 ? ` • Armour ${Math.round(tappedUnit.armour * 100)}%` : '';
      const rngStr = tappedUnit.attackRange > 1 ? ` • RNG ${getEffectiveAttackRange(tappedUnit, this.weather)}` : '';
      const siegeStr =
        tappedUnit.citadelDamageMult > 1
          ? ` • ${tappedUnit.citadelDamageMult.toFixed(1)}x Siege`
          : '';
      const specialStr =
        tappedUnit.kind === 'enemy_shaman'
          ? ' • Heals nearby enemies +15 HP'
          : tappedUnit.kind === 'raider_cavalry'
            ? ' • Fast Flanker'
            : '';
      const burnStr = (tappedUnit.burnTurns ?? 0) > 0 ? ` • 🔥${tappedUnit.burnTurns}T` : '';
      const poisStr = (tappedUnit.poisonTurns ?? 0) > 0 ? ` • ☠${tappedUnit.poisonTurns}T` : '';
      const slowStr = (tappedUnit.slowTurns ?? 0) > 0 ? ` • ❄${tappedUnit.slowTurns}T` : '';
      const brkStr = (tappedUnit.armourBreakTurns ?? 0) > 0 ? ` • 💔${tappedUnit.armourBreakTurns}T` : '';
      const ctrHint = getEnemyCounterHint(tappedUnit.kind as EnemyUnitKind);
      const bossTag = tappedUnit.isBoss ? ' [BOSS]' : '';
      this.infoTitle = `${tappedUnit.name.toUpperCase()}${bossTag} — HP ${tappedUnit.hp}/${tappedUnit.maxHp}`;
      this.infoSub = `ATK ${tappedUnit.atk} • MOV ${tappedUnit.moveRange}${rngStr}${armourStr}${siegeStr}${burnStr}${poisStr}${slowStr}${brkStr} • ${ctrHint}`;
      this.redrawHighlights();
      this.emitHud();
      return;
    }

    // 6. Clicking a Barrel -> inspect
    const barrel = this.barrels.find((b) => b.hp > 0 && b.col === col && b.row === row);
    if (barrel) {
      gameAudio.playSfx('select');
      this.infoTitle = 'SUPPLY BARREL';
      this.infoSub = 'Attack with any unit to smash for hidden gold, healing, or a tactical buff.';
      this.redrawHighlights();
      this.emitHud();
      return;
    }

    // 6b. Clicking a Relic Chest -> inspect
    const relic = this.relics.find((r) => r.col === col && r.row === row);
    if (relic) {
      gameAudio.playSfx('select');
      this.infoTitle = 'ANCIENT RELIC CHEST';
      this.infoSub = `Move any allied unit onto this tile to claim +${RELIC_GOLD_REWARD} Gold, +${RELIC_WOOD_REWARD} Wood, or +${RELIC_HEAL_REWARD} HP heal!`;
      this.redrawHighlights();
      this.emitHud();
      return;
    }

    // 6c. Clicking a Spike Trap -> inspect
    const trap = this.spikeTraps.find((st) => st.col === col && st.row === row);
    if (trap) {
      gameAudio.playSfx('select');
      this.infoTitle = `HIDDEN SPIKE TRAP — ${trap.damage} DMG`;
      this.infoSub = 'Springs when an enemy steps here, dealing heavy damage and halting their movement.';
      this.redrawHighlights();
      this.emitHud();
      return;
    }

    // 6d. Clicking a Capture Point (Neutral Village / Gold Mine) -> inspect
    const cp = this.capturePoints.find((c) => c.col === col && c.row === row);
    if (cp) {
      gameAudio.playSfx('select');
      const resLabel = cp.resourceKind === 'wood' ? 'Wood' : 'Gold';
      const status =
        cp.owner === 'player'
          ? `CAPTURED (+${CAPTURE_POINT_GOLD} ${resLabel}/turn)`
          : 'NEUTRAL (Move a unit here to capture)';
      this.infoTitle = `${cp.name.toUpperCase()} — ${status}`;
      this.infoSub =
        cp.owner === 'player'
          ? `Generates +${CAPTURE_POINT_GOLD} ${resLabel} & heals standing units +${VILLAGE_REGEN_AMOUNT} HP every turn!`
          : `Move any player unit onto this tile to claim +${CAPTURE_POINT_GOLD} ${resLabel} per turn.`;
      this.redrawHighlights();
      this.emitHud();
      return;
    }

    // 6e. Clicking an Ancient Ruin -> inspect
    const ruin = this.ancientRuins.find((ar) => ar.col === col && ar.row === row);
    if (ruin) {
      gameAudio.playSfx('select');
      this.infoTitle = ruin.explored ? 'ANCIENT RUINS (EXPLORED)' : 'ANCIENT RUINS (MYSTERY TILE)';
      this.infoSub = ruin.explored
        ? 'These ruins have already been searched.'
        : 'Move a player unit here to uncover reinforcements, treasure (+80G +60W), or a Raider ambush!';
      this.redrawHighlights();
      this.emitHud();
      return;
    }

    // 7. Clicking an empty Grass or Hill tile inside Territory -> open Build Tower / Wonder menu!
    const radius = ERA_CONFIG[this.era].territoryRadius;
    if (
      canBuildTowerAt(
        col,
        row,
        radius,
        this.units,
        this.barrels,
        this.towers,
        this.barricades,
        this.wonder,
        this.relics,
        this.capturePoints,
        this.ancientRuins
      )
    ) {
      gameAudio.playSfx('select');
      const terrain = getTerrainAt(col, row);
      this.selectedTile = { col, row };
      this.activeMenu = {
        type: 'build',
        col,
        row,
        terrainLabel: TERRAIN_INFO[terrain].label,
        hasHillBonus: terrain === 'hills',
      };
      this.infoTitle = `BUILD SITE — ${TERRAIN_INFO[terrain].label.toUpperCase()}`;
      this.infoSub =
        terrain === 'hills'
          ? 'Hills grant +1 Attack Range to towers built here! Choose a structure below.'
          : this.era === 'iron' && !this.wonderBuiltThisBattle
            ? 'Inside Citadel territory. Construct a tower or your unique Iron Age Great Wonder.'
            : 'Inside Citadel territory. Choose a defensive tower to construct.';
      this.redrawHighlights();
      this.emitHud();
      return;
    }

    // 7b. Clicking an empty Road tile inside Territory -> open Build Barricade menu!
    if (
      canBuildBarricadeAt(
        col,
        row,
        radius,
        this.units,
        this.barrels,
        this.towers,
        this.barricades,
        this.wonder,
        this.relics,
        this.spikeTraps,
        this.capturePoints,
        this.ancientRuins
      )
    ) {
      gameAudio.playSfx('select');
      this.selectedTile = { col, row };
      this.activeMenu = { type: 'barricade', col, row };
      const bWood = this.getBarricadeWoodCost();
      const bHp = this.getBarricadeMaxHp();
      this.infoTitle = 'ROAD FORTIFICATION — WOODEN BARRICADE';
      this.infoSub = `Build a Wooden Barricade (${bWood} Wood, ${bHp} HP) to halt raiders on the road.`;
      this.redrawHighlights();
      this.emitHud();
      return;
    }

    // 8. Otherwise inspect terrain / resource tile
    const terrain = getTerrainAt(col, row);
    const resTile = getResourceTileAt(col, row);
    if (resTile) {
      const resLabel = resTile.kind === 'wood' ? 'Wood' : 'Gold';
      const amt =
        resTile.kind === 'gold' && this.playerFaction === 'persia'
          ? Math.round(resTile.amount * 1.25)
          : resTile.amount;
      this.infoTitle = `${resTile.label.toUpperCase()} — RESOURCE CAMP`;
      this.infoSub = `End your turn with a player unit here for +${amt} bonus ${resLabel}!`;
    } else {
      const info = TERRAIN_INFO[terrain];
      const outsideNote =
        (terrain === 'grass' || terrain === 'hills' || terrain === 'road') &&
        !isInsideTerritory(col, row, radius, this.towers)
          ? ' • Outside territory border (Advance Era to expand)'
          : '';
      this.infoTitle = info.label.toUpperCase();
      this.infoSub = `${info.bonusText}${outsideNote}`;
    }

    this.redrawHighlights();
    this.emitHud();
  }

  private selectUnit(unit: UnitData): void {
    gameAudio.playSfx('select');
    this.selectedUnitId = unit.id;
    this.trapPlacementMode = false;
    this.trapTargetTiles = [];
    const bonusMove = this.forcedMarchTurns > 0 ? 1 : 0;
    this.reachableTiles = getReachableTiles(
      unit,
      this.units,
      this.barrels,
      this.towers,
      this.barricades,
      this.wonder,
      bonusMove
    );
    this.attackTargets = getAttackTargets(unit, this.units, this.barrels, this.weather, this.enemyFortress);
    this.healTargets = getHealTargets(unit, this.units);

    const terrain = getTerrainAt(unit.col, unit.row);
    const resTile = getResourceTileAt(unit.col, unit.row);
    const range = getEffectiveAttackRange(unit, this.weather);
    const atk = getEffectiveAttackPower(unit, this.units, this.weather);
    const effMov = unit.moveRange + bonusMove;

    let status: string;
    if (unit.hasAttacked) {
      status = 'Done for this turn';
    } else if (unit.kind === 'priestess') {
      status =
        this.healTargets.length > 0
          ? 'Tap green ally to Heal +25 HP & Cleanse'
          : unit.hasMoved
            ? 'Moved (no wounded adjacent allies)'
            : 'Tap blue to move near wounded allies';
    } else if (unit.hasMoved) {
      status =
        this.attackTargets.length > 0
          ? 'Tap a red target to attack'
          : 'Moved (no targets in range)';
    } else {
      status = 'Tap blue to move or red to attack';
    }

    const bonuses: string[] = [];
    if (unit.heroicTitle) {
      bonuses.unshift(`★★ "${unit.heroicTitle}"`);
    }
    if (unit.isCommander) {
      bonuses.push('Aura +20% ATK/DEF');
    } else if (isAdjacentToCommander(unit, this.units)) {
      bonuses.push('Cmd Aura (+20%)');
    }
    if ((unit.rallyBuffTurns ?? 0) > 0) {
      bonuses.push('Rally Cry (+20% ATK)');
    }
    if (this.forcedMarchTurns > 0) {
      bonuses.push(`Forced March (+1 MOV, ${this.forcedMarchTurns}T)`);
    }
    if (unit.kind === 'war_elephant') {
      bonuses.push('Knockback (Crash +12)');
    } else if (unit.kind === 'sapper') {
      bonuses.push(`Trap ${this.getSpikeTrapWoodCost()}W`);
    } else if (unit.kind === 'priestess') {
      bonuses.push('Heal +25 & Cleanse');
    }
    if (this.weather === 'rain') {
      if (unit.kind === 'archer') {
        bonuses.push('Rain (-1 RNG)');
      } else if (isPlayerMeleeUnit(unit)) {
        bonuses.push('Rain (+15% ATK)');
      }
    }
    if (unit.kind === 'hoplite' && hasAdjacentAlly(unit, this.units)) {
      if (this.playerFaction === 'greece') {
        bonuses.push('Greece (+25% DEF)');
      }
      if (this.classicalDoctrine === 'greek_phalanx') {
        bonuses.push('Phalanx (+30% DEF)');
      }
    }
    if (resTile) {
      const amt =
        resTile.kind === 'gold' && this.playerFaction === 'persia'
          ? Math.round(resTile.amount * 1.25)
          : resTile.amount;
      bonuses.push(`+${amt} ${resTile.kind === 'wood' ? 'Wood' : 'Gold'}/T`);
    }

    let rankStr = '';
    if (unit.isCommander) {
      const lv = unit.level ?? 1;
      const xp = unit.xp ?? 0;
      rankStr =
        lv >= COMMANDER_MAX_LEVEL
          ? ` (Lv${lv} MAX)`
          : ` (Lv${lv} XP ${xp}/${COMMANDER_XP_THRESHOLDS[lv]})`;
    } else if (unit.veterancy === 2) {
      rankStr = ` [★★ ELITE • ${unit.kills ?? 0}K]`;
    } else if (unit.veterancy === 1) {
      rankStr = ` [★ VETERAN • ${unit.kills ?? 0}K]`;
    } else if ((unit.kills ?? 0) > 0) {
      rankStr = ` [${unit.kills}K]`;
    }

    const statsPart =
      unit.kind === 'priestess'
        ? `HP ${unit.hp}/${unit.maxHp} • HEAL +${PRIESTESS_HEAL_AMOUNT} • MOV ${effMov}`
        : `HP ${unit.hp}/${unit.maxHp} • ATK ${atk} • RNG ${range} • MOV ${effMov}`;
    const bonusPart = bonuses.length > 0 ? ` • ${bonuses.join(' • ')}` : '';
    this.infoTitle = `${unit.name.toUpperCase()}${rankStr} — ${statsPart}`;
    this.infoSub = `${TERRAIN_INFO[terrain].label}${bonusPart} • ${status}`;

    this.redrawHighlights();
    this.emitHud();
  }

  public buildTower(kind: TowerKind, col: number, row: number): boolean {
    if (this.screenState !== 'playing' || this.phase !== 'player' || this.busyAnimating) return false;
    const activeTowers = this.towers.filter((t) => t.hp > 0).length;
    const cap = getTowerCapForEra(this.era);
    if (activeTowers >= cap) {
      const pos = this.tileToScreen(col, row);
      this.spawnFloatingText(pos.x, pos.y - 24, `TOWER CAP (${activeTowers}/${cap})!`, '#fca5a5');
      return false;
    }
    const bp = TOWER_BLUEPRINTS[kind];
    if (!isEraAtLeast(this.era, bp.minEra)) return false;
    const { woodCost, goldCost } = this.getTowerCosts(kind);
    if (this.wood < woodCost || this.gold < goldCost) return false;

    const radius = ERA_CONFIG[this.era].territoryRadius;
    if (
      !canBuildTowerAt(
        col,
        row,
        radius,
        this.units,
        this.barrels,
        this.towers,
        this.barricades,
        this.wonder,
        this.relics
      )
    ) {
      return false;
    }

    this.wood -= woodCost;
    this.gold -= goldCost;

    const hasRomanEng = this.classicalDoctrine === 'roman_engineering';
    const hasImperialSiege =
      this.ironDoctrine === 'imperial_siege' && (kind === 'ballista' || kind === 'catapult');
    const romeHpMult = this.playerFaction === 'rome' ? 1.25 : 1;
    const maxHp = Math.round(bp.maxHp * (hasRomanEng ? 1.3 : 1) * romeHpMult);
    const atk = hasImperialSiege ? Math.round(bp.atk * 1.35) : bp.atk;
    const splash = bp.splash || (hasImperialSiege && kind === 'ballista');
    const upgraded = hasRomanEng || hasImperialSiege;

    const tower: TowerData = {
      id: `tower_${this.nextEntityId++}`,
      kind,
      name: bp.name,
      col,
      row,
      hp: maxHp,
      maxHp,
      atk,
      range: bp.range,
      splash,
      upgraded,
      level: 1,
      investedGold: goldCost,
      investedWood: woodCost,
      garrisonedUnit: null,
    };

    this.towers.push(tower);
    this.towersBuiltCount += 1;
    if (this.tutorialStep === 2) {
      this.tutorialStep = 3;
    }
    this.createTowerVisual(tower);
    this.redrawTerritoryBorder();

    const pos = this.tileToScreen(col, row);
    gameAudio.playSfx('tower_build');
    gameHaptics.medium();
    this.spawnBurst(pos.x, pos.y, 0xd4af63, 14);
    this.spawnFloatingText(pos.x, pos.y - 18, `${bp.name} Built!`, '#fde047');

    this.activeMenu = null;
    this.selectedTile = null;
    this.inspectedTowerId = tower.id;
    const effRange = getTowerEffectiveRange(tower, this.weather);
    this.infoTitle = `${tower.name.toUpperCase()} LV1 — HP ${tower.hp}/${tower.maxHp}`;
    this.infoSub = `ATK ${tower.atk} • RNG ${effRange}${tower.splash ? ' • Splash AoE' : ''} • Expands territory +2`;

    this.redrawHighlights();
    this.emitHud();
    return true;
  }

  private getTowerUpgradeCosts(tower: TowerData): { woodCost: number; goldCost: number } {
    const bp = TOWER_BLUEPRINTS[tower.kind];
    const lv = tower.level ?? 1;
    const mult = lv === 1 ? 0.9 : 1.45;
    const { woodMult, goldMult } = this.getTowerCostMultipliers();
    return {
      woodCost: Math.max(15, Math.round(bp.woodCost * mult * woodMult)),
      goldCost: Math.max(15, Math.round(bp.goldCost * mult * goldMult)),
    };
  }

  private getTowerSellRefund(tower: TowerData): { woodRefund: number; goldRefund: number } {
    const bp = TOWER_BLUEPRINTS[tower.kind];
    const invW = tower.investedWood ?? bp.woodCost;
    const invG = tower.investedGold ?? bp.goldCost;
    return {
      woodRefund: Math.max(5, Math.round(invW * TOWER_SELL_REFUND_RATE)),
      goldRefund: Math.max(5, Math.round(invG * TOWER_SELL_REFUND_RATE)),
    };
  }

  private getFreeAdjacentTile(col: number, row: number): TileCoord | null {
    const dirs = [
      { dc: 0, dr: 1 },
      { dc: -1, dr: 0 },
      { dc: 1, dr: 0 },
      { dc: 0, dr: -1 },
      { dc: -1, dr: 1 },
      { dc: 1, dr: 1 },
      { dc: -1, dr: -1 },
      { dc: 1, dr: -1 },
    ];
    for (const d of dirs) {
      const nc = col + d.dc;
      const nr = row + d.dr;
      if (!isInsideGrid(nc, nr) || !isTilePassable(nc, nr) || isCitadelTile(nc, nr)) continue;
      const blocked =
        this.units.some((u) => u.hp > 0 && u.col === nc && u.row === nr) ||
        this.towers.some((t) => t.hp > 0 && t.col === nc && t.row === nr) ||
        this.barricades.some((b) => b.hp > 0 && b.col === nc && b.row === nr) ||
        this.barrels.some((b) => b.hp > 0 && b.col === nc && b.row === nr) ||
        (this.wonder && this.wonder.hp > 0 && this.wonder.col === nc && this.wonder.row === nr);
      if (!blocked) return { col: nc, row: nr };
    }
    return null;
  }

  private buildTowerMenuState(tower: TowerData): ActiveMenuState {
    const lv = (tower.level ?? 1) as 1 | 2 | 3;
    const upg = this.getTowerUpgradeCosts(tower);
    const refund = this.getTowerSellRefund(tower);
    const canUngarrison =
      Boolean(tower.garrisonedUnit) && this.getFreeAdjacentTile(tower.col, tower.row) !== null;
    return {
      type: 'tower',
      towerId: tower.id,
      name: tower.name,
      kind: tower.kind,
      level: lv,
      hp: tower.hp,
      maxHp: tower.maxHp,
      atk: tower.atk,
      range: getTowerEffectiveRange(tower, this.weather),
      upgradeGoldCost: upg.goldCost,
      upgradeWoodCost: upg.woodCost,
      canUpgrade: lv < 3 && this.gold >= upg.goldCost && this.wood >= upg.woodCost,
      sellGoldRefund: refund.goldRefund,
      sellWoodRefund: refund.woodRefund,
      garrisonedUnitName: tower.garrisonedUnit ? tower.garrisonedUnit.name : null,
      canUngarrison,
      targetPriority: tower.targetPriority ?? 'closest',
    };
  }

  public cycleTowerTargetPriority(towerId: string): boolean {
    const tower = this.towers.find((t) => t.id === towerId && t.hp > 0);
    if (!tower) return false;
    const order: TowerTargetPriority[] = ['closest', 'lowest_hp', 'boss_siege'];
    const cur = tower.targetPriority ?? 'closest';
    const next = order[(order.indexOf(cur) + 1) % order.length];
    tower.targetPriority = next;
    gameAudio.playSfx('select', 0.85);
    gameHaptics.light();
    this.activeMenu = this.buildTowerMenuState(tower);
    this.emitHud();
    return true;
  }

  public buildBarracks(col: number, row: number): boolean {
    if (this.screenState !== 'playing' || this.phase !== 'player' || this.busyAnimating) return false;
    if (this.gold < BARRACKS_GOLD_COST || this.wood < BARRACKS_WOOD_COST) return false;
    const radius = ERA_CONFIG[this.era].territoryRadius;
    if (!isInsideTerritory(col, row, radius, this.towers)) return false;
    if (getTerrainAt(col, row) !== 'grass') return false;
    if (
      this.units.some((u) => u.hp > 0 && u.col === col && u.row === row) ||
      this.towers.some((t) => t.hp > 0 && t.col === col && t.row === row) ||
      this.barracks.some((b) => b.hp > 0 && b.col === col && b.row === row)
    ) {
      return false;
    }

    this.gold -= BARRACKS_GOLD_COST;
    this.wood -= BARRACKS_WOOD_COST;
    const bk: BarracksData = {
      id: `barracks_${this.nextEntityId++}`,
      col,
      row,
      hp: BARRACKS_MAX_HP,
      maxHp: BARRACKS_MAX_HP,
      owner: 'player',
      name: 'Forward Barracks',
    };
    this.barracks.push(bk);
    this.createBarracksVisual(bk);
    this.redrawFogOfWar();

    const pos = this.tileToScreen(col, row);
    gameAudio.playSfx('tower_build');
    gameHaptics.medium();
    this.spawnBurst(pos.x, pos.y, 0x3b82f6, 14);
    this.spawnFloatingText(pos.x, pos.y - 20, 'BARRACKS BUILT!', '#93c5fd');
    this.activeMenu = null;
    this.selectedTile = null;
    this.infoTitle = 'FORWARD BARRACKS BUILT';
    this.infoSub = 'Tap the Barracks anytime to recruit troops directly at the front line!';
    this.redrawHighlights();
    this.emitHud();
    return true;
  }

  public togglePhalanx(): boolean {
    if (!this.selectedUnitId || this.phase !== 'player') return false;
    const unit = this.units.find((u) => u.id === this.selectedUnitId && u.hp > 0);
    if (!unit || unit.kind !== 'hoplite') return false;
    unit.inPhalanx = !unit.inPhalanx;
    const pos = this.tileToScreen(unit.col, unit.row);
    gameAudio.playSfx('buff', 0.8);
    gameHaptics.light();
    this.spawnFloatingText(
      pos.x,
      pos.y - 20,
      unit.inPhalanx ? '🛡 PHALANX (+35% DEF)' : 'PHALANX OFF',
      unit.inPhalanx ? '#7dd3fc' : '#cbd5e1'
    );
    this.selectUnit(unit);
    return true;
  }

  private getAdjacentTombstoneForSelected(): TombstoneData | null {
    if (!this.selectedUnitId || this.phase !== 'player') return null;
    const u = this.units.find((x) => x.id === this.selectedUnitId && x.hp > 0);
    if (!u || u.kind !== 'sorceress' || u.hasAttacked) return null;
    return (
      this.tombstones.find(
        (ts) =>
          chebyshev({ col: u.col, row: u.row }, { col: ts.col, row: ts.row }) <= 2 &&
          !this.units.some((other) => other.hp > 0 && other.col === ts.col && other.row === ts.row)
      ) ?? null
    );
  }

  public raiseSkeletonFromTombstone(): boolean {
    const ts = this.getAdjacentTombstoneForSelected();
    if (!ts || !this.selectedUnitId) return false;
    const sorc = this.units.find((u) => u.id === this.selectedUnitId && u.hp > 0);
    if (!sorc) return false;
    const activeSkels = this.units.filter((u) => u.hp > 0 && u.faction === 'player' && u.kind === 'skeleton').length;
    if (activeSkels >= MAX_SKELETONS) {
      const sp = this.tileToScreen(sorc.col, sorc.row);
      this.spawnFloatingText(sp.x, sp.y - 26, `MAX ${MAX_SKELETONS} SKELETONS!`, '#fca5a5');
      return false;
    }

    const idx = this.tombstones.findIndex((t) => t.id === ts.id);
    if (idx >= 0) this.tombstones.splice(idx, 1);
    const tv = this.tombstoneVisuals.get(ts.id);
    if (tv) {
      tv.container.destroy();
      this.tombstoneVisuals.delete(ts.id);
    }

    sorc.hasAttacked = true;
    sorc.hasMoved = true;
    this.refreshUnitVisual(sorc);

    const skel = this.spawnPlayerUnit('skeleton', ts.col, ts.row, false);
    const pos = this.tileToScreen(ts.col, ts.row);
    gameAudio.playSfx('buff', 1.0);
    gameHaptics.medium();
    this.playVfxAnim('fx_necro_raise', pos.x, pos.y - 6, 1.3);
    this.spawnBurst(pos.x, pos.y, 0xa855f7, 16);
    this.spawnFloatingText(pos.x, pos.y - 22, '💀 SKELETON RAISED!', '#d8b4fe');
    this.clearSelection();
    this.selectUnit(skel);
    return true;
  }

  private getAdjacentBridgeForSelected(): TileCoord | null {
    if (!this.selectedUnitId || this.phase !== 'player') return null;
    const u = this.units.find((x) => x.id === this.selectedUnitId && x.hp > 0);
    if (!u || (u.kind !== 'sapper' && u.kind !== 'master_engineer') || u.hasAttacked) return null;
    const dirs = [
      { dc: 0, dr: -1 },
      { dc: 0, dr: 1 },
      { dc: -1, dr: 0 },
      { dc: 1, dr: 0 },
    ];
    for (const d of dirs) {
      const nc = u.col + d.dc;
      const nr = u.row + d.dr;
      if (!isInsideGrid(nc, nr)) continue;
      if (getTerrainAt(nc, nr) === 'bridge' && !this.units.some((o) => o.hp > 0 && o.col === nc && o.row === nr)) {
        return { col: nc, row: nr };
      }
    }
    return null;
  }

  public sabotageAdjacentBridge(): boolean {
    const bridge = this.getAdjacentBridgeForSelected();
    if (!bridge || this.wood < SABOTAGE_WOOD_COST || !this.selectedUnitId) return false;
    const key = coordKey(bridge.col, bridge.row);
    if ((this.bridgeCooldowns.get(key) ?? 0) > 0) {
      const pos = this.tileToScreen(bridge.col, bridge.row);
      this.spawnFloatingText(pos.x, pos.y - 24, 'REINFORCED BRIDGE!', '#fca5a5');
      return false;
    }
    const sapper = this.units.find((u) => u.id === this.selectedUnitId && u.hp > 0);
    if (!sapper) return false;

    this.wood -= SABOTAGE_WOOD_COST;
    sapper.hasAttacked = true;
    sapper.hasMoved = true;
    this.refreshUnitVisual(sapper);

    setMapTerrainAt(bridge.col, bridge.row, 'water');
    this.brokenBridges.push({ col: bridge.col, row: bridge.row, turnsLeft: SABOTAGE_TURNS });
    this.bridgeCooldowns.set(key, SABOTAGE_TURNS + 4);
    const img = this.tileBaseImages[bridge.row]?.[bridge.col];
    if (img) img.setTexture('tile_water');

    const pos = this.tileToScreen(bridge.col, bridge.row);
    gameAudio.playSfx('barrel_smash', 1.0);
    gameHaptics.heavy();
    this.spawnBurst(pos.x, pos.y, 0x38bdf8, 18);
    this.spawnFloatingText(pos.x, pos.y - 22, `BRIDGE SABOTAGED (${SABOTAGE_TURNS}T)!`, '#fbbf24');
    this.clearSelection();
    this.emitHud();
    return true;
  }

  public upgradeTower(towerId: string): boolean {
    if (this.screenState !== 'playing' || this.phase !== 'player' || this.busyAnimating) return false;
    const tower = this.towers.find((t) => t.id === towerId && t.hp > 0);
    if (!tower) return false;
    const curLv = (tower.level ?? 1) as 1 | 2 | 3;
    if (curLv >= 3) return false;

    const { woodCost, goldCost } = this.getTowerUpgradeCosts(tower);
    if (this.wood < woodCost || this.gold < goldCost) return false;

    this.wood -= woodCost;
    this.gold -= goldCost;
    tower.level = (curLv + 1) as 2 | 3;
    tower.upgraded = true;
    tower.investedWood = (tower.investedWood ?? TOWER_BLUEPRINTS[tower.kind].woodCost) + woodCost;
    tower.investedGold = (tower.investedGold ?? TOWER_BLUEPRINTS[tower.kind].goldCost) + goldCost;
    tower.atk = Math.round(tower.atk * (1 + TOWER_UPGRADE_ATK_MULT));
    tower.maxHp += TOWER_UPGRADE_HP_BONUS;
    tower.hp = Math.min(tower.maxHp, tower.hp + TOWER_UPGRADE_HP_BONUS);
    if (tower.level === 3) {
      tower.range += 1;
    }

    this.refreshTowerVisual(tower);
    const pos = this.tileToScreen(tower.col, tower.row);
    gameAudio.playSfx('tower_build', 1.0);
    gameHaptics.medium();
    this.spawnBurst(pos.x, pos.y, 0xfacc15, 16);
    this.spawnFloatingText(pos.x, pos.y - 22, `UPGRADED LV${tower.level}!`, '#fde047');

    this.activeMenu = this.buildTowerMenuState(tower);
    this.infoTitle = `${tower.name.toUpperCase()} LV${tower.level} — HP ${tower.hp}/${tower.maxHp}`;
    this.infoSub = `ATK ${tower.atk} • RNG ${getTowerEffectiveRange(tower, this.weather)} • Upgraded!`;
    this.redrawHighlights();
    this.emitHud();
    return true;
  }

  public sellTower(towerId: string): boolean {
    if (this.screenState !== 'playing' || this.phase !== 'player' || this.busyAnimating) return false;
    const idx = this.towers.findIndex((t) => t.id === towerId && t.hp > 0);
    if (idx < 0) return false;
    const tower = this.towers[idx];
    const { woodRefund, goldRefund } = this.getTowerSellRefund(tower);

    this.wood += woodRefund;
    this.gold += goldRefund;

    const pos = this.tileToScreen(tower.col, tower.row);
    const tv = this.towerVisuals.get(tower.id);
    if (tv) {
      tv.container.destroy();
      this.towerVisuals.delete(tower.id);
    }

    // Safely deploy any garrisoned unit back onto this tile
    const garUnit = tower.garrisonedUnit;
    tower.garrisonedUnit = null;
    tower.hp = 0;
    this.towers.splice(idx, 1);

    if (garUnit && garUnit.hp > 0) {
      garUnit.col = tower.col;
      garUnit.row = tower.row;
      this.units.push(garUnit);
      this.createUnitVisual(garUnit);
      this.positionUnitVisual(garUnit);
    }

    this.inspectedTowerId = null;
    this.inspectedEnemyId = null;
    this.activeMenu = null;
    this.redrawTerritoryBorder();
    this.redrawCommanderAura();
    gameAudio.playSfx('gold_pickup', 0.9);
    gameHaptics.light();
    this.spawnBurst(pos.x, pos.y, 0xf5c542, 12);
    this.spawnFloatingText(pos.x, pos.y - 18, `+${goldRefund}G +${woodRefund}W`, '#fde047');
    this.infoTitle = `${tower.name.toUpperCase()} SOLD`;
    this.infoSub = `Refunded +${goldRefund} Gold and +${woodRefund} Wood (60%).`;
    this.redrawHighlights();
    this.emitHud();
    return true;
  }

  private getGarrisonTargetForSelected(): TowerData | null {
    if (this.screenState !== 'playing' || this.phase !== 'player' || !this.selectedUnitId) return null;
    const unit = this.units.find((u) => u.id === this.selectedUnitId && u.hp > 0);
    if (!unit || unit.faction !== 'player' || unit.hasAttacked) return null;
    // Large mounted, siege, and flying units cannot garrison inside watchtowers
    if (
      unit.kind === 'war_elephant' ||
      unit.kind === 'cavalry' ||
      unit.kind === 'war_chariot' ||
      unit.kind === 'camel_archer' ||
      unit.kind === 'mobile_catapult' ||
      unit.kind === 'sky_guardian'
    ) {
      return null;
    }

    const adj = this.towers.find(
      (t) =>
        t.hp > 0 &&
        !t.garrisonedUnit &&
        chebyshev({ col: unit.col, row: unit.row }, { col: t.col, row: t.row }) === 1
    );
    return adj ?? null;
  }

  public garrisonSelectedUnit(): boolean {
    const tower = this.getGarrisonTargetForSelected();
    if (!tower || !this.selectedUnitId) return false;
    const uIdx = this.units.findIndex((u) => u.id === this.selectedUnitId && u.hp > 0);
    if (uIdx < 0) return false;

    const unit = this.units[uIdx];
    unit.hasMoved = true;
    unit.hasAttacked = true;
    this.units.splice(uIdx, 1);

    const uv = this.unitVisuals.get(unit.id);
    if (uv) {
      uv.container.destroy();
      this.unitVisuals.delete(unit.id);
    }

    tower.garrisonedUnit = unit;
    this.refreshTowerVisual(tower);
    this.clearSelection();
    this.inspectedTowerId = tower.id;
    this.activeMenu = this.buildTowerMenuState(tower);
    this.redrawCommanderAura();

    const pos = this.tileToScreen(tower.col, tower.row);
    gameAudio.playSfx('buff', 0.9);
    gameHaptics.medium();
    this.spawnBurst(pos.x, pos.y, 0x38bdf8, 12);
    this.spawnFloatingText(pos.x, pos.y - 20, `GARRISONED! +30% ATK`, '#7dd3fc');
    this.infoTitle = `${tower.name.toUpperCase()} — GARRISONED`;
    this.infoSub = `${unit.name} inside: +30% ATK, +1 extra shot, & +${GARRISON_HEAL_AMOUNT} HP/turn.`;
    this.redrawHighlights();
    this.emitHud();
    return true;
  }

  public ungarrisonTower(towerId: string): boolean {
    if (this.screenState !== 'playing' || this.phase !== 'player' || this.busyAnimating) return false;
    const tower = this.towers.find((t) => t.id === towerId && t.hp > 0);
    if (!tower || !tower.garrisonedUnit) return false;

    const freeTile = this.getFreeAdjacentTile(tower.col, tower.row);
    if (!freeTile) return false;

    const unit = tower.garrisonedUnit;
    tower.garrisonedUnit = null;
    unit.col = freeTile.col;
    unit.row = freeTile.row;
    unit.hasMoved = false;
    unit.hasAttacked = false;

    this.units.push(unit);
    this.createUnitVisual(unit);
    this.positionUnitVisual(unit);
    this.refreshTowerVisual(tower);
    this.redrawCommanderAura();

    const pos = this.tileToScreen(unit.col, unit.row);
    gameAudio.playSfx('move', 0.9);
    gameHaptics.light();
    this.spawnFloatingText(pos.x, pos.y - 18, `${unit.name} DEPLOYED`, '#86efac');

    this.activeMenu = null;
    this.inspectedTowerId = null;
    this.inspectedEnemyId = null;
    this.selectUnit(unit);
    return true;
  }

  private getReviveCommanderCost(): number {
    return COMMANDER_REVIVE_BASE_GOLD + Math.max(0, this.commanderDeaths - 1) * COMMANDER_REVIVE_STEP_GOLD;
  }

  private isCommanderAlive(): boolean {
    const onBoard = this.units.some((u) => u.isCommander && u.hp > 0);
    const inTower = this.towers.some((t) => t.hp > 0 && t.garrisonedUnit?.isCommander && t.garrisonedUnit.hp > 0);
    return onBoard || inTower;
  }

  public reviveCommander(): boolean {
    if (this.screenState !== 'playing' || this.phase !== 'player' || this.busyAnimating) return false;
    if (this.isCommanderAlive()) return false;
    const cost = this.getReviveCommanderCost();
    if (this.gold < cost) return false;

    const freeTiles = getAdjacentRecruitTiles(
      this.units,
      this.barrels,
      this.towers,
      this.barricades,
      this.wonder
    );
    if (freeTiles.length === 0) return false;

    this.gold -= cost;
    const spawn = freeTiles[0];
    const cmd = this.spawnPlayerUnit('commander', spawn.col, spawn.row, false);
    if (cmd && this.commanderLastLevel > 1) {
      const extraLevels = this.commanderLastLevel - 1;
      cmd.level = this.commanderLastLevel;
      cmd.xp = this.commanderLastXp;
      cmd.maxHp += extraLevels * COMMANDER_LEVEL_HP_BONUS;
      cmd.hp = cmd.maxHp;
      cmd.atk += extraLevels * COMMANDER_LEVEL_ATK_BONUS;
      this.refreshUnitVisual(cmd);
    }

    const pos = this.tileToScreen(spawn.col, spawn.row);
    gameAudio.playSfx('era_fanfare', 0.9);
    gameHaptics.success();
    this.spawnBurst(pos.x, pos.y, 0xfacc15, 18);
    this.spawnFloatingText(pos.x, pos.y - 22, 'COMMANDER REVIVED!', '#fde047');
    this.activeMenu = null;
    this.redrawCommanderAura();
    this.redrawHighlights();
    this.emitHud();
    return true;
  }

  public buildWonder(col: number, row: number): boolean {
    if (this.screenState !== 'playing' || this.phase !== 'player' || this.busyAnimating) return false;
    if (this.era !== 'iron' || this.wonderBuiltThisBattle) return false;
    if (this.gold < WONDER_GOLD_COST || this.wood < WONDER_WOOD_COST) return false;

    const radius = ERA_CONFIG[this.era].territoryRadius;
    if (
      !canBuildTowerAt(
        col,
        row,
        radius,
        this.units,
        this.barrels,
        this.towers,
        this.barricades,
        this.wonder,
        this.relics
      )
    ) {
      return false;
    }

    this.gold -= WONDER_GOLD_COST;
    this.wood -= WONDER_WOOD_COST;
    this.wonderBuiltThisBattle = true;

    const wonderName = PLAYER_FACTIONS[this.playerFaction].wonderName;
    const wonder: WonderData = {
      id: `wonder_${this.nextEntityId++}`,
      name: wonderName,
      col,
      row,
      hp: WONDER_MAX_HP,
      maxHp: WONDER_MAX_HP,
    };
    this.wonder = wonder;
    this.createWonderVisual(wonder);

    const pos = this.tileToScreen(col, row);
    gameAudio.playSfx('era_fanfare');
    this.spawnBurst(pos.x, pos.y, 0xfacc15, 24);
    this.cameras.main.shake(140, 0.004);
    this.spawnFloatingText(pos.x, pos.y - 24, `${wonderName.toUpperCase()} BUILT!`, '#fef08a');
    gameEvents.emit('banner', {
      text: `GREAT WONDER BUILT: ${wonderName.toUpperCase()} (+${WONDER_HEAL_AMOUNT} HP/TURN)`,
      kind: 'era',
    });

    this.activeMenu = null;
    this.selectedTile = null;
    this.inspectedTowerId = null;
    this.inspectedEnemyId = null;
    this.infoTitle = `${wonderName.toUpperCase()} (GREAT WONDER) — HP ${wonder.hp}/${wonder.maxHp}`;
    this.infoSub = `Heals all allied units & the Citadel by +${WONDER_HEAL_AMOUNT} HP at the start of every Player Turn.`;
    this.saveBattleState();
    this.redrawHighlights();
    this.emitHud();
    return true;
  }

  public buildBarricade(col: number, row: number): boolean {
    if (this.screenState !== 'playing' || this.phase !== 'player' || this.busyAnimating) return false;
    const woodCost = this.getBarricadeWoodCost();
    if (this.wood < woodCost) return false;

    const radius = ERA_CONFIG[this.era].territoryRadius;
    if (
      !canBuildBarricadeAt(
        col,
        row,
        radius,
        this.units,
        this.barrels,
        this.towers,
        this.barricades,
        this.wonder,
        this.relics
      )
    ) {
      return false;
    }

    this.wood -= woodCost;
    const maxHp = this.getBarricadeMaxHp();
    const barricade: BarricadeData = {
      id: `barricade_${this.nextEntityId++}`,
      col,
      row,
      hp: maxHp,
      maxHp,
    };
    this.barricades.push(barricade);
    this.createBarricadeVisual(barricade);

    const pos = this.tileToScreen(col, row);
    gameAudio.playSfx('tower_build');
    this.spawnBurst(pos.x, pos.y, 0xd97706, 12);
    this.spawnFloatingText(pos.x, pos.y - 18, 'Barricade Built!', '#fbbf24');

    this.activeMenu = null;
    this.selectedTile = null;
    this.infoTitle = `WOODEN BARRICADE — HP ${barricade.hp}/${barricade.maxHp}`;
    this.infoSub = 'Enemies must stop and destroy this barricade before marching past it.';
    this.redrawHighlights();
    this.emitHud();
    return true;
  }

  public upgradeBarricade(barricadeId: string): boolean {
    if (this.screenState !== 'playing' || this.phase !== 'player' || this.busyAnimating) return false;
    const br = this.barricades.find((b) => b.id === barricadeId && b.hp > 0);
    if (!br || (br.level ?? 1) >= 2) return false;
    const woodCost = Math.round(STONE_GATE_WOOD_COST * (this.playerFaction === 'rome' ? 0.85 : 1));
    if (this.wood < woodCost || this.gold < STONE_GATE_GOLD_COST) return false;
    this.wood -= woodCost;
    this.gold -= STONE_GATE_GOLD_COST;
    br.level = 2;
    const newMax = Math.round(STONE_GATE_MAX_HP * (this.playerFaction === 'rome' ? 1.25 : 1));
    br.maxHp = newMax;
    br.hp = newMax;
    const bv = this.barricadeVisuals.get(br.id);
    if (bv) {
      bv.sprite.setTexture('stone_gate');
      this.refreshBarricadeVisual(br);
    }
    const pos = this.tileToScreen(br.col, br.row);
    gameAudio.playSfx('tower_build');
    gameHaptics.medium();
    this.spawnBurst(pos.x, pos.y, 0x94a3b8, 16);
    this.spawnFloatingText(pos.x, pos.y - 24, `STONE GATE! (${newMax} HP)`, '#fde047');
    this.activeMenu = null;
    this.saveBattleState();
    this.redrawHighlights();
    this.emitHud();
    return true;
  }

  public sellBarricade(barricadeId: string): boolean {
    if (this.screenState !== 'playing' || this.phase !== 'player' || this.busyAnimating) return false;
    const br = this.barricades.find((b) => b.id === barricadeId && b.hp > 0);
    if (!br) return false;
    const lv = br.level ?? 1;
    const woodCost = Math.round(STONE_GATE_WOOD_COST * (this.playerFaction === 'rome' ? 0.85 : 1));
    const refund = Math.round((lv >= 2 ? this.getBarricadeWoodCost() + woodCost : this.getBarricadeWoodCost()) * 0.5);
    this.wood += refund;
    br.hp = 0;
    const bv = this.barricadeVisuals.get(br.id);
    if (bv) {
      bv.container.destroy();
      this.barricadeVisuals.delete(br.id);
    }
    const pos = this.tileToScreen(br.col, br.row);
    gameAudio.playSfx('gold_pickup');
    this.spawnFloatingText(pos.x, pos.y - 20, `+${refund}W REFUND`, '#fde047');
    this.activeMenu = null;
    this.saveBattleState();
    this.redrawHighlights();
    this.emitHud();
    return true;
  }

  public getPopulationCap(): number {
    const ownedVillages = this.capturePoints.filter((cp) => cp.owner === 'player').length;
    const eraIdx = Math.max(0, ERA_ORDER.indexOf(this.era));
    return Math.min(16, 6 + ownedVillages * 2 + eraIdx * 2);
  }

  public getPopulationUsed(): number {
    const active = this.units.filter((u) => u.hp > 0 && u.faction === 'player' && u.kind !== 'skeleton').length;
    const garrisoned = this.towers.filter((t) => t.hp > 0 && t.garrisonedUnit).length;
    return active + garrisoned;
  }

  public recruitUnit(kind: PlayerUnitKind): boolean {
    if (this.screenState !== 'playing' || this.phase !== 'player' || this.busyAnimating) return false;
    const bp = PLAYER_UNIT_BLUEPRINTS[kind];
    if (!bp.recruitable) return false;
    if (this.getPopulationUsed() >= this.getPopulationCap()) {
      const cPos = this.tileToScreen(CITADEL_POS.col, CITADEL_POS.row);
      this.spawnFloatingText(cPos.x, cPos.y - 36, 'POP FULL! Capture Villages', '#fca5a5');
      return false;
    }
    const effectiveMinEra =
      this.playerFaction === 'nusantara' && kind === 'war_elephant' ? 'classical' : bp.minEra;
    const effectiveCost =
      this.playerFaction === 'nusantara' && kind === 'war_elephant' ? 85 : bp.cost;
    const effectiveWoodCost = bp.woodCost ?? 0;
    if (!isEraAtLeast(this.era, effectiveMinEra)) return false;
    if (this.gold < effectiveCost || this.wood < effectiveWoodCost) return false;

    const recruitOrigin =
      this.activeMenu?.type === 'recruit' && this.activeMenu.origin ? this.activeMenu.origin : null;
    let spawnTile: TileCoord | null = null;
    if (recruitOrigin) {
      spawnTile = this.getFreeAdjacentTile(recruitOrigin.col, recruitOrigin.row);
    } else {
      const openTiles = getAdjacentRecruitTiles(
        this.units,
        this.barrels,
        this.towers,
        this.barricades,
        this.wonder
      );
      spawnTile = openTiles[0] ?? null;
    }
    if (!spawnTile) {
      this.infoTitle = 'NO EMPTY ADJACENT TILE';
      this.infoSub = 'Move a unit away to make space for recruitment.';
      this.emitHud();
      return false;
    }

    this.gold -= effectiveCost;
    this.wood -= effectiveWoodCost;
    this.activeMenu = null;
    this.selectedTile = null;

    const newUnit = this.spawnPlayerUnit(kind, spawnTile.col, spawnTile.row, true);
    this.redrawFogOfWar();
    gameHaptics.medium();
    this.selectUnit(newUnit);
    return true;
  }

  public requestAdvanceEra(): boolean {
    if (this.screenState !== 'playing' || this.phase !== 'player' || this.busyAnimating) return false;
    const cfg = ERA_CONFIG[this.era];
    if (!cfg.nextEra) return false;
    const { goldCost, woodCost } = getEraAdvanceCosts(this.era, this.playerFaction);
    if (this.gold < goldCost || this.wood < woodCost) return false;

    this.activeMenu = null;
    this.selectedTile = null;
    this.pendingDoctrineEra = cfg.nextEra as 'classical' | 'iron';
    gameAudio.playSfx('select');
    this.redrawHighlights();
    this.emitHud();
    return true;
  }

  public cancelDoctrineChoice(): void {
    if (this.pendingDoctrineEra !== null) {
      this.pendingDoctrineEra = null;
      this.emitHud();
    }
  }

  public chooseEraDoctrine(doctrine: EraDoctrine): boolean {
    if (this.screenState !== 'playing' || this.phase !== 'player' || this.busyAnimating) return false;
    const cfg = ERA_CONFIG[this.era];
    if (!cfg.nextEra) return false;
    const { goldCost, woodCost } = getEraAdvanceCosts(this.era, this.playerFaction);
    if (this.gold < goldCost || this.wood < woodCost) return false;

    const targetEra = cfg.nextEra;
    if (targetEra === 'classical' && doctrine !== 'roman_engineering' && doctrine !== 'greek_phalanx') {
      return false;
    }
    if (targetEra === 'iron' && doctrine !== 'imperial_siege' && doctrine !== 'elite_legion') {
      return false;
    }

    this.gold -= goldCost;
    this.wood -= woodCost;
    this.era = targetEra;
    this.pendingDoctrineEra = null;
    this.activeMenu = null;
    this.selectedTile = null;

    const cPos = this.tileToScreen(CITADEL_POS.col, CITADEL_POS.row);
    this.spawnBurst(cPos.x, cPos.y, 0x38bdf8, 22);
    this.cameras.main.shake(140, 0.004);
    gameAudio.playSfx('era_fanfare');

    if (targetEra === 'classical') {
      this.classicalDoctrine = doctrine as ClassicalDoctrine;
      if (doctrine === 'roman_engineering') {
        for (const t of this.towers) {
          if (t.hp <= 0) continue;
          const hpGain = Math.round(t.maxHp * 0.3);
          t.maxHp += hpGain;
          t.hp += hpGain;
          t.upgraded = true;
          this.refreshTowerVisual(t);
          const tp = this.tileToScreen(t.col, t.row);
          this.spawnFloatingText(tp.x, tp.y - 20, '+30% MAX HP!', '#7dd3fc');
        }
        this.infoTitle = 'CLASSICAL AGE — ROMAN ENGINEERING!';
        this.infoSub = 'Towers -20% cost & +30% Max HP • Cavalry Unlocked • Territory expanded to 4 tiles.';
        gameEvents.emit('banner', {
          text: 'CLASSICAL AGE: ROMAN ENGINEERING! Towers -20% Cost & +30% HP',
          kind: 'era',
        });
      } else {
        for (const u of this.units) {
          if (u.hp > 0 && u.faction === 'player' && u.kind === 'hoplite') {
            const up = this.tileToScreen(u.col, u.row);
            this.spawnFloatingText(up.x, up.y - 20, 'PHALANX READY!', '#7dd3fc');
          }
        }
        this.infoTitle = 'CLASSICAL AGE — GREEK PHALANX!';
        this.infoSub = 'Hoplites gain +30% Defence next to allies • Cavalry Unlocked • Territory expanded to 4 tiles.';
        gameEvents.emit('banner', {
          text: 'CLASSICAL AGE: GREEK PHALANX! Hoplites +30% Defence Near Allies',
          kind: 'era',
        });
      }
    } else if (targetEra === 'iron') {
      this.ironDoctrine = doctrine as IronDoctrine;
      if (doctrine === 'imperial_siege') {
        for (const t of this.towers) {
          if (t.hp <= 0) continue;
          if (t.kind === 'catapult' || t.kind === 'ballista') {
            t.atk = Math.round(t.atk * 1.35);
            t.splash = true;
            t.upgraded = true;
            this.refreshTowerVisual(t);
            const tp = this.tileToScreen(t.col, t.row);
            this.spawnFloatingText(tp.x, tp.y - 20, '+35% SIEGE!', '#fb923c');
          }
        }
        this.infoTitle = 'IRON AGE — IMPERIAL SIEGE!';
        this.infoSub = 'Catapults & Ballistas +35% DMG & wider splash • Catapult Unlocked • Territory 5 tiles.';
        gameEvents.emit('banner', {
          text: 'IRON AGE: IMPERIAL SIEGE! Artillery +35% DMG & Wider Splash',
          kind: 'era',
        });
      } else {
        for (const u of this.units) {
          if (u.hp <= 0 || u.faction !== 'player') continue;
          const hpBonus = Math.round(u.maxHp * 0.25);
          u.maxHp += hpBonus;
          u.hp = Math.min(u.maxHp, u.hp + hpBonus + 20);
          u.atk = Math.round(u.atk * 1.25);
          this.refreshUnitVisual(u);
          const up = this.tileToScreen(u.col, u.row);
          this.spawnFloatingText(up.x, up.y - 20, '+25% HP/ATK +20 HEAL!', '#fde047');
        }
        this.infoTitle = 'IRON AGE — ELITE LEGION!';
        this.infoSub = 'All units +25% HP/ATK & +20 Heal • Catapult Unlocked • Territory expanded to 5 tiles.';
        gameEvents.emit('banner', {
          text: 'IRON AGE: ELITE LEGION! All Units +25% HP/ATK & +20 Heal',
          kind: 'era',
        });
      }
    }

    if (targetEra === 'classical') {
      this.emitCommanderCallout('Classical Age dawns! Bring forth our Cavalry!', 'era');
    } else if (targetEra === 'iron') {
      this.emitCommanderCallout('Iron Age forged! Unleash the imperial siege!', 'era');
      this.tryUnlockAchievement('iron_emperor');
    }

    this.redrawTerritoryBorder();
    this.redrawHighlights();
    this.updateBgmMood();
    this.emitHud();
    return true;
  }

  public advanceEra(doctrine?: EraDoctrine): boolean {
    if (doctrine) {
      return this.chooseEraDoctrine(doctrine);
    }
    return this.requestAdvanceEra();
  }

  private performPlayerMove(unit: UnitData, destCol: number, destRow: number): void {
    this.busyAnimating = true;
    gameAudio.playSfx('move');

    const fromCol = unit.col;
    const fromRow = unit.row;
    const v = this.unitVisuals.get(unit.id);
    if (v && destCol !== fromCol) {
      v.sprite.setFlipX(destCol < fromCol);
    }
    if (v) {
      // Auto-flip sprite facing based on horizontal movement + subtle footstep dust!
      if (destCol < fromCol) v.sprite.setFlipX(true);
      else if (destCol > fromCol) v.sprite.setFlipX(false);
      if (!unit.isFlying) {
        const fromPos = this.tileToScreen(fromCol, fromRow);
        this.playVfxAnim('fx_dust_step', fromPos.x, fromPos.y + 6, 0.9);
      }
      this.tweens.add({
        targets: v.sprite,
        y: -11,
        duration: 110,
        yoyo: true,
        ease: 'Quad.easeOut',
      });
    }
    unit.col = destCol;
    unit.row = destRow;
    unit.hasMoved = true;
    // Classic Ancient Empires rule: Mobile Catapult moves OR fires per turn
    if (unit.kind === 'mobile_catapult') {
      unit.hasAttacked = true;
    }
    unit.movedTilesThisTurn = manhattan({ col: fromCol, row: fromRow }, { col: destCol, row: destRow });
    if (this.tutorialStep === 1) {
      this.tutorialStep = 2;
    }
    gameHaptics.light();

    // Capture Enemy Forward Camp -> converts into Player Forward Barracks!
    const enemyCamp = this.barracks.find(
      (b) => b.hp > 0 && b.owner === 'enemy' && b.col === destCol && b.row === destRow
    );
    if (enemyCamp) {
      enemyCamp.owner = 'player';
      enemyCamp.name = 'Captured Barracks';
      const bv = this.barracksVisuals.get(enemyCamp.id);
      if (bv) {
        bv.sprite.setTexture('barracks');
        bv.tag.setText('BARRACKS').setColor('#93c5fd');
      }
      const cPos = this.tileToScreen(destCol, destRow);
      gameAudio.playSfx('capture', 1.0);
      gameHaptics.success();
      this.spawnBurst(cPos.x, cPos.y, 0x3b82f6, 18);
      this.spawnFloatingText(cPos.x, cPos.y - 26, 'CAMP CAPTURED! BARRACKS!', '#93c5fd');
    }

    this.redrawFogOfWar();
    this.undoHistory.push({
      unitId: unit.id,
      fromCol,
      fromRow,
      toCol: destCol,
      toRow: destRow,
    });

    const targetPos = this.tileToScreen(destCol, destRow);
    const hillLift = getTerrainAt(destCol, destRow) === 'hills' ? -this.tileSize * 0.08 : 0;

    const finishMove = () => {
      this.busyAnimating = false;
      this.collectRelicAt(destCol, destRow);
      this.checkCapturePointAt(destCol, destRow, 'player');
      this.checkAncientRuinAt(destCol, destRow);
      this.redrawCommanderAura();
      this.refreshAllPlayerAuraVisuals();
      const nextTargets = getAttackTargets(unit, this.units, this.barrels, this.weather, this.enemyFortress);
      const nextHeals = getHealTargets(unit, this.units);
      const canRepair = this.getRepairTargetForUnit(unit) !== null;
      const canTrap =
        unit.kind === 'sapper' &&
        this.wood >= this.getSpikeTrapWoodCost() &&
        getValidSpikeTrapTiles(
          unit,
          this.units,
          this.barrels,
          this.towers,
          this.barricades,
          this.wonder,
          this.spikeTraps
        ).length > 0;
      if (nextTargets.length > 0 || nextHeals.length > 0 || canRepair || canTrap) {
        this.selectUnit(unit);
      } else {
        this.clearSelection();
      }
    };

    if (v) {
      // Auto-flip sprite facing based on horizontal movement + subtle footstep dust!
      if (destCol < fromCol) v.sprite.setFlipX(true);
      else if (destCol > fromCol) v.sprite.setFlipX(false);
      if (!unit.isFlying) {
        const fromPos = this.tileToScreen(fromCol, fromRow);
        this.playVfxAnim('fx_dust_step', fromPos.x, fromPos.y + 6, 0.9);
      }
      this.tweens.add({
        targets: v.container,
        x: targetPos.x,
        y: targetPos.y + hillLift,
        duration: this.enemySpeedMultiplier === 2 ? 100 : 190,
        ease: 'Quad.easeOut',
        onComplete: finishMove,
      });
    } else {
      finishMove();
    }
  }

  private playVfxAnim(
    fxKey: string,
    x: number,
    y: number,
    sizeScale = 1.15,
    rotation = 0
  ): void {
    if (!this.fxLayer || !this.fxLayer.active || !this.textures.exists(fxKey)) return;
    const sp = this.add.sprite(x, y, fxKey, 0);
    const sz = Math.max(28, this.tileSize * sizeScale);
    sp.setDisplaySize(sz, sz).setRotation(rotation);
    this.fxLayer.add(sp);
    if (this.anims.exists(`anim_${fxKey}`)) {
      sp.play(`anim_${fxKey}`);
      sp.once(Phaser.Animations.Events.ANIMATION_COMPLETE, () => {
        sp.destroy();
      });
    } else {
      this.time.delayedCall(220, () => sp.destroy());
    }
  }

  private restoreUnitIdleVisual(unitId: string): void {
    const cur = this.unitVisuals.get(unitId);
    const unit = this.units.find((u) => u.id === unitId && u.hp > 0);
    if (!cur || !cur.sprite || !cur.sprite.active) return;
    const baseKey = cur.baseKey;
    if (unit?.inPhalanx && this.textures.exists(`${baseKey}_guard`)) {
      cur.sprite.stop();
      cur.sprite.setTexture(`${baseKey}_guard`);
    } else if (this.unitAnimationsEnabled && this.anims.exists(`anim_${baseKey}_idle`)) {
      cur.sprite.play(`anim_${baseKey}_idle`, true);
    } else if (this.textures.exists(baseKey)) {
      cur.sprite.stop();
      cur.sprite.setTexture(baseKey);
    }
    this.applyUnitSpriteDisplaySize(unit, cur);
  }

  private playUnitAttackPose(unitId: string, durationMs = 260): void {
    const v = this.unitVisuals.get(unitId);
    if (!v || !v.sprite || !v.sprite.active) return;
    if (!this.unitAnimationsEnabled) return;
    const unit = this.units.find((u) => u.id === unitId && u.hp > 0);
    const baseKey = v.baseKey;
    const atkAnim = `anim_${baseKey}_atk`;
    if (this.anims.exists(atkAnim)) {
      v.sprite.play(atkAnim);
      this.applyUnitSpriteDisplaySize(unit, v);
      v.sprite.once(Phaser.Animations.Events.ANIMATION_COMPLETE, () => {
        this.restoreUnitIdleVisual(unitId);
      });
      return;
    }
    const atkKey = `${baseKey}_atk`;
    if (!this.textures.exists(atkKey)) return;
    v.sprite.setTexture(atkKey);
    this.applyUnitSpriteDisplaySize(unit, v);
    this.time.delayedCall(durationMs, () => {
      this.restoreUnitIdleVisual(unitId);
    });
  }

  private playUnitKillPose(unitId: string): void {
    const v = this.unitVisuals.get(unitId);
    if (!v || !v.sprite || !v.sprite.active || !this.unitAnimationsEnabled) return;
    const unit = this.units.find((u) => u.id === unitId && u.hp > 0);
    const killAnim = `anim_${v.baseKey}_kill`;
    if (!this.anims.exists(killAnim)) return;
    v.sprite.play(killAnim);
    this.applyUnitSpriteDisplaySize(unit, v);
    v.sprite.once(Phaser.Animations.Events.ANIMATION_COMPLETE, () => {
      this.restoreUnitIdleVisual(unitId);
    });
  }

  private playUnitHurtPose(unitId: string, durationMs = 220): void {
    const v = this.unitVisuals.get(unitId);
    if (!v || !v.sprite || !v.sprite.active) return;
    const unit = this.units.find((u) => u.id === unitId && u.hp > 0);
    const baseKey = v.baseKey;
    const hurtKey = `${baseKey}_hurt`;
    if (!this.textures.exists(hurtKey)) return;
    v.sprite.stop();
    v.sprite.setTexture(hurtKey);
    this.applyUnitSpriteDisplaySize(unit, v);
    this.time.delayedCall(durationMs, () => {
      this.restoreUnitIdleVisual(unitId);
    });
  }

  private performPriestessHeal(priestess: UnitData, ally: UnitData): void {
    this.busyAnimating = true;
    priestess.hasAttacked = true;
    priestess.hasMoved = true;
    this.undoHistory = [];
    this.playUnitAttackPose(priestess.id, 300);

    const aPos = this.tileToScreen(ally.col, ally.row);
    const healAmount = PRIESTESS_HEAL_AMOUNT + (priestess.promotionPath === 'A' ? 15 : 0);
    const healed = Math.min(ally.maxHp - ally.hp, healAmount);
    const cleansed = (ally.burnTurns ?? 0) > 0 || (ally.poisonTurns ?? 0) > 0;
    ally.hp = Math.min(ally.maxHp, ally.hp + healAmount);
    ally.burnTurns = 0;
    ally.burnDmg = 0;
    ally.poisonTurns = 0;
    if (priestess.promotionPath === 'B' && ally.atk > 0) {
      ally.atkBuff = Math.max(ally.atkBuff, Math.max(2, Math.round(ally.atk * 0.15)));
      ally.atkBuffTurns = Math.max(ally.atkBuffTurns, 1);
    }
    // Priestess Veterancy progression: 3 heals -> Veteran ★ & Promotion!
    priestess.kills = (priestess.kills ?? 0) + 1;
    if (priestess.kills >= 3 && (priestess.veterancy ?? 0) < 1) {
      priestess.veterancy = 1;
      priestess.maxHp = Math.round(priestess.maxHp * 1.1);
      priestess.hp = priestess.maxHp;
      const pPos = this.tileToScreen(priestess.col, priestess.row);
      this.playVfxAnim('fx_level_up', pPos.x, pPos.y - 8, 1.25);
      this.spawnFloatingText(pPos.x, pPos.y - 34, '★ VETERAN HEALER!', '#fde047', 120);
      if (!priestess.promotionPath && !this.pendingPromotion && UNIT_PROMOTIONS.priestess) {
        const pc = UNIT_PROMOTIONS.priestess;
        this.pendingPromotion = {
          unitId: priestess.id,
          unitName: priestess.name,
          unitKind: 'priestess',
          pathA: { id: 'A', title: pc.pathAName, desc: pc.pathADesc },
          pathB: { id: 'B', title: pc.pathBName, desc: pc.pathBDesc },
        };
      }
    }

    gameAudio.playSfx('heal');
    this.playVfxAnim('fx_heal', aPos.x, aPos.y - 6, 1.3);
    this.spawnBurst(aPos.x, aPos.y, 0x4ade80, 14);
    const msg =
      healed > 0 && cleansed
        ? `+${healed} HP & CLEANSED!`
        : cleansed
          ? 'CLEANSED!'
          : `+${healed} HP!`;
    this.spawnFloatingText(aPos.x, aPos.y - 18, msg, '#4ade80');

    this.refreshUnitVisual(ally);
    this.refreshUnitVisual(priestess);
    this.busyAnimating = false;
    this.clearSelection();
    this.saveBattleState();
  }

  private checkCapturePointAt(col: number, row: number, faction: 'player' | 'enemy'): void {
    const cp = this.capturePoints.find((c) => c.col === col && c.row === row);
    if (!cp) return;
    const pos = this.tileToScreen(col, row);

    if (faction === 'player' && cp.owner !== 'player') {
      cp.owner = 'player';
      this.villagesCapturedThisBattle += 1;
      this.undoHistory = [];
      this.refreshCapturePointVisual(cp);
      gameAudio.playSfx('capture');
      this.spawnBurst(pos.x, pos.y, PLAYER_FACTIONS[this.playerFaction].secondaryColor, 16);
      this.spawnFloatingText(pos.x, pos.y - 24, `CAPTURED! +${CAPTURE_POINT_GOLD}G/T`, '#fde047');
      this.emitCommanderCallout(`${cp.name} secured! Our treasury grows stronger!`, 'capture');
      const ownedCount = this.capturePoints.filter((c) => c.owner === 'player').length;
      if (ownedCount >= 2 || this.villagesCapturedThisBattle >= 2) {
        this.tryUnlockAchievement('village_conqueror');
      }
      this.saveBattleState();
      this.emitHud();
    } else if (faction === 'enemy' && cp.owner === 'player') {
      cp.owner = 'neutral';
      this.refreshCapturePointVisual(cp);
      gameAudio.playSfx('barrel_smash', 0.7);
      this.spawnBurst(pos.x, pos.y, 0xef4444, 14);
      this.spawnFloatingText(pos.x, pos.y - 24, `${cp.name.toUpperCase()} RAZED!`, '#f87171');
      this.emitHud();
    }
  }

  private findNearestOpenTile(centerCol: number, centerRow: number): TileCoord | null {
    const dirs = [
      { col: 0, row: -1 },
      { col: 1, row: 0 },
      { col: 0, row: 1 },
      { col: -1, row: 0 },
      { col: 1, row: -1 },
      { col: -1, row: -1 },
      { col: 1, row: 1 },
      { col: -1, row: 1 },
    ];
    for (const d of dirs) {
      const nc = centerCol + d.col;
      const nr = centerRow + d.row;
      if (isInsideGrid(nc, nr) && isTilePassable(nc, nr) && !this.isTileOccupied(nc, nr)) {
        return { col: nc, row: nr };
      }
    }
    return null;
  }

  private checkAncientRuinAt(col: number, row: number): void {
    const ruin = this.ancientRuins.find((ar) => !ar.explored && ar.col === col && ar.row === row);
    if (!ruin) return;

    ruin.explored = true;
    this.undoHistory = [];
    this.refreshAncientRuinVisual(ruin);

    const pos = this.tileToScreen(col, row);
    gameAudio.playSfx('ruin_discover');
    this.spawnBurst(pos.x, pos.y, 0x22d3ee, 18);

    const roll = Math.floor(Math.random() * 3);
    if (roll === 0) {
      // Free reinforcement unit (Hoplite or Archer)
      const kind: PlayerUnitKind = Math.random() < 0.5 ? 'hoplite' : 'archer';
      const openTile =
        this.findNearestOpenTile(col, row) ??
        getAdjacentRecruitTiles(
          this.units,
          this.barrels,
          this.towers,
          this.barricades,
          this.wonder
        )[0] ??
        null;
      if (openTile) {
        this.spawnPlayerUnit(kind, openTile.col, openTile.row, true);
        const bp = PLAYER_UNIT_BLUEPRINTS[kind];
        this.pendingRuinDiscovery = {
          title: 'ANCIENT GARRISON',
          tag: 'REINFORCEMENT',
          description: `Lost defenders emerge from the ruins! A free ${bp.name} has joined your army.`,
          kind: 'reinforcement',
          iconPath: bp.iconPath,
        };
      } else {
        this.gold += RUIN_CACHE_GOLD;
        this.wood += RUIN_CACHE_WOOD;
        this.pendingRuinDiscovery = {
          title: 'FORGOTTEN VAULT',
          tag: 'TREASURE CACHE',
          description: `You uncovered +${RUIN_CACHE_GOLD} Gold and +${RUIN_CACHE_WOOD} Wood inside the ruins!`,
          kind: 'cache',
          iconPath: 'assets/sprites/relic_chest.png',
        };
      }
    } else if (roll === 1) {
      // +80 Gold & +60 Wood cache
      this.gold += RUIN_CACHE_GOLD;
      this.wood += RUIN_CACHE_WOOD;
      gameAudio.playSfx('gold_pickup');
      this.spawnFloatingText(pos.x, pos.y - 24, `+${RUIN_CACHE_GOLD}G +${RUIN_CACHE_WOOD}W`, '#fde047');
      this.pendingRuinDiscovery = {
        title: 'FORGOTTEN VAULT',
        tag: 'TREASURE CACHE',
        description: `Ancient chests yield +${RUIN_CACHE_GOLD} Gold and +${RUIN_CACHE_WOOD} Wood for your Citadel!`,
        kind: 'cache',
        iconPath: 'assets/sprites/relic_chest.png',
      };
    } else {
      // Sudden Raider Ambush!
      let spawned = 0;
      for (let i = 0; i < 2; i++) {
        const openTile = this.findNearestOpenTile(col, row);
        if (openTile) {
          this.spawnEnemyUnit('raider', openTile.col, openTile.row, Math.floor(this.wave * 1.5), 0);
          spawned += 1;
        }
      }
      gameAudio.playSfx('wave_horn');
      this.spawnFloatingText(pos.x, pos.y - 24, 'RAIDER AMBUSH!', '#f87171');
      this.pendingRuinDiscovery = {
        title: 'RAIDER AMBUSH!',
        tag: 'DANGER',
        description:
          spawned > 0
            ? `${spawned} hidden Raiders spring out from the shadows of the ruins! Ready your weapons!`
            : 'You sprung an empty ambush camp and escaped unscathed!',
        kind: 'ambush',
        iconPath: 'assets/sprites/raider.png',
      };
    }

    this.saveBattleState();
    this.emitHud();
  }

  private triggerSpikeTrapAt(enemy: UnitData, col: number, row: number): boolean {
    const idx = this.spikeTraps.findIndex((st) => st.col === col && st.row === row);
    if (idx === -1) return false;

    const [trap] = this.spikeTraps.splice(idx, 1);
    const sv = this.spikeTrapVisuals.get(trap.id);
    if (sv) {
      sv.container.destroy();
      this.spikeTrapVisuals.delete(trap.id);
    }

    this.trapsTriggeredThisBattle += 1;
    if (this.trapsTriggeredThisBattle >= 3) {
      this.tryUnlockAchievement('master_trapper');
    }

    const pos = this.tileToScreen(col, row);
    gameAudio.playSfx('trap_snap');
    this.spawnBurst(pos.x, pos.y, 0xf59e0b, 14);
    this.playVfxAnim('fx_spike_snap', pos.x, pos.y - 2, 1.25);
    enemy.slowTurns = 1;
    this.spawnFloatingText(pos.x, pos.y - 26, `SPIKE TRAP! -${trap.damage} SLOW`, '#fb923c');
    this.applyDamageToUnit(enemy, trap.damage, true, false, false, false);
    return true;
  }

  public tradeWoodForGold(): boolean {
    if (this.screenState !== 'playing' || this.phase !== 'player' || this.busyAnimating) return false;
    if (this.wood < 40) return false;
    this.wood -= 40;
    this.gold += 30;
    const cPos = this.tileToScreen(CITADEL_POS.col, CITADEL_POS.row);
    gameAudio.playSfx('gold_pickup');
    gameHaptics.light();
    this.spawnFloatingText(cPos.x, cPos.y - 36, 'MARKET: -40W → +30G!', '#fde047');
    this.saveBattleState();
    this.emitHud();
    return true;
  }

  public tradeGoldForWood(): boolean {
    if (this.screenState !== 'playing' || this.phase !== 'player' || this.busyAnimating) return false;
    if (this.gold < 40) return false;
    this.gold -= 40;
    this.wood += 30;
    const cPos = this.tileToScreen(CITADEL_POS.col, CITADEL_POS.row);
    gameAudio.playSfx('gold_pickup');
    gameHaptics.light();
    this.spawnFloatingText(cPos.x, cPos.y - 36, 'MARKET: -40G → +30W!', '#86efac');
    this.saveBattleState();
    this.emitHud();
    return true;
  }

  public decreeWarRally(): boolean {
    if (this.screenState !== 'playing' || this.phase !== 'player' || this.busyAnimating) return false;
    if (this.gold < 80) return false;
    this.gold -= 80;
    gameAudio.playFactionHorn(this.playerFaction);
    gameHaptics.medium();
    for (const u of this.units) {
      if (u.hp > 0 && u.faction === 'player') {
        u.rallyBuffTurns = Math.max(u.rallyBuffTurns ?? 0, 1);
        this.refreshUnitVisual(u);
        const pos = this.tileToScreen(u.col, u.row);
        this.playVfxAnim('fx_war_aura', pos.x, pos.y - 4, 1.0);
      }
    }
    this.pushCombatLog('Imperial War Decree (+20% ATK all units)');
    gameEvents.emit('banner', { text: '⚔ WAR DECREE — ALL UNITS +20% ATK (1T)!', kind: 'era' });
    this.saveBattleState();
    this.emitHud();
    return true;
  }

  public decreeMassRepair(): boolean {
    if (this.screenState !== 'playing' || this.phase !== 'player' || this.busyAnimating) return false;
    if (this.wood < 70) return false;
    let repairedAny = false;
    for (const t of this.towers) {
      if (t.hp > 0 && t.hp < t.maxHp) {
        t.hp = Math.min(t.maxHp, t.hp + 30);
        this.refreshTowerVisual(t);
        const p = this.tileToScreen(t.col, t.row);
        this.playVfxAnim('fx_heal', p.x, p.y - 4, 1.0);
        this.spawnFloatingText(p.x, p.y - 22, '+30 HP', '#4ade80');
        repairedAny = true;
      }
    }
    for (const b of this.barricades) {
      if (b.hp > 0 && b.hp < b.maxHp) {
        b.hp = Math.min(b.maxHp, b.hp + 30);
        this.refreshBarricadeVisual(b);
        const p = this.tileToScreen(b.col, b.row);
        this.spawnFloatingText(p.x, p.y - 20, '+30 HP', '#4ade80');
        repairedAny = true;
      }
    }
    if (!repairedAny) return false;
    this.wood -= 70;
    gameAudio.playSfx('tower_build');
    gameHaptics.medium();
    this.pushCombatLog('Mass Repair (+30 HP all fortifications)');
    gameEvents.emit('banner', { text: '🛡 MASS REPAIR — ALL FORTIFICATIONS +30 HP!', kind: 'era' });
    this.saveBattleState();
    this.emitHud();
    return true;
  }

  public decreeSiegeBarrage(): boolean {
    if (this.screenState !== 'playing' || this.phase !== 'player' || this.busyAnimating) return false;
    if (this.gold < 100 || this.wood < 60) return false;
    const targets = this.units
      .filter((u) => u.hp > 0 && u.faction === 'enemy')
      .sort((a, b) => manhattan({ col: a.col, row: a.row }, CITADEL_POS) - manhattan({ col: b.col, row: b.row }, CITADEL_POS))
      .slice(0, 3);
    if (targets.length === 0) return false;
    this.gold -= 100;
    this.wood -= 60;
    gameAudio.playSfx('catapult_explosion', 1.05);
    gameHaptics.heavy();
    this.cameras.main.shake(180, 0.007);
    for (const foe of targets) {
      const p = this.tileToScreen(foe.col, foe.row);
      this.playVfxAnim('fx_explosion', p.x, p.y - 6, 1.4);
      this.applyDamageToUnit(foe, 18, true, false, false, true);
    }
    this.pushCombatLog(`Siege Barrage struck ${targets.length} invaders!`);
    gameEvents.emit('banner', { text: `☄ SIEGE BARRAGE — ${targets.length} FOES HIT!`, kind: 'boss' });
    this.checkVictoryCondition();
    this.saveBattleState();
    this.emitHud();
    return true;
  }

  public fortifyCitadelWithWood(): boolean {
    if (this.screenState !== 'playing' || this.phase !== 'player' || this.busyAnimating) return false;
    if (this.wood < 45 || this.citadelHp >= this.citadelMaxHp) return false;
    this.wood -= 45;
    const healed = Math.min(25, this.citadelMaxHp - this.citadelHp);
    this.citadelHp += healed;
    this.updateCitadelHpBar();
    const cPos = this.tileToScreen(CITADEL_POS.col, CITADEL_POS.row);
    gameAudio.playSfx('tower_build');
    this.spawnFloatingText(cPos.x, cPos.y - 36, `CITADEL +${healed} HP!`, '#4ade80');
    this.saveBattleState();
    this.emitHud();
    return true;
  }

  private collectRelicAt(col: number, row: number): void {
    const idx = this.relics.findIndex((r) => r.col === col && r.row === row);
    if (idx === -1) return;

    const [relic] = this.relics.splice(idx, 1);
    const rv = this.relicVisuals.get(relic.id);
    if (rv) {
      this.tweens.killTweensOf(rv.halo);
      this.tweens.killTweensOf(rv.glint);
      rv.container.destroy();
      this.relicVisuals.delete(relic.id);
    }

    // Cannot undo move after claiming a random relic reward
    this.undoHistory = [];

    const pos = this.tileToScreen(col, row);
    this.spawnBurst(pos.x, pos.y, 0xfacc15, 18);

    const roll = Math.floor(Math.random() * 3);
    if (roll === 0) {
      this.gold += RELIC_GOLD_REWARD;
      gameAudio.playSfx('gold_pickup');
      gameAudio.playSfx('buff', 0.65);
      this.spawnFloatingText(pos.x, pos.y - 22, `+${RELIC_GOLD_REWARD} Gold!`, '#fde047');
    } else if (roll === 1) {
      this.wood += RELIC_WOOD_REWARD;
      gameAudio.playSfx('gold_pickup');
      gameAudio.playSfx('buff', 0.65);
      this.spawnFloatingText(pos.x, pos.y - 22, `+${RELIC_WOOD_REWARD} Wood!`, '#86efac');
    } else {
      for (const u of this.units) {
        if (u.hp > 0 && u.faction === 'player') {
          const healed = Math.min(u.maxHp - u.hp, RELIC_HEAL_REWARD);
          u.hp = Math.min(u.maxHp, u.hp + RELIC_HEAL_REWARD);
          this.refreshUnitVisual(u);
          if (healed > 0 && !(u.col === col && u.row === row)) {
            const up = this.tileToScreen(u.col, u.row);
            this.spawnFloatingText(up.x, up.y - 16, `+${healed} HP`, '#4ade80', 90);
          }
        }
      }
      gameAudio.playSfx('buff');
      this.spawnFloatingText(pos.x, pos.y - 22, `+${RELIC_HEAL_REWARD} HP!`, '#4ade80');
    }

    this.saveBattleState();
    this.emitHud();
  }

  private performPlayerAttack(attacker: UnitData, target: AttackTarget): void {
    this.busyAnimating = true;
    attacker.hasAttacked = true;
    attacker.hasMoved = true;
    this.undoHistory = [];

    const fromPos = this.tileToScreen(attacker.col, attacker.row);
    const toPos = this.tileToScreen(target.col, target.row);
    const isRanged =
      attacker.kind === 'archer' ||
      attacker.kind === 'crossbowman' ||
      attacker.kind === 'camel_archer' ||
      attacker.kind === 'alchemist' ||
      attacker.kind === 'storm_mage' ||
      attacker.kind === 'sorceress' ||
      attacker.kind === 'mobile_catapult' ||
      attacker.kind === 'sky_guardian';

    let impactDone = false;
    let watchdogTimer: number | null = null;
    const finishImpact = () => {
      if (impactDone) return;
      impactDone = true;
      if (watchdogTimer !== null) {
        window.clearTimeout(watchdogTimer);
        watchdogTimer = null;
      }
      try {
        if (target.type === 'barrel') {
          this.resolveBarrelSmash(attacker, target.id);
        } else if (target.type === 'fortress' && this.enemyFortress && this.enemyFortress.hp > 0) {
          const rawDmg = getEffectiveAttackPower(attacker, this.units, this.weather);
          const fortDmg = Math.max(1, Math.round(rawDmg * (attacker.kind === 'mobile_catapult' ? 1.5 : 1)));
          this.enemyFortress.hp = Math.max(0, this.enemyFortress.hp - fortDmg);
          this.refreshEnemyFortressVisual();
          this.spawnBurst(toPos.x, toPos.y, 0xef4444, 16);
          this.spawnFloatingText(toPos.x, toPos.y - 30, `-${fortDmg} FORTRESS!`, '#fde047');
          if (this.enemyFortress.hp <= 0) {
            if (this.enemyFortressVisual) {
              this.enemyFortressVisual.container.destroy();
              this.enemyFortressVisual = null;
            }
            for (const e of this.units) {
              if (e.faction === 'enemy') e.hp = 0;
            }
            this.wave = this.targetMaxWaves;
            gameEvents.emit('banner', { text: 'ENEMY FORTRESS DESTROYED — CONQUEST VICTORY!', kind: 'era' });
          } else if (
            this.enemyFortress.hp <= this.enemyFortress.maxHp * 0.5 &&
            !this.enemyFortress.lastStandTriggered
          ) {
            this.enemyFortress.lastStandTriggered = true;
            let spawned = 0;
            for (let i = 0; i < 2; i++) {
              const tile = this.findNearestOpenTile(this.enemyFortress.col, this.enemyFortress.row);
              if (tile) {
                this.spawnEnemyUnit('armoured_swordsman', tile.col, tile.row, this.wave * 2, 1);
                spawned += 1;
              }
            }
            if (spawned > 0) {
              gameAudio.playSfx('boss_horn', 0.85);
              gameEvents.emit('banner', { text: 'FORTRESS LAST STAND — ROYAL GUARDS DEPLOYED!', kind: 'boss' });
            }
          }
        } else {
          this.resolveUnitDamage(attacker, target.id);
          if (attacker.kind === 'mobile_catapult') {
            this.spawnSplashRing(toPos.x, toPos.y, true);
            const splashMult = attacker.promotionPath === 'B' ? 0.7 : 0.5;
            const splashRaw = Math.max(1, Math.round(getEffectiveAttackPower(attacker, this.units, this.weather) * splashMult));
            for (const adj of this.units) {
              if (
                adj.hp > 0 &&
                adj.faction === 'enemy' &&
                adj.id !== target.id &&
                manhattan({ col: adj.col, row: adj.row }, { col: target.col, row: target.row }) === 1
              ) {
                this.applyDamageToUnit(adj, splashRaw, true, false, false, true, attacker);
                if (attacker.promotionPath === 'B' && adj.hp > 0) {
                  adj.burnTurns = 2;
                  adj.burnDmg = 6;
                  this.addScorchedTile(adj.col, adj.row, 2);
                }
              }
            }
          }
        }
      } catch {
        // Never allow combat visual error to hang the turn!
      } finally {
        this.refreshUnitVisual(attacker);
        this.busyAnimating = false;
        this.busyWatchdogSec = 0;
        this.clearSelection();
        this.checkVictoryCondition();
      }
    };
    watchdogTimer = window.setTimeout(() => {
      finishImpact();
    }, 750);

    const atkVis = this.unitVisuals.get(attacker.id);
    if (atkVis && target.col !== attacker.col) {
      atkVis.sprite.setFlipX(target.col < attacker.col);
    }
    this.playUnitAttackPose(attacker.id, 280);

    if (isRanged) {
      gameAudio.playSfx(
        attacker.kind === 'mobile_catapult' || attacker.kind === 'alchemist'
          ? 'catapult_explosion'
          : attacker.kind === 'storm_mage'
            ? 'lightning'
            : attacker.kind === 'sorceress'
              ? 'buff'
              : 'arrow_shot'
      );
      if (attacker.kind === 'mobile_catapult') {
        this.launchProjectile(fromPos.x, fromPos.y - 8, toPos.x, toPos.y - 4, 'boulder', finishImpact);
      } else if (attacker.kind === 'crossbowman') {
        this.launchProjectile(fromPos.x, fromPos.y - 6, toPos.x, toPos.y - 4, 'bolt', finishImpact);
      } else if (attacker.kind === 'sorceress' || attacker.kind === 'alchemist' || attacker.kind === 'storm_mage') {
        const orbColor = attacker.kind === 'alchemist' ? 0xf97316 : attacker.kind === 'storm_mage' ? 0x38bdf8 : 0xc084fc;
        const orb = this.add.circle(fromPos.x, fromPos.y - 8, 6, orbColor, 1).setStrokeStyle(2, 0xffffff, 1);
        this.fxLayer.add(orb);
        this.tweens.add({
          targets: orb,
          x: toPos.x,
          y: toPos.y - 4,
          duration: 190,
          ease: 'Cubic.easeInOut',
          onComplete: () => {
            if (orb.active) orb.destroy();
            if (attacker.kind === 'alchemist') this.playVfxAnim('fx_fireball', toPos.x, toPos.y - 6, 1.3);
            else if (attacker.kind === 'storm_mage') this.playVfxAnim('fx_lightning', toPos.x, toPos.y - 10, 1.35);
            else this.spawnSlashEffect(toPos.x, toPos.y, 0xc084fc);
            finishImpact();
          },
        });
      } else {
        this.launchProjectile(fromPos.x, fromPos.y - 6, toPos.x, toPos.y - 4, 'arrow', finishImpact);
      }
    } else {
      gameAudio.playSfx(attacker.kind === 'war_elephant' ? 'knockback' : 'sword_clash');
      this.playLunge(attacker.id, toPos.x, toPos.y, () => {
        const facColor = PLAYER_FACTIONS[this.playerFaction].secondaryColor;
        this.spawnSlashEffect(toPos.x, toPos.y, attacker.kind === 'war_elephant' ? 0xf59e0b : facColor);
        finishImpact();
      });
    }
  }

  private spawnSlashEffect(x: number, y: number, color: number): void {
    if (this.textures.exists('fx_slash')) {
      this.playVfxAnim('fx_slash', x, y - 4, 1.25);
      return;
    }
    const ring = this.add
      .circle(x, y, Math.max(8, this.tileSize * 0.16), color, 0.25)
      .setStrokeStyle(3, color, 0.95);
    const slash = this.add.graphics();
    slash.lineStyle(3.5, 0xffffff, 0.95);
    slash.lineBetween(x - this.tileSize * 0.28, y - this.tileSize * 0.22, x + this.tileSize * 0.28, y + this.tileSize * 0.22);
    this.fxLayer.add([ring, slash]);
    this.tweens.add({
      targets: ring,
      scale: 2.1,
      alpha: 0,
      duration: 240,
      ease: 'Quad.easeOut',
      onComplete: () => ring.destroy(),
    });
    this.tweens.add({
      targets: slash,
      alpha: 0,
      duration: 180,
      onComplete: () => slash.destroy(),
    });
  }

  private resolveBarrelSmash(attacker: UnitData, barrelId: string): void {
    const barrel = this.barrels.find((b) => b.id === barrelId && b.hp > 0);
    if (!barrel) return;
    barrel.hp = 0;

    const pos = this.tileToScreen(barrel.col, barrel.row);
    const bv = this.barrelVisuals.get(barrel.id);
    if (bv) {
      this.tweens.killTweensOf(bv.glint);
      bv.container.destroy();
      this.barrelVisuals.delete(barrel.id);
    }

    gameAudio.playSfx('barrel_smash');
    this.spawnBurst(pos.x, pos.y, 0xb4763c, 14);
    this.cameras.main.shake(100, 0.004);

    if (barrel.lootType === 'gold') {
      this.gold += barrel.lootAmount;
      gameAudio.playSfx('gold_pickup');
      this.spawnFloatingText(pos.x, pos.y - 14, `+${barrel.lootAmount} Gold`, '#fde047');
    } else if (barrel.lootType === 'atk_buff') {
      attacker.atkBuff = barrel.lootAmount;
      attacker.atkBuffTurns = 3;
      gameAudio.playSfx('buff');
      this.spawnFloatingText(pos.x, pos.y - 14, `+${barrel.lootAmount} ATK (3T)!`, '#fb923c');
    } else if (barrel.lootType === 'heal') {
      const healed = Math.min(attacker.maxHp - attacker.hp, barrel.lootAmount);
      attacker.hp = Math.min(attacker.maxHp, attacker.hp + barrel.lootAmount);
      gameAudio.playSfx('buff');
      this.spawnFloatingText(
        pos.x,
        pos.y - 14,
        healed > 0 ? `+${healed} HP!` : 'FULL HP!',
        '#4ade80'
      );
    }
    this.emitHud();
  }

  private awardCommanderXp(xpGain: number): void {
    const cmd = this.units.find((u) => u.isCommander && u.hp > 0);
    if (!cmd) return;
    const currentLv = cmd.level ?? 1;
    if (currentLv >= COMMANDER_MAX_LEVEL) return;

    cmd.xp = (cmd.xp ?? 0) + xpGain;
    const cmdPos = this.tileToScreen(cmd.col, cmd.row);

    let levelledUp = false;
    while ((cmd.level ?? 1) < COMMANDER_MAX_LEVEL) {
      const nextLv = (cmd.level ?? 1) + 1;
      const threshold = COMMANDER_XP_THRESHOLDS[nextLv - 1];
      if ((cmd.xp ?? 0) >= threshold) {
        cmd.level = nextLv;
        cmd.maxHp += COMMANDER_LEVEL_HP_BONUS;
        cmd.hp += COMMANDER_LEVEL_HP_BONUS;
        cmd.atk += COMMANDER_LEVEL_ATK_BONUS;
        levelledUp = true;
      } else {
        break;
      }
    }

    if (levelledUp) {
      gameAudio.playSfx('buff');
      this.spawnBurst(cmdPos.x, cmdPos.y, 0xfacc15, 18);
      this.spawnFloatingText(
        cmdPos.x,
        cmdPos.y - 34,
        `LEVEL UP! Lv${cmd.level} (+${COMMANDER_LEVEL_HP_BONUS} HP, +${COMMANDER_LEVEL_ATK_BONUS} ATK)`,
        '#fde047',
        120
      );
    } else {
      this.spawnFloatingText(cmdPos.x, cmdPos.y - 26, `+${xpGain} XP`, '#7dd3fc', 140);
    }
    this.refreshUnitVisual(cmd);
  }

  private recordPlayerUnitKill(killer: UnitData): void {
    killer.kills = (killer.kills ?? 0) + 1;
    this.playUnitKillPose(killer.id);
    const currentVet = killer.veterancy ?? 0;
    const pos = this.tileToScreen(killer.col, killer.row);

    if (killer.kills >= ELITE_KILLS_REQ && currentVet < 2) {
      killer.veterancy = 2;
      // Flat Anti-OP Curve: +10% Veteran -> +20% total Elite + Personal Heroic Title!
      const mult = currentVet === 1 ? 1.2 / 1.1 : 1.2;
      killer.maxHp = Math.round(killer.maxHp * mult);
      killer.hp = killer.maxHp;
      if (killer.atk > 0) {
        killer.atk = Math.round(killer.atk * mult);
      }
      killer.heroicTitle = getHeroicTitle(killer.kind as PlayerUnitKind, killer.kills);
      gameAudio.playSfx('era_fanfare', 0.85);
      this.playVfxAnim('fx_level_up', pos.x, pos.y - 8, 1.4);
      this.spawnBurst(pos.x, pos.y, 0xfacc15, 18);
      this.spawnFloatingText(pos.x, pos.y - 38, `★★ ELITE: "${killer.heroicTitle}"!`, '#fde047', 160);
      this.refreshUnitVisual(killer);
    } else if (killer.kills >= VETERAN_KILLS_REQ && currentVet < 1) {
      killer.veterancy = 1;
      killer.maxHp = Math.round(killer.maxHp * 1.1);
      killer.hp = killer.maxHp; // Instant full heal
      if (killer.atk > 0) {
        killer.atk = Math.round(killer.atk * 1.1);
      }
      gameAudio.playSfx('buff');
      this.playVfxAnim('fx_level_up', pos.x, pos.y - 8, 1.25);
      this.spawnBurst(pos.x, pos.y, 0xfacc15, 16);
      this.spawnFloatingText(pos.x, pos.y - 36, '★ VETERAN! (+10% & PROMOTION)', '#fde047', 160);
      const promoCfg = UNIT_PROMOTIONS[killer.kind] ?? UNIT_PROMOTIONS.default;
      if (promoCfg && !killer.promotionPath && !this.pendingPromotion) {
        this.pendingPromotion = {
          unitId: killer.id,
          unitName: killer.name,
          unitKind: killer.kind as PlayerUnitKind,
          pathA: { id: 'A', title: promoCfg.pathAName, desc: promoCfg.pathADesc },
          pathB: { id: 'B', title: promoCfg.pathBName, desc: promoCfg.pathBDesc },
        };
      }
      this.refreshUnitVisual(killer);
    }
  }

  private applyElephantKnockback(attacker: UnitData, defender: UnitData): void {
    if (defender.hp <= 0) return;
    const dc = Math.sign(defender.col - attacker.col);
    const dr = Math.sign(defender.row - attacker.row);
    const destCol = defender.col + dc;
    const destRow = defender.row + dr;
    const dPos = this.tileToScreen(defender.col, defender.row);

    const canPush =
      isInsideGrid(destCol, destRow) &&
      isTilePassable(destCol, destRow) &&
      !this.isTileOccupied(destCol, destRow, defender.id);

    if (canPush) {
      defender.col = destCol;
      defender.row = destRow;
      const newPos = this.tileToScreen(destCol, destRow);
      const hillLift = getTerrainAt(destCol, destRow) === 'hills' ? -this.tileSize * 0.08 : 0;
      const dv = this.unitVisuals.get(defender.id);
      this.spawnFloatingText(newPos.x, newPos.y - 24, 'KNOCKBACK!', '#7dd3fc', 80);
      if (dv) {
        this.tweens.add({
          targets: dv.container,
          x: newPos.x,
          y: newPos.y + hillLift,
          duration: 150,
          ease: 'Quad.easeOut',
          onComplete: () => {
            if (defender.hp > 0) {
              this.triggerSpikeTrapAt(defender, destCol, destRow);
            }
          },
        });
      } else {
        this.triggerSpikeTrapAt(defender, destCol, destRow);
      }
    } else if (isInsideGrid(destCol, destRow) && getTerrainAt(destCol, destRow) === 'water' && !defender.isFlying) {
      // Water Knockback Slam (Into the Breach style: +15 bonus Water Slam damage!)
      this.spawnBurst(dPos.x, dPos.y, 0x38bdf8, 16);
      this.spawnFloatingText(dPos.x, dPos.y - 30, '🌊 WATER SLAM! -15', '#38bdf8', 70);
      this.applyDamageToUnit(defender, 15, true, false, false, false, attacker);
    } else {
      // Blocked tile behind enemy -> deal bonus collision damage!
      this.spawnFloatingText(dPos.x, dPos.y - 30, `CRASH! -${ELEPHANT_COLLISION_DAMAGE}`, '#fb923c', 70);
      this.applyDamageToUnit(defender, ELEPHANT_COLLISION_DAMAGE, true, false, false, false, attacker);
    }
  }

  private resolveUnitDamage(attacker: UnitData, defenderId: string): void {
    const defender = this.units.find((u) => u.id === defenderId && u.hp > 0);
    if (!defender) return;

    const res = computeDamage(
      attacker,
      defender,
      true,
      this.units,
      this.classicalDoctrine,
      this.playerFaction,
      this.weather,
      this.enemyFaction,
      this.dayPhase
    );
    this.applyDamageToUnit(
      defender,
      res.damage,
      attacker.faction === 'player',
      res.reducedByForest,
      res.reducedByArmour,
      false,
      attacker,
      res.reducedByAura,
      res.reducedByPhalanx || res.reducedByGreece
    );

    // Fire Alchemist & War Chariot: 50% Splash / Trample damage to orthogonally adjacent enemies!
    if (attacker.faction === 'player' && (attacker.kind === 'alchemist' || attacker.kind === 'war_chariot')) {
      const splashDmg = Math.max(1, Math.round(res.damage * 0.5));
      const adjFoes = this.units.filter(
        (u) =>
          u.hp > 0 &&
          u.faction === 'enemy' &&
          u.id !== defender.id &&
          manhattan({ col: u.col, row: u.row }, { col: defender.col, row: defender.row }) === 1
      );
      for (const adj of adjFoes) {
        this.applyDamageToUnit(adj, splashDmg, true, false, false, true, attacker);
        if (attacker.kind === 'alchemist' && adj.hp > 0) {
          adj.burnTurns = 2;
          adj.burnDmg = 5;
          this.addScorchedTile(adj.col, adj.row, 2);
        }
      }
    }

    // Enemy Egypt Faction Passive: Solar Burn (6 DMG for 2 turns)
    if (
      attacker.faction === 'enemy' &&
      this.enemyFaction === 'egypt' &&
      defender.hp > 0 &&
      defender.faction === 'player'
    ) {
      defender.burnTurns = 2;
      defender.burnDmg = 6;
      this.refreshUnitVisual(defender);
      const pos = this.tileToScreen(defender.col, defender.row);
      this.spawnFloatingText(pos.x, pos.y - 26, '🔥 SOLAR BURN!', '#fb923c', 120);
    }

    // Fire Arrows card OR Archer Path B (Blazing Volley): Archers inflict Burn!
    if (
      defender.hp > 0 &&
      attacker.kind === 'archer' &&
      (this.activeBonusCards.includes('fire_arrows') || attacker.promotionPath === 'B')
    ) {
      defender.burnTurns = FIRE_ARROWS_BURN_TURNS;
      defender.burnDmg = attacker.promotionPath === 'B' && !this.activeBonusCards.includes('fire_arrows') ? 6 : FIRE_ARROWS_BURN_DMG;
      this.refreshUnitVisual(defender);
      const pos = this.tileToScreen(defender.col, defender.row);
      this.spawnFloatingText(pos.x, pos.y - 28, '🔥 BURNING!', '#fb923c', 120);
    }

    const isFlanked = attacker.faction === 'player' && isFlankedByPlayer(defender, this.units);
    const isCharge = (attacker.kind === 'cavalry' || attacker.kind === 'war_chariot') && (attacker.movedTilesThisTurn ?? 0) >= 2;
    const isAntiAir =
      Boolean(defender.isFlying) &&
      (attacker.kind === 'archer' || attacker.kind === 'sorceress' || attacker.kind === 'storm_mage' || attacker.kind === 'sky_guardian');
    if (isFlanked || isCharge || isAntiAir) {
      const dPos = this.tileToScreen(defender.col, defender.row);
      const tag = isAntiAir ? 'ANTI-AIR +40%!' : isCharge ? 'CHARGE +35%!' : 'FLANK +25%!';
      this.spawnFloatingText(dPos.x, dPos.y - 34, tag, '#fde047', 60);
    }

    // War Elephant & Mobile Catapult inflict Armour Break (-15% Armour for 2 turns)
    if (
      (attacker.kind === 'war_elephant' || attacker.kind === 'mobile_catapult') &&
      defender.hp > 0 &&
      defender.faction === 'enemy'
    ) {
      defender.armourBreakTurns = 2;
      const dPos = this.tileToScreen(defender.col, defender.row);
      this.playVfxAnim('fx_armour_break', dPos.x, dPos.y - 6, 1.15);
      if (attacker.kind === 'war_elephant') this.playVfxAnim('fx_earthquake', dPos.x, dPos.y, 1.35);
      if (attacker.kind === 'mobile_catapult') gameAudio.playSfx('cannon', 0.9);
      this.spawnFloatingText(dPos.x, dPos.y - 44, 'ARMOUR BREAK!', '#f59e0b', 90);
    }

    // New Specialist & Enemy Class VFX + Status Effects + Interactive Scorched Terrain!
    const dPosFx = this.tileToScreen(defender.col, defender.row);
    if (attacker.kind === 'alchemist' || attacker.kind === 'enemy_pyromancer') {
      // Elemental Terrain Combo: Forest extends burn duration to 3 turns!
      const inForest = getTerrainAt(defender.col, defender.row) === 'forest';
      defender.burnTurns = inForest ? 3 : 2;
      defender.burnDmg = 6;
      this.addScorchedTile(defender.col, defender.row, inForest ? 3 : 2);
      this.spawnFloatingText(dPosFx.x, dPosFx.y - 34, inForest ? '🔥 WILDFIRE (3T)!' : '🔥 SCORCHED!', '#fb923c', 90);
    } else if (attacker.kind === 'storm_mage') {
      gameAudio.playSfx('lightning', 0.95);
      this.playVfxAnim('fx_lightning', dPosFx.x, dPosFx.y - 10, 1.35);
    } else if (attacker.kind === 'enemy_plague_archer' && defender.hp > 0) {
      defender.poisonTurns = 2;
      gameAudio.playSfx('poison', 0.9);
      this.playVfxAnim('fx_poison', dPosFx.x, dPosFx.y - 4, 1.2);
      this.spawnFloatingText(dPosFx.x, dPosFx.y - 30, '☠ POISONED!', '#4ade80', 90);
    } else if (attacker.kind === 'enemy_frost_witch' && defender.hp > 0) {
      defender.slowTurns = 2;
      gameAudio.playSfx('ice', 0.9);
      this.playVfxAnim('fx_ice_freeze', dPosFx.x, dPosFx.y - 4, 1.2);
      this.spawnFloatingText(dPosFx.x, dPosFx.y - 30, '❄ FROZEN (-1 MOV)!', '#7dd3fc', 90);
    } else if (attacker.kind === 'sorceress') {
      this.playVfxAnim('fx_magic_orb', dPosFx.x, dPosFx.y - 4, 1.2);
    } else if (attacker.kind === 'cavalry' || attacker.kind === 'war_chariot') {
      gameAudio.playSfx('hooves', 0.85);
    } else if (attacker.kind === 'enemy_colossus') {
      this.playVfxAnim('fx_earthquake', dPosFx.x, dPosFx.y, 1.4);
    }

    // War Elephant knockback on melee hit (Phalanx Hoplites resist knockback)
    if (attacker.kind === 'war_elephant' && defender.hp > 0 && !defender.inPhalanx) {
      this.applyElephantKnockback(attacker, defender);
    }

    // Ancient Empires Melee Counter-Attack (40% ATK if surviving adjacent melee enemy)
    if (
      attacker.faction === 'player' &&
      attacker.hp > 0 &&
      defender.hp > 0 &&
      attacker.attackRange === 1 &&
      defender.attackRange === 1 &&
      !defender.isFlying &&
      manhattan({ col: attacker.col, row: attacker.row }, { col: defender.col, row: defender.row }) === 1
    ) {
      const counterRaw = Math.max(1, Math.round(defender.atk * COUNTER_ATTACK_MULT));
      const cRes = computeDamageFromPower(
        counterRaw,
        attacker.col,
        attacker.row,
        attacker.armour,
        true,
        attacker.inPhalanx ? 0.65 : 1
      );
      this.applyDamageToUnit(
        attacker,
        cRes.damage,
        false,
        cRes.reducedByForest,
        cRes.reducedByArmour,
        false,
        defender,
        false,
        Boolean(attacker.inPhalanx)
      );
    }
  }

  private applyDamageToUnit(
    defender: UnitData,
    damage: number,
    isFromPlayer: boolean,
    reducedByForest: boolean,
    reducedByArmour: boolean,
    isSplash = false,
    killerUnit?: UnitData,
    reducedByAura = false,
    reducedByPhalanx = false
  ): void {
    defender.hp = Math.max(0, defender.hp - damage);
    if (isFromPlayer) {
      this.totalDamageDealt += damage;
    }

    const pos = this.tileToScreen(defender.col, defender.row);
    this.spawnBurst(pos.x, pos.y, isFromPlayer ? 0xfbbf24 : 0xef4444, isSplash ? 7 : 10);
    if (reducedByPhalanx || defender.inPhalanx) {
      this.playVfxAnim('fx_shield_block', pos.x, pos.y - 4, 1.15);
    } else if (isSplash) {
      this.playVfxAnim('fx_explosion', pos.x, pos.y - 4, 1.25);
    } else {
      this.playVfxAnim('fx_hit_blood', pos.x, pos.y - 4, 1.15);
    }
    if (defender.hp > 0) {
      this.playUnitHurtPose(defender.id, 220);
    }

    const suffix = isSplash
      ? ' SPLASH'
      : reducedByPhalanx
        ? ' (PHALANX)'
        : reducedByAura
          ? ' (AURA)'
          : reducedByForest
            ? ' (FOREST)'
            : reducedByArmour
              ? ' (ARMOUR)'
              : '';
    this.spawnFloatingText(
      pos.x,
      pos.y - 14,
      `-${damage}${suffix}`,
      isFromPlayer ? '#fef08a' : '#fca5a5'
    );
    if (!isSplash) {
      this.cameras.main.shake(80, 0.003);
    }

    const dv = this.unitVisuals.get(defender.id);
    if (dv) {
      dv.sprite.setTintFill(0xffffff);
      this.time.delayedCall(110, () => {
        if (defender.hp > 0 && dv.sprite.active) {
          this.refreshUnitVisual(defender);
        }
      });
    }

    if (defender.hp <= 0) {
      if (dv) {
        dv.bobTween?.stop();
        dv.container.destroy();
        this.unitVisuals.delete(defender.id);
      }
      if (defender.faction === 'enemy') {
        this.kills += 1;
        this.gold += defender.goldReward;
        this.totalGoldEarned += defender.goldReward;
        this.pushCombatLog(`${killerUnit ? killerUnit.name : 'Defence'} slew ${defender.name}`);
        gameAudio.playSfx('enemy_defeated', 0.9);
        this.spawnFloatingText(pos.x, pos.y - 32, `+${defender.goldReward} Gold`, '#fde047', 110);
        if (defender.kind === 'battering_ram' || defender.kind === 'enemy_siege_tower') {
          this.wood += 15;
          this.spawnFloatingText(pos.x, pos.y - 48, '+15W SALVAGE!', '#86efac', 150);
        }
        // Enemy Demolitionist explodes on death (12 AoE DMG to adjacent player units & barricades!)
        if (defender.kind === 'enemy_demolitionist') {
          gameAudio.playSfx('catapult_explosion', 0.9);
          this.playVfxAnim('fx_explosion', pos.x, pos.y - 4, 1.4);
          this.spawnFloatingText(pos.x, pos.y - 44, '💥 DEMOLITION BLAST!', '#fb923c', 80);
          for (const pu of this.units) {
            if (pu.hp > 0 && pu.faction === 'player' && manhattan({ col: pu.col, row: pu.row }, { col: defender.col, row: defender.row }) === 1) {
              this.applyDamageToUnit(pu, 12, false, false, false, true);
            }
          }
          for (const br of this.barricades) {
            if (br.hp > 0 && manhattan({ col: br.col, row: br.row }, { col: defender.col, row: defender.row }) === 1) {
              br.hp = Math.max(0, br.hp - 18);
              this.refreshBarricadeVisual(br);
            }
          }
        }
        if (defender.kind === 'raider_warlord') {
          this.gold += 30;
          this.wood += 20;
          this.spawnFloatingText(pos.x, pos.y - 52, 'BOSS BOUNTY +30G +20W!', '#fbbf24', 180);
        }
        if (defender.isBoss) {
          // Morale Surge: defeating an Enemy Boss/Commander heals all living player units +15 HP!
          for (const ally of this.units) {
            if (ally.hp > 0 && ally.faction === 'player') {
              ally.hp = Math.min(ally.maxHp, ally.hp + 15);
              this.refreshUnitVisual(ally);
              const ap = this.tileToScreen(ally.col, ally.row);
              this.spawnBurst(ap.x, ap.y, 0xfacc15, 6);
            }
          }
          gameEvents.emit('banner', { text: 'BOSS SLAIN — MORALE SURGE (+15 HP ALL ALLIES)!', kind: 'era' });
        }

        // Multi-Kill Streak Bonus during Player Turn!
        if (this.phase === 'player' || isFromPlayer) {
          this.killsThisTurn += 1;
          if (this.killsThisTurn === 3) {
            this.gold += MULTI_KILL_BONUS_3;
            gameHaptics.success();
            gameEvents.emit('banner', { text: `TRIPLE KILL! +${MULTI_KILL_BONUS_3} GOLD`, kind: 'era' });
          } else if (this.killsThisTurn === 4) {
            this.gold += MULTI_KILL_BONUS_4;
            gameHaptics.success();
            gameEvents.emit('banner', { text: `UNSTOPPABLE! +${MULTI_KILL_BONUS_4} GOLD`, kind: 'boss' });
          }
        }

        // Award Unit Veterancy & Commander XP
        if (killerUnit && killerUnit.faction === 'player' && killerUnit.hp > 0) {
          this.recordPlayerUnitKill(killerUnit);
          if (killerUnit.isCommander) {
            this.awardCommanderXp(defender.isBoss ? 50 : 25);
          } else if (isAdjacentToCommander(killerUnit, this.units)) {
            this.awardCommanderXp(defender.isBoss ? 30 : 15);
          }
        }
      } else {
        this.unitsLost += 1;
        if (defender.isCommander) {
          this.commanderDeaths += 1;
          this.commanderLastLevel = defender.level ?? 1;
          this.commanderLastXp = defender.xp ?? 0;
          gameHaptics.heavy();
          this.redrawCommanderAura();
        }
      }
      // Ancient Empires Tombstone: non-boss, non-skeleton units leave a Tombstone for 2 turns
      if (!defender.isBoss && defender.kind !== 'skeleton' && !defender.isFlying) {
        this.spawnTombstoneAt(defender.col, defender.row);
      }
    } else {
      this.refreshUnitVisual(defender);
    }
    this.emitHud();
  }

  private playLunge(
    unitId: string,
    targetX: number,
    targetY: number,
    onImpact: () => void,
    speedMult = 1
  ): void {
    const v = this.unitVisuals.get(unitId);
    if (!v) {
      onImpact();
      return;
    }
    const startX = v.container.x;
    const startY = v.container.y;
    const lungeX = startX + (targetX - startX) * 0.35;
    const lungeY = startY + (targetY - startY) * 0.35;
    const outDur = Math.max(16, Math.round(95 / speedMult));
    const backDur = Math.max(16, Math.round(110 / speedMult));
    let lungeDone = false;
    const finishLungeImpact = () => {
      if (lungeDone) return;
      lungeDone = true;
      onImpact();
    };
    window.setTimeout(finishLungeImpact, Math.max(220, outDur + backDur + 160));

    this.tweens.add({
      targets: v.container,
      x: lungeX,
      y: lungeY,
      duration: outDur,
      ease: 'Quad.easeOut',
      onComplete: () => {
        finishLungeImpact();
        if (v.container.active) {
          this.tweens.add({
            targets: v.container,
            x: startX,
            y: startY,
            duration: backDur,
            ease: 'Quad.easeIn',
          });
        }
      },
    });
  }

  private launchProjectile(
    fromX: number,
    fromY: number,
    toX: number,
    toY: number,
    style: ProjectileStyle,
    onImpact: () => void,
    speedMult = 1
  ): void {
    const scaleRatio = Math.max(0.55, this.tileSize / 52);
    if (style === 'boulder') {
      const rock = this.textures.exists('fx_boulder')
        ? this.add.sprite(fromX, fromY, 'fx_boulder', 0).setDisplaySize(this.tileSize * 0.72, this.tileSize * 0.72)
        : this.add
            .circle(fromX, fromY, Math.max(3.5, 6 * scaleRatio), 0x9ca3af)
            .setStrokeStyle(Math.max(1.2, 2 * scaleRatio), 0x1f2937);
      if (rock instanceof Phaser.GameObjects.Sprite && this.anims.exists('anim_fx_boulder')) {
        rock.play({ key: 'anim_fx_boulder', repeat: -1 });
      }
      this.fxLayer.add(rock);
      const midX = (fromX + toX) * 0.5;
      const midY = Math.min(fromY, toY) - this.tileSize * 0.85;
      const tracker = { t: 0 };
      this.tweens.add({
        targets: tracker,
        t: 1,
        duration: Math.max(24, Math.round(280 / speedMult)),
        ease: 'Linear',
        onUpdate: () => {
          const u = 1 - tracker.t;
          rock.x = u * u * fromX + 2 * u * tracker.t * midX + tracker.t * tracker.t * toX;
          rock.y = u * u * fromY + 2 * u * tracker.t * midY + tracker.t * tracker.t * toY;
        },
        onComplete: () => {
          rock.destroy();
          this.playVfxAnim('fx_explosion', toX, toY - 6, 1.45);
          onImpact();
        },
      });
      return;
    }

    const angle = Phaser.Math.Angle.Between(fromX, fromY, toX, toY);
    const fxKey = style === 'bolt' ? 'fx_javelin' : 'fx_arrow';
    let proj: Phaser.GameObjects.Sprite | Phaser.GameObjects.Rectangle;
    if (!this.batterySaver && this.unitAnimationsEnabled && this.textures.exists(fxKey)) {
      const sp = this.add.sprite(fromX, fromY, fxKey, 0).setDisplaySize(this.tileSize * 0.82, this.tileSize * 0.82);
      if (this.anims.exists(`anim_${fxKey}`)) {
        sp.play({ key: `anim_${fxKey}`, repeat: -1 });
      }
      proj = sp;
    } else {
      const width = Math.max(8, (style === 'bolt' ? 20 : 14) * scaleRatio);
      const height = Math.max(2, (style === 'bolt' ? 4 : 3) * scaleRatio);
      const color = style === 'bolt' ? 0x7dd3fc : 0xfef08a;
      proj = this.add.rectangle(fromX, fromY, width, height, color).setOrigin(0.5);
    }
    proj.setRotation(angle);
    this.fxLayer.add(proj);

    const baseDur = style === 'bolt' ? 140 : 165;
    let projDone = false;
    const finishProj = () => {
      if (projDone) return;
      projDone = true;
      if (proj.active) proj.destroy();
      onImpact();
    };
    this.tweens.add({
      targets: proj,
      x: toX,
      y: toY,
      duration: Math.max(20, Math.round(baseDur / speedMult)),
      ease: 'Linear',
      onComplete: finishProj,
    });
    window.setTimeout(finishProj, Math.max(260, Math.round((baseDur + 200) / speedMult)));
  }

  private spawnSplashRing(x: number, y: number, larger = false): void {
    const ring = this.add
      .circle(x, y, 8, larger ? 0xf97316 : 0xfb923c, larger ? 0.42 : 0.35)
      .setStrokeStyle(3, 0xfde047, 0.95);
    this.fxLayer.add(ring);
    const radiusMult = larger ? 1.95 : 1.4;
    this.tweens.add({
      targets: ring,
      scale: Math.max(2.5, (this.tileSize * radiusMult) / 8),
      alpha: 0,
      duration: larger ? 340 : 280,
      ease: 'Quad.easeOut',
      onComplete: () => ring.destroy(),
    });
  }

  private spawnBurst(x: number, y: number, color: number, count: number): void {
    const pSize = Math.max(3, Math.round(this.tileSize * 0.1));
    const minDist = Math.max(8, this.tileSize * 0.27);
    const maxDist = Math.max(18, this.tileSize * 0.62);
    for (let i = 0; i < count; i++) {
      const p = this.add.rectangle(x, y, pSize, pSize, color);
      this.fxLayer.add(p);
      const angle = (Math.PI * 2 * i) / count + Phaser.Math.FloatBetween(-0.25, 0.25);
      const dist = Phaser.Math.FloatBetween(minDist, maxDist);
      this.tweens.add({
        targets: p,
        x: x + Math.cos(angle) * dist,
        y: y + Math.sin(angle) * dist,
        alpha: 0,
        scale: 0.3,
        duration: 280,
        ease: 'Quad.easeOut',
        onComplete: () => p.destroy(),
      });
    }
  }

  private spawnFloatingText(x: number, y: number, text: string, color: string, delayMs = 0): void {
    const createPopup = () => {
      if (!this.fxLayer || !this.fxLayer.active) return;
      const fontSizePx = Math.max(9, Math.min(14, Math.round(this.tileSize * 0.22)));
      const risePx = Math.max(20, Math.round(this.tileSize * 0.62));
      const startY = y - Math.round(this.tileSize * 0.22);
      const label = this.add
        .text(x, startY, text, {
          fontFamily: 'Silkscreen, monospace',
          fontSize: `${fontSizePx}px`,
          fontStyle: 'bold',
          color,
          stroke: '#140e09',
          strokeThickness: Math.max(3, Math.round(this.tileSize * 0.08)),
        })
        .setOrigin(0.5)
        .setScale(0.84);
      this.fxLayer.add(label);

      this.tweens.add({
        targets: label,
        scale: 1,
        duration: 140,
        ease: 'Back.easeOut',
      });

      this.tweens.add({
        targets: label,
        y: y - risePx,
        alpha: 0,
        duration: 940,
        ease: 'Cubic.easeOut',
        onComplete: () => label.destroy(),
      });
    };

    if (delayMs > 0) {
      this.time.delayedCall(delayMs, createPopup);
    } else {
      createPopup();
    }
  }

  public endPlayerTurn(): void {
    if (
      this.screenState !== 'playing' ||
      this.phase !== 'player' ||
      this.busyAnimating ||
      this.hasModalOpen()
    ) {
      return;
    }
    gameAudio.playSfx('end_turn');
    if (this.tutorialStep === 3) {
      this.dismissTutorial();
    }
    this.undoHistory = [];
    this.clearSelection();
    this.phase = 'transition';

    // 0. Ancient Empires Idle Rest Regen (+8 HP) — requires Supply Line on Big Maps (>=20x20)!
    for (const u of this.units) {
      if (u.hp > 0 && u.faction === 'player' && !u.hasMoved && !u.hasAttacked && u.hp < u.maxHp) {
        const inSupply =
          GRID_SIZE < 20 ||
          manhattan({ col: u.col, row: u.row }, CITADEL_POS) <= 6 ||
          this.barracks.some((b) => b.hp > 0 && b.owner === 'player' && manhattan({ col: u.col, row: u.row }, { col: b.col, row: b.row }) <= 6) ||
          this.capturePoints.some((cp) => cp.owner === 'player' && manhattan({ col: u.col, row: u.row }, { col: cp.col, row: cp.row }) <= 6) ||
          this.fieldOutposts.some((op) => op.hp > 0 && manhattan({ col: u.col, row: u.row }, { col: op.col, row: op.row }) <= 6);
        const uPos = this.tileToScreen(u.col, u.row);
        if (!inSupply) {
          this.spawnFloatingText(uPos.x, uPos.y - 20, 'NO SUPPLY', '#94a3b8', 80);
          continue;
        }
        const healed = Math.min(u.maxHp - u.hp, IDLE_REST_HEAL);
        u.hp += healed;
        this.refreshUnitVisual(u);
        this.spawnFloatingText(uPos.x, uPos.y - 20, `+${healed} REST`, '#86efac', 80);
      }
    }

    // 1. Harvest Forest/Lumber resource tiles if a player unit stands on them
    this.harvestResourceTiles();

    // 2. Run automatic Tower shots before enemy turn begins
    const livingTowers = this.towers.filter((t) => t.hp > 0);
    if (livingTowers.length > 0) {
      this.infoTitle = 'TOWERS FIRING';
      this.infoSub = 'Defensive towers engage incoming enemies...';
      this.emitHud();
      this.runTowerFireQueue(livingTowers, 0, 0);
    } else {
      this.beginEnemyTurn();
    }
  }

  private harvestResourceTiles(): void {
    for (const rt of getActiveResourceTiles()) {
      const unitOnTile = this.units.find(
        (u) => u.hp > 0 && u.faction === 'player' && u.col === rt.col && u.row === rt.row
      );
      if (!unitOnTile) continue;

      const pos = this.tileToScreen(rt.col, rt.row);
      if (rt.kind === 'wood') {
        this.wood += rt.amount;
        this.spawnFloatingText(pos.x, pos.y - 22, `+${rt.amount} Wood`, '#86efac');
      } else {
        const goldAmt = this.playerFaction === 'persia' ? Math.round(rt.amount * 1.25) : rt.amount;
        this.gold += goldAmt;
        this.spawnFloatingText(pos.x, pos.y - 22, `+${goldAmt} Gold`, '#fde047');
      }
      gameAudio.playSfx('gold_pickup', 0.7);
    }
    this.emitHud();
  }

  private runTowerFireQueue(towers: TowerData[], index: number, shotNum = 0): void {
    if (this.screenState !== 'playing') return;

    if (index >= towers.length) {
      if (this.checkVictoryCondition()) return;
      this.beginEnemyTurn();
      return;
    }

    const tower = towers[index];
    if (tower.hp <= 0) {
      this.runTowerFireQueue(towers, index + 1, 0);
      return;
    }

    const target = findClosestEnemyForTower(tower, this.units, this.weather);
    if (!target) {
      this.runTowerFireQueue(towers, index + 1, 0);
      return;
    }

    const baseShots =
      tower.kind === 'ballista' && this.activeBonusCards.includes('twin_bolts') ? 2 : 1;
    // Anti-OP Cap: Max 2 shots per tower per turn; Garrison extra shot = single-target light arrow (8 DMG)
    const maxShots = Math.min(2, baseShots + (tower.garrisonedUnit ? 1 : 0));
    const isGarrisonLightShot = Boolean(tower.garrisonedUnit) && shotNum >= baseShots;
    const baseTowerAtk = isGarrisonLightShot
      ? 8
      : tower.garrisonedUnit
        ? Math.round(tower.atk * (1 + GARRISON_ATK_BONUS))
        : tower.atk;
    const isAntiAirShot =
      Boolean(target.isFlying) && (tower.kind === 'watchtower' || tower.kind === 'ballista' || isGarrisonLightShot);
    // Master Engineer adjacent tower boost (+20% ATK!)
    const hasAdjEngineer = this.units.some(
      (u) =>
        u.hp > 0 &&
        u.faction === 'player' &&
        u.kind === 'master_engineer' &&
        chebyshev({ col: u.col, row: u.row }, { col: tower.col, row: tower.row }) === 1
    );
    const boostedTowerAtk =
      hasAdjEngineer && !isGarrisonLightShot ? Math.round(baseTowerAtk * 1.2) : baseTowerAtk;
    const effectiveTowerAtk = isAntiAirShot
      ? Math.round(boostedTowerAtk * (1 + ANTI_AIR_ATK_BONUS))
      : boostedTowerAtk;
    const fromPos = this.tileToScreen(tower.col, tower.row);
    const toPos = this.tileToScreen(target.col, target.row);
    const projStyle: ProjectileStyle = isGarrisonLightShot
      ? 'arrow'
      : tower.kind === 'catapult'
        ? 'boulder'
        : tower.kind === 'ballista'
          ? 'bolt'
          : 'arrow';

    if (tower.kind !== 'catapult') {
      gameAudio.playSfx('arrow_shot', tower.kind === 'ballista' ? 0.95 : 0.8);
    } else {
      gameAudio.playSfx('move', 0.55);
    }

    this.launchProjectile(
      fromPos.x,
      fromPos.y - 12,
      toPos.x,
      toPos.y - 4,
      projStyle,
      () => {
        if (this.screenState !== 'playing') return;

        // Primary target damage
        if (target.hp > 0) {
          const { damage, reducedByForest, reducedByArmour } = computeDamageFromPower(
            effectiveTowerAtk,
            target.col,
            target.row,
            target.armour,
            true
          );
          this.applyDamageToUnit(target, damage, true, reducedByForest, reducedByArmour, false);

          // Fire Arrows / Egypt Sunfire passive: Watchtowers inflict Burn (8 DMG/turn for 2 turns)
          if (
            target.hp > 0 &&
            tower.kind === 'watchtower' &&
            (this.activeBonusCards.includes('fire_arrows') || this.playerFaction === 'egypt')
          ) {
            target.burnTurns = FIRE_ARROWS_BURN_TURNS;
            target.burnDmg = FIRE_ARROWS_BURN_DMG;
            this.refreshUnitVisual(target);
            this.spawnFloatingText(toPos.x, toPos.y - 28, '🔥 BURNING!', '#fb923c', 90);
          }
        }

        // Splash damage (Catapults, and Ballistas under Imperial Siege — never on Garrison light arrow!)
        if (tower.splash && !isGarrisonLightShot) {
          const isImperialSiege = this.ironDoctrine === 'imperial_siege';
          const isCatapultImperial = isImperialSiege && tower.kind === 'catapult';
          gameAudio.playSfx('catapult_explosion', isCatapultImperial ? 1.05 : 0.9);
          this.spawnSplashRing(toPos.x, toPos.y, isCatapultImperial);
          this.cameras.main.shake(isCatapultImperial ? 160 : 120, isCatapultImperial ? 0.007 : 0.005);

          const splashMult = isCatapultImperial ? 0.85 : tower.kind === 'ballista' ? 0.5 : 0.65;
          const splashPower = Math.max(1, Math.round(effectiveTowerAtk * splashMult));
          const adjacentEnemies = this.units.filter((u) => {
            if (u.hp <= 0 || u.faction !== 'enemy' || u.id === target.id) return false;
            return isCatapultImperial
              ? chebyshev({ col: u.col, row: u.row }, { col: target.col, row: target.row }) === 1
              : manhattan({ col: u.col, row: u.row }, { col: target.col, row: target.row }) === 1;
          });
          for (const adj of adjacentEnemies) {
            const { damage, reducedByForest, reducedByArmour } = computeDamageFromPower(
              splashPower,
              adj.col,
              adj.row,
              adj.armour,
              true
            );
            this.applyDamageToUnit(adj, damage, true, reducedByForest, reducedByArmour, true);
          }
        }

        this.time.delayedCall(this.enemyDur(90), () => {
          if (shotNum + 1 < maxShots) {
            this.runTowerFireQueue(towers, index, shotNum + 1);
          } else {
            this.runTowerFireQueue(towers, index + 1, 0);
          }
        });
      },
      this.enemySpeedMultiplier
    );
  }

  private applyEnemyStartOfTurnEffects(): void {
    // 1. Burn damage ticks on burning enemies
    for (const u of this.units) {
      if (u.hp <= 0 || u.faction !== 'enemy') continue;
      if ((u.burnTurns ?? 0) > 0) {
        const dmg = u.burnDmg && u.burnDmg > 0 ? u.burnDmg : FIRE_ARROWS_BURN_DMG;
        u.burnTurns = Math.max(0, (u.burnTurns ?? 0) - 1);
        if (u.burnTurns === 0) u.burnDmg = 0;
        const pos = this.tileToScreen(u.col, u.row);
        this.spawnBurst(pos.x, pos.y, 0xf97316, 8);
        this.playVfxAnim('fx_burn', pos.x, pos.y - 4, 1.2);
        this.spawnFloatingText(pos.x, pos.y - 22, `🔥 -${dmg} BURN`, '#fb923c');
        this.applyDamageToUnit(u, dmg, true, false, false, false);
      }
    }

    // 2. Enemy Shaman heals nearby damaged enemies by +15 HP at the start of Enemy Turn
    const shamans = this.units.filter((u) => u.hp > 0 && u.faction === 'enemy' && u.kind === 'enemy_shaman');
    for (const shaman of shamans) {
      let healedAny = false;
      for (const ally of this.units) {
        if (ally.hp <= 0 || ally.faction !== 'enemy' || ally.hp >= ally.maxHp) continue;
        if (manhattan({ col: shaman.col, row: shaman.row }, { col: ally.col, row: ally.row }) <= SHAMAN_HEAL_RANGE) {
          const amount = Math.min(ally.maxHp - ally.hp, SHAMAN_HEAL_AMOUNT);
          ally.hp = Math.min(ally.maxHp, ally.hp + SHAMAN_HEAL_AMOUNT);
          this.refreshUnitVisual(ally);
          const pos = this.tileToScreen(ally.col, ally.row);
          this.spawnBurst(pos.x, pos.y, 0x34d399, 8);
          this.spawnFloatingText(pos.x, pos.y - 20, `+${amount} HP`, '#34d399');
          healedAny = true;
        }
      }
      if (healedAny) {
        gameAudio.playSfx('heal', 0.7);
      }
    }

    // 2b. Enemy Necromancer raises undead Raider from any Tombstone within 2 tiles!
    const necros = this.units.filter((u) => u.hp > 0 && u.faction === 'enemy' && u.kind === 'enemy_necromancer');
    for (const necro of necros) {
      const tsIdx = this.tombstones.findIndex(
        (ts) =>
          manhattan({ col: necro.col, row: necro.row }, { col: ts.col, row: ts.row }) <= 2 &&
          !this.isTileOccupied(ts.col, ts.row)
      );
      if (tsIdx >= 0) {
        const [ts] = this.tombstones.splice(tsIdx, 1);
        const tv = this.tombstoneVisuals.get(ts.id);
        if (tv) {
          tv.container.destroy();
          this.tombstoneVisuals.delete(ts.id);
        }
        this.spawnEnemyUnit('raider', ts.col, ts.row, 0, 0);
        const tp = this.tileToScreen(ts.col, ts.row);
        this.playVfxAnim('fx_necro_raise', tp.x, tp.y - 6, 1.3);
        this.spawnFloatingText(tp.x, tp.y - 24, '💀 UNDEAD RAISED!', '#d8b4fe');
      }
    }

    // 2c. Enemy War Drummer plays war aura VFX & enemies attack adjacent Field Outposts
    for (const dr of this.units) {
      if (dr.hp > 0 && dr.faction === 'enemy' && dr.kind === 'enemy_drummer') {
        const dp = this.tileToScreen(dr.col, dr.row);
        this.playVfxAnim('fx_war_aura', dp.x, dp.y - 4, 1.15);
      }
    }
    for (let i = this.fieldOutposts.length - 1; i >= 0; i--) {
      const op = this.fieldOutposts[i];
      const attacker = this.units.find(
        (u) => u.hp > 0 && u.faction === 'enemy' && manhattan({ col: u.col, row: u.row }, { col: op.col, row: op.row }) <= 1
      );
      if (attacker) {
        op.hp -= attacker.atk;
        const opPos = this.tileToScreen(op.col, op.row);
        if (op.hp <= 0) {
          this.outpostVisuals.get(op.id)?.container.destroy();
          this.outpostVisuals.delete(op.id);
          this.fieldOutposts.splice(i, 1);
          this.spawnBurst(opPos.x, opPos.y, 0xef4444, 12);
          this.spawnFloatingText(opPos.x, opPos.y - 22, 'OUTPOST DESTROYED!', '#f87171');
          if (this.screenState === 'playing' && this.citadelHp > 0) {
        this.waveCheckpoint = this.buildBattleSavePayload();
      }
      this.redrawFogOfWar();
        } else {
          this.spawnFloatingText(opPos.x, opPos.y - 18, `OUTPOST -${attacker.atk}`, '#fca5a5');
        }
      }
    }

    // 2d. Signature Boss Skills every 3 turns (Earthquake Slam / Solar Flame Breath / Warlord Call)!
    if (this.turn % 3 === 0) {
      const bosses = this.units.filter((u) => u.hp > 0 && u.faction === 'enemy' && u.isBoss);
      for (const boss of bosses) {
        const bp = this.tileToScreen(boss.col, boss.row);
        if (boss.kind === 'enemy_colossus') {
          this.playVfxAnim('fx_earthquake', bp.x, bp.y, 1.65);
          this.cameras.main.shake(180, 0.007);
          this.spawnFloatingText(bp.x, bp.y - 36, '🌋 EARTHQUAKE SLAM!', '#fb923c');
          this.pushCombatLog('Siege Colossus unleashed Earthquake Slam!');
          for (const pu of this.units) {
            if (pu.hp > 0 && pu.faction === 'player' && manhattan({ col: pu.col, row: pu.row }, { col: boss.col, row: boss.row }) <= 2) {
              pu.slowTurns = Math.max(pu.slowTurns ?? 0, 1);
              this.applyDamageToUnit(pu, 14, false, false, false, true);
            }
          }
        } else if (boss.kind === 'enemy_wyvern') {
          this.spawnFloatingText(bp.x, bp.y - 36, '🔥 FLAME BREATH!', '#f97316');
          this.pushCombatLog('Dread Wyvern breathed fire across the line!');
          for (let step = 1; step <= 3; step++) {
            const nr = boss.row + step;
            if (!isInsideGrid(boss.col, nr)) break;
            const fp = this.tileToScreen(boss.col, nr);
            this.playVfxAnim('fx_fireball', fp.x, fp.y - 4, 1.15);
            this.addScorchedTile(boss.col, nr, 2);
            const hit = this.units.find((u) => u.hp > 0 && u.faction === 'player' && u.col === boss.col && u.row === nr);
            if (hit) {
              hit.burnTurns = 2;
              hit.burnDmg = 6;
              this.applyDamageToUnit(hit, 12, false, false, false, true);
            }
          }
        } else if (boss.kind === 'raider_warlord' || boss.kind === 'siege_warlord') {
          let summoned = 0;
          for (let i = 0; i < 2; i++) {
            const open = this.findNearestOpenTile(boss.col, boss.row);
            if (open) {
              this.spawnEnemyUnit('raider', open.col, open.row, Math.floor(this.wave * 1.5), 0);
              summoned += 1;
            }
          }
          if (summoned > 0) {
            this.playVfxAnim('fx_war_aura', bp.x, bp.y - 6, 1.45);
            this.spawnFloatingText(bp.x, bp.y - 36, '📯 WARLORD CALL!', '#fca5a5');
            this.pushCombatLog(`${boss.name} summoned ${summoned} Raider escorts!`);
          }
        }
      }
    }

    // 3. Conquest Mode: Enemy War Fortress fires defensive arrows (Range 2, 12 DMG)
    if (this.enemyFortress && this.enemyFortress.hp > 0) {
      const fPos = this.enemyFortress;
      const inRange = this.units
        .filter(
          (u) =>
            u.hp > 0 &&
            u.faction === 'player' &&
            manhattan({ col: u.col, row: u.row }, { col: fPos.col, row: fPos.row }) <= 2
        )
        .sort((a, b) => a.hp - b.hp);
      if (inRange.length > 0) {
        const target = inRange[0];
        const from = this.tileToScreen(fPos.col, fPos.row);
        const to = this.tileToScreen(target.col, target.row);
        gameAudio.playSfx('arrow_shot', 0.85);
        this.launchProjectile(from.x, from.y - 12, to.x, to.y - 4, 'arrow', () => {
          if (target.hp > 0) {
            this.applyDamageToUnit(target, 12, false, false, false, false);
          }
        });
      }
    }
  }

  public callNextWaveEarly(): boolean {
    if (this.screenState !== 'playing' || this.phase !== 'player' || this.busyAnimating) return false;
    if (!this.endlessMode && this.wave >= this.targetMaxWaves) return false;
    const living = this.units.filter((u) => u.faction === 'enemy' && u.hp > 0).length;
    if (living > 2) return false;
    this.gold += 15;
    const cPos = this.tileToScreen(CITADEL_POS.col, CITADEL_POS.row);
    gameAudio.playSfx('gold_pickup', 0.9);
    gameHaptics.medium();
    this.spawnFloatingText(cPos.x, cPos.y - 48, '+15G EARLY WAVE BONUS!', '#fde047');
    this.spawnNextWave(false);
    this.saveBattleState();
    this.redrawHighlights();
    this.emitHud();
    return true;
  }

  private beginEnemyTurn(): void {
    if (this.screenState !== 'playing') return;
    this.phase = 'enemy';
    this.infoTitle = 'ENEMY TURN';
    this.infoSub = 'Invaders advance toward the Citadel...';
    gameEvents.emit('turn-banner', { kind: 'enemy', text: '⚔ ENEMY TURN' });
    this.emitHud();

    this.applyEnemyStartOfTurnEffects();
    if (this.checkVictoryCondition()) return;

    const livingEnemies = this.units
      .filter((u) => u.faction === 'enemy' && u.hp > 0)
      .sort((a, b) => b.row - a.row);

    this.runEnemyTurnQueue(livingEnemies, 0);
  }

  private runEnemyTurnQueue(enemies: UnitData[], index: number): void {
    this.enemyTurnWatchdogSec = 0;
    if (this.screenState !== 'playing') return;

    if (index >= enemies.length) {
      this.finishEnemyTurn();
      return;
    }

    const enemy = enemies[index];
    if (enemy.hp <= 0) {
      this.runEnemyTurnQueue(enemies, index + 1);
      return;
    }

    const path = chooseEnemyMove(
      enemy,
      this.units,
      this.barrels,
      this.towers,
      this.barricades,
      this.wonder,
      this.difficulty,
      this.capturePoints,
      this.enemyFortress
    );

    if (path.length > 0) {
      // Check if any step along the enemy's movement path hits a hidden Spike Trap
      let trapStepIndex = -1;
      for (let i = 0; i < path.length; i++) {
        if (this.spikeTraps.some((st) => st.col === path[i].col && st.row === path[i].row)) {
          trapStepIndex = i;
          break;
        }
      }

      const dest = trapStepIndex >= 0 ? path[trapStepIndex] : path[path.length - 1];
      enemy.col = dest.col;
      enemy.row = dest.row;
      gameAudio.playSfx('move', 0.55);

      const afterMove = () => {
        if (this.screenState !== 'playing') return;
        // Neutralize/raze player capture point if enemy steps on it
        this.checkCapturePointAt(dest.col, dest.row, 'enemy');

        if (trapStepIndex >= 0) {
          this.triggerSpikeTrapAt(enemy, dest.col, dest.row);
          // Trap immediately ends this enemy's movement (and checks if killed)
          if (enemy.hp <= 0) {
            if (this.checkVictoryCondition()) return;
            this.time.delayedCall(this.enemyDur(95), () => {
              this.runEnemyTurnQueue(enemies, index + 1);
            });
            return;
          }
        }

        this.performEnemyAttackIfPossible(enemy, () => {
          this.time.delayedCall(this.enemyDur(85), () => {
            this.runEnemyTurnQueue(enemies, index + 1);
          });
        });
      };

      const v = this.unitVisuals.get(enemy.id);
      const pos = this.tileToScreen(dest.col, dest.row);
      const hillLift = getTerrainAt(dest.col, dest.row) === 'hills' ? -this.tileSize * 0.08 : 0;

      if (v) {
        this.tweens.add({
          targets: v.container,
          x: pos.x,
          y: pos.y + hillLift,
          duration: this.enemyDur(175),
          ease: 'Quad.easeOut',
          onComplete: afterMove,
        });
      } else {
        afterMove();
      }
    } else {
      this.performEnemyAttackIfPossible(enemy, () => {
        this.time.delayedCall(this.enemyDur(85), () => {
          this.runEnemyTurnQueue(enemies, index + 1);
        });
      });
    }
  }

  private performEnemyAttackAnimation(
    enemy: UnitData,
    targetX: number,
    targetY: number,
    isSiegeHeavy: boolean,
    onImpact: () => void
  ): void {
    const isRanged = enemy.attackRange > 1;
    this.playUnitAttackPose(enemy.id, this.enemyDur(260));
    if (isRanged) {
      const fromPos = this.tileToScreen(enemy.col, enemy.row);
      gameAudio.playSfx('arrow_shot', 0.85);
      this.launchProjectile(
        fromPos.x,
        fromPos.y - 6,
        targetX,
        targetY - 4,
        'arrow',
        onImpact,
        this.enemySpeedMultiplier
      );
    } else {
      gameAudio.playSfx(isSiegeHeavy ? 'barrel_smash' : 'sword_clash');
      this.playLunge(enemy.id, targetX, targetY, onImpact, this.enemySpeedMultiplier);
    }
  }

  private performEnemyAttackIfPossible(enemy: UnitData, done: () => void): void {
    const range = getEffectiveAttackRange(enemy, this.weather);
    const isSiegeHeavy = enemy.kind === 'battering_ram' || enemy.kind === 'siege_warlord';
    const isBoss = Boolean(enemy.isBoss);

    // Priority 1: Attack Citadel if within range
    if (manhattan({ col: enemy.col, row: enemy.row }, CITADEL_POS) <= range) {
      const cPos = this.tileToScreen(CITADEL_POS.col, CITADEL_POS.row);
      this.performEnemyAttackAnimation(enemy, cPos.x, cPos.y, isSiegeHeavy, () => {
        const dmg = Math.round(enemy.atk * enemy.citadelDamageMult);
        this.citadelHp = Math.max(0, this.citadelHp - dmg);
        this.updateCitadelHpBar();
        this.spawnBurst(cPos.x, cPos.y, 0xef4444, isSiegeHeavy ? 20 : 14);
        const tag = isSiegeHeavy ? `-${dmg} SIEGE!` : `-${dmg} CITADEL`;
        this.spawnFloatingText(cPos.x, cPos.y - 20, tag, '#f87171');
        this.triggerDamageFlash(
          isBoss || isSiegeHeavy ? 0.34 : 0.25,
          isBoss || isSiegeHeavy ? 320 : 250,
          isBoss || isSiegeHeavy ? 220 : 160,
          isBoss || isSiegeHeavy ? 0.008 : 0.006
        );

        this.citadelSprite.setTintFill(0xffffff);
        this.time.delayedCall(this.enemyDur(120), () => {
          if (this.citadelSprite.active) {
            this.citadelSprite.clearTint();
          }
        });

        this.emitHud();
        if (this.citadelHp <= 0) {
          this.triggerGameOver();
          return;
        }
        done();
      });
      return;
    }

    // Priority 2: Attack adjacent Wooden Barricade blocking the road
    const adjacentBarricades = this.barricades
      .filter(
        (b) =>
          b.hp > 0 &&
          manhattan({ col: enemy.col, row: enemy.row }, { col: b.col, row: b.row }) <= range
      )
      .sort((a, b) => a.hp - b.hp);

    if (adjacentBarricades.length > 0) {
      const barricade = adjacentBarricades[0];
      const bPos = this.tileToScreen(barricade.col, barricade.row);
      this.performEnemyAttackAnimation(enemy, bPos.x, bPos.y, true, () => {
        const dmg = Math.round(enemy.atk * enemy.citadelDamageMult);
        barricade.hp = Math.max(0, barricade.hp - dmg);
        this.spawnBurst(bPos.x, bPos.y, 0xd97706, 12);
        const tag = isSiegeHeavy ? `-${dmg} SIEGE!` : `-${dmg}`;
        this.spawnFloatingText(bPos.x, bPos.y - 16, tag, '#fca5a5');
        if (isBoss) {
          this.triggerDamageFlash(0.24, 240, 170, 0.006);
        }
        const bv = this.barricadeVisuals.get(barricade.id);
        if (barricade.hp <= 0) {
          if (bv) {
            bv.container.destroy();
            this.barricadeVisuals.delete(barricade.id);
          }
          this.spawnFloatingText(bPos.x, bPos.y - 32, 'BARRICADE SMASHED!', '#f87171');
        } else {
          this.refreshBarricadeVisual(barricade);
        }
        this.emitHud();
        done();
      });
      return;
    }

    // Priority 3: Smart AI Target Selection (Easy: lowest HP; Normal/Hard: Focus-Fire killable & fragile backline!)
    const adjacentPlayers = this.units
      .filter(
        (u) =>
          u.faction === 'player' &&
          u.hp > 0 &&
          manhattan({ col: enemy.col, row: enemy.row }, { col: u.col, row: u.row }) <= range
      )
      .sort((a, b) => {
        if (this.difficulty === 'casual') return a.hp - b.hp;
        const scoreTarget = (u: UnitData): number => {
          let s = 0;
          if (u.hp <= enemy.atk * 1.15) s += 100; // Focus-fire kill!
          if (
            u.kind === 'priestess' ||
            u.kind === 'archer' ||
            u.kind === 'sorceress' ||
            u.kind === 'mobile_catapult'
          ) {
            s += this.difficulty === 'commander' ? 45 : 25;
          }
          if (this.difficulty === 'commander' && u.inPhalanx) s -= 22;
          s += Math.max(0, 60 - u.hp);
          return s;
        };
        return scoreTarget(b) - scoreTarget(a);
      });

    if (adjacentPlayers.length > 0) {
      const target = adjacentPlayers[0];
      const tPos = this.tileToScreen(target.col, target.row);
      this.performEnemyAttackAnimation(enemy, tPos.x, tPos.y, false, () => {
        this.resolveUnitDamage(enemy, target.id);
        if (isBoss) {
          this.triggerDamageFlash(0.26, 260, 190, 0.0065);
        }
        done();
      });
      return;
    }

    // Priority 4: Attack Great Wonder in range
    if (
      this.wonder &&
      this.wonder.hp > 0 &&
      manhattan({ col: enemy.col, row: enemy.row }, { col: this.wonder.col, row: this.wonder.row }) <= range
    ) {
      const wonder = this.wonder;
      const wPos = this.tileToScreen(wonder.col, wonder.row);
      this.performEnemyAttackAnimation(enemy, wPos.x, wPos.y, isSiegeHeavy, () => {
        const dmg = Math.round(enemy.atk * enemy.citadelDamageMult);
        wonder.hp = Math.max(0, wonder.hp - dmg);
        this.spawnBurst(wPos.x, wPos.y, 0xef4444, 14);
        const tag = isSiegeHeavy ? `-${dmg} SIEGE!` : `-${dmg}`;
        this.spawnFloatingText(wPos.x, wPos.y - 18, tag, '#fca5a5');
        if (isBoss) {
          this.triggerDamageFlash(0.24, 240, 170, 0.006);
        }
        if (wonder.hp <= 0) {
          if (this.wonderVisual) {
            this.wonderVisual.container.destroy();
            this.wonderVisual = null;
          }
          this.wonder = null;
          this.spawnFloatingText(wPos.x, wPos.y - 34, 'GREAT WONDER FALLEN!', '#f87171');
        } else {
          if (this.wonderVisual?.sprite.active) {
            this.wonderVisual.sprite.setTintFill(0xffffff);
            this.time.delayedCall(this.enemyDur(110), () => {
              if (this.wonderVisual?.sprite.active) {
                this.wonderVisual.sprite.clearTint();
              }
            });
          }
          this.refreshWonderVisual(wonder);
        }
        this.emitHud();
        done();
      });
      return;
    }

    // Priority 5: Attack player tower in range
    const adjacentTowers = this.towers
      .filter(
        (t) =>
          t.hp > 0 &&
          manhattan({ col: enemy.col, row: enemy.row }, { col: t.col, row: t.row }) <= range
      )
      .sort((a, b) => a.hp - b.hp);

    if (adjacentTowers.length > 0) {
      const tower = adjacentTowers[0];
      const tPos = this.tileToScreen(tower.col, tower.row);
      if (GRID_SIZE >= 14) this.panCameraToTile(tower.col, tower.row);
      this.performEnemyAttackAnimation(enemy, tPos.x, tPos.y, isSiegeHeavy, () => {
        // Anti-Tower Bonus: Tunnel Sapper & Siege Tower deal +50% DMG to Towers!
        const antiTowerMult =
          enemy.kind === 'enemy_tunnel_sapper' || enemy.kind === 'enemy_siege_tower' ? 1.5 : 1;
        const dmg = Math.round(enemy.atk * enemy.citadelDamageMult * antiTowerMult);
        tower.hp = Math.max(0, tower.hp - dmg);
        this.spawnBurst(tPos.x, tPos.y, 0xef4444, 10);
        const tag = antiTowerMult > 1 ? `-${dmg} ANTI-TOWER!` : isSiegeHeavy ? `-${dmg} SIEGE!` : `-${dmg}`;
        this.spawnFloatingText(tPos.x, tPos.y - 16, tag, '#fca5a5');
        if (tower.hp <= 0) {
          this.pushCombatLog(`${enemy.name} destroyed ${tower.name}!`);
        }
        if (isBoss) {
          this.triggerDamageFlash(0.24, 240, 170, 0.006);
        }
        const tv = this.towerVisuals.get(tower.id);
        if (tower.hp <= 0) {
          if (tv) {
            tv.container.destroy();
            this.towerVisuals.delete(tower.id);
          }
          if (this.inspectedTowerId === tower.id) {
            this.inspectedTowerId = null;
    this.inspectedEnemyId = null;
          }
          // Anti-OP Cap: Eject garrisoned unit at 50% HP and stunned (hasAttacked = true)
          if (tower.garrisonedUnit && tower.garrisonedUnit.hp > 0) {
            const gu = tower.garrisonedUnit;
            tower.garrisonedUnit = null;
            gu.col = tower.col;
            gu.row = tower.row;
            gu.hp = Math.max(1, Math.min(gu.hp, Math.round(gu.maxHp * 0.5)));
            gu.hasAttacked = true;
            this.units.push(gu);
            this.createUnitVisual(gu);
            this.positionUnitVisual(gu);
            this.spawnFloatingText(tPos.x, tPos.y - 46, `${gu.name} EJECTED (50% HP)!`, '#fbbf24');
          }
          this.redrawTerritoryBorder();
          gameHaptics.heavy();
          this.playVfxAnim('fx_explosion', tPos.x, tPos.y - 6, 1.5);
          this.playVfxAnim('fx_earthquake', tPos.x, tPos.y, 1.35);
          this.cameras.main.shake(180, 0.007);
          this.spawnFloatingText(tPos.x, tPos.y - 32, 'TOWER DESTROYED!', '#f87171');
        } else {
          this.refreshTowerVisual(tower);
        }
        this.emitHud();
        done();
      });
      return;
    }

    done();
  }

  private applyWonderTurnHeal(): void {
    if (!this.wonder || this.wonder.hp <= 0) return;

    const wPos = this.tileToScreen(this.wonder.col, this.wonder.row);
    this.spawnBurst(wPos.x, wPos.y, 0x4ade80, 10);
    gameAudio.playSfx('buff', 0.55);

    // Heal Citadel by +10 HP
    const citadelHealed = Math.min(this.citadelMaxHp - this.citadelHp, WONDER_HEAL_AMOUNT);
    if (citadelHealed > 0) {
      this.citadelHp = Math.min(this.citadelMaxHp, this.citadelHp + WONDER_HEAL_AMOUNT);
      this.updateCitadelHpBar();
      const cPos = this.tileToScreen(CITADEL_POS.col, CITADEL_POS.row);
      this.spawnFloatingText(cPos.x, cPos.y - 44, `+${citadelHealed} HP`, '#4ade80', 180);
    }

    // Heal all allied units by +10 HP
    for (const u of this.units) {
      if (u.hp <= 0 || u.faction !== 'player') continue;
      const healed = Math.min(u.maxHp - u.hp, WONDER_HEAL_AMOUNT);
      if (healed > 0) {
        u.hp = Math.min(u.maxHp, u.hp + WONDER_HEAL_AMOUNT);
        this.refreshUnitVisual(u);
        const uPos = this.tileToScreen(u.col, u.row);
        this.spawnFloatingText(uPos.x, uPos.y - 20, `+${healed} HP`, '#4ade80', 120);
      }
    }
  }

  private spawnRandomMapRelic(): boolean {
    const candidates = getReachableRelicSpawnTiles(
      ERA_CONFIG.bronze.territoryRadius,
      this.units,
      this.barrels,
      this.towers,
      this.barricades,
      this.wonder,
      this.relics
    );
    if (candidates.length === 0) return false;

    const tile = candidates[Math.floor(Math.random() * candidates.length)];
    const relic: RelicData = {
      id: `relic_${this.nextEntityId++}`,
      col: tile.col,
      row: tile.row,
    };
    this.relics.push(relic);
    this.createRelicVisual(relic);

    const pos = this.tileToScreen(tile.col, tile.row);
    this.spawnBurst(pos.x, pos.y, 0xfacc15, 14);
    this.spawnFloatingText(pos.x, pos.y - 22, 'RELIC CHEST!', '#fde047');
    return true;
  }

  private finishEnemyTurn(): void {
    if (this.screenState !== 'playing') return;

    this.turn += 1;
    gameEvents.emit('turn-banner', { kind: 'player', text: `🛡 TURN ${this.turn} — YOUR TURN` });

    // Decrement Commander Rally Cry cooldown & Forced March turns
    if (this.rallyCryCooldown > 0) {
      this.rallyCryCooldown -= 1;
    }
    if (this.forcedMarchTurns > 0) {
      this.forcedMarchTurns -= 1;
    }

    // Start-of-turn resource income (Persia gains +25% Gold income per turn)
    const turnGold =
      this.playerFaction === 'persia' ? Math.round(TURN_GOLD_INCOME * 1.25) : TURN_GOLD_INCOME;
    this.gold += turnGold;
    this.totalGoldEarned += turnGold;
    this.wood += TURN_WOOD_INCOME;
    const cPos = this.tileToScreen(CITADEL_POS.col, CITADEL_POS.row);
    this.spawnFloatingText(cPos.x, cPos.y - 28, `+${turnGold} Gold +${TURN_WOOD_INCOME} Wood`, '#fde047');

    // Capture Point Resource income (Anti-OP Cap: Big Maps >=20x20 give +10G/+10W, Small Maps +15G/+15W)
    const villageYield = GRID_SIZE >= 20 ? 10 : CAPTURE_POINT_GOLD;
    let captureGoldTotal = 0;
    let captureWoodTotal = 0;
    for (const cp of this.capturePoints) {
      if (cp.owner === 'player') {
        const cpPos = this.tileToScreen(cp.col, cp.row);
        if (cp.resourceKind === 'wood') {
          this.wood += villageYield;
          captureWoodTotal += villageYield;
          this.spawnBurst(cpPos.x, cpPos.y, 0x4ade80, 6);
          this.spawnFloatingText(cpPos.x, cpPos.y - 20, `+${villageYield}W`, '#86efac', 120);
        } else {
          this.gold += villageYield;
          captureGoldTotal += villageYield;
          this.spawnBurst(cpPos.x, cpPos.y, 0xfacc15, 6);
          this.spawnFloatingText(cpPos.x, cpPos.y - 20, `+${villageYield}G`, '#fde047', 120);
        }
      }
    }

    // Auto-Masonry passive: All Towers regenerate +6 HP at start of every turn
    if (this.activeBonusCards.includes('auto_masonry')) {
      for (const t of this.towers) {
        if (t.hp > 0 && t.hp < t.maxHp) {
          const healed = Math.min(t.maxHp - t.hp, AUTO_MASONRY_HEAL);
          t.hp = Math.min(t.maxHp, t.hp + AUTO_MASONRY_HEAL);
          this.refreshTowerVisual(t);
          const tp = this.tileToScreen(t.col, t.row);
          this.spawnFloatingText(tp.x, tp.y - 20, `+${healed} HP`, '#86efac', 140);
        }
      }
    }

    // Refresh player units
    this.killsThisTurn = 0;
    for (const u of this.units) {
      if (u.hp <= 0) continue;
      if (u.faction === 'player') {
        u.hasMoved = false;
        u.hasAttacked = false;
        u.refreshedThisTurn = false;
        u.movedTilesThisTurn = 0;
        if (u.atkBuffTurns > 0) {
          u.atkBuffTurns -= 1;
          if (u.atkBuffTurns === 0) u.atkBuff = 0;
        }
        if ((u.rallyBuffTurns ?? 0) > 0) {
          u.rallyBuffTurns = Math.max(0, (u.rallyBuffTurns ?? 0) - 1);
        }
        if ((u.poisonTurns ?? 0) > 0) {
          u.poisonTurns = Math.max(0, (u.poisonTurns ?? 0) - 1);
          const pPos = this.tileToScreen(u.col, u.row);
          this.playVfxAnim('fx_poison', pPos.x, pPos.y - 4, 1.0);
          this.applyDamageToUnit(u, 4, false, false, false, false);
        }
        this.refreshUnitVisual(u);
      }
    }

    // Field Outpost Healing (+6 HP/T to adjacent allies) & Scorched Fire Terrain (-5 HP)
    for (const op of this.fieldOutposts) {
      for (const u of this.units) {
        if (u.hp > 0 && u.faction === 'player' && u.hp < u.maxHp && manhattan({ col: u.col, row: u.row }, { col: op.col, row: op.row }) <= 1) {
          const healed = Math.min(u.maxHp - u.hp, 6);
          u.hp += healed;
          this.refreshUnitVisual(u);
          const up = this.tileToScreen(u.col, u.row);
          this.spawnFloatingText(up.x, up.y - 22, `+${healed} OUTPOST`, '#7dd3fc', 110);
        }
      }
    }
    for (let i = this.scorchedTiles.length - 1; i >= 0; i--) {
      const st = this.scorchedTiles[i];
      for (const u of this.units) {
        if (u.hp > 0 && u.col === st.col && u.row === st.row && !u.isFlying) {
          const sp = this.tileToScreen(u.col, u.row);
          this.playVfxAnim('fx_burn', sp.x, sp.y - 4, 1.05);
          this.applyDamageToUnit(u, 5, u.faction === 'enemy', false, false, false);
        }
      }
      // Elemental Terrain Combo: Rain extinguishes Scorched Fire 1 turn faster!
      st.turnsLeft -= this.weather === 'rain' ? 2 : 1;
      if (st.turnsLeft <= 0) {
        const key = coordKey(st.col, st.row);
        this.scorchedVisuals.get(key)?.destroy();
        this.scorchedVisuals.delete(key);
        this.scorchedTiles.splice(i, 1);
      }
    }

    // Dynamic Day -> Dusk -> Night Cycle (every 4 turns)
    const phases: DayPhase[] = ['day', 'dusk', 'night'];
    const nextPhase = phases[Math.floor((this.turn - 1) / 4) % 3];
    if (nextPhase !== this.dayPhase) {
      this.dayPhase = nextPhase;
      this.updateDayNightVisual();
      if (this.dayNightEnabled) {
        const label =
          this.dayPhase === 'night'
            ? '🌙 NIGHT FALLS! (Assassins & Beastmasters +15% ATK)'
            : this.dayPhase === 'dusk'
              ? '🌇 DUSK APPROACHES'
              : '☀️ DAWN BREAKS!';
        gameEvents.emit('banner', { text: label, kind: 'era' });
      }
    }

    // True Multi-Player Local Hotseat Turn-Swap (switches active seat, treasury & team control!)
    if (this.hotseatMode && this.hotseatSeats.length > 1) {
      const humanSeats = this.hotseatSeats.filter((s) => s.control === 'human');
      if (humanSeats.length > 1) {
        const prevSeat = humanSeats[this.activeHotseatSeatIdx] ?? humanSeats[0];
        this.hotseatTreasuries.set(prevSeat.seatIndex, { gold: this.gold, wood: this.wood });
        this.activeHotseatSeatIdx = (this.activeHotseatSeatIdx + 1) % humanSeats.length;
        const curSeat = humanSeats[this.activeHotseatSeatIdx];
        const savedTr = this.hotseatTreasuries.get(curSeat.seatIndex) ?? { gold: STARTING_GOLD, wood: STARTING_WOOD };
        this.gold = savedTr.gold;
        this.wood = savedTr.wood;
        this.playerFaction = curSeat.faction;
        this.refreshCitadelTexture();
        // Flip active team units to 'player' (controllable) and rival teams to 'enemy'
        for (const u of this.units) {
          if (u.hp <= 0) continue;
          const uTeam = u.team ?? this.hotseatSeats[0].team;
          u.faction = uTeam === curSeat.team ? 'player' : 'enemy';
          if (u.faction === 'player') {
            u.hasMoved = false;
            u.hasAttacked = false;
          }
          this.refreshUnitVisual(u);
        }
        gameAudio.setActiveFaction(this.playerFaction);
        gameEvents.emit('banner', {
          text: `PASS DEVICE → P${curSeat.seatIndex + 1} ${PLAYER_FACTIONS[curSeat.faction].name.toUpperCase()} (TEAM ${curSeat.team})`,
          kind: 'era',
        });
      }
    }

    // Iron Age Great Wonder: automatically heals all allied units & Citadel by +10 HP
    this.applyWonderTurnHeal();

    // Anti-OP Cap: Combined passive regen capped at PASSIVE_REGEN_CAP (+15 HP/T)
    for (const u of this.units) {
      if (u.hp <= 0 || u.faction !== 'player' || u.hp >= u.maxHp) continue;
      const onCitadel = isCitadelTile(u.col, u.row);
      const onOwnedVillage = this.capturePoints.some(
        (cp) => cp.owner === 'player' && cp.col === u.col && cp.row === u.row
      );
      if (onCitadel || onOwnedVillage) {
        const wonderAlreadyHealed = this.wonder && this.wonder.hp > 0 ? WONDER_HEAL_AMOUNT : 0;
        const maxRemainingRegen = Math.max(0, PASSIVE_REGEN_CAP - wonderAlreadyHealed);
        const healed = Math.min(u.maxHp - u.hp, Math.min(VILLAGE_REGEN_AMOUNT, maxRemainingRegen));
        if (healed > 0) {
          u.hp += healed;
          this.refreshUnitVisual(u);
          const uPos = this.tileToScreen(u.col, u.row);
          this.spawnFloatingText(uPos.x, uPos.y - 22, `+${healed} VILLAGE`, '#4ade80', 140);
        }
      }
    }
    for (const t of this.towers) {
      if (t.hp <= 0 || !t.garrisonedUnit) continue;
      const gu = t.garrisonedUnit;
      if (gu.hp > 0 && gu.hp < gu.maxHp) {
        gu.hp = Math.min(gu.maxHp, gu.hp + GARRISON_HEAL_AMOUNT);
      }
    }

    // Tick down Tombstones (expire after 2 turns)
    for (let i = this.tombstones.length - 1; i >= 0; i--) {
      this.tombstones[i].turnsLeft -= 1;
      if (this.tombstones[i].turnsLeft <= 0) {
        const [expired] = this.tombstones.splice(i, 1);
        const tv = this.tombstoneVisuals.get(expired.id);
        if (tv) {
          tv.container.destroy();
          this.tombstoneVisuals.delete(expired.id);
        }
      }
    }

    // Tick down Sabotaged Bridges (auto-rebuild after 3 turns)
    for (let i = this.brokenBridges.length - 1; i >= 0; i--) {
      this.brokenBridges[i].turnsLeft -= 1;
      if (this.brokenBridges[i].turnsLeft <= 0) {
        const [rb] = this.brokenBridges.splice(i, 1);
        setMapTerrainAt(rb.col, rb.row, 'bridge');
        const img = this.tileBaseImages[rb.row]?.[rb.col];
        if (img) img.setTexture('tile_bridge');
        const bPos = this.tileToScreen(rb.col, rb.row);
        this.spawnFloatingText(bPos.x, bPos.y - 16, 'BRIDGE REBUILT', '#cbd5e1');
      }
    }

    this.redrawFogOfWar();

    // Dynamic Weather: cycle between Clear and Rain every 4 turns (Turns 1-4 Clear, 5-8 Rain, 9-12 Clear...)
    const notes: string[] = [];
    if (captureGoldTotal > 0 || captureWoodTotal > 0) {
      const parts: string[] = [];
      if (captureGoldTotal > 0) parts.push(`+${captureGoldTotal}G`);
      if (captureWoodTotal > 0) parts.push(`+${captureWoodTotal}W`);
      notes.push(`Mines/Mills ${parts.join(' ')}`);
    }
    const expectedWeather: WeatherType =
      Math.floor((this.turn - 1) / WEATHER_CYCLE_TURNS) % 2 === 1 ? 'rain' : 'clear';
    if (expectedWeather !== this.weather) {
      this.weather = expectedWeather;
      this.syncDynamicAmbience();
      this.pushCombatLog(this.weather === 'rain' ? 'Rainstorm began' : 'Skies cleared');
      if (this.weather === 'rain') {
        notes.push('Rain begins (-1 Ranged RNG, +15% Melee ATK)');
        this.spawnFloatingText(
          this.boardX + (this.tileSize * GRID_SIZE) / 2,
          this.boardY + this.tileSize * 1.2,
          'RAIN BEGINS! (-1 RNG, +15% MELEE)',
          '#7dd3fc'
        );
      } else {
        notes.push('Skies clear');
        this.spawnFloatingText(
          this.boardX + (this.tileSize * GRID_SIZE) / 2,
          this.boardY + this.tileSize * 1.2,
          'CLEAR SKIES!',
          '#fef08a'
        );
      }
    }

    // Random Map Relics: spawn a glowing golden Relic Chest every 4 turns (Turn 4, 8, 12...)
    if (this.turn % RELIC_INTERVAL_TURNS === 0) {
      if (this.spawnRandomMapRelic()) {
        notes.push('A Golden Relic Chest appeared!');
      }
    }

    // Tick down bridge sabotage cooldowns, status timers, & Active Enemy Camps
    for (const [k, cd] of this.bridgeCooldowns.entries()) {
      if (cd <= 1) this.bridgeCooldowns.delete(k);
      else this.bridgeCooldowns.set(k, cd - 1);
    }
    for (const u of this.units) {
      if (u.hp <= 0) continue;
      if ((u.slowTurns ?? 0) > 0) u.slowTurns = (u.slowTurns ?? 0) - 1;
      if ((u.armourBreakTurns ?? 0) > 0) u.armourBreakTurns = (u.armourBreakTurns ?? 0) - 1;
    }
    if (this.turn % 3 === 0) {
      for (const camp of this.barracks) {
        if (camp.hp > 0 && camp.owner === 'enemy') {
          const open = this.findNearestOpenTile(camp.col, camp.row);
          if (open) {
            this.spawnEnemyUnit('raider', open.col, open.row, Math.floor(this.wave * 1.5), 0);
            const cp = this.tileToScreen(camp.col, camp.row);
            this.spawnFloatingText(cp.x, cp.y - 24, 'CAMP REINFORCEMENT!', '#f87171');
          }
        }
      }
    }

    // Wave Check: ONLY spawn the next wave once ALL enemies from the previous wave are defeated!
    // Strictly respect targetMaxWaves (e.g. 6W stops at Wave 6!) unless Endless Mode is active.
    const livingEnemiesNow = this.units.filter((u) => u.faction === 'enemy' && u.hp > 0).length;
    if ((this.endlessMode || this.wave < this.targetMaxWaves) && livingEnemiesNow === 0) {
      const survivedWave = this.wave;
      this.spawnNextWave(false);
      // Roguelite Bonus Cards trigger after surviving Wave 3, 6, 9 (and every 3 waves in Endless Mode)
      if (survivedWave >= 3 && survivedWave % 3 === 0) {
        this.triggerBonusCardChoiceIfEligible(survivedWave);
      }
    }

    if (this.checkVictoryCondition()) {
      return;
    }

    this.phase = 'player';
    this.undoHistory = [];
    this.saveBattleState();
    this.infoTitle = `${ERA_CONFIG[this.era].label.toUpperCase()} — TURN ${this.turn}`;
    this.infoSub =
      notes.length > 0
        ? `+${turnGold}G +${TURN_WOOD_INCOME}W • ${notes.join(' • ')}`
        : `+${turnGold} Gold & +${TURN_WOOD_INCOME} Wood received. Command your forces!`;
    this.updateBgmMood();
    this.emitHud();
  }

  private spawnNextWave(isInitial: boolean): void {
    if (!this.endlessMode && this.wave >= this.targetMaxWaves) return;
    // Defenders of the Gates: +10% Gold Interest (capped at +25G) between waves
    if (!isInitial && this.wave >= 1) {
      const interest = Math.min(GOLD_INTEREST_CAP, Math.floor(this.gold * GOLD_INTEREST_RATE));
      if (interest > 0) {
        this.gold += interest;
        const cPos = this.tileToScreen(CITADEL_POS.col, CITADEL_POS.row);
        this.spawnFloatingText(cPos.x, cPos.y - 54, `+${interest}G INTEREST!`, '#fde047', 120);
      }
    }
    this.wave += 1;
    if (this.wave > this.bestWave) {
      this.bestWave = writeBestWave(this.wave);
    }
    if (this.endlessMode && this.wave >= 15) {
      this.tryUnlockAchievement('endless_legend');
    }

    // Consume War Tax enemy HP multiplier for this wave
    const waveHpMult = this.nextWaveEnemyHpMult;
    this.nextWaveEnemyHpMult = 1;

    const specs = getWaveSpecs(this.wave, this.enemyFaction);
    const occupied = new Set<string>();
    for (const u of this.units) {
      if (u.hp > 0) occupied.add(coordKey(u.col, u.row));
    }
    for (const b of this.barrels) {
      if (b.hp > 0) occupied.add(coordKey(b.col, b.row));
    }
    for (const t of this.towers) {
      if (t.hp > 0) occupied.add(coordKey(t.col, t.row));
    }
    for (const br of this.barricades) {
      if (br.hp > 0) occupied.add(coordKey(br.col, br.row));
    }
    if (this.wonder && this.wonder.hp > 0) {
      occupied.add(coordKey(this.wonder.col, this.wonder.row));
    }
    for (const r of this.relics) {
      occupied.add(coordKey(r.col, r.row));
    }

    const spawnTiles = getActiveSpawnTiles();
    let spawnedCount = 0;
    for (const spec of specs) {
      let placed: TileCoord | null = null;
      for (const candidate of spawnTiles) {
        if (!occupied.has(coordKey(candidate.col, candidate.row))) {
          placed = candidate;
          break;
        }
      }
      if (!placed) {
        for (const candidate of spawnTiles) {
          const fallback = { col: candidate.col, row: 1 };
          if (!occupied.has(coordKey(fallback.col, fallback.row))) {
            placed = fallback;
            break;
          }
        }
      }
      if (!placed) {
        // Additional fallback across top two rows for large Endless Mode waves
        for (let r = 0; r <= 1 && !placed; r++) {
          for (let c = 0; c < GRID_SIZE; c++) {
            if (!occupied.has(coordKey(c, r))) {
              placed = { col: c, row: r };
              break;
            }
          }
        }
      }
      if (placed) {
        occupied.add(coordKey(placed.col, placed.row));
        this.spawnEnemyUnit(spec.kind, placed.col, placed.row, spec.hpBonus, spec.atkBonus, waveHpMult);
        spawnedCount += 1;
      }
    }

    if (spawnedCount > 0) {
      const isBossWave = this.wave % 5 === 0;
      const maxW = this.targetMaxWaves;
      gameAudio.playSfx(isBossWave ? 'boss_horn' : 'wave_horn');
      let bannerText: string;
      let bannerKind: 'wave' | 'era' | 'boss' = 'wave';

      if (this.endlessMode) {
        if (isBossWave) {
          const bossName = this.wave % 10 === 0 ? 'SIEGE WARLORD' : 'RAIDER WARLORD';
          bannerText = `ENDLESS BOSS WAVE ${this.wave} — ${bossName} APPROACHES!`;
          bannerKind = 'boss';
          this.triggerDamageFlash(0.24, 340, 260, 0.008);
          this.emitCommanderCallout(
            this.wave % 10 === 0
              ? 'Brace the walls! The Siege Warlord is upon us!'
              : 'Hold the line! The Raider Warlord approaches!',
            'boss'
          );
        } else if (this.wave === maxW + 1) {
          bannerText = `ENDLESS MODE — WAVE ${this.wave} BEGINS!`;
        } else {
          bannerText = `ENDLESS WAVE ${this.wave} — INVADERS ESCALATE!`;
        }
      } else if (this.wave === maxW && maxW >= 10) {
        bannerText = 'FINAL BOSS WAVE 10 — SIEGE WARLORD APPROACHES!';
        bannerKind = 'boss';
        this.triggerDamageFlash(0.24, 340, 260, 0.008);
        this.emitCommanderCallout('Brace the walls! The Siege Warlord is upon us!', 'boss');
      } else if (this.wave === 5) {
        bannerText = 'BOSS WAVE 5 — RAIDER WARLORD APPROACHES!';
        bannerKind = 'boss';
        this.triggerDamageFlash(0.2, 300, 220, 0.007);
        this.emitCommanderCallout('Hold the line! The Raider Warlord approaches!', 'boss');
      } else if (this.wave === maxW) {
        bannerText = `FINAL WAVE ${this.wave}/${maxW} — HOLD THE CITADEL!`;
      } else if (this.wave === 3) {
        bannerText = `WAVE 3/${maxW} — ENEMY ARCHERS ARRIVE!`;
      } else if (this.wave === 4) {
        bannerText = `WAVE 4/${maxW} — RAIDER CAVALRY & SWORDSMEN!`;
      } else if (this.wave === 6) {
        bannerText = `WAVE 6/${maxW} — ENEMY SHAMANS HEAL THE FRONT!`;
      } else if (this.wave === 7) {
        bannerText = `WAVE 7/${maxW} — ENEMY BATTERING RAMS APPROACH!`;
      } else if (isInitial) {
        bannerText = `WAVE 1/${maxW} — RAIDERS APPROACH!`;
      } else {
        bannerText = `WAVE ${this.wave}/${maxW} — INVADERS INCOMING!`;
      }
      gameEvents.emit('banner', { text: bannerText, kind: bannerKind });
      this.updateBgmMood();
    }
  }

  private checkVictoryCondition(): boolean {
    if (this.screenState !== 'playing') return false;
    const livingEnemies = this.units.filter((u) => u.faction === 'enemy' && u.hp > 0).length;
    if (livingEnemies === 0 && this.wave > this.bestWave) {
      this.bestWave = writeBestWave(this.wave);
    }
    this.updateBgmMood();
    // Trigger Roguelite Bonus Cards immediately upon clearing Wave 3, 6, 9, 12, 15...
    if (
      livingEnemies === 0 &&
      this.wave >= 3 &&
      this.wave % 3 === 0 &&
      (this.endlessMode || this.wave < this.targetMaxWaves)
    ) {
      this.triggerBonusCardChoiceIfEligible(this.wave);
    }
    const fortressDestroyed =
      this.gameMode === 'conquest' && Boolean(this.enemyFortress && this.enemyFortress.hp <= 0);
    const wavesCleared = !this.endlessMode && this.wave >= this.targetMaxWaves && livingEnemies === 0;
    if (fortressDestroyed || wavesCleared) {
      this.bestWave = writeBestWave(this.wave);
      this.screenState = 'victory';
      this.outcome = 'victory';
      this.undoHistory = [];
      clearBattleSave();
      gameAudio.playSfx('victory');

      if (this.citadelHp >= this.citadelMaxHp) {
        this.tryUnlockAchievement('untouched_citadel');
      }

      let starsEarned = 0;
      let unlockedNextStage = false;
      if (this.campaignStage !== null) {
        const stars = calculateCampaignStars(this.citadelHp, this.citadelMaxHp);
        starsEarned = stars;
        if (stars >= 1) {
          const rec = recordCampaignCompletion(this.campaignStage, stars as 1 | 2 | 3);
          unlockedNextStage = rec.unlockedNextStage;
        }
      }

      const medalsEarned = calculateBattleMedals({
        victory: true,
        wavesSurvived: this.wave,
        campaignStage: this.campaignStage,
        starsEarned,
      });
      awardMedals(medalsEarned);

      this.updateBgmMood();
      this.emitHud();
      gameEvents.emit('game-end', {
        victory: true,
        wave: this.wave,
        maxWaves: this.targetMaxWaves,
        campaignStage: this.campaignStage,
        starsEarned,
        unlockedNextStage,
        medalsEarned,
        unlockedAchievements: [...this.sessionUnlockedAchievements],
        endlessMode: this.endlessMode,
        bestWave: this.bestWave,
        kills: this.kills,
        turn: this.turn,
        totalDamageDealt: this.totalDamageDealt,
        unitsLost: this.unitsLost,
        totalGoldEarned: this.totalGoldEarned,
        villagesCaptured: this.villagesCapturedThisBattle,
        canRetryWave: this.waveCheckpoint !== null,
        citadelHp: this.citadelHp,
        citadelMaxHp: this.citadelMaxHp,
        eraLabel: ERA_CONFIG[this.era].label,
        mvpUnit: this.getMvpUnitInfo(),
        towersBuilt: this.towersBuiltCount,
      });
      return true;
    }
    return false;
  }

  private triggerGameOver(): void {
    this.bestWave = writeBestWave(Math.max(1, this.wave));
    this.screenState = 'gameover';
    this.outcome = 'defeat';
    this.undoHistory = [];
    clearBattleSave();
    gameAudio.playSfx('defeat');

    const medalsEarned = calculateBattleMedals({
      victory: false,
      wavesSurvived: Math.max(1, this.wave),
      campaignStage: this.campaignStage,
      starsEarned: 0,
    });
    awardMedals(medalsEarned);

    this.updateBgmMood();
    this.emitHud();
    gameEvents.emit('game-end', {
      victory: false,
      wave: this.wave,
      maxWaves: this.targetMaxWaves,
      campaignStage: this.campaignStage,
      starsEarned: 0,
      unlockedNextStage: false,
      medalsEarned,
      unlockedAchievements: [...this.sessionUnlockedAchievements],
      endlessMode: this.endlessMode,
      bestWave: this.bestWave,
      kills: this.kills,
      turn: this.turn,
      citadelHp: 0,
      citadelMaxHp: this.citadelMaxHp,
      eraLabel: ERA_CONFIG[this.era].label,
      mvpUnit: this.getMvpUnitInfo(),
      towersBuilt: this.towersBuiltCount,
    });
  }

  private getMvpUnitInfo(): { name: string; iconPath: string; kills: number; veterancy: number } | null {
    const candidates = this.units.filter((u) => u.faction === 'player' && u.hp > 0);
    if (candidates.length === 0) return null;
    candidates.sort((a, b) => (b.kills ?? 0) - (a.kills ?? 0));
    const mvp = candidates[0];
    const bp = PLAYER_UNIT_BLUEPRINTS[mvp.kind as PlayerUnitKind];
    return {
      name: mvp.name,
      iconPath: bp?.iconPath ?? 'assets/sprites/commander.png',
      kills: mvp.kills ?? 0,
      veterancy: mvp.veterancy ?? 0,
    };
  }

  public dismissTutorial(): void {
    this.tutorialStep = 0;
    try {
      window.localStorage?.setItem('citadel_tutorial_done_v1', '1');
    } catch {
      // Ignore
    }
    this.emitHud();
  }

  public getOffscreenThreatInfo(): { count: number; dir: 'N' | 'S' | 'E' | 'W' | null; target: TileCoord | null } {
    const cam = this.cameras.main;
    if (!cam || this.screenState !== 'playing') return { count: 0, dir: null, target: null };
    const view = cam.worldView;
    let count = 0;
    let nearest: UnitData | null = null;
    let bestDist = Infinity;
    for (const u of this.units) {
      if (u.hp <= 0 || u.faction !== 'enemy') continue;
      if (this.fogOfWar) {
        const uv = this.unitVisuals.get(u.id);
        if (uv && !uv.container.visible) continue;
      }
      const pos = this.tileToScreen(u.col, u.row);
      const inside =
        pos.x >= view.left && pos.x <= view.right && pos.y >= view.top && pos.y <= view.bottom;
      if (!inside) {
        count += 1;
        const d = manhattan({ col: u.col, row: u.row }, CITADEL_POS);
        if (d < bestDist) {
          bestDist = d;
          nearest = u;
        }
      }
    }
    if (!nearest) return { count: 0, dir: null, target: null };
    const nPos = this.tileToScreen(nearest.col, nearest.row);
    const dx = nPos.x - view.centerX;
    const dy = nPos.y - view.centerY;
    const dir: 'N' | 'S' | 'E' | 'W' =
      Math.abs(dy) >= Math.abs(dx) ? (dy < 0 ? 'N' : 'S') : dx < 0 ? 'W' : 'E';
    return { count, dir, target: { col: nearest.col, row: nearest.row } };
  }

  public jumpToOffscreenEnemy(): void {
    const info = this.getOffscreenThreatInfo();
    if (info.target) {
      this.panCameraToTile(info.target.col, info.target.row);
      gameHaptics.light();
    }
  }

  public getHudSnapshot(): HudSnapshot {
    const rem = (this.turn - 1) % WAVE_INTERVAL_TURNS;
    const nextWaveIn =
      !this.endlessMode && this.wave >= this.targetMaxWaves ? 0 : WAVE_INTERVAL_TURNS - rem;
    const weatherRem = (this.turn - 1) % WEATHER_CYCLE_TURNS;
    const nextWeatherIn = WEATHER_CYCLE_TURNS - weatherRem;
    const cfg = ERA_CONFIG[this.era];
    const nextCfg = cfg.nextEra ? ERA_CONFIG[cfg.nextEra] : null;
    const eraCosts = getEraAdvanceCosts(this.era, this.playerFaction);
    const canAdvanceEra =
      this.phase === 'player' &&
      !this.busyAnimating &&
      !this.hasModalOpen() &&
      nextCfg !== null &&
      this.gold >= eraCosts.goldCost &&
      this.wood >= eraCosts.woodCost;

    const selectedUnit = this.units.find((u) => u.id === this.selectedUnitId && u.hp > 0);
    const repairTarget =
      this.phase === 'player' && !this.busyAnimating ? this.getRepairTargetForUnit(selectedUnit) : null;
    const trapWoodCost = this.getSpikeTrapWoodCost();
    const validTrapTiles =
      this.phase === 'player' && !this.busyAnimating && selectedUnit?.kind === 'sapper' && !selectedUnit.hasAttacked
        ? getValidSpikeTrapTiles(
            selectedUnit,
            this.units,
            this.barrels,
            this.towers,
            this.barricades,
            this.wonder,
            this.spikeTraps
          )
        : [];
    const showTrapBtn = validTrapTiles.length > 0;
    const showRallyBtn = Boolean(
      this.phase === 'player' && !this.busyAnimating && selectedUnit?.isCommander
    );
    const canUseRally = showRallyBtn && this.rallyCryCooldown === 0 && !this.hasModalOpen();
    const ownedCapturePoints = this.capturePoints.filter((cp) => cp.owner === 'player').length;

    const saved = this.screenState === 'title' ? readBattleSaveSync() : null;
    const { woodMult, goldMult } = this.getTowerCostMultipliers();
    const prog = loadProgressionSync();
    const stageCfg = this.campaignStage ? getCampaignStageConfig(this.campaignStage) : null;

    return {
      screen: this.screenState,
      phase: this.phase,
      turn: this.turn,
      wave: Math.max(1, this.wave),
      maxWaves: this.targetMaxWaves,
      campaignStage: this.campaignStage,
      campaignStageName: stageCfg ? stageCfg.name : '',
      endlessMode: this.endlessMode,
      bestWave: this.bestWave,
      medals: prog.medals,
      totalCampaignStars: getTotalCampaignStars(prog),
      unlockedAchievementsCount: getUnlockedAchievementsCount(prog),
      playerFaction: this.playerFaction,
      enemyFaction: this.enemyFaction,
      gameMode: this.gameMode,
      commanderSkillName: PLAYER_FACTIONS[this.playerFaction].commanderSkillName,
      commanderSkillDesc: PLAYER_FACTIONS[this.playerFaction].commanderSkillDesc,
      empireRank: getEmpireRank(this.bestWave, prog.medals),
      saveSlots: this.screenState === 'title' ? listBattleSaveSlots() : [],
      enemyFortressHp: this.enemyFortress ? this.enemyFortress.hp : 0,
      enemyFortressMaxHp: this.enemyFortress ? this.enemyFortress.maxHp : 0,
      livingEnemiesCount: this.units.filter((u) => u.faction === 'enemy' && u.hp > 0).length,
      canCallNextWave:
        this.screenState === 'playing' &&
        this.phase === 'player' &&
        !this.busyAnimating &&
        (this.endlessMode || this.wave < this.targetMaxWaves) &&
        this.units.filter((u) => u.faction === 'enemy' && u.hp > 0).length <= 2,
      popUsed: this.getPopulationUsed(),
      popCap: this.getPopulationCap(),
      towerCount: this.towers.filter((t) => t.hp > 0).length,
      towerCap: getTowerCapForEra(this.era),
      mapId: this.mapId,
      difficulty: this.difficulty,
      nextWaveIn,
      nextWavePreview: getWavePreviewInfo(
        Math.max(1, this.wave),
        this.endlessMode,
        this.targetMaxWaves
      ),
      citadelHp: this.citadelHp,
      citadelMaxHp: this.citadelMaxHp,
      gold: this.gold,
      wood: this.wood,
      era: this.era,
      eraLabel: cfg.label,
      nextEra: nextCfg
        ? {
            id: nextCfg.id,
            label: nextCfg.label,
            shortLabel: nextCfg.shortLabel,
            goldCost: eraCosts.goldCost,
            woodCost: eraCosts.woodCost,
          }
        : null,
      canAdvanceEra,
      classicalDoctrine: this.classicalDoctrine,
      ironDoctrine: this.ironDoctrine,
      pendingDoctrineEra: this.pendingDoctrineEra,
      pendingBonusCards: this.pendingBonusCards,
      pendingBonusWave: this.pendingBonusWave,
      activeBonusCards: [...this.activeBonusCards],
      forcedMarchTurns: this.forcedMarchTurns,
      pendingRuinDiscovery: this.pendingRuinDiscovery,
      towerWoodMult: woodMult,
      towerGoldMult: goldMult,
      barricadeWoodCost: this.getBarricadeWoodCost(),
      barricadeMaxHp: this.getBarricadeMaxHp(),
      hasWonder: Boolean(this.wonder && this.wonder.hp > 0),
      wonderBuilt: this.wonderBuiltThisBattle,
      wonderName: PLAYER_FACTIONS[this.playerFaction].wonderName,
      wonderGoldCost: WONDER_GOLD_COST,
      wonderWoodCost: WONDER_WOOD_COST,
      weather: this.weather,
      nextWeatherIn,
      showRepairBtn: repairTarget !== null,
      canAffordRepair: repairTarget !== null && this.wood >= REPAIR_WOOD_COST,
      repairTargetLabel: repairTarget ? repairTarget.label : '',
      showTrapBtn,
      canAffordTrap: showTrapBtn && this.wood >= trapWoodCost,
      trapWoodCost,
      trapPlacementMode: this.trapPlacementMode,
      showRallyBtn,
      rallyCryCooldown: this.rallyCryCooldown,
      canUseRally,
      showGarrisonBtn: this.getGarrisonTargetForSelected() !== null,
      garrisonTargetLabel: this.getGarrisonTargetForSelected()?.name ?? '',
      commanderDead: !this.isCommanderAlive(),
      reviveCommanderCost: this.getReviveCommanderCost(),
      canReviveCommander:
        !this.isCommanderAlive() &&
        this.gold >= this.getReviveCommanderCost() &&
        getAdjacentRecruitTiles(
          this.units,
          this.barrels,
          this.towers,
          this.barricades,
          this.wonder
        ).length > 0,
      showPhalanxBtn: Boolean(
        this.selectedUnitId &&
          this.phase === 'player' &&
          this.units.some((u) => u.id === this.selectedUnitId && u.kind === 'hoplite' && u.hp > 0)
      ),
      isSelectedInPhalanx: Boolean(
        this.selectedUnitId &&
          this.units.find((u) => u.id === this.selectedUnitId)?.inPhalanx
      ),
      showRaiseSkeletonBtn: this.getAdjacentTombstoneForSelected() !== null,
      showSabotageBtn: this.getAdjacentBridgeForSelected() !== null,
      canAffordSabotage: this.wood >= SABOTAGE_WOOD_COST,
      fogOfWar: this.fogOfWar,
      dayNightEnabled: this.dayNightEnabled,
      dayPhase: this.dayPhase,
      showGrid: this.showGrid,
      hapticsEnabled: gameHaptics.isEnabled(),
      dangerZoneEnabled: this.dangerZoneEnabled,
      batterySaver: this.batterySaver,
      unitAnimationsEnabled: this.unitAnimationsEnabled,
      combatLog: [...this.combatLog],
      showOutpostBtn: Boolean(
        this.phase === 'player' &&
          !this.busyAnimating &&
          selectedUnit &&
          (selectedUnit.kind === 'sapper' || selectedUnit.kind === 'master_engineer') &&
          !selectedUnit.hasAttacked &&
          this.getFreeAdjacentTile(selectedUnit.col, selectedUnit.row) !== null
      ),
      canAffordOutpost: this.wood >= OUTPOST_WOOD_COST,
      outpostWoodCost: OUTPOST_WOOD_COST,
      pendingPromotion: this.pendingPromotion,
      hotseatMode: this.hotseatMode,
      hotseatSeats: this.hotseatSeats,
      activeHotseatSeatIdx: this.activeHotseatSeatIdx,
      waveCount: this.waveCount,
      weatherLabel: getBiomeWeatherLabel(getActiveMap().biome, this.weather),
      biome: getActiveMap().biome,
      barracksGoldCost: BARRACKS_GOLD_COST,
      barracksWoodCost: BARRACKS_WOOD_COST,
      tutorialStep: this.tutorialStep,
      offscreenEnemyCount: this.getOffscreenThreatInfo().count,
      offscreenEnemyDir: this.getOffscreenThreatInfo().dir,
      ownedCapturePoints,
      totalCapturePoints: this.capturePoints.length,
      canUndo: this.canUndoMove(),
      idleUnitCount: this.phase === 'player' ? this.getIdlePlayerUnits().length : 0,
      enemySpeed: this.enemySpeedMultiplier,
      hasSavedBattle: saved !== null,
      savedBattleSummary: formatSaveSummary(saved),
      kills: this.kills,
      activeMenu: this.activeMenu,
      hasRecruitSpace:
        getAdjacentRecruitTiles(
          this.units,
          this.barrels,
          this.towers,
          this.barricades,
          this.wonder
        ).length > 0,
      infoTitle: this.infoTitle,
      infoSub: this.infoSub,
      isMuted: gameAudio.isMuted(),
      musicEnabled: gameAudio.isMusicEnabled(),
      sfxEnabled: gameAudio.isSfxEnabled(),
    };
  }

  public getDebugState() {
    const firstPlayer = this.units.find((u) => u.faction === 'player' && u.hp > 0);
    const cmd = this.units.find((u) => u.isCommander && u.hp > 0);
    const prog = loadProgressionSync();
    return {
      screen: this.screenState === 'victory' ? 'gameover' : this.screenState,
      score: this.kills * 100 + this.gold + this.wood,
      lives: this.citadelHp,
      turn: this.turn,
      wave: this.wave,
      maxWaves: this.targetMaxWaves,
      campaignStage: this.campaignStage,
      endlessMode: this.endlessMode,
      bestWave: this.bestWave,
      medals: prog.medals,
      musicEnabled: gameAudio.isMusicEnabled(),
      sfxEnabled: gameAudio.isSfxEnabled(),
      faction: this.playerFaction,
      mapId: this.mapId,
      difficulty: this.difficulty,
      gold: this.gold,
      wood: this.wood,
      era: this.era,
      phase: this.phase,
      playerUnits: this.units.filter((u) => u.faction === 'player' && u.hp > 0).length,
      enemyUnits: this.units.filter((u) => u.faction === 'enemy' && u.hp > 0).length,
      towers: this.towers.filter((t) => t.hp > 0).length,
      barricades: this.barricades.filter((b) => b.hp > 0).length,
      barrels: this.barrels.filter((b) => b.hp > 0).length,
      spikeTraps: this.spikeTraps.length,
      ownedCapturePoints: this.capturePoints.filter((cp) => cp.owner === 'player').length,
      unexploredRuins: this.ancientRuins.filter((ar) => !ar.explored).length,
      activeBonusCards: [...this.activeBonusCards],
      pendingBonusCards: this.pendingBonusCards,
      forcedMarchTurns: this.forcedMarchTurns,
      rallyCryCooldown: this.rallyCryCooldown,
      hasWonder: Boolean(this.wonder && this.wonder.hp > 0),
      wonderBuilt: this.wonderBuiltThisBattle,
      wonderHp: this.wonder && this.wonder.hp > 0 ? this.wonder.hp : 0,
      relics: this.relics.length,
      weather: this.weather,
      commanderLevel: cmd?.level ?? 0,
      commanderXp: cmd?.xp ?? 0,
      classicalDoctrine: this.classicalDoctrine,
      ironDoctrine: this.ironDoctrine,
      canUndo: this.canUndoMove(),
      idleUnitCount: this.phase === 'player' ? this.getIdlePlayerUnits().length : 0,
      enemySpeed: this.enemySpeedMultiplier,
      hasSavedBattle: this.hasSavedBattle(),
      selectedUnitId: this.selectedUnitId,
      player: firstPlayer ? { x: firstPlayer.col, y: firstPlayer.row } : null,
      layout: {
        tileSize: this.tileSize,
        gridOriginX: this.gridOriginX,
        gridOriginY: this.gridOriginY,
        boardPx: this.tileSize * GRID_SIZE,
        viewportW: this.scale.width,
        viewportH: this.scale.height,
      },
    };
  }

  public refreshHud(): void {
    this.emitHud();
  }

  private emitHud(): void {
    gameEvents.emit('hud-update', this.getHudSnapshot());
  }
}
