import React from 'react';
import { PlayerColor } from '../chess/types';
import { sounds } from '../audio/soundEffects';

interface PromotionModalProps {
  color: PlayerColor;
  onSelect: (piece: 'q' | 'r' | 'b' | 'n') => void;
}

export const PromotionModal: React.FC<PromotionModalProps> = ({ color, onSelect }) => {
  const pieces: { type: 'q' | 'r' | 'b' | 'n'; label: string; symbol: string }[] = [
    { type: 'q', label: 'Queen', symbol: color === 'w' ? '♕' : '♛' },
    { type: 'r', label: 'Rook', symbol: color === 'w' ? '♖' : '♜' },
    { type: 'b', label: 'Bishop', symbol: color === 'w' ? '♗' : '♝' },
    { type: 'n', label: 'Knight', symbol: color === 'w' ? '♘' : '♞' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-none p-4">
      <div className="bg-neutral-900 border border-neutral-700/80 rounded-2xl p-6 shadow-2xl max-w-sm w-full text-center flex flex-col gap-4">
        <h3 className="font-serif text-lg font-bold text-neutral-100 tracking-wider">
          Pawn Promotion
        </h3>
        <p className="text-xs text-neutral-400">
          Choose a royal piece to promote your heroic pawn:
        </p>

        <div className="grid grid-cols-4 gap-2">
          {pieces.map((p) => (
            <button
              key={p.type}
              onClick={() => {
                sounds.playClick();
                onSelect(p.type);
              }}
              className="flex flex-col items-center gap-1.5 p-3 rounded-xl bg-neutral-800/80 border border-neutral-700 hover:border-amber-400 hover:bg-neutral-700 transition group"
            >
              <span className="text-3xl group-hover:scale-110 transition-transform text-amber-400">
                {p.symbol}
              </span>
              <span className="text-[11px] font-medium text-neutral-300">
                {p.label}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
