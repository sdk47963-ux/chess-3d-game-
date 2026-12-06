import React, { useState } from 'react';
import {
  Gamepad2,
  Palette,
  Camera,
  ScrollText,
  ChevronDown,
  ChevronUp,
  Undo2,
  Redo2,
  RotateCw,
  Flag,
  Copy,
  Check,
  Eye,
  Bot,
  Users,
  Compass,
  Lightbulb,
  Lock,
  Unlock,
} from 'lucide-react';
import {
  AIDifficulty,
  BoardThemeId,
  CameraPreset,
  GameMode,
  MoveRecord,
  PlayerColor,
} from '../chess/types';
import { sounds } from '../audio/soundEffects';

interface BottomDockProps {
  theme: BoardThemeId;
  onThemeChange: (theme: BoardThemeId) => void;
  cameraPreset: CameraPreset;
  onCameraPresetChange: (preset: CameraPreset) => void;
  isCameraLocked?: boolean;
  onToggleCameraLock?: () => void;
  gameMode: GameMode;
  onGameModeChange: (mode: GameMode) => void;
  aiDifficulty: AIDifficulty;
  onDifficultyChange: (diff: AIDifficulty) => void;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  onFlipBoard: () => void;
  onResign: () => void;
  onStartNewMatch: () => void;
  onResetMatch: () => void;
  onToggleCoach?: () => void;
  isCoachOpen?: boolean;
  moves: MoveRecord[];
  currentFen: string;
}

type TabType = 'game' | 'theme' | 'camera' | 'moves';

