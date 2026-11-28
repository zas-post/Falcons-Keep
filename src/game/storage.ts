import {
  CareerStats,
  Difficulty,
  HighScoreEntry,
  Language,
  SaveData,
  TEXTS,
  UserSettings,
} from './types';

// Permanent storage key — NEVER rename this across future game updates.
const SAVE_STORAGE_KEY = 'falcons_keep_save_data';
const LEGACY_SCORES_KEY = 'falcons_keep_high_scores_v1';
const LEGACY_LANG_KEY = 'falcons_keep_lang';

export const CURRENT_SCHEMA_VERSION = 2;

const DEFAULT_CAREER: CareerStats = {
  xp: 0,
  totalRuns: 0,
  victories: 0,
  totalEnemiesDefeated: 0,
  totalPrisonersRescued: 0,
  totalTreasuresCollected: 0,
  bestScore: 0,
};

const DEFAULT_SETTINGS: UserSettings = {
  language: 'ru',
  difficulty: 'operative',
  crtEnabled: true,
  sfxEnabled: true,
  musicEnabled: true,
};

export function createDefaultSave(): SaveData {
  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    updatedAt: new Date().toISOString(),
    career: { ...DEFAULT_CAREER },
    settings: { ...DEFAULT_SETTINGS },
    highScores: [],
  };
}

function sanitizeNumber(v: unknown, fallback = 0): number {
  return typeof v === 'number' && Number.isFinite(v) && v >= 0
    ? Math.floor(v)
    : fallback;
}

function sanitizeHighScores(raw: unknown): HighScoreEntry[] {
  if (!Array.isArray(raw)) return [];
  const validRanks = new Set(['S', 'A', 'B', 'C']);
  const validDiffs = new Set(['recruit', 'operative', 'veteran']);
  const cleaned: HighScoreEntry[] = [];

  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const obj = item as Record<string, unknown>;
    cleaned.push({
      id: typeof obj.id === 'string' ? obj.id : `${Date.now()}_${cleaned.length}`,
      score: sanitizeNumber(obj.score, 0),
      rank: validRanks.has(obj.rank as string)
        ? (obj.rank as HighScoreEntry['rank'])
        : 'C',
      difficulty: validDiffs.has(obj.difficulty as string)
        ? (obj.difficulty as Difficulty)
        : 'operative',
      timeSeconds: sanitizeNumber(obj.timeSeconds, 0),
      treasuresCollected: sanitizeNumber(obj.treasuresCollected, 0),
      totalTreasures: sanitizeNumber(obj.totalTreasures, 0),
      prisonersRescued: sanitizeNumber(obj.prisonersRescued, 0),
      totalPrisoners: sanitizeNumber(obj.totalPrisoners, 0),
      dateIso:
        typeof obj.dateIso === 'string'
          ? obj.dateIso
          : new Date().toISOString(),
    });
  }

  return cleaned.sort((a, b) => b.score - a.score).slice(0, 10);
}

/**
 * Forward- and backward-compatible save migration.
 * Preserves XP, career stats, settings, and high scores across future updates.
 */
export function migrateAndNormalizeSave(raw: unknown): SaveData {
  const base = createDefaultSave();
  if (!raw || typeof raw !== 'object') return base;

  const obj = raw as Record<string, unknown>;
  const rawCareer = (obj.career ?? {}) as Record<string, unknown>;
  const rawSettings = (obj.settings ?? {}) as Record<string, unknown>;

  const highScores = sanitizeHighScores(obj.highScores);
  const topScore = highScores.reduce((m, s) => Math.max(m, s.score), 0);

  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    updatedAt:
      typeof obj.updatedAt === 'string'
        ? obj.updatedAt
        : new Date().toISOString(),
    career: {
      xp: sanitizeNumber(rawCareer.xp, 0),
      totalRuns: sanitizeNumber(rawCareer.totalRuns, highScores.length),
      victories: sanitizeNumber(rawCareer.victories, highScores.length),
      totalEnemiesDefeated: sanitizeNumber(rawCareer.totalEnemiesDefeated, 0),
      totalPrisonersRescued: sanitizeNumber(rawCareer.totalPrisonersRescued, 0),
      totalTreasuresCollected: sanitizeNumber(
        rawCareer.totalTreasuresCollected,
        0
      ),
      bestScore: Math.max(sanitizeNumber(rawCareer.bestScore, 0), topScore),
    },
    settings: {
      language: rawSettings.language === 'en' ? 'en' : 'ru',
      difficulty:
        rawSettings.difficulty === 'recruit' ||
        rawSettings.difficulty === 'veteran'
          ? rawSettings.difficulty
          : 'operative',
      crtEnabled:
        typeof rawSettings.crtEnabled === 'boolean'
          ? rawSettings.crtEnabled
          : true,
      sfxEnabled:
        typeof rawSettings.sfxEnabled === 'boolean'
          ? rawSettings.sfxEnabled
          : true,
      musicEnabled:
        typeof rawSettings.musicEnabled === 'boolean'
          ? rawSettings.musicEnabled
          : true,
    },
    highScores,
  };
}

