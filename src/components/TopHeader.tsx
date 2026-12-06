import React from 'react';
import { Volume2, VolumeX, RotateCcw, Crown, ShieldAlert, Zap, Play, RotateCw, Lightbulb, Flame, Activity, Lock, Unlock, User as UserIcon, LogIn } from 'lucide-react';
import { PlayerColor, GameMode, CriticalState, UserProfile } from '../chess/types';

interface TopHeaderProps {
  currentTurn: PlayerColor;
  isCheck: boolean;
  isThinking: boolean;
  gameMode: GameMode;
  whiteTime: number;
  blackTime: number;
  timeControl: string;
  whiteCaptured: string[];
  blackCaptured: string[];
  whiteAdvantage: number;
  whiteName: string;
  blackName: string;
  winner: PlayerColor | 'draw' | null;
  winnerName?: string;
  winReason?: string;
  criticalState: CriticalState;
  isCoachOpen: boolean;
  onToggleCoach: () => void;
  isCameraLocked?: boolean;
  onToggleCameraLock?: () => void;
  isMuted: boolean;
  onToggleMute: () => void;
  onNewGameClick: () => void;
  onResetGameClick: () => void;
  currentUser?: UserProfile | null;
  onOpenUserHub?: () => void;
  onOpenLogin?: () => void;
  hasGameStarted?: boolean;
}

