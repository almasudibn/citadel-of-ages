import {
  ANTI_AIR_ATK_BONUS,
  CAVALRY_CHARGE_BONUS,
  CITADEL_POS,
  COMMANDER_AURA_BONUS,
  FLANKING_ATK_BONUS,
  GRID_SIZE,
  PHALANX_DEF_BONUS,
  RAIN_MELEE_ATK_BONUS,
  RALLY_CRY_ATK_BONUS,
  TERRAIN_INFO,
  TOWER_TERRITORY_PUSH_RADIUS,
  getActiveMap,
  getResourceTileAt,
  getTerrainAt,
  isTilePassable,
} from './mapData';
import {
  AncientRuinData,
  BarricadeData,
  BarrelData,
  CapturePointData,
  ClassicalDoctrine,
  DifficultyId,
  EnemyFactionId,
  EnemyFortressData,
  PlayerFactionId,
  RelicData,
  SpikeTrapData,
  TileCoord,
  TowerData,
  UnitData,
  WeatherType,
  WonderData,
} from './types';

function getCellCount(): number {
  return GRID_SIZE * GRID_SIZE;
}

function cellIndex(col: number, row: number): number {
  return row * GRID_SIZE + col;
}

export function coordKey(col: number, row: number): string {
  return `${col},${row}`;
}

export function manhattan(a: TileCoord, b: TileCoord): number {
  return Math.abs(a.col - b.col) + Math.abs(a.row - b.row);
}

export function chebyshev(a: TileCoord, b: TileCoord): number {
  return Math.max(Math.abs(a.col - b.col), Math.abs(a.row - b.row));
}

export function isInsideGrid(col: number, row: number): boolean {
  return col >= 0 && col < GRID_SIZE && row >= 0 && row < GRID_SIZE;
}

export function isCitadelTile(col: number, row: number): boolean {
  return col === CITADEL_POS.col && row === CITADEL_POS.row;
}

export function isInsideTerritory(
  col: number,
  row: number,
  radius: number,
  towers?: TowerData[]
): boolean {
  if (!isInsideGrid(col, row)) return false;
  if (manhattan({ col, row }, CITADEL_POS) <= radius) return true;
  if (towers) {
    for (const t of towers) {
      if (t.hp > 0 && manhattan({ col, row }, { col: t.col, row: t.row }) <= TOWER_TERRITORY_PUSH_RADIUS) {
        return true;
      }
    }
  }
  return false;
}

export function isAdjacentToCommander(unit: UnitData, units: UnitData[]): boolean {
  if (unit.faction !== 'player' || unit.isCommander || unit.hp <= 0) return false;
  const commander = units.find((u) => u.isCommander && u.hp > 0);
  if (!commander) return false;
  return chebyshev({ col: unit.col, row: unit.row }, { col: commander.col, row: commander.row }) === 1;
}

export function hasAdjacentAlly(unit: UnitData, units: UnitData[]): boolean {
  if (unit.faction !== 'player' || unit.hp <= 0) return false;
  return units.some(
    (other) =>
      other.hp > 0 &&
      other.faction === 'player' &&
      other.id !== unit.id &&
      chebyshev({ col: unit.col, row: unit.row }, { col: other.col, row: other.row }) === 1
  );
}

export function isPlayerMeleeUnit(unit: UnitData): boolean {
  return (
    unit.faction === 'player' &&
    (unit.kind === 'hoplite' ||
      unit.kind === 'sapper' ||
      unit.kind === 'cavalry' ||
      unit.kind === 'war_elephant' ||
      unit.kind === 'commander' ||
      unit.kind === 'skeleton' ||
      unit.kind === 'assassin' ||
      unit.kind === 'berserker' ||
      unit.kind === 'royal_bodyguard' ||
      unit.kind === 'banner_bearer' ||
      unit.kind === 'war_chariot' ||
      unit.kind === 'beastmaster' ||
      unit.kind === 'master_engineer')
  );
}

export function getEffectiveAttackRange(unit: UnitData, weather: WeatherType = 'clear'): number {
  if (unit.attackRange <= 0) return 0;
  const terrain = getTerrainAt(unit.col, unit.row);
  let range = unit.attackRange + TERRAIN_INFO[terrain].rangeBonus;
  if (unit.promotionPath === 'A' && (unit.kind === 'archer' || unit.kind === 'mobile_catapult')) {
    range += 1;
  }
  if (weather === 'rain' && (unit.kind === 'archer' || unit.kind === 'enemy_archer' || unit.attackRange > 1)) {
    range = Math.max(1, range - 1);
  }
  // Anti-Overpower Cap: Non-artillery max range is capped at 3
  const maxCap = unit.kind === 'mobile_catapult' ? 4 : 3;
  return Math.min(maxCap, range);
}

export function getTowerEffectiveRange(tower: TowerData, weather: WeatherType = 'clear'): number {
  const terrain = getTerrainAt(tower.col, tower.row);
  let range = tower.range + TERRAIN_INFO[terrain].rangeBonus;
  if (weather === 'rain') {
    range = Math.max(1, range - 1);
  }
  return range;
}

export function isFlankedByPlayer(target: UnitData, units: UnitData[]): boolean {
  if (target.faction !== 'enemy' || target.hp <= 0) return false;
  let adjCount = 0;
  for (const u of units) {
    if (u.hp > 0 && u.faction === 'player') {
      if (chebyshev({ col: u.col, row: u.row }, { col: target.col, row: target.row }) === 1) {
        adjCount += 1;
        if (adjCount >= 2) return true;
      }
    }
  }
  return false;
}

