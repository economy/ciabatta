import { Chess } from 'chess.js';
import ReactMarkdown from 'react-markdown';
import type { MoveFeedback } from '../types/game';

interface FeedbackPanelProps {
  feedbacks: MoveFeedback[];
  fen: string;
  moveHistory: string[];
  playerColor: 'white' | 'black';
}

function preprocessFeedback(text: string): string {
  // Convert LaTeX-style chess notation to plain text with better formatting
  // e.g., $2.\text{Nc3}$ becomes 2.Nc3
  // e.g., `...\text{d5}` becomes ...d5
  let processed = text
    // Remove LaTeX text commands
    .replace(/\\text\{([^}]+)\}/g, '$1')
    // Convert $...$ to plain text (chess notation)
    .replace(/\$([^$]+)\$/g, '$1')
    // Clean up any remaining LaTeX artifacts
    .replace(/\\/g, '');
  
  return processed;
}

function convertUciToStandardNotation(uciMove: string, currentFen: string, moveHistory: string[]): string {
  try {
    // Check if the move is already in moveHistory
    const moveIndex = moveHistory.findIndex(m => m === uciMove);
    const movesToReplay = moveIndex >= 0 ? moveIndex : moveHistory.length;
    
    // Rebuild the position from scratch by replaying moves up to (but not including) this move
    const game = new Chess();
    
    // Replay all moves before the one we're converting
    for (let i = 0; i < movesToReplay; i++) {
      const moveUci = moveHistory[i];
      const moveObj = game.move({
        from: moveUci.slice(0, 2),
        to: moveUci.slice(2, 4),
        promotion: moveUci.slice(4) || undefined,
      });
      if (!moveObj) {
        throw new Error(`Failed to replay move ${i}: ${moveUci}`);
      }
    }
    
    // Now make the move we're converting to get its SAN notation
    const move = game.move({ 
      from: uciMove.slice(0, 2), 
      to: uciMove.slice(2, 4), 
      promotion: uciMove.slice(4) || undefined 
    });
    
    if (move && move.san) {
      return move.san;
    }
    throw new Error('Move returned no SAN');
  } catch (e) {
    console.error('Failed to convert UCI to SAN:', {
      uciMove,
      currentFen,
      moveHistory,
      error: e
    });
    
    // Fallback: determine piece type from position before the move
    try {
      const gameBefore = new Chess(currentFen);
      const fromSquare = uciMove.slice(0, 2);
      const toSquare = uciMove.slice(2, 4);
      
      // Undo to get position before this move
      if (gameBefore.history().length > 0) {
        gameBefore.undo();
        const piece = gameBefore.get(fromSquare);
        
        if (piece) {
          const pieceMap: Record<string, string> = {
            'p': '', 'n': 'N', 'b': 'B', 'r': 'R', 'q': 'Q', 'k': 'K'
          };
          const pieceLetter = pieceMap[piece.type] || '';
          const result = pieceLetter + toSquare;
          console.log('Using fallback conversion:', { uciMove, fromSquare, toSquare, piece: piece.type, result });
          return result;
        } else {
          console.warn('No piece found at source square after undo:', fromSquare);
        }
      } else {
        // Starting position - check what piece should be there
        const piece = gameBefore.get(fromSquare);
        if (piece) {
          const pieceMap: Record<string, string> = {
            'p': '', 'n': 'N', 'b': 'B', 'r': 'R', 'q': 'Q', 'k': 'K'
          };
          const pieceLetter = pieceMap[piece.type] || '';
          return pieceLetter + toSquare;
        }
      }
    } catch (fallbackError) {
      console.error('Fallback also failed:', fallbackError);
    }
    
    // Final fallback: just return destination square
    return uciMove.slice(2, 4);
  }
}

