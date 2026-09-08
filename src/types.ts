export type Board = number[][];

export type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';

export interface GameState {
  board: Board;
  score: number;
  bestScore: number;
  isGameOver: boolean;
  hasWon: boolean;
  canContinueAfterWin: boolean;
}
