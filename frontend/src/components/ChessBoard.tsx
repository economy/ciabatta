import { Chessboard } from 'react-chessboard';
import { Chess } from 'chess.js';
import { Square } from 'react-chessboard/dist/chessboard/types';

interface ChessBoardProps {
  position: string;
  onMove: (move: { from: string; to: string; promotion?: string }) => void;
  boardOrientation: 'white' | 'black';
  arePiecesDraggable: boolean;
}

export default function ChessBoard({
  position,
  onMove,
  boardOrientation,
  arePiecesDraggable,
}: ChessBoardProps) {
  const game = new Chess(position);

  function onDrop(sourceSquare: Square, targetSquare: Square) {
    try {
      const move = game.move({
        from: sourceSquare,
        to: targetSquare,
        promotion: 'q', // Always promote to queen for simplicity
      });

      if (move === null) {
        return false;
      }

      onMove({
        from: sourceSquare,
        to: targetSquare,
        promotion: move.promotion,
      });

      return true;
    } catch (error) {
      return false;
    }
  }

  return (
    <div className="w-full max-w-2xl mx-auto">
      <Chessboard
        position={position}
        onPieceDrop={onDrop}
        boardOrientation={boardOrientation}
        arePiecesDraggable={arePiecesDraggable}
        customBoardStyle={{
          borderRadius: '4px',
          boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
        }}
      />
    </div>
  );
}

