import React, { useState, useEffect, useCallback } from 'react';
import { X, Play, Clock, Bot, Users, Sparkles, GraduationCap, ChevronDown, User } from 'lucide-react';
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
  activeUserName?: string;
}

export const NewGameModal: React.FC<NewGameModalProps> = ({
  isOpen,
  onClose,
  onStartGame,
  currentMode,
  currentDifficulty,
  defaultWhiteName,
  defaultBlackName,
  activeUserName,
}) => {
  const [mode, setMode] = useState<GameMode>(currentMode);
  const [coachSelected, setCoachSelected] = useState<boolean>(false);
  const [timeControl, setTimeControl] = useState<TimeControl>('5+0');
  const [showTimeMenu, setShowTimeMenu] = useState<boolean>(false);
  const [side, setSide] = useState<PlayerColor | 'random'>('w');
  const [difficulty, setDifficulty] = useState<AIDifficulty>(currentDifficulty);
  const [whiteName, setWhiteName] = useState<string>(activeUserName || defaultWhiteName || 'Player 1');
  const [blackName, setBlackName] = useState<string>(defaultBlackName || 'AI Grandmaster');

  const humanName = activeUserName && activeUserName !== 'Guest Player' ? activeUserName : 'Player (You)';

  useEffect(() => {
    if (mode === 'vs-ai') {
      const diffTitle = coachSelected
        ? 'Coach Bot'
        : difficulty === 'novice'
        ? 'Novice Bot'
        : difficulty === 'intermediate'
        ? 'Club Engine'
        : difficulty === 'master'
        ? 'Master Engine'
        : 'AI Grandmaster';
      if (side === 'w') {
        setWhiteName(humanName);
        setBlackName(diffTitle);
      } else if (side === 'b') {
        setWhiteName(diffTitle);
        setBlackName(humanName);
      } else {
        setWhiteName(humanName);
        setBlackName(diffTitle);
      }
    } else if (mode === 'pass-and-play') {
      setWhiteName(humanName);
      setBlackName('Friend (Black)');
    } else {
      setWhiteName('White (Analysis)');
      setBlackName('Black (Analysis)');
    }
  }, [mode, side, difficulty, coachSelected, humanName]);

  const handleStart = useCallback(() => {
    sounds.playClick();
    onStartGame({
      mode,
      timeControl,
      side,
      difficulty,
      whiteName: whiteName.trim() || 'White',
      blackName: blackName.trim() || 'Black',
      openCoachOnStart: coachSelected,
    });
    onClose();
  }, [mode, timeControl, side, difficulty, whiteName, blackName, coachSelected, onStartGame, onClose]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (target && ['INPUT', 'TEXTAREA'].includes(target.tagName) && e.key !== 'Enter') {
        return;
      }
      if (e.key === 'Enter') {
        e.preventDefault();
        handleStart();
      } else if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, handleStart, onClose]);

  if (!isOpen) return null;

  const timeOptions: { id: TimeControl; label: string; tag: string }[] = [
    { id: '5+0', label: '5 min', tag: 'Blitz' },
    { id: '3+2', label: '3 + 2', tag: 'Blitz' },
    { id: '10+0', label: '10 min', tag: 'Rapid' },
    { id: '15+10', label: '15 + 10', tag: 'Rapid' },
    { id: 'none', label: 'Casual', tag: 'No timer' },
  ];

  const activeTimeObj = timeOptions.find((t) => t.id === timeControl) || timeOptions[0];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
      <div className="bg-[#302e2b] border border-white/10 rounded-2xl p-5 sm:p-6 shadow-2xl max-w-md w-full flex flex-col gap-4 text-neutral-100 max-h-[92vh] overflow-y-auto">
        {/* Header (Matches Screenshot 2) */}
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-[#81b64c]/20 border border-[#81b64c]/50 flex items-center justify-center">
              <Play className="w-4 h-4 text-[#81b64c] fill-[#81b64c]" />
            </div>
            <h3 className="text-lg font-extrabold tracking-tight text-white">New Game</h3>
          </div>
          <button
            type="button"
            onClick={() => {
              sounds.playClick();
              onClose();
            }}
            className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-white/10 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Time Control Selector Bar + Green Start Game CTA (Matches Screenshot 2) */}
        <div className="flex flex-col gap-2.5">
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                sounds.playClick();
                setShowTimeMenu((v) => !v);
              }}
              className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-[#262421] hover:bg-[#383531] border border-white/10 transition cursor-pointer"
            >
              <div className="flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-amber-400" />
                <span className="font-bold text-sm text-white">{activeTimeObj.label}</span>
                <span className="text-xs text-neutral-400">({activeTimeObj.tag})</span>
              </div>
              <ChevronDown
                className={`w-4 h-4 text-neutral-400 transition-transform ${
                  showTimeMenu ? 'rotate-180' : ''
                }`}
              />
            </button>

            {showTimeMenu && (
              <div className="mt-1.5 grid grid-cols-5 gap-1.5 p-1.5 rounded-xl bg-[#262421] border border-white/10">
                {timeOptions.map((tc) => (
                  <button
                    key={tc.id}
                    type="button"
                    onClick={() => {
                      setTimeControl(tc.id);
                      setShowTimeMenu(false);
                      sounds.playClick();
                    }}
                    className={`flex flex-col items-center py-2 px-1 rounded-lg text-xs transition cursor-pointer ${
                      timeControl === tc.id
                        ? 'bg-[#81b64c] text-white font-bold'
                        : 'bg-[#302e2b] text-neutral-300 hover:bg-[#3e3b37]'
                    }`}
                  >
                    <span>{tc.label}</span>
                    <span className="text-[10px] opacity-80">{tc.tag}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={handleStart}
            className="w-full py-3.5 rounded-xl bg-[#81b64c] hover:bg-[#93c85c] text-white font-black text-base tracking-wide shadow-lg shadow-[#81b64c]/25 active:scale-98 transition cursor-pointer flex items-center justify-center gap-2"
          >
            <span>Start Game</span>
          </button>
        </div>

        {/* Mode List Buttons (Matches Screenshot 2 layout) */}
        <div className="flex flex-col gap-2">
          <button
            type="button"
            onClick={() => {
              setMode('vs-ai');
              setCoachSelected(false);
              sounds.playClick();
            }}
            className={`w-full flex items-center justify-between px-4 py-3 rounded-xl border text-sm font-bold transition cursor-pointer ${
              mode === 'vs-ai' && !coachSelected
                ? 'bg-[#383531] border-[#81b64c] text-white'
                : 'bg-[#262421] border-white/10 text-neutral-300 hover:bg-[#383531]'
            }`}
          >
            <div className="flex items-center gap-3">
              <Bot className="w-5 h-5 text-sky-400" />
              <span>Play Bots</span>
            </div>
            <span className="text-xs font-medium text-neutral-400">AI Engine</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setMode('pass-and-play');
              setCoachSelected(false);
              sounds.playClick();
            }}
            className={`w-full flex items-center justify-between px-4 py-3 rounded-xl border text-sm font-bold transition cursor-pointer ${
              mode === 'pass-and-play'
                ? 'bg-[#383531] border-[#81b64c] text-white'
                : 'bg-[#262421] border-white/10 text-neutral-300 hover:bg-[#383531]'
            }`}
          >
            <div className="flex items-center gap-3">
              <Users className="w-5 h-5 text-[#81b64c]" />
              <span>Play a Friend</span>
            </div>
            <span className="text-xs font-medium text-neutral-400">2-Player Local</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setMode('vs-ai');
              setCoachSelected(true);
              sounds.playClick();
            }}
            className={`w-full flex items-center justify-between px-4 py-3 rounded-xl border text-sm font-bold transition cursor-pointer ${
              mode === 'vs-ai' && coachSelected
                ? 'bg-[#383531] border-[#81b64c] text-white'
                : 'bg-[#262421] border-white/10 text-neutral-300 hover:bg-[#383531]'
            }`}
          >
            <div className="flex items-center gap-3">
              <GraduationCap className="w-5 h-5 text-amber-400" />
              <span>Play Coach</span>
            </div>
            <span className="text-xs font-medium text-neutral-400">Live Move Hints</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setMode('sandbox');
              setCoachSelected(false);
              sounds.playClick();
            }}
            className={`w-full flex items-center justify-between px-4 py-3 rounded-xl border text-sm font-bold transition cursor-pointer ${
              mode === 'sandbox'
                ? 'bg-[#383531] border-[#81b64c] text-white'
                : 'bg-[#262421] border-white/10 text-neutral-300 hover:bg-[#383531]'
            }`}
          >
            <div className="flex items-center gap-3">
              <Sparkles className="w-5 h-5 text-emerald-400" />
              <span>Free Sandbox</span>
            </div>
            <span className="text-xs font-medium text-neutral-400">Move Both Sides</span>
          </button>
        </div>

        {/* AI Bot Difficulty & Side Picker */}
        {mode === 'vs-ai' && (
          <div className="flex flex-col gap-3 pt-2 border-t border-white/10">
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
                  type="button"
                  onClick={() => {
                    setDifficulty(lvl.id);
                    sounds.playClick();
                  }}
                  className={`flex flex-col items-center p-2 rounded-xl border transition cursor-pointer ${
                    difficulty === lvl.id
                      ? 'bg-[#81b64c]/20 border-[#81b64c] text-[#a3d160] font-bold'
                      : 'bg-[#262421] border-white/10 text-neutral-300 hover:border-white/25'
                  }`}
                >
                  <span className="text-xs">{lvl.label}</span>
                  <span className="text-[10px] text-neutral-400">{lvl.rating}</span>
                </button>
              ))}
            </div>

            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => {
                  setSide('w');
                  sounds.playClick();
                }}
                className={`flex items-center justify-center gap-2 p-2 rounded-xl border text-xs font-semibold transition cursor-pointer ${
                  side === 'w'
                    ? 'bg-[#81b64c]/20 border-[#81b64c] text-[#a3d160]'
                    : 'bg-[#262421] border-white/10 text-neutral-300'
                }`}
              >
                <div className="w-3 h-3 rounded-full bg-white" />
                <span>White</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setSide('b');
                  sounds.playClick();
                }}
                className={`flex items-center justify-center gap-2 p-2 rounded-xl border text-xs font-semibold transition cursor-pointer ${
                  side === 'b'
                    ? 'bg-[#81b64c]/20 border-[#81b64c] text-[#a3d160]'
                    : 'bg-[#262421] border-white/10 text-neutral-300'
                }`}
              >
                <div className="w-3 h-3 rounded-full bg-neutral-900 border border-neutral-500" />
                <span>Black</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setSide('random');
                  sounds.playClick();
                }}
                className={`flex items-center justify-center gap-2 p-2 rounded-xl border text-xs font-semibold transition cursor-pointer ${
                  side === 'random'
                    ? 'bg-[#81b64c]/20 border-[#81b64c] text-[#a3d160]'
                    : 'bg-[#262421] border-white/10 text-neutral-300'
                }`}
              >
                <span>Random</span>
              </button>
            </div>
          </div>
        )}

        {/* Editable Player Names */}
        <div className="grid grid-cols-2 gap-2 pt-1">
          <div className="flex flex-col gap-1">
            <span className="text-[11px] font-medium text-neutral-400 flex items-center gap-1">
              <User className="w-3 h-3" /> White Name
            </span>
            <input
              type="text"
              value={whiteName}
              onChange={(e) => setWhiteName(e.target.value)}
              className="w-full px-3 py-2 bg-[#262421] border border-white/10 rounded-xl text-xs text-white focus:outline-none focus:border-[#81b64c]"
            />
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-[11px] font-medium text-neutral-400 flex items-center gap-1">
              <User className="w-3 h-3" /> Black Name
            </span>
            <input
              type="text"
              value={blackName}
              onChange={(e) => setBlackName(e.target.value)}
              className="w-full px-3 py-2 bg-[#262421] border border-white/10 rounded-xl text-xs text-white focus:outline-none focus:border-[#81b64c]"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
