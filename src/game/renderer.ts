import {
  BulletEntity,
  DestructibleEntity,
  EnemyEntity,
  FloatingText,
  FloorState,
  ItemEntity,
  Language,
  Particle,
  PlayerState,
  PrisonerEntity,
  TILE_SIZE,
  TileKind,
} from './types';

export interface RenderContext {
  floor: FloorState;
  player: PlayerState;
  bullets: BulletEntity[];
  particles: Particle[];
  floatingTexts: FloatingText[];
  cameraX: number;
  cameraY: number;
  shakeX: number;
  shakeY: number;
  time: number;
  escapeActive: boolean;
  escapeTimer: number;
  language: Language;
}

const COLORS = {
  voidBg: '#040507',
  floorStone: '#07090d',
  floorCarpet: '#0c1636',
  floorVault: '#0b1322',
  brickBase: '#eab308',
  brickLight: '#fde047',
  brickShadow: '#a16207',
  mortar: '#09090b',
  crackedBrick: '#ea580c',
  doorWood: '#c26d27',
  doorBrass: '#22d3ee',
  doorIron: '#e2e8f0',
  doorGold: '#fde047',
  pillar: '#ca8a04',
  tableGreen: '#22c55e',
  tableDark: '#14532d',
};

function drawTile(
  ctx: CanvasRenderingContext2D,
  tile: TileKind,
  tx: number,
  ty: number,
  time: number,
  escapeActive: boolean,
  floorIndex: number,
  language: Language
): void {
  const px = tx * TILE_SIZE;
  const py = ty * TILE_SIZE;

  // High-contrast dark floor base
  if (tile !== 'wall' && tile !== 'cracked_wall' && tile !== 'void') {
    if (tile === 'floor_carpet') {
      ctx.fillStyle = COLORS.floorCarpet;
      ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
      ctx.fillStyle = 'rgba(56, 189, 248, 0.08)';
      if ((tx + ty) % 2 === 0) {
        ctx.fillRect(px + 4, py + 4, TILE_SIZE - 8, TILE_SIZE - 8);
      }
    } else if (
      tile === 'floor_vault' ||
      tile === 'sabotage_node' ||
      tile === 'sabotage_armed'
    ) {
      ctx.fillStyle = COLORS.floorVault;
      ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.14)';
      ctx.lineWidth = 1;
      ctx.strokeRect(px + 2, py + 2, TILE_SIZE - 4, TILE_SIZE - 4);
    } else {
      ctx.fillStyle = COLORS.floorStone;
      ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
      ctx.fillStyle = '#151b26';
      ctx.fillRect(px + 2, py + 2, 2, 2);
      ctx.fillRect(px + TILE_SIZE / 2, py + TILE_SIZE / 2, 2, 2);
    }
  }

  switch (tile) {
    case 'void': {
      ctx.fillStyle = COLORS.voidBg;
      ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
      break;
    }
    case 'wall': {
      ctx.fillStyle = COLORS.mortar;
      ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);

      const brickH = 8;
      const rows = 4;
      for (let r = 0; r < rows; r++) {
        const by = py + 2 + r * 10;
        const offset = r % 2 === 0 ? 0 : 10;
        for (let bx = -offset; bx < TILE_SIZE; bx += 20) {
          const x0 = Math.max(px + 1, px + bx + 1);
          const x1 = Math.min(px + TILE_SIZE - 1, px + bx + 19);
          const bw = x1 - x0;
          if (bw <= 2) continue;
          ctx.fillStyle = COLORS.brickBase;
          ctx.fillRect(x0, by, bw, brickH);
          ctx.fillStyle = COLORS.brickLight;
          ctx.fillRect(x0, by, bw, 2);
          ctx.fillStyle = COLORS.brickShadow;
          ctx.fillRect(x0, by + brickH - 2, bw, 2);
        }
      }
      break;
    }
    case 'cracked_wall': {
      ctx.fillStyle = COLORS.mortar;
      ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
      ctx.fillStyle = COLORS.crackedBrick;
      ctx.fillRect(px + 2, py + 2, TILE_SIZE - 4, TILE_SIZE - 4);
      ctx.fillStyle = '#451a03';
      ctx.fillRect(px + 12, py + 4, 4, 14);
      ctx.fillRect(px + 16, py + 14, 10, 4);
      ctx.fillRect(px + 20, py + 18, 4, 16);
      ctx.strokeStyle = '#fde047';
      ctx.globalAlpha = 0.55 + Math.sin(time * 5) * 0.35;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(px + 8, py + 8);
      ctx.lineTo(px + 20, py + 20);
      ctx.lineTo(px + 14, py + 32);
      ctx.stroke();
      ctx.globalAlpha = 1;
      break;
    }
    case 'pillar': {
      ctx.fillStyle = COLORS.mortar;
      ctx.fillRect(px + 4, py + 4, TILE_SIZE - 8, TILE_SIZE - 8);
      ctx.fillStyle = COLORS.pillar;
      ctx.fillRect(px + 6, py + 6, TILE_SIZE - 12, TILE_SIZE - 12);
      ctx.fillStyle = COLORS.brickLight;
      ctx.fillRect(px + 8, py + 8, TILE_SIZE - 16, 4);
      ctx.fillStyle = '#09090b';
      ctx.fillRect(px + 14, py + 16, TILE_SIZE - 28, TILE_SIZE - 28);
      break;
    }
    case 'table': {
      ctx.fillStyle = COLORS.tableDark;
      ctx.fillRect(px + 4, py + 7, TILE_SIZE - 8, TILE_SIZE - 12);
      ctx.fillStyle = COLORS.tableGreen;
      ctx.fillRect(px + 4, py + 6, TILE_SIZE - 8, TILE_SIZE - 16);
      ctx.fillStyle = '#86efac';
      ctx.fillRect(px + 6, py + 8, TILE_SIZE - 12, 3);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(px + 12, py + 14, 14, 9);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(px + 14, py + 16, 10, 2);
      ctx.fillRect(px + 14, py + 20, 6, 2);
      break;
    }
    case 'bars': {
      ctx.fillStyle = '#22d3ee';
      for (let bx = 6; bx <= 34; bx += 7) {
        ctx.fillRect(px + bx - 1.5, py + 2, 3, TILE_SIZE - 4);
      }
      ctx.fillStyle = '#0891b2';
      ctx.fillRect(px, py + 17, TILE_SIZE, 5);
      break;
    }
    case 'door_wood':
    case 'door_brass':
    case 'door_iron':
    case 'door_gold': {
      const doorColors: Record<string, string> = {
        door_wood: COLORS.doorWood,
        door_brass: COLORS.doorBrass,
        door_iron: COLORS.doorIron,
        door_gold: COLORS.doorGold,
      };
      const c = doorColors[tile];
      ctx.fillStyle = '#000000';
      ctx.fillRect(px + 1, py + 12, TILE_SIZE - 2, 16);
      ctx.fillStyle = c;
      ctx.fillRect(px + 2, py + 14, TILE_SIZE - 4, 12);
      ctx.fillStyle = '#09090b';
      ctx.fillRect(px + 10, py + 14, 3, 12);
      ctx.fillRect(px + 27, py + 14, 3, 12);
      ctx.fillStyle = '#09090b';
      ctx.fillRect(px + TILE_SIZE / 2 - 4, py + 16, 8, 8);
      ctx.fillStyle =
        tile === 'door_brass'
          ? '#f59e0b'
          : tile === 'door_wood'
            ? '#fde047'
            : '#ffffff';
      ctx.fillRect(px + TILE_SIZE / 2 - 2, py + 18, 4, 4);
      break;
    }
    case 'door_open': {
      ctx.fillStyle = '#475569';
      ctx.fillRect(px + 2, py + 2, 5, 10);
      ctx.fillRect(px + TILE_SIZE - 7, py + 2, 5, 10);
      break;
    }
    case 'elevator_up':
    case 'elevator_down': {
      // Unmistakable stone staircase steps with floor target badge
      const isUp = tile === 'elevator_up';
      const targetFloor = isUp ? floorIndex + 2 : floorIndex;
      const accent = isUp ? '#22d3ee' : '#4ade80';
      const pulse = 0.7 + Math.sin(time * 5) * 0.3;

      ctx.fillStyle = '#0b111a';
      ctx.fillRect(px + 2, py + 2, TILE_SIZE - 4, TILE_SIZE - 4);
      ctx.strokeStyle = accent;
      ctx.lineWidth = 2;
      ctx.strokeRect(px + 2, py + 2, TILE_SIZE - 4, TILE_SIZE - 4);

      // Draw 4 clear staircase steps
      for (let s = 0; s < 4; s++) {
        const sy = py + 6 + s * 7;
        const shade = isUp
          ? 210 - s * 35
          : 105 + s * 35;
        ctx.fillStyle = `rgb(${Math.round(shade * 0.55)}, ${Math.round(shade * 0.7)}, ${Math.round(shade * 0.85)})`;
        ctx.fillRect(px + 6, sy, TILE_SIZE - 12, 4);
      }

      // Direction arrow + target floor label
      ctx.fillStyle = isUp
        ? `rgba(34, 211, 238, ${pulse})`
        : `rgba(74, 222, 128, ${pulse})`;
      ctx.font = 'bold 10px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      const arrow = isUp ? '▲' : '▼';
      const label =
        language === 'ru'
          ? `${arrow}Э${targetFloor}`
          : `${arrow}${targetFloor}F`;
      ctx.fillStyle = '#000000';
      ctx.fillRect(px + 6, py + 13, TILE_SIZE - 12, 14);
      ctx.fillStyle = accent;
      ctx.fillText(label, px + TILE_SIZE / 2, py + 23);
      break;
    }
    case 'extraction': {
      // Entry threshold at mission start ("ВХОД"/"GATE"); glowing escape exit once 6/6 nodes armed ("ВЫХОД!"/"EXIT!")
      const pulse = 0.6 + Math.sin(time * (escapeActive ? 10 : 3)) * 0.4;
      ctx.fillStyle = escapeActive
        ? `rgba(34, 197, 94, ${0.35 + pulse * 0.3})`
        : 'rgba(148, 163, 184, 0.14)';
      ctx.fillRect(px + 2, py + 2, TILE_SIZE - 4, TILE_SIZE - 4);

      // Stone threshold steps leading outside
      for (let s = 0; s < 3; s++) {
        ctx.fillStyle = escapeActive ? '#16a34a' : '#334155';
        ctx.fillRect(px + 5, py + 24 + s * 5, TILE_SIZE - 10, 3);
      }

      ctx.strokeStyle = escapeActive ? '#4ade80' : '#64748b';
      ctx.lineWidth = 2;
      ctx.strokeRect(px + 2, py + 2, TILE_SIZE - 4, TILE_SIZE - 4);

      ctx.fillStyle = escapeActive ? '#f0fdf4' : '#94a3b8';
      ctx.font = 'bold 9px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      const gateText = escapeActive
        ? language === 'ru'
          ? 'ВЫХОД!'
          : 'EXIT!'
        : language === 'ru'
          ? 'ВХОД'
          : 'GATE';
      ctx.fillText(gateText, px + TILE_SIZE / 2, py + 17);
      break;
    }
    case 'sabotage_node':
    case 'sabotage_armed': {
      const armed = tile === 'sabotage_armed';
      const blink = Math.sin(time * (armed ? 12 : 4)) > 0;
      ctx.fillStyle = '#09090b';
      ctx.fillRect(px + 4, py + 4, TILE_SIZE - 8, TILE_SIZE - 8);
      ctx.strokeStyle = armed ? '#ef4444' : '#22d3ee';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(px + 5, py + 5, TILE_SIZE - 10, TILE_SIZE - 10);
      ctx.fillStyle = armed
        ? blink
          ? '#ef4444'
          : '#7f1d1d'
        : blink
          ? '#22d3ee'
          : '#0284c7';
      ctx.fillRect(px + 12, py + 12, 16, 16);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(px + 17, py + 17, 6, 6);
      break;
    }
  }
}

