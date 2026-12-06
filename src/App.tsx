/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Chess, Square } from 'chess.js';
import { ChessSceneManager } from './three/ChessScene';
import { ChessCanvas } from './components/ChessCanvas';
import { TopHeader } from './components/TopHeader';
import { BottomDock } from './components/BottomDock';
import { MoveCoachCard } from './components/MoveCoachCard';
import { PromotionModal } from './components/PromotionModal';
import { GameOverModal } from './components/GameOverModal';
import { NewGameModal } from './components/NewGameModal';
import { AuthWelcomeModal } from './components/AuthWelcomeModal';
import { HomeHubModal } from './components/HomeHubModal';
import {
  AIDifficulty,
  BoardThemeId,
  CameraPreset,
  GameMode,
  MoveRecord,
  PlayerColor,
  TimeControl,
  MatchConfig,
  CriticalState,
  MoveHint,
  UserProfile,
  ChessPuzzle,
} from './chess/types';
import { getBestAIMove } from './chess/ai';
import { detectCriticalState, generateMoveHint } from './chess/hintsAndTension';
import {
  getActiveUser,
  incrementPuzzleSolved,
  recordMatchResult,
} from './chess/userStore';
import { CHESS_PUZZLES } from './chess/puzzles';
import { sounds } from './audio/soundEffects';
import { Puzzle, Lightbulb, ArrowRight, X, CheckCircle2, AlertCircle, Play, SlidersHorizontal } from 'lucide-react';

