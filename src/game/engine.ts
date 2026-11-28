import { retroAudio } from './audio';
import { createCampaignFloors } from './levels';
import { RenderContext } from './renderer';
import {
  BulletEntity,
  DIFFICULTY_CONFIG,
  Difficulty,
  FloatingText,
  FloorState,
  HighScoreEntry,
  HudSnapshot,
  KeyColor,
  Language,
  Particle,
  PlayerState,
  TEXTS,
  TILE_SIZE,
  TileKind,
} from './types';

const HIGH_SCORES_STORAGE_KEY = 'falcons_keep_high_scores_v1';

export function loadHighScores(): HighScoreEntry[] {
  try {
    const raw = localStorage.getItem(HIGH_SCORES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.slice(0, 8) : [];
  } catch {
    return [];
  }
}

export function saveHighScore(entry: HighScoreEntry): HighScoreEntry[] {
  const existing = loadHighScores();
  const next = [...existing, entry]
    .sort((a, b) => b.score - a.score)
    .slice(0, 8);
  try {
    localStorage.setItem(HIGH_SCORES_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
  return next;
}

export function computeRank(
  score: number,
  prisonersRescued: number,
  totalPrisoners: number,
  treasuresCollected: number,
  totalTreasures: number
): 'S' | 'A' | 'B' | 'C' {
  const pRatio = totalPrisoners > 0 ? prisonersRescued / totalPrisoners : 1;
  const tRatio = totalTreasures > 0 ? treasuresCollected / totalTreasures : 1;
  if (pRatio >= 1 && tRatio >= 0.8 && score >= 8500) return 'S';
  if (pRatio >= 0.7 && tRatio >= 0.5 && score >= 5500) return 'A';
  if (pRatio >= 0.5) return 'B';
  return 'C';
}

function isTileSolidForMovement(tile: TileKind): boolean {
  return (
    tile === 'void' ||
    tile === 'wall' ||
    tile === 'cracked_wall' ||
    tile === 'bars' ||
    tile === 'pillar' ||
    tile === 'table' ||
    tile === 'door_wood' ||
    tile === 'door_brass' ||
    tile === 'door_iron' ||
    tile === 'door_gold'
  );
}

function isTileOpaqueForBullets(tile: TileKind): boolean {
  return (
    tile === 'void' ||
    tile === 'wall' ||
    tile === 'cracked_wall' ||
    tile === 'pillar' ||
    tile === 'door_wood' ||
    tile === 'door_brass' ||
    tile === 'door_iron' ||
    tile === 'door_gold'
  );
}

function isTileOpaqueForSight(tile: TileKind): boolean {
  return isTileOpaqueForBullets(tile);
}

export class GameSimulation {
  public difficulty: Difficulty;
  public language: Language;
  public floors: FloorState[];
  public currentFloorIdx = 0;
  public player: PlayerState;
  public bullets: BulletEntity[] = [];
  public particles: Particle[] = [];
  public floatingTexts: FloatingText[] = [];

  public time = 0;
  public elapsedSeconds = 0;
  public escapeActive = false;
  public escapeTimer = 120;
  public nodesArmed = 0;
  public totalNodes = 6;
  public prisonersRescued = 0;
  public totalPrisoners = 0;
  public treasuresCollected = 0;
  public totalTreasures = 0;
  public enemiesDefeated = 0;

  public cameraX = 0;
  public cameraY = 0;
  public shakeTime = 0;
  public shakeIntensity = 0;
  public contextHint: string | null = null;
  public floorBannerText: string | null = null;
  public floorBannerTimer = 0;

  private keysDown = new Set<string>();
  private mouseWorldX = 0;
  private mouseWorldY = 0;
  private mouseActive = false;
  private mouseDown = false;
  private touchMoveX = 0;
  private touchMoveY = 0;
  private touchFiring = false;
  private idCounter = 1;
  private interactCooldown = 0;

  public onGameEnd: (result: 'VICTORY' | 'GAME_OVER', reason: 'escaped' | 'hp' | 'time') => void;

  constructor(
    difficulty: Difficulty,
    language: Language,
    onGameEnd: (result: 'VICTORY' | 'GAME_OVER', reason: 'escaped' | 'hp' | 'time') => void
  ) {
    this.difficulty = difficulty;
    this.language = language;
    this.onGameEnd = onGameEnd;
    const cfg = DIFFICULTY_CONFIG[difficulty];
    this.floors = createCampaignFloors(difficulty);
    this.escapeTimer = cfg.escapeSeconds;

    this.totalNodes = 0;
    for (const fl of this.floors) {
      this.totalPrisoners += fl.prisoners.length;
      for (const row of fl.tiles) {
        for (const tile of row) {
          if (tile === 'sabotage_node') this.totalNodes++;
        }
      }
      for (const it of fl.items) {
        if (it.kind.startsWith('treasure_')) this.totalTreasures++;
      }
      for (const d of fl.destructibles) {
        if (d.dropLoot?.startsWith('treasure_')) this.totalTreasures++;
      }
    }

    const startSpawn = this.floors[0].spawnUp;
    this.player = {
      x: startSpawn.x,
      y: startSpawn.y,
      vx: 0,
      vy: 0,
      angle: -Math.PI / 2,
      radius: 12,
      hp: cfg.playerHp,
      maxHp: cfg.playerHp,
      ammo: cfg.startingAmmo,
      maxAmmo: 99,
      keys: { brass: false, iron: false, gold: false },
      charges: 0,
      score: 0,
      shootCooldown: 0,
      invulnTimer: 0,
      muzzleFlashTimer: 0,
      walkPhase: 0,
      stepTimer: 0,
    };

    this.revealFogAroundPlayer();
    this.floorBannerText =
      language === 'ru' ? this.floors[0].nameRu : this.floors[0].nameEn;
    this.floorBannerTimer = 2.6;
  }

  private nextId(prefix: string): string {
    this.idCounter += 1;
    return `${prefix}_${this.idCounter}`;
  }

  public get floor(): FloorState {
    return this.floors[this.currentFloorIdx];
  }

  public setLanguage(lang: Language): void {
    this.language = lang;
  }

  public handleKeyDown(code: string): void {
    this.keysDown.add(code);
    if (code === 'KeyE' || code === 'KeyF') {
      this.tryInteract();
    }
  }

  public handleKeyUp(code: string): void {
    this.keysDown.delete(code);
  }

  public handleMouseMove(screenX: number, screenY: number): void {
    this.mouseWorldX = screenX + this.cameraX;
    this.mouseWorldY = screenY + this.cameraY;
    this.mouseActive = true;
  }

  public handleMouseDown(button: number): void {
    if (button === 0) {
      this.mouseDown = true;
      this.mouseActive = true;
    }
  }

  public handleMouseUp(button: number): void {
    if (button === 0) {
      this.mouseDown = false;
    }
  }

  public setTouchInput(mx: number, my: number, firing: boolean): void {
    this.touchMoveX = mx;
    this.touchMoveY = my;
    this.touchFiring = firing;
    if (Math.hypot(mx, my) > 0.15) {
      this.mouseActive = false;
    }
  }

  public clearInputs(): void {
    this.keysDown.clear();
    this.mouseDown = false;
    this.touchMoveX = 0;
    this.touchMoveY = 0;
    this.touchFiring = false;
  }

  private addFloatingText(x: number, y: number, text: string, color: string): void {
    this.floatingTexts.push({
      id: this.nextId('ft'),
      x,
      y,
      text,
      color,
      life: 1.15,
      maxLife: 1.15,
    });
  }

  private addParticles(
    x: number,
    y: number,
    count: number,
    color: string,
    speed: number,
    size: number,
    kind: Particle['kind'] = 'spark'
  ): void {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = speed * (0.35 + Math.random() * 0.85);
      const maxLife = 0.25 + Math.random() * 0.35;
      this.particles.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        life: maxLife,
        maxLife,
        size: size * (0.7 + Math.random() * 0.6),
        color,
        kind,
      });
    }
  }

  private triggerShake(intensity: number, duration: number): void {
    this.shakeIntensity = Math.max(this.shakeIntensity, intensity);
    this.shakeTime = Math.max(this.shakeTime, duration);
  }

  private revealFogAroundPlayer(): void {
    const fl = this.floor;
    const ptx = Math.floor(this.player.x / TILE_SIZE);
    const pty = Math.floor(this.player.y / TILE_SIZE);
    const r = 6;
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        if (dx * dx + dy * dy > r * r + 4) continue;
        const tx = ptx + dx;
        const ty = pty + dy;
        if (tx >= 0 && tx < fl.width && ty >= 0 && ty < fl.height) {
          fl.explored[ty][tx] = true;
        }
      }
    }
  }

  private hasLineOfSight(x1: number, y1: number, x2: number, y2: number): boolean {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const dist = Math.hypot(dx, dy);
    const steps = Math.ceil(dist / 14);
    const fl = this.floor;
    for (let i = 1; i < steps; i++) {
      const t = i / steps;
      const px = x1 + dx * t;
      const py = y1 + dy * t;
      const tx = Math.floor(px / TILE_SIZE);
      const ty = Math.floor(py / TILE_SIZE);
      if (tx < 0 || tx >= fl.width || ty < 0 || ty >= fl.height) return false;
      if (isTileOpaqueForSight(fl.tiles[ty][tx])) return false;
    }
    return true;
  }

  private tryUnlockAdjacentDoor(tx: number, ty: number): boolean {
    const fl = this.floor;
    if (tx < 0 || tx >= fl.width || ty < 0 || ty >= fl.height) return false;
    const tile = fl.tiles[ty][tx];
    const t = TEXTS[this.language];

    if (tile === 'door_wood') {
      fl.tiles[ty][tx] = 'door_open';
      retroAudio.playDoorOpen();
      return true;
    }

    const keyMap: Partial<Record<TileKind, KeyColor>> = {
      door_brass: 'brass',
      door_iron: 'iron',
      door_gold: 'gold',
    };
    const needed = keyMap[tile];
    if (!needed) return false;

    if (this.player.keys[needed]) {
      fl.tiles[ty][tx] = 'door_open';
      retroAudio.playDoorOpen();
      this.addFloatingText(
        (tx + 0.5) * TILE_SIZE,
        ty * TILE_SIZE,
        t.keyNames[needed],
        '#fde047'
      );
      return true;
    } else {
      if (this.interactCooldown <= 0) {
        retroAudio.playLockedDoor();
        this.addFloatingText(
          (tx + 0.5) * TILE_SIZE,
          ty * TILE_SIZE,
          `${t.hintDoorLocked} ${t.keyNames[needed]}`,
          '#f87171'
        );
        this.interactCooldown = 0.6;
      }
      return false;
    }
  }

  public tryInteract(): void {
    const fl = this.floor;
    const ptx = Math.floor(this.player.x / TILE_SIZE);
    const pty = Math.floor(this.player.y / TILE_SIZE);
    const t = TEXTS[this.language];

    // Check tiles under and adjacent to player
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        const tx = ptx + dx;
        const ty = pty + dy;
        if (tx < 0 || tx >= fl.width || ty < 0 || ty >= fl.height) continue;
        const tile = fl.tiles[ty][tx];

        if (
          tile === 'door_wood' ||
          tile === 'door_brass' ||
          tile === 'door_iron' ||
          tile === 'door_gold'
        ) {
          this.tryUnlockAdjacentDoor(tx, ty);
        }

        if (dx === 0 && dy === 0) {
          // On exact tile actions
          if (tile === 'elevator_up' && this.currentFloorIdx < this.floors.length - 1) {
            this.switchFloor(this.currentFloorIdx + 1, 'up');
            return;
          }
          if (tile === 'elevator_down' && this.currentFloorIdx > 0) {
            this.switchFloor(this.currentFloorIdx - 1, 'down');
            return;
          }
          if (tile === 'extraction') {
            if (this.nodesArmed >= this.totalNodes) {
              this.finishVictory();
            } else {
              this.addFloatingText(
                this.player.x,
                this.player.y - 20,
                t.hintEscapeLocked,
                '#fbbf24'
              );
            }
            return;
          }
        }

        if (tile === 'sabotage_node') {
          const dist = Math.hypot(
            this.player.x - (tx + 0.5) * TILE_SIZE,
            this.player.y - (ty + 0.5) * TILE_SIZE
          );
          if (dist < TILE_SIZE * 1.35) {
            if (this.player.charges > 0) {
              this.player.charges -= 1;
              fl.tiles[ty][tx] = 'sabotage_armed';
              this.nodesArmed += 1;
              const bonus = Math.round(500 * DIFFICULTY_CONFIG[this.difficulty].scoreMult);
              this.player.score += bonus;
              retroAudio.playArmCharge();
              this.addParticles(
                (tx + 0.5) * TILE_SIZE,
                (ty + 0.5) * TILE_SIZE,
                16,
                '#38bdf8',
                110,
                4
              );
              this.addFloatingText(
                (tx + 0.5) * TILE_SIZE,
                ty * TILE_SIZE,
                `+${bonus} (${this.nodesArmed}/${this.totalNodes})`,
                '#38bdf8'
              );
              if (this.nodesArmed >= this.totalNodes && !this.escapeActive) {
                this.escapeActive = true;
                retroAudio.startMusic(true);
                this.triggerShake(6, 0.35);
              }
            } else {
              retroAudio.playLockedDoor();
              this.addFloatingText(
                (tx + 0.5) * TILE_SIZE,
                ty * TILE_SIZE,
                t.hintNeedCharge,
                '#f87171'
              );
            }
            return;
          }
        }
      }
    }
  }

  private switchFloor(nextIdx: number, direction: 'up' | 'down'): void {
    this.currentFloorIdx = nextIdx;
    this.bullets = [];
    this.particles = [];
    this.floatingTexts = [];
    const targetFloor = this.floors[nextIdx];
    const spawn = direction === 'up' ? targetFloor.spawnUp : targetFloor.spawnDown;
    this.player.x = spawn.x;
    this.player.y = spawn.y;
    this.player.invulnTimer = 0.6;
    retroAudio.playElevator();
    this.revealFogAroundPlayer();
    this.floorBannerText =
      this.language === 'ru' ? targetFloor.nameRu : targetFloor.nameEn;
    this.floorBannerTimer = 2.6;
  }

  private finishVictory(): void {
    const timeBonus = this.escapeActive
      ? Math.round(this.escapeTimer * 18)
      : 0;
    const prisonerBonus = this.prisonersRescued * 300;
    this.player.score += Math.round(
      (1200 + timeBonus + prisonerBonus) *
        DIFFICULTY_CONFIG[this.difficulty].scoreMult
    );
    retroAudio.stopMusic();
    retroAudio.playVictory();
    this.onGameEnd('VICTORY', 'escaped');
  }

  private moveCircleWithCollision(
    x: number,
    y: number,
    dx: number,
    dy: number,
    radius: number,
    isPlayer: boolean
  ): { x: number; y: number } {
    const fl = this.floor;

    const collides = (cx: number, cy: number): boolean => {
      const minTx = Math.floor((cx - radius) / TILE_SIZE);
      const maxTx = Math.floor((cx + radius) / TILE_SIZE);
      const minTy = Math.floor((cy - radius) / TILE_SIZE);
      const maxTy = Math.floor((cy + radius) / TILE_SIZE);

      for (let ty = minTy; ty <= maxTy; ty++) {
        for (let tx = minTx; tx <= maxTx; tx++) {
          if (tx < 0 || tx >= fl.width || ty < 0 || ty >= fl.height) {
            return true;
          }
          const tile = fl.tiles[ty][tx];
          if (isTileSolidForMovement(tile)) {
            if (isPlayer) {
              // Auto-open doors when player bumps into them with key
              if (
                tile === 'door_wood' ||
                tile === 'door_brass' ||
                tile === 'door_iron' ||
                tile === 'door_gold'
              ) {
                if (this.tryUnlockAdjacentDoor(tx, ty)) {
                  continue;
                }
              }
            }
            const rx = tx * TILE_SIZE;
            const ry = ty * TILE_SIZE;
            const nearX = Math.max(rx, Math.min(cx, rx + TILE_SIZE));
            const nearY = Math.max(ry, Math.min(cy, ry + TILE_SIZE));
            if ((cx - nearX) ** 2 + (cy - nearY) ** 2 < radius * radius) {
              return true;
            }
          }
        }
      }

      // Check unbroken crates & barrels
      for (const d of fl.destructibles) {
        if (d.destroyed) continue;
        const minDist = radius + 13;
        if ((cx - d.x) ** 2 + (cy - d.y) ** 2 < minDist * minDist) {
          return true;
        }
      }
      return false;
    };

    let nx = x + dx;
    if (collides(nx, y)) {
      nx = x;
    }
    let ny = y + dy;
    if (collides(nx, ny)) {
      ny = y;
    }
    return { x: nx, y: ny };
  }

  private firePlayerWeapon(): void {
    if (this.player.shootCooldown > 0) return;
    if (this.player.ammo <= 0) {
      this.player.shootCooldown = 0.35;
      retroAudio.playLockedDoor();
      this.addFloatingText(
        this.player.x,
        this.player.y - 18,
        this.language === 'ru' ? 'Нет патронов!' : 'No ammo!',
        '#f87171'
      );
      return;
    }

    this.player.ammo -= 1;
    this.player.shootCooldown = 0.17;
    this.player.muzzleFlashTimer = 0.06;

    const speed = 640;
    const muzzleDist = 16;
    const bx = this.player.x + Math.cos(this.player.angle) * muzzleDist;
    const by = this.player.y + Math.sin(this.player.angle) * muzzleDist;

    this.bullets.push({
      id: this.nextId('b'),
      fromPlayer: true,
      x: bx,
      y: by,
      vx: Math.cos(this.player.angle) * speed,
      vy: Math.sin(this.player.angle) * speed,
      damage: 25,
      life: 1.2,
      color: '#fde047',
    });

    retroAudio.playShoot();
    this.addParticles(bx, by, 4, '#fde047', 90, 2.5, 'spark');

    // Gunshot alerts nearby enemies on same floor
    for (const e of this.floor.enemies) {
      if (!e.alive) continue;
      if (Math.hypot(e.x - this.player.x, e.y - this.player.y) < 320) {
        if (this.hasLineOfSight(e.x, e.y, this.player.x, this.player.y)) {
          e.alerted = true;
          e.alertTimer = 5.0;
        }
      }
    }
  }

  private triggerExplosion(x: number, y: number): void {
    const fl = this.floor;
    retroAudio.playExplosion();
    this.triggerShake(11, 0.42);
    fl.scorchMarks.push({ x, y, radius: 52, alpha: 0.55 });
    this.addParticles(x, y, 26, '#f97316', 230, 6, 'spark');
    this.addParticles(x, y, 16, '#fde047', 160, 5, 'spark');
    this.addParticles(x, y, 12, '#64748b', 90, 8, 'smoke');
    this.particles.push({
      x,
      y,
      vx: 0,
      vy: 0,
      life: 0.35,
      maxLife: 0.35,
      size: 92,
      color: '#fb923c',
      kind: 'ring',
    });

    const blastRadius = 110;

    // Shatter cracked walls within blast radius
    const minTx = Math.max(0, Math.floor((x - blastRadius) / TILE_SIZE));
    const maxTx = Math.min(fl.width - 1, Math.floor((x + blastRadius) / TILE_SIZE));
    const minTy = Math.max(0, Math.floor((y - blastRadius) / TILE_SIZE));
    const maxTy = Math.min(fl.height - 1, Math.floor((y + blastRadius) / TILE_SIZE));
    for (let ty = minTy; ty <= maxTy; ty++) {
      for (let tx = minTx; tx <= maxTx; tx++) {
        if (fl.tiles[ty][tx] === 'cracked_wall') {
          const cx = (tx + 0.5) * TILE_SIZE;
          const cy = (ty + 0.5) * TILE_SIZE;
          if (Math.hypot(cx - x, cy - y) <= blastRadius) {
            fl.tiles[ty][tx] = 'floor_stone';
            this.addParticles(cx, cy, 14, '#78716c', 150, 5, 'debris');
          }
        }
      }
    }

    // Damage enemies
    for (const e of fl.enemies) {
      if (!e.alive) continue;
      const dist = Math.hypot(e.x - x, e.y - y);
      if (dist <= blastRadius) {
        const dmg = Math.round(130 * (1 - dist / (blastRadius * 1.25)));
        this.damageEnemy(e, dmg);
      }
    }

    // Chain-react destructibles
    for (const d of fl.destructibles) {
      if (d.destroyed) continue;
      if (Math.hypot(d.x - x, d.y - y) <= blastRadius * 0.85) {
        this.damageDestructible(d, 999);
      }
    }

    // Damage player if too close
    const pDist = Math.hypot(this.player.x - x, this.player.y - y);
    if (pDist <= blastRadius * 0.85) {
      const pDmg = Math.round(38 * (1 - pDist / blastRadius));
      if (pDmg > 0) this.damagePlayer(pDmg);
    }
  }

  private damageDestructible(d: {
    id: string;
    kind: 'crate' | 'barrel';
    x: number;
    y: number;
    hp: number;
    destroyed: boolean;
    dropLoot?: any;
  }, dmg: number): void {
    if (d.destroyed) return;
    d.hp -= dmg;
    if (d.hp <= 0) {
      d.destroyed = true;
      if (d.kind === 'barrel') {
        this.triggerExplosion(d.x, d.y);
      } else {
        retroAudio.playHit();
        this.addParticles(d.x, d.y, 12, '#925e2e', 130, 4, 'debris');
        if (d.dropLoot) {
          this.floor.items.push({
            id: this.nextId('drop'),
            kind: d.dropLoot,
            x: d.x,
            y: d.y,
            collected: false,
            bobOffset: Math.random() * 2,
          });
        }
      }
    } else {
      retroAudio.playHit();
      this.addParticles(d.x, d.y, 4, '#d97706', 70, 3, 'spark');
    }
  }

  private damageEnemy(e: FloorState['enemies'][number], dmg: number): void {
    if (!e.alive) return;
    e.hp -= dmg;
    e.hitFlashTimer = 0.1;
    e.alerted = true;
    e.alertTimer = 6.0;
    this.addParticles(e.x, e.y, 6, '#ef4444', 110, 3, 'blood');

    if (e.hp <= 0) {
      e.alive = false;
      this.enemiesDefeated += 1;
      const pts =
        e.kind === 'heavy'
          ? 250
          : e.kind === 'officer'
            ? 175
            : e.kind === 'hound'
              ? 120
              : 100;
      const scaled = Math.round(pts * DIFFICULTY_CONFIG[this.difficulty].scoreMult);
      this.player.score += scaled;
      this.addFloatingText(e.x, e.y - 12, `+${scaled}`, '#fde047');
      this.addParticles(e.x, e.y, 12, '#991b1b', 130, 4, 'blood');

      // Occasional ammo drop from guards
      if (e.kind !== 'hound' && Math.random() < 0.35) {
        this.floor.items.push({
          id: this.nextId('ammoDrop'),
          kind: 'ammo',
          x: e.x,
          y: e.y,
          collected: false,
          bobOffset: 0,
        });
      }
    } else {
      retroAudio.playHit();
    }
  }

  private damagePlayer(dmg: number): void {
    if (this.player.invulnTimer > 0) return;
    this.player.hp = Math.max(0, this.player.hp - dmg);
    this.player.invulnTimer = 0.45;
    retroAudio.playPlayerHurt();
    this.triggerShake(7, 0.25);
    this.addParticles(this.player.x, this.player.y, 8, '#ef4444', 110, 3.5, 'blood');
    this.addFloatingText(this.player.x, this.player.y - 16, `-${dmg}`, '#f87171');

    if (this.player.hp <= 0) {
      retroAudio.stopMusic();
      retroAudio.playGameOver();
      this.onGameEnd('GAME_OVER', 'hp');
    }
  }

  public update(dtRaw: number, viewWidth: number, viewHeight: number): void {
    const dt = Math.min(0.05, dtRaw);
    this.time += dt;
    this.elapsedSeconds += dt;

    if (this.interactCooldown > 0) this.interactCooldown -= dt;
    if (this.player.shootCooldown > 0) this.player.shootCooldown -= dt;
    if (this.player.invulnTimer > 0) this.player.invulnTimer -= dt;
    if (this.player.muzzleFlashTimer > 0) this.player.muzzleFlashTimer -= dt;
    if (this.floorBannerTimer > 0) this.floorBannerTimer -= dt;
    if (this.shakeTime > 0) {
      this.shakeTime -= dt;
      if (this.shakeTime <= 0) this.shakeIntensity = 0;
    }

    // Escape countdown
    if (this.escapeActive) {
      this.escapeTimer -= dt;
      if (this.escapeTimer <= 0) {
        this.escapeTimer = 0;
        retroAudio.stopMusic();
        retroAudio.playExplosion();
        retroAudio.playGameOver();
        this.onGameEnd('GAME_OVER', 'time');
        return;
      }
    }

    // 1. Player Movement
    let ix = this.touchMoveX;
    let iy = this.touchMoveY;
    if (this.keysDown.has('KeyW') || this.keysDown.has('ArrowUp')) iy -= 1;
    if (this.keysDown.has('KeyS') || this.keysDown.has('ArrowDown')) iy += 1;
    if (this.keysDown.has('KeyA') || this.keysDown.has('ArrowLeft')) ix -= 1;
    if (this.keysDown.has('KeyD') || this.keysDown.has('ArrowRight')) ix += 1;

    const len = Math.hypot(ix, iy);
    const speed = 188;
    if (len > 0.05) {
      const nx = ix / Math.max(1, len);
      const ny = iy / Math.max(1, len);
      const nextPos = this.moveCircleWithCollision(
        this.player.x,
        this.player.y,
        nx * speed * dt,
        ny * speed * dt,
        this.player.radius,
        true
      );
      this.player.x = nextPos.x;
      this.player.y = nextPos.y;
      this.player.walkPhase += dt * 13;

      if (!this.mouseActive) {
        this.player.angle = Math.atan2(ny, nx);
      }
      this.revealFogAroundPlayer();
    }

    if (this.mouseActive) {
      this.player.angle = Math.atan2(
        this.mouseWorldY - this.player.y,
        this.mouseWorldX - this.player.x
      );
    }

    // 2. Firing
    if (this.mouseDown || this.keysDown.has('Space') || this.touchFiring) {
      this.firePlayerWeapon();
    }

    // 3. Pickups & Prisoner Rescue & Context Hint
    const fl = this.floor;
    const t = TEXTS[this.language];
    for (const item of fl.items) {
      if (item.collected) continue;
      if (Math.hypot(item.x - this.player.x, item.y - this.player.y) < 26) {
        item.collected = true;
        const mult = DIFFICULTY_CONFIG[this.difficulty].scoreMult;
        switch (item.kind) {
          case 'ammo': {
            this.player.ammo = Math.min(this.player.maxAmmo, this.player.ammo + 12);
            retroAudio.playPickup();
            this.addFloatingText(item.x, item.y - 10, '+12 AMMO', '#a3e635');
            break;
          }
          case 'medkit': {
            this.player.hp = Math.min(this.player.maxHp, this.player.hp + 40);
            retroAudio.playPickup();
            this.addFloatingText(item.x, item.y - 10, '+40 HP', '#34d399');
            break;
          }
          case 'ration': {
            this.player.hp = Math.min(this.player.maxHp, this.player.hp + 20);
            retroAudio.playPickup();
            this.addFloatingText(item.x, item.y - 10, '+20 HP', '#6ee7b7');
            break;
          }
          case 'key_brass': {
            this.player.keys.brass = true;
            this.player.score += Math.round(150 * mult);
            retroAudio.playKeyPickup();
            this.addFloatingText(item.x, item.y - 10, t.keyNames.brass, '#f59e0b');
            break;
          }
          case 'key_iron': {
            this.player.keys.iron = true;
            this.player.score += Math.round(200 * mult);
            retroAudio.playKeyPickup();
            this.addFloatingText(item.x, item.y - 10, t.keyNames.iron, '#cbd5e1');
            break;
          }
          case 'key_gold': {
            this.player.keys.gold = true;
            this.player.score += Math.round(300 * mult);
            retroAudio.playKeyPickup();
            this.addFloatingText(item.x, item.y - 10, t.keyNames.gold, '#fde047');
            break;
          }
          case 'charge': {
            this.player.charges += 1;
            this.player.score += Math.round(200 * mult);
            retroAudio.playKeyPickup();
            this.addFloatingText(item.x, item.y - 10, '+1 C4', '#fb923c');
            break;
          }
          case 'treasure_chalice':
          case 'treasure_painting':
          case 'treasure_cipher': {
            this.treasuresCollected += 1;
            const pts =
              item.kind === 'treasure_cipher'
                ? 400
                : item.kind === 'treasure_painting'
                  ? 350
                  : 250;
            const add = Math.round(pts * mult);
            this.player.score += add;
            retroAudio.playKeyPickup();
            this.addFloatingText(item.x, item.y - 10, `+${add}`, '#facc15');
            break;
          }
        }
      }
    }

    for (const p of fl.prisoners) {
      if (p.rescued) continue;
      if (Math.hypot(p.x - this.player.x, p.y - this.player.y) < 30) {
        p.rescued = true;
        this.prisonersRescued += 1;
        const pts = Math.round(450 * DIFFICULTY_CONFIG[this.difficulty].scoreMult);
        this.player.score += pts;
        retroAudio.playRescue();
        this.addParticles(p.x, p.y, 14, '#38bdf8', 110, 3.5);
        this.addFloatingText(p.x, p.y - 14, `${p.name} +${pts}`, '#38bdf8');
      }
    }

    // Context Hint detection
    this.contextHint = null;
    const ptx = Math.floor(this.player.x / TILE_SIZE);
    const pty = Math.floor(this.player.y / TILE_SIZE);
    const currentTile = fl.tiles[pty]?.[ptx];
    if (currentTile === 'elevator_up') {
      this.contextHint = t.hintElevatorUp;
    } else if (currentTile === 'elevator_down') {
      this.contextHint = t.hintElevatorDown;
    } else if (currentTile === 'extraction') {
      this.contextHint =
        this.nodesArmed >= this.totalNodes
          ? t.hintEscapeNow
          : t.hintEscapeLocked;
    } else {
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const tx = ptx + dx;
          const ty = pty + dy;
          if (fl.tiles[ty]?.[tx] === 'sabotage_node') {
            this.contextHint =
              this.player.charges > 0 ? t.hintPlantCharge : t.hintNeedCharge;
          }
        }
      }
    }

    // 4. Update Enemies
    const cfg = DIFFICULTY_CONFIG[this.difficulty];
    for (const e of fl.enemies) {
      if (!e.alive) continue;
      if (e.hitFlashTimer > 0) e.hitFlashTimer -= dt;
      if (e.shootCooldown > 0) e.shootCooldown -= dt;

      const distToPlayer = Math.hypot(this.player.x - e.x, this.player.y - e.y);
      const canSeePlayer =
        distToPlayer < 310 &&
        this.hasLineOfSight(e.x, e.y, this.player.x, this.player.y);

      if (canSeePlayer) {
        e.alerted = true;
        e.alertTimer = 5.5;
      } else if (e.alerted) {
        e.alertTimer -= dt;
        if (e.alertTimer <= 0) e.alerted = false;
      }

      if (e.alerted) {
        const targetAngle = Math.atan2(this.player.y - e.y, this.player.x - e.x);
        e.angle = targetAngle;

        if (e.kind === 'hound') {
          // Rush player
          const moveSpd = e.speed;
          const res = this.moveCircleWithCollision(
            e.x,
            e.y,
            Math.cos(targetAngle) * moveSpd * dt,
            Math.sin(targetAngle) * moveSpd * dt,
            e.radius,
            false
          );
          e.x = res.x;
          e.y = res.y;
          e.walkPhase += dt * 18;
          if (distToPlayer < e.radius + this.player.radius + 4) {
            this.damagePlayer(Math.round(14 * cfg.enemyDamageMult));
          }
        } else {
          // Ranged enemy
          if (e.telegraphTimer > 0) {
            e.telegraphTimer -= dt;
            if (e.telegraphTimer <= 0) {
              // Fire bullet
              const bSpeed = e.kind === 'officer' ? 370 : 320;
              const dmg = Math.round(
                (e.kind === 'heavy' ? 18 : e.kind === 'officer' ? 14 : 11) *
                  cfg.enemyDamageMult
              );
              const bx = e.x + Math.cos(e.angle) * 14;
              const by = e.y + Math.sin(e.angle) * 14;
              this.bullets.push({
                id: this.nextId('eb'),
                fromPlayer: false,
                x: bx,
                y: by,
                vx: Math.cos(e.angle) * bSpeed,
                vy: Math.sin(e.angle) * bSpeed,
                damage: dmg,
                life: 1.5,
                color: '#f87171',
              });
              retroAudio.playEnemyShoot();
              e.shootCooldown =
                (e.kind === 'heavy' ? 0.85 : e.kind === 'officer' ? 0.72 : 1.05) *
                cfg.enemyReactionMult;
            }
          } else if (canSeePlayer && e.shootCooldown <= 0 && distToPlayer < 290) {
            e.telegraphTimer = 0.24 * cfg.enemyReactionMult;
          }

          // Advance if too far or lose sight
          if (!canSeePlayer || distToPlayer > 145) {
            const moveSpd = e.speed * 0.92;
            const res = this.moveCircleWithCollision(
              e.x,
              e.y,
              Math.cos(targetAngle) * moveSpd * dt,
              Math.sin(targetAngle) * moveSpd * dt,
              e.radius,
              false
            );
            e.x = res.x;
            e.y = res.y;
            e.walkPhase += dt * 10;
          }
        }
      } else if (e.patrolPoints.length > 1) {
        const pt = e.patrolPoints[e.patrolIndex];
        const dx = pt.x - e.x;
        const dy = pt.y - e.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 10) {
          e.patrolIndex = (e.patrolIndex + 1) % e.patrolPoints.length;
        } else {
          const ang = Math.atan2(dy, dx);
          e.angle = ang;
          const res = this.moveCircleWithCollision(
            e.x,
            e.y,
            Math.cos(ang) * e.speed * 0.55 * dt,
            Math.sin(ang) * e.speed * 0.55 * dt,
            e.radius,
            false
          );
          e.x = res.x;
          e.y = res.y;
          e.walkPhase += dt * 7;
        }
      }
    }

    // 5. Update Bullets
    const aliveBullets: BulletEntity[] = [];
    for (const b of this.bullets) {
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.life -= dt;
      if (b.life <= 0) continue;

      const tx = Math.floor(b.x / TILE_SIZE);
      const ty = Math.floor(b.y / TILE_SIZE);
      if (
        tx < 0 ||
        tx >= fl.width ||
        ty < 0 ||
        ty >= fl.height ||
        isTileOpaqueForBullets(fl.tiles[ty][tx])
      ) {
        this.addParticles(b.x, b.y, 4, '#cbd5e1', 80, 2, 'spark');
        continue;
      }

      let hitSomething = false;

      // Destructibles
      for (const d of fl.destructibles) {
        if (d.destroyed) continue;
        if (Math.hypot(b.x - d.x, b.y - d.y) < 15) {
          this.damageDestructible(d, b.damage);
          hitSomething = true;
          break;
        }
      }
      if (hitSomething) continue;

      if (b.fromPlayer) {
        for (const e of fl.enemies) {
          if (!e.alive) continue;
          if (Math.hypot(b.x - e.x, b.y - e.y) < e.radius + 4) {
            this.damageEnemy(e, b.damage);
            hitSomething = true;
            break;
          }
        }
      } else {
        if (
          Math.hypot(b.x - this.player.x, b.y - this.player.y) <
          this.player.radius + 3
        ) {
          this.damagePlayer(b.damage);
          hitSomething = true;
        }
      }

      if (!hitSomething) {
        aliveBullets.push(b);
      }
    }
    this.bullets = aliveBullets;

    // 6. Particles & Floating Text
    this.particles = this.particles.filter((p) => {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.92;
      p.vy *= 0.92;
      p.life -= dt;
      return p.life > 0;
    });

    this.floatingTexts = this.floatingTexts.filter((ft) => {
      ft.y -= 24 * dt;
      ft.life -= dt;
      return ft.life > 0;
    });

    // 7. Smooth Camera Tracking clamped to world bounds
    const worldW = fl.width * TILE_SIZE;
    const worldH = fl.height * TILE_SIZE;
    const targetCamX =
      worldW <= viewWidth
        ? -(viewWidth - worldW) / 2
        : Math.max(0, Math.min(worldW - viewWidth, this.player.x - viewWidth / 2));
    const targetCamY =
      worldH <= viewHeight
        ? -(viewHeight - worldH) / 2
        : Math.max(0, Math.min(worldH - viewHeight, this.player.y - viewHeight / 2));

    const lerp = Math.min(1, dt * 10);
    this.cameraX += (targetCamX - this.cameraX) * lerp;
    this.cameraY += (targetCamY - this.cameraY) * lerp;
  }

  public getRenderContext(): RenderContext {
    const shakeX =
      this.shakeTime > 0 ? (Math.random() * 2 - 1) * this.shakeIntensity : 0;
    const shakeY =
      this.shakeTime > 0 ? (Math.random() * 2 - 1) * this.shakeIntensity : 0;

    return {
      floor: this.floor,
      player: this.player,
      bullets: this.bullets,
      particles: this.particles,
      floatingTexts: this.floatingTexts,
      cameraX: this.cameraX,
      cameraY: this.cameraY,
      shakeX,
      shakeY,
      time: this.time,
      escapeActive: this.escapeActive,
      escapeTimer: this.escapeTimer,
    };
  }

  public getHudSnapshot(): HudSnapshot {
    const fl = this.floor;
    return {
      hp: this.player.hp,
      maxHp: this.player.maxHp,
      ammo: this.player.ammo,
      maxAmmo: this.player.maxAmmo,
      keys: { ...this.player.keys },
      chargesHeld: this.player.charges,
      nodesArmed: this.nodesArmed,
      totalNodes: this.totalNodes,
      prisonersRescued: this.prisonersRescued,
      totalPrisoners: this.totalPrisoners,
      treasuresCollected: this.treasuresCollected,
      totalTreasures: this.totalTreasures,
      enemiesDefeated: this.enemiesDefeated,
      score: this.player.score,
      floorIndex: this.currentFloorIdx,
      totalFloors: this.floors.length,
      floorName: this.language === 'ru' ? fl.nameRu : fl.nameEn,
      escapeActive: this.escapeActive,
      escapeTimer: this.escapeTimer,
      elapsedSeconds: this.elapsedSeconds,
      contextHint: this.contextHint,
    };
  }
}