export function getHardCounterTag(attacker: UnitData, target?: UnitData): { mult: number; tag: string } {
  if (!target) return { mult: 1, tag: '' };
  const isCavTarget =
    target.kind === 'raider_cavalry' ||
    target.kind === 'cavalry' ||
    target.kind === 'war_chariot' ||
    target.kind === 'enemy_scythe_chariot';
  const isSupportTarget =
    target.kind === 'enemy_shaman' ||
    target.kind === 'enemy_archer' ||
    target.kind === 'enemy_necromancer' ||
    target.kind === 'enemy_frost_witch' ||
    target.kind === 'enemy_drummer' ||
    target.kind === 'enemy_dark_herald' ||
    target.kind === 'enemy_plague_archer' ||
    target.kind === 'priestess' ||
    target.kind === 'archer';
  const isSiegeTarget =
    target.kind === 'battering_ram' ||
    target.kind === 'enemy_siege_tower' ||
    target.kind === 'enemy_juggernaut' ||
    target.kind === 'enemy_demolitionist';

  if (target.isFlying && (attacker.kind === 'archer' || attacker.kind === 'sorceress' || attacker.kind === 'sky_guardian' || attacker.kind === 'storm_mage')) {
    return { mult: 1 + ANTI_AIR_ATK_BONUS, tag: 'AIR' };
  }
  if ((attacker.kind === 'hoplite' || attacker.kind === 'royal_bodyguard') && isCavTarget) {
    return { mult: attacker.promotionPath === 'B' ? 1.4 : 1.3, tag: 'CTR' };
  }
  if (attacker.kind === 'hoplite' && attacker.promotionPath === 'B' && target.isBoss) {
    return { mult: 1.2, tag: 'BOSS' };
  }
  if (attacker.kind === 'camel_archer' && (isCavTarget || target.kind === 'war_elephant')) {
    return { mult: 1.4, tag: 'CTR' };
  }
  if ((attacker.kind === 'assassin' || attacker.kind === 'cavalry' || attacker.kind === 'war_chariot' || attacker.kind === 'beastmaster') && isSupportTarget) {
    return { mult: 1.4, tag: 'HUNT' };
  }
  if (attacker.kind === 'sky_guardian' && attacker.promotionPath === 'B' && (isSiegeTarget || isSupportTarget)) {
    return { mult: 1.35, tag: 'DIVE' };
  }
  if ((attacker.kind === 'sky_guardian' || attacker.kind === 'berserker') && isSiegeTarget) {
    return { mult: 1.3, tag: 'SIEGE' };
  }
  return { mult: 1, tag: '' };
}

export function getEffectiveAttackPower(
  unit: UnitData,
  units?: UnitData[],
  weather: WeatherType = 'clear',
  target?: UnitData,
  dayPhase: import('./types').DayPhase = 'day'
): number {
  if (unit.atk <= 0) return 0;
  let base = unit.atk + (unit.atkBuffTurns > 0 ? unit.atkBuff : 0);
  if (units && isAdjacentToCommander(unit, units)) {
    base = Math.round(base * (1 + COMMANDER_AURA_BONUS));
  }
  // Enemy War Drummer aura (+20% ATK to adjacent enemy allies)
  if (
    units &&
    unit.faction === 'enemy' &&
    unit.kind !== 'enemy_drummer' &&
    units.some(
      (d) =>
        d.hp > 0 &&
        d.faction === 'enemy' &&
        d.kind === 'enemy_drummer' &&
        chebyshev({ col: d.col, row: d.row }, { col: unit.col, row: unit.row }) === 1
    )
  ) {
    base = Math.round(base * 1.2);
  }
  // Night Stalker bonus (+15% ATK at Night for Assassins & Beastmasters)
  if (dayPhase === 'night' && (unit.kind === 'assassin' || unit.kind === 'beastmaster' || unit.kind === 'enemy_assassin')) {
    base = Math.round(base * 1.15);
  }
  // Banner Bearer secondary aura (+15% ATK to adjacent allies)
  if (
    units &&
    unit.faction === 'player' &&
    unit.kind !== 'banner_bearer' &&
    units.some(
      (b) =>
        b.hp > 0 &&
        b.faction === 'player' &&
        b.kind === 'banner_bearer' &&
        chebyshev({ col: b.col, row: b.row }, { col: unit.col, row: unit.row }) === 1
    )
  ) {
    base = Math.round(base * 1.15);
  }
  if ((unit.rallyBuffTurns ?? 0) > 0) {
    base = Math.round(base * (1 + RALLY_CRY_ATK_BONUS));
  }
  if (unit.refreshedThisTurn) {
    base = Math.round(base * 0.75); // Anti-OP Cap: 2nd action from Sumpah Palapa deals 75% ATK
  }
  if (unit.kind === 'berserker' && unit.hp < unit.maxHp * 0.5) {
    base = Math.round(base * 1.4); // Berserker bloodlust below 50% HP
  }
  if (unit.kind === 'beastmaster' && target && ((target.slowTurns ?? 0) > 0 || (target.burnTurns ?? 0) > 0 || (target.poisonTurns ?? 0) > 0)) {
    base = Math.round(base * 1.35);
  }
  if (unit.promotionPath === 'B' && unit.kind !== 'hoplite' && unit.kind !== 'archer' && unit.kind !== 'cavalry') {
    base = Math.round(base * 1.2);
  }
  if (weather === 'rain') {
    const biome = getActiveMap().biome;
    if (biome === 'volcanic' && (unit.kind === 'mobile_catapult' || (target?.burnTurns ?? 0) > 0)) {
      base = Math.round(base * 1.25); // Ashfall: +25% Catapult & Fire DMG
    } else if (biome !== 'desert' && biome !== 'highland' && isPlayerMeleeUnit(unit)) {
      base = Math.round(base * (1 + RAIN_MELEE_ATK_BONUS));
    }
  }
  // Ancient Empires Archer Aimed Shot (+20% ATK when firing without moving first!)
  if (unit.kind === 'archer' && unit.faction === 'player' && !unit.hasMoved) {
    base = Math.round(base * 1.2);
  }
  // 0 A.D. Cavalry Charge (+35% ATK, or +50% with Blitz Charge promotion)
  if ((unit.kind === 'cavalry' || unit.kind === 'war_chariot') && (unit.movedTilesThisTurn ?? 0) >= 2) {
    base = Math.round(base * (1 + (unit.promotionPath === 'B' ? 0.5 : CAVALRY_CHARGE_BONUS)));
  }
  // Flanking Bonus (+25% ATK when 2+ allied units surround the target)
  if (target && units && unit.faction === 'player' && isFlankedByPlayer(target, units)) {
    base = Math.round(base * (1 + FLANKING_ATK_BONUS));
  }
  // Elemental Terrain Combo: Storm Mage + Rain or Target on Bridge/Water -> +25% Shock DMG!
  if (
    unit.kind === 'storm_mage' &&
    (weather === 'rain' || (target && (getTerrainAt(target.col, target.row) === 'bridge' || getTerrainAt(target.col, target.row) === 'water')))
  ) {
    base = Math.round(base * 1.25);
  }
  // Hard-Counter Triangle
  const hc = getHardCounterTag(unit, target);
  if (hc.mult > 1) {
    base = Math.round(base * hc.mult);
  }
  return base;
}

