import React, { useState } from 'react';
import {
  Zap,
  Timer,
  Flame,
  Copy,
  Check,
  Play,
  Users,
  Puzzle,
  History,
  LogOut,
  X,
  Trophy,
} from 'lucide-react';
import { UserProfile } from '../chess/types';
import { sounds } from '../audio/soundEffects';

interface HomeHubModalProps {
  isOpen: boolean;
  user: UserProfile;
  onClose: () => void;
  onOpenNewGame: () => void;
  onStartPuzzle: () => void;
  onStartFriendMatch: () => void;
  onSwitchAccount: () => void;
}

export const HomeHubModal: React.FC<HomeHubModalProps> = ({
  isOpen,
  user,
  onClose,
  onOpenNewGame,
  onStartPuzzle,
  onStartFriendMatch,
  onSwitchAccount,
}) => {
  const [copiedId, setCopiedId] = useState(false);
  const [showHistory, setShowHistory] = useState(false);

  if (!isOpen) return null;

  const handleCopyUserId = () => {
    navigator.clipboard?.writeText(user.userId);
    setCopiedId(true);
    sounds.playClick();
    setTimeout(() => setCopiedId(false), 1800);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
      <div className="w-full max-w-md bg-[#302e2b] border border-white/10 rounded-2xl shadow-2xl overflow-hidden text-neutral-100 max-h-[92vh] flex flex-col">
        {/* Top User Bar (Matches Photo 1) */}
        <div className="flex items-center justify-between px-4 py-3.5 bg-[#262421] border-b border-white/10">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-[#81b64c] text-neutral-950 font-black text-sm flex items-center justify-center shrink-0">
              {user.displayName.slice(0, 2).toUpperCase()}
            </div>
            <div className="min-w-0">
              <div className="text-sm font-bold text-white truncate">{user.displayName}</div>
              <button
                type="button"
                onClick={handleCopyUserId}
                className="flex items-center gap-1 text-[11px] font-mono text-[#a3d160] hover:underline cursor-pointer"
                title="Copy your Login User ID"
              >
                <span>ID: {user.userId}</span>
                {copiedId ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="flex items-center gap-1 px-2 py-1 rounded-lg bg-[#383531] text-xs font-bold text-amber-400">
              <Flame className="w-3.5 h-3.5" />
              <span className="tabular-nums">{user.streak}</span>
            </div>
            <button
              type="button"
              onClick={() => {
                sounds.playClick();
                onSwitchAccount();
              }}
              className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-white/10 transition cursor-pointer"
              title="Switch Account / Sign In with Old ID"
            >
              <LogOut className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                sounds.playClick();
                onClose();
              }}
              className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-white/10 transition cursor-pointer"
              title="Return to 3D Board"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Hub Body */}
        <div className="p-4 flex flex-col gap-4 overflow-y-auto">
          {/* Puzzles Banner (Matches Photo 1 Puzzles Card) */}
          <div className="relative rounded-xl bg-gradient-to-r from-[#2c3b23] to-[#262421] border border-[#81b64c]/40 p-4 flex items-center justify-between gap-3">
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-2">
                <Puzzle className="w-4 h-4 text-[#a3d160]" />
                <span className="font-bold text-base text-white">Puzzles</span>
              </div>
              <span className="text-xs text-neutral-300 tabular-nums">
                Solved: {user.puzzlesSolved || 0} · Train tactics on the 3D board
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                sounds.playClick();
                onStartPuzzle();
              }}
              className="px-4 py-2 rounded-xl bg-[#81b64c] hover:bg-[#93c85c] text-white font-bold text-xs shadow transition cursor-pointer shrink-0"
            >
              Solve!
            </button>
          </div>

          {/* Ratings Row (Matches Photo 1 Ratings Cards) */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-bold text-white">Ratings</span>
              <span className="text-xs text-neutral-400 tabular-nums">
                {user.wins}W · {user.losses}L · {user.draws}D
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div className="bg-[#262421] border border-white/10 rounded-xl p-3 flex flex-col items-center gap-1">
                <Zap className="w-5 h-5 text-amber-400" />
                <span className="text-lg font-extrabold text-white tabular-nums">
                  {user.ratings.blitz}
                </span>
                <span className="text-xs text-neutral-400">Blitz</span>
              </div>

              <div className="bg-[#262421] border border-white/10 rounded-xl p-3 flex flex-col items-center gap-1">
                <Flame className="w-5 h-5 text-orange-400" />
                <span className="text-lg font-extrabold text-white tabular-nums">
                  {user.ratings.bullet}
                </span>
                <span className="text-xs text-neutral-400">Bullet</span>
              </div>

              <div className="bg-[#262421] border border-white/10 rounded-xl p-3 flex flex-col items-center gap-1">
                <Timer className="w-5 h-5 text-[#81b64c]" />
                <span className="text-lg font-extrabold text-white tabular-nums">
                  {user.ratings.rapid}
                </span>
                <span className="text-xs text-neutral-400">Rapid</span>
              </div>
            </div>
          </div>

          {/* Friends & History Actions (Matches Photo 1) */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                sounds.playClick();
                onStartFriendMatch();
              }}
              className="bg-[#262421] hover:bg-[#383531] border border-white/10 rounded-xl p-3 flex items-center gap-2.5 text-left transition cursor-pointer"
            >
              <Users className="w-5 h-5 text-sky-400 shrink-0" />
              <div>
                <div className="text-xs font-bold text-white">Challenge Friend</div>
                <div className="text-[11px] text-neutral-400">2-Player Board</div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                sounds.playClick();
                setShowHistory(!showHistory);
              }}
              className="bg-[#262421] hover:bg-[#383531] border border-white/10 rounded-xl p-3 flex items-center gap-2.5 text-left transition cursor-pointer"
            >
              <History className="w-5 h-5 text-amber-400 shrink-0" />
              <div>
                <div className="text-xs font-bold text-white">Game History</div>
                <div className="text-[11px] text-neutral-400 tabular-nums">
                  {user.gamesPlayed} {user.gamesPlayed === 1 ? 'Match' : 'Matches'}
                </div>
              </div>
            </button>
          </div>

          {/* Expandable Game History */}
          {showHistory && (
            <div className="bg-[#262421] border border-white/10 rounded-xl p-3 flex flex-col gap-2 max-h-40 overflow-y-auto">
              {user.history && user.history.length > 0 ? (
                user.history.map((m) => (
                  <div
                    key={m.id}
                    className="flex items-center justify-between text-xs py-1.5 border-b border-white/5 last:border-0"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <Trophy
                        className={`w-3.5 h-3.5 shrink-0 ${
                          m.result === 'win'
                            ? 'text-[#81b64c]'
                            : m.result === 'loss'
                            ? 'text-red-400'
                            : 'text-neutral-400'
                        }`}
                      />
                      <div className="truncate">
                        <span className="font-semibold text-white">vs {m.opponent}</span>
                        <span className="text-[11px] text-neutral-400 block">
                          Winner: {m.winnerName} · {m.movesCount} moves
                        </span>
                      </div>
                    </div>
                    <span
                      className={`text-[11px] font-bold uppercase ${
                        m.result === 'win'
                          ? 'text-[#a3d160]'
                          : m.result === 'loss'
                          ? 'text-red-400'
                          : 'text-neutral-400'
                      }`}
                    >
                      {m.result}
                    </span>
                  </div>
                ))
              ) : (
                <span className="text-xs text-neutral-400 text-center py-2">
                  No matches finished yet. Tap Play below to start!
                </span>
              )}
            </div>
          )}
        </div>

        {/* Big Green Play Footer Button (Matches Photo 1) */}
        <div className="p-4 pt-2 bg-[#262421] border-t border-white/10">
          <button
            type="button"
            onClick={() => {
              sounds.playClick();
              onOpenNewGame();
            }}
            className="w-full py-3.5 rounded-xl bg-[#81b64c] hover:bg-[#93c85c] text-white font-black text-base tracking-wide flex items-center justify-center gap-2 shadow-lg transition cursor-pointer"
          >
            <Play className="w-5 h-5 fill-white" />
            <span>Play</span>
          </button>
        </div>
      </div>
    </div>
  );
};
