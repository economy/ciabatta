import { useState, useCallback } from 'react';
import { Chess } from 'chess.js';
import { gameApi } from '../services/api';
import type {
  GameState,
  OpeningName,
  Color,
  MoveFeedback,
} from '../types/game';

interface UseChessGameReturn {
  gameState: GameState | null;
  game: Chess | null;
  feedbacks: MoveFeedback[];
  isLoading: boolean;
  error: string | null;
  startGame: (opening: OpeningName, difficulty: number, color: Color) => Promise<void>;
  makeMove: (from: string, to: string) => Promise<void>;
  reset: () => void;
  isPlayerTurn: boolean;
}

export function useChessGame(): UseChessGameReturn {
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [game, setGame] = useState<Chess | null>(null);
  const [feedbacks, setFeedbacks] = useState<MoveFeedback[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const startGame = useCallback(
    async (opening: OpeningName, difficulty: number, color: Color) => {
      setIsLoading(true);
      setError(null);
      try {
        const state = await gameApi.startGame({ opening, difficulty, color });
        setGameState(state);
        setGame(new Chess(state.fen));
        setFeedbacks([]);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to start game');
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  const makeMove = useCallback(
    async (from: string, to: string) => {
      if (!gameState || !game || isLoading) return;

      setIsLoading(true);
      setError(null);

      try {
        // Validate move locally first
        const move = game.move({ from, to, promotion: 'q' });
        if (!move) {
          setError('Invalid move');
          setIsLoading(false);
          return;
        }

        // Submit move to backend
        const moveUci = `${from}${to}${move.promotion || ''}`;
        const moveResponse = await gameApi.makeMove({
          game_id: gameState.game_id,
          move: moveUci,
        });

        // Update local game state
        const updatedState = await gameApi.getGameState(gameState.game_id);
        setGameState(updatedState);
        setGame(new Chess(updatedState.fen));

        // Add feedback
        const feedback: MoveFeedback = {
          move: moveUci,
          feedback: moveResponse.feedback,
          is_theory: moveResponse.is_theory,
          position_evaluation: moveResponse.position_evaluation,
          timestamp: Date.now(),
        };
        setFeedbacks((prev) => [...prev, feedback]);

          // If game is not over, get opponent move
          if (!updatedState.is_game_over) {
            const opponentResponse = await gameApi.getOpponentMove({
              game_id: gameState.game_id,
            });

          const finalState = await gameApi.getGameState(gameState.game_id);
          setGameState(finalState);
          setGame(new Chess(finalState.fen));
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to make move');
        // Revert local game state on error
        if (gameState) {
          setGame(new Chess(gameState.fen));
        }
      } finally {
        setIsLoading(false);
      }
    },
    [gameState, game, isLoading]
  );

  const reset = useCallback(() => {
    setGameState(null);
    setGame(null);
    setFeedbacks([]);
    setError(null);
  }, []);

  const isPlayerTurn =
    gameState && game
      ? (game.turn() === 'w' && gameState.color === 'white') ||
        (game.turn() === 'b' && gameState.color === 'black')
      : false;

  return {
    gameState,
    game,
    feedbacks,
    isLoading,
    error,
    startGame,
    makeMove,
    reset,
    isPlayerTurn,
  };
}