export interface DamageResult {
  damage: number;
  reducedByForest: boolean;
  reducedByArmour: boolean;
  reducedByAura: boolean;
  reducedByPhalanx: boolean;
  reducedByGreece: boolean;
}

export function computeDamageFromPower(
  rawPower: number,
  defenderCol: number,
  defenderRow: number,
  defenderArmour: number,
  applyTerrainDefence: boolean,
  extraDefenceMult = 1
): DamageResult {
  let mult = 1;
  let reducedByForest = false;
  let reducedByArmour = false;

  if (applyTerrainDefence) {
    const terrain = getTerrainAt(defenderCol, defenderRow);
    const def = TERRAIN_INFO[terrain].defenceBonus;
    if (def > 0) {
      mult *= 1 - def;
      reducedByForest = true;
    }
  }
  if (defenderArmour > 0) {
    mult *= 1 - defenderArmour;
    reducedByArmour = true;
  }
  mult *= extraDefenceMult;
  // Anti-Overpower Cap #1: Cap total damage reduction at 60% (min 40% damage always gets through!)
  mult = Math.max(0.4, mult);

  const damage = Math.max(1, Math.round(rawPower * mult));
  return {
    damage,
    reducedByForest,
    reducedByArmour,
    reducedByAura: false,
    reducedByPhalanx: false,
    reducedByGreece: false,
  };
}

export function computeDamage(
  attacker: UnitData,
  defender: UnitData,
  applyTerrainDefence: boolean,
  allUnits?: UnitData[],
  classicalDoctrine?: ClassicalDoctrine | null,
  playerFaction?: PlayerFactionId,
  weather: WeatherType = 'clear',
  enemyFaction?: EnemyFactionId,
  dayPhase: import('./types').DayPhase = 'day'
): DamageResult {
  const raw = getEffectiveAttackPower(attacker, allUnits, weather, defender, dayPhase);
  let extraDefMult = 1;
  let reducedByAura = false;
  let reducedByPhalanx = false;
  let reducedByGreece = false;

  if (defender.faction === 'player' && allUnits) {
    if (isAdjacentToCommander(defender, allUnits)) {
      extraDefMult *= 1 - COMMANDER_AURA_BONUS;
      reducedByAura = true;
    }
    if (defender.inPhalanx) {
      extraDefMult *= 1 - PHALANX_DEF_BONUS; // +35% Defence (Shield Wall / Phalanx stance)
      reducedByPhalanx = true;
    }
    if (defender.kind === 'hoplite' && defender.promotionPath === 'A') {
      extraDefMult *= 0.85; // Iron Wall promotion: +15% DEF
    }
    if (defender.kind === 'sky_guardian' && defender.promotionPath === 'A' && attacker.attackRange > 1) {
      extraDefMult *= 0.8; // Wind Guard promotion: +20% DEF vs Ranged & Anti-Air
    }
    if (playerFaction === 'nusantara') {
      const defTerrain = getTerrainAt(defender.col, defender.row);
      if (defTerrain === 'forest' || defTerrain === 'bridge') {
        extraDefMult *= 0.75; // +25% Defence on Forest & Bridge (Nusantara / Majapahit passive)
      }
    }
    if (defender.kind === 'hoplite' && hasAdjacentAlly(defender, allUnits)) {
      if (playerFaction === 'greece') {
        extraDefMult *= 0.75; // +25% Defence (Greece passive)
        reducedByGreece = true;
      }
      if (classicalDoctrine === 'greek_phalanx') {
        extraDefMult *= 0.7; // +30% Defence (Greek Phalanx doctrine)
        reducedByPhalanx = true;
      }
    }
  } else if (defender.faction === 'enemy' && allUnits && enemyFaction && enemyFaction !== 'raiders') {
    if (enemyFaction === 'nusantara') {
      const defTerrain = getTerrainAt(defender.col, defender.row);
      if (defTerrain === 'forest' || defTerrain === 'bridge') {
        extraDefMult *= 0.8; // Enemy Nusantara: +20% DEF on Forest & Bridge
      }
    } else if (enemyFaction === 'greece') {
      const hasAdjEnemy = allUnits.some(
        (o) =>
          o.hp > 0 &&
          o.faction === 'enemy' &&
          o.id !== defender.id &&
          chebyshev({ col: o.col, row: o.row }, { col: defender.col, row: defender.row }) === 1
      );
      if (hasAdjEnemy) {
        extraDefMult *= 0.8; // Enemy Greece: +20% DEF in formation
        reducedByGreece = true;
      }
    }
  }

  let effectiveArmour =
    (defender.armourBreakTurns ?? 0) > 0 && !(defender.kind === 'hoplite' && defender.promotionPath === 'A')
      ? Math.max(0, defender.armour - 0.15)
      : defender.armour;
  // Crossbowman pierces 50% Armour!
  if (attacker.kind === 'crossbowman') {
    effectiveArmour *= 0.5;
  }
  const res = computeDamageFromPower(
    raw,
    defender.col,
    defender.row,
    effectiveArmour,
    applyTerrainDefence,
    extraDefMult
  );
  res.reducedByAura = reducedByAura;
  res.reducedByPhalanx = reducedByPhalanx;
  res.reducedByGreece = reducedByGreece;
  return res;
}

const DIRS: TileCoord[] = [
  { col: 0, row: -1 },
  { col: 1, row: 0 },
  { col: 0, row: 1 },
  { col: -1, row: 0 },
];

/**
 * Checks whether an empty Grass or Hill tile inside the territory border can host a new tower or Wonder.
 */