export function loadSaveData(): SaveData {
  try {
    const raw = localStorage.getItem(SAVE_STORAGE_KEY);
    if (raw) {
      return migrateAndNormalizeSave(JSON.parse(raw));
    }

    // One-time seamless migration from v1 keys if present
    const migrated = createDefaultSave();
    const legacyLang = localStorage.getItem(LEGACY_LANG_KEY);
    if (legacyLang === 'en' || legacyLang === 'ru') {
      migrated.settings.language = legacyLang;
    }

    const legacyScoresRaw = localStorage.getItem(LEGACY_SCORES_KEY);
    if (legacyScoresRaw) {
      const legacyScores = sanitizeHighScores(JSON.parse(legacyScoresRaw));
      if (legacyScores.length > 0) {
        migrated.highScores = legacyScores;
        migrated.career.totalRuns = legacyScores.length;
        migrated.career.victories = legacyScores.length;
        migrated.career.bestScore = legacyScores[0].score;
        // Grant fair retroactive XP for previously completed v1 runs
        migrated.career.xp = legacyScores.reduce(
          (sum, s) => sum + Math.max(150, Math.round(s.score * 0.15)),
          0
        );
      }
    }

    persistSaveData(migrated);
    return migrated;
  } catch {
    return createDefaultSave();
  }
}

export function persistSaveData(save: SaveData): void {
  try {
    const payload: SaveData = {
      ...save,
      schemaVersion: CURRENT_SCHEMA_VERSION,
      updatedAt: new Date().toISOString(),
    };
    localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota errors
  }
}

export function calculateRunXp(params: {
  victory: boolean;
  score: number;
  nodesArmed: number;
  prisonersRescued: number;
  treasuresCollected: number;
  enemiesDefeated: number;
  difficulty: Difficulty;
}): number {
  const diffMult =
    params.difficulty === 'veteran'
      ? 1.35
      : params.difficulty === 'operative'
        ? 1.0
        : 0.85;

  const base =
    params.nodesArmed * 75 +
    params.prisonersRescued * 45 +
    params.treasuresCollected * 35 +
    params.enemiesDefeated * 15 +
    Math.round(params.score * 0.06) +
    (params.victory ? 350 : 40);

  return Math.max(25, Math.round(base * diffMult));
}

export function getLevelProgress(xp: number, language: Language): {
  level: number;
  title: string;
  currentLevelXp: number;
  nextLevelXp: number;
  progressPct: number;
} {
  const thresholds = [0, 500, 1200, 2200, 3600, 5500];
  let level = 1;
  let prev = 0;
  let next = 500;

  for (let i = 1; i < thresholds.length; i++) {
    if (xp >= thresholds[i]) {
      level = i + 1;
      prev = thresholds[i];
      next = thresholds[i + 1] ?? thresholds[i] + 2200;
    } else {
      next = thresholds[i];
      break;
    }
  }

  if (xp >= thresholds[thresholds.length - 1]) {
    const extraLevels = Math.floor(
      (xp - thresholds[thresholds.length - 1]) / 2200
    );
    level = thresholds.length + extraLevels;
    prev = thresholds[thresholds.length - 1] + extraLevels * 2200;
    next = prev + 2200;
  }

  const titles = TEXTS[language].operativeTitles;
  const title = titles[Math.min(level - 1, titles.length - 1)];
  const span = Math.max(1, next - prev);
  const progressPct = Math.max(
    0,
    Math.min(100, ((xp - prev) / span) * 100)
  );

  return {
    level,
    title,
    currentLevelXp: xp - prev,
    nextLevelXp: span,
    progressPct,
  };
}

export function exportSaveToFile(save: SaveData): void {
  const blob = new Blob([JSON.stringify(save, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'falcons-keep-save.json';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function importSaveFromJson(
  jsonText: string,
  currentSave: SaveData
): SaveData | null {
  try {
    const parsed = JSON.parse(jsonText);
    if (!parsed || typeof parsed !== 'object') return null;
    const imported = migrateAndNormalizeSave(parsed);

    // Merge safely so higher XP / best records aren't accidentally downgraded
    const mergedScores = sanitizeHighScores([
      ...currentSave.highScores,
      ...imported.highScores,
    ]);

    const merged: SaveData = {
      schemaVersion: CURRENT_SCHEMA_VERSION,
      updatedAt: new Date().toISOString(),
      career: {
        xp: Math.max(currentSave.career.xp, imported.career.xp),
        totalRuns: Math.max(
          currentSave.career.totalRuns,
          imported.career.totalRuns
        ),
        victories: Math.max(
          currentSave.career.victories,
          imported.career.victories
        ),
        totalEnemiesDefeated: Math.max(
          currentSave.career.totalEnemiesDefeated,
          imported.career.totalEnemiesDefeated
        ),
        totalPrisonersRescued: Math.max(
          currentSave.career.totalPrisonersRescued,
          imported.career.totalPrisonersRescued
        ),
        totalTreasuresCollected: Math.max(
          currentSave.career.totalTreasuresCollected,
          imported.career.totalTreasuresCollected
        ),
        bestScore: Math.max(
          currentSave.career.bestScore,
          imported.career.bestScore
        ),
      },
      settings: imported.settings,
      highScores: mergedScores,
    };

    persistSaveData(merged);
    return merged;
  } catch {
    return null;
  }
}
