import { Board, Direction } from './types';

export const BOARD_SIZE = 4;

export function createEmptyBoard(): Board {
  return Array.from({ length: BOARD_SIZE }, () => Array(BOARD_SIZE).fill(0));
}

export function spawnTile(board: Board): { newBoard: Board; spawned: boolean } {
  const emptyCells: { r: number; c: number }[] = [];
  for (let r = 0; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      if (board[r][c] === 0) {
        emptyCells.push({ r, c });
      }
    }
  }

  if (emptyCells.length === 0) {
    return { newBoard: board, spawned: false };
  }

  const { r, c } = emptyCells[Math.floor(Math.random() * emptyCells.length)];
  const newBoard = board.map((row) => [...row]);
  newBoard[r][c] = Math.random() < 0.9 ? 2 : 4;

  return { newBoard, spawned: true };
}

export function initGame(): { board: Board; score: number } {
  let board = createEmptyBoard();
  board = spawnTile(board).newBoard;
  board = spawnTile(board).newBoard;
  return { board, score: 0 };
}

// 單行向左滑動與合併邏輯
export function slideLine(row: number[]): { line: number[]; scoreGained: number } {
  let scoreGained = 0;
  let filtered = row.filter((v) => v !== 0);

  for (let i = 0; i < filtered.length - 1; i++) {
    if (filtered[i] === filtered[i + 1]) {
      filtered[i] *= 2;
      scoreGained += filtered[i];
      filtered[i + 1] = 0;
      i++;
    }
  }

  filtered = filtered.filter((v) => v !== 0);
  while (filtered.length < BOARD_SIZE) {
    filtered.push(0);
  }

  return { line: filtered, scoreGained };
}

// 矩陣順時針旋轉 90 度
export function rotateBoard(board: Board): Board {
  return board[0].map((_, i) => board.map((row) => row[i]).reverse());
}

// 依方向旋轉矩陣，全部轉化為「向左滑動」後再轉回來
export function moveBoard(
  board: Board,
  dir: Direction
): { newBoard: Board; scoreGained: number; moved: boolean } {
  let rotations = 0;
  if (dir === 'UP') rotations = 3;
  else if (dir === 'RIGHT') rotations = 2;
  else if (dir === 'DOWN') rotations = 1;

  let currentBoard = board.map((r) => [...r]);
  for (let i = 0; i < rotations; i++) {
    currentBoard = rotateBoard(currentBoard);
  }

  let totalScoreGained = 0;
  for (let r = 0; r < BOARD_SIZE; r++) {
    const { line, scoreGained } = slideLine(currentBoard[r]);
    currentBoard[r] = line;
    totalScoreGained += scoreGained;
  }

  // 轉回原本的方向
  const reverseRotations = (4 - rotations) % 4;
  for (let i = 0; i < reverseRotations; i++) {
    currentBoard = rotateBoard(currentBoard);
  }

  const moved = JSON.stringify(board) !== JSON.stringify(currentBoard);

  return {
    newBoard: currentBoard,
    scoreGained: totalScoreGained,
    moved,
  };
}

// 檢查遊戲是否無法再移動
export function checkIsGameOver(board: Board): boolean {
  // 檢查是否還有空格
  for (let r = 0; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      if (board[r][c] === 0) return false;
    }
  }

  // 檢查水平與垂直相鄰是否有相同數字可合併
  for (let r = 0; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      const current = board[r][c];
      if (c < BOARD_SIZE - 1 && current === board[r][c + 1]) return false;
      if (r < BOARD_SIZE - 1 && current === board[r + 1][c]) return false;
    }
  }

  return true;
}

// 檢查是否已達到 2048
export function checkHas2048(board: Board): boolean {
  for (let r = 0; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      if (board[r][c] >= 2048) return true;
    }
  }
  return false;
}
