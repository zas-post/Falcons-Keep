import { useCallback, useEffect, useRef, useState } from 'react';
import { EndScreen } from './components/EndScreen';
import { GameHUD } from './components/GameHUD';
import { PauseMapModal } from './components/PauseMapModal';
import { TitleScreen } from './components/TitleScreen';
import { TouchControls } from './components/TouchControls';
import { retroAudio } from './game/audio';
import { computeRank, GameSimulation } from './game/engine';
import { renderGameFrame } from './game/renderer';
import {
  calculateRunXp,
  exportSaveToFile,
  importSaveFromJson,
  loadSaveData,
  persistSaveData,
} from './game/storage';
import {
  Difficulty,
  GameScreenState,
  HudSnapshot,
  Language,
  SaveData,
  TEXTS,
} from './game/types';

export default function App() {
  const [saveData, setSaveData] = useState<SaveData>(() => loadSaveData());
  const [screen, setScreen] = useState<GameScreenState>('TITLE_MENU');

  const { language, difficulty, crtEnabled, sfxEnabled, musicEnabled } =
    saveData.settings;

  const [hud, setHud] = useState<HudSnapshot | null>(null);
  const [endReason, setEndReason] = useState<'escaped' | 'hp' | 'time'>('escaped');
  const [finalRank, setFinalRank] = useState<'S' | 'A' | 'B' | 'C'>('B');
  const [lastXpEarned, setLastXpEarned] = useState<number>(0);
  const [floorBanner, setFloorBanner] = useState<string | null>(null);
  const [missionSplashActive, setMissionSplashActive] = useState<boolean>(false);

  const simRef = useRef<GameSimulation | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const screenRef = useRef<GameScreenState>(screen);
  screenRef.current = screen;
  const missionSplashRef = useRef<boolean>(missionSplashActive);
  missionSplashRef.current = missionSplashActive;

  const touchStateRef = useRef({ mx: 0, my: 0, firing: false });

  const updateSettings = useCallback(
    (patch: Partial<SaveData['settings']>) => {
      setSaveData((prev) => {
        const next: SaveData = {
          ...prev,
          settings: { ...prev.settings, ...patch },
        };
        persistSaveData(next);
        return next;
      });
    },
    []
  );

  useEffect(() => {
    retroAudio.setSfxEnabled(sfxEnabled);
  }, [sfxEnabled]);

  useEffect(() => {
    retroAudio.setMusicEnabled(musicEnabled);
    if (screen === 'PLAYING' && musicEnabled && simRef.current) {
      retroAudio.startMusic(simRef.current.escapeActive);
    }
  }, [musicEnabled, screen]);

  useEffect(() => {
    if (simRef.current) {
      simRef.current.setLanguage(language);
      setHud(simRef.current.getHudSnapshot());
    }
  }, [language]);

  // Brief classic Royal-Blue Spectrum Mission Splash when starting
  useEffect(() => {
    if (!missionSplashActive) return;
    const timer = window.setTimeout(() => {
      setMissionSplashActive(false);
    }, 1450);
    return () => clearTimeout(timer);
  }, [missionSplashActive]);

  const startNewGame = useCallback(
    (chosenDifficulty: Difficulty = difficulty) => {
      const sim = new GameSimulation(
        chosenDifficulty,
        language,
        (result, reason) => {
          const snap = sim.getHudSnapshot();
          setHud(snap);
          setEndReason(reason);

          const isWin = result === 'VICTORY';
          const xpEarned = calculateRunXp({
            victory: isWin,
            score: snap.score,
            nodesArmed: snap.nodesArmed,
            prisonersRescued: snap.prisonersRescued,
            treasuresCollected: snap.treasuresCollected,
            enemiesDefeated: snap.enemiesDefeated,
            difficulty: chosenDifficulty,
          });
          setLastXpEarned(xpEarned);

          const rank = computeRank(
            snap.score,
            snap.prisonersRescued,
            snap.totalPrisoners,
            snap.treasuresCollected,
            snap.totalTreasures
          );
          if (isWin) {
            setFinalRank(rank);
          }

          setSaveData((prev) => {
            const nextScores = isWin
              ? [
                  ...prev.highScores,
                  {
                    id: `${Date.now()}`,
                    score: snap.score,
                    rank,
                    difficulty: chosenDifficulty,
                    timeSeconds: Math.round(snap.elapsedSeconds),
                    treasuresCollected: snap.treasuresCollected,
                    totalTreasures: snap.totalTreasures,
                    prisonersRescued: snap.prisonersRescued,
                    totalPrisoners: snap.totalPrisoners,
                    dateIso: new Date().toISOString(),
                  },
                ]
                  .sort((a, b) => b.score - a.score)
                  .slice(0, 10)
              : prev.highScores;

            const next: SaveData = {
              ...prev,
              career: {
                xp: prev.career.xp + xpEarned,
                totalRuns: prev.career.totalRuns + 1,
                victories: prev.career.victories + (isWin ? 1 : 0),
                totalEnemiesDefeated:
                  prev.career.totalEnemiesDefeated + snap.enemiesDefeated,
                totalPrisonersRescued:
                  prev.career.totalPrisonersRescued + snap.prisonersRescued,
                totalTreasuresCollected:
                  prev.career.totalTreasuresCollected + snap.treasuresCollected,
                bestScore: Math.max(prev.career.bestScore, snap.score),
              },
              highScores: nextScores,
            };
            persistSaveData(next);
            return next;
          });

          setScreen(result);
        }
      );

      simRef.current = sim;
      setHud(sim.getHudSnapshot());
      setFloorBanner(sim.floorBannerText);
      setMissionSplashActive(true);
      setScreen('PLAYING');
      retroAudio.startMusic(false);
    },
    [difficulty, language]
  );

  // Keyboard Listeners
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (missionSplashRef.current) {
        setMissionSplashActive(false);
        return;
      }

      if (
        e.code === 'Escape' ||
        e.code === 'KeyP' ||
        e.code === 'KeyM'
      ) {
        if (screenRef.current === 'PLAYING') {
          e.preventDefault();
          simRef.current?.clearInputs();
          retroAudio.stopMusic();
          setScreen('PAUSED');
          return;
        }
        if (screenRef.current === 'PAUSED') {
          e.preventDefault();
          setScreen('PLAYING');
          if (simRef.current) {
            retroAudio.startMusic(simRef.current.escapeActive);
          }
          return;
        }
      }

      if (screenRef.current !== 'PLAYING' || !simRef.current) return;
      if (
        e.code === 'Space' ||
        e.code === 'ArrowUp' ||
        e.code === 'ArrowDown' ||
        e.code === 'ArrowLeft' ||
        e.code === 'ArrowRight'
      ) {
        e.preventDefault();
      }
      simRef.current.handleKeyDown(e.code);
    };

    const onKeyUp = (e: KeyboardEvent) => {
      simRef.current?.handleKeyUp(e.code);
    };

    const onBlur = () => {
      simRef.current?.clearInputs();
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, []);

  // Main RequestAnimationFrame Loop
  useEffect(() => {
    if (screen !== 'PLAYING' && screen !== 'PAUSED') return;

    let rafId = 0;
    let lastTime = performance.now();
    let hudAccum = 0;

    const tick = (now: number) => {
      const dt = (now - lastTime) / 1000;
      lastTime = now;

      const canvas = canvasRef.current;
      const container = containerRef.current;
      const sim = simRef.current;

      if (canvas && container && sim) {
        const rect = container.getBoundingClientRect();
        const w = Math.max(320, Math.floor(rect.width));
        const h = Math.max(240, Math.floor(rect.height));

        if (canvas.width !== w || canvas.height !== h) {
          canvas.width = w;
          canvas.height = h;
        }

        if (screenRef.current === 'PLAYING' && !missionSplashRef.current) {
          sim.update(dt, w, h);
          hudAccum += dt;
          if (hudAccum >= 0.08) {
            hudAccum = 0;
            setHud(sim.getHudSnapshot());
            setFloorBanner(sim.floorBannerTimer > 0 ? sim.floorBannerText : null);
          }
        }

        const ctx = canvas.getContext('2d');
        if (ctx) {
          renderGameFrame(ctx, w, h, sim.getRenderContext());
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
    };
  }, [screen]);

  const handleQuitToMenu = () => {
    retroAudio.stopMusic();
    simRef.current?.clearInputs();
    setMissionSplashActive(false);
    setScreen('TITLE_MENU');
  };

  const toggleLanguage = () => {
    const nextLang: Language = language === 'ru' ? 'en' : 'ru';
    updateSettings({ language: nextLang });
  };

  if (screen === 'TITLE_MENU') {
    return (
      <TitleScreen
        saveData={saveData}
        onChangeLanguage={(lang) => updateSettings({ language: lang })}
        onChangeDifficulty={(diff) => updateSettings({ difficulty: diff })}
        onToggleCrt={() => updateSettings({ crtEnabled: !crtEnabled })}
        onToggleSfx={() => updateSettings({ sfxEnabled: !sfxEnabled })}
        onToggleMusic={() => updateSettings({ musicEnabled: !musicEnabled })}
        onExportSave={() => exportSaveToFile(saveData)}
        onImportSaveText={(jsonText) => {
          const merged = importSaveFromJson(jsonText, saveData);
          if (!merged) return false;
          setSaveData(merged);
          return true;
        }}
        onStartGame={() => startNewGame(difficulty)}
      />
    );
  }

  const t = TEXTS[language];

  return (
    <div className="h-screen w-screen overflow-hidden bg-[#040507] flex flex-col lg:flex-row">
      {/* Mobile Top Bar */}
      {hud && (
        <div className="lg:hidden">
          <GameHUD
            hud={hud}
            language={language}
            onToggleLanguage={toggleLanguage}
            crtEnabled={crtEnabled}
            onToggleCrt={() => updateSettings({ crtEnabled: !crtEnabled })}
            sfxEnabled={sfxEnabled}
            onToggleSfx={() => updateSettings({ sfxEnabled: !sfxEnabled })}
            onOpenPause={() => {
              simRef.current?.clearInputs();
              retroAudio.stopMusic();
              setScreen('PAUSED');
            }}
          />
        </div>
      )}

      {/* Main Play Viewport */}
      <div
        ref={containerRef}
        className="relative flex-1 w-full h-full overflow-hidden cursor-crosshair"
      >
        <canvas
          ref={canvasRef}
          className="block w-full h-full pixel-crisp"
          onMouseMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            simRef.current?.handleMouseMove(
              e.clientX - rect.left,
              e.clientY - rect.top
            );
          }}
          onMouseDown={(e) => simRef.current?.handleMouseDown(e.button)}
          onMouseUp={(e) => simRef.current?.handleMouseUp(e.button)}
          onContextMenu={(e) => e.preventDefault()}
        />

        {/* Classic Spectrum Royal-Blue Mission Intro Splash */}
        {missionSplashActive && screen === 'PLAYING' && (
          <div
            onClick={() => setMissionSplashActive(false)}
            className="absolute inset-0 z-20 bg-[#0000cc] flex flex-col items-center justify-center text-center px-6 cursor-pointer select-none"
          >
            <p className="font-mono-num text-2xl sm:text-4xl font-bold tracking-widest text-[#fde047] mb-3">
              {t.missionSplash} 1
            </p>
            <p className="font-mono-num text-sm sm:text-base text-[#fde047]/90">
              {t.gameTitle} · {t.diffNames[difficulty]}
            </p>
            <p className="mt-6 font-mono-num text-xs text-white/75">
              {t.missionSplashHint}
            </p>
          </div>
        )}

        {/* Emergency Escape Banner */}
        {hud?.escapeActive && screen === 'PLAYING' && (
          <div className="pointer-events-none absolute top-3 left-1/2 -translate-x-1/2 px-4 py-1.5 bg-red-600/95 border-2 border-black text-white font-mono-num text-xs sm:text-sm font-bold tracking-wide shadow-lg whitespace-nowrap">
            {t.escapeBanner} · {hud.escapeTimer.toFixed(1)}s
          </div>
        )}

        {/* Optional Retro CRT Scanlines Overlay */}
        {crtEnabled && (
          <div className="pointer-events-none absolute inset-0 crt-scanlines crt-vignette" />
        )}

        {/* Brief Floor Arrival Banner */}
        {floorBanner && !missionSplashActive && !hud?.escapeActive && screen === 'PLAYING' && (
          <div className="pointer-events-none absolute top-4 left-1/2 -translate-x-1/2 px-5 py-2 bg-[#06070a]/95 border-2 border-[#facc15] text-[#fde047] font-display text-sm sm:text-base font-semibold tracking-wide shadow-lg whitespace-nowrap">
            {floorBanner}
          </div>
        )}

        {/* Contextual Action Prompt */}
        {hud?.contextHint && screen === 'PLAYING' && (
          <div className="pointer-events-none absolute bottom-5 left-1/2 -translate-x-1/2 px-4 py-2 bg-[#06070a]/95 border-2 border-[#22d3ee] text-[#22d3ee] font-mono-num text-xs sm:text-sm font-bold shadow-lg whitespace-nowrap">
            {hud.contextHint}
          </div>
        )}

        {/* Touch Controls for Mobile */}
        {screen === 'PLAYING' && (
          <TouchControls
            onMoveVector={(mx, my) => {
              touchStateRef.current.mx = mx;
              touchStateRef.current.my = my;
              simRef.current?.setTouchInput(
                mx,
                my,
                touchStateRef.current.firing
              );
            }}
            onFireChange={(firing) => {
              touchStateRef.current.firing = firing;
              simRef.current?.setTouchInput(
                touchStateRef.current.mx,
                touchStateRef.current.my,
                firing
              );
            }}
            onInteract={() => simRef.current?.tryInteract()}
          />
        )}
      </div>

      {/* Desktop Right-Side Classic Yellow Brass HUD Sidebar */}
      {hud && (
        <div className="hidden lg:flex">
          <GameHUD
            hud={hud}
            language={language}
            onToggleLanguage={toggleLanguage}
            crtEnabled={crtEnabled}
            onToggleCrt={() => updateSettings({ crtEnabled: !crtEnabled })}
            sfxEnabled={sfxEnabled}
            onToggleSfx={() => updateSettings({ sfxEnabled: !sfxEnabled })}
            onOpenPause={() => {
              simRef.current?.clearInputs();
              retroAudio.stopMusic();
              setScreen('PAUSED');
            }}
          />
        </div>
      )}

      {screen === 'PAUSED' && simRef.current && (
        <PauseMapModal
          language={language}
          floors={simRef.current.floors}
          currentFloorIdx={simRef.current.currentFloorIdx}
          playerX={simRef.current.player.x}
          playerY={simRef.current.player.y}
          onResume={() => {
            setScreen('PLAYING');
            if (simRef.current) {
              retroAudio.startMusic(simRef.current.escapeActive);
            }
          }}
          onRestart={() => startNewGame(difficulty)}
          onQuitToMenu={handleQuitToMenu}
        />
      )}

      {(screen === 'VICTORY' || screen === 'GAME_OVER') && hud && (
        <EndScreen
          outcome={screen}
          reason={endReason}
          rank={finalRank}
          xpEarned={lastXpEarned}
          totalXp={saveData.career.xp}
          hud={hud}
          language={language}
          onPlayAgain={() => startNewGame(difficulty)}
          onBackToMenu={handleQuitToMenu}
        />
      )}
    </div>
  );
}
