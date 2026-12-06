import React, { useState, useEffect } from 'react';
import { X, Play, Clock, Bot, Users, Sparkles, User } from 'lucide-react';
import { AIDifficulty, GameMode, PlayerColor, TimeControl, MatchConfig } from '../chess/types';
import { sounds } from '../audio/soundEffects';

interface NewGameModalProps {
  isOpen: boolean;
  onClose: () => void;
  onStartGame: (config: MatchConfig) => void;
  currentMode: GameMode;
  currentDifficulty: AIDifficulty;
  defaultWhiteName: string;
  defaultBlackName: string;
}

export const NewGameModal: React.FC<NewGameModalProps> = ({
  isOpen,
  onClose,
  onStartGame,
  currentMode,
  currentDifficulty,
  defaultWhiteName,
  defaultBlackName,
}) => {
  const [mode, setMode] = useState<GameMode>(currentMode);
  const [timeControl, setTimeControl] = useState<TimeControl>('none');
  const [side, setSide] = useState<PlayerColor | 'random'>('w');
  const [difficulty, setDifficulty] = useState<AIDifficulty>(currentDifficulty);
  const [whiteName, setWhiteName] = useState<string>(defaultWhiteName || 'Player 1');
  const [blackName, setBlackName] = useState<string>(defaultBlackName || 'AI Grandmaster');

  useEffect(() => {
    if (mode === 'vs-ai') {
      const diffTitle =
        difficulty === 'novice'
          ? 'Novice Bot'
          : difficulty === 'intermediate'
          ? 'Club Engine'
          : difficulty === 'master'
          ? 'Master Engine'
          : 'AI Grandmaster';
      if (side === 'w') {
        setWhiteName('Player (You)');
        setBlackName(diffTitle);
      } else if (side === 'b') {
        setWhiteName(diffTitle);
        setBlackName('Player (You)');
      } else {
        setWhiteName('Player 1');
        setBlackName(diffTitle);
      }
    } else if (mode === 'pass-and-play') {
      setWhiteName('White Player');
      setBlackName('Black Player');
    } else {
      setWhiteName('White (Analysis)');
      setBlackName('Black (Analysis)');
    }
  }, [mode, side, difficulty]);

  const handleStart = () => {
    sounds.playClick();
    onStartGame({
      mode,
      timeControl,
      side,
      difficulty,
      whiteName: whiteName.trim() || 'White',
      blackName: blackName.trim() || 'Black',
    });
    onClose();
  };

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        handleStart();
      } else if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, mode, timeControl, side, difficulty, whiteName, blackName]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-none p-4">
      <div className="bg-neutral-900 border-2 border-neutral-700 rounded-3xl p-6 sm:p-7 shadow-2xl max-w-lg w-full flex flex-col gap-5 text-neutral-100 max-h-[92vh] overflow-y-auto animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-400" />
            <h3 className="font-serif text-lg font-bold tracking-wide">
              Start New Chess Match
            </h3>
          </div>
          <button
            onClick={() => {
              sounds.playClick();
              onClose();
            }}
            className="p-1.5 rounded-xl text-neutral-400 hover:text-white hover:bg-neutral-800 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 1. Opponent Mode */}
        <div className="flex flex-col gap-2">
          <label className="text-xs font-bold uppercase tracking-wider text-neutral-400">
            1. Select Game Mode
          </label>
          <div className="grid grid-cols-3 gap-2">
            <button
              onClick={() => {
                setMode('vs-ai');
                sounds.playClick();
              }}
              className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border text-xs font-semibold transition cursor-pointer ${
                mode === 'vs-ai'
                  ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                  : 'bg-neutral-800/60 border-neutral-700/70 text-neutral-300 hover:border-neutral-500'
              }`}
            >
              <Bot className="w-5 h-5 text-amber-400" />
              <span>vs Computer</span>
            </button>

            <button
              onClick={() => {
                setMode('pass-and-play');
                sounds.playClick();
              }}
              className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border text-xs font-semibold transition cursor-pointer ${
                mode === 'pass-and-play'
                  ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                  : 'bg-neutral-800/60 border-neutral-700/70 text-neutral-300 hover:border-neutral-500'
              }`}
            >
              <Users className="w-5 h-5 text-sky-400" />
              <span>Pass & Play</span>
            </button>

            <button
              onClick={() => {
                setMode('sandbox');
                sounds.playClick();
              }}
              className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border text-xs font-semibold transition cursor-pointer ${
                mode === 'sandbox'
                  ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                  : 'bg-neutral-800/60 border-neutral-700/70 text-neutral-300 hover:border-neutral-500'
              }`}
            >
              <Sparkles className="w-5 h-5 text-emerald-400" />
              <span>Free Sandbox</span>
            </button>
          </div>
        </div>

        {/* 2. Custom Player Names (Shows who is playing!) */}
        <div className="flex flex-col gap-2">
          <label className="text-xs font-bold uppercase tracking-wider text-neutral-400 flex items-center gap-1.5">
            <User className="w-3.5 h-3.5 text-amber-400" />
            <span>2. Player Names</span>
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div className="flex flex-col gap-1">
              <span className="text-[11px] font-medium text-neutral-300 flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-white inline-block shadow-sm" />
                White Player Name:
              </span>
              <input
                type="text"
                value={whiteName}
                onChange={(e) => setWhiteName(e.target.value)}
                placeholder="White Player"
                className="w-full px-3 py-2 bg-neutral-800/90 border border-neutral-700 rounded-xl text-xs text-white focus:outline-none focus:border-amber-400"
              />
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-[11px] font-medium text-neutral-300 flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-neutral-900 border border-neutral-600 inline-block" />
                Black Player Name:
              </span>
              <input
                type="text"
                value={blackName}
                onChange={(e) => setBlackName(e.target.value)}
                placeholder="Black Player"
                className="w-full px-3 py-2 bg-neutral-800/90 border border-neutral-700 rounded-xl text-xs text-white focus:outline-none focus:border-amber-400"
              />
            </div>
          </div>
        </div>

        {/* 3. AI Difficulty (if vs AI) */}
        {mode === 'vs-ai' && (
          <div className="flex flex-col gap-2">
            <label className="text-xs font-bold uppercase tracking-wider text-neutral-400">
              3. AI Difficulty
            </label>
            <div className="grid grid-cols-4 gap-1.5">
              {(
                [
                  { id: 'novice', label: 'Novice', rating: '~900' },
                  { id: 'intermediate', label: 'Club', rating: '~1400' },
                  { id: 'master', label: 'Master', rating: '~1900' },
                  { id: 'grandmaster', label: 'GM', rating: '~2400' },
                ] as const
              ).map((lvl) => (
                <button
                  key={lvl.id}
                  onClick={() => {
                    setDifficulty(lvl.id);
                    sounds.playClick();
                  }}
                  className={`flex flex-col items-center p-2 rounded-xl border transition cursor-pointer ${
                    difficulty === lvl.id
                      ? 'bg-amber-500/20 border-amber-500 text-amber-300 font-bold'
                      : 'bg-neutral-800/60 border-neutral-700/70 text-neutral-300 hover:border-neutral-500'
                  }`}
                >
                  <span className="text-xs">{lvl.label}</span>
                  <span className="text-[10px] text-neutral-400">{lvl.rating}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* 4. Choose Side */}
        {mode === 'vs-ai' && (
          <div className="flex flex-col gap-2">
            <label className="text-xs font-bold uppercase tracking-wider text-neutral-400">
              4. Play As
            </label>
            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={() => {
                  setSide('w');
                  sounds.playClick();
                }}
                className={`flex items-center justify-center gap-2 p-2.5 rounded-xl border text-xs font-medium transition cursor-pointer ${
                  side === 'w'
                    ? 'bg-amber-500/20 border-amber-500 text-amber-300 font-bold'
                    : 'bg-neutral-800/60 border-neutral-700/70 text-neutral-300'
                }`}
              >
                <div className="w-3.5 h-3.5 rounded-full bg-white shadow-sm" />
                <span>White (First)</span>
              </button>

              <button
                onClick={() => {
                  setSide('b');
                  sounds.playClick();
                }}
                className={`flex items-center justify-center gap-2 p-2.5 rounded-xl border text-xs font-medium transition cursor-pointer ${
                  side === 'b'
                    ? 'bg-amber-500/20 border-amber-500 text-amber-300 font-bold'
                    : 'bg-neutral-800/60 border-neutral-700/70 text-neutral-300'
                }`}
              >
                <div className="w-3.5 h-3.5 rounded-full bg-neutral-900 border border-neutral-500" />
                <span>Black</span>
              </button>

              <button
                onClick={() => {
                  setSide('random');
                  sounds.playClick();
                }}
                className={`flex items-center justify-center gap-2 p-2.5 rounded-xl border text-xs font-medium transition cursor-pointer ${
                  side === 'random'
                    ? 'bg-amber-500/20 border-amber-500 text-amber-300 font-bold'
                    : 'bg-neutral-800/60 border-neutral-700/70 text-neutral-300'
                }`}
              >
                <span className="text-sm">🎲</span>
                <span>Random</span>
              </button>
            </div>
          </div>
        )}

        {/* 5. Time Control */}
        <div className="flex flex-col gap-2">
          <label className="text-xs font-bold uppercase tracking-wider text-neutral-400 flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-amber-400" />
            <span>5. Time Control</span>
          </label>
          <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5">
            {(
              [
                { id: 'none', label: 'Casual', desc: 'No timer' },
                { id: '3+2', label: '3 + 2', desc: 'Blitz' },
                { id: '5+0', label: '5 min', desc: 'Blitz' },
                { id: '10+0', label: '10 min', desc: 'Rapid' },
                { id: '15+10', label: '15 + 10', desc: 'Rapid' },
              ] as const
            ).map((tc) => (
              <button
                key={tc.id}
                onClick={() => {
                  setTimeControl(tc.id);
                  sounds.playClick();
                }}
                className={`flex flex-col items-center p-2 rounded-xl border transition cursor-pointer ${
                  timeControl === tc.id
                    ? 'bg-amber-500/20 border-amber-500 text-amber-300 font-bold'
                    : 'bg-neutral-800/60 border-neutral-700/70 text-neutral-300 hover:border-neutral-500'
                }`}
              >
                <span className="text-xs">{tc.label}</span>
                <span className="text-[10px] text-neutral-400">{tc.desc}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Start Button & Hotkey hint */}
        <div className="pt-2 flex flex-col items-center gap-2">
          <button
            onClick={handleStart}
            className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-black text-sm tracking-wider shadow-lg shadow-amber-500/25 active:scale-98 transition cursor-pointer"
          >
            <Play className="w-4 h-4 fill-neutral-950" />
            <span>START GAME NOW</span>
            <span className="text-neutral-900/70 text-xs font-bold bg-amber-400/80 px-2 py-0.5 rounded-lg border border-amber-600/30">
              Enter / S
            </span>
          </button>
          <span className="text-[11px] text-neutral-400">
            Press <kbd className="px-1.5 py-0.5 bg-neutral-800 rounded border border-neutral-700 text-neutral-200">Enter</kbd> or <kbd className="px-1.5 py-0.5 bg-neutral-800 rounded border border-neutral-700 text-neutral-200">S</kbd> to launch immediately
          </span>
        </div>
      </div>
    </div>
  );
};