function drawDestructible(
  ctx: CanvasRenderingContext2D,
  d: DestructibleEntity
): void {
  if (d.destroyed) return;
  const s = 28;
  const x = Math.round(d.x - s / 2);
  const y = Math.round(d.y - s / 2);

  if (d.kind === 'crate') {
    ctx.fillStyle = '#facc15';
    ctx.fillRect(x, y, s, s);
    ctx.strokeStyle = '#09090b';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(x + 1, y + 1, s - 2, s - 2);
    ctx.fillStyle = '#09090b';
    ctx.fillRect(x + 4, y + 7, s - 8, 3);
    ctx.fillRect(x + 4, y + 18, s - 8, 3);
    ctx.fillRect(x + 12, y + 4, 4, s - 8);
  } else {
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(x + 2, y + 1, s - 4, s - 2);
    ctx.strokeStyle = '#09090b';
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 2, y + 1, s - 4, s - 2);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(x + 3, y + 10, s - 6, 8);
    ctx.fillStyle = '#09090b';
    ctx.fillRect(d.x - 3, d.y - 3, 6, 6);
  }
}

function drawItem(
  ctx: CanvasRenderingContext2D,
  item: ItemEntity,
  time: number
): void {
  if (item.collected) return;
  const bob = Math.sin(time * 4 + item.bobOffset) * 2;
  const x = Math.round(item.x);
  const y = Math.round(item.y + bob);

  switch (item.kind) {
    case 'ammo': {
      ctx.fillStyle = '#4ade80';
      ctx.fillRect(x - 10, y - 7, 20, 14);
      ctx.strokeStyle = '#052e16';
      ctx.lineWidth = 2;
      ctx.strokeRect(x - 10, y - 7, 20, 14);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(x - 6, y - 4, 3, 8);
      ctx.fillRect(x - 1, y - 4, 3, 8);
      ctx.fillRect(x + 4, y - 4, 3, 8);
      break;
    }
    case 'medkit': {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(x - 10, y - 8, 20, 16);
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2;
      ctx.strokeRect(x - 10, y - 8, 20, 16);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(x - 2.5, y - 5.5, 5, 11);
      ctx.fillRect(x - 5.5, y - 2.5, 11, 5);
      break;
    }
    case 'ration': {
      ctx.fillStyle = '#10b981';
      ctx.fillRect(x - 8, y - 6, 16, 12);
      ctx.fillStyle = '#ecfdf5';
      ctx.fillRect(x - 4, y - 2, 8, 4);
      break;
    }
    case 'key_brass':
    case 'key_iron':
    case 'key_gold': {
      const keyColor =
        item.kind === 'key_brass'
          ? '#f59e0b'
          : item.kind === 'key_iron'
            ? '#f8fafc'
            : '#fde047';
      ctx.fillStyle = keyColor;
      ctx.fillRect(x - 11, y - 5, 8, 10);
      ctx.fillStyle = '#06070a';
      ctx.fillRect(x - 9, y - 3, 4, 6);
      ctx.fillStyle = keyColor;
      ctx.fillRect(x - 3, y - 2, 14, 4);
      ctx.fillRect(x + 5, y + 2, 3, 4);
      ctx.fillRect(x + 9, y + 2, 3, 5);
      break;
    }
    case 'charge': {
      const blink = Math.sin(time * 9) > 0;
      ctx.fillStyle = '#fb923c';
      ctx.fillRect(x - 9, y - 7, 18, 14);
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 2;
      ctx.strokeRect(x - 9, y - 7, 18, 14);
      ctx.fillStyle = blink ? '#ef4444' : '#7f1d1d';
      ctx.fillRect(x + 2, y - 4, 5, 5);
      ctx.fillStyle = '#09090b';
      ctx.fillRect(x - 6, y - 3, 6, 6);
      break;
    }
    case 'treasure_chalice': {
      ctx.fillStyle = '#fde047';
      ctx.fillRect(x - 6, y - 8, 12, 7);
      ctx.fillRect(x - 2, y - 1, 4, 6);
      ctx.fillRect(x - 6, y + 5, 12, 3);
      break;
    }
    case 'treasure_painting': {
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(x - 10, y - 8, 20, 16);
      ctx.fillStyle = '#fef3c7';
      ctx.fillRect(x - 7, y - 5, 14, 10);
      ctx.fillStyle = '#2563eb';
      ctx.fillRect(x - 5, y - 3, 6, 6);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(x + 1, y - 1, 4, 4);
      break;
    }
    case 'treasure_cipher': {
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(x - 8, y - 9, 16, 18);
      ctx.strokeStyle = '#0c4a6e';
      ctx.lineWidth = 2;
      ctx.strokeRect(x - 8, y - 9, 16, 18);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(x - 4, y - 4, 8, 2);
      ctx.fillRect(x - 4, y, 8, 2);
      ctx.fillRect(x - 4, y + 4, 6, 2);
      break;
    }
  }
}

