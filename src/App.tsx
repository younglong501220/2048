import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Direction, Board } from './types';
import {
  initGame,
  moveBoard,
  spawnTile,
  checkIsGameOver,
  checkHas2048,
  BOARD_SIZE,
} from './gameLogic';
import { TileCell } from './components/TileCell';
import { RotateCcw, Trophy, Award, ArrowUp, ArrowDown, ArrowLeft, ArrowRight } from 'lucide-react';

export default function App() {
  const [board, setBoard] = useState<Board>(() => initGame().board);
  const [score, setScore] = useState<number>(0);
  const [bestScore, setBestScore] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('2048_bestScore');
      return saved ? parseInt(saved, 10) || 0 : 0;
    } catch {
      return 0;
    }
  });
  const [isGameOver, setIsGameOver] = useState<boolean>(false);
  const [hasWon, setHasWon] = useState<boolean>(false);
  const [keepPlayingAfterWin, setKeepPlayingAfterWin] = useState<boolean>(false);
  const [scoreGainAnim, setScoreGainAnim] = useState<number | null>(null);

  // 用於觸控起點紀錄
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  // 儲存最佳分數
  const updateScores = useCallback((newScore: number, gained: number) => {
    setScore(newScore);
    if (gained > 0) {
      setScoreGainAnim(gained);
      setTimeout(() => setScoreGainAnim(null), 600);
    }
    setBestScore((prevBest) => {
      if (newScore > prevBest) {
        try {
          localStorage.setItem('2048_bestScore', newScore.toString());
        } catch {
          // ignore localStorage failure
        }
        return newScore;
      }
      return prevBest;
    });
  }, []);

  // 重新開始遊戲
  const handleRestart = useCallback(() => {
    const fresh = initGame();
    setBoard(fresh.board);
    setScore(0);
    setIsGameOver(false);
    setHasWon(false);
    setKeepPlayingAfterWin(false);
  }, []);

  // 核心移動操作
  const executeMove = useCallback(
    (dir: Direction) => {
      if (isGameOver) return;
      if (hasWon && !keepPlayingAfterWin) return;

      setBoard((currentBoard) => {
        const result = moveBoard(currentBoard, dir);
        if (!result.moved) {
          return currentBoard;
        }

        // 生成新方塊
        const spawnedResult = spawnTile(result.newBoard);
        const nextBoard = spawnedResult.newBoard;

        // 計算新分數
        setScore((prevScore) => {
          const nextScore = prevScore + result.scoreGained;
          updateScores(nextScore, result.scoreGained);
          return nextScore;
        });

        // 檢查勝利 (2048)
        if (!hasWon && !keepPlayingAfterWin && checkHas2048(nextBoard)) {
          setHasWon(true);
        }

        // 檢查遊戲是否結束
        if (checkIsGameOver(nextBoard)) {
          setIsGameOver(true);
        }

        return nextBoard;
      });
    },
    [isGameOver, hasWon, keepPlayingAfterWin, updateScores]
  );

  // 鍵盤監聽
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // 避免按鍵觸發視窗滾動
      const targetKeys = [
        'ArrowUp',
        'ArrowDown',
        'ArrowLeft',
        'ArrowRight',
        'w',
        'W',
        's',
        'S',
        'a',
        'A',
        'd',
        'D',
      ];
      if (targetKeys.includes(e.key)) {
        e.preventDefault();
      }

      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          executeMove('UP');
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          executeMove('DOWN');
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          executeMove('LEFT');
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          executeMove('RIGHT');
          break;
        default:
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown, { passive: false });
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [executeMove]);

  // 手勢滑動監聽
  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 1) {
      touchStartRef.current = {
        x: e.touches[0].clientX,
        y: e.touches[0].clientY,
      };
    }
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!touchStartRef.current || e.changedTouches.length === 0) return;

    const startX = touchStartRef.current.x;
    const startY = touchStartRef.current.y;
    const endX = e.changedTouches[0].clientX;
    const endY = e.changedTouches[0].clientY;

    const diffX = endX - startX;
    const diffY = endY - startY;

    // 滑動距離小於 30px 不觸發（防誤觸）
    if (Math.hypot(diffX, diffY) < 30) {
      touchStartRef.current = null;
      return;
    }

    if (Math.abs(diffX) > Math.abs(diffY)) {
      if (diffX > 0) executeMove('RIGHT');
      else executeMove('LEFT');
    } else {
      if (diffY > 0) executeMove('DOWN');
      else executeMove('UP');
    }

    touchStartRef.current = null;
  };

  return (
    <div className="min-h-screen bg-[#faf8ef] text-[#776e65] flex flex-col items-center justify-center p-3 sm:p-5 select-none">
      <div className="w-full max-w-[420px] flex flex-col items-center">
        {/* 頂部標題與分數欄 */}
        <header className="w-full flex justify-between items-center mb-4">
          <div className="flex flex-col">
            <h1 id="app-title" className="text-4xl sm:text-5xl font-extrabold tracking-tight text-[#776e65]">
              2048
            </h1>
            <span className="text-xs text-[#8f7a66] font-medium mt-0.5">經典數字方塊益智遊戲</span>
          </div>

          <div className="flex gap-2">
            {/* 目前分數 */}
            <div id="score-box" className="relative bg-[#bbada0] px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-md text-white text-center min-w-[76px] shadow-xs">
              <div className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-[#eee4da] flex items-center justify-center gap-1">
                <Trophy className="w-3 h-3" />
                分數
              </div>
              <div id="score" className="text-lg sm:text-xl font-bold">
                {score}
              </div>
              {scoreGainAnim !== null && (
                <span className="absolute -bottom-5 left-1/2 -translate-x-1/2 font-bold text-sm text-[#8f7a66] animate-bounce">
                  +{scoreGainAnim}
                </span>
              )}
            </div>

            {/* 最高紀錄 */}
            <div id="best-score-box" className="bg-[#bbada0] px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-md text-white text-center min-w-[76px] shadow-xs">
              <div className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-[#eee4da] flex items-center justify-center gap-1">
                <Award className="w-3 h-3" />
                最佳
              </div>
              <div id="best-score" className="text-lg sm:text-xl font-bold">
                {bestScore}
              </div>
            </div>
          </div>
        </header>

        {/* 操作說明與控制按鈕 */}
        <div className="w-full flex justify-between items-center mb-3">
          <p className="text-xs sm:text-sm text-[#8f7a66] leading-relaxed">
            使用 <strong className="text-[#776e65]">方向鍵 / WASD / 滑動</strong> 合併相同數字！
          </p>
          <button
            id="restart-btn"
            onClick={handleRestart}
            className="flex items-center gap-1.5 bg-[#8f7a66] hover:bg-[#9f8b77] active:scale-95 text-white font-bold py-2 px-3.5 sm:px-4 rounded-md text-sm transition-all shadow-xs cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>重新開始</span>
          </button>
        </div>

        {/* 遊戲棋盤容器 */}
        <div
          id="board-container"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="relative w-full aspect-square max-w-[420px] bg-[#bbada0] rounded-xl p-2.5 sm:p-3 shadow-md touch-none"
          style={{ touchAction: 'none' }}
        >
          {/* 4x4 方塊網格 */}
          <div id="grid" className="grid grid-cols-4 grid-rows-4 gap-2.5 sm:gap-3 w-full h-full">
            {board.map((row, r) =>
              row.map((val, c) => (
                <div key={`${r}-${c}`} className="w-full h-full relative">
                  <TileCell value={val} />
                </div>
              ))
            )}
          </div>

          {/* 獲勝遮罩 */}
          {hasWon && !keepPlayingAfterWin && (
            <div
              id="win-overlay"
              className="absolute inset-0 bg-[#edc22e]/90 rounded-xl flex flex-col items-center justify-center p-6 text-white text-center animate-in fade-in duration-200 z-20 backdrop-blur-xs"
            >
              <h2 className="text-3xl sm:text-4xl font-extrabold mb-2 drop-shadow-sm">
                🎉 達成 2048！
              </h2>
              <p className="text-sm sm:text-base font-medium mb-6 text-[#f9f6f2]">
                太厲害了！你已成功合成 2048 方塊。
              </p>
              <div className="flex gap-3">
                <button
                  id="continue-btn"
                  onClick={() => setKeepPlayingAfterWin(true)}
                  className="bg-[#8f7a66] hover:bg-[#9f8b77] text-white font-bold px-4 py-2.5 rounded-md text-sm transition shadow-sm cursor-pointer"
                >
                  繼續挑戰
                </button>
                <button
                  id="win-restart-btn"
                  onClick={handleRestart}
                  className="bg-[#776e65] hover:bg-[#685f57] text-white font-bold px-4 py-2.5 rounded-md text-sm transition shadow-sm cursor-pointer"
                >
                  再來一局
                </button>
              </div>
            </div>
          )}

          {/* 遊戲結束遮罩 */}
          {isGameOver && (
            <div
              id="gameover-overlay"
              className="absolute inset-0 bg-[#eee4da]/90 rounded-xl flex flex-col items-center justify-center p-6 text-[#776e65] text-center animate-in fade-in duration-300 z-20 backdrop-blur-xs"
            >
              <h2 className="text-3xl sm:text-4xl font-extrabold mb-2">
                遊戲結束！
              </h2>
              <p className="text-sm sm:text-base text-[#8f7a66] mb-5">
                無空格或可合併的方塊了。最終分數：<strong className="text-[#776e65] font-bold">{score}</strong>
              </p>
              <button
                id="try-again-btn"
                onClick={handleRestart}
                className="bg-[#8f7a66] hover:bg-[#9f8b77] active:scale-95 text-white font-bold px-6 py-2.5 rounded-md text-base transition shadow-sm cursor-pointer"
              >
                再試一次
              </button>
            </div>
          )}
        </div>

        {/* 觸控與輔助螢幕控制器（方便在不同螢幕設備直覺操作） */}
        <div className="mt-4 flex flex-col items-center sm:hidden">
          <div className="text-[11px] text-[#8f7a66] mb-1.5 font-medium">虛擬方向鍵輔助</div>
          <div className="grid grid-cols-3 gap-1.5 w-36">
            <div />
            <button
              id="arrow-up"
              onClick={() => executeMove('UP')}
              aria-label="向上移動"
              className="h-10 bg-[#bbada0] active:bg-[#8f7a66] text-white rounded-md flex items-center justify-center font-bold shadow-xs cursor-pointer"
            >
              <ArrowUp className="w-5 h-5" />
            </button>
            <div />
            <button
              id="arrow-left"
              onClick={() => executeMove('LEFT')}
              aria-label="向左移動"
              className="h-10 bg-[#bbada0] active:bg-[#8f7a66] text-white rounded-md flex items-center justify-center font-bold shadow-xs cursor-pointer"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <button
              id="arrow-down"
              onClick={() => executeMove('DOWN')}
              aria-label="向下移動"
              className="h-10 bg-[#bbada0] active:bg-[#8f7a66] text-white rounded-md flex items-center justify-center font-bold shadow-xs cursor-pointer"
            >
              <ArrowDown className="w-5 h-5" />
            </button>
            <button
              id="arrow-right"
              onClick={() => executeMove('RIGHT')}
              aria-label="向右移動"
              className="h-10 bg-[#bbada0] active:bg-[#8f7a66] text-white rounded-md flex items-center justify-center font-bold shadow-xs cursor-pointer"
            >
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
