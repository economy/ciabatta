from pydantic import BaseModel
from typing import Literal


OpeningName = Literal["vienna_game", "caro_kann"]
Color = Literal["white", "black"]


class GameStartRequest(BaseModel):
    opening: OpeningName
    difficulty: int  # Rating from 800-2800
    color: Color


class MoveRequest(BaseModel):
    game_id: str
    move: str  # UCI format (e.g., "e2e4")


class OpponentMoveRequest(BaseModel):
    game_id: str


class MoveResponse(BaseModel):
    move: str
    feedback: str
    is_theory: bool
    position_evaluation: float | None = None


class OpponentMoveResponse(BaseModel):
    move: str
    position_evaluation: float | None = None


class GameState(BaseModel):
    game_id: str
    opening: OpeningName
    difficulty: int
    color: Color
    fen: str
    move_history: list[str]
    is_game_over: bool
    result: str | None = None