export function canBuildTowerAt(
  col: number,
  row: number,
  territoryRadius: number,
  units: UnitData[],
  barrels: BarrelData[],
  towers: TowerData[],
  barricades: BarricadeData[] = [],
  wonder: WonderData | null = null,
  relics: RelicData[] = [],
  capturePoints: CapturePointData[] = [],
  ancientRuins: AncientRuinData[] = []
): boolean {
  if (!isInsideTerritory(col, row, territoryRadius, towers)) return false;
  if (isCitadelTile(col, row)) return false;
  const terrain = getTerrainAt(col, row);
  if (terrain !== 'grass' && terrain !== 'hills') return false;
  if (getResourceTileAt(col, row)) return false;

  if (units.some((u) => u.hp > 0 && u.col === col && u.row === row)) return false;
  if (barrels.some((b) => b.hp > 0 && b.col === col && b.row === row)) return false;
  if (towers.some((t) => t.hp > 0 && t.col === col && t.row === row)) return false;
  if (barricades.some((br) => br.hp > 0 && br.col === col && br.row === row)) return false;
  if (wonder && wonder.hp > 0 && wonder.col === col && wonder.row === row) return false;
  if (relics.some((r) => r.col === col && r.row === row)) return false;
  if (capturePoints.some((cp) => cp.col === col && cp.row === row)) return false;
  if (ancientRuins.some((ar) => !ar.explored && ar.col === col && ar.row === row)) return false;

  return true;
}

/**
 * Checks whether an empty Road tile inside the player's territory border can host a Wooden Barricade.
 */
export function canBuildBarricadeAt(
  col: number,
  row: number,
  territoryRadius: number,
  units: UnitData[],
  barrels: BarrelData[],
  towers: TowerData[],
  barricades: BarricadeData[],
  wonder: WonderData | null = null,
  relics: RelicData[] = [],
  spikeTraps: SpikeTrapData[] = [],
  capturePoints: CapturePointData[] = [],
  ancientRuins: AncientRuinData[] = []
): boolean {
  if (!isInsideTerritory(col, row, territoryRadius, towers)) return false;
  if (isCitadelTile(col, row)) return false;
  const terrain = getTerrainAt(col, row);
  if (terrain !== 'road') return false;

  if (units.some((u) => u.hp > 0 && u.col === col && u.row === row)) return false;
  if (barrels.some((b) => b.hp > 0 && b.col === col && b.row === row)) return false;
  if (towers.some((t) => t.hp > 0 && t.col === col && t.row === row)) return false;
  if (barricades.some((br) => br.hp > 0 && br.col === col && br.row === row)) return false;
  if (wonder && wonder.hp > 0 && wonder.col === col && wonder.row === row) return false;
  if (relics.some((r) => r.col === col && r.row === row)) return false;
  if (spikeTraps.some((st) => st.col === col && st.row === row)) return false;
  if (capturePoints.some((cp) => cp.col === col && cp.row === row)) return false;
  if (ancientRuins.some((ar) => !ar.explored && ar.col === col && ar.row === row)) return false;

  return true;
}

/**
 * BFS reachable movement tiles for a player unit.
 * Respects impassable water tiles (must cross bridges), can pass through friendly units & barricades,
 * and cannot end on any occupied tile, barrel, tower, wonder, barricade, or Citadel.
 */
export function getReachableTiles(
  unit: UnitData,
  units: UnitData[],
  barrels: BarrelData[],
  towers: TowerData[],
  barricades: BarricadeData[] = [],
  wonder: WonderData | null = null,
  bonusMoveRange = 0
): TileCoord[] {
  if (unit.hasMoved || unit.hasAttacked) return [];

  const phalanxPenalty = unit.inPhalanx ? -1 : 0;
  const slowPenalty = (unit.slowTurns ?? 0) > 0 ? -1 : 0;
  const maxSteps = Math.max(1, unit.moveRange + bonusMoveRange + phalanxPenalty + slowPenalty);

  // 0 = empty, 1 = friendly unit / barricade (pass-through), 2 = enemy unit
  const unitOcc = new Uint8Array(getCellCount());
  for (const u of units) {
    if (u.hp > 0 && u.id !== unit.id) {
      unitOcc[cellIndex(u.col, u.row)] = u.faction === unit.faction ? 1 : 2;
    }
  }
  for (const br of barricades) {
    if (br.hp > 0 && unitOcc[cellIndex(br.col, br.row)] === 0) {
      unitOcc[cellIndex(br.col, br.row)] = 1;
    }
  }
  const blocked = new Uint8Array(getCellCount());
  for (const b of barrels) {
    if (b.hp > 0) blocked[cellIndex(b.col, b.row)] = 1;
  }
  for (const t of towers) {
    if (t.hp > 0) blocked[cellIndex(t.col, t.row)] = 1;
  }
  if (wonder && wonder.hp > 0) {
    blocked[cellIndex(wonder.col, wonder.row)] = 1;
  }

  const visited = new Int8Array(getCellCount());
  visited.fill(-1);

  const startIdx = cellIndex(unit.col, unit.row);
  visited[startIdx] = 0;

  const qCol = new Int8Array(getCellCount());
  const qRow = new Int8Array(getCellCount());
  const qDist = new Int8Array(getCellCount());
  let head = 0;
  let tail = 0;
  qCol[tail] = unit.col;
  qRow[tail] = unit.row;
  qDist[tail] = 0;
  tail++;

  const reachable: TileCoord[] = [];

  while (head < tail) {
    const col = qCol[head];
    const row = qRow[head];
    const dist = qDist[head];
    head++;

    if (dist > 0) {
      const idx = cellIndex(col, row);
      if (unitOcc[idx] === 0 && blocked[idx] === 0 && !isCitadelTile(col, row)) {
        reachable.push({ col, row });
      }
    }
    if (dist >= maxSteps) continue;

    for (const d of DIRS) {
      const nc = col + d.col;
      const nr = row + d.row;
      if (!isInsideGrid(nc, nr)) continue;
      if (isCitadelTile(nc, nr)) continue;
      if (!unit.isFlying && !isTilePassable(nc, nr)) continue;

      const nIdx = cellIndex(nc, nr);
      if (blocked[nIdx] !== 0) continue;
      if (unitOcc[nIdx] === 2) continue;

      const nd = dist + 1;
      if (visited[nIdx] === -1 || nd < visited[nIdx]) {
        visited[nIdx] = nd;
        qCol[tail] = nc;
        qRow[tail] = nr;
        qDist[tail] = nd;
        tail++;
      }
    }
  }

  return reachable;
}