export const BottomDock: React.FC<BottomDockProps> = ({
  theme,
  onThemeChange,
  cameraPreset,
  onCameraPresetChange,
  isCameraLocked = true,
  onToggleCameraLock,
  gameMode,
  onGameModeChange,
  aiDifficulty,
  onDifficultyChange,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  onFlipBoard,
  onResign,
  onStartNewMatch,
  onResetMatch,
  onToggleCoach,
  isCoachOpen,
  moves,
  currentFen,
}) => {
  const [activeTab, setActiveTab] = useState<TabType>('game');
  const [isCollapsed, setIsCollapsed] = useState<boolean>(false);
  const [copiedFen, setCopiedFen] = useState<boolean>(false);

  const handleCopyFen = () => {
    navigator.clipboard.writeText(currentFen);
    setCopiedFen(true);
    sounds.playClick();
    setTimeout(() => setCopiedFen(false), 2000);
  };

  const handleExportPgn = () => {
    let pgnStr = '[Event "Grandmaster 3D Chess"]\n[Site "AI Studio"]\n';
    pgnStr += `[Date "${new Date().toISOString().split('T')[0]}"]\n\n`;

    for (let i = 0; i < moves.length; i += 2) {
      const moveNum = Math.floor(i / 2) + 1;
      const whiteSan = moves[i].san;
      const blackSan = moves[i + 1] ? moves[i + 1].san : '';
      pgnStr += `${moveNum}. ${whiteSan} ${blackSan} `;
    }

    navigator.clipboard.writeText(pgnStr);
    alert('PGN copied to clipboard!');
  };

  return (
    <div
      className={`fixed left-1/2 -translate-x-1/2 z-30 transition-all duration-300 ease-in-out w-[95vw] max-w-3xl ${
        isCollapsed ? 'bottom-2' : 'bottom-4 sm:bottom-6'
      }`}
    >
      {/* Collapse / Expand Zen Mode Toggle */}
      <div className="flex justify-center -mb-px">
        <button
          onClick={() => {
            setIsCollapsed(!isCollapsed);
            sounds.playClick();
          }}
          className="flex items-center gap-1.5 px-4 py-1 bg-neutral-900/95 border border-b-0 border-neutral-700/70 rounded-t-xl text-[11px] font-semibold text-neutral-300 hover:text-white transition shadow-lg cursor-pointer"
        >
          {isCollapsed ? (
            <>
              <ChevronUp className="w-3.5 h-3.5 text-amber-400" />
              <span>Show Controls</span>
            </>
          ) : (
            <>
              <ChevronDown className="w-3.5 h-3.5 text-neutral-400" />
              <span>Zen Viewport</span>
            </>
          )}
        </button>
      </div>

      {/* Main Glass Dock */}
      {!isCollapsed && (
        <div className="bg-neutral-900/95 border border-neutral-700/80 rounded-2xl shadow-2xl p-3 sm:p-4 text-neutral-100 flex flex-col gap-3">
          {/* Tabs Navigation */}
          <div className="flex items-center justify-between border-b border-neutral-800 pb-2.5">
            <div className="flex items-center gap-1 sm:gap-2">
              <button
                onClick={() => {
                  setActiveTab('game');
                  sounds.playClick();
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                  activeTab === 'game'
                    ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
                    : 'text-neutral-400 hover:text-neutral-200 hover:bg-neutral-800'
                }`}
              >
                <Gamepad2 className="w-3.5 h-3.5" />
                <span>Game</span>
              </button>

              <button
                onClick={() => {
                  setActiveTab('theme');
                  sounds.playClick();
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                  activeTab === 'theme'
                    ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
                    : 'text-neutral-400 hover:text-neutral-200 hover:bg-neutral-800'
                }`}
              >
                <Palette className="w-3.5 h-3.5" />
                <span>Theme</span>
              </button>

              <button
                onClick={() => {
                  setActiveTab('camera');
                  sounds.playClick();
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                  activeTab === 'camera'
                    ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
                    : 'text-neutral-400 hover:text-neutral-200 hover:bg-neutral-800'
                }`}
              >
                <Camera className="w-3.5 h-3.5" />
                <span>Camera</span>
              </button>

              <button
                onClick={() => {
                  setActiveTab('moves');
                  sounds.playClick();
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                  activeTab === 'moves'
                    ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
                    : 'text-neutral-400 hover:text-neutral-200 hover:bg-neutral-800'
                }`}
              >
                <ScrollText className="w-3.5 h-3.5" />
                <span>Moves ({moves.length})</span>
              </button>
            </div>

            {/* Quick Undo / Redo / Flip / Coach buttons in tab header */}
            <div className="flex items-center gap-1">
              {onToggleCoach && (
                <button
                  onClick={() => {
                    onToggleCoach();
                    sounds.playClick();
                  }}
                  className={`p-1.5 rounded-lg border transition ${
                    isCoachOpen
                      ? 'bg-amber-500/30 text-amber-300 border-amber-400'
                      : 'bg-neutral-800/80 border-neutral-700 hover:bg-neutral-700 text-neutral-300'
                  }`}
                  title="Toggle Move Coach & Opening Hints (H)"
                >
                  <Lightbulb className="w-3.5 h-3.5 text-amber-400" />
                </button>
              )}
              <button
                onClick={() => {
                  onUndo();
                  sounds.playClick();
                }}
                disabled={!canUndo}
                className="p-1.5 rounded-lg bg-neutral-800/80 border border-neutral-700 hover:bg-neutral-700 disabled:opacity-40 disabled:hover:bg-neutral-800 text-neutral-300 transition"
                title="Undo Move (U)"
              >
                <Undo2 className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => {
                  onRedo();
                  sounds.playClick();
                }}
                disabled={!canRedo}
                className="p-1.5 rounded-lg bg-neutral-800/80 border border-neutral-700 hover:bg-neutral-700 disabled:opacity-40 disabled:hover:bg-neutral-800 text-neutral-300 transition"
                title="Redo Move"
              >
                <Redo2 className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => {
                  onFlipBoard();
                  sounds.playClick();
                }}
                className="p-1.5 rounded-lg bg-neutral-800/80 border border-neutral-700 hover:bg-neutral-700 text-neutral-300 transition cursor-pointer"
                title="Flip Board View (F)"
              >
                <RotateCw className="w-3.5 h-3.5" />
              </button>
              {onToggleCameraLock && (
                <button
                  onClick={() => {
                    onToggleCameraLock();
                    sounds.playClick();
                  }}
                  className={`p-1.5 rounded-lg border transition cursor-pointer ${
                    isCameraLocked
                      ? 'bg-emerald-950/80 border-emerald-500/80 text-emerald-400'
                      : 'bg-amber-950/80 border-amber-500/80 text-amber-300'
                  }`}
                  title={
                    isCameraLocked
                      ? 'Board Fixed: touches move pieces (L)'
                      : 'Free 3D: touches can rotate board (L)'
                  }
                >
                  {isCameraLocked ? (
                    <Lock className="w-3.5 h-3.5" />
                  ) : (
                    <Unlock className="w-3.5 h-3.5 animate-pulse" />
                  )}
                </button>
              )}
            </div>
          </div>

          {/* Tab 1: Game Settings */}
          {activeTab === 'game' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              {/* Game Mode */}
              <div className="flex flex-col gap-1.5">
                <span className="text-[11px] font-semibold text-neutral-400 uppercase tracking-wider">
                  Game Mode
                </span>
                <div className="grid grid-cols-3 gap-1.5">
                  <button
                    onClick={() => {
                      onGameModeChange('vs-ai');
                      sounds.playClick();
                    }}
                    className={`px-2 py-1.5 rounded-lg border text-center transition ${
                      gameMode === 'vs-ai'
                        ? 'bg-amber-500/20 border-amber-500 text-amber-300 font-bold'
                        : 'border-neutral-800 bg-neutral-800/50 text-neutral-400 hover:text-white'
                    }`}
                  >
                    vs AI
                  </button>
                  <button
                    onClick={() => {
                      onGameModeChange('pass-and-play');
                      sounds.playClick();
                    }}
                    className={`px-2 py-1.5 rounded-lg border text-center transition ${
                      gameMode === 'pass-and-play'
                        ? 'bg-amber-500/20 border-amber-500 text-amber-300 font-bold'
                        : 'border-neutral-800 bg-neutral-800/50 text-neutral-400 hover:text-white'
                    }`}
                  >
                    2-Player
                  </button>
                  <button
                    onClick={() => {
                      onGameModeChange('sandbox');
                      sounds.playClick();
                    }}
                    className={`px-2 py-1.5 rounded-lg border text-center transition ${
                      gameMode === 'sandbox'
                        ? 'bg-amber-500/20 border-amber-500 text-amber-300 font-bold'
                        : 'border-neutral-800 bg-neutral-800/50 text-neutral-400 hover:text-white'
                    }`}
                  >
                    Sandbox
                  </button>
                </div>
              </div>

              {/* AI Difficulty (When in vs AI mode) */}
              {gameMode === 'vs-ai' ? (
                <div className="flex flex-col gap-1.5">
                  <span className="text-[11px] font-semibold text-neutral-400 uppercase tracking-wider">
                    AI Level
                  </span>
                  <div className="grid grid-cols-4 gap-1">
                    {(['novice', 'intermediate', 'master', 'grandmaster'] as AIDifficulty[]).map(
                      (level) => (
                        <button
                          key={level}
                          onClick={() => {
                            onDifficultyChange(level);
                            sounds.playClick();
                          }}
                          className={`px-1.5 py-1.5 rounded-lg border text-center capitalize text-[11px] transition ${
                            aiDifficulty === level
                              ? 'bg-amber-500/20 border-amber-500 text-amber-300 font-bold'
                              : 'border-neutral-800 bg-neutral-800/50 text-neutral-400 hover:text-white'
                          }`}
                        >
                          {level === 'intermediate' ? 'Club' : level === 'grandmaster' ? 'GM' : level}
                        </button>
                      )
                    )}
                  </div>
                </div>
              ) : null}

              {/* Action Buttons: Start Key & Reset Key */}
              <div className="flex items-center gap-2 pt-2 sm:col-span-2 border-t border-neutral-800">
                <button
                  onClick={() => {
                    sounds.playClick();
                    onStartNewMatch();
                  }}
                  className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-xs tracking-wide transition shadow cursor-pointer active:scale-95"
                >
                  <span>Start New Match</span>
                  <span className="text-[10px] bg-amber-600/40 text-neutral-950 px-1.5 py-0.5 rounded font-mono font-bold">
                    S
                  </span>
                </button>

                <button
                  onClick={() => {
                    sounds.playClick();
                    onResetMatch();
                  }}
                  className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-200 border border-neutral-700 font-bold text-xs tracking-wide transition cursor-pointer active:scale-95"
                >
                  <span>Reset Board</span>
                  <span className="text-[10px] bg-neutral-700 px-1.5 py-0.5 rounded font-mono text-neutral-300">
                    R
                  </span>
                </button>

                <button
                  onClick={() => {
                    sounds.playClick();
                    onResign();
                  }}
                  className="flex items-center gap-1 py-2 px-3 rounded-xl bg-red-950/60 hover:bg-red-900/60 text-red-300 border border-red-700/60 text-xs font-semibold transition cursor-pointer"
                  title="Resign"
                >
                  <Flag className="w-3.5 h-3.5" />
                  <span>Resign</span>
                </button>
              </div>
            </div>
          )}

          {/* Tab 2: Board & Piece Themes */}
          {activeTab === 'theme' && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
              <button
                onClick={() => {
                  onThemeChange('classical');
                  sounds.playClick();
                }}
                className={`flex flex-col items-center gap-1.5 p-2 rounded-xl border transition ${
                  theme === 'classical'
                    ? 'border-amber-400 bg-amber-500/15 text-white'
                    : 'border-neutral-800 bg-neutral-800/40 text-neutral-400 hover:text-white'
                }`}
              >
                <div className="flex items-center gap-1">
                  <div className="w-3.5 h-3.5 rounded-full bg-[#f5eedc] border border-amber-700/60" />
                  <div className="w-3.5 h-3.5 rounded-full bg-[#221a14] border border-neutral-600" />
                </div>
                <span className="font-semibold text-[11px]">Classical Wood</span>
              </button>

              <button
                onClick={() => {
                  onThemeChange('luxury-metal');
                  sounds.playClick();
                }}
                className={`flex flex-col items-center gap-1.5 p-2 rounded-xl border transition ${
                  theme === 'luxury-metal'
                    ? 'border-amber-400 bg-amber-500/15 text-white'
                    : 'border-neutral-800 bg-neutral-800/40 text-neutral-400 hover:text-white'
                }`}
              >
                <div className="flex items-center gap-1">
                  <div className="w-3.5 h-3.5 rounded-full bg-amber-300 border border-amber-500" />
                  <div className="w-3.5 h-3.5 rounded-full bg-neutral-800 border border-neutral-500" />
                </div>
                <span className="font-semibold text-[11px]">Luxury Metal</span>
              </button>

              <button
                onClick={() => {
                  onThemeChange('royal-marble');
                  sounds.playClick();
                }}
                className={`flex flex-col items-center gap-1.5 p-2 rounded-xl border transition ${
                  theme === 'royal-marble'
                    ? 'border-amber-400 bg-amber-500/15 text-white'
                    : 'border-neutral-800 bg-neutral-800/40 text-neutral-400 hover:text-white'
                }`}
              >
                <div className="flex items-center gap-1">
                  <div className="w-3.5 h-3.5 rounded-full bg-slate-100 border border-slate-300" />
                  <div className="w-3.5 h-3.5 rounded-full bg-[#0d1f19] border border-emerald-900" />
                </div>
                <span className="font-semibold text-[11px]">Royal Marble</span>
              </button>

              <button
                onClick={() => {
                  onThemeChange('cyber-neon');
                  sounds.playClick();
                }}
                className={`flex flex-col items-center gap-1.5 p-2 rounded-xl border transition ${
                  theme === 'cyber-neon'
                    ? 'border-amber-400 bg-amber-500/15 text-white'
                    : 'border-neutral-800 bg-neutral-800/40 text-neutral-400 hover:text-white'
                }`}
              >
                <div className="flex items-center gap-1">
                  <div className="w-3.5 h-3.5 rounded-full bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.8)]" />
                  <div className="w-3.5 h-3.5 rounded-full bg-cyan-400 shadow-[0_0_8px_rgba(6,182,212,0.8)]" />
                </div>
                <span className="font-semibold text-[11px]">Cyber Neon</span>
              </button>
            </div>
          )}

          {/* Tab 3: Camera Presets & Board Lock */}
          {activeTab === 'camera' && (
            <div className="flex flex-col gap-2.5">
              {/* Board Lock / Camera Movement Banner */}
              {onToggleCameraLock && (
                <div className="flex items-center justify-between p-2 rounded-xl bg-neutral-800/60 border border-neutral-700/80 text-xs">
                  <div className="flex items-center gap-2">
                    {isCameraLocked ? (
                      <Lock className="w-4 h-4 text-emerald-400 shrink-0" />
                    ) : (
                      <Unlock className="w-4 h-4 text-amber-400 shrink-0 animate-pulse" />
                    )}
                    <div className="flex flex-col">
                      <span className="font-semibold text-neutral-200">
                        {isCameraLocked
                          ? 'Board Fixed Mode (Active)'
                          : 'Free 3D Rotation Mode (Active)'}
                      </span>
                      <span className="text-[10px] text-neutral-400">
                        {isCameraLocked
                          ? 'Touches only select and move pieces. The board will not rotate or swing.'
                          : 'Click and drag on the screen to orbit around the 3D table.'}
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      onToggleCameraLock();
                      sounds.playClick();
                    }}
                    className={`px-3 py-1.5 rounded-lg font-bold text-xs transition cursor-pointer shrink-0 ${
                      isCameraLocked
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/50 hover:bg-amber-500/30'
                        : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/50 hover:bg-emerald-500/30'
                    }`}
                  >
                    {isCameraLocked ? 'Allow 3D Rotate' : 'Lock Board Fixed'}
                  </button>
                </div>
              )}

              {/* Angle Presets */}
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs">
                <button
                  onClick={() => {
                    onCameraPresetChange('white');
                    sounds.playClick();
                  }}
                  className={`p-2 rounded-xl border text-center font-medium transition ${
                    cameraPreset === 'white'
                      ? 'border-amber-400 bg-amber-500/20 text-white font-bold'
                      : 'border-neutral-800 bg-neutral-800/50 text-neutral-400 hover:text-white'
                  }`}
                >
                  White Front
                </button>

                <button
                  onClick={() => {
                    onCameraPresetChange('black');
                    sounds.playClick();
                  }}
                  className={`p-2 rounded-xl border text-center font-medium transition ${
                    cameraPreset === 'black'
                      ? 'border-amber-400 bg-amber-500/20 text-white font-bold'
                      : 'border-neutral-800 bg-neutral-800/50 text-neutral-400 hover:text-white'
                  }`}
                >
                  Black Front
                </button>

                <button
                  onClick={() => {
                    onCameraPresetChange('top-down');
                    sounds.playClick();
                  }}
                  className={`p-2 rounded-xl border text-center font-medium transition ${
                    cameraPreset === 'top-down'
                      ? 'border-amber-400 bg-amber-500/20 text-white font-bold'
                      : 'border-neutral-800 bg-neutral-800/50 text-neutral-400 hover:text-white'
                  }`}
                >
                  Top-Down
                </button>

                <button
                  onClick={() => {
                    onCameraPresetChange('cinematic');
                    sounds.playClick();
                  }}
                  className={`p-2 rounded-xl border text-center font-medium transition ${
                    cameraPreset === 'cinematic'
                      ? 'border-amber-400 bg-amber-500/20 text-white font-bold'
                      : 'border-neutral-800 bg-neutral-800/50 text-neutral-400 hover:text-white'
                  }`}
                >
                  Cinematic 3/4
                </button>

                <button
                  onClick={() => {
                    onCameraPresetChange('free');
                    sounds.playClick();
                  }}
                  className={`p-2 rounded-xl border text-center font-medium transition ${
                    cameraPreset === 'free'
                      ? 'border-amber-400 bg-amber-500/20 text-white font-bold'
                      : 'border-neutral-800 bg-neutral-800/50 text-neutral-400 hover:text-white'
                  }`}
                >
                  Free Orbit
                </button>
              </div>
            </div>
          )}

          {/* Tab 4: Moves & Notation History */}
          {activeTab === 'moves' && (
            <div className="flex flex-col gap-2">
              <div className="max-h-28 overflow-y-auto pr-1 flex flex-wrap gap-x-4 gap-y-1 text-xs font-mono">
                {moves.length === 0 ? (
                  <span className="text-neutral-500 italic py-2">
                    No moves made yet. Pick a piece to begin!
                  </span>
                ) : (
                  moves.reduce<{ moveNum: number; white: string; black?: string }[]>(
                    (acc, move, idx) => {
                      if (idx % 2 === 0) {
                        acc.push({ moveNum: Math.floor(idx / 2) + 1, white: move.san });
                      } else {
                        acc[acc.length - 1].black = move.san;
                      }
                      return acc;
                    },
                    []
                  ).map((turn) => (
                    <div key={turn.moveNum} className="flex items-center gap-1.5 py-0.5">
                      <span className="text-neutral-500 text-[11px] w-5">
                        {turn.moveNum}.
                      </span>
                      <span className="font-semibold text-neutral-200 w-12">
                        {turn.white}
                      </span>
                      {turn.black && (
                        <span className="font-semibold text-neutral-400 w-12">
                          {turn.black}
                        </span>
                      )}
                    </div>
                  ))
                )}
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-neutral-800 text-[11px]">
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleCopyFen}
                    className="flex items-center gap-1 px-2.5 py-1 rounded bg-neutral-800 hover:bg-neutral-700 text-neutral-300 transition"
                  >
                    {copiedFen ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedFen ? 'FEN Copied!' : 'Copy FEN'}</span>
                  </button>

                  <button
                    onClick={handleExportPgn}
                    className="flex items-center gap-1 px-2.5 py-1 rounded bg-neutral-800 hover:bg-neutral-700 text-neutral-300 transition"
                  >
                    <ScrollText className="w-3 h-3" />
                    <span>Copy PGN</span>
                  </button>
                </div>

                <span className="text-neutral-500">
                  Left-drag to rotate • Scroll to zoom
                </span>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
