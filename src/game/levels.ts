import {
  DestructibleEntity,
  DIFFICULTY_CONFIG,
  Difficulty,
  EnemyEntity,
  EnemyKind,
  FloorState,
  ItemEntity,
  ItemKind,
  PrisonerEntity,
  TILE_SIZE,
  TileKind,
  TorchLight,
} from './types';

interface RawEnemyDef {
  kind: EnemyKind;
  tx: number;
  ty: number;
  patrol?: Array<[number, number]>;
}

interface RawItemDef {
  kind: ItemKind;
  tx: number;
  ty: number;
}

interface RawDestructibleDef {
  kind: 'crate' | 'barrel';
  tx: number;
  ty: number;
  dropLoot?: ItemKind;
}

interface RawPrisonerDef {
  name: string;
  tx: number;
  ty: number;
}

interface RawFloorBlueprint {
  index: number;
  nameRu: string;
  nameEn: string;
  map: string[];
  spawnUp: [number, number]; // Where player appears when arriving from floor below (or start)
  spawnDown: [number, number]; // Where player appears when coming down from floor above
  sabotagePos: [number, number];
  torches: Array<[number, number, string?]>;
  enemies: RawEnemyDef[];
  items: RawItemDef[];
  destructibles: RawDestructibleDef[];
  prisoners: RawPrisonerDef[];
}

const CHAR_TO_TILE: Record<string, TileKind> = {
  '#': 'wall',
  '%': 'cracked_wall',
  '.': 'floor_stone',
  ',': 'floor_carpet',
  ';': 'floor_vault',
  d: 'door_wood',
  b: 'door_brass',
  i: 'door_iron',
  g: 'door_gold',
  '=': 'bars',
  U: 'elevator_up',
  D: 'elevator_down',
  E: 'extraction',
  O: 'pillar',
  T: 'table',
  N: 'sabotage_node',
};