export interface AttackTarget {
  type: 'unit' | 'barrel' | 'fortress';
  id: string;
  col: number;
  row: number;
}

export function getAttackTargets(
  unit: UnitData,
  units: UnitData[],
  barrels: BarrelData[],
  weather: WeatherType = 'clear',
  enemyFortress?: EnemyFortressData | null
): AttackTarget[] {
  if (unit.hasAttacked || unit.kind === 'priestess' || unit.attackRange <= 0) return [];
  const range = getEffectiveAttackRange(unit, weather);
  const targets: AttackTarget[] = [];

  for (const other of units) {
    if (other.hp <= 0 || other.faction === unit.faction) continue;
    // Melee ground units cannot hit flying enemies (Sky Raiders) — requires ranged / Anti-Air!
    if (other.isFlying && unit.attackRange <= 1 && !unit.isFlying) continue;
    if (manhattan({ col: unit.col, row: unit.row }, { col: other.col, row: other.row }) <= range) {
      targets.push({ type: 'unit', id: other.id, col: other.col, row: other.row });
    }
  }

  if (unit.faction === 'player') {
    if (enemyFortress && enemyFortress.hp > 0) {
      if (
        manhattan({ col: unit.col, row: unit.row }, { col: enemyFortress.col, row: enemyFortress.row }) <= range
      ) {
        targets.push({
          type: 'fortress',
          id: 'enemy_fortress',
          col: enemyFortress.col,
          row: enemyFortress.row,
        });
      }
    }
    for (const b of barrels) {
      if (b.hp <= 0) continue;
      if (manhattan({ col: unit.col, row: unit.row }, { col: b.col, row: b.row }) <= range) {
        targets.push({ type: 'barrel', id: b.id, col: b.col, row: b.row });
      }
    }
  }

  return targets;
}

/**
 * Valid adjacent allied units that a Priestess can heal or cleanse.
 */
export function getHealTargets(unit: UnitData, units: UnitData[]): UnitData[] {
  if (unit.kind !== 'priestess' || unit.faction !== 'player' || unit.hp <= 0 || unit.hasAttacked) {
    return [];
  }
  return units.filter(
    (other) =>
      other.hp > 0 &&
      other.faction === 'player' &&
      other.id !== unit.id &&
      manhattan({ col: unit.col, row: unit.row }, { col: other.col, row: other.row }) <= 2 &&
      (other.hp < other.maxHp || (other.burnTurns ?? 0) > 0)
  );
}

/**
 * Valid adjacent road tiles where a Sapper can place a hidden Spike Trap.
 */
export function getValidSpikeTrapTiles(
  unit: UnitData,
  units: UnitData[],
  barrels: BarrelData[],
  towers: TowerData[],
  barricades: BarricadeData[],
  wonder: WonderData | null,
  spikeTraps: SpikeTrapData[]
): TileCoord[] {
  if (unit.kind !== 'sapper' || unit.faction !== 'player' || unit.hp <= 0 || unit.hasAttacked) {
    return [];
  }
  const results: TileCoord[] = [];
  for (const d of DIRS) {
    const nc = unit.col + d.col;
    const nr = unit.row + d.row;
    if (!isInsideGrid(nc, nr) || isCitadelTile(nc, nr)) continue;
    if (getTerrainAt(nc, nr) !== 'road') continue;
    if (units.some((u) => u.hp > 0 && u.col === nc && u.row === nr)) continue;
    if (barrels.some((b) => b.hp > 0 && b.col === nc && b.row === nr)) continue;
    if (towers.some((t) => t.hp > 0 && t.col === nc && t.row === nr)) continue;
    if (barricades.some((br) => br.hp > 0 && br.col === nc && br.row === nr)) continue;
    if (wonder && wonder.hp > 0 && wonder.col === nc && wonder.row === nr) continue;
    if (spikeTraps.some((st) => st.col === nc && st.row === nr)) continue;
    results.push({ col: nc, row: nr });
  }
  return results;
}

/**
 * Finds the closest living enemy within a tower's effective range.
 */
export function findClosestEnemyForTower(
  tower: TowerData,
  units: UnitData[],
  weather: WeatherType = 'clear'
): UnitData | null {
  const range = getTowerEffectiveRange(tower, weather);
  const priority = tower.targetPriority ?? 'closest';
  const candidates: UnitData[] = [];

  for (const u of units) {
    if (u.hp <= 0 || u.faction !== 'enemy') continue;
    const dist = manhattan({ col: tower.col, row: tower.row }, { col: u.col, row: u.row });
    if (dist <= range) candidates.push(u);
  }
  if (candidates.length === 0) return null;

  candidates.sort((a, b) => {
    if (priority === 'lowest_hp') {
      if (a.hp !== b.hp) return a.hp - b.hp;
    } else if (priority === 'boss_siege') {
      const scoreA = (a.isBoss ? 100 : 0) + (a.isFlying ? 50 : 0) + (a.citadelDamageMult > 1 ? 40 : 0) + (a.kind === 'enemy_shaman' ? 30 : 0);
      const scoreB = (b.isBoss ? 100 : 0) + (b.isFlying ? 50 : 0) + (b.citadelDamageMult > 1 ? 40 : 0) + (b.kind === 'enemy_shaman' ? 30 : 0);
      if (scoreA !== scoreB) return scoreB - scoreA;
    }
    const dA = manhattan({ col: tower.col, row: tower.row }, { col: a.col, row: a.row });
    const dB = manhattan({ col: tower.col, row: tower.row }, { col: b.col, row: b.row });
    if (dA !== dB) return dA - dB;
    return manhattan({ col: a.col, row: a.row }, CITADEL_POS) - manhattan({ col: b.col, row: b.row }, CITADEL_POS);
  });

  return candidates[0];
}

/**
 * Valid adjacent recruit tiles around the Citadel (ordered by front/cardinal first, then diagonal).
 */
