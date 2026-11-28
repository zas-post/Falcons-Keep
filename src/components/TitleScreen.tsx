import React, { useRef, useState } from 'react';
import {
  Award,
  Crosshair,
  Download,
  Flame,
  KeyRound,
  Monitor,
  Music,
  Play,
  Shield,
  Trophy,
  Upload,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { getLevelProgress } from '../game/storage';
import {
  Difficulty,
  Language,
  SaveData,
  TEXTS,
} from '../game/types';
import fortressCoverUrl from '../assets/images/fortress_cover.jpg';
import operativePortraitUrl from '../assets/images/operative_portrait.jpg';

interface TitleScreenProps {
  saveData: SaveData;
  onChangeLanguage: (lang: Language) => void;
  onChangeDifficulty: (d: Difficulty) => void;
  onToggleCrt: () => void;
  onToggleSfx: () => void;
  onToggleMusic: () => void;
  onExportSave: () => void;
  onImportSaveText: (jsonText: string) => boolean;
  onStartGame: () => void;
}

function formatDuration(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  saveData,
  onChangeLanguage,
  onChangeDifficulty,
  onToggleCrt,
  onToggleSfx,
  onToggleMusic,
  onExportSave,
  onImportSaveText,
  onStartGame,
}) => {
  const { language, difficulty, crtEnabled, sfxEnabled, musicEnabled } =
    saveData.settings;
  const t = TEXTS[language];
  const levelInfo = getLevelProgress(saveData.career.xp, language);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [saveFeedback, setSaveFeedback] = useState<{
    ok: boolean;
    msg: string;
  } | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      const ok = onImportSaveText(text);
      setSaveFeedback({
        ok,
        msg: ok ? t.importSuccess : t.importError,
      });
    } catch {
      setSaveFeedback({ ok: false, msg: t.importError });
    }
  };

  return (
    <div className="relative min-h-screen w-full bg-[#06070a] text-[#e6e9ef] flex flex-col">
      {/* Background cover artwork with contrast scrim */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <img
          src={fortressCoverUrl}
          alt={t.gameTitle}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover opacity-30 scale-105"
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).style.display = 'none';
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#06070a] via-[#06070a]/85 to-[#06070a]/65" />
      </div>

      {/* Top Bar */}
      <header className="relative z-10 w-full max-w-6xl mx-auto px-6 py-4 flex items-center justify-between gap-8 border-b border-yellow-500/20">
        <span className="font-display text-lg font-bold tracking-tight text-yellow-400 whitespace-nowrap shrink-0">
          {t.gameTitle}
        </span>

        <div className="hidden sm:flex items-center gap-3 text-xs text-slate-400">
          <span>{t.gameSubtitle}</span>
          <span aria-hidden="true">·</span>
          <span>{t.paletteLabel}</span>
        </div>

        {/* Prominent Bilingual Switcher (RU / EN) */}
        <div className="inline-flex items-center gap-1 p-1 bg-[#0b0e14] border border-yellow-500/30 rounded-lg shrink-0">
          <button
            type="button"
            onClick={() => onChangeLanguage('ru')}
            className={`px-2.5 py-1 text-xs font-mono-num font-bold rounded transition-colors cursor-pointer ${
              language === 'ru'
                ? 'bg-yellow-400 text-black'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            RU
          </button>
          <button
            type="button"
            onClick={() => onChangeLanguage('en')}
            className={`px-2.5 py-1 text-xs font-mono-num font-bold rounded transition-colors cursor-pointer ${
              language === 'en'
                ? 'bg-yellow-400 text-black'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            EN
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 flex-1 w-full max-w-6xl mx-auto px-6 py-8 grid grid-cols-1 lg:grid-cols-12 gap-7 items-stretch">
        {/* Left Hero Column */}
        <section className="lg:col-span-7 flex flex-col justify-between bg-[#0d1017]/95 border-2 border-yellow-500/35 rounded-xl p-7 backdrop-blur-sm">
          <div>
            <div className="flex items-center gap-4 mb-5">
              <div className="w-16 h-16 rounded-lg overflow-hidden border-2 border-yellow-400/70 bg-[#141923] shrink-0">
                <img
                  src={operativePortraitUrl}
                  alt="Operative"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).style.display = 'none';
                  }}
                />
              </div>
              <div>
                <p className="text-xs font-medium text-yellow-400 mb-1">
                  {t.gameSubtitle}
                </p>
                <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white leading-tight [text-wrap:balance]">
                  {t.gameTitle}
                </h1>
              </div>
            </div>

            <p className="text-slate-300 text-sm sm:text-base leading-relaxed mb-6 max-w-2xl">
              {t.briefingLead}
            </p>

            {/* Mission Objectives */}
            <div className="mb-6">
              <h2 className="font-display text-sm font-semibold text-yellow-300 mb-3">
                {t.missionObjectives}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs sm:text-sm text-slate-200">
                <div className="flex items-start gap-2.5 p-3 rounded-lg bg-[#07090d] border border-white/10">
                  <Flame className="w-4 h-4 text-orange-400 shrink-0 mt-0.5" />
                  <span>{t.objSabotage}</span>
                </div>
                <div className="flex items-start gap-2.5 p-3 rounded-lg bg-[#07090d] border border-white/10">
                  <Users className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                  <span>{t.objPrisoners}</span>
                </div>
                <div className="flex items-start gap-2.5 p-3 rounded-lg bg-[#07090d] border border-white/10">
                  <KeyRound className="w-4 h-4 text-yellow-400 shrink-0 mt-0.5" />
                  <span>{t.objLoot}</span>
                </div>
                <div className="flex items-start gap-2.5 p-3 rounded-lg bg-[#07090d] border border-white/10">
                  <Shield className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>{t.objEscape}</span>
                </div>
              </div>
            </div>

            {/* Visual Entity Identification Guide */}
            <div className="mb-6 p-4 rounded-lg bg-[#06070a] border border-white/10">
              <h2 className="font-display text-xs font-semibold text-slate-300 mb-3">
                {t.legendEntitiesTitle}
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs text-slate-300">
                <div className="flex items-center gap-2">
                  <span className="w-3.5 h-3.5 rounded-xs bg-[#4ade80] border border-yellow-300 shrink-0" />
                  <span>{t.entityPlayer}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3.5 h-3.5 rounded-xs bg-[#22d3ee] border border-white/60 shrink-0" />
                  <span>{t.entitySentry}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3.5 h-3.5 rounded-xs bg-[#f43f5e] border border-yellow-300 shrink-0" />
                  <span>{t.entityOfficer}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3.5 h-3.5 rounded-xs bg-[#f1f5f9] border border-red-500 shrink-0" />
                  <span>{t.entityHeavy}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3.5 h-3.5 rounded-xs bg-[#facc15] border border-red-500 shrink-0" />
                  <span>{t.entityCrateBarrel}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3.5 h-3.5 rounded-xs bg-[#09090b] border-2 border-[#22d3ee] shrink-0" />
                  <span>{t.entityNode}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Difficulty & Launch Row */}
          <div className="pt-4 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="block text-xs text-slate-400 mb-2">
                {t.difficulty}
              </span>
              <div className="inline-flex items-center gap-1 p-1 bg-[#06070a] border border-white/15 rounded-lg">
                {(['recruit', 'operative', 'veteran'] as Difficulty[]).map(
                  (d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => onChangeDifficulty(d)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        difficulty === d
                          ? 'bg-yellow-400 text-black font-bold'
                          : 'text-slate-300 hover:text-white hover:bg-white/5'
                      }`}
                    >
                      {t.diffNames[d]}
                    </button>
                  )
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={onStartGame}
              className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-lg bg-yellow-400 hover:bg-yellow-300 text-black font-display font-bold text-base tracking-wide transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-lg shadow-yellow-500/20"
            >
              <Play className="w-5 h-5 fill-current" />
              <span>{t.startGame}</span>
            </button>
          </div>
        </section>

        {/* Right Controls, Operative Profile & High Scores Column */}
        <aside className="lg:col-span-5 flex flex-col gap-5">
          {/* Persistent Operative Experience & Backup Card */}
          <div className="bg-[#0d1017]/95 border border-white/15 rounded-xl p-5 backdrop-blur-sm">
            <div className="flex items-center justify-between gap-3 mb-3">
              <div className="flex items-center gap-2">
                <Award className="w-4 h-4 text-yellow-400" />
                <h2 className="font-display text-sm font-semibold text-white">
                  {t.profileTitle}
                </h2>
              </div>
              <span className="font-mono-num text-xs font-semibold text-yellow-400">
                {t.levelShort} {levelInfo.level} · {levelInfo.title}
              </span>
            </div>

            <div className="mb-3">
              <div className="flex items-center justify-between text-xs text-slate-400 font-mono-num mb-1.5">
                <span>
                  {t.xpLabel}: {saveData.career.xp}
                </span>
                <span>
                  {levelInfo.currentLevelXp} / {levelInfo.nextLevelXp}
                </span>
              </div>
              <div className="w-full h-2 bg-[#06070a] border border-white/10 rounded-full overflow-hidden">
                <div
                  className="h-full bg-yellow-400 transition-all duration-300"
                  style={{ width: `${levelInfo.progressPct}%` }}
                />
              </div>
            </div>

            <div className="flex items-center gap-4 text-xs text-slate-400 font-mono-num pb-3 mb-3 border-b border-white/10">
              <span>
                {t.careerRuns}: <strong className="text-slate-200">{saveData.career.totalRuns}</strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                {t.careerWins}: <strong className="text-emerald-400">{saveData.career.victories}</strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                {t.hudScore}: <strong className="text-yellow-300">{saveData.career.bestScore}</strong>
              </span>
            </div>

            {/* Export / Import Save for cross-update & cross-device safety */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onExportSave}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-white/10 bg-[#07090d] text-slate-300 hover:text-white hover:border-white/25 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{t.exportSave}</span>
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-white/10 bg-[#07090d] text-slate-300 hover:text-white hover:border-white/25 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>{t.importSave}</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                className="hidden"
                onChange={handleFileChange}
              />
            </div>

            {saveFeedback && (
              <p
                className={`mt-2 text-xs ${
                  saveFeedback.ok ? 'text-emerald-400' : 'text-red-400'
                }`}
              >
                {saveFeedback.msg}
              </p>
            )}
          </div>

          {/* Controls & Visual/Audio Options */}
          <div className="bg-[#0d1017]/95 border border-white/15 rounded-xl p-5 backdrop-blur-sm">
            <div className="flex items-center gap-2 mb-3">
              <Crosshair className="w-4 h-4 text-yellow-400" />
              <h2 className="font-display text-sm font-semibold text-white">
                {t.controlsTitle}
              </h2>
            </div>

            <ul className="space-y-1.5 text-xs sm:text-sm text-slate-300 mb-4">
              <li>{t.controlsMove}</li>
              <li>{t.controlsShoot}</li>
              <li>{t.controlsInteract}</li>
              <li>{t.controlsPause}</li>
            </ul>

            <div className="pt-3 border-t border-white/10 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={onToggleCrt}
                className={`inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                  crtEnabled
                    ? 'bg-yellow-400/15 border-yellow-400/50 text-yellow-300'
                    : 'bg-[#07090d] border-white/10 text-slate-400 hover:text-slate-200'
                }`}
              >
                <Monitor className="w-3.5 h-3.5" />
                <span>{t.crtLabel}</span>
              </button>

              <button
                type="button"
                onClick={onToggleSfx}
                className={`inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                  sfxEnabled
                    ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                    : 'bg-[#07090d] border-white/10 text-slate-400 hover:text-slate-200'
                }`}
              >
                {sfxEnabled ? (
                  <Volume2 className="w-3.5 h-3.5" />
                ) : (
                  <VolumeX className="w-3.5 h-3.5" />
                )}
                <span>{t.soundLabel}</span>
              </button>

              <button
                type="button"
                onClick={onToggleMusic}
                className={`inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                  musicEnabled
                    ? 'bg-cyan-500/15 border-cyan-500/40 text-cyan-300'
                    : 'bg-[#07090d] border-white/10 text-slate-400 hover:text-slate-200'
                }`}
              >
                <Music className="w-3.5 h-3.5" />
                <span>{t.musicLabel}</span>
              </button>
            </div>
          </div>

          {/* Local High Scores */}
          <div className="flex-1 bg-[#0d1017]/95 border border-white/15 rounded-xl p-5 backdrop-blur-sm">
            <div className="flex items-center gap-2 mb-3">
              <Trophy className="w-4 h-4 text-yellow-400" />
              <h2 className="font-display text-sm font-semibold text-white">
                {t.recordsTitle}
              </h2>
            </div>

            {saveData.highScores.length === 0 ? (
              <p className="text-xs text-slate-400 py-2">{t.noRecords}</p>
            ) : (
              <div className="divide-y divide-white/5 text-xs">
                {saveData.highScores.slice(0, 5).map((entry, idx) => (
                  <div
                    key={entry.id}
                    className="py-2 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="font-mono-num text-slate-500 w-4">
                        {idx + 1}.
                      </span>
                      <span className="font-mono-num font-bold text-yellow-400">
                        {entry.rank}
                      </span>
                      <span className="text-slate-300 truncate">
                        {t.diffNames[entry.difficulty]}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 shrink-0 font-mono-num">
                      <span className="text-slate-400">
                        {formatDuration(entry.timeSeconds)}
                      </span>
                      <span className="font-semibold text-white">
                        {entry.score}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </aside>
      </main>
    </div>
  );
};
