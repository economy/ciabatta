export type OpeningName = "vienna_game" | "caro_kann";
export type Color = "white" | "black";

export interface GameStartRequest {
  opening: OpeningName;
  difficulty: number;
  color: Color;
}

export interface MoveRequest {
  game_id: string;
  move: string;
}

export interface OpponentMoveRequest {
  game_id: string;
}

export interface MoveResponse {
  move: string;
  feedback: string;
  is_theory: boolean;
  position_evaluation: number | null;
}

export interface OpponentMoveResponse {
  move: string;
  position_evaluation: number | null;
}

export interface GameState {
  game_id: string;
  opening: OpeningName;
  difficulty: number;
  color: Color;
  fen: string;
  move_history: string[];
  is_game_over: boolean;
  result: string | null;
}

export interface MoveFeedback {
  move: string;
  feedback: string;
  is_theory: boolean;
  position_evaluation: number | null;
  timestamp: number;
}

