import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { Trophy, Frown, RotateCcw, Eye, Award, Crown } from 'lucide-react';
import { PlayerColor, GameMode } from '../chess/types';
import { sounds } from '../audio/soundEffects';

interface GameOverModalProps {
  winner: PlayerColor | 'draw' | null;
  winnerName: string;
  reason: string;
  gameMode: GameMode;
  playerSide: PlayerColor;
  movesCount: number;
  onRematch: () => void;
  onClose: () => void;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({
  winner,
  winnerName,
  reason,
  gameMode,
  playerSide,
  movesCount,
  onRematch,
  onClose,
}) => {
  const isDraw = winner === 'draw' || winner === null;
  const isPlayerWin = !isDraw && (gameMode !== 'vs-ai' || winner === playerSide);

  useEffect(() => {
    if (isPlayerWin) {
      sounds.playVictory();
      confetti({
        particleCount: 100,
        spread: 80,
        origin: { y: 0.6 },
        colors: ['#f59e0b', '#fbbf24', '#ffffff', '#10b981', '#60a5fa'],
      });
    } else if (!isDraw) {
      sounds.playDefeat();
    }
  }, [isPlayerWin, isDraw]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-none p-4">
      <div className="bg-neutral-900 border-2 border-amber-500/60 rounded-3xl p-6 sm:p-8 shadow-[0_0_50px_rgba(245,158,11,0.25)] max-w-sm sm:max-w-md w-full text-center flex flex-col items-center gap-5 animate-in fade-in zoom-in-95 duration-200">
        {/* Icon Emblem */}
        <div className="relative">
          <div className="w-20 h-20 rounded-3xl bg-gradient-to-b from-amber-500/20 to-neutral-800 border-2 border-amber-400/50 flex items-center justify-center shadow-lg">
            {isDraw ? (
              <Award className="w-10 h-10 text-neutral-300" />
            ) : isPlayerWin ? (
              <Trophy className="w-10 h-10 text-amber-400 drop-shadow-[0_2px_10px_rgba(245,158,11,0.5)]" />
            ) : (
              <Crown className="w-10 h-10 text-amber-500" />
            )}
          </div>
          {!isDraw && (
            <div className="absolute -top-2 -right-2 px-2 py-0.5 bg-amber-400 text-neutral-950 font-black text-[10px] rounded-full uppercase tracking-widest shadow">
              Winner
            </div>
          )}
        </div>

        {/* Winner Highlight Box */}
        <div className="flex flex-col gap-1.5 w-full">
          {!isDraw ? (
            <div className="p-3.5 bg-amber-500/15 border border-amber-500/50 rounded-2xl flex flex-col items-center gap-1 shadow-inner">
              <span className="text-[11px] font-bold text-amber-400 uppercase tracking-widest flex items-center gap-1.5">
                <Crown className="w-3.5 h-3.5" />
                Grandmaster Champion
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl font-black tracking-wide text-neutral-50 drop-shadow">
                {winnerName}
              </h2>
              <span className="text-xs font-semibold text-amber-300/90">
                Playing as {winner === 'w' ? 'White ♔' : 'Black ♚'}
              </span>
            </div>
          ) : (
            <div className="p-3.5 bg-neutral-800 border border-neutral-700 rounded-2xl flex flex-col items-center gap-1">
              <h2 className="font-serif text-2xl font-bold tracking-wide text-neutral-200">
                Peaceful Draw
              </h2>
              <span className="text-xs font-medium text-neutral-400">
                No victor declared
              </span>
            </div>
          )}

          <p className="text-xs font-semibold text-neutral-300 tracking-wide mt-1">
            {reason}
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-3 w-full py-2.5 border-y border-neutral-800 text-xs">
          <div className="flex flex-col items-center">
            <span className="text-neutral-400 text-[11px]">Total Moves</span>
            <span className="font-mono font-bold text-neutral-100 text-base">
              {movesCount}
            </span>
          </div>
          <div className="flex flex-col items-center">
            <span className="text-neutral-400 text-[11px]">Score</span>
            <span className="font-mono font-bold text-amber-400 text-base">
              {winner === 'w' ? '1 - 0' : winner === 'b' ? '0 - 1' : '½ - ½'}
            </span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-3 w-full">
          <button
            onClick={() => {
              sounds.playClick();
              onClose();
            }}
            className="flex-1 flex items-center justify-center gap-1.5 py-3 px-4 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-xs font-semibold transition"
          >
            <Eye className="w-4 h-4" />
            <span>Review Board</span>
          </button>

          <button
            onClick={() => {
              sounds.playClick();
              onRematch();
            }}
            className="flex-1 flex items-center justify-center gap-1.5 py-3 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 text-xs font-black tracking-wide transition shadow-lg shadow-amber-500/25 active:scale-95 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Play Again <span className="opacity-60 text-[10px] ml-1">(R)</span></span>
          </button>
        </div>

        <p className="text-[10px] text-neutral-500">
          Tip: Press <kbd className="px-1.5 py-0.5 bg-neutral-800 rounded border border-neutral-700 text-neutral-300">R</kbd> to Reset or <kbd className="px-1.5 py-0.5 bg-neutral-800 rounded border border-neutral-700 text-neutral-300">S</kbd> to Start New Match
        </p>
      </div>
    </div>
  );
};
