import Phaser from 'phaser';
import { App as CapApp } from '@capacitor/app';
import { BattleScene, gameEvents } from './scenes/BattleScene';
import { gameAudio } from './audio';
import {
  BONUS_CARDS,
  DIFFICULTIES,
  DIFFICULTY_ORDER,
  DOCTRINE_CHOICES,
  ENEMY_BASE_STATS,
  ENEMY_FACTIONS,
  ENEMY_FACTION_ORDER,
  ERA_CONFIG,
  MAPS,
  MAP_ORDER,
  PLAYER_FACTIONS,
  PLAYER_FACTION_ORDER,
  PLAYER_UNIT_BLUEPRINTS,
  RECRUITABLE_UNIT_ORDER,
  REPAIR_WOOD_COST,
  TOWER_BLUEPRINTS,
  WAVE_DURATION_OPTIONS,
  WONDER_HEAL_AMOUNT,
  WONDER_MAX_HP,
  deleteCustomMap,
  getFactionUnitName,
  getFactionUnitTextureKey,
  isEraAtLeast,
  loadCustomMaps,
  saveCustomMap,
} from './mapData';
import {
  AchievementId,
  BattleSetupConfig,
  BonusCardId,
  CommanderCalloutPayload,
  CustomMapConfig,
  DifficultyId,
  EnemyFactionId,
  EraDoctrine,
  GameMode,
  HotseatSeatConfig,
  HudSnapshot,
  MapId,
  MetaUpgradeId,
  PlayerFactionId,
  PlayerUnitKind,
  TowerKind,
} from './types';
import {
  ACHIEVEMENTS,
  ACHIEVEMENT_ORDER,
  CAMPAIGN_STAGES,
  META_UPGRADES,
  META_UPGRADE_ORDER,
  getTotalCampaignStars,
  getUnlockedAchievementsCount,
  hydrateProgressionFromPlatform,
  loadProgressionSync,
  purchaseMetaUpgrade,
} from './progression';

const WEATHER_ICON_SUN_SVG =
  '<svg viewBox="0 0 16 16" width="14" height="14" shape-rendering="crispEdges"><rect x="6" y="1" width="4" height="2" fill="#fde047"/><rect x="6" y="13" width="4" height="2" fill="#fde047"/><rect x="1" y="6" width="2" height="4" fill="#fde047"/><rect x="13" y="6" width="2" height="4" fill="#fde047"/><rect x="3" y="3" width="2" height="2" fill="#fbbf24"/><rect x="11" y="3" width="2" height="2" fill="#fbbf24"/><rect x="3" y="11" width="2" height="2" fill="#fbbf24"/><rect x="11" y="11" width="2" height="2" fill="#fbbf24"/><rect x="5" y="5" width="6" height="6" fill="#facc15"/><rect x="6" y="6" width="4" height="4" fill="#fef08a"/></svg>';

const WEATHER_ICON_RAIN_SVG =
  '<svg viewBox="0 0 16 16" width="14" height="14" shape-rendering="crispEdges"><rect x="4" y="2" width="6" height="2" fill="#cbd5e1"/><rect x="2" y="4" width="11" height="4" fill="#94a3b8"/><rect x="4" y="4" width="7" height="2" fill="#e2e8f0"/><rect x="3" y="10" width="2" height="3" fill="#38bdf8"/><rect x="7" y="11" width="2" height="3" fill="#7dd3fc"/><rect x="11" y="10" width="2" height="3" fill="#38bdf8"/></svg>';

function $(id: string): HTMLElement {
  const el = document.getElementById(id);
  if (!el) throw new Error(`Missing DOM element #${id}`);
  return el;
}

