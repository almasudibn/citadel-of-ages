import {
  BONUS_CARDS,
  CITADEL_MAX_HP,
  ENEMY_BASE_STATS,
  ERA_CONFIG,
  GRID_SIZE,
  MAPS,
  MAX_WAVES,
  PLAYER_FACTIONS,
  PLAYER_UNIT_BLUEPRINTS,
  SPIKE_TRAP_DAMAGE,
  TOWER_BLUEPRINTS,
} from './mapData';
import {
  AncientRuinData,
  BarracksData,
  BarricadeData,
  BarrelData,
  BattleSaveData,
  BonusCardId,
  BrokenBridgeData,
  CaptureOwner,
  CapturePointData,
  ClassicalDoctrine,
  DifficultyId,
  EnemyFactionId,
  EnemyFortressData,
  EnemyUnitKind,
  EraId,
  GameMode,
  IronDoctrine,
  MapId,
  PlayerFactionId,
  PlayerUnitKind,
  RelicData,
  SaveSlotSummary,
  SpikeTrapData,
  TombstoneData,
  TowerData,
  TowerKind,
  TowerTargetPriority,
  UnitData,
  WeatherType,
  WonderData,
} from './types';

export const BATTLE_SAVE_KEY = 'citadel_of_ages_battle_save_v1';
export const BATTLE_SAVE_HISTORY_KEY = 'citadel_of_ages_save_history_v2';
export const BEST_WAVE_KEY = 'citadel_of_ages_best_wave_v1';
const SAVE_SCHEMA_VERSION = 1;
const MAX_SAVE_SLOTS = 5;

function isValidCoord(col: unknown, row: unknown): boolean {
  return (
    typeof col === 'number' &&
    typeof row === 'number' &&
    Number.isInteger(col) &&
    Number.isInteger(row) &&
    col >= 0 &&
    col < GRID_SIZE &&
    row >= 0 &&
    row < GRID_SIZE
  );
}

function isValidEra(era: unknown): era is EraId {
  return era === 'bronze' || era === 'classical' || era === 'iron';
}

function isValidPlayerFaction(faction: unknown): faction is PlayerFactionId {
  return (
    faction === 'rome' ||
    faction === 'greece' ||
    faction === 'persia' ||
    faction === 'egypt' ||
    faction === 'nusantara'
  );
}

function isValidMapId(mapId: unknown): mapId is MapId {
  return typeof mapId === 'string' && mapId in MAPS;
}

function isValidDifficulty(diff: unknown): diff is DifficultyId {
  return diff === 'casual' || diff === 'standard' || diff === 'commander';
}

function isValidClassicalDoctrine(doc: unknown): doc is ClassicalDoctrine | null {
  return doc === null || doc === 'roman_engineering' || doc === 'greek_phalanx';
}

function isValidIronDoctrine(doc: unknown): doc is IronDoctrine | null {
  return doc === null || doc === 'imperial_siege' || doc === 'elite_legion';
}

function isValidWeather(weather: unknown): weather is WeatherType {
  return weather === 'clear' || weather === 'rain';
}

function isValidBonusCardId(id: unknown): id is BonusCardId {
  return typeof id === 'string' && id in BONUS_CARDS;
}

