import { useState } from 'react';
import ChessBoard from './components/ChessBoard';
import OpeningSelector from './components/OpeningSelector';
import DifficultySelector from './components/DifficultySelector';
import FeedbackPanel from './components/FeedbackPanel';
import GameControls from './components/GameControls';
import { useChessGame } from './hooks/useChessGame';
import type { OpeningName, Color } from './types/game';

function App() {
  const [selectedOpening, setSelectedOpening] = useState<OpeningName | null>(null);
  const [difficulty, setDifficulty] = useState(1600);
  const [selectedColor, setSelectedColor] = useState<Color>('white');
  const [showGame, setShowGame] = useState(false);

  const {
    gameState,
    game,
    feedbacks,
    isLoading,
    error,
    startGame,
    makeMove,
    reset,
    isPlayerTurn,
  } = useChessGame();

  const handleStartGame = async () => {
    if (!selectedOpening) return;
    await startGame(selectedOpening, difficulty, selectedColor);
    setShowGame(true);
  };

  const handleNewGame = () => {
    reset();
    setShowGame(false);
    setSelectedOpening(null);
  };

  const handleReset = () => {
    reset();
    if (gameState && selectedOpening) {
      startGame(selectedOpening, difficulty, selectedColor);
    }
  };

  const handleMove = async (move: { from: string; to: string; promotion?: string }) => {
    if (!isPlayerTurn || isLoading) return;
    await makeMove(move.from, move.to);
  };

  const boardOrientation = gameState?.color === 'white' ? 'white' : 'black';

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900">
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-center mb-8 text-gray-900 dark:text-gray-100">
          Chess Opening Practice
        </h1>

        {error && (
          <div className="mb-4 p-4 bg-red-100 dark:bg-red-900/20 border border-red-400 dark:border-red-800 text-red-700 dark:text-red-300 rounded-lg">
            {error}
          </div>
        )}

        {!showGame ? (
          <div className="max-w-2xl mx-auto space-y-6">
            <OpeningSelector
              selectedOpening={selectedOpening}
              onSelect={setSelectedOpening}
            />

            <DifficultySelector
              difficulty={difficulty}
              onDifficultyChange={setDifficulty}
            />

            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                Play as
              </label>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedColor('white')}
                  className={`flex-1 px-4 py-2 border-2 rounded-lg ${
                    selectedColor === 'white'
                      ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                      : 'border-gray-200 dark:border-gray-700'
                  }`}
                >
                  White
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedColor('black')}
                  className={`flex-1 px-4 py-2 border-2 rounded-lg ${
                    selectedColor === 'black'
                      ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                      : 'border-gray-200 dark:border-gray-700'
                  }`}
                >
                  Black
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={handleStartGame}
              disabled={!selectedOpening || isLoading}
              className="w-full px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-semibold"
            >
              {isLoading ? 'Starting...' : 'Start Game'}
            </button>
          </div>
        ) : (
          <div className="max-w-4xl mx-auto">
            <div className="mb-4">
              <GameControls
                onNewGame={handleNewGame}
                onReset={handleReset}
                disabled={isLoading}
              />
            </div>

            {game && (
              <div className="mb-4 flex justify-center">
                <ChessBoard
                  position={game.fen()}
                  onMove={handleMove}
                  boardOrientation={boardOrientation}
                  arePiecesDraggable={isPlayerTurn && !isLoading}
                />
              </div>
            )}

            {gameState?.is_game_over && (
              <div className="mt-4 p-4 bg-yellow-100 dark:bg-yellow-900/20 border border-yellow-400 dark:border-yellow-800 text-yellow-700 dark:text-yellow-300 rounded-lg">
                Game Over: {gameState.result}
              </div>
            )}

            {isLoading && (
              <div className="mt-4 text-center text-gray-600 dark:text-gray-400">
                Processing move...
              </div>
            )}

            <FeedbackPanel 
              feedbacks={feedbacks} 
              fen={game?.fen() || ''} 
              moveHistory={gameState?.move_history || []}
              playerColor={gameState?.color || 'white'}
            />
          </div>
        )}
      </div>
    </div>
  );
}

export default App;