const FLOOR_1: RawFloorBlueprint = {
  index: 0,
  nameRu: 'Этаж 1: Двор и Караулка',
  nameEn: 'Floor 1: Courtyard & Guardhouse',
  // 34 cols x 22 rows
  map: [
    '##################################',
    '#......#,,,,,,#....#;;;;;;;;;;;;;#',
    '#.T..T.#,T,,T,#.U..#;...O....O...#',
    '#......d,,,,,,b....#;............#',
    '#......#,,,,,,#....#;....N.......#',
    '###d######b#####b#####;..........#',
    '#........#......#....b;..........#',
    '#.O....O.#......#....#;;;;;b######',
    '#........d......#....%...........#',
    '#........#..====b....#..T....T...#',
    '#..T..T..###d######d######d#######',
    '#........#.......................#',
    '###d######...O.......O...........#',
    '#......#.........................#',
    '#.T....d.......O.......O.........#',
    '#......#.........................#',
    '#......###d#########d#####d#######',
    '#........#.........#.............#',
    '#..O.....d.........d.....T...T...#',
    '#........#.........#.............#',
    '#........#....E....#.............#',
    '##################################',
  ],
  spawnUp: [14, 19],
  spawnDown: [16, 3],
  sabotagePos: [25, 4],
  torches: [
    [11, 19, '#f59e0b'],
    [17, 19, '#f59e0b'],
    [12, 12, '#f59e0b'],
    [22, 12, '#f59e0b'],
    [4, 8, '#fb923c'],
    [23, 2, '#38bdf8'],
    [16, 1, '#f59e0b'],
    [3, 2, '#f59e0b'],
  ],
  enemies: [
    { kind: 'sentry', tx: 14, ty: 14, patrol: [[12, 14], [20, 14]] },
    { kind: 'sentry', tx: 26, ty: 13, patrol: [[24, 12], [29, 14]] },
    { kind: 'sentry', tx: 5, ty: 18, patrol: [[3, 18], [7, 18]] },
    { kind: 'hound', tx: 4, ty: 8, patrol: [[2, 7], [7, 9]] },
    { kind: 'sentry', tx: 4, ty: 3, patrol: [[2, 2], [5, 4]] },
    { kind: 'officer', tx: 11, ty: 3, patrol: [[9, 2], [12, 4]] },
    { kind: 'sentry', tx: 26, ty: 9, patrol: [[23, 8], [30, 9]] },
    { kind: 'officer', tx: 28, ty: 4, patrol: [[23, 3], [30, 5]] },
    { kind: 'heavy', tx: 17, ty: 4, patrol: [[15, 3], [18, 4]] },
  ],
  items: [
    { kind: 'key_brass', tx: 2, ty: 1 },
    { kind: 'ammo', tx: 5, ty: 1 },
    { kind: 'ration', tx: 2, ty: 15 },
    { kind: 'ammo', tx: 29, ty: 19 },
    { kind: 'treasure_chalice', tx: 31, ty: 18 },
    { kind: 'charge', tx: 27, ty: 2 },
    { kind: 'key_iron', tx: 31, ty: 5 },
    { kind: 'treasure_painting', tx: 10, ty: 1 },
    { kind: 'medkit', tx: 23, ty: 1 },
    { kind: 'ammo', tx: 18, ty: 1 },
  ],
  destructibles: [
    { kind: 'crate', tx: 2, ty: 19, dropLoot: 'ammo' },
    { kind: 'crate', tx: 31, ty: 17, dropLoot: 'ration' },
    { kind: 'crate', tx: 6, ty: 13, dropLoot: 'treasure_chalice' },
    { kind: 'barrel', tx: 20, ty: 8 },
    { kind: 'barrel', tx: 18, ty: 13 },
    { kind: 'crate', tx: 1, ty: 4, dropLoot: 'medkit' },
    { kind: 'crate', tx: 31, ty: 8, dropLoot: 'ammo' },
    { kind: 'barrel', tx: 24, ty: 5 },
  ],
  prisoners: [
    { name: 'Агент В. Орлов', tx: 13, ty: 7 },
    { name: 'Агент К. Лисицын', tx: 30, ty: 3 },
  ],
};

