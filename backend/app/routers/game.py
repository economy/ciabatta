from fastapi import APIRouter, HTTPException
from app.models.game import (
    GameStartRequest,
    MoveRequest,
    MoveResponse,
    OpponentMoveRequest,
    OpponentMoveResponse,
    GameState,
)
from app.services.chess_engine import chess_engine
from app.services.gemini_coach import gemini_coach
from app.services.opening_theory import opening_theory
import chess
import uuid
from typing import Dict


router = APIRouter(prefix="/api/game", tags=["game"])

# In-memory game storage (in production, use a database)
games: Dict[str, Dict] = {}


@router.post("/start", response_model=GameState)
async def start_game(request: GameStartRequest):
    """Initialize a new game"""
    if request.difficulty < 800 or request.difficulty > 2800:
        raise HTTPException(status_code=400, detail="Difficulty must be between 800 and 2800")
    
    game_id = str(uuid.uuid4())
    board = chess.Board()
    
    # If playing as black, opponent makes first move
    move_history = []
    if request.color == "black":
        # Get opponent's first move
        opponent_move, _ = chess_engine.get_best_move(board, request.difficulty)
        board.push(opponent_move)
        move_history.append(opponent_move.uci())
    
    games[game_id] = {
        "board": board,
        "opening": request.opening,
        "difficulty": request.difficulty,
        "color": request.color,
        "move_history": move_history,
    }
    
    return GameState(
        game_id=game_id,
        opening=request.opening,
        difficulty=request.difficulty,
        color=request.color,
        fen=board.fen(),
        move_history=move_history,
        is_game_over=board.is_game_over(),
        result=str(board.result()) if board.is_game_over() else None,
    )


@router.post("/move", response_model=MoveResponse)
async def make_move(request: MoveRequest):
    """Submit a player move and get coaching feedback"""
    if request.game_id not in games:
        raise HTTPException(status_code=404, detail="Game not found")
    
    game = games[request.game_id]
    board = game["board"]
    
    # Validate move
    try:
        move = chess.Move.from_uci(request.move)
        if move not in board.legal_moves:
            raise HTTPException(status_code=400, detail="Illegal move")
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid move format")
    
    # Make the move
    board.push(move)
    game["move_history"].append(request.move)
    
    # Check if game is over
    is_game_over = board.is_game_over()
    
    # Check if move is theory
    is_theory = opening_theory.is_theory_move(game["opening"], game["move_history"])
    
    # Evaluate position
    position_evaluation = None
    if not is_game_over:
        position_evaluation = chess_engine.evaluate_position(board)
    
    # Get coaching feedback
    feedback = gemini_coach.get_move_feedback(
        opening=game["opening"],
        fen=board.fen(),
        move=request.move,
        move_history=game["move_history"],
        is_theory=is_theory,
        position_evaluation=position_evaluation,
    )
    
    return MoveResponse(
        move=request.move,
        feedback=feedback,
        is_theory=is_theory,
        position_evaluation=position_evaluation,
    )


@router.post("/opponent-move", response_model=OpponentMoveResponse)
async def get_opponent_move(request: OpponentMoveRequest):
    """Get opponent's move after player move"""
    if request.game_id not in games:
        raise HTTPException(status_code=404, detail="Game not found")
    
    game = games[request.game_id]
    board = game["board"]
    
    if board.is_game_over():
        raise HTTPException(status_code=400, detail="Game is over")
    
    # Get opponent move
    opponent_move, evaluation = chess_engine.get_best_move(board, game["difficulty"])
    board.push(opponent_move)
    game["move_history"].append(opponent_move.uci())
    
    return OpponentMoveResponse(
        move=opponent_move.uci(),
        position_evaluation=evaluation,
    )


@router.get("/{game_id}", response_model=GameState)
async def get_game_state(game_id: str):
    """Get current game state"""
    if game_id not in games:
        raise HTTPException(status_code=404, detail="Game not found")
    
    game = games[game_id]
    board = game["board"]
    
    return GameState(
        game_id=game_id,
        opening=game["opening"],
        difficulty=game["difficulty"],
        color=game["color"],
        fen=board.fen(),
        move_history=game["move_history"],
        is_game_over=board.is_game_over(),
        result=str(board.result()) if board.is_game_over() else None,
    )