async function boot(): Promise<void> {
  try {
    await document.fonts.ready;
  } catch {
    // Proceed even if font API is unavailable
  }

  const battleScene = new BattleScene();

  const gameContainer = $('game-container');
  const initialW = gameContainer.clientWidth || window.innerWidth;
  const initialH = gameContainer.clientHeight || window.innerHeight;

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    backgroundColor: '#1a1612',
    pixelArt: true,
    antialias: false,
    roundPixels: true,
    render: {
      powerPreference: 'high-performance',
      batchSize: 1024,
    },
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
      width: initialW,
      height: initialH,
    },
    scene: [battleScene],
  });

  gameAudio.bindPhaserGame(game);

  let orientationTimer: number | null = null;
  const syncViewportResize = (): void => {
    if (!game.isBooted) return;
    const cw = Math.max(1, Math.round(gameContainer.clientWidth || window.innerWidth));
    const ch = Math.max(1, Math.round(gameContainer.clientHeight || window.innerHeight));
    if (game.scale.width !== cw || game.scale.height !== ch) {
      game.scale.resize(cw, ch);
    }
    battleScene.requestRelayout();
  };

  const scheduleViewportSync = (): void => {
    requestAnimationFrame(syncViewportResize);
    if (orientationTimer !== null) {
      window.clearTimeout(orientationTimer);
    }
    orientationTimer = window.setTimeout(() => {
      orientationTimer = null;
      syncViewportResize();
    }, 180);
  };

  window.addEventListener('orientationchange', scheduleViewportSync);
  window.visualViewport?.addEventListener('resize', scheduleViewportSync);

  game.events.once('ready', () => {
    const canvas = game.canvas;
    if (canvas) {
      canvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
      });
    }
    scheduleViewportSync();
  });

  // DOM Elements
  const hudLayer = $('hud-layer');
  const titleOverlay = $('title-overlay');
  const endOverlay = $('end-overlay');
  const doctrineOverlay = $('doctrine-overlay');
  const doctrineTitle = $('doctrine-title');
  const doctrineSubtitle = $('doctrine-subtitle');
  const doctrineOptions = $('doctrine-options');
  const btnDoctrineCancel = $('btn-doctrine-cancel') as HTMLButtonElement;
  const bonusCardOverlay = $('bonus-card-overlay');
  const bonusCardTitle = $('bonus-card-title');
  const bonusCardOptions = $('bonus-card-options');
  const ruinOverlay = $('ruin-overlay');
  const ruinCardBox = $('ruin-card-box');
  const ruinTag = $('ruin-tag');
  const ruinTitle = $('ruin-title');
  const ruinIcon = $('ruin-icon') as HTMLImageElement;
  const ruinDesc = $('ruin-desc');
  const btnRuinOk = $('btn-ruin-ok') as HTMLButtonElement;
  const bannerToast = $('banner-toast');

  const hudFactionBadge = $('hud-faction-badge');
  const hudFactionEmblem = $('hud-faction-emblem');
  const hudFactionName = $('hud-faction-name');
  const hudTurn = $('hud-turn');
  const hudWave = $('hud-wave');
  const hudNextWave = $('hud-next-wave');
  const hudNextWaveIcon = $('hud-next-wave-icon') as HTMLImageElement;
  const hudNextWaveText = $('hud-next-wave-text');
  const hudWeather = $('hud-weather');
  const hudWeatherIcon = $('hud-weather-icon');
  const hudWeatherText = $('hud-weather-text');
  const hudHp = $('hud-hp');
  const hudHpBar = $('hud-hp-bar');
  const hudFortressStat = $('hud-fortress-stat');
  const hudFortressHp = $('hud-fortress-hp');
  const hudGold = $('hud-gold');
  const hudWood = $('hud-wood');
  const hudPop = $('hud-pop');
  const hudEra = $('hud-era');
  const hudPhase = $('hud-phase');
  const infoStrip = $('info-strip');

  const titleRank = $('title-rank');
  const titleBestWave = $('title-best-wave');
  const titleMedals = $('title-medals');
  const homeMapPreview = $('home-map-preview') as HTMLImageElement;
  const homeMapName = $('home-map-name');
  const homeMapSub = $('home-map-sub');
  const btnSaveHistory = $('btn-save-history') as HTMLButtonElement;
  const savesOverlay = $('saves-overlay');
  const savesListEl = $('saves-list');
  const btnSavesClose = $('btn-saves-close') as HTMLButtonElement;
  const factionCardsEl = $('faction-cards');
  const enemyFactionPillsEl = $('enemy-faction-pills');
  const modePillsEl = $('mode-pills');
  const mapCardsEl = $('map-cards');
  const difficultyPillsEl = $('difficulty-pills');
  const difficultyHintEl = $('difficulty-hint');

  const commanderCallout = $('commander-callout');
  const calloutText = $('callout-text');
  const achievementToast = $('achievement-toast');
  const achToastIcon = $('ach-toast-icon') as HTMLImageElement;
  const achToastText = $('ach-toast-text');

  const campaignOverlay = $('campaign-overlay');
  const campaignStarsPill = $('campaign-stars-pill');
  const campaignStageList = $('campaign-stage-list');
  const btnCampaignClose = $('btn-campaign-close') as HTMLButtonElement;

  const legendsOverlay = $('legends-overlay');
  const legendsMedalsPill = $('legends-medals-pill');
  const tabUpgrades = $('tab-upgrades') as HTMLButtonElement;
  const tabAchievements = $('tab-achievements') as HTMLButtonElement;
  const legendsUpgradesPane = $('legends-upgrades-pane');
  const legendsAchievementsPane = $('legends-achievements-pane');
  const btnLegendsClose = $('btn-legends-close') as HTMLButtonElement;

  const contextMenu = $('context-menu');
  const ctxTitle = $('ctx-title');
  const ctxOptions = $('ctx-options');
  const ctxClose = $('ctx-close') as HTMLButtonElement;

  const btnStart = $('btn-start') as HTMLButtonElement;
  const btnContinue = $('btn-continue') as HTMLButtonElement;
  const savedBattleMeta = $('saved-battle-meta');
  const btnCampaign = $('btn-campaign') as HTMLButtonElement;
  const btnCampaignSub = $('btn-campaign-sub');
  const btnLegends = $('btn-legends') as HTMLButtonElement;
  const btnLegendsSub = $('btn-legends-sub');
  const btnNextStage = $('btn-next-stage') as HTMLButtonElement;
  const btnEndless = $('btn-endless') as HTMLButtonElement;
  const btnRestart = $('btn-restart') as HTMLButtonElement;
  const btnMainMenu = $('btn-main-menu') as HTMLButtonElement;
  const btnRepair = $('btn-repair') as HTMLButtonElement;
  const btnTrap = $('btn-trap') as HTMLButtonElement;
  const btnSabotage = $('btn-sabotage') as HTMLButtonElement;
  const btnPhalanx = $('btn-phalanx') as HTMLButtonElement;
  const btnRaise = $('btn-raise') as HTMLButtonElement;
  const btnGarrison = $('btn-garrison') as HTMLButtonElement;
  const btnRally = $('btn-rally') as HTMLButtonElement;
  const btnCallWave = $('btn-call-wave') as HTMLButtonElement;
  const btnPauseMenu = $('btn-pause-menu') as HTMLButtonElement;
  const pauseOverlay = $('pause-overlay');
  const btnPauseResume = $('btn-pause-resume') as HTMLButtonElement;
  const btnPauseCodex = $('btn-pause-codex') as HTMLButtonElement;
  const btnPauseRestart = $('btn-pause-restart') as HTMLButtonElement;
  const btnPauseMenuHome = $('btn-pause-menu-home') as HTMLButtonElement;
  const btnQuickBattle = $('btn-quick-battle') as HTMLButtonElement;
  const btnEndlessStart = $('btn-endless-start') as HTMLButtonElement;
  const btnOpenSkirmish = $('btn-open-skirmish') as HTMLButtonElement;
  const skirmishOverlay = $('skirmish-overlay');
  const btnSkirmishBack = $('btn-skirmish-back') as HTMLButtonElement;
  const wavePillsEl = $('wave-pills');
  const btnCodex = $('btn-codex') as HTMLButtonElement;
  const codexOverlay = $('codex-overlay');
  const btnCodexClose = $('btn-codex-close') as HTMLButtonElement;
  const codexTabUnits = $('codex-tab-units') as HTMLButtonElement;
  const codexTabEnemies = $('codex-tab-enemies') as HTMLButtonElement;
  const codexTabTactics = $('codex-tab-tactics') as HTMLButtonElement;
  const codexContent = $('codex-content');
  const threatAlert = $('threat-alert') as HTMLButtonElement;
  const tutorialHint = $('tutorial-hint');
  const tutorialText = $('tutorial-text');
  const tutorialDismiss = $('tutorial-dismiss') as HTMLButtonElement;
  const endMvpCard = $('end-mvp-card');
  const endMvpIcon = $('end-mvp-icon') as HTMLImageElement;
  const endMvpName = $('end-mvp-name');
  const endMvpSub = $('end-mvp-sub');
  const btnMinimapToggle = $('btn-minimap-toggle') as HTMLButtonElement;
  const minimapPanel = $('minimap-panel');
  const minimapCanvas = $('minimap-canvas') as HTMLCanvasElement;
  const minimapCtx = minimapCanvas.getContext('2d');
  const btnAdvanceEra = $('btn-advance-era') as HTMLButtonElement;
  const btnUndo = $('btn-undo') as HTMLButtonElement;
  const btnNextUnit = $('btn-next-unit') as HTMLButtonElement;
  const btnSpeed = $('btn-speed') as HTMLButtonElement;
  const btnEndTurn = $('btn-end-turn') as HTMLButtonElement;
  const btnMusic = $('btn-music') as HTMLButtonElement;
  const btnSfx = $('btn-sfx') as HTMLButtonElement;
  const btnZoomIn = $('btn-zoom-in') as HTMLButtonElement;
  const btnZoomOut = $('btn-zoom-out') as HTMLButtonElement;
  const btnZoomFit = $('btn-zoom-fit') as HTMLButtonElement;

  const endTitle = $('end-title');
  const endStars = $('end-stars');
  const endSubtitle = $('end-subtitle');
  const endMedals = $('end-medals');
  const endAchievements = $('end-achievements');
  const statWaves = $('stat-waves');
  const statKills = $('stat-kills');
  const statEra = $('stat-era');
  const statBestWave = $('stat-best-wave');

  let sceneReady = false;
  let bannerTimer: number | null = null;
  let calloutTimer: number | null = null;
  let achToastTimer: number | null = null;
  let legendsActiveTab: 'upgrades' | 'achievements' = 'upgrades';
  let pendingNextCampaignStage: number | null = null;
  let lastHudTopH = 0;
  let lastHudBottomH = 0;
  let lastContextMenuSig = '';
  let lastDoctrineSig = '';
  let lastBonusCardSig = '';
  let lastRuinSig = '';
  let lastNextWaveSig = '';
  let lastWeatherSig = '';
  let lastFactionBadgeId = '';
  let lastInfoTitle = '';
  let lastInfoSub = '';

  const topHudEl = $('top-hud');
  const bottomStackEl = $('bottom-stack');
  const bottomHudEl = $('bottom-hud');
  const infoTitleEl = document.createElement('span');
  infoTitleEl.className = 'info-title';
  const infoSubEl = document.createElement('span');
  infoSubEl.className = 'info-sub';
  infoStrip.replaceChildren(infoTitleEl, infoSubEl);

  // Build Pre-Battle Setup selectors (Faction, Map, Difficulty)
  const factionButtons = new Map<PlayerFactionId, HTMLButtonElement>();
  for (const fid of PLAYER_FACTION_ORDER) {
    const cfg = PLAYER_FACTIONS[fid];
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'faction-card';
    btn.dataset.faction = fid;
    btn.setAttribute('role', 'radio');
    btn.style.setProperty('--fac-primary', cfg.primaryHex);
    btn.style.setProperty('--fac-secondary', cfg.secondaryHex);
    btn.innerHTML = `
      <img src="assets/sprites/${cfg.commanderTextureKey}.png" alt="${cfg.commanderName}" style="width: 30px; height: 30px; image-rendering: pixelated; border-radius: 4px; border: 1.5px solid ${cfg.secondaryHex}; background: ${cfg.primaryHex}; flex-shrink: 0;">
      <span class="faction-info">
        <span class="faction-name">${cfg.name} • ${cfg.commanderName}</span>
        <span class="faction-passive">${cfg.passiveShort} • ★ ${cfg.commanderSkillName}</span>
      </span>
    `;
    btn.addEventListener('click', () => {
      gameAudio.unlockAudio();
      gameAudio.playSfx('select', 0.8);
      battleScene.setBattleSetup({ faction: fid });
    });
    factionCardsEl.appendChild(btn);
    factionButtons.set(fid, btn);
  }

  function drawRichMapCanvas(ctx: CanvasRenderingContext2D, mapId: MapId, W: number, H: number): void {
    const m = MAPS[mapId];
    const N = m.size ?? m.rawMap.length;
    const cw = W / N;
    const ch = H / N;
    const grassA =
      m.biome === 'desert' ? '#c9a25e' : m.biome === 'highland' ? '#6e8170' : m.biome === 'volcanic' ? '#3d2f2d' : '#4e733b';
    const grassB =
      m.biome === 'desert' ? '#be944f' : m.biome === 'highland' ? '#637666' : m.biome === 'volcanic' ? '#342725' : '#466934';
    const forestColor =
      m.biome === 'desert' ? '#2c7a4b' : m.biome === 'volcanic' ? '#5c382c' : '#254a1f';
    for (let r = 0; r < N; r++) {
      const line = m.rawMap[r] ?? '';
      for (let c = 0; c < N; c++) {
        const chCode = line[c] ?? 'G';
        const x = c * cw;
        const y = r * ch;
        if (chCode === 'W') {
          ctx.fillStyle = (r + c) % 2 === 0 ? '#1d4ed8' : '#2563eb';
          ctx.fillRect(x, y, Math.ceil(cw), Math.ceil(ch));
          ctx.fillStyle = 'rgba(147, 197, 253, 0.45)';
          ctx.fillRect(x + cw * 0.2, y + ch * 0.35, Math.max(1, cw * 0.6), Math.max(1, ch * 0.16));
        } else if (chCode === 'B') {
          ctx.fillStyle = '#92400e';
          ctx.fillRect(x, y, Math.ceil(cw), Math.ceil(ch));
          ctx.fillStyle = '#d97706';
          ctx.fillRect(x + cw * 0.12, y + ch * 0.15, Math.max(1, cw * 0.76), Math.max(1, ch * 0.7));
        } else if (chCode === 'R') {
          ctx.fillStyle = (r + c) % 2 === 0 ? '#b39c7d' : '#a68f70';
          ctx.fillRect(x, y, Math.ceil(cw), Math.ceil(ch));
        } else if (chCode === 'H') {
          ctx.fillStyle = grassA;
          ctx.fillRect(x, y, Math.ceil(cw), Math.ceil(ch));
          ctx.fillStyle = '#877f77';
          ctx.fillRect(x + cw * 0.1, y + ch * 0.15, Math.max(2, cw * 0.8), Math.max(2, ch * 0.7));
          ctx.fillStyle = '#a8a29e';
          ctx.fillRect(x + cw * 0.24, y + ch * 0.22, Math.max(1, cw * 0.5), Math.max(1, ch * 0.3));
        } else if (chCode === 'F') {
          ctx.fillStyle = grassB;
          ctx.fillRect(x, y, Math.ceil(cw), Math.ceil(ch));
          ctx.fillStyle = forestColor;
          ctx.beginPath();
          ctx.arc(x + cw * 0.5, y + ch * 0.5, Math.max(1.5, cw * 0.42), 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = (r + c) % 2 === 0 ? grassA : grassB;
          ctx.fillRect(x, y, Math.ceil(cw), Math.ceil(ch));
        }
      }
    }
    for (const cp of m.capturePoints) {
      ctx.fillStyle = cp.resourceKind === 'wood' ? '#84cc16' : '#facc15';
      ctx.fillRect(cp.col * cw, cp.row * ch, Math.max(3, cw), Math.max(3, ch));
      ctx.strokeStyle = '#1c120d';
      ctx.lineWidth = 0.8;
      ctx.strokeRect(cp.col * cw, cp.row * ch, Math.max(3, cw), Math.max(3, ch));
    }
    const cit = m.citadelPos ?? { col: Math.floor(N / 2), row: N - 1 };
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(cit.col * cw - 1, cit.row * ch - 1, Math.max(5, cw + 2), Math.max(5, ch + 2));
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(cit.col * cw + 1, cit.row * ch - 2, Math.max(2, cw * 0.5), Math.max(2, ch * 0.5));
  }

  const mapButtons = new Map<MapId, HTMLButtonElement>();
  for (const mid of MAP_ORDER) {
    const m = MAPS[mid];
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'map-card';
    btn.dataset.map = mid;
    btn.setAttribute('role', 'radio');
    btn.style.setProperty('--biome-accent', m.biomeAccentHex);
    btn.innerHTML = `
      <div class="map-card-top">
        <img class="map-thumb" src="assets/maps/${mid}.jpg" alt="${m.name}">
        <div style="display:flex; flex-direction:column; text-align:left; min-width:0;">
          <span class="map-name">${m.name}</span>
          <span class="map-biome">${m.biomeLabel}</span>
          <span class="map-sub">${m.shortDesc}</span>
        </div>
      </div>
    `;
    btn.addEventListener('click', () => {
      gameAudio.unlockAudio();
      gameAudio.playSfx('select', 0.8);
      battleScene.setBattleSetup({ mapId: mid });
    });
    mapCardsEl.appendChild(btn);
    mapButtons.set(mid, btn);
  }

  const diffButtons = new Map<DifficultyId, HTMLButtonElement>();
  for (const did of DIFFICULTY_ORDER) {
    const d = DIFFICULTIES[did];
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'diff-pill';
    btn.dataset.difficulty = did;
    btn.setAttribute('role', 'radio');
    btn.textContent = d.label;
    btn.addEventListener('click', () => {
      gameAudio.unlockAudio();
      gameAudio.playSfx('select', 0.8);
      battleScene.setBattleSetup({ difficulty: did });
    });
    difficultyPillsEl.appendChild(btn);
    diffButtons.set(did, btn);
  }

  const waveButtons = new Map<6 | 10 | 15, HTMLButtonElement>();
  for (const wOpt of WAVE_DURATION_OPTIONS) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'diff-pill';
    btn.textContent = wOpt.label;
    btn.title = wOpt.desc;
    btn.addEventListener('click', () => {
      gameAudio.unlockAudio();
      gameAudio.playSfx('select', 0.8);
      battleScene.setBattleSetup({ waveCount: wOpt.waves });
    });
    wavePillsEl.appendChild(btn);
    waveButtons.set(wOpt.waves, btn);
  }

  const enemyFacButtons = new Map<EnemyFactionId, HTMLButtonElement>();
  for (const efid of ENEMY_FACTION_ORDER) {
    const ef = ENEMY_FACTIONS[efid];
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'diff-pill';
    btn.textContent = ef.shortTag;
    btn.title = `Battle against ${ef.name}`;
    btn.addEventListener('click', () => {
      gameAudio.unlockAudio();
      gameAudio.playSfx('select', 0.8);
      battleScene.setBattleSetup({ enemyFaction: efid });
    });
    enemyFactionPillsEl.appendChild(btn);
    enemyFacButtons.set(efid, btn);
  }

  const modeButtons = new Map<GameMode, HTMLButtonElement>();
  const modeDefs: Array<{ id: GameMode; label: string; title: string }> = [
    { id: 'defense', label: '🛡 DEFENSE', title: 'Survive all enemy waves' },
    { id: 'conquest', label: '⚔ CONQUEST', title: 'Destroy the Enemy War Fortress!' },
  ];
  for (const md of modeDefs) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'diff-pill';
    btn.textContent = md.label;
    btn.title = md.title;
    btn.addEventListener('click', () => {
      gameAudio.unlockAudio();
      gameAudio.playSfx('select', 0.8);
      battleScene.setBattleSetup({ gameMode: md.id });
    });
    modePillsEl.appendChild(btn);
    modeButtons.set(md.id, btn);
  }

  function renderHomeMapPreview(mapId: MapId): void {
    homeMapPreview.src = `assets/maps/${mapId}.jpg`;
  }

  function syncSetupSelectionUI(snap: HudSnapshot): void {
    titleRank.textContent = `${snap.empireRank.badge} ${snap.empireRank.title}`;
    titleBestWave.textContent =
      snap.bestWave > 0 ? `BEST WAVE: ${snap.bestWave}` : 'BEST WAVE: —';
    titleMedals.textContent = `MEDALS: ${snap.medals}`;
    btnCampaignSub.textContent = `★ ${snap.totalCampaignStars}/30 STARS`;
    btnLegendsSub.textContent = `${snap.medals} MEDALS • ${snap.unlockedAchievementsCount}/5`;

    const m = MAPS[snap.mapId];
    const sz = m.size ?? m.rawMap.length;
    homeMapName.textContent = m.name.toUpperCase();
    homeMapSub.textContent = `${PLAYER_FACTIONS[snap.playerFaction].name} vs ${ENEMY_FACTIONS[snap.enemyFaction].name} • ${snap.gameMode === 'conquest' ? 'Conquest' : 'Defense'} • ${sz}×${sz}`;
    renderHomeMapPreview(snap.mapId);

    for (const [efid, btn] of enemyFacButtons.entries()) {
      btn.classList.toggle('selected', efid === snap.enemyFaction);
    }
    for (const [gm, btn] of modeButtons.entries()) {
      btn.classList.toggle('selected', gm === snap.gameMode);
    }

    const slots = snap.saveSlots ?? [];
    btnSaveHistory.classList.toggle('hud-hidden', slots.length === 0);
    btnSaveHistory.textContent = `SAVE HISTORY (${slots.length})`;
    savesListEl.innerHTML = '';
    for (const sl of slots) {
      const row = document.createElement('div');
      row.className = 'save-slot-row';
      const dt = new Date(sl.savedAt).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
      row.innerHTML = `
        <div class="save-slot-info">
          <span class="save-slot-title">${sl.summary}</span>
          <span class="save-slot-sub">Turn ${sl.turn} • Saved ${dt}</span>
        </div>
        <div class="save-slot-actions">
          <button type="button" class="save-resume-btn">RESUME</button>
          <button type="button" class="save-del-btn" title="Delete Save">✕</button>
        </div>
      `;
      row.querySelector('.save-resume-btn')?.addEventListener('click', () => {
        savesOverlay.classList.add('hud-hidden');
        battleScene.continueSavedBattle(sl.id);
      });
      row.querySelector('.save-del-btn')?.addEventListener('click', () => {
        battleScene.deleteSavedBattleSlot(sl.id);
      });
      savesListEl.appendChild(row);
    }

    for (const [fid, btn] of factionButtons.entries()) {
      const sel = fid === snap.playerFaction;
      btn.classList.toggle('selected', sel);
      btn.setAttribute('aria-checked', sel ? 'true' : 'false');
    }
    for (const [mid, btn] of mapButtons.entries()) {
      const sel = mid === snap.mapId;
      btn.classList.toggle('selected', sel);
      btn.setAttribute('aria-checked', sel ? 'true' : 'false');
    }
    for (const [did, btn] of diffButtons.entries()) {
      const sel = did === snap.difficulty;
      btn.classList.toggle('selected', sel);
      btn.setAttribute('aria-checked', sel ? 'true' : 'false');
    }
    difficultyHintEl.textContent = DIFFICULTIES[snap.difficulty].shortDesc;
    for (const [wc, btn] of waveButtons.entries()) {
      btn.classList.toggle('selected', wc === snap.waveCount);
    }
  }

  if (typeof ResizeObserver !== 'undefined') {
    const hudObserver = new ResizeObserver(() => {
      if (hudLayer.classList.contains('hud-hidden')) return;
      const topH = topHudEl.offsetHeight;
      const bottomH = bottomStackEl.offsetHeight;
      if (Math.abs(topH - lastHudTopH) > 2 || Math.abs(bottomH - lastHudBottomH) > 2) {
        lastHudTopH = topH;
        lastHudBottomH = bottomH;
        battleScene.requestRelayout();
      }
    });
    hudObserver.observe(topHudEl);
    hudObserver.observe(bottomStackEl);
    hudObserver.observe(bottomHudEl);
  }

  function showBanner(msg: string, kind: 'wave' | 'era' | 'boss' = 'wave'): void {
    bannerToast.textContent = msg;
    bannerToast.classList.toggle('era-banner', kind === 'era');
    bannerToast.classList.toggle('boss-banner', kind === 'boss');
    bannerToast.classList.add('visible');
    if (bannerTimer !== null) {
      window.clearTimeout(bannerTimer);
    }
    const duration = kind === 'boss' ? 3800 : kind === 'era' ? 3200 : 2500;
    bannerTimer = window.setTimeout(() => {
      bannerToast.classList.remove('visible');
      bannerTimer = null;
    }, duration);
  }

  function showCommanderCallout(payload: CommanderCalloutPayload): void {
    const portraitEl = document.getElementById('callout-portrait') as HTMLImageElement | null;
    const speakerEl = document.getElementById('callout-speaker');
    const fac = PLAYER_FACTIONS[battleScene.playerFaction];
    if (portraitEl && fac) {
      portraitEl.src = `assets/sprites/${fac.commanderTextureKey}.png`;
    }
    if (speakerEl && fac) {
      speakerEl.textContent = fac.commanderName.toUpperCase();
    }
    calloutText.textContent = payload.text;
    commanderCallout.classList.remove('tone-era', 'tone-boss', 'tone-capture');
    if (payload.tone === 'era') commanderCallout.classList.add('tone-era');
    else if (payload.tone === 'boss') commanderCallout.classList.add('tone-boss');
    else if (payload.tone === 'capture') commanderCallout.classList.add('tone-capture');

    const positionCallout = () => {
      const topRect = topHudEl.getBoundingClientRect();
      if (topRect.height > 0) {
        commanderCallout.style.top = `${Math.ceil(topRect.bottom) + 8}px`;
      }
    };
    positionCallout();
    requestAnimationFrame(positionCallout);
    commanderCallout.classList.add('visible');

    if (calloutTimer !== null) {
      window.clearTimeout(calloutTimer);
    }
    calloutTimer = window.setTimeout(() => {
      commanderCallout.classList.remove('visible');
      calloutTimer = null;
    }, 2500);
  }

  function showAchievementToast(name: string, reward: number, iconPath: string): void {
    achToastIcon.src = iconPath;
    achToastText.textContent = `MILESTONE: ${name.toUpperCase()} (+${reward} MEDALS)`;
    achievementToast.classList.add('visible');
    if (achToastTimer !== null) {
      window.clearTimeout(achToastTimer);
    }
    achToastTimer = window.setTimeout(() => {
      achievementToast.classList.remove('visible');
      achToastTimer = null;
    }, 3200);
  }

  function formatStarHtml(stars: number): string {
    let html = '';
    for (let i = 1; i <= 3; i++) {
      html += i <= stars ? '★' : '<span class="empty-star">☆</span>';
    }
    return html;
  }

  function renderCampaignModal(): void {
    const prog = loadProgressionSync();
    const totalStars = getTotalCampaignStars(prog);
    campaignStarsPill.textContent = `★ ${totalStars} / ${CAMPAIGN_STAGES.length * 3}`;
    campaignStageList.innerHTML = '';

    for (const stage of CAMPAIGN_STAGES) {
      const unlocked = stage.stage <= prog.unlockedStage;
      const stars = prog.stageStars[stage.stage] ?? 0;
      const row = document.createElement('div');
      row.className = `campaign-stage-node${!unlocked ? ' locked' : ''}${stars > 0 ? ' cleared' : ''}`;
      row.style.setProperty('--stage-accent', stage.accentHex);

      row.innerHTML = `
        <div class="stage-left">
          <span class="stage-num-badge">${stage.stage}</span>
          <div class="stage-info">
            <div class="stage-title-line">
              <span class="stage-name">${stage.name}</span>
              <span class="stage-stars" aria-label="${stars} of 3 stars">${formatStarHtml(stars)}</span>
            </div>
            <span class="stage-meta">${stage.biomeLabel} • ${stage.waves} Waves — ${stage.briefing}</span>
          </div>
        </div>
      `;

      const playBtn = document.createElement('button');
      playBtn.type = 'button';
      playBtn.className = 'stage-play-btn';
      playBtn.disabled = !unlocked || !sceneReady;
      playBtn.textContent = unlocked ? (stars > 0 ? 'REPLAY' : 'PLAY') : 'LOCKED';
      playBtn.addEventListener('click', () => {
        if (!unlocked || !sceneReady) return;
        gameAudio.unlockAudio();
        gameAudio.playSfx('select', 0.85);
        campaignOverlay.classList.add('hud-hidden');
        battleScene.startCampaignStage(stage.stage);
      });
      row.appendChild(playBtn);
      campaignStageList.appendChild(row);
    }
  }

  function renderLegendsModal(): void {
    const prog = loadProgressionSync();
    const unlockedCount = getUnlockedAchievementsCount(prog);
    legendsMedalsPill.textContent = `MEDALS: ${prog.medals}`;
    tabAchievements.textContent = `ACHIEVEMENTS (${unlockedCount}/${ACHIEVEMENT_ORDER.length})`;

    const showUpgrades = legendsActiveTab === 'upgrades';
    tabUpgrades.classList.toggle('active', showUpgrades);
    tabUpgrades.setAttribute('aria-selected', showUpgrades ? 'true' : 'false');
    tabAchievements.classList.toggle('active', !showUpgrades);
    tabAchievements.setAttribute('aria-selected', !showUpgrades ? 'true' : 'false');
    legendsUpgradesPane.classList.toggle('hud-hidden', !showUpgrades);
    legendsAchievementsPane.classList.toggle('hud-hidden', showUpgrades);

    // Render Meta-Upgrades
    legendsUpgradesPane.innerHTML = '';
    for (const id of META_UPGRADE_ORDER) {
      const cfg = META_UPGRADES[id];
      const rank = prog.upgrades[id] ?? 0;
      const isMax = rank >= cfg.maxRank;
      const nextCost = isMax ? 0 : cfg.costs[rank];
      const canAfford = !isMax && prog.medals >= nextCost;

      const card = document.createElement('div');
      card.className = 'upgrade-card';
      let pipsHtml = '';
      for (let i = 1; i <= cfg.maxRank; i++) {
        pipsHtml += `<span class="rank-pip${i <= rank ? ' filled' : ''}"></span>`;
      }

      card.innerHTML = `
        <div class="upgrade-top">
          <img class="upgrade-icon" src="${cfg.iconPath}" alt="${cfg.name}">
          <div>
            <div class="upgrade-title">${cfg.name} (${rank}/${cfg.maxRank})</div>
            <div class="upgrade-effect">${cfg.shortEffect}</div>
          </div>
        </div>
        <div class="upgrade-footer">
          <div class="rank-pips" aria-label="Rank ${rank} of ${cfg.maxRank}">${pipsHtml}</div>
        </div>
      `;

      const buyBtn = document.createElement('button');
      buyBtn.type = 'button';
      buyBtn.className = 'upgrade-buy-btn';
      buyBtn.disabled = isMax || !canAfford;
      buyBtn.textContent = isMax ? 'MAXED' : `${nextCost} MEDALS`;
      buyBtn.addEventListener('click', () => {
        gameAudio.unlockAudio();
        const res = purchaseMetaUpgrade(id);
        if (res.ok) {
          gameAudio.playSfx('tower_build', 0.85);
          renderLegendsModal();
          battleScene.refreshHud();
        }
      });
      card.querySelector('.upgrade-footer')?.appendChild(buyBtn);
      legendsUpgradesPane.appendChild(card);
    }

    // Render Mini Achievements
    legendsAchievementsPane.innerHTML = '';
    for (const id of ACHIEVEMENT_ORDER) {
      const cfg = ACHIEVEMENTS[id];
      const unlocked = Boolean(prog.achievements[id]);
      const row = document.createElement('div');
      row.className = `achievement-row${unlocked ? ' unlocked' : ''}`;
      row.innerHTML = `
        <div class="ach-left">
          <img class="ach-icon" src="${cfg.iconPath}" alt="${cfg.name}">
          <div>
            <div class="ach-name">${cfg.name}</div>
            <div class="ach-desc">${cfg.description}</div>
          </div>
        </div>
        <span class="ach-badge">${unlocked ? 'UNLOCKED' : `+${cfg.medalReward}M`}</span>
      `;
      legendsAchievementsPane.appendChild(row);
    }
  }

  function updateAudioButtons(): void {
    const musicOn = gameAudio.isMusicEnabled();
    const sfxOn = gameAudio.isSfxEnabled();
    btnMusic.classList.toggle('off', !musicOn);
    btnMusic.setAttribute('aria-pressed', musicOn ? 'true' : 'false');
    btnSfx.classList.toggle('off', !sfxOn);
    btnSfx.setAttribute('aria-pressed', sfxOn ? 'true' : 'false');
  }

  gameAudio.onMuteChange(() => {
    updateAudioButtons();
  });

  function renderDoctrineModal(snap: HudSnapshot): void {
    if (!snap.pendingDoctrineEra || snap.screen !== 'playing') {
      if (lastDoctrineSig !== 'hidden') {
        lastDoctrineSig = 'hidden';
        doctrineOverlay.classList.add('hud-hidden');
      }
      return;
    }

    const sig = snap.pendingDoctrineEra;
    if (sig === lastDoctrineSig) return;
    lastDoctrineSig = sig;

    doctrineOverlay.classList.remove('hud-hidden');
    const isClassical = snap.pendingDoctrineEra === 'classical';
    doctrineTitle.textContent = isClassical ? 'CLASSICAL AGE DOCTRINE' : 'IRON AGE DOCTRINE';
    doctrineSubtitle.textContent = isClassical
      ? 'Territory expands to 4 tiles & Cavalry unlocks. Choose your Doctrine:'
      : 'Territory expands to 5 tiles, Catapult & Great Wonder unlock. Choose your Doctrine:';

    doctrineOptions.innerHTML = '';
    const choices = DOCTRINE_CHOICES[snap.pendingDoctrineEra];
    for (const opt of choices) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'doctrine-option';
      btn.dataset.doctrine = opt.id;
      btn.innerHTML = `
        <img class="doctrine-icon" src="${opt.iconPath}" alt="${opt.title}">
        <span class="doctrine-tag">${opt.tag}</span>
        <span class="doctrine-name">${opt.title}</span>
        <span class="doctrine-desc">${opt.description}</span>
      `;
      btn.addEventListener('click', () => {
        battleScene.chooseEraDoctrine(opt.id);
      });
      doctrineOptions.appendChild(btn);
    }
  }

  function renderBonusCardModal(snap: HudSnapshot): void {
    if (snap.pendingPromotion || !snap.pendingBonusCards || snap.pendingBonusCards.length === 0 || snap.screen !== 'playing') {
      if (lastBonusCardSig !== 'hidden') {
        lastBonusCardSig = 'hidden';
        bonusCardOverlay.classList.add('hud-hidden');
      }
      return;
    }

    const sig = `${snap.pendingBonusWave}:${snap.pendingBonusCards.join(',')}`;
    if (sig === lastBonusCardSig) return;
    lastBonusCardSig = sig;

    bonusCardOverlay.classList.remove('hud-hidden');
    bonusCardTitle.textContent = `WAVE ${snap.pendingBonusWave} SURVIVED!`;
    bonusCardOptions.innerHTML = '';

    for (const cardId of snap.pendingBonusCards) {
      const cfg = BONUS_CARDS[cardId];
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'bonus-card-option';
      btn.dataset.card = cardId;
      btn.innerHTML = `
        <img class="doctrine-icon" src="${cfg.iconPath}" alt="${cfg.title}">
        <span class="doctrine-tag">${cfg.tag}</span>
        <span class="doctrine-name">${cfg.title}</span>
        <span class="doctrine-desc">${cfg.description}</span>
      `;
      btn.addEventListener('click', () => {
        battleScene.claimBonusCard(cardId);
      });
      bonusCardOptions.appendChild(btn);
    }
  }

  function renderRuinModal(snap: HudSnapshot): void {
    if (!snap.pendingRuinDiscovery || snap.screen !== 'playing') {
      if (lastRuinSig !== 'hidden') {
        lastRuinSig = 'hidden';
        ruinOverlay.classList.add('hud-hidden');
      }
      return;
    }

    const d = snap.pendingRuinDiscovery;
    const sig = `${d.title}:${d.kind}:${d.description}`;
    if (sig === lastRuinSig) return;
    lastRuinSig = sig;

    ruinOverlay.classList.remove('hud-hidden');
    ruinCardBox.classList.toggle('ambush', d.kind === 'ambush');
    ruinTag.textContent = d.tag;
    ruinTitle.textContent = d.title;
    ruinIcon.src = d.iconPath;
    ruinIcon.alt = d.title;
    ruinDesc.textContent = d.description;
  }

  let recruitCategoryFilter: 'all' | 'melee' | 'ranged' | 'cav' | 'support' = 'all';
  const getUnitCategory = (k: PlayerUnitKind): 'melee' | 'ranged' | 'cav' | 'support' => {
    if (k === 'hoplite' || k === 'assassin' || k === 'berserker' || k === 'royal_bodyguard' || k === 'beastmaster') return 'melee';
    if (k === 'archer' || k === 'crossbowman' || k === 'alchemist' || k === 'storm_mage' || k === 'camel_archer') return 'ranged';
    if (k === 'cavalry' || k === 'war_elephant' || k === 'war_chariot' || k === 'sky_guardian') return 'cav';
    return 'support';
  };
  document.querySelectorAll('#ctx-filter-tabs .ctx-filter-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      recruitCategoryFilter = ((btn as HTMLElement).dataset.cat as typeof recruitCategoryFilter) ?? 'all';
      document.querySelectorAll('#ctx-filter-tabs .ctx-filter-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      lastContextMenuSig = '';
      battleScene.refreshHud();
    });
  });

  function renderContextMenu(snap: HudSnapshot): void {
    if (!snap.activeMenu || snap.phase !== 'player' || snap.screen !== 'playing') {
      if (lastContextMenuSig !== 'hidden') {
        lastContextMenuSig = 'hidden';
        contextMenu.classList.add('hud-hidden');
        requestAnimationFrame(() => battleScene.requestRelayout());
      }
      return;
    }

    const menuSig =
      snap.activeMenu.type === 'build'
        ? `build:${snap.activeMenu.col},${snap.activeMenu.row}:${snap.era}:${snap.gold}:${snap.wood}:${snap.towerWoodMult}:${snap.towerGoldMult}:${snap.playerFaction}:${snap.wonderBuilt}:${snap.towerCount}/${snap.towerCap}`
        : snap.activeMenu.type === 'barricade'
          ? `barricade:${snap.activeMenu.col},${snap.activeMenu.row}:${snap.wood}:${snap.barricadeWoodCost}:${snap.barricadeMaxHp}`
          : snap.activeMenu.type === 'barricade_upgrade'
            ? `barricade_up:${snap.activeMenu.barricadeId}:${snap.activeMenu.level}:${snap.gold}:${snap.wood}`
            : snap.activeMenu.type === 'tower'
            ? `tower:${snap.activeMenu.towerId}:${snap.activeMenu.level}:${snap.activeMenu.hp}:${snap.gold}:${snap.wood}:${snap.activeMenu.garrisonedUnitName ?? 'none'}:${snap.activeMenu.canUngarrison}:${snap.activeMenu.targetPriority}`
            : `recruit:${snap.era}:${snap.gold}:${snap.wood}:${snap.citadelHp}:${snap.hasRecruitSpace}:${snap.playerFaction}:${snap.commanderDead}:${snap.reviveCommanderCost}:${snap.activeMenu.sourceName ?? 'citadel'}:${snap.popUsed}/${snap.popCap}:${recruitCategoryFilter}`;

    if (menuSig === lastContextMenuSig) {
      return;
    }
    const wasHidden = lastContextMenuSig === 'hidden' || lastContextMenuSig === '';
    lastContextMenuSig = menuSig;

    contextMenu.classList.remove('hud-hidden');
    document.getElementById('ctx-filter-tabs')?.classList.toggle('hud-hidden', snap.activeMenu.type !== 'recruit');
    ctxOptions.innerHTML = '';
    ctxOptions.classList.remove('four-cols');
    if (wasHidden) {
      requestAnimationFrame(() => battleScene.requestRelayout());
    }

    if (snap.activeMenu.type === 'build') {
      const { col, row, terrainLabel, hasHillBonus } = snap.activeMenu;
      const discountNotes: string[] = [];
      if (snap.playerFaction === 'rome') discountNotes.push('ROME +25% HP/-15%W');
      if (snap.towerGoldMult < 1) discountNotes.push('-20% COST');
      const discountSuffix = discountNotes.length > 0 ? ` • ${discountNotes.join(' • ')}` : '';
      const towerFull = snap.towerCount >= snap.towerCap;
      ctxTitle.textContent = towerFull
        ? `TOWER CAP REACHED (${snap.towerCount}/${snap.towerCap}) — ADVANCE ERA!`
        : `BUILD (${snap.towerCount}/${snap.towerCap}) — ${terrainLabel.toUpperCase()}${hasHillBonus ? ' (+1 RNG)' : ''}${discountSuffix}`;

      const showWonderOption = snap.era === 'iron' && !snap.wonderBuilt;
      if (showWonderOption) {
        ctxOptions.classList.add('four-cols');
      }

      const towerKinds: TowerKind[] = ['watchtower', 'ballista', 'catapult'];
      for (const kind of towerKinds) {
        const bp = TOWER_BLUEPRINTS[kind];
        const unlocked = isEraAtLeast(snap.era, bp.minEra);
        const woodCost = Math.round(bp.woodCost * snap.towerWoodMult);
        const goldCost = Math.round(bp.goldCost * snap.towerGoldMult);
        const canAfford = snap.wood >= woodCost && snap.gold >= goldCost;

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'ctx-item';
        btn.disabled = !unlocked || !canAfford || towerFull;

        const costHtml = unlocked
          ? `<span class="cost-wood">${woodCost}W</span><span class="cost-gold">${goldCost}G</span>`
          : `<span class="cost-lock">${ERA_CONFIG[bp.minEra].label}</span>`;

        btn.innerHTML = `
          <img class="ctx-icon" src="${bp.iconPath}" alt="${bp.name}">
          <div class="ctx-meta">
            <span class="ctx-name">${bp.name}</span>
            <span class="ctx-desc">${bp.shortDesc}</span>
            <div class="ctx-cost">${costHtml}</div>
          </div>
        `;

        btn.addEventListener('click', () => {
          battleScene.buildTower(kind, col, row);
        });
        ctxOptions.appendChild(btn);
      }

      // 0 A.D. Forward Barracks on Grass tiles inside territory
      if (terrainLabel.toLowerCase().includes('grass')) {
        const canAffordBarracks =
          snap.gold >= snap.barracksGoldCost && snap.wood >= snap.barracksWoodCost;
        const bBtn = document.createElement('button');
        bBtn.type = 'button';
        bBtn.className = 'ctx-item';
        bBtn.disabled = !canAffordBarracks;
        bBtn.innerHTML = `
          <img class="ctx-icon" src="assets/sprites/barracks.png" alt="Forward Barracks">
          <div class="ctx-meta">
            <span class="ctx-name">Forward Barracks</span>
            <span class="ctx-desc">Recruit units at the front</span>
            <div class="ctx-cost">
              <span class="cost-wood">${snap.barracksWoodCost}W</span>
              <span class="cost-gold">${snap.barracksGoldCost}G</span>
            </div>
          </div>
        `;
        bBtn.addEventListener('click', () => {
          battleScene.buildBarracks(col, row);
        });
        ctxOptions.appendChild(bBtn);
      }

      // Iron Age unique Great Wonder (1 per battle; hidden once built)
      if (showWonderOption) {
        const canAffordWonder =
          snap.gold >= snap.wonderGoldCost && snap.wood >= snap.wonderWoodCost;
        const wBtn = document.createElement('button');
        wBtn.type = 'button';
        wBtn.className = 'ctx-item wonder-item';
        wBtn.disabled = !canAffordWonder;
        wBtn.innerHTML = `
          <img class="ctx-icon" src="assets/sprites/great_wonder.png" alt="${snap.wonderName}">
          <div class="ctx-meta">
            <span class="ctx-name">${snap.wonderName}</span>
            <span class="ctx-desc">Wonder • HP ${WONDER_MAX_HP} • +${WONDER_HEAL_AMOUNT} HP/turn</span>
            <div class="ctx-cost">
              <span class="cost-wood">${snap.wonderWoodCost}W</span>
              <span class="cost-gold">${snap.wonderGoldCost}G</span>
            </div>
          </div>
        `;
        wBtn.addEventListener('click', () => {
          battleScene.buildWonder(col, row);
        });
        ctxOptions.appendChild(wBtn);
      }
    } else if (snap.activeMenu.type === 'barricade') {
      const { col, row } = snap.activeMenu;
      ctxTitle.textContent = 'ROAD FORTIFICATION — FIELD ENGINEERING';

      const canAfford = snap.wood >= snap.barricadeWoodCost;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ctx-item';
      btn.disabled = !canAfford;
      btn.innerHTML = `
        <img class="ctx-icon" src="assets/sprites/wooden_barricade.png" alt="Wooden Barricade">
        <div class="ctx-meta">
          <span class="ctx-name">Wooden Barricade</span>
          <span class="ctx-desc">HP ${snap.barricadeMaxHp} • Halts enemies on road</span>
          <div class="ctx-cost"><span class="cost-wood">${snap.barricadeWoodCost} WOOD</span></div>
        </div>
      `;
      btn.addEventListener('click', () => {
        battleScene.buildBarricade(col, row);
      });
      ctxOptions.appendChild(btn);
    } else if (snap.activeMenu.type === 'tower') {
      const m = snap.activeMenu;
      ctxTitle.textContent = `${m.name.toUpperCase()} LV${m.level} • ATK ${m.atk} • RNG ${m.range}${m.garrisonedUnitName ? ` • 🛡 ${m.garrisonedUnitName.toUpperCase()}` : ''}`;

      // 1. Upgrade Tower button (Lv 1 -> Lv 2 -> Lv 3)
      const upgBtn = document.createElement('button');
      upgBtn.type = 'button';
      upgBtn.className = 'ctx-item wonder-item';
      upgBtn.disabled = !m.canUpgrade;
      const bp = TOWER_BLUEPRINTS[m.kind];
      const nextLv = m.level + 1;
      upgBtn.innerHTML = `
        <img class="ctx-icon" src="${bp.iconPath}" alt="Upgrade ${m.name}">
        <div class="ctx-meta">
          <span class="ctx-name">${m.level >= 3 ? 'MAX LEVEL (LV3)' : `UPGRADE LV${nextLv}`}</span>
          <span class="ctx-desc">${m.level >= 3 ? 'Fully fortified' : `+35% ATK • +30 HP${nextLv === 3 ? ' • +1 RNG' : ''}`}</span>
          <div class="ctx-cost">${
            m.level >= 3
              ? '<span class="cost-gold">MAXED</span>'
              : `<span class="cost-wood">${m.upgradeWoodCost}W</span><span class="cost-gold">${m.upgradeGoldCost}G</span>`
          }</div>
        </div>
      `;
      upgBtn.addEventListener('click', () => {
        battleScene.upgradeTower(m.towerId);
      });
      ctxOptions.appendChild(upgBtn);

      // 2. Ungarrison button (if a unit is inside)
      if (m.garrisonedUnitName) {
        const ungarBtn = document.createElement('button');
        ungarBtn.type = 'button';
        ungarBtn.className = 'ctx-item';
        ungarBtn.disabled = !m.canUngarrison;
        ungarBtn.innerHTML = `
          <img class="ctx-icon" src="assets/sprites/hoplite.png" alt="Ungarrison">
          <div class="ctx-meta">
            <span class="ctx-name">UNGARRISON</span>
            <span class="ctx-desc">${m.canUngarrison ? `Deploy ${m.garrisonedUnitName} outside` : 'No empty adjacent tile'}</span>
            <div class="ctx-cost"><span class="cost-wood">🛡 +30% ATK ACTIVE</span></div>
          </div>
        `;
        ungarBtn.addEventListener('click', () => {
          battleScene.ungarrisonTower(m.towerId);
        });
        ctxOptions.appendChild(ungarBtn);
      }

      // 2b. Tower Target Priority toggle (Defenders of the Gates)
      const prioLabels: Record<string, string> = {
        closest: 'CLOSEST',
        lowest_hp: 'LOWEST HP',
        boss_siege: 'BOSS / AIR',
      };
      const prioBtn = document.createElement('button');
      prioBtn.type = 'button';
      prioBtn.className = 'ctx-item';
      prioBtn.innerHTML = `
        <img class="ctx-icon" src="assets/sprites/archer.png" alt="Target Priority">
        <div class="ctx-meta">
          <span class="ctx-name">TARGET: ${prioLabels[m.targetPriority] ?? 'CLOSEST'}</span>
          <span class="ctx-desc">Tap to switch fire priority</span>
          <div class="ctx-cost"><span class="cost-wood">FREE</span></div>
        </div>
      `;
      prioBtn.addEventListener('click', () => {
        battleScene.cycleTowerTargetPriority(m.towerId);
      });
      ctxOptions.appendChild(prioBtn);

      // 3. Sell Tower button (60% refund)
      const sellBtn = document.createElement('button');
      sellBtn.type = 'button';
      sellBtn.className = 'ctx-item';
      sellBtn.innerHTML = `
        <img class="ctx-icon" src="assets/sprites/relic_chest.png" alt="Sell Tower">
        <div class="ctx-meta">
          <span class="ctx-name">SELL TOWER</span>
          <span class="ctx-desc">Dismantle (60% refund)</span>
          <div class="ctx-cost"><span class="cost-gold">+${m.sellGoldRefund}G</span><span class="cost-wood">+${m.sellWoodRefund}W</span></div>
        </div>
      `;
      sellBtn.addEventListener('click', () => {
        battleScene.sellTower(m.towerId);
      });
      ctxOptions.appendChild(sellBtn);
    } else if (snap.activeMenu.type === 'barricade_upgrade') {
      const bm = snap.activeMenu;
      ctxTitle.textContent = `${bm.level >= 2 ? 'STONE GATE' : 'WOODEN BARRICADE'} — HP ${bm.hp}/${bm.maxHp}`;
      if (bm.level < 2) {
        const canAfford = snap.wood >= bm.upgradeWoodCost && snap.gold >= bm.upgradeGoldCost;
        const upBtn = document.createElement('button');
        upBtn.type = 'button';
        upBtn.className = 'ctx-item';
        upBtn.disabled = !canAfford;
        upBtn.innerHTML = `
          <img class="ctx-icon" src="assets/sprites/stone_gate.png" alt="Stone Gate">
          <div class="ctx-meta">
            <span class="ctx-name">UPGRADE → STONE GATE</span>
            <span class="ctx-desc">Fortify to 120 HP &amp; Full Heal</span>
            <div class="ctx-cost"><span class="cost-wood">${bm.upgradeWoodCost}W</span><span class="cost-gold">${bm.upgradeGoldCost}G</span></div>
          </div>
        `;
        upBtn.addEventListener('click', () => {
          battleScene.upgradeBarricade(bm.barricadeId);
        });
        ctxOptions.appendChild(upBtn);
      }
      const sellBtn = document.createElement('button');
      sellBtn.type = 'button';
      sellBtn.className = 'ctx-item';
      sellBtn.innerHTML = `
        <img class="ctx-icon" src="assets/sprites/wooden_barricade.png" alt="Sell Barricade">
        <div class="ctx-meta">
          <span class="ctx-name">DISMANTLE</span>
          <span class="ctx-desc">Remove roadblock (50% Wood)</span>
          <div class="ctx-cost"><span class="cost-wood">+${bm.sellWoodRefund}W</span></div>
        </div>
      `;
      sellBtn.addEventListener('click', () => {
        battleScene.sellBarricade(bm.barricadeId);
      });
      ctxOptions.appendChild(sellBtn);
    } else if (snap.activeMenu.type === 'recruit') {
      const srcName = snap.activeMenu.sourceName
        ? snap.activeMenu.sourceName.toUpperCase()
        : 'CITADEL';
      const popFull = snap.popUsed >= snap.popCap;
      ctxTitle.textContent = popFull
        ? `POPULATION FULL (${snap.popUsed}/${snap.popCap}) — CAPTURE VILLAGES/MILLS!`
        : snap.activeMenu.origin || snap.hasRecruitSpace
          ? `RECRUIT AT ${srcName} (POP ${snap.popUsed}/${snap.popCap})`
          : 'CITADEL — NO ADJACENT EMPTY TILE';

      // Ancient Empires Revive Commander option if Commander has fallen
      if (snap.commanderDead) {
        const revBtn = document.createElement('button');
        revBtn.type = 'button';
        revBtn.className = 'ctx-item wonder-item';
        revBtn.disabled = !snap.canReviveCommander;
        revBtn.innerHTML = `
          <img class="ctx-icon" src="assets/sprites/${PLAYER_FACTIONS[snap.playerFaction].commanderTextureKey}.png" alt="Revive Commander">
          <div class="ctx-meta">
            <span class="ctx-name">REVIVE ${PLAYER_FACTIONS[snap.playerFaction].commanderName.toUpperCase()}</span>
            <span class="ctx-desc">Restores Commander &amp; Aura</span>
            <div class="ctx-cost"><span class="cost-gold">${snap.reviveCommanderCost}G</span></div>
          </div>
        `;
        revBtn.addEventListener('click', () => {
          battleScene.reviveCommander();
        });
        ctxOptions.appendChild(revBtn);
      }

      for (const kind of RECRUITABLE_UNIT_ORDER) {
        if (recruitCategoryFilter !== 'all' && getUnitCategory(kind) !== recruitCategoryFilter) continue;
        const bp = PLAYER_UNIT_BLUEPRINTS[kind];
        const effectiveMinEra =
          snap.playerFaction === 'nusantara' && kind === 'war_elephant' ? 'classical' : bp.minEra;
        const effectiveCost =
          snap.playerFaction === 'nusantara' && kind === 'war_elephant' ? 85 : bp.cost;
        const effectiveWood = bp.woodCost ?? 0;
        const unlocked = isEraAtLeast(snap.era, effectiveMinEra);
        const canAfford = snap.gold >= effectiveCost && snap.wood >= effectiveWood;
        const persiaBoost =
          snap.playerFaction === 'persia' && (kind === 'archer' || kind === 'cavalry');
        const desc = persiaBoost
          ? `${bp.shortDesc} • MOV ${bp.moveRange + 1}`
          : bp.shortDesc;

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'ctx-item';
        btn.disabled = !unlocked || !canAfford || !snap.hasRecruitSpace || popFull;

        const costHtml = unlocked
          ? `<span class="cost-gold">${effectiveCost}G</span>${effectiveWood > 0 ? `<span class="cost-wood">${effectiveWood}W</span>` : ''}`
          : `<span class="cost-lock">${ERA_CONFIG[effectiveMinEra].label}</span>`;
        const unitLabel = getFactionUnitName(kind, snap.playerFaction);
        const texKey = getFactionUnitTextureKey(kind, snap.playerFaction);

        btn.innerHTML = `
          <img class="ctx-icon" src="assets/sprites/${texKey}.png" alt="${unitLabel}">
          <div class="ctx-meta">
            <span class="ctx-name">${unitLabel}</span>
            <span class="ctx-desc">${desc}</span>
            <div class="ctx-cost">${costHtml}</div>
          </div>
        `;

        btn.addEventListener('click', () => {
          battleScene.recruitUnit(kind);
        });
        ctxOptions.appendChild(btn);
      }

      // Citadel Fortify option when damaged (Market Trade now has its own dedicated ⚖ button!)
      if (!snap.activeMenu.origin && snap.citadelHp < snap.citadelMaxHp) {
        const fortBtn = document.createElement('button');
        fortBtn.type = 'button';
        fortBtn.className = 'ctx-item';
        fortBtn.disabled = snap.wood < 45;
        fortBtn.innerHTML = `
          <img class="ctx-icon" src="assets/sprites/citadel.png" alt="Fortify">
          <div class="ctx-meta">
            <span class="ctx-name">FORTIFY CITADEL</span>
            <span class="ctx-desc">Restore +25 Citadel HP</span>
            <div class="ctx-cost"><span class="cost-wood">45W</span></div>
          </div>
        `;
        fortBtn.addEventListener('click', () => {
          battleScene.fortifyCitadelWithWood();
        });
        ctxOptions.appendChild(fortBtn);
      }
    }
  }

  function syncHud(snap: HudSnapshot): void {
    const playing = snap.screen === 'playing';
    const wasHudHidden = hudLayer.classList.contains('hud-hidden');
    hudLayer.classList.toggle('hud-hidden', !playing);
    titleOverlay.classList.toggle('hud-hidden', snap.screen !== 'title');
    if (playing) {
      campaignOverlay.classList.add('hud-hidden');
      legendsOverlay.classList.add('hud-hidden');
      if (wasHudHidden) {
        requestAnimationFrame(() => battleScene.requestRelayout());
      }
    }
    if (playing || snap.screen === 'title') {
      endOverlay.classList.add('hud-hidden');
    }

    // Title screen setup & Continue Battle CTA
    if (snap.screen === 'title') {
      syncSetupSelectionUI(snap);
      const showContinue = snap.hasSavedBattle;
      btnContinue.classList.toggle('hud-hidden', !showContinue);
      btnContinue.disabled = !sceneReady || !showContinue;
      savedBattleMeta.classList.toggle('hud-hidden', !showContinue || !snap.savedBattleSummary);
      if (showContinue && snap.savedBattleSummary) {
        savedBattleMeta.textContent = `Saved: ${snap.savedBattleSummary}`;
      }
    }

    // Top HUD Faction Badge
    if (snap.playerFaction !== lastFactionBadgeId) {
      lastFactionBadgeId = snap.playerFaction;
      const fac = PLAYER_FACTIONS[snap.playerFaction];
      hudFactionBadge.style.backgroundColor = fac.primaryHex;
      hudFactionBadge.style.borderColor = fac.secondaryHex;
      hudFactionBadge.title = `${fac.name}: ${fac.passiveShort}`;
      hudFactionEmblem.style.backgroundColor = fac.secondaryHex;
      hudFactionName.textContent = fac.shortTag;
    }

    hudTurn.textContent = String(snap.turn);
    hudWave.textContent = snap.endlessMode ? `${snap.wave} ∞` : `${snap.wave}/${snap.maxWaves}`;

    if (snap.nextWavePreview) {
      const nw = snap.nextWavePreview;
      const isCompact = window.innerWidth <= 520;
      const nwSig = `${nw.waveNum}:${nw.label}:${nw.isBoss}:${nw.isCurrentFinal ?? false}:${isCompact}`;
      if (nwSig !== lastNextWaveSig) {
        lastNextWaveSig = nwSig;
        hudNextWaveIcon.src = nw.iconPath;
        hudNextWaveIcon.alt = nw.label;
        if (isCompact) {
          hudNextWaveText.textContent = nw.isBoss
            ? `W${nw.waveNum} BOSS`
            : `W${nw.waveNum}`;
        } else {
          hudNextWaveText.textContent = nw.isCurrentFinal
            ? `Final: W${nw.waveNum} - ${nw.label}`
            : `Next: W${nw.waveNum} - ${nw.label}`;
        }
        hudNextWave.title = nw.isCurrentFinal
          ? `Final Wave: W${nw.waveNum} - ${nw.label}`
          : `Next Wave: W${nw.waveNum} - ${nw.label}`;
        hudNextWave.classList.toggle('boss-next', nw.isBoss);
      }
    }

    // Dynamic Biome Weather Badge (Rain / Sandstorm / Blizzard / Ashfall)
    const wSig = `${snap.weather}:${snap.weatherLabel}:${snap.nextWeatherIn}`;
    if (wSig !== lastWeatherSig) {
      lastWeatherSig = wSig;
      const isStorm = snap.weather === 'rain';
      hudWeather.classList.toggle('rain', isStorm);
      hudWeatherIcon.innerHTML = isStorm ? WEATHER_ICON_RAIN_SVG : WEATHER_ICON_SUN_SVG;
      hudWeatherText.textContent = snap.weatherLabel;
      hudWeather.title = isStorm
        ? `${snap.weatherLabel} (changes in ${snap.nextWeatherIn}T): Ranged & Towers -1 Range (min 1), Melee +15% Attack`
        : `Clear Skies (changes in ${snap.nextWeatherIn}T): Normal combat conditions`;
    }

    // Off-Screen Enemy Threat Alert
    const showThreat = snap.screen === 'playing' && snap.offscreenEnemyCount > 0 && snap.offscreenEnemyDir !== null;
    threatAlert.classList.toggle('hud-hidden', !showThreat);
    if (showThreat) {
      const arrow =
        snap.offscreenEnemyDir === 'N'
          ? '▲'
          : snap.offscreenEnemyDir === 'S'
            ? '▼'
            : snap.offscreenEnemyDir === 'W'
              ? '◀'
              : '▶';
      threatAlert.textContent = `⚠ ${snap.offscreenEnemyCount} ENEM${snap.offscreenEnemyCount > 1 ? 'IES' : 'Y'} ${arrow}`;
    }

    // First-Time 3-Step Tutorial Hint
    const showTut = snap.screen === 'playing' && snap.tutorialStep > 0;
    tutorialHint.classList.toggle('hud-hidden', !showTut);
    if (showTut) {
      tutorialText.textContent =
        snap.tutorialStep === 1
          ? '1/3: Tap Hoplite & tap a blue tile to move.'
          : snap.tutorialStep === 2
            ? '2/3: Tap empty grass inside your border to build a Tower.'
            : '3/3: Tap END TURN to fire Towers & advance the battle!';
    }

    const isCompactHud = window.innerWidth <= 520;
    hudHp.textContent = isCompactHud
      ? `${snap.citadelHp}`
      : `${snap.citadelHp}/${snap.citadelMaxHp}`;
    const showFort = snap.gameMode === 'conquest' && snap.enemyFortressMaxHp > 0;
    hudFortressStat.classList.toggle('hud-hidden', !showFort);
    if (showFort) {
      hudFortressHp.textContent = `${snap.enemyFortressHp}`;
    }
    const hpPct = Math.max(0, Math.min(100, (snap.citadelHp / snap.citadelMaxHp) * 100));
    hudHpBar.style.width = `${hpPct}%`;
    hudHpBar.style.backgroundColor = hpPct > 35 ? '#4caf50' : '#e53935';
    hudGold.textContent = String(snap.gold);
    hudWood.textContent = String(snap.wood);
    hudPop.textContent = `${snap.popUsed}/${snap.popCap}`;
    hudPop.style.color = snap.popUsed >= snap.popCap ? '#fca5a5' : '#93c5fd';
    hudEra.textContent = isCompactHud
      ? snap.eraLabel.replace(/\s+Age$/i, '')
      : snap.eraLabel;

    if (snap.phase === 'player') {
      hudPhase.textContent = 'PLAYER';
      hudPhase.classList.remove('enemy');
    } else if (snap.phase === 'transition') {
      hudPhase.textContent = 'TOWERS';
      hudPhase.classList.remove('enemy');
    } else {
      hudPhase.textContent = 'ENEMY';
      hudPhase.classList.add('enemy');
    }

    if (snap.infoTitle !== lastInfoTitle) {
      lastInfoTitle = snap.infoTitle;
      infoTitleEl.textContent = snap.infoTitle;
    }
    if (snap.infoSub !== lastInfoSub) {
      lastInfoSub = snap.infoSub;
      infoSubEl.textContent = snap.infoSub;
    }

    // Hoplite Repair contextual button
    btnRepair.classList.toggle('hud-hidden', !snap.showRepairBtn);
    if (snap.showRepairBtn) {
      btnRepair.textContent = `REPAIR (${REPAIR_WOOD_COST}W)`;
      btnRepair.title = `Repair ${snap.repairTargetLabel} (+25 HP for ${REPAIR_WOOD_COST} Wood)`;
      btnRepair.disabled = !snap.canAffordRepair;
    }

    // Sapper Spike Trap contextual button
    btnTrap.classList.toggle('hud-hidden', !snap.showTrapBtn);
    if (snap.showTrapBtn) {
      btnTrap.textContent = snap.trapPlacementMode
        ? 'CANCEL TRAP'
        : `SPIKE TRAP (${snap.trapWoodCost}W)`;
      btnTrap.classList.toggle('active', snap.trapPlacementMode);
      btnTrap.title = `Place a hidden Spike Trap on an adjacent road tile (${snap.trapWoodCost} Wood)`;
      btnTrap.disabled = !snap.canAffordTrap && !snap.trapPlacementMode;
    }

    // 0 A.D. Phalanx, Sorceress Raise Skeleton, Sapper Bridge Sabotage, Garrison buttons
    btnPhalanx.classList.toggle('hud-hidden', !snap.showPhalanxBtn);
    if (snap.showPhalanxBtn) {
      btnPhalanx.classList.toggle('active', snap.isSelectedInPhalanx);
      btnPhalanx.textContent = snap.isSelectedInPhalanx ? '🛡 PHALANX ON' : '🛡 PHALANX';
    }
    btnRaise.classList.toggle('hud-hidden', !snap.showRaiseSkeletonBtn);
    btnSabotage.classList.toggle('hud-hidden', !snap.showSabotageBtn);
    if (snap.showSabotageBtn) {
      btnSabotage.textContent = '💣 BRIDGE (15W)';
      btnSabotage.disabled = !snap.canAffordSabotage;
    }

    // 0 A.D. Garrison contextual button
    btnGarrison.classList.toggle('hud-hidden', !snap.showGarrisonBtn);
    if (snap.showGarrisonBtn) {
      btnGarrison.textContent = '🛡 GARRISON';
      btnGarrison.title = `Garrison unit inside ${snap.garrisonTargetLabel} (+30% ATK, +1 extra shot, +10 HP/turn)`;
      btnGarrison.disabled = false;
    }

    // Commander Active Skill button (unique per faction!)
    btnRally.classList.toggle('hud-hidden', !snap.showRallyBtn);
    if (snap.showRallyBtn) {
      btnRally.textContent =
        snap.rallyCryCooldown > 0
          ? `${snap.commanderSkillName} (${snap.rallyCryCooldown}T)`
          : `★ ${snap.commanderSkillName}`;
      btnRally.title =
        snap.rallyCryCooldown > 0
          ? `${snap.commanderSkillName} recharging (${snap.rallyCryCooldown} turns left)`
          : snap.commanderSkillDesc;
      btnRally.disabled = !snap.canUseRally;
    }

    // Early Next Wave (+15G Bonus) button
    btnCallWave.classList.toggle('hud-hidden', !snap.canCallNextWave);

    // Top HUD Advance Era button
    if (snap.nextEra) {
      btnAdvanceEra.textContent = isCompactHud
        ? `↑ ERA ${snap.nextEra.goldCost}/${snap.nextEra.woodCost}`
        : `${snap.nextEra.shortLabel} (${snap.nextEra.goldCost}G ${snap.nextEra.woodCost}W)`;
      btnAdvanceEra.title = `Advance to ${snap.nextEra.shortLabel} (${snap.nextEra.goldCost} Gold, ${snap.nextEra.woodCost} Wood)`;
      btnAdvanceEra.disabled = !snap.canAdvanceEra;
    } else {
      btnAdvanceEra.textContent = isCompactHud ? 'MAX' : 'IRON AGE (MAX)';
      btnAdvanceEra.disabled = true;
    }

    // Field Outpost contextual button
    const btnOutpost = document.getElementById('btn-outpost') as HTMLButtonElement | null;
    if (btnOutpost) {
      btnOutpost.classList.toggle('hud-hidden', !snap.showOutpostBtn);
      if (snap.showOutpostBtn) {
        btnOutpost.textContent = `🏕 OUTPOST (${snap.outpostWoodCost}W)`;
        btnOutpost.disabled = !snap.canAffordOutpost;
      }
    }

    // Sync Market Trade Modal balances & button states
    const mktGoldEl = document.getElementById('market-gold-val');
    const mktWoodEl = document.getElementById('market-wood-val');
    const btnW2G = document.getElementById('btn-trade-w2g') as HTMLButtonElement | null;
    const btnG2W = document.getElementById('btn-trade-g2w') as HTMLButtonElement | null;
    if (mktGoldEl) mktGoldEl.textContent = String(snap.gold);
    if (mktWoodEl) mktWoodEl.textContent = String(snap.wood);
    if (btnW2G) btnW2G.disabled = snap.phase !== 'player' || snap.wood < 40;
    if (btnG2W) btnG2W.disabled = snap.phase !== 'player' || snap.gold < 40;
    const btnDecRally = document.getElementById('btn-decree-rally') as HTMLButtonElement | null;
    const btnDecRepair = document.getElementById('btn-decree-repair') as HTMLButtonElement | null;
    const btnDecBarrage = document.getElementById('btn-decree-barrage') as HTMLButtonElement | null;
    if (btnDecRally) btnDecRally.disabled = snap.phase !== 'player' || snap.gold < 80;
    if (btnDecRepair) btnDecRepair.disabled = snap.phase !== 'player' || snap.wood < 70;
    if (btnDecBarrage) btnDecBarrage.disabled = snap.phase !== 'player' || snap.gold < 100 || snap.wood < 60;

    // Sync Settings & Pause toggles
    const syncToggle = (id: string, on: boolean) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.textContent = on ? 'ON' : 'OFF';
      el.classList.toggle('active', on);
    };
    syncToggle('btn-set-music', snap.musicEnabled);
    syncToggle('btn-set-sfx', snap.sfxEnabled);
    syncToggle('btn-set-fog', snap.fogOfWar);
    syncToggle('btn-set-daynight', snap.dayNightEnabled);
    syncToggle('btn-set-haptics', snap.hapticsEnabled);
    syncToggle('btn-set-grid', snap.showGrid);
    syncToggle('btn-pause-haptics', snap.hapticsEnabled);
    syncToggle('btn-pause-grid', snap.showGrid);
    syncToggle('btn-pause-daynight', snap.dayNightEnabled);
    syncToggle('btn-set-battery', snap.batterySaver);
    syncToggle('btn-pause-battery', snap.batterySaver);
    syncToggle('btn-set-anims', snap.unitAnimationsEnabled);
    syncToggle('btn-pause-anims', snap.unitAnimationsEnabled);
    const dangerBtn = document.getElementById('btn-danger-toggle');
    if (dangerBtn) {
      dangerBtn.style.background = snap.dangerZoneEnabled ? '#7f1d1d' : '';
      dangerBtn.style.boxShadow = snap.dangerZoneEnabled ? '0 0 8px rgba(248, 113, 113, 0.7)' : '';
    }
    const logBox = document.getElementById('pause-combat-log');
    if (logBox) {
      logBox.innerHTML =
        snap.combatLog.length > 0
          ? snap.combatLog.map((l) => `<div>• ${l}</div>`).join('')
          : 'No battle events yet.';
    }

    // Branching Unit Promotion Modal
    const promoOverlay = document.getElementById('promotion-overlay');
    const promoTitle = document.getElementById('promo-title');
    const promoOptions = document.getElementById('promo-options');
    if (promoOverlay && promoTitle && promoOptions) {
      if (snap.pendingPromotion && snap.screen === 'playing') {
        const pp = snap.pendingPromotion;
        if (promoOverlay.dataset.unitId !== pp.unitId) {
          promoOverlay.dataset.unitId = pp.unitId;
          promoTitle.textContent = `★ ${pp.unitName.toUpperCase()} PROMOTION`;
          promoOptions.innerHTML = '';
          for (const opt of [pp.pathA, pp.pathB]) {
            const card = document.createElement('button');
            card.type = 'button';
            card.className = 'doctrine-option';
            card.innerHTML = `
              <span class="doctrine-tag">PATH ${opt.id}</span>
              <span class="doctrine-name">${opt.title}</span>
              <span class="doctrine-desc">${opt.desc}</span>
            `;
            card.addEventListener('click', () => {
              battleScene.choosePromotion(pp.unitId, opt.id);
            });
            promoOptions.appendChild(card);
          }
        }
        promoOverlay.classList.remove('hud-hidden');
      } else {
        promoOverlay.dataset.unitId = '';
        promoOverlay.classList.add('hud-hidden');
      }
    }

    // Thumb-Zone Bottom Bar buttons
    const modalOpen =
      snap.pendingDoctrineEra !== null ||
      snap.pendingBonusCards !== null ||
      snap.pendingRuinDiscovery !== null ||
      snap.pendingPromotion !== null;
    const canAct = snap.phase === 'player' && !modalOpen;
    btnUndo.disabled = !snap.canUndo;
    btnNextUnit.disabled = !canAct || snap.idleUnitCount === 0;
    btnNextUnit.textContent = snap.idleUnitCount > 0 ? `NEXT (${snap.idleUnitCount})` : 'NEXT UNIT';
    btnSpeed.textContent = snap.enemySpeed === 2 ? '2x' : '1x';
    btnSpeed.classList.toggle('speed-2x', snap.enemySpeed === 2);
    btnSpeed.setAttribute('aria-pressed', snap.enemySpeed === 2 ? 'true' : 'false');
    btnEndTurn.disabled = !canAct;
    lastIdleUnitCount = snap.idleUnitCount;
    if (snap.idleUnitCount === 0 || !canAct) {
      endTurnArmedUntil = 0;
      btnEndTurn.textContent = 'END TURN';
    }

    renderContextMenu(snap);
    renderDoctrineModal(snap);
    renderBonusCardModal(snap);
    renderRuinModal(snap);
    updateAudioButtons();
  }

  gameEvents.on('scene-ready', () => {
    sceneReady = true;
    btnStart.disabled = false;
    btnStart.textContent = 'START BATTLE';
    const hasSave = battleScene.hasSavedBattle();
    btnContinue.classList.toggle('hud-hidden', !hasSave);
    btnContinue.disabled = !hasSave;
    void hydrateProgressionFromPlatform().then(() => {
      battleScene.refreshHud();
    });
  });

  gameEvents.on('hud-update', (snap: HudSnapshot) => {
    syncHud(snap);
  });

  gameEvents.on('banner', (payload: string | { text: string; kind?: 'wave' | 'era' | 'boss' }) => {
    if (typeof payload === 'string') {
      showBanner(payload, 'wave');
    } else {
      showBanner(payload.text, payload.kind ?? 'wave');
    }
  });

  let turnBannerTimer: number | null = null;
  gameEvents.on('turn-banner', (payload: { kind: 'player' | 'enemy'; text: string }) => {
    const el = document.getElementById('turn-banner');
    if (!el) return;
    el.textContent = payload.text;
    el.classList.remove('turn-player', 'turn-enemy', 'visible');
    el.classList.add(payload.kind === 'enemy' ? 'turn-enemy' : 'turn-player', 'visible');
    if (turnBannerTimer !== null) window.clearTimeout(turnBannerTimer);
    turnBannerTimer = window.setTimeout(() => {
      el.classList.remove('visible');
    }, 680);
  });

  gameEvents.on('commander-callout', (payload: CommanderCalloutPayload) => {
    showCommanderCallout(payload);
  });

  gameEvents.on(
    'achievement-unlocked',
    (data: { id: AchievementId; name: string; reward: number; iconPath: string }) => {
      showAchievementToast(data.name, data.reward, data.iconPath);
    }
  );

  gameEvents.on(
    'game-end',
    (data: {
      victory: boolean;
      wave: number;
      maxWaves?: number;
      campaignStage?: number | null;
      starsEarned?: number;
      unlockedNextStage?: boolean;
      medalsEarned?: number;
      unlockedAchievements?: AchievementId[];
      endlessMode?: boolean;
      bestWave?: number;
      kills: number;
      turn: number;
      citadelHp: number;
      citadelMaxHp?: number;
      eraLabel?: string;
      mvpUnit?: { name: string; iconPath: string; kills: number; veterancy: number } | null;
      towersBuilt?: number;
      totalDamageDealt?: number;
      unitsLost?: number;
      totalGoldEarned?: number;
      villagesCaptured?: number;
      canRetryWave?: boolean;
    }) => {
      const maxW = data.maxWaves ?? 10;
      const stageNum = data.campaignStage ?? null;
      const stars = data.starsEarned ?? 0;
      pendingNextCampaignStage =
        data.victory && stageNum !== null && stageNum < CAMPAIGN_STAGES.length ? stageNum + 1 : null;

      endOverlay.classList.remove('hud-hidden');
      if (data.victory) {
        endTitle.textContent = stageNum ? `STAGE ${stageNum} CLEARED!` : 'VICTORY!';
        endSubtitle.textContent = stageNum
          ? `All ${maxW} waves repelled! ${pendingNextCampaignStage ? `Stage ${pendingNextCampaignStage} unlocked!` : 'Campaign conquered!'}`
          : `All ${maxW} waves repelled. Ready for Endless Mode?`;
        if (stageNum && stars > 0) {
          endStars.innerHTML = formatStarHtml(stars);
          endStars.classList.remove('hud-hidden');
        } else {
          endStars.classList.add('hud-hidden');
        }
        btnNextStage.classList.toggle('hud-hidden', pendingNextCampaignStage === null);
        if (pendingNextCampaignStage !== null) {
          const nextCfg = CAMPAIGN_STAGES.find((s) => s.stage === pendingNextCampaignStage);
          btnNextStage.textContent = nextCfg
            ? `STAGE ${nextCfg.stage}: ${nextCfg.name.toUpperCase()}`
            : `NEXT STAGE`;
        }
        btnEndless.classList.remove('hud-hidden');
        btnRestart.classList.add('hud-hidden');
      } else {
        endTitle.textContent = 'GAME OVER';
        endStars.classList.add('hud-hidden');
        endSubtitle.textContent = data.endlessMode
          ? `The Citadel fell on Endless Wave ${data.wave}.`
          : 'The Citadel has fallen to the invaders.';
        btnNextStage.classList.add('hud-hidden');
        btnEndless.classList.add('hud-hidden');
        btnRestart.classList.remove('hud-hidden');
        btnRestart.textContent = 'PLAY AGAIN';
      }

      const medals = data.medalsEarned ?? 0;
      endMedals.textContent = `+${medals} MEDALS EARNED`;

      if (data.mvpUnit) {
        const stars = data.mvpUnit.veterancy === 2 ? ' ★★' : data.mvpUnit.veterancy === 1 ? ' ★' : '';
        endMvpIcon.src = data.mvpUnit.iconPath;
        endMvpName.textContent = `${data.mvpUnit.name}${stars}`;
        endMvpSub.textContent = `${data.mvpUnit.kills} Kills • ${data.towersBuilt ?? 0} Towers Built`;
        endMvpCard.classList.remove('hud-hidden');
      } else {
        endMvpCard.classList.add('hud-hidden');
      }

      const unlockedIds = data.unlockedAchievements ?? [];
      if (unlockedIds.length > 0) {
        const names = unlockedIds.map((id) => ACHIEVEMENTS[id]?.name ?? id).join(', ');
        endAchievements.textContent = `Milestones Unlocked: ${names}`;
        endAchievements.classList.remove('hud-hidden');
      } else {
        endAchievements.classList.add('hud-hidden');
      }

      statWaves.textContent = data.endlessMode ? `${data.wave} (∞)` : `${data.wave}/${maxW}`;
      statKills.textContent = String(data.kills);
      statEra.textContent = data.eraLabel ?? 'Bronze Age';
      statBestWave.textContent = String(data.bestWave ?? data.wave);
      const statDmg = document.getElementById('stat-dmg');
      const statLost = document.getElementById('stat-lost');
      const statGold = document.getElementById('stat-gold');
      const statVil = document.getElementById('stat-villages');
      if (statDmg) statDmg.textContent = String(data.totalDamageDealt ?? 0);
      if (statLost) statLost.textContent = String(data.unitsLost ?? 0);
      if (statGold) statGold.textContent = String(data.totalGoldEarned ?? 0);
      if (statVil) statVil.textContent = String(data.villagesCaptured ?? 0);
      const btnRetryWave = document.getElementById('btn-retry-wave');
      if (btnRetryWave) {
        btnRetryWave.classList.toggle('hud-hidden', data.victory || !data.canRetryWave);
      }
    }
  );

  // Wire up controls
  btnQuickBattle.addEventListener('click', () => {
    gameAudio.unlockAudio();
    gameAudio.playSfx('select', 0.85);
    battleScene.startNewGame();
  });

  btnEndlessStart.addEventListener('click', () => {
    gameAudio.unlockAudio();
    gameAudio.playSfx('select', 0.85);
    battleScene.startEndlessBattle();
  });

  btnOpenSkirmish.addEventListener('click', () => {
    gameAudio.unlockAudio();
    gameAudio.playSfx('select', 0.85);
    skirmishOverlay.classList.remove('hud-hidden');
  });

  btnSaveHistory.addEventListener('click', () => {
    gameAudio.unlockAudio();
    gameAudio.playSfx('select', 0.85);
    savesOverlay.classList.remove('hud-hidden');
  });

  btnSavesClose.addEventListener('click', () => {
    gameAudio.playSfx('select', 0.75);
    savesOverlay.classList.add('hud-hidden');
  });

  btnSkirmishBack.addEventListener('click', () => {
    gameAudio.playSfx('select', 0.75);
    skirmishOverlay.classList.add('hud-hidden');
  });

  btnStart.addEventListener('click', () => {
    if (btnStart.disabled) return;
    skirmishOverlay.classList.add('hud-hidden');
    battleScene.startNewGame();
  });

  // Illustrated Tactical Codex
  let codexTab: 'units' | 'enemies' | 'tactics' = 'units';
  const renderCodex = (): void => {
    codexTabUnits.classList.toggle('active', codexTab === 'units');
    codexTabEnemies.classList.toggle('active', codexTab === 'enemies');
    codexTabTactics.classList.toggle('active', codexTab === 'tactics');
    codexContent.innerHTML = '';

    if (codexTab === 'units') {
      const order: PlayerUnitKind[] = ['commander', ...RECRUITABLE_UNIT_ORDER, 'skeleton'];
      for (const k of order) {
        const bp = PLAYER_UNIT_BLUEPRINTS[k];
        const costTag =
          bp.cost > 0
            ? `(${bp.cost}G${bp.woodCost ? ` ${bp.woodCost}W` : ''})`
            : '(Special)';
        const row = document.createElement('div');
        row.className = 'codex-item';
        row.innerHTML = `
          <img class="codex-icon" src="${bp.iconPath}" alt="${bp.name}">
          <div>
            <div class="codex-title">${bp.name} ${costTag}</div>
            <div class="codex-desc">${bp.shortDesc} • MOV ${bp.moveRange} • RNG ${bp.attackRange}</div>
            ${bp.lore ? `<div class="codex-lore">"${bp.lore}"</div>` : ''}
            ${bp.counterHint ? `<div class="codex-counter">${bp.counterHint}</div>` : ''}
          </div>
        `;
        codexContent.appendChild(row);
      }
    } else if (codexTab === 'enemies') {
      for (const [, e] of Object.entries(ENEMY_BASE_STATS)) {
        const row = document.createElement('div');
        row.className = 'codex-item';
        row.innerHTML = `
          <img class="codex-icon" src="assets/sprites/${e.textureKey}.png" alt="${e.name}">
          <div>
            <div class="codex-title">${e.name}${e.isBoss ? ' [BOSS]' : ''}${e.isFlying ? ' [FLYING]' : ''}</div>
            <div class="codex-desc">HP ${e.maxHp} • ATK ${e.atk} • MOV ${e.moveRange} • Reward +${e.goldReward}G</div>
          </div>
        `;
        codexContent.appendChild(row);
      }
      for (const [, t] of Object.entries(TOWER_BLUEPRINTS)) {
        const row = document.createElement('div');
        row.className = 'codex-item';
        row.innerHTML = `
          <img class="codex-icon" src="${t.iconPath}" alt="${t.name}">
          <div>
            <div class="codex-title">${t.name} (${t.woodCost}W ${t.goldCost}G)</div>
            <div class="codex-desc">${t.shortDesc} • Upgradeable Lv 1→3 • Pushes Territory +2</div>
          </div>
        `;
        codexContent.appendChild(row);
      }
    } else {
      const tips = [
        { icon: 'assets/sprites/hoplite.png', title: 'Flanking (+25%) & Counter-Attack (40%)', desc: 'Surround enemies with 2+ allies for +25% damage. Surviving melee enemies counter-attack melee strikes.' },
        { icon: 'assets/sprites/cavalry.png', title: 'Cavalry Charge (+35%) & Phalanx (+35% DEF)', desc: 'Cavalry moving 2+ tiles gains +35% Charge ATK. Hoplites can toggle Shield Wall Phalanx.' },
        { icon: 'assets/sprites/sky_raider.png', title: 'Anti-Air (+40% vs Sky Raiders)', desc: 'Flying Sky Raiders ignore rivers & barricades. Archers, Sorceress, Watchtowers & Ballistas deal +40% Anti-Air damage.' },
        { icon: 'assets/sprites/watchtower.png', title: 'Garrisoning & Territory Push (0 A.D.)', desc: 'Garrison infantry/archers inside Towers for +30% ATK, +1 extra shot, & +10 HP/turn. Towers expand borders +2 tiles.' },
        { icon: 'assets/sprites/sorceress.png', title: 'Tombstones & Skeletons (Ancient Empires)', desc: 'Fallen units leave Tombstones for 2 turns. Sorceress raises them into allied Skeleton warriors!' },
        { icon: 'assets/sprites/lumber_mill.png', title: 'Lumber Mills, Gold Mines & Idle Rest', desc: 'Capture Mills (+15W/turn) & Mines (+15G/turn). Standing units heal +15 HP; resting units heal +8 HP.' },
      ];
      for (const tip of tips) {
        const row = document.createElement('div');
        row.className = 'codex-item';
        row.innerHTML = `
          <img class="codex-icon" src="${tip.icon}" alt="${tip.title}">
          <div>
            <div class="codex-title">${tip.title}</div>
            <div class="codex-desc">${tip.desc}</div>
          </div>
        `;
        codexContent.appendChild(row);
      }
    }
  };

  const openCodex = () => {
    gameAudio.unlockAudio();
    gameAudio.playSfx('select', 0.85);
    renderCodex();
    codexOverlay.classList.remove('hud-hidden');
  };

  btnCodex.addEventListener('click', openCodex);
  btnPauseCodex.addEventListener('click', () => {
    pauseOverlay.classList.add('hud-hidden');
    openCodex();
  });
  btnCodexClose.addEventListener('click', () => {
    gameAudio.playSfx('select', 0.75);
    codexOverlay.classList.add('hud-hidden');
  });
  codexTabUnits.addEventListener('click', () => { codexTab = 'units'; renderCodex(); });
  codexTabEnemies.addEventListener('click', () => { codexTab = 'enemies'; renderCodex(); });
  codexTabTactics.addEventListener('click', () => { codexTab = 'tactics'; renderCodex(); });

  threatAlert.addEventListener('click', () => {
    battleScene.jumpToOffscreenEnemy();
  });

  tutorialDismiss.addEventListener('click', () => {
    battleScene.dismissTutorial();
  });

  btnContinue.addEventListener('click', () => {
    if (btnContinue.disabled) return;
    battleScene.continueSavedBattle();
  });

  btnCampaign.addEventListener('click', () => {
    gameAudio.unlockAudio();
    gameAudio.playSfx('select', 0.85);
    renderCampaignModal();
    campaignOverlay.classList.remove('hud-hidden');
  });

  btnCampaignClose.addEventListener('click', () => {
    gameAudio.playSfx('select', 0.7);
    campaignOverlay.classList.add('hud-hidden');
  });

  btnLegends.addEventListener('click', () => {
    gameAudio.unlockAudio();
    gameAudio.playSfx('select', 0.85);
    renderLegendsModal();
    legendsOverlay.classList.remove('hud-hidden');
  });

  btnLegendsClose.addEventListener('click', () => {
    gameAudio.playSfx('select', 0.7);
    legendsOverlay.classList.add('hud-hidden');
  });

  tabUpgrades.addEventListener('click', () => {
    gameAudio.playSfx('select', 0.75);
    legendsActiveTab = 'upgrades';
    renderLegendsModal();
  });

  tabAchievements.addEventListener('click', () => {
    gameAudio.playSfx('select', 0.75);
    legendsActiveTab = 'achievements';
    renderLegendsModal();
  });

  btnNextStage.addEventListener('click', () => {
    if (pendingNextCampaignStage !== null) {
      battleScene.startCampaignStage(pendingNextCampaignStage);
    }
  });

  btnEndless.addEventListener('click', () => {
    battleScene.continueEndlessMode();
  });

  btnRestart.addEventListener('click', () => {
    battleScene.restartGame();
  });

  btnMainMenu.addEventListener('click', () => {
    battleScene.returnToTitle();
  });

  btnRepair.addEventListener('click', () => {
    battleScene.repairSelected();
  });

  btnTrap.addEventListener('click', () => {
    battleScene.toggleTrapPlacement();
  });

  btnGarrison.addEventListener('click', () => {
    battleScene.garrisonSelectedUnit();
  });

  btnPhalanx.addEventListener('click', () => {
    battleScene.togglePhalanx();
  });

  btnRaise.addEventListener('click', () => {
    battleScene.raiseSkeletonFromTombstone();
  });

  btnSabotage.addEventListener('click', () => {
    battleScene.sabotageAdjacentBridge();
  });

  // Android Hardware Back-Button Handler: close any open modal before exiting!
  void CapApp.addListener('backButton', () => {
    const modalIds = [
      'market-overlay',
      'settings-overlay',
      'hotseat-overlay',
      'map-studio-overlay',
      'codex-overlay',
      'saves-overlay',
      'skirmish-overlay',
      'campaign-overlay',
      'legends-overlay',
      'pause-overlay',
    ];
    for (const id of modalIds) {
      const el = document.getElementById(id);
      if (el && !el.classList.contains('hud-hidden')) {
        el.classList.add('hud-hidden');
        return;
      }
    }
    if (battleScene.screenState === 'playing') {
      pauseOverlay.classList.remove('hud-hidden');
      battleScene.refreshHud();
    } else {
      void CapApp.exitApp();
    }
  }).catch(() => {});

  btnPauseMenu.addEventListener('click', () => {
    gameAudio.playSfx('select', 0.8);
    pauseOverlay.classList.remove('hud-hidden');
  });

  btnPauseResume.addEventListener('click', () => {
    gameAudio.playSfx('select', 0.75);
    pauseOverlay.classList.add('hud-hidden');
  });

  btnPauseRestart.addEventListener('click', () => {
    pauseOverlay.classList.add('hud-hidden');
    battleScene.restartGame();
  });

  btnPauseMenuHome.addEventListener('click', () => {
    pauseOverlay.classList.add('hud-hidden');
    battleScene.returnToTitle();
  });

  // Interactive Tap-to-Jump Mini-Map rendering & input
  let minimapVisible = false;
  const renderMiniMap = (): void => {
    if (!minimapVisible || !minimapCtx) return;
    const snap = battleScene.getMiniMapSnapshot();
    const W = minimapCanvas.width;
    const H = minimapCanvas.height;
    const N = Math.max(1, snap.size);
    const cellW = W / N;
    const cellH = H / N;

    minimapCtx.fillStyle = '#1b2217';
    minimapCtx.fillRect(0, 0, W, H);

    // Villages
    for (const v of snap.villages) {
      minimapCtx.fillStyle = v.owner === 'player' ? '#60a5fa' : '#a8a29e';
      minimapCtx.fillRect(v.col * cellW, v.row * cellH, Math.max(3, cellW), Math.max(3, cellH));
    }
    // Barracks / Enemy Camps
    for (const b of snap.barracks) {
      minimapCtx.fillStyle = b.owner === 'player' ? '#3b82f6' : '#dc2626';
      minimapCtx.fillRect(b.col * cellW, b.row * cellH, Math.max(4, cellW), Math.max(4, cellH));
    }
    // Towers
    minimapCtx.fillStyle = '#38bdf8';
    for (const t of snap.towers) {
      minimapCtx.fillRect(t.col * cellW, t.row * cellH, Math.max(3, cellW), Math.max(3, cellH));
    }
    // Citadel
    minimapCtx.fillStyle = '#facc15';
    minimapCtx.fillRect(
      snap.citadel.col * cellW - 1,
      snap.citadel.row * cellH - 1,
      Math.max(5, cellW + 2),
      Math.max(5, cellH + 2)
    );
    // Player Units
    minimapCtx.fillStyle = '#4ade80';
    for (const u of snap.playerUnits) {
      minimapCtx.fillRect(u.col * cellW, u.row * cellH, Math.max(3, cellW), Math.max(3, cellH));
    }
    // Enemy Fortress (Conquest Mode)
    if (snap.enemyFortress) {
      minimapCtx.fillStyle = '#ef4444';
      minimapCtx.fillRect(
        snap.enemyFortress.col * cellW - 1,
        snap.enemyFortress.row * cellH - 1,
        Math.max(6, cellW + 2),
        Math.max(6, cellH + 2)
      );
    }
    // Enemy Units
    minimapCtx.fillStyle = '#f87171';
    for (const e of snap.enemyUnits) {
      minimapCtx.fillRect(e.col * cellW, e.row * cellH, Math.max(3, cellW), Math.max(3, cellH));
    }
    // Camera viewport frame
    minimapCtx.strokeStyle = '#ffffff';
    minimapCtx.lineWidth = 1.5;
    minimapCtx.strokeRect(
      snap.camRect.x * W,
      snap.camRect.y * H,
      Math.max(8, snap.camRect.w * W),
      Math.max(8, snap.camRect.h * H)
    );
  };

  window.setInterval(() => {
    if (battleScene.screenState === 'playing') {
      if (minimapVisible) renderMiniMap();
      const th = battleScene.getOffscreenThreatInfo();
      const show = th.count > 0 && th.dir !== null;
      threatAlert.classList.toggle('hud-hidden', !show);
      if (show) {
        const arrow = th.dir === 'N' ? '▲' : th.dir === 'S' ? '▼' : th.dir === 'W' ? '◀' : '▶';
        threatAlert.textContent = `⚠ ${th.count} ENEM${th.count > 1 ? 'IES' : 'Y'} ${arrow}`;
      }
    }
  }, 250);

  btnMinimapToggle.addEventListener('click', () => {
    gameAudio.unlockAudio();
    gameAudio.playSfx('select', 0.8);
    minimapVisible = !minimapVisible;
    minimapPanel.classList.toggle('hud-hidden', !minimapVisible);
    btnMinimapToggle.style.borderColor = minimapVisible ? '#facc15' : '';
    if (minimapVisible) renderMiniMap();
  });

  minimapCanvas.addEventListener('pointerdown', (e: PointerEvent) => {
    const rect = minimapCanvas.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / Math.max(1, rect.width);
    const ny = (e.clientY - rect.top) / Math.max(1, rect.height);
    battleScene.jumpCameraToNormalized(nx, ny);
    renderMiniMap();
  });

  // Smart Android Hardware/Gesture Back Button via @capacitor/app
  void CapApp.addListener('backButton', () => {
    if (!savesOverlay.classList.contains('hud-hidden')) {
      savesOverlay.classList.add('hud-hidden');
      return;
    }
    if (!codexOverlay.classList.contains('hud-hidden')) {
      codexOverlay.classList.add('hud-hidden');
      return;
    }
    if (!skirmishOverlay.classList.contains('hud-hidden')) {
      skirmishOverlay.classList.add('hud-hidden');
      return;
    }
    if (!pauseOverlay.classList.contains('hud-hidden')) {
      pauseOverlay.classList.add('hud-hidden');
      return;
    }
    if (!campaignOverlay.classList.contains('hud-hidden')) {
      campaignOverlay.classList.add('hud-hidden');
      return;
    }
    if (!legendsOverlay.classList.contains('hud-hidden')) {
      legendsOverlay.classList.add('hud-hidden');
      return;
    }
    if (!contextMenu.classList.contains('hud-hidden')) {
      battleScene.closeMenu();
      return;
    }
    if (battleScene.screenState === 'playing') {
      pauseOverlay.classList.remove('hud-hidden');
    }
  }).catch(() => {
    // Ignore on non-Capacitor web browsers
  });

  btnRally.addEventListener('click', () => {
    battleScene.activateRallyCry();
  });

  btnCallWave.addEventListener('click', () => {
    battleScene.callNextWaveEarly();
  });

  btnRuinOk.addEventListener('click', () => {
    battleScene.dismissRuinPopup();
  });

  btnAdvanceEra.addEventListener('click', () => {
    battleScene.requestAdvanceEra();
  });

  btnDoctrineCancel.addEventListener('click', () => {
    battleScene.cancelDoctrineChoice();
  });

  btnUndo.addEventListener('click', () => {
    battleScene.undoLastMove();
  });

  btnNextUnit.addEventListener('click', () => {
    battleScene.selectNextIdleUnit();
  });

  btnSpeed.addEventListener('click', () => {
    battleScene.toggleEnemySpeed();
  });

  let lastIdleUnitCount = 0;
  let endTurnArmedUntil = 0;
  let endTurnResetTimer: number | null = null;

  btnEndTurn.addEventListener('click', () => {
    const now = Date.now();
    if (lastIdleUnitCount > 0 && now > endTurnArmedUntil) {
      endTurnArmedUntil = now + 2200;
      btnEndTurn.textContent = `CONFIRM (${lastIdleUnitCount})?`;
      gameAudio.playSfx('select', 0.85);
      if (endTurnResetTimer !== null) window.clearTimeout(endTurnResetTimer);
      endTurnResetTimer = window.setTimeout(() => {
        endTurnArmedUntil = 0;
        btnEndTurn.textContent = 'END TURN';
      }, 2250);
      return;
    }
    endTurnArmedUntil = 0;
    btnEndTurn.textContent = 'END TURN';
    battleScene.endPlayerTurn();
  });

  // Field Outpost button
  document.getElementById('btn-outpost')?.addEventListener('click', () => {
    battleScene.buildFieldOutpost();
  });

  // Dedicated Market Trade Modal (Gold <-> Wood)
  const marketOverlay = document.getElementById('market-overlay');
  document.getElementById('btn-market-toggle')?.addEventListener('click', () => {
    gameAudio.unlockAudio();
    gameAudio.playSfx('select', 0.85);
    battleScene.closeMenu();
    marketOverlay?.classList.remove('hud-hidden');
    battleScene.refreshHud();
  });
  document.getElementById('btn-market-close')?.addEventListener('click', () => {
    gameAudio.playSfx('select', 0.75);
    marketOverlay?.classList.add('hud-hidden');
  });
  document.getElementById('btn-trade-w2g')?.addEventListener('click', () => {
    battleScene.tradeWoodForGold();
  });
  document.getElementById('btn-trade-g2w')?.addEventListener('click', () => {
    battleScene.tradeGoldForWood();
  });
  document.getElementById('btn-decree-rally')?.addEventListener('click', () => {
    if (battleScene.decreeWarRally()) marketOverlay?.classList.add('hud-hidden');
  });
  document.getElementById('btn-decree-repair')?.addEventListener('click', () => {
    if (battleScene.decreeMassRepair()) marketOverlay?.classList.add('hud-hidden');
  });
  document.getElementById('btn-decree-barrage')?.addEventListener('click', () => {
    if (battleScene.decreeSiegeBarrage()) marketOverlay?.classList.add('hud-hidden');
  });

  // Settings Modal & Pause Toggles
  const settingsOverlay = document.getElementById('settings-overlay');
  document.getElementById('btn-open-settings')?.addEventListener('click', () => {
    gameAudio.unlockAudio();
    gameAudio.playSfx('select', 0.85);
    settingsOverlay?.classList.remove('hud-hidden');
    battleScene.refreshHud();
  });
  document.getElementById('btn-settings-close')?.addEventListener('click', () => {
    gameAudio.playSfx('select', 0.75);
    settingsOverlay?.classList.add('hud-hidden');
  });
  document.getElementById('btn-set-music')?.addEventListener('click', () => {
    gameAudio.toggleMusic();
    battleScene.refreshHud();
  });
  document.getElementById('btn-set-sfx')?.addEventListener('click', () => {
    gameAudio.toggleSfx();
    battleScene.refreshHud();
  });
  document.getElementById('btn-set-fog')?.addEventListener('click', () => {
    battleScene.setBattleSetup({ fogOfWar: !battleScene.fogOfWar });
  });
  const toggleDayNight = () => battleScene.setDayNightEnabled(!battleScene.dayNightEnabled);
  const toggleGrid = () => battleScene.setShowGrid(!battleScene.showGrid);
  const toggleHaptics = () => battleScene.setHapticsEnabled(!battleScene.getHudSnapshot().hapticsEnabled);
  document.getElementById('btn-set-daynight')?.addEventListener('click', toggleDayNight);
  document.getElementById('btn-pause-daynight')?.addEventListener('click', toggleDayNight);
  document.getElementById('btn-set-grid')?.addEventListener('click', toggleGrid);
  document.getElementById('btn-pause-grid')?.addEventListener('click', toggleGrid);
  document.getElementById('btn-set-haptics')?.addEventListener('click', toggleHaptics);
  document.getElementById('btn-pause-haptics')?.addEventListener('click', toggleHaptics);
  const toggleBattery = () => battleScene.setBatterySaver(!battleScene.batterySaver);
  document.getElementById('btn-set-battery')?.addEventListener('click', toggleBattery);
  document.getElementById('btn-pause-battery')?.addEventListener('click', toggleBattery);
  const toggleUnitAnims = () => battleScene.setUnitAnimationsEnabled(!battleScene.unitAnimationsEnabled);
  document.getElementById('btn-set-anims')?.addEventListener('click', toggleUnitAnims);
  document.getElementById('btn-pause-anims')?.addEventListener('click', toggleUnitAnims);
  document.getElementById('btn-danger-toggle')?.addEventListener('click', () => {
    gameAudio.unlockAudio();
    gameAudio.playSfx('select', 0.85);
    battleScene.toggleDangerZone();
  });

  // 6-Player Local Hotseat Lobby
  const hotseatOverlay = document.getElementById('hotseat-overlay');
  const hotseatListEl = document.getElementById('hotseat-seat-list');
  const hotseatConfig: HotseatSeatConfig[] = [
    { seatIndex: 0, faction: 'rome', control: 'human', team: 1 },
    { seatIndex: 1, faction: 'greece', control: 'human', team: 2 },
    { seatIndex: 2, faction: 'persia', control: 'ai', team: 2 },
    { seatIndex: 3, faction: 'egypt', control: 'off', team: 1 },
    { seatIndex: 4, faction: 'nusantara', control: 'off', team: 3 },
    { seatIndex: 5, faction: 'rome', control: 'off', team: 3 },
  ];
  const renderHotseatRows = () => {
    if (!hotseatListEl) return;
    hotseatListEl.innerHTML = '';
    hotseatConfig.forEach((seat, idx) => {
      const row = document.createElement('div');
      row.className = 'hotseat-row';
      const facName = PLAYER_FACTIONS[seat.faction].name;
      row.innerHTML = `
        <span style="color:#fde047;">P${idx + 1}: ${facName}</span>
        <button type="button" class="fog-toggle-btn ${seat.control !== 'off' ? 'active' : ''}" data-act="ctrl">${seat.control.toUpperCase()}</button>
        <button type="button" class="fog-toggle-btn" data-act="team">TEAM ${seat.team}</button>
      `;
      row.querySelector('[data-act="ctrl"]')?.addEventListener('click', () => {
        seat.control = seat.control === 'human' ? 'ai' : seat.control === 'ai' ? 'off' : 'human';
        renderHotseatRows();
      });
      row.querySelector('[data-act="team"]')?.addEventListener('click', () => {
        seat.team = seat.team === 1 ? 2 : seat.team === 2 ? 3 : 1;
        renderHotseatRows();
      });
      hotseatListEl.appendChild(row);
    });
  };
  document.getElementById('btn-open-hotseat')?.addEventListener('click', () => {
    gameAudio.unlockAudio();
    gameAudio.playSfx('select', 0.85);
    renderHotseatRows();
    hotseatOverlay?.classList.remove('hud-hidden');
  });
  document.getElementById('btn-hotseat-close')?.addEventListener('click', () => {
    hotseatOverlay?.classList.add('hud-hidden');
  });
  document.getElementById('btn-hotseat-start')?.addEventListener('click', () => {
    hotseatOverlay?.classList.add('hud-hidden');
    battleScene.startHotseatGame(hotseatConfig);
  });

  // Custom Map & Rules Studio
  const studioOverlay = document.getElementById('map-studio-overlay');
  const studioCanvas = document.getElementById('studio-canvas') as HTMLCanvasElement | null;
  const studioCtx = studioCanvas?.getContext('2d') ?? null;
  const studioSizeEl = document.getElementById('studio-size') as HTMLSelectElement | null;
  const studioNameEl = document.getElementById('studio-map-name') as HTMLInputElement | null;
  const studioGoldEl = document.getElementById('studio-gold') as HTMLInputElement | null;
  const studioWoodEl = document.getElementById('studio-wood') as HTMLInputElement | null;
  const studioWavesEl = document.getElementById('studio-waves') as HTMLInputElement | null;
  let studioBrush = 'G';
  let studioSize = 10;
  let studioGrid: string[][] = [];
  const initStudioGrid = (n: number) => {
    studioSize = n;
    studioGrid = Array.from({ length: n }, (_, r) =>
      Array.from({ length: n }, (_, c) => (c === Math.floor(n / 2) ? 'R' : r === Math.floor(n / 2) ? 'W' : 'G'))
    );
    studioGrid[Math.floor(n / 2)][Math.floor(n / 2)] = 'B';
    drawStudioCanvas();
  };
  const drawStudioCanvas = () => {
    if (!studioCanvas || !studioCtx) return;
    const cw = studioCanvas.width / studioSize;
    const ch = studioCanvas.height / studioSize;
    for (let r = 0; r < studioSize; r++) {
      for (let c = 0; c < studioSize; c++) {
        const chCode = studioGrid[r]?.[c] ?? 'G';
        studioCtx.fillStyle =
          chCode === 'W'
            ? '#2563eb'
            : chCode === 'B'
              ? '#d97706'
              : chCode === 'R'
                ? '#a89274'
                : chCode === 'F'
                  ? '#254a1f'
                  : chCode === 'H'
                    ? '#78716c'
                    : '#4e733b';
        studioCtx.fillRect(c * cw, r * ch, Math.ceil(cw), Math.ceil(ch));
        studioCtx.strokeStyle = 'rgba(0,0,0,0.22)';
        studioCtx.strokeRect(c * cw, r * ch, cw, ch);
      }
    }
    studioCtx.fillStyle = '#ffffff';
    studioCtx.fillRect(Math.floor(studioSize / 2) * cw + 2, (studioSize - 1) * ch + 2, cw - 4, ch - 4);
  };
  const paintStudioAt = (e: PointerEvent) => {
    if (!studioCanvas) return;
    const rect = studioCanvas.getBoundingClientRect();
    const col = Math.floor(((e.clientX - rect.left) / rect.width) * studioSize);
    const row = Math.floor(((e.clientY - rect.top) / rect.height) * studioSize);
    if (row >= 0 && row < studioSize && col >= 0 && col < studioSize) {
      studioGrid[row][col] = studioBrush;
      drawStudioCanvas();
    }
  };
  let studioDrawing = false;
  studioCanvas?.addEventListener('pointerdown', (e) => {
    studioDrawing = true;
    paintStudioAt(e);
  });
  studioCanvas?.addEventListener('pointermove', (e) => {
    if (studioDrawing) paintStudioAt(e);
  });
  window.addEventListener('pointerup', () => {
    studioDrawing = false;
  });
  document.querySelectorAll('#studio-brushes .studio-brush-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      studioBrush = (btn as HTMLElement).dataset.brush ?? 'G';
      document.querySelectorAll('#studio-brushes .studio-brush-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });
  studioSizeEl?.addEventListener('change', () => {
    initStudioGrid(Number(studioSizeEl.value) || 10);
  });
  const buildStudioConfig = (): CustomMapConfig => ({
    id: `custom_${Date.now()}`,
    name: studioNameEl?.value.trim() || 'Custom Arena',
    size: studioSize,
    biome: 'grassland',
    rawMap: studioGrid.map((r) => r.join('')),
    rules: {
      startingGold: Math.max(40, Number(studioGoldEl?.value) || 120),
      startingWood: Math.max(20, Number(studioWoodEl?.value) || 80),
      maxWaves: Math.max(3, Math.min(20, Number(studioWavesEl?.value) || 8)),
      enemyHpMult: 1,
      enemyAtkMult: 1,
    },
    createdAt: Date.now(),
  });
  const studioSavedListEl = document.getElementById('studio-saved-list');
  const renderStudioSavedMaps = () => {
    if (!studioSavedListEl) return;
    const savedMaps = loadCustomMaps();
    studioSavedListEl.innerHTML = '';
    for (const cm of savedMaps) {
      const row = document.createElement('div');
      row.className = 'save-slot-row';
      row.style.padding = '5px 8px';
      row.innerHTML = `
        <div class="save-slot-info">
          <span class="save-slot-title" style="font-size:9.5px;">${cm.name} (${cm.size}×${cm.size})</span>
          <span class="save-slot-sub" style="font-size:8.5px;">${cm.rules.startingGold}G ${cm.rules.startingWood}W • ${cm.rules.maxWaves}W</span>
        </div>
        <div class="save-slot-actions">
          <button type="button" class="save-resume-btn" data-act="play" style="font-size:9px; padding:4px 7px;">PLAY</button>
          <button type="button" class="save-del-btn" data-act="del" style="font-size:9px; padding:4px 6px;">✕</button>
        </div>
      `;
      row.querySelector('[data-act="play"]')?.addEventListener('click', () => {
        studioOverlay?.classList.add('hud-hidden');
        battleScene.startCustomMapGame(cm);
      });
      row.querySelector('[data-act="del"]')?.addEventListener('click', () => {
        deleteCustomMap(cm.id);
        renderStudioSavedMaps();
      });
      studioSavedListEl.appendChild(row);
    }
  };
  document.getElementById('btn-open-studio')?.addEventListener('click', () => {
    gameAudio.unlockAudio();
    gameAudio.playSfx('select', 0.85);
    if (studioGrid.length === 0) initStudioGrid(10);
    renderStudioSavedMaps();
    studioOverlay?.classList.remove('hud-hidden');
  });
  document.getElementById('btn-studio-close')?.addEventListener('click', () => {
    studioOverlay?.classList.add('hud-hidden');
  });
  document.getElementById('btn-studio-save')?.addEventListener('click', () => {
    saveCustomMap(buildStudioConfig());
    renderStudioSavedMaps();
    gameAudio.playSfx('gold_pickup', 0.9);
    showBanner('CUSTOM MAP SAVED!', 'era');
  });
  document.getElementById('btn-studio-play')?.addEventListener('click', () => {
    const cfg = buildStudioConfig();
    saveCustomMap(cfg);
    studioOverlay?.classList.add('hud-hidden');
    battleScene.startCustomMapGame(cfg);
  });

  // Custom Map Share Code (COPY / IMPORT)
  document.getElementById('btn-studio-copy')?.addEventListener('click', () => {
    const cfg = buildStudioConfig();
    const code = btoa(unescape(encodeURIComponent(JSON.stringify(cfg))));
    if (navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(code).catch(() => {});
    }
    window.prompt('Copy this Custom Map Share Code:', code);
    showBanner('MAP CODE COPIED!', 'era');
  });
  document.getElementById('btn-studio-import')?.addEventListener('click', () => {
    const raw = window.prompt('Paste Custom Map Share Code:');
    if (!raw || !raw.trim()) return;
    try {
      const parsed = JSON.parse(decodeURIComponent(escape(atob(raw.trim())))) as CustomMapConfig;
      if (!parsed || !Array.isArray(parsed.rawMap) || typeof parsed.size !== 'number') {
        showBanner('INVALID MAP CODE!', 'boss');
        return;
      }
      saveCustomMap(parsed);
      renderStudioSavedMaps();
      gameAudio.playSfx('gold_pickup', 0.9);
      showBanner(`IMPORTED: ${parsed.name.toUpperCase()}!`, 'era');
    } catch {
      showBanner('INVALID MAP CODE!', 'boss');
    }
  });

  // Retry Wave Button on Game Over
  document.getElementById('btn-retry-wave')?.addEventListener('click', () => {
    gameAudio.unlockAudio();
    gameAudio.playSfx('select', 0.85);
    endOverlay.classList.add('hud-hidden');
    battleScene.retryCurrentWave();
  });

  // Language Toggle (EN / ID) persisted in localStorage
  let currentLang: 'en' | 'id' =
    typeof window !== 'undefined' && window.localStorage?.getItem('citadel_lang_v1') === 'id' ? 'id' : 'en';
  const applyLanguage = () => {
    const isId = currentLang === 'id';
    const langBtn = document.getElementById('btn-set-lang');
    if (langBtn) langBtn.textContent = isId ? 'ID' : 'EN';
    const setTxt = (id: string, en: string, idTxt: string) => {
      const el = document.getElementById(id);
      if (el) el.textContent = isId ? idTxt : en;
    };
    setTxt('btn-quick-battle', '⚔ BATTLE', '⚔ BERTEMPUR');
    setTxt('btn-endless-start', '∞ ENDLESS', '∞ TANPA BATAS');
    setTxt('btn-open-skirmish', 'SKIRMISH & CONQUEST SETUP', 'ATUR SKIRMISH & CONQUEST');
    setTxt('btn-continue', 'CONTINUE BATTLE', 'LANJUTKAN PERANG');
    setTxt('btn-pause-resume', 'RESUME BATTLE', 'LANJUTKAN');
    setTxt('btn-pause-restart', 'RESTART BATTLE', 'ULANGI PERANG');
    setTxt('btn-pause-menu-home', 'SAVE & MAIN MENU', 'SIMPAN & MENU UTAMA');
    setTxt('btn-retry-wave', '↺ RETRY WAVE', '↺ ULANGI WAVE');
    setTxt('btn-main-menu', 'MAIN MENU', 'MENU UTAMA');
  };
  applyLanguage();
  document.getElementById('btn-set-lang')?.addEventListener('click', () => {
    currentLang = currentLang === 'en' ? 'id' : 'en';
    try {
      window.localStorage?.setItem('citadel_lang_v1', currentLang);
    } catch {
      // ignore
    }
    applyLanguage();
    gameAudio.playSfx('select', 0.8);
  });

  // Backup & Restore Progress (Medals, Campaign, Upgrades, Best Wave, Custom Maps)
  document.getElementById('btn-export-save')?.addEventListener('click', () => {
    try {
      const bundle: Record<string, string | null> = {
        prog: window.localStorage.getItem('citadel_of_ages_progression_v1'),
        best: window.localStorage.getItem('citadel_of_ages_best_wave_v1'),
        maps: window.localStorage.getItem('citadel_of_ages_custom_maps_v1'),
      };
      const code = btoa(unescape(encodeURIComponent(JSON.stringify(bundle))));
      if (navigator.clipboard?.writeText) {
        void navigator.clipboard.writeText(code).catch(() => {});
      }
      window.prompt('Copy your Backup Save Code (keep it safe):', code);
      showBanner('BACKUP CODE READY!', 'era');
    } catch {
      showBanner('BACKUP FAILED', 'boss');
    }
  });
  document.getElementById('btn-import-save')?.addEventListener('click', () => {
    const raw = window.prompt('Paste your Backup Save Code:');
    if (!raw || !raw.trim()) return;
    try {
      const bundle = JSON.parse(decodeURIComponent(escape(atob(raw.trim())))) as Record<string, string | null>;
      if (bundle.prog) window.localStorage.setItem('citadel_of_ages_progression_v1', bundle.prog);
      if (bundle.best) window.localStorage.setItem('citadel_of_ages_best_wave_v1', bundle.best);
      if (bundle.maps) window.localStorage.setItem('citadel_of_ages_custom_maps_v1', bundle.maps);
      gameAudio.playSfx('era_fanfare', 0.85);
      showBanner('SAVE RESTORED! RELOADING...', 'era');
      window.setTimeout(() => window.location.reload(), 900);
    } catch {
      showBanner('INVALID BACKUP CODE!', 'boss');
    }
  });

  ctxClose.addEventListener('click', () => {
    battleScene.closeMenu();
  });

  btnMusic.addEventListener('click', () => {
    gameAudio.toggleMusic();
    updateAudioButtons();
  });

  btnSfx.addEventListener('click', () => {
    gameAudio.toggleSfx();
    updateAudioButtons();
  });

  const syncZoomFitLabel = (mode: 'fit' | 'fill' | 'custom') => {
    btnZoomFit.textContent = mode === 'fit' ? 'FULL' : 'FIT';
  };

  btnZoomIn.addEventListener('click', () => {
    gameAudio.unlockAudio();
    syncZoomFitLabel(battleScene.zoomIn());
  });

  btnZoomOut.addEventListener('click', () => {
    gameAudio.unlockAudio();
    syncZoomFitLabel(battleScene.zoomOut());
  });

  btnZoomFit.addEventListener('click', () => {
    gameAudio.unlockAudio();
    syncZoomFitLabel(battleScene.toggleZoomFit());
  });

  gameEvents.on('zoom-mode', (mode: 'fit' | 'fill' | 'custom') => {
    syncZoomFitLabel(mode);
  });

  // Expose typed window.game handle for deterministic testing & debugging
  window.game = {
    get state() {
      return battleScene.getDebugState();
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.round(seconds * 60));
      const dt = 1000 / 60;
      for (let i = 0; i < steps; i++) {
        game.loop.step(performance.now() + i * dt);
      }
    },
    pause() {
      game.scene.pause('BattleScene');
    },
    resume() {
      game.scene.resume('BattleScene');
    },
    startGame(setup?: Partial<BattleSetupConfig>) {
      battleScene.startNewGame(setup);
    },
    startCampaignStage(stage: number) {
      return battleScene.startCampaignStage(stage);
    },
    setSetup(setup: Partial<BattleSetupConfig>) {
      battleScene.setBattleSetup(setup);
    },
    continueGame() {
      return battleScene.continueSavedBattle();
    },
    continueEndless() {
      return battleScene.continueEndlessMode();
    },
    returnToTitle() {
      battleScene.returnToTitle();
    },
    restartGame() {
      battleScene.restartGame();
    },
    endTurn() {
      battleScene.endPlayerTurn();
    },
    undoMove() {
      return battleScene.undoLastMove();
    },
    nextIdleUnit() {
      return battleScene.selectNextIdleUnit();
    },
    toggleEnemySpeed() {
      return battleScene.toggleEnemySpeed();
    },
    toggleMusic() {
      const on = gameAudio.toggleMusic();
      updateAudioButtons();
      return on;
    },
    toggleSfx() {
      const on = gameAudio.toggleSfx();
      updateAudioButtons();
      return on;
    },
    buyMetaUpgrade(id: MetaUpgradeId) {
      const res = purchaseMetaUpgrade(id);
      if (res.ok) {
        battleScene.refreshHud();
      }
      return res.ok;
    },
    getProgression() {
      return loadProgressionSync();
    },
    hasSavedGame() {
      return battleScene.hasSavedBattle();
    },
    clearSave() {
      battleScene.clearSavedBattle();
    },
    advanceEra(doctrine?: EraDoctrine) {
      battleScene.advanceEra(doctrine);
    },
    buildTower(kind: TowerKind, col: number, row: number) {
      return battleScene.buildTower(kind, col, row);
    },
    buildWonder(col: number, row: number) {
      return battleScene.buildWonder(col, row);
    },
    buildBarricade(col: number, row: number) {
      return battleScene.buildBarricade(col, row);
    },
    recruitUnit(kind: PlayerUnitKind) {
      return battleScene.recruitUnit(kind);
    },
    repairSelected() {
      return battleScene.repairSelected();
    },
    activateRallyCry() {
      return battleScene.activateRallyCry();
    },
    toggleTrapPlacement() {
      return battleScene.toggleTrapPlacement();
    },
    placeSpikeTrap(col: number, row: number) {
      return battleScene.placeSpikeTrap(col, row);
    },
    claimBonusCard(cardId: BonusCardId) {
      return battleScene.claimBonusCard(cardId);
    },
    dismissRuinPopup() {
      battleScene.dismissRuinPopup();
    },
  };
}

void boot();