const FLOOR_2: RawFloorBlueprint = {
  index: 1,
  nameRu: 'Этаж 2: Хранилище и Камеры',
  nameEn: 'Floor 2: Vault & Detention Block',
  map: [
    '##################################',
    '#;;;;;;#..#............#;;;;;;;;;#',
    '#;N..T.#..#.....U......#;..O...O.#',
    '#;;;;;;i..#............#;........#',
    '#;;;;;;#..#####i########;........#',
    '###i#####..............i;..T..T..#',
    '#.......#...O......O...#;........#',
    '#..====.#..............#####g#####',
    '#.......d..............#,,,,,,,,,#',
    '###d#####......T.......d,,T,,,T,,#',
    '#.......#..............#,,,,,,,,,#',
    '#..===..#...O......O...####d######',
    '#.......i..............%.........#',
    '###d#####d#####d#####..#..O...O..#',
    '#......#.......#.......#.........#',
    '#.T..T.d.......d..T....d.........#',
    '#......#...D...#.......#..T...T..#',
    '#......#.......#.......#.........#',
    '#......d.......d.......###i#######',
    '#......#.......#.................#',
    '#......#.......#.................#',
    '##################################',
  ],
  spawnUp: [11, 18],
  spawnDown: [16, 3],
  sabotagePos: [2, 2],
  torches: [
    [9, 16, '#f59e0b'],
    [13, 16, '#f59e0b'],
    [12, 8, '#f59e0b'],
    [20, 8, '#f59e0b'],
    [25, 3, '#38bdf8'],
    [5, 3, '#38bdf8'],
    [28, 9, '#f59e0b'],
    [14, 2, '#f59e0b'],
  ],
  enemies: [
    { kind: 'sentry', tx: 18, ty: 16, patrol: [[17, 15], [21, 19]] },
    { kind: 'sentry', tx: 27, ty: 15, patrol: [[25, 14], [30, 17]] },
    { kind: 'officer', tx: 28, ty: 19, patrol: [[22, 19], [31, 20]] },
    { kind: 'hound', tx: 15, ty: 10, patrol: [[11, 7], [20, 11]] },
    { kind: 'heavy', tx: 16, ty: 7, patrol: [[12, 6], [20, 8]] },
    { kind: 'officer', tx: 27, ty: 4, patrol: [[25, 3], [31, 5]] },
    { kind: 'heavy', tx: 27, ty: 9, patrol: [[25, 8], [30, 10]] },
    { kind: 'officer', tx: 5, ty: 4, patrol: [[2, 3], [5, 4]] },
    { kind: 'sentry', tx: 3, ty: 17, patrol: [[2, 15], [5, 19]] },
    { kind: 'heavy', tx: 16, ty: 2, patrol: [[13, 2], [20, 3]] },
  ],
  items: [
    { kind: 'ammo', tx: 1, ty: 19 },
    { kind: 'medkit', tx: 5, ty: 19 },
    { kind: 'key_iron', tx: 2, ty: 14 }, // Backup Iron Key
    { kind: 'charge', tx: 31, ty: 20 },
    { kind: 'treasure_cipher', tx: 25, ty: 1 },
    { kind: 'treasure_chalice', tx: 31, ty: 1 },
    { kind: 'key_gold', tx: 31, ty: 10 },
    { kind: 'ration', tx: 18, ty: 11 },
    { kind: 'treasure_painting', tx: 5, ty: 1 },
    { kind: 'ammo', tx: 21, ty: 14 },
  ],
  destructibles: [
    { kind: 'barrel', tx: 22, ty: 12 },
    { kind: 'crate', tx: 31, ty: 14, dropLoot: 'ammo' },
    { kind: 'crate', tx: 1, ty: 14, dropLoot: 'ration' },
    { kind: 'barrel', tx: 13, ty: 6 },
    { kind: 'crate', tx: 25, ty: 6, dropLoot: 'medkit' },
    { kind: 'crate', tx: 12, ty: 1, dropLoot: 'treasure_chalice' },
    { kind: 'barrel', tx: 6, ty: 2 },
  ],
  prisoners: [
    { name: 'Агент М. Соболева', tx: 2, ty: 6 },
    { name: 'Агент Д. Громов', tx: 2, ty: 10 },
  ],
};