function sanitizeUnit(raw: unknown): UnitData | null {
  if (!raw || typeof raw !== 'object') return null;
  const u = raw as Record<string, unknown>;
  if (typeof u.id !== 'string' || !u.id) return null;
  if (u.faction !== 'player' && u.faction !== 'enemy') return null;
  if (!isValidCoord(u.col, u.row)) return null;
  if (typeof u.hp !== 'number' || !Number.isFinite(u.hp) || u.hp <= 0) return null;
  if (typeof u.maxHp !== 'number' || !Number.isFinite(u.maxHp) || u.maxHp <= 0) return null;
  if (typeof u.atk !== 'number' || !Number.isFinite(u.atk) || u.atk < 0) return null;

  if (u.faction === 'player') {
    if (typeof u.kind !== 'string' || !(u.kind in PLAYER_UNIT_BLUEPRINTS)) return null;
  } else {
    if (typeof u.kind !== 'string' || !(u.kind in ENEMY_BASE_STATS)) return null;
  }

  const vet = u.veterancy === 1 || u.veterancy === 2 ? u.veterancy : 0;

  return {
    id: u.id,
    kind: u.kind as PlayerUnitKind | EnemyUnitKind,
    faction: u.faction,
    name: typeof u.name === 'string' && u.name ? u.name : String(u.kind),
    col: u.col as number,
    row: u.row as number,
    hp: Math.min(u.maxHp, Math.max(1, Math.round(u.hp))),
    maxHp: Math.max(1, Math.round(u.maxHp)),
    atk: u.kind === 'priestess' ? 0 : Math.max(0, Math.round(u.atk)),
    moveRange: typeof u.moveRange === 'number' && Number.isFinite(u.moveRange) ? Math.max(1, Math.round(u.moveRange)) : 2,
    attackRange:
      u.kind === 'priestess'
        ? 0
        : typeof u.attackRange === 'number' && Number.isFinite(u.attackRange)
          ? Math.max(0, Math.round(u.attackRange))
          : 1,
    armour: typeof u.armour === 'number' && Number.isFinite(u.armour) ? Math.max(0, Math.min(0.9, u.armour)) : 0,
    citadelDamageMult:
      typeof u.citadelDamageMult === 'number' && Number.isFinite(u.citadelDamageMult)
        ? Math.max(0.5, u.citadelDamageMult)
        : 1,
    hasMoved: Boolean(u.hasMoved),
    hasAttacked: Boolean(u.hasAttacked),
    atkBuff: typeof u.atkBuff === 'number' && Number.isFinite(u.atkBuff) ? Math.max(0, Math.round(u.atkBuff)) : 0,
    atkBuffTurns:
      typeof u.atkBuffTurns === 'number' && Number.isFinite(u.atkBuffTurns)
        ? Math.max(0, Math.round(u.atkBuffTurns))
        : 0,
    goldReward:
      typeof u.goldReward === 'number' && Number.isFinite(u.goldReward) ? Math.max(0, Math.round(u.goldReward)) : 0,
    isCommander: u.isCommander ? true : undefined,
    isBoss: u.isBoss ? true : undefined,
    level: typeof u.level === 'number' && Number.isFinite(u.level) ? Math.max(1, Math.round(u.level)) : undefined,
    xp: typeof u.xp === 'number' && Number.isFinite(u.xp) ? Math.max(0, Math.round(u.xp)) : undefined,
    kills: typeof u.kills === 'number' && Number.isFinite(u.kills) ? Math.max(0, Math.floor(u.kills)) : 0,
    veterancy: vet,
    burnTurns:
      typeof u.burnTurns === 'number' && Number.isFinite(u.burnTurns) ? Math.max(0, Math.floor(u.burnTurns)) : 0,
    burnDmg:
      typeof u.burnDmg === 'number' && Number.isFinite(u.burnDmg) ? Math.max(0, Math.floor(u.burnDmg)) : 0,
    rallyBuffTurns:
      typeof u.rallyBuffTurns === 'number' && Number.isFinite(u.rallyBuffTurns)
        ? Math.max(0, Math.floor(u.rallyBuffTurns))
        : 0,
    isFlying: u.isFlying ? true : undefined,
    inPhalanx: u.inPhalanx ? true : undefined,
    slowTurns:
      typeof u.slowTurns === 'number' && Number.isFinite(u.slowTurns) ? Math.max(0, Math.floor(u.slowTurns)) : 0,
    armourBreakTurns:
      typeof u.armourBreakTurns === 'number' && Number.isFinite(u.armourBreakTurns)
        ? Math.max(0, Math.floor(u.armourBreakTurns))
        : 0,
    promotionPath: u.promotionPath === 'A' || u.promotionPath === 'B' ? u.promotionPath : undefined,
    heroicTitle: typeof u.heroicTitle === 'string' && u.heroicTitle ? u.heroicTitle : undefined,
    poisonTurns:
      typeof u.poisonTurns === 'number' && Number.isFinite(u.poisonTurns) ? Math.max(0, Math.floor(u.poisonTurns)) : 0,
    seatIndex: typeof u.seatIndex === 'number' && Number.isFinite(u.seatIndex) ? Math.floor(u.seatIndex) : undefined,
    team: u.team === 1 || u.team === 2 || u.team === 3 ? u.team : undefined,
  };
}

