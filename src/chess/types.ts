export type PlayerColor = 'w' | 'b';

export type GameMode = 'vs-ai' | 'pass-and-play' | 'sandbox';

export type AIDifficulty = 'novice' | 'intermediate' | 'master' | 'grandmaster';

export type BoardThemeId = 'classical' | 'luxury-metal' | 'royal-marble' | 'cyber-neon';

export type CameraPreset = 'white' | 'black' | 'top-down' | 'cinematic' | 'free';

export interface MoveRecord {
  from: string;
  to: string;
  piece: string;
  color: PlayerColor;
  san: string;
  captured?: string;
  promotion?: string;
  timestamp: number;
}

export interface PlayerInfo {
  name: string;
  color: PlayerColor;
  isAI: boolean;
  timeLeft: number; // in seconds
  avatar: string;
  score?: number;
}

export interface CapturedPieces {
  w: string[]; // pieces captured by white (black pieces)
  b: string[]; // pieces captured by black (white pieces)
}

export type TimeControl = 'none' | '3+2' | '5+0' | '10+0' | '15+10';

export interface MatchConfig {
  mode: GameMode;
  timeControl: TimeControl;
  side: PlayerColor | 'random';
  difficulty: AIDifficulty;
  whiteName: string;
  blackName: string;
  openCoachOnStart?: boolean;
}

export interface CriticalState {
  isCritical: boolean;
  level: 'none' | 'tense' | 'critical' | 'near-checkmate';
  message: string;
  kingSquare?: string | null;
}

export interface MoveHint {
  from: string;
  to: string;
  piece: string;
  san: string;
  title: string;
  explanation: string;
  isOpening?: boolean;
}

export interface SavedMatchSummary {
  id: string;
  opponent: string;
  winnerName: string;
  result: 'win' | 'loss' | 'draw';
  mode: GameMode;
  timeControl: TimeControl;
  movesCount: number;
  playedAt: number;
}

export interface UserProfile {
  userId: string;
  displayName: string;
  email?: string;
  isGuest?: boolean;
  createdAt: number;
  lastLoginAt: number;
  streak: number;
  puzzlesSolved: number;
  ratings: {
    blitz: number;
    bullet: number;
    rapid: number;
  };
  gamesPlayed: number;
  wins: number;
  losses: number;
  draws: number;
  history: SavedMatchSummary[];
}

export interface ChessPuzzle {
  id: string;
  title: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Master';
  fen: string;
  solutionFrom: string;
  solutionTo: string;
  explanation: string;
}