export function getAdjacentRecruitTiles(
  units: UnitData[],
  barrels: BarrelData[],
  towers: TowerData[],
  barricades: BarricadeData[] = [],
  wonder: WonderData | null = null
): TileCoord[] {
  const occupied = new Uint8Array(getCellCount());
  occupied[cellIndex(CITADEL_POS.col, CITADEL_POS.row)] = 1;
  for (const u of units) {
    if (u.hp > 0) occupied[cellIndex(u.col, u.row)] = 1;
  }
  for (const b of barrels) {
    if (b.hp > 0) occupied[cellIndex(b.col, b.row)] = 1;
  }
  for (const t of towers) {
    if (t.hp > 0) occupied[cellIndex(t.col, t.row)] = 1;
  }
  for (const br of barricades) {
    if (br.hp > 0) occupied[cellIndex(br.col, br.row)] = 1;
  }
  if (wonder && wonder.hp > 0) {
    occupied[cellIndex(wonder.col, wonder.row)] = 1;
  }

  const candidates: TileCoord[] = [
    { col: CITADEL_POS.col, row: CITADEL_POS.row - 1 },
    { col: CITADEL_POS.col - 1, row: CITADEL_POS.row },
    { col: CITADEL_POS.col + 1, row: CITADEL_POS.row },
    { col: CITADEL_POS.col - 1, row: CITADEL_POS.row - 1 },
    { col: CITADEL_POS.col + 1, row: CITADEL_POS.row - 1 },
  ];

  return candidates.filter(
    (c) => isInsideGrid(c.col, c.row) && isTilePassable(c.col, c.row) && occupied[cellIndex(c.col, c.row)] === 0
  );
}

/**
 * Finds all empty, reachable tiles outside the player's starting territory (Bronze Age radius)
 * suitable for spawning a Random Map Relic Chest.
 */
export function getReachableRelicSpawnTiles(
  startingTerritoryRadius: number,
  units: UnitData[],
  barrels: BarrelData[],
  towers: TowerData[],
  barricades: BarricadeData[],
  wonder: WonderData | null,
  relics: RelicData[]
): TileCoord[] {
  // BFS from Citadel across all passable non-water tiles to guarantee reachability
  const reachable = new Uint8Array(getCellCount());
  const qIdx = new Int16Array(getCellCount());
  let head = 0;
  let tail = 0;
  const startIdx = cellIndex(CITADEL_POS.col, CITADEL_POS.row);
  reachable[startIdx] = 1;
  qIdx[tail++] = startIdx;

  while (head < tail) {
    const cur = qIdx[head++];
    const r = Math.floor(cur / GRID_SIZE);
    const c = cur - r * GRID_SIZE;
    for (const d of DIRS) {
      const nc = c + d.col;
      const nr = r + d.row;
      if (!isInsideGrid(nc, nr) || !isTilePassable(nc, nr)) continue;
      const nIdx = cellIndex(nc, nr);
      if (reachable[nIdx] === 0) {
        reachable[nIdx] = 1;
        qIdx[tail++] = nIdx;
      }
    }
  }

  const occupied = new Uint8Array(getCellCount());
  occupied[startIdx] = 1;
  for (const u of units) {
    if (u.hp > 0) occupied[cellIndex(u.col, u.row)] = 1;
  }
  for (const b of barrels) {
    if (b.hp > 0) occupied[cellIndex(b.col, b.row)] = 1;
  }
  for (const t of towers) {
    if (t.hp > 0) occupied[cellIndex(t.col, t.row)] = 1;
  }
  for (const br of barricades) {
    if (br.hp > 0) occupied[cellIndex(br.col, br.row)] = 1;
  }
  if (wonder && wonder.hp > 0) {
    occupied[cellIndex(wonder.col, wonder.row)] = 1;
  }
  for (const r of relics) {
    occupied[cellIndex(r.col, r.row)] = 1;
  }

  const candidates: TileCoord[] = [];
  for (let row = 0; row < GRID_SIZE; row++) {
    for (let col = 0; col < GRID_SIZE; col++) {
      const idx = cellIndex(col, row);
      if (reachable[idx] === 0 || occupied[idx] !== 0) continue;
      if (isInsideTerritory(col, row, startingTerritoryRadius)) continue;
      if (getResourceTileAt(col, row)) continue;
      candidates.push({ col, row });
    }
  }
  return candidates;
}

/**
 * Computes the best destination tile (up to unit.moveRange steps) for an enemy
 * marching toward the Citadel across stone bridges while avoiding impassable water.
 * Enemies stop in front of Wooden Barricades on the road and must destroy them before passing.
 */