function drawPrisoner(
  ctx: CanvasRenderingContext2D,
  p: PrisonerEntity,
  time: number
): void {
  if (p.rescued) return;
  const wave = Math.sin(time * 6 + p.animOffset) * 3;

  ctx.save();
  ctx.translate(Math.round(p.x), Math.round(p.y));

  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(-7, -9, 14, 18);
  ctx.fillStyle = '#0284c7';
  ctx.fillRect(-5, -7, 10, 14);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(6, -8 + wave, 5, 4);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(-4, -5, 8, 10);

  ctx.restore();

  const pulse = 0.6 + Math.sin(time * 7 + p.animOffset) * 0.4;
  ctx.fillStyle = `rgba(56, 189, 248, ${pulse})`;
  ctx.font = 'bold 10px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('SOS', p.x, p.y - 16);
}

function drawHumanoidSoldier(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number,
  walkPhase: number,
  colors: {
    suit: string;
    suitShade: string;
    helmet: string;
    visor: string;
    gunBody: string;
    gunTip: string;
    scale?: number;
  },
  muzzleFlash = false
): void {
  const sc = colors.scale ?? 1;
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  ctx.scale(sc, sc);
  ctx.rotate(angle);

  const stride = Math.sin(walkPhase) * 3.5;
  ctx.fillStyle = colors.suitShade;
  ctx.fillRect(-6 + stride, -11, 7, 4);
  ctx.fillRect(-6 - stride, 7, 7, 4);

  ctx.fillStyle = colors.suit;
  ctx.fillRect(-6, -12, 11, 24);
  ctx.fillStyle = colors.suitShade;
  ctx.fillRect(-6, -12, 3, 24);

  ctx.fillStyle = colors.suit;
  ctx.fillRect(3, -11, 9, 5);
  ctx.fillRect(3, 5, 11, 5);

  ctx.fillStyle = colors.gunBody;
  ctx.fillRect(5, 1, 18, 4);
  ctx.fillStyle = colors.gunTip;
  ctx.fillRect(19, 1.5, 6, 3);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(10, 2, 7, 1.5);

  ctx.fillStyle = colors.helmet;
  ctx.fillRect(-4, -6, 10, 12);
  ctx.fillStyle = colors.visor;
  ctx.fillRect(4, -4, 3, 8);

  if (muzzleFlash) {
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(25, -2, 8, 9);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(26, 1, 9, 3);
  }

  ctx.restore();
}