export default function FeedbackPanel({ feedbacks, fen, moveHistory, playerColor }: FeedbackPanelProps) {
  if (feedbacks.length === 0) {
    return (
      <div className="mt-6 p-4 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
        <p className="text-gray-500 dark:text-gray-400 text-center">
          Make a move to see coaching feedback
        </p>
      </div>
    );
  }

  const latestFeedback = feedbacks[feedbacks.length - 1];
  
  // Convert UCI move to standard notation
  // Ensure the move is in moveHistory for proper conversion
  const moveHistoryWithCurrent = moveHistory.includes(latestFeedback.move) 
    ? moveHistory 
    : [...moveHistory, latestFeedback.move];
  
  let standardNotation = convertUciToStandardNotation(latestFeedback.move, fen, moveHistoryWithCurrent);
  
  // Determine whose move this was by checking the position before the move
  let isBlackMove: boolean;
  let moveNumber: number;
  
  try {
    const game = new Chess(fen);
    // Undo the last move to get the position before this move
    if (game.history().length > 0) {
      game.undo();
      // After undoing, check whose turn it is - that's who made the move we're displaying
      isBlackMove = game.turn() === 'b';
    } else {
      // If no moves to undo, this is the starting position
      // First move is always white
      isBlackMove = false;
    }
    
    // Calculate move number based on total moves
    // White moves: positions 1, 3, 5... → moves 1, 2, 3...
    // Black moves: positions 2, 4, 6... → moves 1, 2, 3...
    const totalMoves = moveHistory.length;
    if (isBlackMove) {
      // Black move: position 2 → move 1, position 4 → move 2
      moveNumber = Math.floor(totalMoves / 2);
    } else {
      // White move: position 1 → move 1, position 3 → move 2
      moveNumber = Math.ceil(totalMoves / 2);
    }
  } catch (e) {
    // Fallback: use moveHistory length
    const totalMoves = moveHistory.length;
    isBlackMove = totalMoves % 2 === 0;
    moveNumber = isBlackMove 
      ? Math.floor(totalMoves / 2)
      : Math.ceil(totalMoves / 2);
  }
  
  const movePrefix = isBlackMove ? `${moveNumber}...` : `${moveNumber}.`;
  const formattedMove = `${movePrefix}${standardNotation}`;

  return (
    <div className="mt-6 max-w-4xl mx-auto">
      <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4 pb-3 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-3">
            <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">
              {formattedMove}
            </h2>
            {latestFeedback.is_theory && (
              <span className="px-2.5 py-1 text-xs font-medium bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300 rounded">
                Theory
              </span>
            )}
          </div>
          
          {latestFeedback.position_evaluation !== null && (
            <div className="text-sm text-gray-600 dark:text-gray-400">
              Eval: <span className="font-mono font-semibold">
                {latestFeedback.position_evaluation > 0 ? '+' : ''}
                {(latestFeedback.position_evaluation / 100).toFixed(1)}
              </span> pawns
            </div>
          )}
        </div>
        
        <div className="prose prose-sm dark:prose-invert max-w-none">
          <ReactMarkdown
            components={{
              p: ({ children }) => (
                <p className="mb-3 last:mb-0 text-gray-700 dark:text-gray-300 leading-relaxed">
                  {children}
                </p>
              ),
              ul: ({ children }) => (
                <ul className="list-disc list-outside mb-3 ml-5 space-y-2 text-gray-700 dark:text-gray-300">
                  {children}
                </ul>
              ),
              ol: ({ children }) => (
                <ol className="list-decimal list-outside mb-3 ml-5 space-y-2 text-gray-700 dark:text-gray-300">
                  {children}
                </ol>
              ),
              li: ({ children }) => (
                <li className="leading-relaxed">{children}</li>
              ),
              strong: ({ children }) => (
                <strong className="font-semibold text-gray-900 dark:text-gray-100">
                  {children}
                </strong>
              ),
              em: ({ children }) => (
                <em className="italic text-gray-700 dark:text-gray-300">
                  {children}
                </em>
              ),
              code: ({ children }) => (
                <code className="bg-gray-100 dark:bg-gray-700 px-2 py-0.5 rounded text-sm font-mono text-gray-800 dark:text-gray-200 border border-gray-200 dark:border-gray-600">
                  {children}
                </code>
              ),
            }}
          >
            {preprocessFeedback(latestFeedback.feedback)}
          </ReactMarkdown>
        </div>
      </div>
    </div>
  );
}

