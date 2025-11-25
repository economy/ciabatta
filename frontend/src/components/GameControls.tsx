interface GameControlsProps {
  onNewGame: () => void;
  onReset: () => void;
  disabled?: boolean;
}

export default function GameControls({
  onNewGame,
  onReset,
  disabled = false,
}: GameControlsProps) {
  return (
    <div className="flex gap-2">
      <button
        type="button"
        onClick={onNewGame}
        disabled={disabled}
        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        New Game
      </button>
      <button
        type="button"
        onClick={onReset}
        disabled={disabled}
        className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        Reset
      </button>
    </div>
  );
}