function sanitizeTower(raw: unknown): TowerData | null {
  if (!raw || typeof raw !== 'object') return null;
  const t = raw as Record<string, unknown>;
  if (typeof t.id !== 'string' || !t.id) return null;
  if (typeof t.kind !== 'string' || !(t.kind in TOWER_BLUEPRINTS)) return null;
  if (!isValidCoord(t.col, t.row)) return null;
  if (typeof t.hp !== 'number' || !Number.isFinite(t.hp) || t.hp <= 0) return null;
  if (typeof t.maxHp !== 'number' || !Number.isFinite(t.maxHp) || t.maxHp <= 0) return null;
  const bp = TOWER_BLUEPRINTS[t.kind as TowerKind];

  const lv = t.level === 2 || t.level === 3 ? t.level : 1;
  const prio: TowerTargetPriority =
    t.targetPriority === 'lowest_hp' || t.targetPriority === 'boss_siege'
      ? t.targetPriority
      : 'closest';
  const garrisonedUnit = t.garrisonedUnit ? sanitizeUnit(t.garrisonedUnit) : null;

  return {
    id: t.id,
    kind: t.kind as TowerKind,
    name: typeof t.name === 'string' && t.name ? t.name : bp.name,
    col: t.col as number,
    row: t.row as number,
    hp: Math.min(t.maxHp, Math.max(1, Math.round(t.hp))),
    maxHp: Math.max(1, Math.round(t.maxHp)),
    atk: typeof t.atk === 'number' && Number.isFinite(t.atk) ? Math.max(1, Math.round(t.atk)) : bp.atk,
    range: typeof t.range === 'number' && Number.isFinite(t.range) ? Math.max(1, Math.round(t.range)) : bp.range,
    splash: Boolean(t.splash),
    upgraded: Boolean(t.upgraded),
    level: lv,
    investedGold: typeof t.investedGold === 'number' && Number.isFinite(t.investedGold) ? Math.max(0, Math.round(t.investedGold)) : bp.goldCost,
    investedWood: typeof t.investedWood === 'number' && Number.isFinite(t.investedWood) ? Math.max(0, Math.round(t.investedWood)) : bp.woodCost,
    garrisonedUnit,
    targetPriority: prio,
  };
}

function sanitizeBarricade(raw: unknown): BarricadeData | null {
  if (!raw || typeof raw !== 'object') return null;
  const b = raw as Record<string, unknown>;
  if (typeof b.id !== 'string' || !b.id) return null;
  if (!isValidCoord(b.col, b.row)) return null;
  if (typeof b.hp !== 'number' || !Number.isFinite(b.hp) || b.hp <= 0) return null;
  if (typeof b.maxHp !== 'number' || !Number.isFinite(b.maxHp) || b.maxHp <= 0) return null;

  return {
    id: b.id,
    col: b.col as number,
    row: b.row as number,
    hp: Math.min(b.maxHp, Math.max(1, Math.round(b.hp))),
    maxHp: Math.max(1, Math.round(b.maxHp)),
    level: b.level === 2 ? 2 : 1,
  };
}

function sanitizeBarrel(raw: unknown): BarrelData | null {
  if (!raw || typeof raw !== 'object') return null;
  const b = raw as Record<string, unknown>;
  if (typeof b.id !== 'string' || !b.id) return null;
  if (!isValidCoord(b.col, b.row)) return null;
  if (typeof b.hp !== 'number' || !Number.isFinite(b.hp) || b.hp <= 0) return null;
  if (b.lootType !== 'gold' && b.lootType !== 'atk_buff' && b.lootType !== 'heal') return null;

  return {
    id: b.id,
    col: b.col as number,
    row: b.row as number,
    hp: Math.max(1, Math.round(b.hp)),
    maxHp: typeof b.maxHp === 'number' && Number.isFinite(b.maxHp) ? Math.max(1, Math.round(b.maxHp)) : 10,
    lootType: b.lootType,
    lootAmount:
      typeof b.lootAmount === 'number' && Number.isFinite(b.lootAmount) ? Math.max(1, Math.round(b.lootAmount)) : 20,
  };
}