const FLOOR_3: RawFloorBlueprint = {
  index: 2,
  nameRu: 'Этаж 3: Командная Башня',
  nameEn: 'Floor 3: Command Tower',
  map: [
    '##################################',
    '#,,,,,,#;;;;;;;;;;;;;;;;;;#,,,,,,#',
    '#,T..T,#;..O..........O...#,,T,,,#',
    '#,,,,,,#;........N........#,,,,,,#',
    '#,,,,,,g;.................g,,,,,,#',
    '###d####;..T..........T...####d###',
    '#......######g######g######......#',
    '#.O..O.#..................#..O...#',
    '#......i..................i......#',
    '#......#....O........O....#......#',
    '#..T...#..................#...T..#',
    '###d######d############d######d###',
    '#........#..............#........#',
    '#..====..#..............#..====..#',
    '#........d......T.......d........#',
    '#........#..............#........#',
    '###d######..O........O..######d###',
    '#........#..............#........#',
    '#..T.....d......D.......d.....T..#',
    '#........#..............#........#',
    '#........#..............#........#',
    '##################################',
  ],
  spawnUp: [16, 17],
  spawnDown: [16, 17],
  sabotagePos: [17, 3],
  torches: [
    [11, 18, '#f59e0b'],
    [21, 18, '#f59e0b'],
    [11, 8, '#f59e0b'],
    [21, 8, '#f59e0b'],
    [11, 2, '#38bdf8'],
    [23, 2, '#38bdf8'],
    [2, 2, '#f59e0b'],
    [30, 2, '#f59e0b'],
  ],
  enemies: [
    { kind: 'sentry', tx: 14, ty: 14, patrol: [[11, 14], [21, 14]] },
    { kind: 'officer', tx: 4, ty: 19, patrol: [[2, 18], [6, 20]] },
    { kind: 'hound', tx: 28, ty: 19, patrol: [[26, 18], [31, 20]] },
    { kind: 'officer', tx: 4, ty: 8, patrol: [[2, 7], [6, 10]] },
    { kind: 'heavy', tx: 16, ty: 9, patrol: [[11, 8], [21, 10]] },
    { kind: 'hound', tx: 28, ty: 8, patrol: [[27, 7], [31, 10]] },
    { kind: 'heavy', tx: 13, ty: 3, patrol: [[10, 2], [15, 5]] },
    { kind: 'heavy', tx: 21, ty: 3, patrol: [[18, 2], [23, 5]] },
    { kind: 'officer', tx: 3, ty: 3, patrol: [[2, 2], [5, 4]] },
    { kind: 'officer', tx: 29, ty: 3, patrol: [[28, 2], [31, 4]] },
  ],
  items: [
    { kind: 'charge', tx: 2, ty: 20 },
    { kind: 'charge', tx: 31, ty: 20 }, // Spare charge
    { kind: 'ammo', tx: 2, ty: 17 },
    { kind: 'medkit', tx: 30, ty: 17 },
    { kind: 'key_gold', tx: 1, ty: 6 }, // Backup Gold Key
    { kind: 'treasure_cipher', tx: 5, ty: 1 },
    { kind: 'treasure_painting', tx: 31, ty: 1 },
    { kind: 'treasure_chalice', tx: 17, ty: 1 },
    { kind: 'medkit', tx: 10, ty: 7 },
    { kind: 'ammo', tx: 22, ty: 7 },
  ],
  destructibles: [
    { kind: 'crate', tx: 7, ty: 19, dropLoot: 'ammo' },
    { kind: 'crate', tx: 26, ty: 17, dropLoot: 'ration' },
    { kind: 'barrel', tx: 14, ty: 8 },
    { kind: 'barrel', tx: 19, ty: 8 },
    { kind: 'crate', tx: 1, ty: 10, dropLoot: 'medkit' },
    { kind: 'crate', tx: 31, ty: 10, dropLoot: 'treasure_chalice' },
    { kind: 'barrel', tx: 17, ty: 4 },
  ],
  prisoners: [
    { name: 'Агент Е. Волкова', tx: 4, ty: 14 },
    { name: 'Агент Н. Кречет', tx: 29, ty: 14 },
  ],
};

function createEnemy(
  id: string,
  def: RawEnemyDef,
  difficulty: Difficulty
): EnemyEntity {
  const cfg = DIFFICULTY_CONFIG[difficulty];
  const baseStats: Record<
    EnemyKind,
    { hp: number; speed: number; radius: number }
  > = {
    sentry: { hp: 45, speed: 78, radius: 13 },
    officer: { hp: 70, speed: 94, radius: 13 },
    heavy: { hp: 120, speed: 62, radius: 15 },
    hound: { hp: 36, speed: 145, radius: 11 },
  };
  const stats = baseStats[def.kind];
  const hp = Math.round(stats.hp * cfg.enemyHpMult);

  return {
    id,
    kind: def.kind,
    x: (def.tx + 0.5) * TILE_SIZE,
    y: (def.ty + 0.5) * TILE_SIZE,
    vx: 0,
    vy: 0,
    angle: Math.random() * Math.PI * 2,
    radius: stats.radius,
    hp,
    maxHp: hp,
    speed: stats.speed,
    alerted: false,
    alertTimer: 0,
    shootCooldown: 0.4 + Math.random() * 0.6,
    telegraphTimer: 0,
    patrolPoints: (def.patrol ?? [[def.tx, def.ty]]).map(([px, py]) => ({
      x: (px + 0.5) * TILE_SIZE,
      y: (py + 0.5) * TILE_SIZE,
    })),
    patrolIndex: 0,
    walkPhase: Math.random() * Math.PI * 2,
    hitFlashTimer: 0,
    alive: true,
  };
}