function drawEnemy(
  ctx: CanvasRenderingContext2D,
  e: EnemyEntity,
  time: number
): void {
  if (!e.alive) return;

  if (e.telegraphTimer > 0 && e.kind !== 'hound') {
    ctx.save();
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(
      e.x + Math.cos(e.angle) * 20,
      e.y + Math.sin(e.angle) * 20
    );
    ctx.lineTo(
      e.x + Math.cos(e.angle) * 180,
      e.y + Math.sin(e.angle) * 180
    );
    ctx.stroke();
    ctx.restore();
  }

  if (e.kind === 'hound') {
    ctx.save();
    ctx.translate(Math.round(e.x), Math.round(e.y));
    ctx.rotate(e.angle);
    const stride = Math.sin(e.walkPhase) * 3;
    ctx.fillStyle = e.hitFlashTimer > 0 ? '#ffffff' : '#fb923c';
    ctx.fillRect(-11, -5, 19, 10);
    ctx.fillStyle = '#fed7aa';
    ctx.fillRect(4 + stride, -8, 5, 3);
    ctx.fillRect(4 - stride, 5, 5, 3);
    ctx.fillRect(-9 - stride, -8, 5, 3);
    ctx.fillRect(-9 + stride, 5, 5, 3);
    ctx.fillStyle = e.hitFlashTimer > 0 ? '#ffffff' : '#f97316';
    ctx.fillRect(6, -6, 8, 12);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(10, -4, 3, 2);
    ctx.fillRect(10, 2, 3, 2);
    ctx.restore();
  } else if (e.kind === 'sentry') {
    drawHumanoidSoldier(ctx, e.x, e.y, e.angle, e.walkPhase, {
      suit: e.hitFlashTimer > 0 ? '#ffffff' : '#22d3ee',
      suitShade: e.hitFlashTimer > 0 ? '#ffffff' : '#0891b2',
      helmet: e.hitFlashTimer > 0 ? '#ffffff' : '#67e8f9',
      visor: '#0f172a',
      gunBody: '#cbd5e1',
      gunTip: '#fde047',
      scale: 1,
    });
  } else if (e.kind === 'officer') {
    drawHumanoidSoldier(ctx, e.x, e.y, e.angle, e.walkPhase, {
      suit: e.hitFlashTimer > 0 ? '#ffffff' : '#f43f5e',
      suitShade: e.hitFlashTimer > 0 ? '#ffffff' : '#9f1239',
      helmet: e.hitFlashTimer > 0 ? '#ffffff' : '#fb7185',
      visor: '#fde047',
      gunBody: '#e2e8f0',
      gunTip: '#f97316',
      scale: 1.04,
    });
  } else {
    drawHumanoidSoldier(ctx, e.x, e.y, e.angle, e.walkPhase, {
      suit: e.hitFlashTimer > 0 ? '#fde047' : '#f1f5f9',
      suitShade: e.hitFlashTimer > 0 ? '#fde047' : '#94a3b8',
      helmet: e.hitFlashTimer > 0 ? '#fde047' : '#cbd5e1',
      visor: '#ef4444',
      gunBody: '#f59e0b',
      gunTip: '#ef4444',
      scale: 1.15,
    });
  }

  if (e.telegraphTimer > 0) {
    ctx.fillStyle = '#ef4444';
    ctx.font = 'bold 14px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('!!', e.x, e.y - e.radius - 9);
  } else if (e.alerted) {
    const p = 0.65 + Math.sin(time * 8) * 0.35;
    ctx.fillStyle = `rgba(250, 204, 21, ${p})`;
    ctx.font = 'bold 12px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('!', e.x, e.y - e.radius - 8);
  }

  if (e.hp < e.maxHp) {
    const bw = 26;
    const bx = e.x - bw / 2;
    const by = e.y + e.radius + 7;
    ctx.fillStyle = '#09090b';
    ctx.fillRect(bx - 1, by - 1, bw + 2, 6);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(bx, by, bw * Math.max(0, e.hp / e.maxHp), 4);
  }
}

