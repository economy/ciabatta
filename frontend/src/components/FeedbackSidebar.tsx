import ReactMarkdown from 'react-markdown';
import type { MoveFeedback } from '../types/game';

interface FeedbackSidebarProps {
  feedbacks: MoveFeedback[];
  isVisible: boolean;
}

function preprocessFeedback(text: string): string {
  // Convert chess notation in $...$ format to inline code for better rendering
  // e.g., $1. e4$ becomes `1. e4`
  return text.replace(/\$([^$]+)\$/g, '`$1`');
}

export default function FeedbackSidebar({ feedbacks, isVisible }: FeedbackSidebarProps) {
  if (!isVisible) {
    return null;
  }

  return (
    <div className="w-80 bg-white dark:bg-gray-800 border-l border-gray-200 dark:border-gray-700 p-4 overflow-y-auto">
      <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-gray-100">
        Move Feedback
      </h2>
      
      {feedbacks.length === 0 ? (
        <div className="text-gray-500 dark:text-gray-400 text-sm">
          Make a move to see coaching feedback
        </div>
      ) : (
        <div className="space-y-4">
          {feedbacks.slice().reverse().map((feedback, index) => (
            <div
              key={`${feedback.move}-${feedback.timestamp}`}
              className="border border-gray-200 dark:border-gray-700 rounded-lg p-3 bg-gray-50 dark:bg-gray-900"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="font-semibold text-gray-900 dark:text-gray-100">
                  Move {feedbacks.length - index}: {feedback.move}
                </span>
                {feedback.is_theory && (
                  <span className="px-2 py-1 text-xs bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300 rounded">
                    Theory
                  </span>
                )}
              </div>
              
              {feedback.position_evaluation !== null && (
                <div className="text-xs text-gray-600 dark:text-gray-400 mb-2">
                  Eval: {feedback.position_evaluation > 0 ? '+' : ''}
                  {(feedback.position_evaluation / 100).toFixed(1)} pawns
                </div>
              )}
              
              <div className="text-sm text-gray-700 dark:text-gray-300 prose prose-sm dark:prose-invert max-w-none">
                <ReactMarkdown
                  components={{
                    p: ({ children }) => <p className="mb-2 last:mb-0">{children}</p>,
                    ul: ({ children }) => <ul className="list-disc list-inside mb-2 space-y-1 ml-2">{children}</ul>,
                    ol: ({ children }) => <ol className="list-decimal list-inside mb-2 space-y-1 ml-2">{children}</ol>,
                    li: ({ children }) => <li className="mb-1">{children}</li>,
                    strong: ({ children }) => <strong className="font-semibold text-gray-900 dark:text-gray-100">{children}</strong>,
                    em: ({ children }) => <em className="italic">{children}</em>,
                    code: ({ children }) => (
                      <code className="bg-gray-200 dark:bg-gray-700 px-1.5 py-0.5 rounded text-xs font-mono text-gray-800 dark:text-gray-200">
                        {children}
                      </code>
                    ),
                  }}
                >
                  {preprocessFeedback(feedback.feedback)}
                </ReactMarkdown>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

