import { ChessPuzzle } from './types';

export const CHESS_PUZZLES: ChessPuzzle[] = [
  {
    id: 'p1',
    title: 'Back Rank Checkmate!',
    difficulty: 'Beginner',
    fen: '6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1',
    solutionFrom: 'd1',
    solutionTo: 'd8',
    explanation: 'The Black King is trapped behind its own pawns. Slide your Rook to d8 for an instant Back Rank Checkmate!',
  },
  {
    id: 'p2',
    title: 'Royal Knight Fork',
    difficulty: 'Beginner',
    fen: 'r1bqk2r/pppp1ppp/2n5/2b1p3/4N3/8/PPPPPPPP/R1BQKBNR w KQkq - 0 1',
    solutionFrom: 'e4',
    solutionTo: 'c5',
    explanation: 'Capture the undefended Bishop on c5 with your Knight to gain material and disrupt Black.',
  },
  {
    id: 'p3',
    title: "Scholar's Mate Strike",
    difficulty: 'Beginner',
    fen: 'r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4',
    solutionFrom: 'h5',
    solutionTo: 'f7',
    explanation: 'The Queen and Bishop team up on f7! Move Queen to f7 for Checkmate.',
  },
  {
    id: 'p4',
    title: 'Smothered Mate Strike',
    difficulty: 'Intermediate',
    fen: '6rk/6pp/7N/8/8/8/6PP/6K1 w - - 0 1',
    solutionFrom: 'h6',
    solutionTo: 'f7',
    explanation: 'The Black King is boxed in by its own Rook and Pawns. Jump your Knight to f7 for a classic Smothered Checkmate!',
  },
  {
    id: 'p5',
    title: 'Arabian Mate Finale',
    difficulty: 'Master',
    fen: '7k/4R3/5N2/8/8/8/6PP/6K1 w - - 0 1',
    solutionFrom: 'e7',
    solutionTo: 'h7',
    explanation: 'Your Knight on f6 guards g8 and protects h7. Deliver Rook to h7 for a textbook Arabian Checkmate!',
  },
];