export function chooseEnemyMove(
  enemy: UnitData,
  units: UnitData[],
  barrels: BarrelData[],
  towers: TowerData[],
  barricades: BarricadeData[] = [],
  wonder: WonderData | null = null,
  difficulty: DifficultyId = 'standard',
  capturePoints: CapturePointData[] = [],
  enemyFortress: import('./types').EnemyFortressData | null = null
): TileCoord[] {
  if (manhattan({ col: enemy.col, row: enemy.row }, CITADEL_POS) <= enemy.attackRange) {
    return [];
  }

  // If already adjacent to a Wooden Barricade along the road, stop to destroy it!
  if (
    barricades.some(
      (br) =>
        br.hp > 0 &&
        manhattan({ col: enemy.col, row: enemy.row }, { col: br.col, row: br.row }) <= enemy.attackRange
    )
  ) {
    return [];
  }

  const occupiedByAny = new Uint8Array(getCellCount());
  const playerMask = new Uint8Array(getCellCount());
  for (const u of units) {
    if (u.hp > 0 && u.id !== enemy.id) {
      const idx = cellIndex(u.col, u.row);
      occupiedByAny[idx] = 1;
      if (u.faction === 'player') {
        playerMask[idx] = 1;
      }
    }
  }
  const barrelMask = new Uint8Array(getCellCount());
  for (const b of barrels) {
    if (b.hp > 0) barrelMask[cellIndex(b.col, b.row)] = 1;
  }
  const towerMask = new Uint8Array(getCellCount());
  for (const t of towers) {
    if (t.hp > 0) towerMask[cellIndex(t.col, t.row)] = 1;
  }
  if (wonder && wonder.hp > 0) {
    towerMask[cellIndex(wonder.col, wonder.row)] = 1;
  }
  const barricadeMask = new Uint8Array(getCellCount());
  for (const br of barricades) {
    if (br.hp > 0) barricadeMask[cellIndex(br.col, br.row)] = 1;
  }

  // Dijkstra from Citadel backwards over passable tiles (water is strictly impassable)
  const distToCitadel = new Float32Array(getCellCount());
  distToCitadel.fill(Infinity);
  const settled = new Uint8Array(getCellCount());

  const citadelIdx = cellIndex(CITADEL_POS.col, CITADEL_POS.row);
  distToCitadel[citadelIdx] = 0;

  for (let iter = 0; iter < getCellCount(); iter++) {
    let curIdx = -1;
    let bestD = Infinity;
    for (let i = 0; i < getCellCount(); i++) {
      if (settled[i] === 0 && distToCitadel[i] < bestD) {
        bestD = distToCitadel[i];
        curIdx = i;
      }
    }
    if (curIdx === -1) break;
    settled[curIdx] = 1;

    const curRow = Math.floor(curIdx / GRID_SIZE);
    const curCol = curIdx - curRow * GRID_SIZE;

    for (const d of DIRS) {
      const nc = curCol + d.col;
      const nr = curRow + d.row;
      if (!isInsideGrid(nc, nr)) continue;
      if (!enemy.isFlying && !isTilePassable(nc, nr)) continue;
      const nIdx = cellIndex(nc, nr);
      if (settled[nIdx] !== 0 || barrelMask[nIdx] !== 0) continue;

      const terrain = getTerrainAt(nc, nr);
      let stepCost = TERRAIN_INFO[terrain].enemyPathCost;
      // Raider Cavalry prefers flanking around player units to rush straight for the Citadel
      if (playerMask[nIdx] !== 0) stepCost += enemy.kind === 'raider_cavalry' ? 4.0 : 2.2;
      if (towerMask[nIdx] !== 0) stepCost += 3.5;
      // Modest cost on barricades so road-marching enemies approach and smash them rather than detouring
      if (barricadeMask[nIdx] !== 0) stepCost += 0.65;

      const nextCost = bestD + stepCost;
      if (nextCost < distToCitadel[nIdx]) {
        distToCitadel[nIdx] = nextCost;
      }
    }
  }

  // Frontline enemies (used by Enemy Shaman to stay 1-2 tiles behind frontline raiders)
  const frontlineAllies =
    enemy.kind === 'enemy_shaman'
      ? units.filter((u) => u.hp > 0 && u.faction === 'enemy' && u.id !== enemy.id && u.kind !== 'enemy_shaman')
      : [];

  // BFS all reachable empty passable tiles for this enemy within moveRange
  const parent = new Int16Array(getCellCount());
  parent.fill(-1);
  const stepDist = new Int8Array(getCellCount());
  stepDist.fill(-1);

  const startIdx = cellIndex(enemy.col, enemy.row);
  stepDist[startIdx] = 0;

  const qIdx = new Int16Array(getCellCount());
  let head = 0;
  let tail = 0;
  qIdx[tail++] = startIdx;

  const playerUnits = units.filter((u) => u.hp > 0 && u.faction === 'player');
  const playerVillages = capturePoints.filter((cp) => cp.owner === 'player');
  const isFlanker = enemy.kind === 'raider_cavalry' || enemy.kind === 'sky_raider';

  const scoreTile = (col: number, row: number, idx: number): number => {
    let score = Number.isFinite(distToCitadel[idx]) ? distToCitadel[idx] : 999;
    if (manhattan({ col, row }, CITADEL_POS) <= enemy.attackRange) score -= 0.5;

    if (enemy.kind === 'enemy_shaman' && frontlineAllies.length > 0) {
      // Prefer staying within 2 tiles of frontline raiders while staying safely behind
      let nearFrontline = false;
      let nearInjured = false;
      let aheadOfAll = true;
      for (const ally of frontlineAllies) {
        const d = manhattan({ col, row }, { col: ally.col, row: ally.row });
        if (d <= 2) {
          nearFrontline = true;
          if (ally.hp < ally.maxHp) nearInjured = true;
        }
        if (row <= ally.row) aheadOfAll = false;
      }
      if (nearInjured) score -= difficulty === 'commander' ? 2.6 : 1.8;
      else if (nearFrontline) score -= 1.6;
      if (aheadOfAll) score += difficulty === 'commander' ? 3.5 : 2.8;
    }

    // Anti-Tower AI: Tunnel Sapper & Siege Tower prioritize hunting nearest Player Tower!
    if (
      (enemy.kind === 'enemy_tunnel_sapper' || enemy.kind === 'enemy_siege_tower') &&
      towers.some((t) => t.hp > 0)
    ) {
      let bestTowerDist = Infinity;
      for (const t of towers) {
        if (t.hp <= 0) continue;
        const td = manhattan({ col, row }, { col: t.col, row: t.row });
        if (td < bestTowerDist) bestTowerDist = td;
      }
      if (bestTowerDist <= enemy.attackRange) score -= 5.5;
      else if (bestTowerDist < Infinity) score -= Math.max(0, 7 - bestTowerDist) * 0.75;
    }

    // Conquest Defensive AI: intercept player units threatening the Enemy War Fortress!
    if (enemyFortress && enemyFortress.hp > 0) {
      const fortThreat = playerUnits.find(
        (pu) => manhattan({ col: pu.col, row: pu.row }, { col: enemyFortress.col, row: enemyFortress.row }) <= 4
      );
      if (fortThreat && manhattan({ col: enemy.col, row: enemy.row }, { col: enemyFortress.col, row: enemyFortress.row }) <= 8) {
        const dThreat = manhattan({ col, row }, { col: fortThreat.col, row: fortThreat.row });
        if (dThreat <= enemy.attackRange) score -= 5.0;
        else score -= Math.max(0, 6 - dThreat) * 0.7;
      }
    }

    // Smart AI (Normal & Hard): Focus-fire killable targets, hunt fragile backline, and steal player Villages!
    if (difficulty !== 'casual' && enemy.kind !== 'battering_ram') {
      const isHard = difficulty === 'commander';
      for (const pu of playerUnits) {
        const d = manhattan({ col, row }, { col: pu.col, row: pu.row });
        if (d <= enemy.attackRange) {
          const isKillable = pu.hp <= enemy.atk * 1.15;
          const isFragile =
            pu.kind === 'priestess' ||
            pu.kind === 'archer' ||
            pu.kind === 'sorceress' ||
            pu.kind === 'mobile_catapult';
          if (isKillable) score -= isHard ? 2.8 : 1.8;
          if (isFragile && (isFlanker || isHard)) score -= isHard ? 2.4 : 1.5;
          if (isHard && pu.inPhalanx && !isKillable) score += 1.0;
        }
      }
      if ((isFlanker || isHard) && playerVillages.length > 0) {
        for (const pv of playerVillages) {
          if (pv.col === col && pv.row === row) {
            score -= isHard ? 3.2 : 2.2;
          }
        }
      }
    }
    return score;
  };

  let bestIdx = startIdx;
  let bestScore = scoreTile(enemy.col, enemy.row, startIdx) + 0.01;

  while (head < tail) {
    const curIdx = qIdx[head++];
    const steps = stepDist[curIdx];
    const curRow = Math.floor(curIdx / GRID_SIZE);
    const curCol = curIdx - curRow * GRID_SIZE;

    if (
      steps > 0 &&
      occupiedByAny[curIdx] === 0 &&
      barrelMask[curIdx] === 0 &&
      towerMask[curIdx] === 0 &&
      barricadeMask[curIdx] === 0 &&
      curIdx !== citadelIdx
    ) {
      const score = scoreTile(curCol, curRow, curIdx);
      if (score < bestScore) {
        bestScore = score;
        bestIdx = curIdx;
      }
    }

    // Big-Map Road March: on maps >= 20x20, slow enemies starting on Stone Road get +1 MOV!
    const roadMarchBonus =
      GRID_SIZE >= 20 && enemy.moveRange <= 2 && getTerrainAt(enemy.col, enemy.row) === 'road' ? 1 : 0;
    const enemyEffectiveMove = Math.max(
      1,
      enemy.moveRange + roadMarchBonus - ((enemy.slowTurns ?? 0) > 0 ? 1 : 0)
    );
    if (steps >= enemyEffectiveMove) continue;

    // Phalanx Zone of Control (ZoC): ground enemies entering adjacent to a Phalanx Hoplite must stop!
    if (steps > 0 && !enemy.isFlying) {
      const pinnedByPhalanx = playerUnits.some(
        (pu) =>
          pu.inPhalanx &&
          manhattan({ col: pu.col, row: pu.row }, { col: curCol, row: curRow }) === 1
      );
      if (pinnedByPhalanx) continue;
    }

    for (const d of DIRS) {
      const nc = curCol + d.col;
      const nr = curRow + d.row;
      if (!isInsideGrid(nc, nr)) continue;
      if (isCitadelTile(nc, nr)) continue;
      if (!enemy.isFlying && !isTilePassable(nc, nr)) continue;

      const nIdx = cellIndex(nc, nr);
      if (
        barrelMask[nIdx] !== 0 ||
        towerMask[nIdx] !== 0 ||
        playerMask[nIdx] !== 0 ||
        (!enemy.isFlying && barricadeMask[nIdx] !== 0)
      ) {
        continue;
      }

      const ns = steps + 1;
      if (stepDist[nIdx] === -1 || ns < stepDist[nIdx]) {
        stepDist[nIdx] = ns;
        parent[nIdx] = curIdx;
        qIdx[tail++] = nIdx;
      }
    }
  }

  if (bestIdx === startIdx) {
    return [];
  }

  const path: TileCoord[] = [];
  let cursor = bestIdx;
  while (cursor !== -1 && cursor !== startIdx) {
    const r = Math.floor(cursor / GRID_SIZE);
    const c = cursor - r * GRID_SIZE;
    path.unshift({ col: c, row: r });
    cursor = parent[cursor];
  }
  return path;
}