export default function App() {
  // Chess engine instance
  const chessRef = useRef<Chess>(new Chess());
  const sceneManagerRef = useRef<ChessSceneManager | null>(null);

  // Account & Auth State
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() => getActiveUser());
  const [isAuthModalOpen, setIsAuthModalOpen] = useState<boolean>(() => !getActiveUser());
  const [isHomeHubOpen, setIsHomeHubOpen] = useState<boolean>(false);

  // Interactive Tactical Puzzle State
  const [activePuzzle, setActivePuzzle] = useState<ChessPuzzle | null>(null);
  const activePuzzleRef = useRef<ChessPuzzle | null>(null);
  activePuzzleRef.current = activePuzzle;
  const [puzzleStatus, setPuzzleStatus] = useState<'playing' | 'solved' | 'wrong'>('playing');
  const [puzzleIndex, setPuzzleIndex] = useState<number>(0);

  // Match Configuration & Names
  const [gameMode, setGameMode] = useState<GameMode>('vs-ai');
  const [aiDifficulty, setAiDifficulty] = useState<AIDifficulty>('intermediate');
  const [playerSide, setPlayerSide] = useState<PlayerColor>('w');
  const [timeControl, setTimeControl] = useState<TimeControl>('none');
  const [whiteName, setWhiteName] = useState<string>(() => {
    const u = getActiveUser();
    return u && !u.isGuest ? u.displayName : 'Player (You)';
  });
  const [blackName, setBlackName] = useState<string>('Club Engine');
  const [theme, setTheme] = useState<BoardThemeId>('classical');
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('white');

  // Match State (Standby by default: does NOT start until user taps Play / Start)
  const [hasGameStarted, setHasGameStarted] = useState<boolean>(false);
  const hasGameStartedRef = useRef<boolean>(false);
  hasGameStartedRef.current = hasGameStarted;
  const [standbyAttention, setStandbyAttention] = useState<boolean>(false);
  const [currentTurn, setCurrentTurn] = useState<PlayerColor>('w');
  const [isCheck, setIsCheck] = useState<boolean>(false);
  const [isThinking, setIsThinking] = useState<boolean>(false);
  const [moves, setMoves] = useState<MoveRecord[]>([]);
  const [moveHistoryStack, setMoveHistoryStack] = useState<string[]>([]);
  const [redoStack, setRedoStack] = useState<string[]>([]);
  const [whiteCaptured, setWhiteCaptured] = useState<string[]>([]);
  const [blackCaptured, setBlackCaptured] = useState<string[]>([]);
  const [materialAdvantage, setMaterialAdvantage] = useState<number>(0);

  // Critical Tension Point State
  const [criticalState, setCriticalState] = useState<CriticalState>({
    isCritical: false,
    level: 'none',
    message: '',
  });
  const prevCriticalLevelRef = useRef<string>('none');

  // Interactive Coach & Opening Hints
  const [isCoachOpen, setIsCoachOpen] = useState<boolean>(true);
  const isCoachOpenRef = useRef<boolean>(true);
  isCoachOpenRef.current = isCoachOpen;
  const [currentHint, setCurrentHint] = useState<MoveHint | null>(null);
  const [selectedPieceType, setSelectedPieceType] = useState<string | null>(null);

  // Clocks
  const [whiteTime, setWhiteTime] = useState<number>(600);
  const [blackTime, setBlackTime] = useState<number>(600);
  const [isClockRunning, setIsClockRunning] = useState<boolean>(false);

  // Interaction & Camera Lock State
  const [isCameraLocked, setIsCameraLocked] = useState<boolean>(true);
  const [selectedSquare, setSelectedSquare] = useState<Square | null>(null);
  const [pendingPromotion, setPendingPromotion] = useState<{
    from: Square;
    to: Square;
  } | null>(null);

  // Modals & Winner State
  const [isNewGameModalOpen, setIsNewGameModalOpen] = useState<boolean>(false);
  const [gameOverState, setGameOverState] = useState<{
    isOpen: boolean;
    winner: PlayerColor | 'draw' | null;
    winnerName: string;
    reason: string;
  }>({
    isOpen: false,
    winner: null,
    winnerName: '',
    reason: '',
  });
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const matchRecordedRef = useRef<boolean>(false);
  const movesCountRef = useRef<number>(0);
  movesCountRef.current = moves.length;

  // Compute Material Advantage & Captured Pieces
  const updateCapturedPiecesAndAdvantage = useCallback(() => {
    const PIECE_VALS: Record<string, number> = { p: 1, n: 3, b: 3, r: 5, q: 9 };
    const initialCounts: Record<string, number> = { p: 8, n: 2, b: 2, r: 2, q: 1 };

    const board = chessRef.current.board();
    const currentCountsW: Record<string, number> = { p: 0, n: 0, b: 0, r: 0, q: 0 };
    const currentCountsB: Record<string, number> = { p: 0, n: 0, b: 0, r: 0, q: 0 };

    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const p = board[r][c];
        if (p && p.type !== 'k') {
          if (p.color === 'w') currentCountsW[p.type]++;
          else currentCountsB[p.type]++;
        }
      }
    }

    const whiteCaps: string[] = [];
    const blackCaps: string[] = [];
    let scoreW = 0;
    let scoreB = 0;

    for (const [type, count] of Object.entries(initialCounts)) {
      const lostByBlack = count - (currentCountsB[type] || 0);
      for (let i = 0; i < lostByBlack; i++) whiteCaps.push(type);

      const lostByWhite = count - (currentCountsW[type] || 0);
      for (let i = 0; i < lostByWhite; i++) blackCaps.push(type);

      scoreW += (currentCountsW[type] || 0) * (PIECE_VALS[type] || 0);
      scoreB += (currentCountsB[type] || 0) * (PIECE_VALS[type] || 0);
    }

    setWhiteCaptured(whiteCaps);
    setBlackCaptured(blackCaps);
    setMaterialAdvantage(scoreW - scoreB);
  }, []);

  // Update Move Hint (Skipped when Coach panel is closed so gameplay has zero lag)
  const updateHint = useCallback(async (selectedSq?: Square | null, force?: boolean) => {
    if (!force && !isCoachOpenRef.current) return;
    const chess = chessRef.current;
    if (chess.isGameOver()) {
      setCurrentHint(null);
      sceneManagerRef.current?.setHintMove(null, null);
      return;
    }

    try {
      const hint = await generateMoveHint(chess, selectedSq);
      if (!force && !isCoachOpenRef.current) return;
      setCurrentHint(hint);
      if (hint && sceneManagerRef.current) {
        sceneManagerRef.current.setHintMove(hint.from, hint.to);
      }
    } catch (e) {
      console.error('Hint generation error:', e);
    }
  }, []);

  // Persist finished match result to signed-in User ID profile
  const saveFinishedMatch = useCallback(
    (winner: PlayerColor | 'draw', winnerName: string) => {
      if (matchRecordedRef.current || activePuzzle) return;
      matchRecordedRef.current = true;
      if (!currentUser || currentUser.isGuest || gameMode === 'sandbox') return;

      const result: 'win' | 'loss' | 'draw' =
        winner === 'draw'
          ? 'draw'
          : gameMode === 'vs-ai'
          ? winner === playerSide
            ? 'win'
            : 'loss'
          : winner === 'w'
          ? 'win'
          : 'loss';

      const opponent =
        gameMode === 'vs-ai'
          ? playerSide === 'w'
            ? blackName
            : whiteName
          : blackName;

      const updated = recordMatchResult(currentUser, {
        opponent,
        winnerName,
        result,
        mode: gameMode,
        timeControl,
        movesCount: movesCountRef.current,
      });
      setCurrentUser(updated);
    },
    [activePuzzle, currentUser, gameMode, playerSide, whiteName, blackName, timeControl]
  );

  // Sync 3D scene highlights and check indicators, plus critical tension sound detection
  const syncSceneHighlights = useCallback(() => {
    if (!sceneManagerRef.current) return;
    const chess = chessRef.current;

    // Detect critical position tension
    const crit = detectCriticalState(chess);
    setCriticalState(crit);

    // Audio tension trigger: play specific tension sound when entering critical point!
    if (crit.isCritical && crit.level !== prevCriticalLevelRef.current) {
      if (crit.level === 'near-checkmate') {
        sounds.playTension();
        setTimeout(() => sounds.playHeartbeat(), 450);
      } else if (crit.level === 'critical') {
        sounds.playTension();
      } else if (crit.level === 'tense') {
        sounds.playCheck();
      }
    }
    prevCriticalLevelRef.current = crit.level;

    // 3D scene check highlight with critical pulse flag
    sceneManagerRef.current.setCheckSquare(crit.kingSquare || null, crit.isCritical);
  }, []);

  // Check Game Over
  const checkGameOver = useCallback(() => {
    const chess = chessRef.current;
    if (chess.isGameOver()) {
      setIsClockRunning(false);

      let winner: PlayerColor | 'draw' = 'draw';
      let reason = 'Game Drawn';

      if (chess.isCheckmate()) {
        winner = chess.turn() === 'w' ? 'b' : 'w';
        const nameOfWinner = winner === 'w' ? whiteName : blackName;
        reason = `Checkmate! ${nameOfWinner} (${winner === 'w' ? 'White' : 'Black'}) wins!`;
      } else if (chess.isStalemate()) {
        reason = 'Stalemate! Game ends in a draw.';
      } else if (chess.isThreefoldRepetition()) {
        reason = 'Draw by threefold repetition.';
      } else if (chess.isInsufficientMaterial()) {
        reason = 'Draw by insufficient material.';
      } else {
        reason = 'Draw by 50-move rule.';
      }

      const calculatedWinnerName =
        winner === 'w' ? whiteName : winner === 'b' ? blackName : 'Draw';

      saveFinishedMatch(winner, calculatedWinnerName);

      setGameOverState({
        isOpen: true,
        winner,
        winnerName: calculatedWinnerName,
        reason,
      });

      // Clear any remaining tension and hints
      setCriticalState({ isCritical: false, level: 'none', message: '' });
      sceneManagerRef.current?.setHintMove(null, null);
      return true;
    }
    return false;
  }, [whiteName, blackName, saveFinishedMatch]);

  // Timer interval
  useEffect(() => {
    if (!isClockRunning || timeControl === 'none' || activePuzzle) return;

    const timer = setInterval(() => {
      if (currentTurn === 'w') {
        setWhiteTime((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            setIsClockRunning(false);
            saveFinishedMatch('b', blackName);
            setGameOverState({
              isOpen: true,
              winner: 'b',
              winnerName: blackName,
              reason: `Time Out! ${blackName} (Black) wins on time.`,
            });
            sounds.playDefeat();
            return 0;
          }
          return prev - 1;
        });
      } else {
        setBlackTime((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            setIsClockRunning(false);
            saveFinishedMatch('w', whiteName);
            setGameOverState({
              isOpen: true,
              winner: 'w',
              winnerName: whiteName,
              reason: `Time Out! ${whiteName} (White) wins on time.`,
            });
            sounds.playVictory();
            return 0;
          }
          return prev - 1;
        });
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [isClockRunning, currentTurn, timeControl, activePuzzle, whiteName, blackName, saveFinishedMatch]);

  // Handle AI turn execution (Snappy ~120ms response + time-budgeted search)
  const executeAIMove = useCallback(async () => {
    const chess = chessRef.current;
    if (chess.isGameOver()) return;

    setIsThinking(true);

    // Brief yield before search so UI updates cleanly without lag
    await new Promise((resolve) => setTimeout(resolve, 120));

    try {
      const bestMove = await getBestAIMove(chess, aiDifficulty);
      if (bestMove && sceneManagerRef.current) {
        const from = bestMove.from;
        const to = bestMove.to;

        // Clear hints when piece moves
        sceneManagerRef.current.setHintMove(null, null);

        // Perform move on 3D scene
        sceneManagerRef.current.animateMove(from, to, () => {
          chess.move(bestMove);

          // Audio
          if (bestMove.captured) {
            sounds.playCapture();
          } else {
            sounds.playPlace();
          }

          if (chess.inCheck()) {
            sounds.playCheck();
          }

          // Record move
          const newRecord: MoveRecord = {
            from,
            to,
            piece: bestMove.piece,
            color: bestMove.color as PlayerColor,
            san: bestMove.san,
            captured: bestMove.captured,
            promotion: bestMove.promotion,
            timestamp: Date.now(),
          };

          setMoves((prev) => [...prev, newRecord]);
          setMoveHistoryStack((prev) => [...prev, chess.fen()]);
          setRedoStack([]);

          // Update highlights & clocks
          sceneManagerRef.current?.setLastMove(from, to);
          setCurrentTurn(chess.turn() as PlayerColor);
          setIsCheck(chess.inCheck());
          updateCapturedPiecesAndAdvantage();
          syncSceneHighlights();
          const isOver = checkGameOver();

          // Refresh hint for next player's turn if not game over
          if (!isOver) {
            updateHint();
          }

          // Add increment if Blitz 3+2 or Rapid 15+10
          if (timeControl === '3+2') setBlackTime((t) => t + 2);
          if (timeControl === '15+10') setBlackTime((t) => t + 10);
        });
      }
    } catch (err) {
      console.error('AI Move Error:', err);
    } finally {
      setIsThinking(false);
    }
  }, [
    aiDifficulty,
    timeControl,
    updateCapturedPiecesAndAdvantage,
    syncSceneHighlights,
    checkGameOver,
    updateHint,
  ]);

  // Execute Move
  const executeMove = useCallback(
    (from: Square, to: Square, promotionPiece?: 'q' | 'r' | 'b' | 'n') => {
      const chess = chessRef.current;
      const scene = sceneManagerRef.current;
      if (!scene) return;

      // Puzzle verification mode
      if (activePuzzle) {
        if (puzzleStatus === 'solved') return;
        const isCorrect =
          from === activePuzzle.solutionFrom && to === activePuzzle.solutionTo;

        if (!isCorrect) {
          sounds.playClick();
          setPuzzleStatus('wrong');
          setSelectedSquare(null);
          scene.setSelectedSquare(null, []);
          return;
        }

        const puzzleMove = chess.move({ from, to, promotion: promotionPiece || 'q' });
        if (!puzzleMove) return;

        scene.setHintMove(null, null);
        scene.setSelectedSquare(null, []);
        setSelectedSquare(null);
        setSelectedPieceType(null);

        scene.animateMove(from, to, () => {
          sounds.playVictory();
          scene.setLastMove(from, to);
          setCurrentTurn(chess.turn() as PlayerColor);
          setIsCheck(chess.inCheck());
          syncSceneHighlights();
          setPuzzleStatus('solved');
          if (currentUser) {
            const updated = incrementPuzzleSolved(currentUser);
            setCurrentUser(updated);
          }
        });
        return;
      }

      try {
        const moveAttempt = chess.move({
          from,
          to,
          promotion: promotionPiece || 'q',
        });

        if (!moveAttempt) return;

        // Clear hint indicators on move
        scene.setHintMove(null, null);
        setSelectedPieceType(null);

        // Animate in 3D scene
        scene.animateMove(from, to, () => {
          // Play sound
          if (moveAttempt.captured) {
            sounds.playCapture();
          } else {
            sounds.playPlace();
          }

          if (chess.inCheck()) {
            sounds.playCheck();
          }

          // Record move
          const newRecord: MoveRecord = {
            from,
            to,
            piece: moveAttempt.piece,
            color: moveAttempt.color as PlayerColor,
            san: moveAttempt.san,
            captured: moveAttempt.captured,
            promotion: moveAttempt.promotion,
            timestamp: Date.now(),
          };

          setMoves((prev) => [...prev, newRecord]);
          setMoveHistoryStack((prev) => [...prev, chess.fen()]);
          setRedoStack([]);

          // Turn on clocks if first move
          if (!isClockRunning && timeControl !== 'none') {
            setIsClockRunning(true);
          }

          // Add increment
          if (moveAttempt.color === 'w') {
            if (timeControl === '3+2') setWhiteTime((t) => t + 2);
            if (timeControl === '15+10') setWhiteTime((t) => t + 10);
          } else {
            if (timeControl === '3+2') setBlackTime((t) => t + 2);
            if (timeControl === '15+10') setBlackTime((t) => t + 10);
          }

          // Highlights & sync
          scene.setLastMove(from, to);
          setSelectedSquare(null);
          scene.setSelectedSquare(null, []);
          setCurrentTurn(chess.turn() as PlayerColor);
          setIsCheck(chess.inCheck());
          updateCapturedPiecesAndAdvantage();
          syncSceneHighlights();

          const isOver = checkGameOver();

          // If vs AI and game is still going, trigger AI move
          if (!isOver && gameMode === 'vs-ai' && chess.turn() !== playerSide) {
            executeAIMove();
          } else if (!isOver) {
            updateHint();
          }
        });
      } catch (err) {
        console.error('Invalid move:', err);
      }
    },
    [
      activePuzzle,
      puzzleStatus,
      currentUser,
      isClockRunning,
      timeControl,
      gameMode,
      playerSide,
      updateCapturedPiecesAndAdvantage,
      syncSceneHighlights,
      checkGameOver,
      executeAIMove,
      updateHint,
    ]
  );

  // Square Click Handler: Smooth, intuitive picking & teaching (blocked in standby until user taps Play)
  const handleSquareClick = useCallback(
    (clickedSquare: string) => {
      const chess = chessRef.current;
      const scene = sceneManagerRef.current;
      if (!scene || isThinking) return;

      if (!hasGameStartedRef.current && !activePuzzleRef.current) {
        sounds.playClick();
        setStandbyAttention(true);
        setTimeout(() => setStandbyAttention(false), 1100);
        return;
      }

      const sq = clickedSquare as Square;
      const pieceOnSquare = chess.get(sq);

      // If we already have a square selected
      if (selectedSquare) {
        if (selectedSquare === sq) {
          // Deselect
          setSelectedSquare(null);
          setSelectedPieceType(null);
          scene.setSelectedSquare(null, []);
          scene.setHintMove(null, null);
          sounds.playClick();
          return;
        }

        // Check if clickedSquare is a legal destination
        const legalMoves = chess.moves({ square: selectedSquare, verbose: true });
        const matchingMove = legalMoves.find((m) => m.to === sq);

        if (matchingMove) {
          // Check for pawn promotion
          const movingPiece = chess.get(selectedSquare);
          const isPawn = movingPiece && movingPiece.type === 'p';
          const isPromotionRank =
            (movingPiece?.color === 'w' && sq[1] === '8') ||
            (movingPiece?.color === 'b' && sq[1] === '1');

          if (isPawn && isPromotionRank) {
            setPendingPromotion({ from: selectedSquare, to: sq });
            return;
          }

          executeMove(selectedSquare, sq);
          return;
        }
      }

      // Check if user clicked their own piece
      if (pieceOnSquare) {
        // In vs-ai, player can only select their own side
        if (gameMode === 'vs-ai' && pieceOnSquare.color !== playerSide) {
          return;
        }
        // In pass-and-play, player can only select active turn's piece
        if (gameMode === 'pass-and-play' && pieceOnSquare.color !== currentTurn) {
          return;
        }

        // Legal moves for this piece
        const legalMoves = chess.moves({ square: sq, verbose: true });
        const destinations = legalMoves.map((m) => m.to);

        setSelectedSquare(sq);
        setSelectedPieceType(pieceOnSquare.type);
        scene.setSelectedSquare(sq, destinations);
        sounds.playLift();

        // Dynamically teach how this piece moves and recommend best target
        updateHint(sq);
      } else {
        // Clicked empty square with no valid selection
        setSelectedSquare(null);
        setSelectedPieceType(null);
        scene.setSelectedSquare(null, []);
        scene.setHintMove(null, null);
      }
    },
    [selectedSquare, isThinking, gameMode, playerSide, currentTurn, executeMove, updateHint]
  );

  // Scene Ready Callback (Keep board idle until user taps Play)
  const handleSceneReady = useCallback(
    (manager: ChessSceneManager) => {
      sceneManagerRef.current = manager;
      manager.syncBoard(chessRef.current.board());
      manager.setCameraPreset(cameraPreset);
      manager.setCameraLocked(isCameraLocked);
    },
    [cameraPreset, isCameraLocked]
  );

  // Camera Lock Toggle: locks 3D view so touches cleanly move pieces without camera drift
  const handleToggleCameraLock = useCallback(() => {
    setIsCameraLocked((prev) => {
      const next = !prev;
      sceneManagerRef.current?.setCameraLocked(next);
      sounds.playClick();
      return next;
    });
  }, []);

  // Camera Preset Change Handler
  const handleCameraPresetChange = useCallback((preset: CameraPreset) => {
    setCameraPreset(preset);
    if (preset === 'free') {
      setIsCameraLocked(false);
      sceneManagerRef.current?.setCameraLocked(false);
    } else {
      setIsCameraLocked(true);
      sceneManagerRef.current?.setCameraLocked(true);
    }
  }, []);

  // Start New Match Handler: Immediately functional and easy to play
  const handleStartGame = useCallback(
    (config: MatchConfig) => {
      sounds.playStart();
      setActivePuzzle(null);
      setPuzzleStatus('playing');
      setHasGameStarted(true);
      hasGameStartedRef.current = true;
      matchRecordedRef.current = false;

      chessRef.current = new Chess();
      const chess = chessRef.current;

      setGameMode(config.mode);
      setAiDifficulty(config.difficulty);
      setTimeControl(config.timeControl);
      setWhiteName(config.whiteName || 'White');
      setBlackName(config.blackName || 'Black');

      const resolvedSide: PlayerColor =
        config.side === 'random' ? (Math.random() < 0.5 ? 'w' : 'b') : config.side;
      setPlayerSide(resolvedSide);

      // Camera preset
      const initialCam: CameraPreset = resolvedSide === 'b' ? 'black' : 'white';
      setCameraPreset(initialCam);

      // Lock board in place so starting the game stops moving whole side
      setIsCameraLocked(true);

      // Reset state
      setMoves([]);
      setMoveHistoryStack([chess.fen()]);
      setRedoStack([]);
      setCurrentTurn('w');
      setIsCheck(false);
      setIsThinking(false);
      setSelectedSquare(null);
      setSelectedPieceType(null);
      setCriticalState({ isCritical: false, level: 'none', message: '' });
      prevCriticalLevelRef.current = 'none';
      setGameOverState({ isOpen: false, winner: null, winnerName: '', reason: '' });

      // Enable coach on demand or if Play Coach was picked
      const shouldCoach = config.openCoachOnStart ?? isCoachOpenRef.current;
      setIsCoachOpen(shouldCoach);

      // Clocks
      let initialSeconds = 600;
      if (config.timeControl === '3+2') initialSeconds = 180;
      if (config.timeControl === '5+0') initialSeconds = 300;
      if (config.timeControl === '10+0') initialSeconds = 600;
      if (config.timeControl === '15+10') initialSeconds = 900;
      setWhiteTime(initialSeconds);
      setBlackTime(initialSeconds);
      setIsClockRunning(false);

      // Sync 3D scene
      if (sceneManagerRef.current) {
        sceneManagerRef.current.setCameraLocked(true);
        sceneManagerRef.current.syncBoard(chess.board());
        sceneManagerRef.current.setSelectedSquare(null, []);
        sceneManagerRef.current.setLastMove(null, null);
        sceneManagerRef.current.setCheckSquare(null);
        sceneManagerRef.current.setHintMove(null, null);
        sceneManagerRef.current.setCameraPreset(initialCam);
      }

      updateCapturedPiecesAndAdvantage();

      if (shouldCoach && (resolvedSide === 'w' || config.mode !== 'vs-ai')) {
        updateHint(null, true);
      }

      // If player picked Black and game is vs AI, AI makes the first move quickly
      if (config.mode === 'vs-ai' && resolvedSide === 'b') {
        setTimeout(() => {
          executeAIMove();
        }, 150);
      }
    },
    [updateCapturedPiecesAndAdvantage, executeAIMove, updateHint]
  );

  // RESET KEY HANDLER: Instantly reset board and game
  const handleResetGame = useCallback(() => {
    sounds.playPlace();
    setActivePuzzle(null);
    setPuzzleStatus('playing');
    matchRecordedRef.current = false;
    chessRef.current = new Chess();
    const chess = chessRef.current;

    setIsCameraLocked(true);
    setMoves([]);
    setMoveHistoryStack([chess.fen()]);
    setRedoStack([]);
    setCurrentTurn('w');
    setIsCheck(false);
    setIsThinking(false);
    setSelectedSquare(null);
    setSelectedPieceType(null);
    setCriticalState({ isCritical: false, level: 'none', message: '' });
    prevCriticalLevelRef.current = 'none';
    setGameOverState({ isOpen: false, winner: null, winnerName: '', reason: '' });

    // Reset clocks
    let initialSeconds = 600;
    if (timeControl === '3+2') initialSeconds = 180;
    if (timeControl === '5+0') initialSeconds = 300;
    if (timeControl === '10+0') initialSeconds = 600;
    if (timeControl === '15+10') initialSeconds = 900;
    setWhiteTime(initialSeconds);
    setBlackTime(initialSeconds);
    setIsClockRunning(false);

    // Sync 3D scene
    if (sceneManagerRef.current) {
      sceneManagerRef.current.setCameraLocked(true);
      sceneManagerRef.current.syncBoard(chess.board());
      sceneManagerRef.current.setSelectedSquare(null, []);
      sceneManagerRef.current.setLastMove(null, null);
      sceneManagerRef.current.setCheckSquare(null);
      sceneManagerRef.current.setHintMove(null, null);
    }

    updateCapturedPiecesAndAdvantage();
    if (hasGameStartedRef.current && isCoachOpenRef.current) {
      updateHint();
    }

    // If player is Black in vs-ai mode and game has started, trigger AI first move
    if (hasGameStartedRef.current && gameMode === 'vs-ai' && playerSide === 'b') {
      setTimeout(() => {
        executeAIMove();
      }, 150);
    }
  }, [timeControl, gameMode, playerSide, updateCapturedPiecesAndAdvantage, executeAIMove, updateHint]);

  // Quick Play Handler: Starts the game right when user taps Play
  const handleQuickPlay = useCallback(() => {
    handleStartGame({
      mode: gameMode,
      timeControl,
      side: playerSide,
      difficulty: aiDifficulty,
      whiteName,
      blackName,
      openCoachOnStart: isCoachOpenRef.current,
    });
  }, [handleStartGame, gameMode, timeControl, playerSide, aiDifficulty, whiteName, blackName]);

  // Undo Move
  const handleUndo = useCallback(() => {
    const chess = chessRef.current;
    if (moves.length === 0 || isThinking) return;

    const undoCount = gameMode === 'vs-ai' && moves.length >= 2 ? 2 : 1;

    for (let i = 0; i < undoCount; i++) {
      chess.undo();
    }

    const newMoves = moves.slice(0, moves.length - undoCount);
    setMoves(newMoves);
    setMoveHistoryStack((prev) => prev.slice(0, prev.length - undoCount));
    setCurrentTurn(chess.turn() as PlayerColor);
    setIsCheck(chess.inCheck());
    setSelectedSquare(null);
    setSelectedPieceType(null);

    // Sync 3D scene
    if (sceneManagerRef.current) {
      sceneManagerRef.current.syncBoard(chess.board());
      sceneManagerRef.current.setSelectedSquare(null, []);
      sceneManagerRef.current.setHintMove(null, null);
      if (newMoves.length > 0) {
        const last = newMoves[newMoves.length - 1];
        sceneManagerRef.current.setLastMove(last.from, last.to);
      } else {
        sceneManagerRef.current.setLastMove(null, null);
      }
    }

    updateCapturedPiecesAndAdvantage();
    syncSceneHighlights();
    updateHint();
  }, [moves, isThinking, gameMode, updateCapturedPiecesAndAdvantage, syncSceneHighlights, updateHint]);

  // Flip Board
  const handleFlipBoard = useCallback(() => {
    setCameraPreset((prev) => (prev === 'white' ? 'black' : 'white'));
  }, []);

  // Start Interactive Tactical Puzzle on the 3D Board
  const loadPuzzleAtIndex = useCallback(
    (idx: number) => {
      const targetIdx = ((idx % CHESS_PUZZLES.length) + CHESS_PUZZLES.length) % CHESS_PUZZLES.length;
      const puzzle = CHESS_PUZZLES[targetIdx];
      setPuzzleIndex(targetIdx);
      setActivePuzzle(puzzle);
      activePuzzleRef.current = puzzle;
      setHasGameStarted(true);
      hasGameStartedRef.current = true;
      setPuzzleStatus('playing');
      setIsCoachOpen(false);
      setIsHomeHubOpen(false);
      setGameOverState({ isOpen: false, winner: null, winnerName: '', reason: '' });
      setIsClockRunning(false);
      setIsThinking(false);
      setGameMode('sandbox');
      setPlayerSide('w');

      chessRef.current = new Chess(puzzle.fen);
      const chess = chessRef.current;
      setMoves([]);
      setCurrentTurn(chess.turn() as PlayerColor);
      setIsCheck(chess.inCheck());
      setSelectedSquare(null);
      setSelectedPieceType(null);
      setCriticalState({ isCritical: false, level: 'none', message: '' });

      if (sceneManagerRef.current) {
        sceneManagerRef.current.setCameraLocked(true);
        sceneManagerRef.current.syncBoard(chess.board());
        sceneManagerRef.current.setSelectedSquare(null, []);
        sceneManagerRef.current.setLastMove(null, null);
        sceneManagerRef.current.setCheckSquare(null);
        sceneManagerRef.current.setHintMove(null, null);
        sceneManagerRef.current.setCameraPreset('white');
      }
      updateCapturedPiecesAndAdvantage();
      sounds.playStart();
    },
    [updateCapturedPiecesAndAdvantage]
  );

  // Auth callback from AuthWelcomeModal
  const handleAuthenticated = useCallback(
    (user: UserProfile, _isReturning: boolean) => {
      setCurrentUser(user);
      setIsAuthModalOpen(false);
      if (!user.isGuest) {
        setWhiteName(user.displayName);
        setIsHomeHubOpen(true);
      } else {
        setWhiteName('Guest Player');
      }
    },
    []
  );

  // Resign
  const handleResign = useCallback(() => {
    setIsClockRunning(false);
    const winner: PlayerColor = currentTurn === 'w' ? 'b' : 'w';
    const nameOfWinner = winner === 'w' ? whiteName : blackName;
    const nameOfResigner = currentTurn === 'w' ? whiteName : blackName;

    saveFinishedMatch(winner, nameOfWinner);

    setGameOverState({
      isOpen: true,
      winner,
      winnerName: nameOfWinner,
      reason: `${nameOfResigner} resigned. ${nameOfWinner} (${winner === 'w' ? 'White' : 'Black'}) wins!`,
    });
    sounds.playDefeat();
  }, [currentTurn, whiteName, blackName, saveFinishedMatch]);

  // Toggle Mute
  const handleToggleMute = useCallback(() => {
    const muted = sounds.toggleMute();
    setIsMuted(muted);
  }, []);

  // Toggle Move Coach / Request Immediate Tactical Hint
  const handleToggleCoach = useCallback(() => {
    if (!isCoachOpen) {
      setIsCoachOpen(true);
      sounds.playHint();
      updateHint(selectedSquare, true);
    } else {
      setIsCoachOpen(false);
      sounds.playClick();
      sceneManagerRef.current?.setHintMove(null, null);
    }
  }, [isCoachOpen, selectedSquare, updateHint]);

  // Request Hint action
  const handleRequestHint = useCallback(() => {
    setIsCoachOpen(true);
    sounds.playHint();
    updateHint(selectedSquare, true);
  }, [selectedSquare, updateHint]);

  // GLOBAL KEYBOARD SHORTCUTS: S (Start), R (Reset), H (Hint/Coach), U (Undo), F (Flip), M (Mute), 1-5 (Camera)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore if user is currently typing in an input field
      const target = e.target as HTMLElement;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) {
        return;
      }

      const key = e.key.toLowerCase();

      // Start Key: 's' -> open new game setup
      if (key === 's') {
        e.preventDefault();
        sounds.playClick();
        setIsNewGameModalOpen(true);
      }
      // Reset Key: 'r' -> instantly reset game board
      else if (key === 'r') {
        e.preventDefault();
        handleResetGame();
      }
      // Hint / Coach Key: 'h' -> toggle coach guidance & opening hint
      else if (key === 'h') {
        e.preventDefault();
        handleToggleCoach();
      }
      // Undo Key: 'u' or Ctrl+Z
      else if (key === 'u' || (e.ctrlKey && key === 'z')) {
        e.preventDefault();
        handleUndo();
      }
      // Flip Board: 'f'
      else if (key === 'f') {
        e.preventDefault();
        sounds.playClick();
        handleFlipBoard();
      }
      // Mute Key: 'm'
      else if (key === 'm') {
        e.preventDefault();
        handleToggleMute();
      }
      // Camera Lock Key: 'l' -> toggle board fixed vs free 3D rotate
      else if (key === 'l') {
        e.preventDefault();
        handleToggleCameraLock();
      }
      // Camera Presets: 1 to 5
      else if (e.key === '1') handleCameraPresetChange('white');
      else if (e.key === '2') handleCameraPresetChange('black');
      else if (e.key === '3') handleCameraPresetChange('top-down');
      else if (e.key === '4') handleCameraPresetChange('cinematic');
      else if (e.key === '5') handleCameraPresetChange('free');
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    handleResetGame,
    handleUndo,
    handleFlipBoard,
    handleToggleMute,
    handleToggleCoach,
    handleToggleCameraLock,
    handleCameraPresetChange,
  ]);

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-neutral-950 select-none">
      {/* Critical Tension Viewport Vignette (Suspense builder when King is under threat!) */}
      {criticalState.isCritical && !gameOverState.isOpen && (
        <div
          className={`pointer-events-none fixed inset-0 z-10 transition-all duration-300 ${
            criticalState.level === 'near-checkmate'
              ? 'ring-8 ring-inset ring-red-600/50 shadow-[inset_0_0_80px_rgba(239,68,68,0.35)] animate-pulse'
              : 'ring-4 ring-inset ring-amber-500/40 shadow-[inset_0_0_50px_rgba(245,158,11,0.25)]'
          }`}
        />
      )}

      {/* 3D WebGL Canvas */}
      <ChessCanvas
        onSceneReady={handleSceneReady}
        onSquareClick={handleSquareClick}
        theme={theme}
        cameraPreset={cameraPreset}
      />

      {/* Top Header Status, Clocks, Critical Tension Alert Banner, Start & Reset Keys, Board Lock */}
      <TopHeader
        currentTurn={currentTurn}
        isCheck={isCheck}
        isThinking={isThinking}
        gameMode={gameMode}
        whiteTime={whiteTime}
        blackTime={blackTime}
        timeControl={timeControl}
        whiteCaptured={whiteCaptured}
        blackCaptured={blackCaptured}
        whiteAdvantage={materialAdvantage}
        whiteName={whiteName}
        blackName={blackName}
        winner={gameOverState.winner}
        winnerName={gameOverState.winnerName}
        winReason={gameOverState.reason}
        criticalState={criticalState}
        isCoachOpen={isCoachOpen}
        onToggleCoach={handleToggleCoach}
        isCameraLocked={isCameraLocked}
        onToggleCameraLock={handleToggleCameraLock}
        isMuted={isMuted}
        onToggleMute={handleToggleMute}
        onNewGameClick={() => {
          sounds.playClick();
          setIsNewGameModalOpen(true);
        }}
        onResetGameClick={handleResetGame}
        currentUser={currentUser}
        onOpenUserHub={() => {
          sounds.playClick();
          setIsHomeHubOpen(true);
        }}
        onOpenLogin={() => {
          sounds.playClick();
          setIsAuthModalOpen(true);
        }}
        hasGameStarted={hasGameStarted || !!activePuzzle}
      />

      {/* Standby Tap-to-Play Bar (Shown before Play/Start is tapped so game never starts in advance) */}
      {!hasGameStarted &&
        !activePuzzle &&
        !isAuthModalOpen &&
        !isHomeHubOpen &&
        !isNewGameModalOpen &&
        !gameOverState.isOpen && (
          <div className="fixed top-20 left-1/2 -translate-x-1/2 z-20 pointer-events-auto">
            <div
              className={`flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-[#302e2b]/95 border shadow-2xl transition-transform duration-200 ${
                standbyAttention
                  ? 'border-[#81b64c] ring-4 ring-[#81b64c]/40 scale-105'
                  : 'border-white/15'
              }`}
            >
              <span className="text-xs sm:text-sm font-semibold text-neutral-200 whitespace-nowrap">
                {standbyAttention ? 'Tap Play to start moving pieces' : 'Board Ready'}
              </span>

              <button
                type="button"
                onClick={handleQuickPlay}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#81b64c] hover:bg-[#93c85c] text-white font-black text-xs sm:text-sm shadow-lg transition cursor-pointer whitespace-nowrap"
              >
                <Play className="w-4 h-4 fill-white" />
                <span>Play</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  sounds.playClick();
                  setIsNewGameModalOpen(true);
                }}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#262421] hover:bg-[#3d3a36] border border-white/15 text-neutral-200 font-semibold text-xs transition cursor-pointer whitespace-nowrap"
                title="Choose Time Control & Mode"
              >
                <SlidersHorizontal className="w-3.5 h-3.5 text-neutral-300" />
                <span className="hidden sm:inline">Options</span>
              </button>
            </div>
          </div>
        )}

      {/* Interactive Puzzle Prompt Overlay */}
      {activePuzzle && (
        <div className="fixed top-20 left-4 z-20 w-72 sm:w-80 bg-[#302e2b]/95 border border-[#81b64c]/60 rounded-2xl p-4 shadow-2xl text-neutral-100 flex flex-col gap-2.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Puzzle className="w-4 h-4 text-[#a3d160]" />
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#a3d160]">
                {activePuzzle.difficulty} Puzzle
              </span>
            </div>
            <button
              type="button"
              onClick={handleResetGame}
              className="p-1 rounded-lg text-neutral-400 hover:text-white hover:bg-white/10 cursor-pointer"
              title="Exit Puzzle"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <h4 className="font-bold text-sm text-white">{activePuzzle.title}</h4>

          {puzzleStatus === 'solved' ? (
            <div className="p-2.5 rounded-xl bg-[#81b64c]/20 border border-[#81b64c]/50 text-xs text-[#d6f5b0] flex flex-col gap-2">
              <div className="flex items-center gap-1.5 font-bold">
                <CheckCircle2 className="w-4 h-4 text-[#81b64c]" />
                <span>Solved! Brilliant tactic!</span>
              </div>
              <p className="text-neutral-200 leading-relaxed">{activePuzzle.explanation}</p>
              <button
                type="button"
                onClick={() => loadPuzzleAtIndex(puzzleIndex + 1)}
                className="w-full py-2 rounded-lg bg-[#81b64c] hover:bg-[#93c85c] text-white font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <span>Next Puzzle</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <>
              {puzzleStatus === 'wrong' ? (
                <div className="p-2 rounded-lg bg-red-950/60 border border-red-500/40 text-xs text-red-200 flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                  <span>Not the best move — try again!</span>
                </div>
              ) : (
                <p className="text-xs text-neutral-300">
                  White to move. Tap a piece on the 3D board to find the winning move.
                </p>
              )}
              <button
                type="button"
                onClick={() => {
                  sounds.playHint();
                  sceneManagerRef.current?.setHintMove(
                    activePuzzle.solutionFrom,
                    activePuzzle.solutionTo
                  );
                }}
                className="self-start flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#262421] hover:bg-[#383531] border border-white/10 text-xs font-semibold text-[#a3d160] cursor-pointer"
              >
                <Lightbulb className="w-3.5 h-3.5" />
                <span>Show Hint</span>
              </button>
            </>
          )}
        </div>
      )}

      {/* Interactive Move Coach Card & Opening Advice (Only shown after Play/Start is tapped) */}
      <MoveCoachCard
        currentHint={currentHint}
        selectedPieceType={selectedPieceType}
        selectedSquare={selectedSquare}
        currentTurn={currentTurn}
        movesCount={moves.length}
        isOpen={hasGameStarted && isCoachOpen && !gameOverState.isOpen && !activePuzzle}
        onClose={() => {
          setIsCoachOpen(false);
          sceneManagerRef.current?.setHintMove(null, null);
        }}
        onRequestHint={handleRequestHint}
      />

      {/* Collapsible Bottom Control Dock */}
      <BottomDock
        theme={theme}
        onThemeChange={(newTheme) => setTheme(newTheme)}
        cameraPreset={cameraPreset}
        onCameraPresetChange={handleCameraPresetChange}
        isCameraLocked={isCameraLocked}
        onToggleCameraLock={handleToggleCameraLock}
        gameMode={gameMode}
        onGameModeChange={(mode) => setGameMode(mode)}
        aiDifficulty={aiDifficulty}
        onDifficultyChange={(diff) => setAiDifficulty(diff)}
        canUndo={moves.length > 0 && !isThinking && !activePuzzle}
        canRedo={redoStack.length > 0}
        onUndo={handleUndo}
        onRedo={() => {}}
        onFlipBoard={handleFlipBoard}
        onResign={handleResign}
        onStartNewMatch={() => setIsNewGameModalOpen(true)}
        onResetMatch={handleResetGame}
        onToggleCoach={handleToggleCoach}
        isCoachOpen={isCoachOpen}
        moves={moves}
        currentFen={chessRef.current.fen()}
      />

      {/* Pawn Promotion Modal */}
      {pendingPromotion && (
        <PromotionModal
          color={currentTurn}
          onSelect={(piece) => {
            executeMove(pendingPromotion.from, pendingPromotion.to, piece);
            setPendingPromotion(null);
          }}
        />
      )}

      {/* Game Over Modal (Shows the Name of Winner!) */}
      {gameOverState.isOpen && (
        <GameOverModal
          winner={gameOverState.winner}
          winnerName={gameOverState.winnerName}
          reason={gameOverState.reason}
          gameMode={gameMode}
          playerSide={playerSide}
          movesCount={moves.length}
          onRematch={handleResetGame}
          onClose={() => setGameOverState((prev) => ({ ...prev, isOpen: false }))}
        />
      )}

      {/* New Game Config Modal (Start Match Dialog) */}
      <NewGameModal
        isOpen={isNewGameModalOpen}
        onClose={() => setIsNewGameModalOpen(false)}
        onStartGame={handleStartGame}
        currentMode={gameMode}
        currentDifficulty={aiDifficulty}
        defaultWhiteName={whiteName}
        defaultBlackName={blackName}
        activeUserName={currentUser && !currentUser.isGuest ? currentUser.displayName : undefined}
      />

      {/* First-Time Welcome / Returning Login User ID Popup */}
      <AuthWelcomeModal
        isOpen={isAuthModalOpen}
        onAuthenticated={handleAuthenticated}
        allowClose={!!currentUser}
        onClose={() => setIsAuthModalOpen(false)}
      />

      {/* Player Home Hub Modal (Ratings, Puzzles, Game History, Play) */}
      {currentUser && (
        <HomeHubModal
          isOpen={isHomeHubOpen}
          user={currentUser}
          onClose={() => setIsHomeHubOpen(false)}
          onOpenNewGame={() => {
            setIsHomeHubOpen(false);
            setIsNewGameModalOpen(true);
          }}
          onStartPuzzle={() => loadPuzzleAtIndex(puzzleIndex)}
          onStartFriendMatch={() => {
            setIsHomeHubOpen(false);
            handleStartGame({
              mode: 'pass-and-play',
              timeControl: '5+0',
              side: 'w',
              difficulty: aiDifficulty,
              whiteName: currentUser.displayName,
              blackName: 'Friend (Black)',
            });
          }}
          onSwitchAccount={() => {
            setIsHomeHubOpen(false);
            setIsAuthModalOpen(true);
          }}
        />
      )}
    </div>
  );
}
