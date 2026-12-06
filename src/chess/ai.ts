import { Chess, Square, Move } from 'chess.js';
import { AIDifficulty, PlayerColor } from './types';

// Standard piece values (centipawns)
const PIECE_VALUES: Record<string, number> = {
  p: 100,
  n: 320,
  b: 330,
  r: 500,
  q: 900,
  k: 20000,
};

// Piece-Square Tables for positional strategic evaluation (from White's perspective)
// 8x8 arrays indexed by row (0 to 7) and col (0 to 7)
const PAWN_TABLE: number[][] = [
  [0,  0,  0,  0,  0,  0,  0,  0],
  [50, 50, 50, 50, 50, 50, 50, 50],
  [10, 10, 20, 30, 30, 20, 10, 10],
  [5,  5, 10, 25, 25, 10,  5,  5],
  [0,  0,  0, 20, 20,  0,  0,  0],
  [5, -5,-10,  0,  0,-10, -5,  5],
  [5, 10, 10,-20,-20, 10, 10,  5],
  [0,  0,  0,  0,  0,  0,  0,  0],
];

const KNIGHT_TABLE: number[][] = [
  [-50,-40,-30,-30,-30,-30,-40,-50],
  [-40,-20,  0,  0,  0,  0,-20,-40],
  [-30,  0, 10, 15, 15, 10,  0,-30],
  [-30,  5, 15, 20, 20, 15,  5,-30],
  [-30,  0, 15, 20, 20, 15,  0,-30],
  [-30,  5, 10, 15, 15, 10,  5,-30],
  [-40,-20,  0,  5,  5,  0,-20,-40],
  [-50,-40,-30,-30,-30,-30,-40,-50],
];

const BISHOP_TABLE: number[][] = [
  [-20,-10,-10,-10,-10,-10,-10,-20],
  [-10,  0,  0,  0,  0,  0,  0,-10],
  [-10,  0,  5, 10, 10,  5,  0,-10],
  [-10,  5,  5, 10, 10,  5,  5,-10],
  [-10,  0, 10, 10, 10, 10,  0,-10],
  [-10, 10, 10, 10, 10, 10, 10,-10],
  [-10,  5,  0,  0,  0,  0,  5,-10],
  [-20,-10,-10,-10,-10,-10,-10,-20],
];

const ROOK_TABLE: number[][] = [
  [0,  0,  0,  0,  0,  0,  0,  0],
  [5, 10, 10, 10, 10, 10, 10,  5],
  [-5,  0,  0,  0,  0,  0,  0, -5],
  [-5,  0,  0,  0,  0,  0,  0, -5],
  [-5,  0,  0,  0,  0,  0,  0, -5],
  [-5,  0,  0,  0,  0,  0,  0, -5],
  [-5,  0,  0,  0,  0,  0,  0, -5],
  [0,  0,  0,  5,  5,  0,  0,  0],
];

const QUEEN_TABLE: number[][] = [
  [-20,-10,-10, -5, -5,-10,-10,-20],
  [-10,  0,  0,  0,  0,  0,  0,-10],
  [-10,  0,  5,  5,  5,  5,  0,-10],
  [-5,  0,  5,  5,  5,  5,  0, -5],
  [0,  0,  5,  5,  5,  5,  0, -5],
  [-10,  5,  5,  5,  5,  5,  0,-10],
  [-10,  0,  5,  0,  0,  0,  0,-10],
  [-20,-10,-10, -5, -5,-10,-10,-20],
];

const KING_TABLE_MIDGAME: number[][] = [
  [-30,-40,-40,-50,-50,-40,-40,-30],
  [-30,-40,-40,-50,-50,-40,-40,-30],
  [-30,-40,-40,-50,-50,-40,-40,-30],
  [-30,-40,-40,-50,-50,-40,-40,-30],
  [-20,-30,-30,-40,-40,-30,-30,-20],
  [-10,-20,-20,-20,-20,-20,-20,-10],
  [20, 20,  0,  0,  0,  0, 20, 20],
  [20, 30, 10,  0,  0, 10, 30, 20],
];