export function getEnemyDangerTiles(units: UnitData[]): TileCoord[] {
  const seen = new Set<string>();
  const result: TileCoord[] = [];
  for (const e of units) {
    if (e.hp <= 0 || e.faction !== 'enemy') continue;
    const roadBonus = GRID_SIZE >= 20 && e.moveRange <= 2 && getTerrainAt(e.col, e.row) === 'road' ? 1 : 0;
    const reach = Math.max(1, e.moveRange + roadBonus - ((e.slowTurns ?? 0) > 0 ? 1 : 0)) + e.attackRange;
    for (let r = Math.max(0, e.row - reach); r <= Math.min(GRID_SIZE - 1, e.row + reach); r++) {
      for (let c = Math.max(0, e.col - reach); c <= Math.min(GRID_SIZE - 1, e.col + reach); c++) {
        if (manhattan({ col: e.col, row: e.row }, { col: c, row: r }) <= reach) {
          if (!e.isFlying && !isTilePassable(c, r)) continue;
          const k = coordKey(c, r);
          if (!seen.has(k)) {
            seen.add(k);
            result.push({ col: c, row: r });
          }
        }
      }
    }
  }
  return result;
}

export function getEnemyCounterHint(kind: import('./types').EnemyUnitKind): string {
  if (kind === 'sky_raider' || kind === 'enemy_wyvern') return 'Counter: Archer, Storm Mage, Ballista';
  if (kind === 'raider_cavalry' || kind === 'enemy_scythe_chariot') return 'Counter: Hoplite, Camel Archer, Traps';
  if (kind === 'battering_ram' || kind === 'enemy_siege_tower' || kind === 'enemy_colossus' || kind === 'siege_warlord') {
    return 'Counter: Berserker, Sky Guardian, Crossbow';
  }
  if (kind === 'armoured_swordsman' || kind === 'enemy_juggernaut') return 'Counter: Crossbowman, Catapult, Elephant';
  if (kind === 'enemy_shaman' || kind === 'enemy_necromancer' || kind === 'enemy_drummer' || kind === 'enemy_frost_witch' || kind === 'enemy_pyromancer') {
    return 'Counter: Assassin, Cavalry, War Chariot';
  }
  if (kind === 'enemy_demolitionist' || kind === 'enemy_tunnel_sapper') return 'Counter: Ranged (kill before melee!)';
  return 'Counter: Flanking & Hoplite Phalanx';
}
