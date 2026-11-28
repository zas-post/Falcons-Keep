export type GameScreenState =
  | 'TITLE_MENU'
  | 'PLAYING'
  | 'PAUSED'
  | 'VICTORY'
  | 'GAME_OVER';

export type Difficulty = 'recruit' | 'operative' | 'veteran';

export type Language = 'ru' | 'en';

export type KeyColor = 'brass' | 'iron' | 'gold';

export type TileKind =
  | 'void'
  | 'wall'
  | 'cracked_wall'
  | 'floor_stone'
  | 'floor_carpet'
  | 'floor_vault'
  | 'door_open'
  | 'door_wood'
  | 'door_brass'
  | 'door_iron'
  | 'door_gold'
  | 'bars'
  | 'elevator_up'
  | 'elevator_down'
  | 'extraction'
  | 'pillar'
  | 'table'
  | 'sabotage_node'
  | 'sabotage_armed';

export type EnemyKind = 'sentry' | 'officer' | 'heavy' | 'hound';

export type ItemKind =
  | 'ammo'
  | 'medkit'
  | 'ration'
  | 'key_brass'
  | 'key_iron'
  | 'key_gold'
  | 'charge'
  | 'treasure_chalice'
  | 'treasure_painting'
  | 'treasure_cipher';

export type DestructibleKind = 'crate' | 'barrel';

export interface PlayerState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  radius: number;
  hp: number;
  maxHp: number;
  ammo: number;
  maxAmmo: number;
  keys: Record<KeyColor, boolean>;
  charges: number;
  score: number;
  shootCooldown: number;
  invulnTimer: number;
  muzzleFlashTimer: number;
  walkPhase: number;
  stepTimer: number;
}

export interface EnemyEntity {
  id: string;
  kind: EnemyKind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  radius: number;
  hp: number;
  maxHp: number;
  speed: number;
  alerted: boolean;
  alertTimer: number;
  shootCooldown: number;
  telegraphTimer: number;
  patrolPoints: Array<{ x: number; y: number }>;
  patrolIndex: number;
  walkPhase: number;
  hitFlashTimer: number;
  alive: boolean;
}

export interface ItemEntity {
  id: string;
  kind: ItemKind;
  x: number;
  y: number;
  collected: boolean;
  bobOffset: number;
}

export interface DestructibleEntity {
  id: string;
  kind: DestructibleKind;
  x: number;
  y: number;
  hp: number;
  maxHp: number;
  destroyed: boolean;
  dropLoot?: ItemKind;
}

export interface PrisonerEntity {
  id: string;
  name: string;
  x: number;
  y: number;
  rescued: boolean;
  animOffset: number;
}

export interface BulletEntity {
  id: string;
  fromPlayer: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  damage: number;
  life: number;
  color: string;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  kind: 'spark' | 'smoke' | 'debris' | 'blood' | 'ring';
}

export interface ScorchMark {
  x: number;
  y: number;
  radius: number;
  alpha: number;
}

export interface FloatingText {
  id: string;
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
}

export interface TorchLight {
  x: number;
  y: number;
  color: string;
  radius: number;
  phase: number;
}

export interface FloorState {
  index: number;
  nameRu: string;
  nameEn: string;
  width: number;
  height: number;
  tiles: TileKind[][];
  explored: boolean[][];
  torches: TorchLight[];
  enemies: EnemyEntity[];
  items: ItemEntity[];
  destructibles: DestructibleEntity[];
  prisoners: PrisonerEntity[];
  scorchMarks: ScorchMark[];
  spawnUp: { x: number; y: number };
  spawnDown: { x: number; y: number };
  sabotagePos: { tx: number; ty: number };
}

export interface HudSnapshot {
  hp: number;
  maxHp: number;
  ammo: number;
  maxAmmo: number;
  keys: Record<KeyColor, boolean>;
  chargesHeld: number;
  nodesArmed: number;
  totalNodes: number;
  prisonersRescued: number;
  totalPrisoners: number;
  treasuresCollected: number;
  totalTreasures: number;
  enemiesDefeated: number;
  score: number;
  floorIndex: number;
  totalFloors: number;
  floorName: string;
  escapeActive: boolean;
  escapeTimer: number;
  elapsedSeconds: number;
  contextHint: string | null;
}