function sanitizeWonder(raw: unknown): WonderData | null {
  if (!raw || typeof raw !== 'object') return null;
  const w = raw as Record<string, unknown>;
  if (typeof w.id !== 'string' || !w.id) return null;
  if (!isValidCoord(w.col, w.row)) return null;
  if (typeof w.hp !== 'number' || !Number.isFinite(w.hp) || w.hp <= 0) return null;
  if (typeof w.maxHp !== 'number' || !Number.isFinite(w.maxHp) || w.maxHp <= 0) return null;
  return {
    id: w.id,
    name: typeof w.name === 'string' && w.name ? w.name : 'Great Wonder',
    col: w.col as number,
    row: w.row as number,
    hp: Math.min(w.maxHp, Math.max(1, Math.round(w.hp))),
    maxHp: Math.max(1, Math.round(w.maxHp)),
  };
}

function sanitizeRelic(raw: unknown): RelicData | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  if (typeof r.id !== 'string' || !r.id) return null;
  if (!isValidCoord(r.col, r.row)) return null;
  return {
    id: r.id,
    col: r.col as number,
    row: r.row as number,
  };
}

function sanitizeSpikeTrap(raw: unknown): SpikeTrapData | null {
  if (!raw || typeof raw !== 'object') return null;
  const st = raw as Record<string, unknown>;
  if (typeof st.id !== 'string' || !st.id) return null;
  if (!isValidCoord(st.col, st.row)) return null;
  return {
    id: st.id,
    col: st.col as number,
    row: st.row as number,
    damage:
      typeof st.damage === 'number' && Number.isFinite(st.damage) && st.damage > 0
        ? Math.round(st.damage)
        : SPIKE_TRAP_DAMAGE,
  };
}

function sanitizeCapturePoint(raw: unknown): CapturePointData | null {
  if (!raw || typeof raw !== 'object') return null;
  const cp = raw as Record<string, unknown>;
  if (typeof cp.id !== 'string' || !cp.id) return null;
  if (!isValidCoord(cp.col, cp.row)) return null;
  const owner: CaptureOwner =
    cp.owner === 'player' || cp.owner === 'enemy' ? cp.owner : 'neutral';
  return {
    id: cp.id,
    col: cp.col as number,
    row: cp.row as number,
    name: typeof cp.name === 'string' && cp.name ? cp.name : 'Village',
    owner,
    resourceKind: cp.resourceKind === 'wood' ? 'wood' : 'gold',
  };
}

function sanitizeBarracks(raw: unknown): BarracksData | null {
  if (!raw || typeof raw !== 'object') return null;
  const b = raw as Record<string, unknown>;
  if (typeof b.id !== 'string' || !b.id) return null;
  if (!isValidCoord(b.col, b.row)) return null;
  if (typeof b.hp !== 'number' || !Number.isFinite(b.hp) || b.hp <= 0) return null;
  if (typeof b.maxHp !== 'number' || !Number.isFinite(b.maxHp) || b.maxHp <= 0) return null;
  return {
    id: b.id,
    col: b.col as number,
    row: b.row as number,
    hp: Math.min(b.maxHp, Math.max(1, Math.round(b.hp))),
    maxHp: Math.max(1, Math.round(b.maxHp)),
    owner: b.owner === 'enemy' ? 'enemy' : 'player',
    name: typeof b.name === 'string' && b.name ? b.name : 'Forward Barracks',
  };
}

function sanitizeTombstone(raw: unknown): TombstoneData | null {
  if (!raw || typeof raw !== 'object') return null;
  const t = raw as Record<string, unknown>;
  if (typeof t.id !== 'string' || !t.id) return null;
  if (!isValidCoord(t.col, t.row)) return null;
  const turnsLeft = typeof t.turnsLeft === 'number' && Number.isFinite(t.turnsLeft) ? Math.max(1, Math.floor(t.turnsLeft)) : 1;
  return { id: t.id, col: t.col as number, row: t.row as number, turnsLeft };
}

function sanitizeBrokenBridge(raw: unknown): BrokenBridgeData | null {
  if (!raw || typeof raw !== 'object') return null;
  const bb = raw as Record<string, unknown>;
  if (!isValidCoord(bb.col, bb.row)) return null;
  const turnsLeft = typeof bb.turnsLeft === 'number' && Number.isFinite(bb.turnsLeft) ? Math.max(1, Math.floor(bb.turnsLeft)) : 1;
  return { col: bb.col as number, row: bb.row as number, turnsLeft };
}

