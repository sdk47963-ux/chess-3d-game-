import React from 'react';
import { Lightbulb, Sparkles, HelpCircle, X, ChevronRight, Compass, Shield } from 'lucide-react';
import { MoveHint, PlayerColor } from '../chess/types';
import { PIECE_LESSONS } from '../chess/hintsAndTension';
import { sounds } from '../audio/soundEffects';

interface MoveCoachCardProps {
  currentHint: MoveHint | null;
  selectedPieceType: string | null;
  selectedSquare: string | null;
  currentTurn: PlayerColor;
  movesCount: number;
  isOpen: boolean;
  onClose: () => void;
  onRequestHint: () => void;
  onApplyHint?: () => void;
}

export const MoveCoachCard: React.FC<MoveCoachCardProps> = ({
  currentHint,
  selectedPieceType,
  selectedSquare,
  currentTurn,
  movesCount,
  isOpen,
  onClose,
  onRequestHint,
  onApplyHint,
}) => {
  if (!isOpen) return null;

  const isFirstMove = movesCount <= 1;
  const activeLesson = selectedPieceType ? PIECE_LESSONS[selectedPieceType] : null;

  return (
    <div className="fixed bottom-24 sm:bottom-28 left-1/2 -translate-x-1/2 z-30 w-[95vw] max-w-xl pointer-events-auto animate-in fade-in slide-in-from-bottom-3 duration-250">
      <div className="bg-neutral-900/95 border-2 border-amber-500/80 rounded-2xl p-3 sm:p-4 shadow-[0_0_35px_rgba(245,158,11,0.22)] text-neutral-100 flex flex-col gap-2.5 backdrop-blur-none">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-neutral-800 pb-2">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-amber-500/20 border border-amber-500/50 flex items-center justify-center">
              <Lightbulb className="w-4 h-4 text-amber-400" />
            </div>
            <div>
              <h4 className="font-serif text-xs sm:text-sm font-bold text-amber-300 tracking-wide flex items-center gap-1.5">
                <span>Grandmaster Move Coach</span>
                {isFirstMove && (
                  <span className="text-[10px] bg-emerald-500/25 border border-emerald-500/40 text-emerald-300 font-sans font-semibold px-1.5 py-0.2 rounded-full">
                    Opening Guide
                  </span>
                )}
              </h4>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => {
                sounds.playHint();
                onRequestHint();
              }}
              className="flex items-center gap-1 px-2.5 py-1 bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/50 rounded-lg text-[11px] font-bold text-amber-300 transition cursor-pointer"
              title="Show Recommended Move (H)"
            >
              <Sparkles className="w-3 h-3 text-amber-400" />
              <span>Hint (H)</span>
            </button>

            <button
              onClick={() => {
                sounds.playClick();
                onClose();
              }}
              className="p-1 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-800 transition cursor-pointer"
              title="Close Coach Card"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Content Body */}
        {selectedPieceType && activeLesson ? (
          // Case 1: Player selected a piece - explain how it moves!
          <div className="flex flex-col gap-1.5 text-xs">
            <div className="flex items-center justify-between bg-neutral-800/80 p-2 rounded-xl border border-neutral-700/70">
              <div className="flex items-center gap-2">
                <span className="text-2xl text-amber-400">{activeLesson.symbol}</span>
                <div>
                  <span className="font-bold text-white text-xs sm:text-sm">
                    {activeLesson.name} on {selectedSquare?.toUpperCase()}
                  </span>
                  <span className="text-[10px] text-neutral-400 block">
                    Green dots indicate legal destinations on the board
                  </span>
                </div>
              </div>
            </div>

            <div className="p-2.5 bg-neutral-950/60 rounded-xl border border-neutral-800/90 text-neutral-300 leading-relaxed text-[11px] sm:text-xs">
              <strong className="text-amber-300">How this piece moves: </strong>
              {activeLesson.howItMoves}
            </div>

            <div className="p-2 bg-amber-950/40 rounded-xl border border-amber-600/30 text-amber-200/90 text-[11px] flex items-start gap-1.5">
              <Compass className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
              <span>
                <strong>Coach Tip: </strong>
                {activeLesson.strategicTip}
              </span>
            </div>
          </div>
        ) : currentHint ? (
          // Case 2: Recommended hint active
          <div className="flex flex-col gap-1.5 text-xs">
            <div className="flex items-center justify-between bg-amber-500/10 p-2 rounded-xl border border-amber-500/30">
              <div className="flex items-center gap-2">
                <span className="text-lg text-amber-400">💡</span>
                <span className="font-bold text-amber-300 text-xs sm:text-sm">
                  {currentHint.title}
                </span>
              </div>
              <span className="font-mono text-xs font-black bg-amber-500 text-neutral-950 px-2 py-0.5 rounded-lg shadow-sm">
                {currentHint.san}
              </span>
            </div>

            <p className="text-neutral-200 text-[11px] sm:text-xs leading-relaxed bg-neutral-950/50 p-2.5 rounded-xl border border-neutral-800">
              {currentHint.explanation}
            </p>

            <div className="flex items-center justify-between text-[10px] text-amber-400/90 px-1">
              <span>Look for the pulsating gold rings on the 3D board!</span>
              <span className="text-neutral-400">Click {currentHint.from} ➔ {currentHint.to}</span>
            </div>
          </div>
        ) : (
          // Case 3: Initial opening guide for White / Black first move
          <div className="flex flex-col gap-2 text-xs">
            <p className="text-neutral-200 text-[11px] sm:text-xs leading-relaxed">
              {isFirstMove ? (
                <>
                  👋 <strong>Welcome! Making your first move is easy:</strong>
                  <br />
                  Click on your <strong>King Pawn (e2)</strong> to push it 2 squares forward to{' '}
                  <strong className="text-amber-400">e4</strong>, or click your{' '}
                  <strong>Knight (g1)</strong> to leap over to{' '}
                  <strong className="text-amber-400">f3</strong> to seize the center.
                </>
              ) : (
                <>
                  Click any piece of yours to see all its legal moves and learn its movement rules!
                </>
              )}
            </p>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                onClick={() => {
                  sounds.playHint();
                  onRequestHint();
                }}
                className="flex items-center justify-center gap-1.5 py-1.5 px-3 bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-xs rounded-xl transition shadow cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Show Best Move (H)</span>
              </button>

              <button
                onClick={() => {
                  sounds.playClick();
                  onClose();
                }}
                className="py-1.5 px-3 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 font-semibold text-xs rounded-xl border border-neutral-700 transition cursor-pointer"
              >
                I Know How to Play
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
