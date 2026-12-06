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
 * Quiescence search to avoid horizon effect on captures
 */
function quiescence(
  chess: Chess,
  alpha: number,
  beta: number,
  isMaximizing: boolean,
  maxQuiescenceDepth: number = 2
): number {
  const standPat = evaluateBoard(chess);

  if (maxQuiescenceDepth <= 0) return standPat;

  if (isMaximizing) {
    if (standPat >= beta) return beta;
    if (standPat > alpha) alpha = standPat;

    const captureMoves = orderMoves(chess.moves({ verbose: true }).filter((m) => m.captured));
    for (const move of captureMoves) {
      chess.move(move);
      const score = quiescence(chess, alpha, beta, false, maxQuiescenceDepth - 1);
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
      chess.move(move);
      const score = quiescence(chess, alpha, beta, true, maxQuiescenceDepth - 1);
      chess.undo();

      if (score <= alpha) return alpha;
      if (score < beta) beta = score;
    }
    return beta;
  }
}

/**
 * Alpha-Beta Minimax search
 */
function minimax(
  chess: Chess,
  depth: number,
  alpha: number,
  beta: number,
  isMaximizing: boolean,
  useQuiescence: boolean = true
): number {
  if (depth === 0) {
    return useQuiescence ? quiescence(chess, alpha, beta, isMaximizing, 2) : evaluateBoard(chess);
  }

  if (chess.isGameOver()) {
    return evaluateBoard(chess);
  }

  const moves = orderMoves(chess.moves({ verbose: true }));

  if (isMaximizing) {
    let maxEval = -Infinity;
    for (const move of moves) {
      chess.move(move);
      const evaluation = minimax(chess, depth - 1, alpha, beta, false, useQuiescence);
      chess.undo();
      maxEval = Math.max(maxEval, evaluation);
      alpha = Math.max(alpha, evaluation);
      if (beta <= alpha) break;
    }
    return maxEval;
  } else {
    let minEval = Infinity;
    for (const move of moves) {
      chess.move(move);
      const evaluation = minimax(chess, depth - 1, alpha, beta, true, useQuiescence);
      chess.undo();
      minEval = Math.min(minEval, evaluation);
      beta = Math.min(beta, evaluation);
      if (beta <= alpha) break;
    }
    return minEval;
  }
}

/**
 * Compute the best move for the AI given current difficulty level
 */
export async function getBestAIMove(chess: Chess, difficulty: AIDifficulty): Promise<Move | null> {
  const legalMoves = chess.moves({ verbose: true });
  if (legalMoves.length === 0) return null;

  const isAIWhite = chess.turn() === 'w';

  // Novice level: 60% chance of random legal move, 40% chance of depth 1 evaluation
  if (difficulty === 'novice') {
    if (Math.random() < 0.55) {
      const randomIndex = Math.floor(Math.random() * legalMoves.length);
      return legalMoves[randomIndex];
    }
    // Simple 1-ply greedy evaluation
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

  // Intermediate: Depth 2 minimax without quiescence
  if (difficulty === 'intermediate') {
    let bestMove: Move = legalMoves[0];
    let bestScore = isAIWhite ? -Infinity : Infinity;
    const ordered = orderMoves(legalMoves);

    for (const move of ordered) {
      chess.move(move);
      const score = minimax(chess, 2, -Infinity, Infinity, !isAIWhite, false);
      chess.undo();

      if (isAIWhite ? score > bestScore : score < bestScore) {
        bestScore = score;
        bestMove = move;
      }
    }
    return bestMove;
  }

  // Master: Depth 3 with Alpha-Beta + Quiescence
  if (difficulty === 'master') {
    let bestMove: Move = legalMoves[0];
    let bestScore = isAIWhite ? -Infinity : Infinity;
    let alpha = -Infinity;
    let beta = Infinity;
    const ordered = orderMoves(legalMoves);

    for (const move of ordered) {
      chess.move(move);
      const score = minimax(chess, 3, alpha, beta, !isAIWhite, true);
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
    }
    return bestMove;
  }

  // Grandmaster: Depth 4 (or depth 3 if high branching) with Alpha-Beta + Quiescence
  const searchDepth = legalMoves.length > 28 ? 3 : 4;
  let bestMove: Move = legalMoves[0];
  let bestScore = isAIWhite ? -Infinity : Infinity;
  let alpha = -Infinity;
  let beta = Infinity;
  const ordered = orderMoves(legalMoves);

  for (const move of ordered) {
    chess.move(move);
    const score = minimax(chess, searchDepth, alpha, beta, !isAIWhite, true);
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
  }

  return bestMove;
}
