interface DifficultySelectorProps {
  difficulty: number;
  onDifficultyChange: (difficulty: number) => void;
  disabled?: boolean;
}

export default function DifficultySelector({
  difficulty,
  onDifficultyChange,
  disabled = false,
}: DifficultySelectorProps) {
  const difficultyLevels = [
    { rating: 800, label: 'Beginner' },
    { rating: 1200, label: 'Novice' },
    { rating: 1600, label: 'Intermediate' },
    { rating: 2000, label: 'Advanced' },
    { rating: 2400, label: 'Expert' },
    { rating: 2800, label: 'Master' },
  ];

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
        Opponent Difficulty: {difficulty} ({difficultyLevels.find(l => l.rating === difficulty)?.label || 'Custom'})
      </label>
      <div className="grid grid-cols-3 gap-2">
        {difficultyLevels.map((level) => (
          <button
            key={level.rating}
            type="button"
            onClick={() => onDifficultyChange(level.rating)}
            disabled={disabled}
            className={`
              px-4 py-2 border-2 rounded-lg transition-all text-sm
              ${
                difficulty === level.rating
                  ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 font-semibold'
                  : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
              }
              ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
            `}
          >
            <div className="text-gray-900 dark:text-gray-100">{level.label}</div>
            <div className="text-xs text-gray-600 dark:text-gray-400">{level.rating}</div>
          </button>
        ))}
      </div>
      <input
        type="range"
        min="800"
        max="2800"
        step="100"
        value={difficulty}
        onChange={(e) => onDifficultyChange(Number(e.target.value))}
        disabled={disabled}
        className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer dark:bg-gray-700"
      />
    </div>
  );
}