function getSquareCoords(square: Square): [number, number] {
  const col = square.charCodeAt(0) - 97; // a-h -> 0-7
  const row = 8 - parseInt(square[1], 10); // 8-1 -> 0-7
  return [row, col];
}

/**
 * Static board evaluation in centipawns from White's perspective.
 */
export function evaluateBoard(chess: Chess): number {
  if (chess.isCheckmate()) {
    return chess.turn() === 'w' ? -99999 : 99999;
  }
  if (chess.isDraw()) {
    return 0;
  }

  let totalScore = 0;
  const board = chess.board();

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const piece = board[r][c];
      if (!piece) continue;

      const val = PIECE_VALUES[piece.type] || 0;
      let posVal = 0;
      const evalRow = piece.color === 'w' ? r : 7 - r;
      const evalCol = c;

      switch (piece.type) {
        case 'p':
          posVal = PAWN_TABLE[evalRow][evalCol];
          break;
        case 'n':
          posVal = KNIGHT_TABLE[evalRow][evalCol];
          break;
        case 'b':
          posVal = BISHOP_TABLE[evalRow][evalCol];
          break;
        case 'r':
          posVal = ROOK_TABLE[evalRow][evalCol];
          break;
        case 'q':
          posVal = QUEEN_TABLE[evalRow][evalCol];
          break;
        case 'k':
          posVal = KING_TABLE_MIDGAME[evalRow][evalCol];
          break;
      }

      const pieceTotal = val + posVal;
      if (piece.color === 'w') {
        totalScore += pieceTotal;
      } else {
        totalScore -= pieceTotal;
      }
    }
  }

  return totalScore;
}

/**
 * Move ordering heuristic: Captures first (highest victim value / lowest attacker)
 */
function orderMoves(moves: Move[]): Move[] {
  return moves.slice().sort((a, b) => {
    let scoreA = 0;
    let scoreB = 0;

    if (a.captured) {
      scoreA += (PIECE_VALUES[a.captured] || 100) * 10 - (PIECE_VALUES[a.piece] || 100);
    }
    if (a.promotion) {
      scoreA += 800;
    }

    if (b.captured) {
      scoreB += (PIECE_VALUES[b.captured] || 100) * 10 - (PIECE_VALUES[b.piece] || 100);
    }
    if (b.promotion) {
      scoreB += 800;
    }

    return scoreB - scoreA;
  });
}

/**
 * Quiescence search with deadline guard to avoid blocking the main thread
 */
function quiescence(
  chess: Chess,
  alpha: number,
  beta: number,
  isMaximizing: boolean,
  maxQuiescenceDepth: number = 1,
  deadline: number = Infinity
): number {
  const standPat = evaluateBoard(chess);

  if (maxQuiescenceDepth <= 0 || performance.now() > deadline) return standPat;

  if (isMaximizing) {
    if (standPat >= beta) return beta;
    if (standPat > alpha) alpha = standPat;

    const captureMoves = orderMoves(chess.moves({ verbose: true }).filter((m) => m.captured));
    for (const move of captureMoves) {
      if (performance.now() > deadline) break;
      chess.move(move);
      const score = quiescence(chess, alpha, beta, false, maxQuiescenceDepth - 1, deadline);
      chess.undo();

      if (score >= beta) return beta;
      if (score > alpha) alpha = score;
    }
    return alpha;
  } else {
    if (standPat <= alpha) return alpha;
    if (standPat < beta) beta = standPat;

    const captureMoves = orderMoves(chess.moves({ verbose: true }).filter((m) => m.captured));
    for (const move of captureMoves) {
      if (performance.now() > deadline) break;
      chess.move(move);
      const score = quiescence(chess, alpha, beta, true, maxQuiescenceDepth - 1, deadline);
      chess.undo();

      if (score <= alpha) return alpha;
      if (score < beta) beta = score;
    }
    return beta;
  }
}

/**
 * Alpha-Beta Minimax search with strict time deadline
 */
