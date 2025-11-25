import type { OpeningName } from '../types/game';

interface OpeningSelectorProps {
  selectedOpening: OpeningName | null;
  onSelect: (opening: OpeningName) => void;
  disabled?: boolean;
}

export default function OpeningSelector({
  selectedOpening,
  onSelect,
  disabled = false,
}: OpeningSelectorProps) {
  const openings: { value: OpeningName; label: string; description: string }[] = [
    {
      value: 'vienna_game',
      label: 'Vienna Game',
      description: '1.e4 e5 2.Nc3 - A flexible opening for White',
    },
    {
      value: 'caro_kann',
      label: 'Caro-Kann Defense',
      description: '1.e4 c6 2.d4 d5 - A solid defense for Black',
    },
  ];

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
        Select Opening
      </label>
      <div className="grid grid-cols-1 gap-2">
        {openings.map((opening) => (
          <button
            key={opening.value}
            type="button"
            onClick={() => onSelect(opening.value)}
            disabled={disabled}
            className={`
              p-4 text-left border-2 rounded-lg transition-all
              ${
                selectedOpening === opening.value
                  ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                  : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
              }
              ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
            `}
          >
            <div className="font-semibold text-gray-900 dark:text-gray-100">
              {opening.label}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">
              {opening.description}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

