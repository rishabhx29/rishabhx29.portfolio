"use client";

import { useEffect, useRef, useState } from "react";

type Cell = "X" | "O" | null;
type Phase = "player" | "ai";
type Result = "win" | "loss" | "draw" | null;

const LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
] as const;

function getWinningLine(board: Cell[]): readonly number[] | null {
  for (const line of LINES) {
    const [a, b, c] = line;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) return line;
  }
  return null;
}

function minimax(board: Cell[], depth: number, isMaximizing: boolean): number {
  const line = getWinningLine(board);
  if (line) return board[line[0]] === "O" ? 10 - depth : depth - 10;
  if (board.every(Boolean)) return 0;

  if (isMaximizing) {
    let best = -Infinity;
    for (let i = 0; i < board.length; i += 1) {
      if (board[i]) continue;
      board[i] = "O";
      best = Math.max(best, minimax(board, depth + 1, false));
      board[i] = null;
    }
    return best;
  }

  let best = Infinity;
  for (let i = 0; i < board.length; i += 1) {
    if (board[i]) continue;
    board[i] = "X";
    best = Math.min(best, minimax(board, depth + 1, true));
    board[i] = null;
  }
  return best;
}

function bestMove(board: Cell[]): number {
  let bestScore = -Infinity;
  let move = -1;

  for (let i = 0; i < board.length; i += 1) {
    if (board[i]) continue;
    board[i] = "O";
    const score = minimax(board, 0, false);
    board[i] = null;
    if (score > bestScore) {
      bestScore = score;
      move = i;
    }
  }

  return move;
}

export function TicTacToeCard() {
  const [board, setBoard] = useState<Cell[]>(() => Array(9).fill(null));
  const [phase, setPhase] = useState<Phase>("player");
  const [result, setResult] = useState<Result>(null);
  const [scores, setScores] = useState({ you: 0, draws: 0, ai: 0 });
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  useEffect(() => {
    if (phase !== "ai" || result) return;

    const move = bestMove(board);
    if (move < 0) return;

    timerRef.current = window.setTimeout(() => {
      const next = [...board];
      next[move] = "O";
      setBoard(next);

      const line = getWinningLine(next);
      if (line) {
        setResult("loss");
        setScores((current) => ({ ...current, ai: current.ai + 1 }));
      } else if (next.every(Boolean)) {
        setResult("draw");
        setScores((current) => ({ ...current, draws: current.draws + 1 }));
      } else {
        setPhase("player");
      }
    }, 280);

    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, [board, phase, result]);

  const play = (index: number) => {
    if (board[index] || phase !== "player" || result) return;

    const next = [...board];
    next[index] = "X";
    setBoard(next);

    const line = getWinningLine(next);
    if (line) {
      setResult("win");
      setScores((current) => ({ ...current, you: current.you + 1 }));
      return;
    }
    if (next.every(Boolean)) {
      setResult("draw");
      setScores((current) => ({ ...current, draws: current.draws + 1 }));
      return;
    }

    setPhase("ai");
  };

  const reset = () => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    setBoard(Array(9).fill(null));
    setPhase("player");
    setResult(null);
  };

  const winningLine = result && result !== "draw" ? getWinningLine(board) : null;
  const status =
    result === "win"
      ? "You win."
      : result === "loss"
        ? "Algorithm wins."
        : result === "draw"
          ? "Draw."
          : phase === "ai"
            ? "Thinking..."
            : "Your move.";

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-mono text-[9px] font-medium tracking-[0.16em] text-zinc-400 dark:text-zinc-500">
            tic tac toe / unbeatable
          </p>
          <p className="mt-1.5 text-[14px] font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
            Try to beat the algorithm.
          </p>
        </div>
        <button
          type="button"
          onClick={reset}
          className="rounded-full border border-black/[0.08] bg-white/60 px-2.5 py-1 font-mono text-[9px] tracking-[0.12em] text-zinc-500 transition-colors hover:border-black/20 hover:text-zinc-900 dark:border-white/[0.1] dark:bg-white/[0.04] dark:text-zinc-400 dark:hover:border-white/20 dark:hover:text-zinc-100"
        >
          RESET
        </button>
      </div>

      <div className="mx-auto mt-4 grid w-full max-w-[210px] grid-cols-3 gap-1.5">
        {board.map((cell, index) => {
          const isWinning = winningLine?.includes(index) ?? false;
          return (
            <button
              key={index}
              type="button"
              onClick={() => play(index)}
              disabled={Boolean(cell) || phase === "ai" || Boolean(result)}
              aria-label={"Cell " + (index + 1) + (cell ? ", " + cell : ", empty")}
              className={`grid aspect-square place-items-center rounded-[10px] border text-[24px] font-medium leading-none transition-all duration-150 ${
                isWinning
                  ? "border-[#b98d5f]/60 bg-[#d6bea0]/30 text-[#6b4a2b] dark:border-[#d6bea0]/50 dark:bg-[#d6bea0]/15 dark:text-[#e3d1b8]"
                  : cell === "X"
                    ? "border-black/[0.08] bg-black/[0.035] text-zinc-900 dark:border-white/[0.1] dark:bg-white/[0.05] dark:text-zinc-100"
                    : cell === "O"
                      ? "border-[#b98d5f]/35 bg-[#d6bea0]/15 text-[#8c5a2f] dark:border-[#d6bea0]/30 dark:bg-[#d6bea0]/10 dark:text-[#e3d1b8]"
                      : "border-dashed border-black/10 bg-black/[0.015] text-transparent hover:border-black/25 hover:bg-black/[0.04] dark:border-white/10 dark:bg-white/[0.02] dark:hover:border-white/25 dark:hover:bg-white/[0.05]"
              }`}
            >
              {cell === "X" ? "×" : cell === "O" ? "○" : "·"}
            </button>
          );
        })}
      </div>

      <div className="mt-3 flex items-center justify-between gap-2 font-mono text-[9px] tracking-[0.1em] text-zinc-500 dark:text-zinc-400">
        <span>{status}</span>
        <span>
          {scores.you} · {scores.draws} · {scores.ai}
        </span>
      </div>
    </div>
  );
}