function drawPlayer(ctx: CanvasRenderingContext2D, player: PlayerState): void {
  if (player.invulnTimer > 0 && Math.floor(player.invulnTimer * 18) % 2 === 0) {
    ctx.globalAlpha = 0.45;
  }

  drawHumanoidSoldier(
    ctx,
    player.x,
    player.y,
    player.angle,
    player.walkPhase,
    {
      suit: '#4ade80',
      suitShade: '#15803d',
      helmet: '#facc15',
      visor: '#052e16',
      gunBody: '#fde047',
      gunTip: '#ffffff',
      scale: 1.05,
    },
    player.muzzleFlashTimer > 0
  );

  ctx.globalAlpha = 1;
}

function findEscapeTarget(floor: FloorState): { x: number; y: number } | null {
  const targetTile: TileKind = floor.index === 0 ? 'extraction' : 'elevator_down';
  for (let ty = 0; ty < floor.height; ty++) {
    for (let tx = 0; tx < floor.width; tx++) {
      if (floor.tiles[ty][tx] === targetTile) {
        return { x: (tx + 0.5) * TILE_SIZE, y: (ty + 0.5) * TILE_SIZE };
      }
    }
  }
  return null;
}

export function renderGameFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  rc: RenderContext
): void {
  const { floor, player, cameraX, cameraY, shakeX, shakeY, time } = rc;

  ctx.fillStyle = COLORS.voidBg;
  ctx.fillRect(0, 0, width, height);

  ctx.save();
  ctx.translate(Math.round(-cameraX + shakeX), Math.round(-cameraY + shakeY));

  const startCol = Math.max(0, Math.floor(cameraX / TILE_SIZE) - 1);
  const endCol = Math.min(
    floor.width - 1,
    Math.ceil((cameraX + width) / TILE_SIZE) + 1
  );
  const startRow = Math.max(0, Math.floor(cameraY / TILE_SIZE) - 1);
  const endRow = Math.min(
    floor.height - 1,
    Math.ceil((cameraY + height) / TILE_SIZE) + 1
  );

  for (let ty = startRow; ty <= endRow; ty++) {
    for (let tx = startCol; tx <= endCol; tx++) {
      drawTile(
        ctx,
        floor.tiles[ty][tx],
        tx,
        ty,
        time,
        rc.escapeActive,
        floor.index,
        rc.language
      );
    }
  }

  for (const s of floor.scorchMarks) {
    const grad = ctx.createRadialGradient(s.x, s.y, 2, s.x, s.y, s.radius);
    grad.addColorStop(0, `rgba(180, 83, 9, ${s.alpha * 0.4})`);
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
    ctx.fill();
  }

  for (const item of floor.items) {
    drawItem(ctx, item, time);
  }
  for (const d of floor.destructibles) {
    drawDestructible(ctx, d);
  }
  for (const p of floor.prisoners) {
    drawPrisoner(ctx, p, time);
  }

  for (const e of floor.enemies) {
    drawEnemy(ctx, e, time);
  }
  drawPlayer(ctx, player);

  // Escape compass arrow orbiting player toward Stairs Down / Exit Gate
  if (rc.escapeActive) {
    const target = findEscapeTarget(floor);
    if (target) {
      const dx = target.x - player.x;
      const dy = target.y - player.y;
      if (Math.hypot(dx, dy) > 36) {
        const ang = Math.atan2(dy, dx);
        const pulse = 0.65 + Math.sin(time * 9) * 0.35;
        ctx.save();
        ctx.translate(
          player.x + Math.cos(ang) * 32,
          player.y + Math.sin(ang) * 32
        );
        ctx.rotate(ang);
        ctx.fillStyle = `rgba(74, 222, 128, ${pulse})`;
        ctx.beginPath();
        ctx.moveTo(9, 0);
        ctx.lineTo(-5, -6);
        ctx.lineTo(-2, 0);
        ctx.lineTo(-5, 6);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    }
  }

  for (const b of rc.bullets) {
    ctx.fillStyle = b.fromPlayer ? '#fde047' : '#f43f5e';
    ctx.fillRect(b.x - 4, b.y - 4, 8, 8);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(b.x - 2, b.y - 2, 4, 4);
  }

  for (const pt of rc.particles) {
    const ratio = Math.max(0, pt.life / pt.maxLife);
    ctx.globalAlpha = ratio;
    if (pt.kind === 'ring') {
      ctx.strokeStyle = pt.color;
      ctx.lineWidth = 3 * ratio;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.size * (1 - ratio * 0.7), 0, Math.PI * 2);
      ctx.stroke();
    } else {
      ctx.fillStyle = pt.color;
      const sz = Math.max(2, pt.size * (0.4 + 0.6 * ratio));
      ctx.fillRect(pt.x - sz / 2, pt.y - sz / 2, sz, sz);
    }
  }
  ctx.globalAlpha = 1;

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const t of floor.torches) {
    const flicker = 1 + Math.sin(time * 9 + t.phase) * 0.08;
    const rad = 110 * flicker;
    const tg = ctx.createRadialGradient(t.x, t.y, 4, t.x, t.y, rad);
    if (t.color === '#38bdf8') {
      tg.addColorStop(0, 'rgba(34, 211, 238, 0.14)');
      tg.addColorStop(1, 'rgba(34, 211, 238, 0)');
    } else {
      tg.addColorStop(0, 'rgba(250, 204, 21, 0.12)');
      tg.addColorStop(1, 'rgba(250, 204, 21, 0)');
    }
    ctx.fillStyle = tg;
    ctx.beginPath();
    ctx.arc(t.x, t.y, rad, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  for (const ft of rc.floatingTexts) {
    const alpha = Math.min(1, ft.life / (ft.maxLife * 0.5));
    ctx.globalAlpha = alpha;
    ctx.font = 'bold 12px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#000000';
    ctx.fillText(ft.text, ft.x + 1, ft.y + 1);
    ctx.fillStyle = ft.color;
    ctx.fillText(ft.text, ft.x, ft.y);
  }
  ctx.globalAlpha = 1;

  ctx.restore();

  if (rc.escapeActive) {
    const alarmPulse = Math.max(0, Math.sin(time * 8)) * 0.22;
    const edgeGrad = ctx.createRadialGradient(
      width / 2,
      height / 2,
      Math.min(width, height) * 0.35,
      width / 2,
      height / 2,
      Math.max(width, height) * 0.72
    );
    edgeGrad.addColorStop(0, 'rgba(239, 68, 68, 0)');
    edgeGrad.addColorStop(1, `rgba(239, 68, 68, ${alarmPulse})`);
    ctx.fillStyle = edgeGrad;
    ctx.fillRect(0, 0, width, height);
  }
}