function sanitizeAncientRuin(raw: unknown): AncientRuinData | null {
  if (!raw || typeof raw !== 'object') return null;
  const ar = raw as Record<string, unknown>;
  if (typeof ar.id !== 'string' || !ar.id) return null;
  if (!isValidCoord(ar.col, ar.row)) return null;
  return {
    id: ar.id,
    col: ar.col as number,
    row: ar.row as number,
    explored: Boolean(ar.explored),
  };
}

export function validateBattleSave(raw: unknown): BattleSaveData | null {
  if (!raw || typeof raw !== 'object') return null;
  const d = raw as Record<string, unknown>;
  if (d.version !== SAVE_SCHEMA_VERSION) return null;
  if (typeof d.turn !== 'number' || !Number.isFinite(d.turn) || d.turn < 1) return null;
  if (typeof d.wave !== 'number' || !Number.isFinite(d.wave) || d.wave < 1) return null;
  if (typeof d.citadelHp !== 'number' || !Number.isFinite(d.citadelHp) || d.citadelHp <= 0) return null;
  if (typeof d.gold !== 'number' || !Number.isFinite(d.gold) || d.gold < 0) return null;
  if (typeof d.wood !== 'number' || !Number.isFinite(d.wood) || d.wood < 0) return null;
  if (!isValidEra(d.era)) return null;
  if (!isValidClassicalDoctrine(d.classicalDoctrine ?? null)) return null;
  if (!isValidIronDoctrine(d.ironDoctrine ?? null)) return null;
  if (!Array.isArray(d.units) || !Array.isArray(d.towers) || !Array.isArray(d.barricades) || !Array.isArray(d.barrels)) {
    return null;
  }

  const units = d.units.map(sanitizeUnit).filter((u): u is UnitData => u !== null);
  const towers = d.towers.map(sanitizeTower).filter((t): t is TowerData => t !== null);
  const barricades = d.barricades.map(sanitizeBarricade).filter((b): b is BarricadeData => b !== null);
  const barrels = d.barrels.map(sanitizeBarrel).filter((b): b is BarrelData => b !== null);
  const wonder = sanitizeWonder(d.wonder ?? null);
  const wonderBuilt = Boolean(d.wonderBuilt) || wonder !== null;
  const relics = Array.isArray(d.relics)
    ? d.relics.map(sanitizeRelic).filter((r): r is RelicData => r !== null)
    : [];
  const weather: WeatherType = isValidWeather(d.weather) ? d.weather : 'clear';
  const spikeTraps = Array.isArray(d.spikeTraps)
    ? d.spikeTraps.map(sanitizeSpikeTrap).filter((s): s is SpikeTrapData => s !== null)
    : [];
  const capturePoints = Array.isArray(d.capturePoints)
    ? d.capturePoints.map(sanitizeCapturePoint).filter((c): c is CapturePointData => c !== null)
    : undefined;
  const ancientRuins = Array.isArray(d.ancientRuins)
    ? d.ancientRuins.map(sanitizeAncientRuin).filter((a): a is AncientRuinData => a !== null)
    : undefined;
  const activeBonusCards = Array.isArray(d.activeBonusCards)
    ? d.activeBonusCards.filter(isValidBonusCardId)
    : [];

  // Must have at least one unit in play to be a valid ongoing battle
  if (units.length === 0) return null;

  const waveInt = Math.floor(d.wave);
  const campaignStage =
    typeof d.campaignStage === 'number' &&
    Number.isInteger(d.campaignStage) &&
    d.campaignStage >= 1 &&
    d.campaignStage <= 10
      ? d.campaignStage
      : null;
  const maxWaves =
    typeof d.maxWaves === 'number' && Number.isFinite(d.maxWaves) && d.maxWaves >= 6 && d.maxWaves <= 15
      ? Math.floor(d.maxWaves)
      : MAX_WAVES;
  const endlessMode = Boolean(d.endlessMode) || waveInt > maxWaves;
  const citadelMaxHp =
    typeof d.citadelMaxHp === 'number' &&
    Number.isFinite(d.citadelMaxHp) &&
    d.citadelMaxHp >= CITADEL_MAX_HP &&
    d.citadelMaxHp <= CITADEL_MAX_HP + 100
      ? Math.round(d.citadelMaxHp)
      : CITADEL_MAX_HP;

  const enemyFaction: EnemyFactionId =
    d.enemyFaction === 'rome' ||
    d.enemyFaction === 'greece' ||
    d.enemyFaction === 'persia' ||
    d.enemyFaction === 'egypt' ||
    d.enemyFaction === 'nusantara'
      ? d.enemyFaction
      : 'raiders';
  const gameMode: GameMode = d.gameMode === 'conquest' ? 'conquest' : 'defense';
  let enemyFortress: EnemyFortressData | null = null;
  if (d.enemyFortress && typeof d.enemyFortress === 'object') {
    const ef = d.enemyFortress as Record<string, unknown>;
    if (
      isValidCoord(ef.col, ef.row) &&
      typeof ef.hp === 'number' &&
      ef.hp > 0 &&
      typeof ef.maxHp === 'number' &&
      ef.maxHp > 0
    ) {
      enemyFortress = {
        col: ef.col as number,
        row: ef.row as number,
        hp: Math.min(ef.maxHp, Math.max(1, Math.round(ef.hp))),
        maxHp: Math.max(1, Math.round(ef.maxHp)),
        name: typeof ef.name === 'string' && ef.name ? ef.name : 'Enemy War Fortress',
        lastStandTriggered: Boolean(ef.lastStandTriggered),
      };
    }
  }
  const barracks = Array.isArray(d.barracks)
    ? d.barracks.map(sanitizeBarracks).filter((b): b is BarracksData => b !== null)
    : undefined;
  const tombstones = Array.isArray(d.tombstones)
    ? d.tombstones.map(sanitizeTombstone).filter((t): t is TombstoneData => t !== null)
    : [];
  const brokenBridges = Array.isArray(d.brokenBridges)
    ? d.brokenBridges.map(sanitizeBrokenBridge).filter((bb): bb is BrokenBridgeData => bb !== null)
    : [];

  return {
    version: SAVE_SCHEMA_VERSION,
    saveSlotId: typeof d.saveSlotId === 'string' && d.saveSlotId ? d.saveSlotId : `slot_${Date.now()}`,
    savedAt: typeof d.savedAt === 'number' && Number.isFinite(d.savedAt) ? d.savedAt : Date.now(),
    turn: Math.floor(d.turn),
    wave: waveInt,
    maxWaves,
    campaignStage,
    citadelHp: Math.min(citadelMaxHp, Math.max(1, Math.round(d.citadelHp))),
    citadelMaxHp,
    gold: Math.max(0, Math.round(d.gold)),
    wood: Math.max(0, Math.round(d.wood)),
    era: d.era,
    playerFaction: isValidPlayerFaction(d.playerFaction) ? d.playerFaction : 'rome',
    enemyFaction,
    gameMode,
    enemyFortress,
    barracks,
    tombstones,
    brokenBridges,
    fogOfWar: Boolean(d.fogOfWar),
    dayPhase: d.dayPhase === 'dusk' || d.dayPhase === 'night' ? d.dayPhase : 'day',
    dayNightEnabled: d.dayNightEnabled !== false,
    scorchedTiles: Array.isArray(d.scorchedTiles)
      ? d.scorchedTiles.filter(
          (s): s is import('./types').ScorchedTileData =>
            Boolean(s && typeof s === 'object' && isValidCoord((s as Record<string, unknown>).col, (s as Record<string, unknown>).row))
        )
      : [],
    fieldOutposts: Array.isArray(d.fieldOutposts)
      ? d.fieldOutposts.filter(
          (o): o is import('./types').FieldOutpostData =>
            Boolean(o && typeof o === 'object' && isValidCoord((o as Record<string, unknown>).col, (o as Record<string, unknown>).row))
        )
      : [],
    customRules: d.customRules && typeof d.customRules === 'object' ? (d.customRules as import('./types').CustomMapRules) : null,
    mapId: isValidMapId(d.mapId) ? d.mapId : 'river_crossing',
    difficulty: isValidDifficulty(d.difficulty) ? d.difficulty : 'standard',
    endlessMode,
    classicalDoctrine: (d.classicalDoctrine ?? null) as ClassicalDoctrine | null,
    ironDoctrine: (d.ironDoctrine ?? null) as IronDoctrine | null,
    kills: typeof d.kills === 'number' && Number.isFinite(d.kills) ? Math.max(0, Math.floor(d.kills)) : 0,
    nextEntityId:
      typeof d.nextEntityId === 'number' && Number.isFinite(d.nextEntityId)
        ? Math.max(100, Math.floor(d.nextEntityId))
        : 100,
    enemySpeedMultiplier: d.enemySpeedMultiplier === 2 ? 2 : 1,
    units,
    towers,
    barricades,
    barrels,
    wonder,
    wonderBuilt,
    relics,
    weather,
    spikeTraps,
    capturePoints,
    ancientRuins,
    activeBonusCards,
    lastBonusCardWave:
      typeof d.lastBonusCardWave === 'number' && Number.isFinite(d.lastBonusCardWave)
        ? Math.max(0, Math.floor(d.lastBonusCardWave))
        : 0,
    nextWaveEnemyHpMult:
      typeof d.nextWaveEnemyHpMult === 'number' && Number.isFinite(d.nextWaveEnemyHpMult)
        ? Math.max(1, d.nextWaveEnemyHpMult)
        : 1,
    forcedMarchTurns:
      typeof d.forcedMarchTurns === 'number' && Number.isFinite(d.forcedMarchTurns)
        ? Math.max(0, Math.floor(d.forcedMarchTurns))
        : 0,
    rallyCryCooldown:
      typeof d.rallyCryCooldown === 'number' && Number.isFinite(d.rallyCryCooldown)
        ? Math.max(0, Math.floor(d.rallyCryCooldown))
        : 0,
    trapsTriggered:
      typeof d.trapsTriggered === 'number' && Number.isFinite(d.trapsTriggered)
        ? Math.max(0, Math.floor(d.trapsTriggered))
        : 0,
    villagesCaptured:
      typeof d.villagesCaptured === 'number' && Number.isFinite(d.villagesCaptured)
        ? Math.max(0, Math.floor(d.villagesCaptured))
        : 0,
  };
}

