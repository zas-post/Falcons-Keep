import React from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Crosshair,
  Hand,
} from 'lucide-react';

interface TouchControlsProps {
  onMoveVector: (dx: number, dy: number) => void;
  onFireChange: (firing: boolean) => void;
  onInteract: () => void;
}

export const TouchControls: React.FC<TouchControlsProps> = ({
  onMoveVector,
  onFireChange,
  onInteract,
}) => {
  const bindMove = (dx: number, dy: number) => ({
    onPointerDown: (e: React.PointerEvent) => {
      e.preventDefault();
      onMoveVector(dx, dy);
    },
    onPointerUp: (e: React.PointerEvent) => {
      e.preventDefault();
      onMoveVector(0, 0);
    },
    onPointerLeave: () => onMoveVector(0, 0),
    onPointerCancel: () => onMoveVector(0, 0),
  });

  return (
    <div className="md:hidden fixed bottom-4 inset-x-4 z-30 flex items-end justify-between pointer-events-none select-none">
      {/* D-Pad */}
      <div className="grid grid-cols-3 gap-1.5 pointer-events-auto">
        <div />
        <button
          type="button"
          aria-label="Up"
          {...bindMove(0, -1)}
          className="w-12 h-12 rounded-lg bg-slate-900/80 border border-white/20 flex items-center justify-center text-white active:bg-amber-500 active:text-slate-950"
        >
          <ArrowUp className="w-5 h-5" />
        </button>
        <div />
        <button
          type="button"
          aria-label="Left"
          {...bindMove(-1, 0)}
          className="w-12 h-12 rounded-lg bg-slate-900/80 border border-white/20 flex items-center justify-center text-white active:bg-amber-500 active:text-slate-950"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <button
          type="button"
          aria-label="Down"
          {...bindMove(0, 1)}
          className="w-12 h-12 rounded-lg bg-slate-900/80 border border-white/20 flex items-center justify-center text-white active:bg-amber-500 active:text-slate-950"
        >
          <ArrowDown className="w-5 h-5" />
        </button>
        <button
          type="button"
          aria-label="Right"
          {...bindMove(1, 0)}
          className="w-12 h-12 rounded-lg bg-slate-900/80 border border-white/20 flex items-center justify-center text-white active:bg-amber-500 active:text-slate-950"
        >
          <ArrowRight className="w-5 h-5" />
        </button>
      </div>

      {/* Action + Fire */}
      <div className="flex items-center gap-3 pointer-events-auto">
        <button
          type="button"
          aria-label="Interact"
          onPointerDown={(e) => {
            e.preventDefault();
            onInteract();
          }}
          className="w-14 h-14 rounded-full bg-sky-500/85 border border-sky-300/60 flex items-center justify-center text-slate-950 font-bold active:scale-95"
        >
          <Hand className="w-6 h-6" />
        </button>
        <button
          type="button"
          aria-label="Fire"
          onPointerDown={(e) => {
            e.preventDefault();
            onFireChange(true);
          }}
          onPointerUp={(e) => {
            e.preventDefault();
            onFireChange(false);
          }}
          onPointerCancel={() => onFireChange(false)}
          onPointerLeave={() => onFireChange(false)}
          className="w-16 h-16 rounded-full bg-amber-500/90 border border-amber-300 flex items-center justify-center text-slate-950 font-bold active:scale-95"
        >
          <Crosshair className="w-7 h-7" />
        </button>
      </div>
    </div>
  );
};
