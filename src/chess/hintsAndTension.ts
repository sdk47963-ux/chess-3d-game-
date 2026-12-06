import { Chess, Square, Move } from 'chess.js';
import { CriticalState, MoveHint, PlayerColor } from './types';
import { getBestAIMove } from './ai';

/**
 * Educational descriptions for each chess piece type explaining how they move
 */
export const PIECE_LESSONS: Record<
  string,
  { name: string; symbol: string; howItMoves: string; strategicTip: string }
> = {
  p: {
    name: 'Pawn',
    symbol: '♟',
    howItMoves:
      'Marches 1 square straight forward (or 2 squares on its very first move). Captures 1 square diagonally forward. Cannot move backward or jump over pieces.',
    strategicTip:
      'Control the center early! Pushing e4 or d4 controls crucial territory and lets your Bishops and Queen enter the game.',
  },
  n: {
    name: 'Knight',
    symbol: '♞',
    howItMoves:
      'Jumps in an "L"-shape: 2 squares in one direction, then 1 square perpendicular. Knights are the ONLY piece that can leap OVER other pieces!',
    strategicTip:
      'Knights are deadly in the center (outposts). "A knight on the rim is dim!" Bring them toward e4, d4, e5, or d5.',
  },
  b: {
    name: 'Bishop',
    symbol: '♝',
    howItMoves:
      'Glides diagonally as many open squares as it wants. It permanently stays on its starting color (light-square or dark-square Bishop).',
    strategicTip:
      'Bishops love long, open diagonals. Clear central pawns to give your Bishop line of sight straight toward the enemy King.',
  },
  r: {
    name: 'Rook',
    symbol: '♜',
    howItMoves:
      'Travels in straight vertical (files) and horizontal (ranks) lines as far as the path is clear.',
    strategicTip:
      'Place Rooks on open files (columns without pawns) and infiltrate the 7th rank where enemy pawns gather.',
  },
  q: {
    name: 'Queen',
    symbol: '♛',
    howItMoves:
      'The supreme royal warrior! Combines the power of a Rook and Bishop: moves any distance in any straight direction.',
    strategicTip:
      'Do not bring your Queen out too early in the opening, or opponent knights and pawns will attack her and gain tempo.',
  },
  k: {
    name: 'King',
    symbol: '♚',
    howItMoves:
      'Steps 1 square in any direction. The most vital piece: if the King is trapped with no legal moves to escape check, it is Checkmate!',
    strategicTip:
      'Keep your King sheltered behind pawns. Castle early (0-0 or 0-0-0) to tuck him safely into the corner and activate your Rook.',
  },
};

/**
 * Detect critical tension points in current match:
 * - Check with limited escape moves
 * - Imminent Checkmate threats (Mate in 1 or 2)
 * - Trapped King situations
 */
export function detectCriticalState(chess: Chess): CriticalState {
  if (chess.isGameOver()) {
    return {
      isCritical: false,
      level: 'none',
      message: '',
    };
  }

  const turn = chess.turn();
  const inCheck = chess.inCheck();
  const legalMoves = chess.moves({ verbose: true });
  const turnName = turn === 'w' ? 'White' : 'Black';

  // Find active King square
  let kingSquare: string | null = null;
  const board = chess.board();
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const piece = board[r][c];
      if (piece && piece.type === 'k' && piece.color === turn) {
        kingSquare = `${String.fromCharCode(97 + c)}${8 - r}`;
        break;
      }
    }
  }

  // 1. King in Check
  if (inCheck) {
    if (legalMoves.length === 1) {
      return {
        isCritical: true,
        level: 'near-checkmate',
        message: `CRITICAL TENSION: Forced Defense! ${turnName}'s King has ONLY 1 legal move to escape Checkmate!`,
        kingSquare,
      };
    }
    if (legalMoves.length <= 3) {
      return {
        isCritical: true,
        level: 'critical',
        message: `HIGH TENSION: ${turnName}'s King is cornered under severe Check with only ${legalMoves.length} escape moves!`,
        kingSquare,
      };
    }
    return {
      isCritical: true,
      level: 'tense',
      message: `CHECK: ${turnName}'s King is under direct attack! Evacuate or block the line of fire.`,
      kingSquare,
    };
  }

  // 2. Near Checkmate Detection: Check if active player is facing an unavoidable Mate Threat
  // If opponent could move, would any of their moves be Checkmate?
  // We can simulate an opponent turn by temporarily testing opponent attack threats
  try {
    const fenParts = chess.fen().split(' ');
    // Swap turn in FEN to see what opponent can do right now
    fenParts[1] = turn === 'w' ? 'b' : 'w';
    const hypotheticalFen = fenParts.join(' ');
    const testChess = new Chess(hypotheticalFen);
    const opponentMoves = testChess.moves({ verbose: true });

    const matingMove = opponentMoves.find((m) => {
      testChess.move(m);
      const isMate = testChess.isCheckmate();
      testChess.undo();
      return isMate;
    });

    if (matingMove) {
      return {
        isCritical: true,
        level: 'near-checkmate',
        message: `EXTREME THREAT: Mate-in-1 threat against ${turnName}! Prepare immediate defensive reinforcement!`,
        kingSquare,
      };
    }
  } catch {
    // FEN validation guard
  }

  // 3. Very low mobility guard (less than 4 total legal moves available)
  if (legalMoves.length <= 3) {
    return {
      isCritical: true,
      level: 'tense',
      message: `TENSE POSITION: ${turnName} has only ${legalMoves.length} legal moves left. Pieces are suffocated!`,
      kingSquare,
    };
  }

  return {
    isCritical: false,
    level: 'none',
    message: '',
  };
}

