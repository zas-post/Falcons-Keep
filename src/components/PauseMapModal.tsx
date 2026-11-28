import React, { useState } from 'react';
import { Play, RotateCcw, Home, X } from 'lucide-react';
import { FloorState, Language, TEXTS, TILE_SIZE } from '../game/types';

interface PauseMapModalProps {
  language: Language;
  floors: FloorState[];
  currentFloorIdx: number;
  playerX: number;
  playerY: number;
  onResume: () => void;
  onRestart: () => void;
  onQuitToMenu: () => void;
}

export const PauseMapModal: React.FC<PauseMapModalProps> = ({
  language,
  floors,
  currentFloorIdx,
  playerX,
  playerY,
  onResume,
  onRestart,
  onQuitToMenu,
}) => {
  const t = TEXTS[language];
  const [viewFloorIdx, setViewFloorIdx] = useState(currentFloorIdx);
  const floor = floors[viewFloorIdx];
  const ptx = Math.floor(playerX / TILE_SIZE);
  const pty = Math.floor(playerY / TILE_SIZE);

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-4xl bg-[#121721] border border-white/15 rounded-xl p-6 shadow-2xl">
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-white/10">
          <h2 className="font-display text-xl font-bold text-white">
            {t.pauseTitle}
          </h2>
          <button
            type="button"
            onClick={onResume}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 py-5">
          {/* Tactical Floor Blueprint */}
          <div className="lg:col-span-8">
            <div className="flex items-center justify-between gap-3 mb-3">
              <span className="text-sm font-semibold text-slate-200">
                {t.floorMap}
              </span>
              <div className="inline-flex items-center gap-1 p-1 bg-[#0b0e13] border border-white/10 rounded-lg">
                {floors.map((fl, idx) => (
                  <button
                    key={fl.index}
                    type="button"
                    onClick={() => setViewFloorIdx(idx)}
                    className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      viewFloorIdx === idx
                        ? 'bg-amber-500 text-slate-950 font-semibold'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {t.hudFloor} {idx + 1}
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-[#090c10] border border-white/10 rounded-lg p-3 overflow-auto flex justify-center">
              <div
                className="grid gap-0"
                style={{
                  gridTemplateColumns: `repeat(${floor.width}, minmax(0, 12px))`,
                }}
              >
                {floor.tiles.map((row, ty) =>
                  row.map((tile, tx) => {
                    const explored = floor.explored[ty]?.[tx];
                    const isPlayerHere =
                      viewFloorIdx === currentFloorIdx &&
                      tx === ptx &&
                      ty === pty;
                    const hasPrisoner = floor.prisoners.some(
                      (p) =>
                        !p.rescued &&
                        Math.floor(p.x / TILE_SIZE) === tx &&
                        Math.floor(p.y / TILE_SIZE) === ty
                    );

                    let cellColor = 'bg-[#090c10]';
                    if (explored) {
                      if (tile === 'wall' || tile === 'cracked_wall') {
                        cellColor =
                          tile === 'cracked_wall'
                            ? 'bg-amber-900/80'
                            : 'bg-slate-600';
                      } else if (tile === 'elevator_up') {
                        cellColor = 'bg-sky-500';
                      } else if (tile === 'elevator_down') {
                        cellColor = 'bg-emerald-500';
                      } else if (tile === 'sabotage_node') {
                        cellColor = 'bg-cyan-400';
                      } else if (tile === 'sabotage_armed') {
                        cellColor = 'bg-red-500';
                      } else if (tile === 'extraction') {
                        cellColor = 'bg-emerald-400';
                      } else if (
                        tile === 'door_brass' ||
                        tile === 'door_iron' ||
                        tile === 'door_gold'
                      ) {
                        cellColor = 'bg-amber-400';
                      } else {
                        cellColor = 'bg-slate-800/80';
                      }
                    }

                    if (hasPrisoner && explored) {
                      cellColor = 'bg-sky-300';
                    }
                    if (isPlayerHere) {
                      cellColor = 'bg-lime-400';
                    }

                    return (
                      <div
                        key={`${tx}_${ty}`}
                        className={`w-3 h-3 ${cellColor}`}
                      />
                    );
                  })
                )}
              </div>
            </div>
          </div>

          {/* Map Legend & Controls */}
          <div className="lg:col-span-4 flex flex-col justify-between gap-4">
            <div className="bg-[#0d1118] border border-white/10 rounded-lg p-4">
              <h3 className="font-display text-xs font-semibold text-slate-200 mb-3">
                {t.legendTitle}
              </h3>
              <div className="space-y-2 text-xs text-slate-300">
                <div className="flex items-center gap-2.5">
                  <span className="w-3 h-3 bg-lime-400 inline-block rounded-xs" />
                  <span>{t.legendPlayer}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <span className="w-3 h-3 bg-sky-500 inline-block rounded-xs" />
                  <span>{t.legendUp}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <span className="w-3 h-3 bg-emerald-500 inline-block rounded-xs" />
                  <span>{t.legendDown}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <span className="w-3 h-3 bg-cyan-400 inline-block rounded-xs" />
                  <span>{t.legendNode}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <span className="w-3 h-3 bg-sky-300 inline-block rounded-xs" />
                  <span>{t.legendPrisoner}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <span className="w-3 h-3 bg-emerald-400 inline-block rounded-xs" />
                  <span>{t.legendExit}</span>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                onClick={onResume}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-sm transition-colors cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>{t.resumeGame}</span>
              </button>
              <button
                type="button"
                onClick={onRestart}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/15 text-slate-200 font-medium text-sm transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>{t.restartGame}</span>
              </button>
              <button
                type="button"
                onClick={onQuitToMenu}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-transparent hover:bg-white/5 border border-white/10 text-slate-400 hover:text-white font-medium text-sm transition-colors cursor-pointer"
              >
                <Home className="w-4 h-4" />
                <span>{t.backToMenu}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