function readHistoryRaw(): BattleSaveData[] {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const raw = window.localStorage.getItem(BATTLE_SAVE_HISTORY_KEY);
      if (raw) {
        const arr = JSON.parse(raw);
        if (Array.isArray(arr)) {
          return arr
            .map((item) => validateBattleSave(item))
            .filter((s): s is BattleSaveData => s !== null)
            .sort((a, b) => b.savedAt - a.savedAt);
        }
      }
      // Migrate legacy single save if present
      const legacy = readBattleSaveSync();
      if (legacy) return [legacy];
    }
  } catch {
    // Ignore storage errors
  }
  return [];
}

function writeHistoryRaw(list: BattleSaveData[]): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(
        BATTLE_SAVE_HISTORY_KEY,
        JSON.stringify(list.slice(0, MAX_SAVE_SLOTS))
      );
    }
  } catch {
    // Ignore quota errors
  }
}

export function listBattleSaveSlots(): SaveSlotSummary[] {
  return readHistoryRaw().map((s) => ({
    id: s.saveSlotId ?? `slot_${s.savedAt}`,
    savedAt: s.savedAt,
    summary: formatSaveSummary(s),
    faction: s.playerFaction,
    enemyFaction: s.enemyFaction ?? 'raiders',
    gameMode: s.gameMode ?? 'defense',
    mapName: s.campaignStage ? `Stage ${s.campaignStage}` : MAPS[s.mapId]?.name ?? 'River Crossing',
    waveText: s.endlessMode ? `Wave ${s.wave} ∞` : `Wave ${s.wave}/${s.maxWaves ?? MAX_WAVES}`,
    turn: s.turn,
  }));
}

