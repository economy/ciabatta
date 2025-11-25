import chess
import chess.engine
from typing import Optional
from app.core.config import settings


class ChessEngine:
    """Stockfish integration for opponent moves"""
    
    def __init__(self):
        self.engine: Optional[chess.engine.SimpleEngine] = None
        self._initialize_engine()
    
    def _initialize_engine(self):
        """Initialize Stockfish engine"""
        # Try multiple possible paths
        possible_paths = []
        
        if settings.stockfish_path:
            possible_paths.append(settings.stockfish_path)
        
        # Common Stockfish installation paths
        possible_paths.extend([
            "stockfish",  # Try PATH first
            "/usr/bin/stockfish",
            "/usr/games/stockfish",
            "/usr/local/bin/stockfish",
        ])
        
        last_error = None
        for path in possible_paths:
            try:
                self.engine = chess.engine.SimpleEngine.popen_uci(path)
                return  # Success!
            except Exception as e:
                last_error = e
                continue
        
        # If we get here, all paths failed
        raise RuntimeError(
            f"Failed to initialize Stockfish. Tried paths: {possible_paths}. "
            f"Last error: {last_error}"
        )
    
    def _rating_to_depth(self, rating: int) -> int:
        """Convert rating to Stockfish depth"""
        # Map rating ranges to depth
        if rating < 1000:
            return 5
        elif rating < 1200:
            return 8
        elif rating < 1400:
            return 10
        elif rating < 1600:
            return 12
        elif rating < 1800:
            return 14
        elif rating < 2000:
            return 16
        elif rating < 2200:
            return 18
        elif rating < 2400:
            return 20
        else:
            return 22
    
    def _rating_to_time(self, rating: int) -> float:
        """Convert rating to thinking time in seconds"""
        # Map rating to time limit
        if rating < 1000:
            return 0.1
        elif rating < 1200:
            return 0.2
        elif rating < 1400:
            return 0.3
        elif rating < 1600:
            return 0.5
        elif rating < 1800:
            return 0.7
        elif rating < 2000:
            return 1.0
        elif rating < 2200:
            return 1.5
        elif rating < 2400:
            return 2.0
        else:
            return 3.0
    
    def get_best_move(self, board: chess.Board, difficulty: int) -> tuple[chess.Move, float]:
        """
        Get best move from Stockfish with difficulty constraint
        
        Returns:
            Tuple of (move, evaluation in centipawns)
        """
        if not self.engine:
            raise RuntimeError("Chess engine not initialized")
        
        depth = self._rating_to_depth(difficulty)
        time_limit = self._rating_to_time(difficulty)
        
        # Use time limit for more realistic play
        limit = chess.engine.Limit(time=time_limit, depth=depth)
        
        result = self.engine.play(board, limit)
        move = result.move
        
        # Get position evaluation after the move
        board_copy = board.copy()
        board_copy.push(move)
        info = self.engine.analyse(board_copy, chess.engine.Limit(depth=1))
        evaluation = info["score"].relative.score(mate_score=10000)
        
        return move, evaluation or 0.0
    
    def evaluate_position(self, board: chess.Board) -> float:
        """Evaluate current position"""
        if not self.engine:
            raise RuntimeError("Chess engine not initialized")
        
        info = self.engine.analyse(board, chess.engine.Limit(depth=10))
        evaluation = info["score"].relative.score(mate_score=10000)
        return evaluation or 0.0
    
    def close(self):
        """Close the engine"""
        if self.engine:
            self.engine.quit()


# Global engine instance
chess_engine = ChessEngine()