export interface HighScoreEntry {
  id: string;
  score: number;
  rank: 'S' | 'A' | 'B' | 'C';
  difficulty: Difficulty;
  timeSeconds: number;
  treasuresCollected: number;
  totalTreasures: number;
  prisonersRescued: number;
  totalPrisoners: number;
  dateIso: string;
}

export interface CareerStats {
  xp: number;
  totalRuns: number;
  victories: number;
  totalEnemiesDefeated: number;
  totalPrisonersRescued: number;
  totalTreasuresCollected: number;
  bestScore: number;
}

export interface UserSettings {
  language: Language;
  difficulty: Difficulty;
  crtEnabled: boolean;
  sfxEnabled: boolean;
  musicEnabled: boolean;
}

export interface SaveData {
  schemaVersion: number;
  updatedAt: string;
  career: CareerStats;
  settings: UserSettings;
  highScores: HighScoreEntry[];
}

export const TILE_SIZE = 40;

export const DIFFICULTY_CONFIG: Record<
  Difficulty,
  {
    playerHp: number;
    startingAmmo: number;
    enemyHpMult: number;
    enemyDamageMult: number;
    enemyReactionMult: number;
    escapeSeconds: number;
    scoreMult: number;
  }
> = {
  recruit: {
    playerHp: 130,
    startingAmmo: 48,
    enemyHpMult: 0.8,
    enemyDamageMult: 0.7,
    enemyReactionMult: 1.25,
    escapeSeconds: 150,
    scoreMult: 0.85,
  },
  operative: {
    playerHp: 100,
    startingAmmo: 36,
    enemyHpMult: 1.0,
    enemyDamageMult: 1.0,
    enemyReactionMult: 1.0,
    escapeSeconds: 120,
    scoreMult: 1.0,
  },
  veteran: {
    playerHp: 85,
    startingAmmo: 28,
    enemyHpMult: 1.25,
    enemyDamageMult: 1.35,
    enemyReactionMult: 0.8,
    escapeSeconds: 95,
    scoreMult: 1.35,
  },
};