/**
 * Opening book hints for first few turns
 */
const CLASSIC_OPENINGS_WHITE: Record<
  string,
  { to: string; title: string; explanation: string }
> = {
  e2: {
    to: 'e4',
    title: "King's Pawn Opening (1. e4)",
    explanation:
      '⭐ Best First Move! Controls central squares (d5, f5) and frees both your Queen and Light-Squared Bishop.',
  },
  d2: {
    to: 'd4',
    title: "Queen's Pawn Opening (1. d4)",
    explanation:
      'Solid and powerful! Controls e5 and c5, protected by your Queen, and frees your Dark-Squared Bishop.',
  },
  g1: {
    to: 'f3',
    title: "King's Knight Development (1. Nf3)",
    explanation:
      'Develops a minor piece toward the center, attacks e5, and prepares fast Kingside castling.',
  },
  c2: {
    to: 'c4',
    title: 'English Opening (1. c4)',
    explanation:
      'A flexible hypermodern flank move fighting for central control on the d5 square from the side.',
  },
};

/**
 * Generate intelligent move recommendation and tutorial hint for the current turn
 */
export async function generateMoveHint(
  chess: Chess,
  selectedSquare?: Square | null
): Promise<MoveHint | null> {
  if (chess.isGameOver()) return null;

  const movesCount = chess.history().length;
  const isWhite = chess.turn() === 'w';

  // 1. If in opening (first 2 moves) and White's turn
  if (movesCount === 0 && isWhite) {
    if (selectedSquare && CLASSIC_OPENINGS_WHITE[selectedSquare]) {
      const rec = CLASSIC_OPENINGS_WHITE[selectedSquare];
      return {
        from: selectedSquare,
        to: rec.to,
        piece: chess.get(selectedSquare)?.type || 'p',
        san: rec.to === 'e4' ? 'e4' : rec.to === 'd4' ? 'd4' : 'Nf3',
        title: rec.title,
        explanation: rec.explanation,
        isOpening: true,
      };
    }

    // Default opening recommendation
    return {
      from: 'e2',
      to: 'e4',
      piece: 'p',
      san: 'e4',
      title: "King's Pawn Opening (1. e4)",
      explanation:
        '⭐ Recommended First Move! Click your Pawn on e2 and push it 2 squares forward to e4 to claim the board center.',
      isOpening: true,
    };
  }

  // 2. If a piece is currently selected by the player
  if (selectedSquare) {
    const piece = chess.get(selectedSquare);
    if (piece && piece.color === chess.turn()) {
      const legalMoves = chess.moves({ square: selectedSquare, verbose: true });
      if (legalMoves.length > 0) {
        // Pick the move with highest strategic value or capture
        let bestMove = legalMoves[0];
        const captures = legalMoves.filter((m) => m.captured);
        if (captures.length > 0) {
          bestMove = captures[0];
        }

        const lesson = PIECE_LESSONS[piece.type] || PIECE_LESSONS.p;
        let actionDesc = `Move to ${bestMove.to}.`;
        if (bestMove.captured) {
          actionDesc = `Capture opponent piece on ${bestMove.to}!`;
        } else if (bestMove.san.includes('+')) {
          actionDesc = `Deliver Check on ${bestMove.to}!`;
        } else if (bestMove.san === 'O-O' || bestMove.san === 'O-O-O') {
          actionDesc = 'Castle to safety and connect your Rooks!';
        }

        return {
          from: selectedSquare,
          to: bestMove.to,
          piece: piece.type,
          san: bestMove.san,
          title: `${lesson.name} (${selectedSquare.toUpperCase()} ➔ ${bestMove.to.toUpperCase()})`,
          explanation: `${lesson.howItMoves} ${actionDesc} ${lesson.strategicTip}`,
          isOpening: movesCount < 6,
        };
      }
    }
  }

  // 3. Fallback: Ask Engine for Best Tactical Move (strict 40ms budget so UI never stalls)
  try {
    const bestMove = await getBestAIMove(chess, 'intermediate', 40);
    if (bestMove) {
      const pieceType = bestMove.piece;
      const lesson = PIECE_LESSONS[pieceType] || PIECE_LESSONS.p;

      let explanation = `Advance ${lesson.name} from ${bestMove.from} to ${bestMove.to}.`;
      if (bestMove.captured) {
        explanation = `Strike! Capture enemy piece on ${bestMove.to} with your ${lesson.name}!`;
      } else if (bestMove.san.includes('+')) {
        explanation = `Attack! Move ${lesson.name} to ${bestMove.to} to put the opponent King in Check!`;
      } else if (bestMove.san === 'O-O') {
        explanation = 'Kingside Castling! Safeguard your King into the corner and mobilize your Rook.';
      } else if (movesCount < 6) {
        explanation = `Opening Development: Bring your ${lesson.name} into active play toward ${bestMove.to} to control key central squares.`;
      }

      return {
        from: bestMove.from,
        to: bestMove.to,
        piece: bestMove.piece,
        san: bestMove.san,
        title: `Coach Recommendation: ${bestMove.san}`,
        explanation,
        isOpening: movesCount < 6,
      };
    }
  } catch {
    // Engine fallback
  }

  return null;
}
