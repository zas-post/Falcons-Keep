import React from 'react';
import {
  Map as MapIcon,
  Monitor,
  Pause,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { HudSnapshot, Language, TEXTS } from '../game/types';

interface GameHUDProps {
  hud: HudSnapshot;
  language: Language;
  onToggleLanguage: () => void;
  crtEnabled: boolean;
  onToggleCrt: () => void;
  sfxEnabled: boolean;
  onToggleSfx: () => void;
  onOpenPause: () => void;
}

export const GameHUD: React.FC<GameHUDProps> = ({
  hud,
  language,
  onToggleLanguage,
  crtEnabled,
  onToggleCrt,
  sfxEnabled,
  onToggleSfx,
  onOpenPause,
}) => {
  const t = TEXTS[language];
  const hpPct = Math.max(0, Math.min(100, (hud.hp / hud.maxHp) * 100));

  return (
    <>
      {/* Mobile / Narrow Viewport Compact Top Bar */}
      <div className="lg:hidden w-full bg-[#eab308] text-[#09090b] border-b-2 border-black px-3 py-2 flex items-center justify-between gap-2 select-none">
        <div className="flex items-center gap-3 font-mono-num text-xs font-bold">
          <span>
            {t.hudWounds}:{hud.hp}
          </span>
          <span>
            {t.hudAmmo}:{hud.ammo}
          </span>
          <span>
            {t.hudNodes}:{hud.nodesArmed}/{hud.totalNodes}
          </span>
          <span>
            {t.hudScore}:{String(hud.score).padStart(6, '0')}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onToggleLanguage}
            className="px-2 py-1 text-[11px] font-mono-num font-bold bg-black text-[#fde047] rounded cursor-pointer"
          >
            {language.toUpperCase()}
          </button>
          <button
            type="button"
            onClick={onOpenPause}
            className="p-1.5 bg-black text-[#fde047] rounded cursor-pointer"
          >
            <Pause className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Classic 1987 Yellow Brass Right-Side Vertical Arcade Panel (Desktop) */}
      <aside className="hidden lg:flex flex-col justify-between w-64 shrink-0 bg-[#facc15] text-[#09090b] border-l-4 border-black p-3 select-none relative">
        {/* Corner Rivets */}
        <span className="absolute top-1.5 left-1.5 w-2.5 h-2.5 rounded-full border-2 border-black bg-[#ca8a04]" />
        <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 rounded-full border-2 border-black bg-[#ca8a04]" />
        <span className="absolute bottom-1.5 left-1.5 w-2.5 h-2.5 rounded-full border-2 border-black bg-[#ca8a04]" />
        <span className="absolute bottom-1.5 right-1.5 w-2.5 h-2.5 rounded-full border-2 border-black bg-[#ca8a04]" />

        <div className="border-2 border-black bg-[#fde047] p-3 flex flex-col gap-3">
          {/* Crest Title */}
          <div className="text-center border-b-2 border-black pb-2">
            <p className="font-mono-num text-[10px] font-bold tracking-widest uppercase text-black/70">
              {t.hudFloor} {hud.floorIndex + 1}/{hud.totalFloors}
            </p>
            <h2 className="font-display text-xl font-bold leading-tight tracking-tight text-black">
              {t.gameTitle}
            </h2>
          </div>

          {/* Score LCD Box */}
          <div className="border-2 border-black bg-[#ca8a04]/40 px-2.5 py-1.5 text-center">
            <span className="block font-mono-num text-[10px] font-bold tracking-wider text-black/80">
              {t.hudScore}
            </span>
            <span className="font-mono-num text-2xl font-bold tracking-widest text-black">
              {String(hud.score).padStart(6, '0')}
            </span>
          </div>

          {/* Classic Stat Rows: AMMO / KEYS / HP / C4 */}
          <div className="space-y-2 font-mono-num">
            {/* AMMO */}
            <div className="flex items-center justify-between gap-2">
              <span className="font-bold text-sm tracking-wide">{t.hudAmmo}</span>
              <span
                className={`w-16 text-center py-0.5 border-2 border-black font-bold text-base ${
                  hud.ammo <= 6
                    ? 'bg-red-600 text-white'
                    : 'bg-[#ca8a04]/45 text-black'
                }`}
              >
                {String(hud.ammo).padStart(2, '0')}
              </span>
            </div>

            {/* HP / WOUNDS */}
            <div>
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="font-bold text-sm tracking-wide">{t.hudWounds}</span>
                <span
                  className={`w-16 text-center py-0.5 border-2 border-black font-bold text-base ${
                    hpPct <= 30
                      ? 'bg-red-600 text-white'
                      : 'bg-[#ca8a04]/45 text-black'
                  }`}
                >
                  {String(hud.hp).padStart(3, '0')}
                </span>
              </div>
              <div className="w-full h-2.5 border-2 border-black bg-black/20">
                <div
                  className={`h-full transition-all duration-150 ${
                    hpPct > 50
                      ? 'bg-emerald-700'
                      : hpPct > 25
                        ? 'bg-amber-700'
                        : 'bg-red-700'
                  }`}
                  style={{ width: `${hpPct}%` }}
                />
              </div>
            </div>

            {/* KEYS */}
            <div className="flex items-center justify-between gap-2">
              <span className="font-bold text-sm tracking-wide">{t.hudKeys}</span>
              <div className="flex items-center gap-1">
                <span
                  title={t.keyNames.brass}
                  className={`w-6 h-6 flex items-center justify-center border-2 border-black text-xs font-bold ${
                    hud.keys.brass
                      ? 'bg-cyan-400 text-black'
                      : 'bg-black/15 text-black/35'
                  }`}
                >
                  B
                </span>
                <span
                  title={t.keyNames.iron}
                  className={`w-6 h-6 flex items-center justify-center border-2 border-black text-xs font-bold ${
                    hud.keys.iron
                      ? 'bg-white text-black'
                      : 'bg-black/15 text-black/35'
                  }`}
                >
                  I
                </span>
                <span
                  title={t.keyNames.gold}
                  className={`w-6 h-6 flex items-center justify-center border-2 border-black text-xs font-bold ${
                    hud.keys.gold
                      ? 'bg-amber-500 text-black'
                      : 'bg-black/15 text-black/35'
                  }`}
                >
                  G
                </span>
              </div>
            </div>

            {/* C4 CHARGES & NODES */}
            <div className="flex items-center justify-between gap-2">
              <span className="font-bold text-xs tracking-wide">
                {t.hudCharges} / {t.hudNodes}
              </span>
              <span className="px-2 py-0.5 border-2 border-black bg-[#ca8a04]/45 font-bold text-xs text-black">
                {hud.chargesHeld} · {hud.nodesArmed}/{hud.totalNodes}
              </span>
            </div>

            {/* PRISONERS & LOOT */}
            <div className="flex items-center justify-between gap-2">
              <span className="font-bold text-xs tracking-wide">{t.hudPrisoners}</span>
              <span className="px-2 py-0.5 border-2 border-black bg-[#ca8a04]/45 font-bold text-xs text-black">
                {hud.prisonersRescued}/{hud.totalPrisoners}
              </span>
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="font-bold text-xs tracking-wide">{t.hudLoot}</span>
              <span className="px-2 py-0.5 border-2 border-black bg-[#ca8a04]/45 font-bold text-xs text-black">
                {hud.treasuresCollected}/{hud.totalTreasures}
              </span>
            </div>
          </div>

          {/* Emergency Countdown inside sidebar too */}
          {hud.escapeActive && (
            <div className="border-2 border-black bg-red-600 text-white p-2 text-center font-mono-num">
              <span className="block text-[10px] font-bold uppercase">
                EXIT FLOOR 1
              </span>
              <span className="text-xl font-bold">
                {hud.escapeTimer.toFixed(1)}s
              </span>
            </div>
          )}

          {/* Quick Utility Buttons */}
          <div className="pt-2 border-t-2 border-black grid grid-cols-4 gap-1.5">
            <button
              type="button"
              onClick={onToggleLanguage}
              className="py-1.5 border-2 border-black bg-black text-[#fde047] font-mono-num text-[11px] font-bold hover:bg-neutral-800 cursor-pointer"
              title="RU / EN"
            >
              {language.toUpperCase()}
            </button>
            <button
              type="button"
              onClick={onToggleCrt}
              title={t.crtLabel}
              className={`py-1.5 border-2 border-black flex items-center justify-center cursor-pointer ${
                crtEnabled
                  ? 'bg-black text-[#fde047]'
                  : 'bg-[#ca8a04]/40 text-black'
              }`}
            >
              <Monitor className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={onToggleSfx}
              title={t.soundLabel}
              className={`py-1.5 border-2 border-black flex items-center justify-center cursor-pointer ${
                sfxEnabled
                  ? 'bg-black text-[#fde047]'
                  : 'bg-[#ca8a04]/40 text-black'
              }`}
            >
              {sfxEnabled ? (
                <Volume2 className="w-3.5 h-3.5" />
              ) : (
                <VolumeX className="w-3.5 h-3.5" />
              )}
            </button>
            <button
              type="button"
              onClick={onOpenPause}
              title={t.pauseTitle}
              className="py-1.5 border-2 border-black bg-black text-[#fde047] flex items-center justify-center hover:bg-neutral-800 cursor-pointer"
            >
              <MapIcon className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Classic Black Pixel Castle Silhouette at Bottom */}
        <div className="mt-2 pt-1 flex justify-center">
          <svg
            viewBox="0 0 120 48"
            className="w-36 h-12 text-black fill-current"
            aria-hidden="true"
          >
            <path d="M4,46 L14,42 L26,38 L34,36 L34,20 L38,20 L38,14 L42,14 L42,20 L48,20 L48,10 L53,4 L58,10 L58,20 L64,20 L64,12 L69,6 L74,12 L74,22 L82,22 L82,16 L86,16 L86,36 L98,39 L114,46 Z" />
          </svg>
        </div>
      </aside>
    </>
  );
};