export function readBattleSaveById(id: string): BattleSaveData | null {
  const found = readHistoryRaw().find((s) => (s.saveSlotId ?? `slot_${s.savedAt}`) === id);
  return found ?? null;
}

export function deleteBattleSaveById(id: string): void {
  const next = readHistoryRaw().filter((s) => (s.saveSlotId ?? `slot_${s.savedAt}`) !== id);
  writeHistoryRaw(next);
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      if (next.length > 0) {
        window.localStorage.setItem(BATTLE_SAVE_KEY, JSON.stringify(next[0]));
      } else {
        window.localStorage.removeItem(BATTLE_SAVE_KEY);
      }
    }
  } catch {
    // Ignore
  }
}

export function writeBattleSave(data: BattleSaveData): boolean {
  const slotId = data.saveSlotId ?? `slot_${Date.now()}`;
  const payload: BattleSaveData = {
    ...data,
    saveSlotId: slotId,
    version: SAVE_SCHEMA_VERSION,
    savedAt: Date.now(),
  };

  let wroteLocal = false;
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(BATTLE_SAVE_KEY, JSON.stringify(payload));
      const existing = readHistoryRaw().filter((s) => (s.saveSlotId ?? '') !== slotId);
      writeHistoryRaw([payload, ...existing].slice(0, MAX_SAVE_SLOTS));
      wroteLocal = true;
    }
  } catch {
    // Ignore SecurityError or quota errors in restricted frames
  }

  try {
    const pfStorage = (window as unknown as { pillowfort?: { storage?: { set?: (k: string, v: unknown) => Promise<void> } } })
      .pillowfort?.storage;
    if (pfStorage?.set) {
      void pfStorage.set(BATTLE_SAVE_KEY, payload).catch(() => {});
    }
  } catch {
    // Ignore platform bridge errors
  }

  return wroteLocal;
}

