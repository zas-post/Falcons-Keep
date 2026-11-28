import React from 'react';
import { Award, Home, RotateCcw, ShieldAlert, Trophy } from 'lucide-react';
import { getLevelProgress } from '../game/storage';
import { HudSnapshot, Language, TEXTS } from '../game/types';

interface EndScreenProps {
  outcome: 'VICTORY' | 'GAME_OVER';
  reason: 'escaped' | 'hp' | 'time';
  rank: 'S' | 'A' | 'B' | 'C';
  xpEarned: number;
  totalXp: number;
  hud: HudSnapshot;
  language: Language;
  onPlayAgain: () => void;
  onBackToMenu: () => void;
}

function formatDuration(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const EndScreen: React.FC<EndScreenProps> = ({
  outcome,
  reason,
  rank,
  xpEarned,
  totalXp,
  hud,
  language,
  onPlayAgain,
  onBackToMenu,
}) => {
  const t = TEXTS[language];
  const isWin = outcome === 'VICTORY';
  const levelInfo = getLevelProgress(totalXp, language);

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-lg bg-[#121721] border border-white/15 rounded-xl p-7 shadow-2xl">
        <div className="flex items-center gap-3 mb-3">
          {isWin ? (
            <Trophy className="w-7 h-7 text-amber-400 shrink-0" />
          ) : (
            <ShieldAlert className="w-7 h-7 text-red-400 shrink-0" />
          )}
          <h2 className="font-display text-2xl font-bold text-white">
            {isWin ? t.victoryTitle : t.gameOverTitle}
          </h2>
        </div>

        <p className="text-sm text-slate-300 mb-5">
          {isWin
            ? t.victorySub
            : reason === 'time'
              ? t.gameOverTime
              : t.gameOverHp}
        </p>

        {/* Operative XP Gained */}
        <div className="mb-5 p-3.5 rounded-lg bg-[#0a0e14] border border-yellow-500/25">
          <div className="flex items-center justify-between gap-2 text-xs mb-2">
            <span className="inline-flex items-center gap-1.5 text-yellow-300 font-semibold">
              <Award className="w-4 h-4" />
              {t.xpEarnedLabel}: <strong className="font-mono-num">+{xpEarned}</strong>
            </span>
            <span className="font-mono-num text-slate-300">
              {t.levelShort} {levelInfo.level} · {levelInfo.title}
            </span>
          </div>
          <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden">
            <div
              className="h-full bg-yellow-400 transition-all duration-300"
              style={{ width: `${levelInfo.progressPct}%` }}
            />
          </div>
        </div>

        {/* Stats Breakdown */}
        <div className="grid grid-cols-2 gap-3 mb-6 text-sm">
          <div className="p-3.5 rounded-lg bg-[#0d1118] border border-white/10">
            <span className="block text-xs text-slate-400 mb-1">
              {t.hudScore}
            </span>
            <span className="font-mono-num text-xl font-bold text-amber-400">
              {hud.score}
            </span>
          </div>

          <div className="p-3.5 rounded-lg bg-[#0d1118] border border-white/10">
            <span className="block text-xs text-slate-400 mb-1">
              {t.rankLabel}
            </span>
            <span
              className={`font-display text-xl font-bold ${
                isWin ? 'text-emerald-400' : 'text-slate-400'
              }`}
            >
              {isWin ? rank : '—'}
            </span>
          </div>

          <div className="p-3.5 rounded-lg bg-[#0d1118] border border-white/10">
            <span className="block text-xs text-slate-400 mb-1">
              {t.hudPrisoners}
            </span>
            <span className="font-mono-num text-base font-semibold text-sky-300">
              {hud.prisonersRescued} / {hud.totalPrisoners}
            </span>
          </div>

          <div className="p-3.5 rounded-lg bg-[#0d1118] border border-white/10">
            <span className="block text-xs text-slate-400 mb-1">
              {t.hudLoot}
            </span>
            <span className="font-mono-num text-base font-semibold text-amber-200">
              {hud.treasuresCollected} / {hud.totalTreasures}
            </span>
          </div>

          <div className="p-3.5 rounded-lg bg-[#0d1118] border border-white/10">
            <span className="block text-xs text-slate-400 mb-1">
              {t.enemiesLabel}
            </span>
            <span className="font-mono-num text-base font-semibold text-white">
              {hud.enemiesDefeated}
            </span>
          </div>

          <div className="p-3.5 rounded-lg bg-[#0d1118] border border-white/10">
            <span className="block text-xs text-slate-400 mb-1">
              {t.timeLabel}
            </span>
            <span className="font-mono-num text-base font-semibold text-white">
              {formatDuration(hud.elapsedSeconds)}
            </span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <button
            type="button"
            onClick={onPlayAgain}
            className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-display font-bold text-sm transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>{t.playAgain}</span>
          </button>
          <button
            type="button"
            onClick={onBackToMenu}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-white/5 hover:bg-white/10 border border-white/15 text-slate-200 font-medium text-sm transition-colors cursor-pointer"
          >
            <Home className="w-4 h-4" />
            <span>{t.backToMenu}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
