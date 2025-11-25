import axios from 'axios';
import type {
  GameStartRequest,
  GameState,
  MoveRequest,
  MoveResponse,
  OpponentMoveRequest,
  OpponentMoveResponse,
} from '../types/game';

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

export const gameApi = {
  startGame: async (request: GameStartRequest): Promise<GameState> => {
    const response = await api.post<GameState>('/game/start', request);
    return response.data;
  },

  makeMove: async (request: MoveRequest): Promise<MoveResponse> => {
    const response = await api.post<MoveResponse>('/game/move', request);
    return response.data;
  },

  getOpponentMove: async (request: OpponentMoveRequest): Promise<OpponentMoveResponse> => {
    const response = await api.post<OpponentMoveResponse>('/game/opponent-move', request);
    return response.data;
  },

  getGameState: async (gameId: string): Promise<GameState> => {
    const response = await api.get<GameState>(`/game/${gameId}`);
    return response.data;
  },
};