function buildFloor(
  bp: RawFloorBlueprint,
  difficulty: Difficulty
): FloorState {
  const height = bp.map.length;
  const width = bp.map[0].length;
  const tiles: TileKind[][] = [];
  const explored: boolean[][] = [];

  for (let y = 0; y < height; y++) {
    const row: TileKind[] = [];
    const expRow: boolean[] = [];
    const line = bp.map[y];
    for (let x = 0; x < width; x++) {
      const ch = line[x] ?? '#';
      row.push(CHAR_TO_TILE[ch] ?? 'wall');
      expRow.push(false);
    }
    tiles.push(row);
    explored.push(expRow);
  }

  const torches: TorchLight[] = bp.torches.map(([tx, ty, color], idx) => ({
    x: (tx + 0.5) * TILE_SIZE,
    y: (ty + 0.5) * TILE_SIZE,
    color: color ?? '#f59e0b',
    radius: 170,
    phase: idx * 1.37,
  }));

  const enemies: EnemyEntity[] = bp.enemies.map((e, idx) =>
    createEnemy(`f${bp.index}_e${idx}`, e, difficulty)
  );

  const items: ItemEntity[] = bp.items.map((it, idx) => ({
    id: `f${bp.index}_i${idx}`,
    kind: it.kind,
    x: (it.tx + 0.5) * TILE_SIZE,
    y: (it.ty + 0.5) * TILE_SIZE,
    collected: false,
    bobOffset: idx * 0.7,
  }));

  const destructibles: DestructibleEntity[] = bp.destructibles.map((d, idx) => ({
    id: `f${bp.index}_d${idx}`,
    kind: d.kind,
    x: (d.tx + 0.5) * TILE_SIZE,
    y: (d.ty + 0.5) * TILE_SIZE,
    hp: d.kind === 'barrel' ? 20 : 30,
    maxHp: d.kind === 'barrel' ? 20 : 30,
    destroyed: false,
    dropLoot: d.dropLoot,
  }));

  const prisoners: PrisonerEntity[] = bp.prisoners.map((p, idx) => ({
    id: `f${bp.index}_p${idx}`,
    name: p.name,
    x: (p.tx + 0.5) * TILE_SIZE,
    y: (p.ty + 0.5) * TILE_SIZE,
    rescued: false,
    animOffset: idx * 1.1,
  }));

  return {
    index: bp.index,
    nameRu: bp.nameRu,
    nameEn: bp.nameEn,
    width,
    height,
    tiles,
    explored,
    torches,
    enemies,
    items,
    destructibles,
    prisoners,
    scorchMarks: [],
    spawnUp: {
      x: (bp.spawnUp[0] + 0.5) * TILE_SIZE,
      y: (bp.spawnUp[1] + 0.5) * TILE_SIZE,
    },
    spawnDown: {
      x: (bp.spawnDown[0] + 0.5) * TILE_SIZE,
      y: (bp.spawnDown[1] + 0.5) * TILE_SIZE,
    },
    sabotagePos: { tx: bp.sabotagePos[0], ty: bp.sabotagePos[1] },
  };
}

export function createCampaignFloors(difficulty: Difficulty): FloorState[] {
  return [
    buildFloor(FLOOR_1, difficulty),
    buildFloor(FLOOR_2, difficulty),
    buildFloor(FLOOR_3, difficulty),
  ];
}