export function readBattleSaveSync(): BattleSaveData | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const rawStr = window.localStorage.getItem(BATTLE_SAVE_KEY);
      if (!rawStr) return null;
      const parsed: unknown = JSON.parse(rawStr);
      return validateBattleSave(parsed);
    }
  } catch {
    return null;
  }
  return null;
}

export function clearBattleSave(): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.removeItem(BATTLE_SAVE_KEY);
    }
  } catch {
    // Ignore SecurityError
  }

  try {
    const pfStorage = (window as unknown as { pillowfort?: { storage?: { delete?: (k: string) => Promise<void> } } })
      .pillowfort?.storage;
    if (pfStorage?.delete) {
      void pfStorage.delete(BATTLE_SAVE_KEY).catch(() => {});
    }
  } catch {
    // Ignore platform bridge errors
  }
}

export function readBestWaveSync(): number {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const raw = window.localStorage.getItem(BEST_WAVE_KEY);
      if (!raw) return 0;
      const num = Number(raw);
      return Number.isFinite(num) && num > 0 ? Math.floor(num) : 0;
    }
  } catch {
    return 0;
  }
  return 0;
}

export function writeBestWave(wave: number): number {
  const safeWave = Number.isFinite(wave) ? Math.max(0, Math.floor(wave)) : 0;
  const current = readBestWaveSync();
  const best = Math.max(current, safeWave);
  if (best <= current && current > 0) return best;

  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(BEST_WAVE_KEY, String(best));
    }
  } catch {
    // Ignore SecurityError
  }

  try {
    const pfStorage = (window as unknown as { pillowfort?: { storage?: { set?: (k: string, v: unknown) => Promise<void> } } })
      .pillowfort?.storage;
    if (pfStorage?.set) {
      void pfStorage.set(BEST_WAVE_KEY, best).catch(() => {});
    }
  } catch {
    // Ignore platform bridge errors
  }

  return best;
}

export function formatSaveSummary(save: BattleSaveData | null): string {
  if (!save) return '';
  const maxW = save.maxWaves ?? MAX_WAVES;
  const waveText = save.endlessMode ? `Wave ${save.wave} ∞` : `Wave ${save.wave}/${maxW}`;
  const facName = PLAYER_FACTIONS[save.playerFaction]?.name ?? 'Rome';
  const mapName = save.campaignStage
    ? `Stage ${save.campaignStage}`
    : MAPS[save.mapId]?.name ?? 'River Crossing';
  const modeTag = save.campaignStage
    ? '[CAMPAIGN] '
    : save.gameMode === 'conquest'
      ? '[CONQUEST] '
      : save.endlessMode
        ? '[ENDLESS] '
        : '[BATTLE] ';
  return `${modeTag}${facName} • ${mapName} • ${waveText} • ${ERA_CONFIG[save.era].label}`;
}