function minimax(
  chess: Chess,
  depth: number,
  alpha: number,
  beta: number,
  isMaximizing: boolean,
  useQuiescence: boolean = true,
  deadline: number = Infinity
): number {
  if (depth === 0 || performance.now() > deadline) {
    return useQuiescence
      ? quiescence(chess, alpha, beta, isMaximizing, 1, deadline)
      : evaluateBoard(chess);
  }

  if (chess.isGameOver()) {
    return evaluateBoard(chess);
  }

  const moves = orderMoves(chess.moves({ verbose: true }));

  if (isMaximizing) {
    let maxEval = -Infinity;
    for (const move of moves) {
      if (performance.now() > deadline) break;
      chess.move(move);
      const evaluation = minimax(chess, depth - 1, alpha, beta, false, useQuiescence, deadline);
      chess.undo();
      maxEval = Math.max(maxEval, evaluation);
      alpha = Math.max(alpha, evaluation);
      if (beta <= alpha) break;
    }
    return maxEval === -Infinity ? evaluateBoard(chess) : maxEval;
  } else {
    let minEval = Infinity;
    for (const move of moves) {
      if (performance.now() > deadline) break;
      chess.move(move);
      const evaluation = minimax(chess, depth - 1, alpha, beta, true, useQuiescence, deadline);
      chess.undo();
      minEval = Math.min(minEval, evaluation);
      beta = Math.min(beta, evaluation);
      if (beta <= alpha) break;
    }
    return minEval === Infinity ? evaluateBoard(chess) : minEval;
  }
}

const yieldToFrame = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

/**
 * Compute the best move for the AI given current difficulty level.
 * Uses a cloned board, strict time budget, and periodic yields so the UI never freezes.
 */
export async function getBestAIMove(
  sourceChess: Chess,
  difficulty: AIDifficulty,
  maxBudgetMs?: number
): Promise<Move | null> {
  const chess = new Chess(sourceChess.fen());
  const legalMoves = chess.moves({ verbose: true });
  if (legalMoves.length === 0) return null;

  const isAIWhite = chess.turn() === 'w';
  const startTime = performance.now();

  // Novice level: quick & fun
  if (difficulty === 'novice') {
    if (Math.random() < 0.5) {
      return legalMoves[Math.floor(Math.random() * legalMoves.length)];
    }
    let bestScore = isAIWhite ? -Infinity : Infinity;
    let chosenMoves: Move[] = [];
    for (const move of legalMoves) {
      chess.move(move);
      const score = evaluateBoard(chess);
      chess.undo();

      if (isAIWhite ? score > bestScore : score < bestScore) {
        bestScore = score;
        chosenMoves = [move];
      } else if (score === bestScore) {
        chosenMoves.push(move);
      }
    }
    return chosenMoves[Math.floor(Math.random() * chosenMoves.length)] || legalMoves[0];
  }

  // Budget & depth per difficulty
  const budgetMs =
    maxBudgetMs ??
    (difficulty === 'intermediate' ? 65 : difficulty === 'master' ? 180 : 320);
  const deadline = startTime + budgetMs;
  const searchDepth =
    difficulty === 'intermediate'
      ? 1
      : difficulty === 'master'
      ? 2
      : legalMoves.length > 26
      ? 2
      : 3;
  const useQuiescence = difficulty !== 'intermediate';

  const ordered = orderMoves(legalMoves);
  let bestMove: Move = ordered[0];
  let bestScore = isAIWhite ? -Infinity : Infinity;
  let alpha = -Infinity;
  let beta = Infinity;
  let lastYield = startTime;

  for (let i = 0; i < ordered.length; i++) {
    const move = ordered[i];
    if (i > 0 && performance.now() > deadline) break;

    chess.move(move);
    const score = minimax(chess, searchDepth, alpha, beta, !isAIWhite, useQuiescence, deadline);
    chess.undo();

    if (isAIWhite) {
      if (score > bestScore) {
        bestScore = score;
        bestMove = move;
      }
      alpha = Math.max(alpha, score);
    } else {
      if (score < bestScore) {
        bestScore = score;
        bestMove = move;
      }
      beta = Math.min(beta, score);
    }

    // Yield every ~16ms so frame rendering and user taps remain completely responsive
    const now = performance.now();
    if (now - lastYield > 16) {
      lastYield = now;
      await yieldToFrame();
    }
  }

  return bestMove;
}