function formatTime(seconds: number): string {
  if (seconds <= 0) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export const TopHeader: React.FC<TopHeaderProps> = ({
  currentTurn,
  isCheck,
  isThinking,
  gameMode,
  whiteTime,
  blackTime,
  timeControl,
  whiteCaptured,
  blackCaptured,
  whiteAdvantage,
  whiteName,
  blackName,
  winner,
  winnerName,
  winReason,
  criticalState,
  isCoachOpen,
  onToggleCoach,
  isCameraLocked = true,
  onToggleCameraLock,
  isMuted,
  onToggleMute,
  onNewGameClick,
  onResetGameClick,
  currentUser,
  onOpenUserHub,
  onOpenLogin,
  hasGameStarted = true,
}) => {
  const isGameOver = winner !== null;

  return (
    <header className="absolute top-0 left-0 right-0 z-20 pointer-events-none p-2 sm:p-4 flex flex-col gap-2">
      {/* Top Banner Row */}
      <div className="flex items-center justify-between w-full max-w-7xl mx-auto gap-2">
        {/* Left: Branding & Status */}
        <div className="flex items-center gap-2 sm:gap-3 pointer-events-auto">
          <div className="flex items-center gap-2 px-3 py-1.5 bg-neutral-900/95 border border-neutral-700/80 rounded-2xl shadow-xl">
            <Crown className="w-5 h-5 text-amber-400" />
            <div className="flex flex-col">
              <span className="font-serif font-black text-xs sm:text-sm tracking-wider text-neutral-100 uppercase">
                Grandmaster 3D
              </span>
              <span className="text-[10px] text-neutral-400">
                {!hasGameStarted
                  ? 'Tap Play to Start'
                  : gameMode === 'vs-ai'
                  ? 'vs AI Engine'
                  : gameMode === 'pass-and-play'
                  ? '2-Player Local'
                  : 'Sandbox'}
              </span>
            </div>
          </div>

          {/* In Check Alert */}
          {isCheck && !isGameOver && (
            <div className="flex items-center gap-1.5 px-3 py-1.5 bg-red-950/95 border-2 border-red-500 rounded-xl shadow-lg animate-bounce">
              <ShieldAlert className="w-4 h-4 text-red-400" />
              <span className="text-xs font-bold text-red-100 tracking-wider uppercase">
                Check!
              </span>
            </div>
          )}

          {/* AI Thinking Indicator */}
          {isThinking && (
            <div className="flex items-center gap-1.5 px-2.5 py-1.5 bg-amber-950/90 border border-amber-500/70 rounded-xl shadow-md">
              <Zap className="w-3.5 h-3.5 text-amber-400 animate-spin" />
              <span className="text-xs font-medium text-amber-200">
                AI calculating...
              </span>
            </div>
          )}
        </div>

        {/* Center: Match Players and Clocks */}
        <div className="hidden md:flex items-center gap-2 pointer-events-auto">
          {/* Black Player */}
          <div
            className={`flex items-center gap-2.5 px-3.5 py-1.5 rounded-2xl border transition-all ${
              hasGameStarted && currentTurn === 'b' && !isGameOver
                ? 'bg-neutral-800 border-amber-400/90 shadow-lg ring-2 ring-amber-400/40 text-neutral-100'
                : 'bg-neutral-900/90 border-neutral-800 text-neutral-400'
            }`}
          >
            <div className="w-3 h-3 rounded-full bg-neutral-900 border-2 border-neutral-400" />
            <span className="text-xs font-bold max-w-[120px] truncate text-neutral-200">
              {blackName}
            </span>
            {timeControl !== 'none' && (
              <span className="font-mono text-xs font-bold px-1.5 py-0.5 rounded bg-black/50 text-neutral-200">
                {formatTime(blackTime)}
              </span>
            )}
            {whiteAdvantage < 0 && (
              <span className="text-[11px] font-black text-emerald-400">
                +{Math.abs(whiteAdvantage)}
              </span>
            )}
          </div>

          <div className="text-xs font-black text-neutral-500 px-1">VS</div>

          {/* White Player */}
          <div
            className={`flex items-center gap-2.5 px-3.5 py-1.5 rounded-2xl border transition-all ${
              hasGameStarted && currentTurn === 'w' && !isGameOver
                ? 'bg-neutral-800 border-amber-400/90 shadow-lg ring-2 ring-amber-400/40 text-neutral-100'
                : 'bg-neutral-900/90 border-neutral-800 text-neutral-400'
            }`}
          >
            <div className="w-3 h-3 rounded-full bg-white shadow" />
            <span className="text-xs font-bold max-w-[120px] truncate text-neutral-200">
              {whiteName}
            </span>
            {timeControl !== 'none' && (
              <span className="font-mono text-xs font-bold px-1.5 py-0.5 rounded bg-black/50 text-neutral-200">
                {formatTime(whiteTime)}
              </span>
            )}
            {whiteAdvantage > 0 && (
              <span className="text-[11px] font-black text-emerald-400">
                +{whiteAdvantage}
              </span>
            )}
          </div>
        </div>

        {/* Right: Key Buttons (Start Key, Reset Key, Coach/Hint Key) */}
        <div className="flex items-center gap-1.5 sm:gap-2 pointer-events-auto">
          {/* Coach / Hint Toggle Button */}
          <button
            onClick={onToggleCoach}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-bold text-xs tracking-wide transition shadow-lg active:scale-95 cursor-pointer ${
              isCoachOpen
                ? 'bg-amber-500/30 text-amber-300 border-2 border-amber-400'
                : 'bg-neutral-800/90 hover:bg-neutral-700/90 text-neutral-200 border border-neutral-700'
            }`}
            title="Toggle Grandmaster Move Coach & Hints (Press 'H' key)"
          >
            <Lightbulb className="w-3.5 h-3.5 text-amber-400" />
            <span>Coach</span>
            <span className="hidden sm:inline-block text-[10px] bg-neutral-700/80 px-1.5 py-0.5 rounded font-mono text-neutral-300">
              H
            </span>
          </button>

          {/* Camera Lock / Board Fixed Button */}
          {onToggleCameraLock && (
            <button
              onClick={onToggleCameraLock}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border font-semibold text-xs transition shadow-lg cursor-pointer ${
                isCameraLocked
                  ? 'bg-neutral-900/95 border-emerald-500/70 text-emerald-400 hover:bg-neutral-800'
                  : 'bg-amber-950/90 border-amber-500/80 text-amber-300 hover:bg-amber-900/90 ring-1 ring-amber-400/40'
              }`}
              title={
                isCameraLocked
                  ? 'Board Fixed: touches move pieces, board stays still (press L to enable 3D free rotate)'
                  : '3D Free Rotate: board can orbit (press L to lock board position)'
              }
            >
              {isCameraLocked ? (
                <Lock className="w-3.5 h-3.5 text-emerald-400" />
              ) : (
                <Unlock className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
              )}
              <span className="hidden sm:inline">
                {isCameraLocked ? 'Board Fixed' : 'Free 3D'}
              </span>
              <span className="hidden sm:inline-block text-[10px] bg-neutral-700/80 px-1 py-0.2 rounded font-mono text-neutral-300">
                L
              </span>
            </button>
          )}

          {/* Reset Key Button */}
          <button
            onClick={onResetGameClick}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-neutral-800/90 hover:bg-neutral-700/90 text-neutral-200 border border-neutral-700 hover:border-neutral-500 font-semibold text-xs tracking-wide transition shadow-lg active:scale-95 cursor-pointer"
            title="Reset Board (Press 'R' key)"
          >
            <RotateCw className="w-3.5 h-3.5 text-amber-400" />
            <span>Reset</span>
            <span className="hidden sm:inline-block text-[10px] bg-neutral-700/80 px-1.5 py-0.5 rounded font-mono text-neutral-300">
              R
            </span>
          </button>

          {/* Start New Game Key Button */}
          <button
            onClick={onNewGameClick}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-xs tracking-wide transition shadow-lg shadow-amber-500/20 active:scale-95 cursor-pointer"
            title="Start New Match (Press 'S' key)"
          >
            <Play className="w-3.5 h-3.5 fill-neutral-950" />
            <span>Start</span>
            <span className="hidden sm:inline-block text-[10px] bg-amber-600/40 text-neutral-950 px-1.5 py-0.5 rounded font-mono font-bold">
              S
            </span>
          </button>

          {/* User Profile / Log In Button */}
          {currentUser && !currentUser.isGuest && onOpenUserHub ? (
            <button
              onClick={onOpenUserHub}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-[#262421] hover:bg-[#383531] border border-[#81b64c]/50 text-xs font-bold text-white transition shadow-lg cursor-pointer whitespace-nowrap shrink-0"
              title={`Open Player Hub (ID: ${currentUser.userId})`}
            >
              <span className="w-5 h-5 rounded-md bg-[#81b64c] text-neutral-950 font-black text-[10px] flex items-center justify-center shrink-0">
                {currentUser.displayName.slice(0, 2).toUpperCase()}
              </span>
              <span className="hidden lg:inline max-w-[90px] truncate">{currentUser.displayName}</span>
            </button>
          ) : onOpenLogin ? (
            <button
              onClick={onOpenLogin}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-[#262421] hover:bg-[#383531] border border-white/15 text-xs font-bold text-neutral-200 transition shadow-lg cursor-pointer whitespace-nowrap shrink-0"
              title="Sign In with User ID or Create Account"
            >
              {currentUser?.isGuest ? <UserIcon className="w-3.5 h-3.5 text-[#81b64c]" /> : <LogIn className="w-3.5 h-3.5 text-[#81b64c]" />}
              <span className="hidden sm:inline">Log In</span>
            </button>
          ) : null}

          {/* Sound Toggle */}
          <button
            onClick={onToggleMute}
            className="p-2 rounded-xl bg-neutral-900/95 border border-neutral-700/80 text-neutral-300 hover:text-white hover:bg-neutral-800 transition shadow-lg cursor-pointer shrink-0"
            title={isMuted ? 'Unmute Sound (M)' : 'Mute Sound (M)'}
          >
            {isMuted ? <VolumeX className="w-4 h-4 text-red-400" /> : <Volume2 className="w-4 h-4 text-neutral-200" />}
          </button>
        </div>
      </div>

      {/* CRITICAL TENSION ALERT BANNER (High stakes tension indicator!) */}
      {criticalState.isCritical && !isGameOver && (
        <div className="w-full max-w-xl mx-auto pointer-events-auto animate-in fade-in slide-in-from-top-3 duration-250">
          <div
            className={`p-2.5 sm:p-3 rounded-2xl border-2 shadow-2xl flex items-center justify-between gap-3 backdrop-blur-none ${
              criticalState.level === 'near-checkmate'
                ? 'bg-gradient-to-r from-red-950/95 via-red-900/90 to-red-950/95 border-red-500 shadow-[0_0_30px_rgba(239,68,68,0.5)]'
                : 'bg-gradient-to-r from-red-950/90 via-neutral-900/95 to-amber-950/90 border-red-500/80 shadow-[0_0_20px_rgba(239,68,68,0.3)]'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <div className="relative">
                <div className="w-9 h-9 rounded-xl bg-red-600/30 border border-red-500 flex items-center justify-center shrink-0">
                  {criticalState.level === 'near-checkmate' ? (
                    <Flame className="w-5 h-5 text-red-400 animate-pulse" />
                  ) : (
                    <Activity className="w-5 h-5 text-red-400 animate-pulse" />
                  )}
                </div>
                <div className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-red-500 animate-ping" />
              </div>

              <div className="flex flex-col">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-black uppercase tracking-widest text-red-400 flex items-center gap-1">
                    <span>
                      {criticalState.level === 'near-checkmate'
                        ? '🔥 CRITICAL POINT: NEAR CHECKMATE'
                        : '⚠️ CRITICAL POINT: HIGH TENSION'}
                    </span>
                  </span>
                  <span className="text-[10px] font-mono font-bold bg-red-500/30 text-red-200 px-1.5 py-0.2 rounded border border-red-500/40">
                    BPM 140
                  </span>
                </div>
                <span className="text-xs font-bold text-white tracking-wide">
                  {criticalState.message}
                </span>
              </div>
            </div>

            <button
              onClick={onToggleCoach}
              className="hidden sm:flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-black text-[11px] transition shadow cursor-pointer shrink-0"
              title="Get escape guidance from Coach"
            >
              <Lightbulb className="w-3.5 h-3.5" />
              <span>Hint (H)</span>
            </button>
          </div>
        </div>
      )}

      {/* WINNER BANNER (Explicitly shows the name of the winner on screen!) */}
      {isGameOver && (
        <div className="w-full max-w-xl mx-auto pointer-events-auto animate-in fade-in slide-in-from-top-4 duration-300">
          <div className="p-3 bg-gradient-to-r from-amber-500/25 via-neutral-900/95 to-amber-500/25 border-2 border-amber-500 rounded-2xl shadow-2xl flex items-center justify-between gap-3 backdrop-blur-none">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/30 border border-amber-400 flex items-center justify-center shrink-0">
                <Crown className="w-6 h-6 text-amber-400" />
              </div>
              <div className="flex flex-col">
                <span className="text-[11px] font-black uppercase tracking-widest text-amber-400">
                  {winner === 'draw' ? 'Match Result' : 'Match Winner!'}
                </span>
                <span className="font-serif text-base sm:text-lg font-black text-white">
                  {winner === 'draw' ? 'Peaceful Draw' : `WINNER: ${winnerName}`}
                </span>
                <span className="text-[11px] text-neutral-300 font-medium">
                  {winReason}
                </span>
              </div>
            </div>

            <button
              onClick={onResetGameClick}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-black text-xs transition shadow cursor-pointer shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset (R)</span>
            </button>
          </div>
        </div>
      )}

      {/* Mobile Player Names & Clocks Banner */}
      <div className="flex md:hidden items-center justify-between px-3 py-1.5 bg-neutral-900/95 border border-neutral-800 rounded-xl max-w-sm mx-auto w-full pointer-events-auto text-xs">
        <div className="flex items-center gap-1.5 truncate">
          <div className="w-2.5 h-2.5 rounded-full bg-white shrink-0" />
          <span className={`truncate font-semibold ${currentTurn === 'w' && !isGameOver ? 'text-amber-400' : 'text-neutral-300'}`}>
            {whiteName} {timeControl !== 'none' && `(${formatTime(whiteTime)})`}
          </span>
          {whiteAdvantage > 0 && (
            <span className="text-[10px] text-emerald-400 font-bold">+{whiteAdvantage}</span>
          )}
        </div>

        <span className="text-neutral-600 font-bold px-1.5">•</span>

        <div className="flex items-center gap-1.5 truncate">
          {whiteAdvantage < 0 && (
            <span className="text-[10px] text-emerald-400 font-bold">+{Math.abs(whiteAdvantage)}</span>
          )}
          <span className={`truncate font-semibold ${currentTurn === 'b' && !isGameOver ? 'text-amber-400' : 'text-neutral-300'}`}>
            {blackName} {timeControl !== 'none' && `(${formatTime(blackTime)})`}
          </span>
          <div className="w-2.5 h-2.5 rounded-full bg-neutral-900 border border-neutral-600 shrink-0" />
        </div>
      </div>
    </header>
  );
};