export const TEXTS = {
  ru: {
    gameTitle: 'Соколиная Цитадель',
    gameSubtitle: 'Операция «Железный Коготь»',
    briefingLead:
      'Проникните в горную крепость Синдиката, спасите захваченных агентов, соберите похищенные ценности и заложите шесть зарядов на узлах саботажа.',
    startGame: 'Начать миссию',
    resumeGame: 'Продолжить',
    restartGame: 'Начать заново',
    backToMenu: 'В главное меню',
    playAgain: 'Играть снова',
    difficulty: 'Сложность',
    diffNames: {
      recruit: 'Рекрут',
      operative: 'Оперативник',
      veteran: 'Ветеран',
    },
    controlsTitle: 'Управление',
    controlsMove: 'WASD / Стрелки — движение',
    controlsShoot: 'Мышь + ЛКМ или Пробел — огонь',
    controlsInteract: 'E / F — лестницы, заряд, двери',
    controlsPause: 'Esc / P / M — пауза и карта этажей',
    crtLabel: 'ЭЛТ-фильтр 1987',
    soundLabel: 'Звук',
    musicLabel: 'Синтезатор',
    touchLabel: 'Экранные кнопки',
    recordsTitle: 'Лучшие результаты',
    noRecords: 'Рекордов пока нет — завершите миссию.',
    missionObjectives: 'Цели операции',
    objSabotage: 'Заложить заряды на 6 узлах саботажа (по 1 на каждом этаже)',
    objPrisoners: 'Освободить пленных оперативников из камер',
    objLoot: 'Собрать похищенные реликвии и архивы',
    objEscape: 'После закладки 6-го заряда успеть к южным воротам 1-го этажа',
    hudHp: 'Броня / HP',
    hudWounds: 'РАНЫ',
    hudAmmo: 'ПУЛИ',
    hudKeys: 'КЛЮЧИ',
    hudCharges: 'ЗАРЯДЫ',
    hudNodes: 'УЗЛЫ',
    hudPrisoners: 'ПЛЕННЫЕ',
    hudLoot: 'ТРОФЕИ',
    hudFloor: 'ЭТАЖ',
    hudScore: 'СЧЁТ',
    missionSplash: 'МИССИЯ',
    missionSplashHint: 'Нажмите любую клавишу для старта',
    paletteLabel: 'Палитра: Ретро 1987',
    legendEntitiesTitle: 'Кто есть кто на уровне',
    entityPlayer: 'Вы (зелёный боец)',
    entitySentry: 'Патрульный (голубой)',
    entityOfficer: 'Офицер (алый)',
    entityHeavy: 'Штурмовик (белый)',
    entityCrateBarrel: 'Ящик с лутом / Бочка',
    entityNode: 'Узел саботажа (C4)',
    escapeBanner: 'ТРЕВОГА! САМОУНИЧТОЖЕНИЕ КРЕПОСТИ — БЕГИТЕ К ВЫХОДУ НА 1-М ЭТАЖЕ!',
    pauseTitle: 'Тактическая пауза и карта',
    floorMap: 'План этажей',
    victoryTitle: 'Операция выполнена!',
    victorySub: 'Вы покинули Соколиную Цитадель за мгновение до детонации.',
    gameOverTitle: 'Агент потерян',
    gameOverTime: 'Время эвакуации истекло — крепость обрушилась.',
    gameOverHp: 'Боец пал при выполнении задания.',
    rankLabel: 'Ранг',
    timeLabel: 'Время',
    enemiesLabel: 'Нейтрализовано врагов',
    hintElevatorUp: '[E] Лестница вверх',
    hintElevatorDown: '[E] Лестница вниз',
    hintPlantCharge: '[E] Заложить заряд саботажа',
    hintNeedCharge: 'Нужен заряд взрывчатки!',
    hintEscapeNow: '[E] Эвакуироваться из крепости!',
    hintEscapeLocked: 'Сначала заложите все 6 узлов саботажа',
    hintDoorLocked: 'Нужен ключ:',
    keyNames: {
      brass: 'Латунный',
      iron: 'Железный',
      gold: 'Золотой',
    },
    legendTitle: 'Обозначения на карте',
    legendPlayer: 'Вы',
    legendUp: 'Лестница вверх',
    legendDown: 'Лестница вниз',
    legendNode: 'Узел саботажа',
    legendPrisoner: 'Пленный',
    legendExit: 'Ворота (Вход / Выход)',
    profileTitle: 'Профиль оперативника',
    levelShort: 'Ур.',
    xpLabel: 'Опыт',
    careerRuns: 'Вылетов',
    careerWins: 'Побед',
    xpEarnedLabel: 'Получено опыта',
    exportSave: 'Скачать сохранение',
    importSave: 'Загрузить сохранение',
    importSuccess: 'Прогресс и опыт успешно восстановлены!',
    importError: 'Неверный файл сохранения.',
    operativeTitles: [
      'Рекрут',
      'Разведчик',
      'Оперативник',
      'Диверсант',
      'Ветеран',
      'Мастер Цитадели',
    ],
  },
  en: {
    gameTitle: "Falcon's Keep",
    gameSubtitle: 'Operation Iron Talon',
    briefingLead:
      'Infiltrate the alpine Syndicate fortress, rescue captured operatives, recover stolen relics, and arm six demolition nodes across the keep.',
    startGame: 'Start Mission',
    resumeGame: 'Resume',
    restartGame: 'Restart Mission',
    backToMenu: 'Main Menu',
    playAgain: 'Play Again',
    difficulty: 'Difficulty',
    diffNames: {
      recruit: 'Recruit',
      operative: 'Operative',
      veteran: 'Veteran',
    },
    controlsTitle: 'Controls',
    controlsMove: 'WASD / Arrows — Move',
    controlsShoot: 'Mouse + Click or Space — Fire',
    controlsInteract: 'E / F — Stairs, Charges, Doors',
    controlsPause: 'Esc / P / M — Pause & Floor Map',
    crtLabel: '1987 CRT Filter',
    soundLabel: 'SFX',
    musicLabel: 'Synth Beat',
    touchLabel: 'Touch Controls',
    recordsTitle: 'High Scores',
    noRecords: 'No completed runs yet.',
    missionObjectives: 'Mission Objectives',
    objSabotage: 'Arm all 6 Sabotage Nodes (1 per floor)',
    objPrisoners: 'Rescue imprisoned operatives from detention cells',
    objLoot: 'Recover stolen chalices, paintings, and cipher ledgers',
    objEscape: 'Escape through the Floor 1 South Gate before detonation',
    hudHp: 'Armor / HP',
    hudWounds: 'HP',
    hudAmmo: 'AMMO',
    hudKeys: 'KEYS',
    hudCharges: 'C4',
    hudNodes: 'NODES',
    hudPrisoners: 'RESCUED',
    hudLoot: 'LOOT',
    hudFloor: 'FLOOR',
    hudScore: 'SCORE',
    missionSplash: 'MISSION',
    missionSplashHint: 'Press any key to deploy',
    paletteLabel: 'Palette: 1987 Retro',
    legendEntitiesTitle: 'Field Identification',
    entityPlayer: 'You (Green Operative)',
    entitySentry: 'Sentry Guard (Cyan)',
    entityOfficer: 'Officer (Crimson)',
    entityHeavy: 'Heavy Trooper (White)',
    entityCrateBarrel: 'Supply Crate / Explosive Barrel',
    entityNode: 'Sabotage Node (Plant C4)',
    escapeBanner: 'ALERT! SELF-DESTRUCT ARMED — REACH FLOOR 1 SOUTH GATE!',
    pauseTitle: 'Tactical Pause & Blueprint',
    floorMap: 'Floor Blueprints',
    victoryTitle: 'Mission Accomplished!',
    victorySub: "You cleared Falcon's Keep moments before the charges blew.",
    gameOverTitle: 'Operative Down',
    gameOverTime: 'Detonation timer expired before extraction.',
    gameOverHp: 'Eliminated behind enemy lines.',
    rankLabel: 'Rank',
    timeLabel: 'Time',
    enemiesLabel: 'Hostiles Neutralized',
    hintElevatorUp: '[E] Stairs Up',
    hintElevatorDown: '[E] Stairs Down',
    hintPlantCharge: '[E] Arm Demolition Charge',
    hintNeedCharge: 'Demolition Charge required!',
    hintEscapeNow: '[E] Extract from Fortress!',
    hintEscapeLocked: 'Arm all 6 Sabotage Nodes before extracting',
    hintDoorLocked: 'Requires key:',
    keyNames: {
      brass: 'Brass',
      iron: 'Iron',
      gold: 'Gold',
    },
    legendTitle: 'Map Legend',
    legendPlayer: 'You',
    legendUp: 'Stairs Up',
    legendDown: 'Stairs Down',
    legendNode: 'Sabotage Node',
    legendPrisoner: 'Prisoner',
    legendExit: 'Entry / Exit Gate',
    profileTitle: 'Operative Profile',
    levelShort: 'Lv.',
    xpLabel: 'XP',
    careerRuns: 'Runs',
    careerWins: 'Wins',
    xpEarnedLabel: 'XP Earned',
    exportSave: 'Export Save',
    importSave: 'Import Save',
    importSuccess: 'Progress and XP restored!',
    importError: 'Invalid save file.',
    operativeTitles: [
      'Recruit',
      'Scout',
      'Operative',
      'Saboteur',
      'Veteran',
      'Citadel Legend',
    ],
  },
} as const;
