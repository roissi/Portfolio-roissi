"use client";

import { useState, useEffect, useRef } from "react";
import { useTranslations } from "next-intl";
import { LuRotateCcw } from "react-icons/lu";
import styles from "./GameSection.module.css";

type Cell = "" | "X" | "O";

const lines = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

function winningLine(grid: Cell[]) {
  return lines.find(
    ([a, b, c]) => grid[a] && grid[a] === grid[b] && grid[a] === grid[c],
  );
}

function minimax(
  grid: Cell[],
  depth: number,
  maximizing: boolean,
): { score: number; move: number } {
  const line = winningLine(grid);
  if (line) {
    return { score: grid[line[0]] === "O" ? 10 - depth : depth - 10, move: -1 };
  }
  if (!grid.includes("")) return { score: 0, move: -1 };

  let best = maximizing ? -Infinity : Infinity;
  let move = -1;
  for (let i = 0; i < grid.length; i++) {
    if (grid[i]) continue;
    grid[i] = maximizing ? "O" : "X";
    const { score } = minimax(grid, depth + 1, !maximizing);
    grid[i] = "";
    if (maximizing ? score > best : score < best) {
      best = score;
      move = i;
    }
  }
  return { score: best, move };
}

function Mark({ value }: { value: "X" | "O" }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 60 60"
      fill="none"
      stroke="currentColor"
      strokeWidth="8"
      strokeLinecap="round"
    >
      {value === "O" ? (
        <circle cx="30" cy="30" r="22" pathLength="1" />
      ) : (
        <>
          <path d="M10 10 50 50" pathLength="1" />
          <path d="M50 10 10 50" pathLength="1" />
        </>
      )}
    </svg>
  );
}

export function GameSection() {
  const t = useTranslations("Game");
  const [grid, setGrid] = useState<Cell[]>(() => Array(9).fill(""));
  const board = useRef<HTMLDivElement>(null);
  const reset = useRef<HTMLButtonElement>(null);
  const line = winningLine(grid);
  const moves = grid.filter(Boolean).length;
  const finished = !!line || moves === 9;
  const thinking = !finished && moves % 2 === 1;
  const status = line
    ? t(grid[line[0]] === "X" ? "win" : "fail")
    : t(finished ? "draw" : thinking ? "myTurn" : "yourTurn");

  useEffect(() => {
    if (!thinking) return;
    const timer = setTimeout(() => {
      const next = [...grid];
      const { move } = minimax(next, 0, true);
      next[move] = "O";
      setGrid(next);
    }, 450);
    return () => clearTimeout(timer);
  }, [grid, thinking]);

  // Only restore keyboard focus if the visitor stayed on the board during the reply.
  useEffect(() => {
    if (thinking || document.activeElement !== board.current) return;
    const target = finished
      ? reset.current
      : board.current?.querySelector<HTMLButtonElement>("button:enabled");
    target?.focus({ preventScroll: true });
  }, [grid, thinking, finished]);

  function play(i: number, keyboard: boolean) {
    if (finished || thinking || grid[i]) return;
    if (keyboard) board.current?.focus({ preventScroll: true });
    const next = [...grid];
    next[i] = "X";
    setGrid(next);
  }

  return (
    <section id="game" className={styles.game}>
      <div className={styles.film}>
        <div className={styles.intro}>
          <div className={styles.label}>{t("intermission")}</div>
          <h2>{t("title")}</h2>
          <p>{t("message")}</p>
        </div>

        <div
          ref={board}
          className={styles.board}
          tabIndex={-1}
          role="group"
          aria-label={t("board")}
        >
          {grid.map((value, i) => (
            <button
              className={styles.cell}
              type="button"
              key={i}
              aria-label={t("cell", {
                index: i + 1,
                value: value || t("empty"),
              })}
              disabled={finished || !!value || thinking}
              onClick={(event) => play(i, event.detail === 0)}
            >
              {value ? <Mark value={value} /> : null}
            </button>
          ))}
          {line && (
            <svg
              className={styles.strike}
              viewBox="0 0 300 300"
              aria-hidden="true"
            >
              <line
                x1={(line[0] % 3) * 100 + 50}
                y1={Math.floor(line[0] / 3) * 100 + 50}
                x2={(line[2] % 3) * 100 + 50}
                y2={Math.floor(line[2] / 3) * 100 + 50}
                pathLength="1"
              />
            </svg>
          )}
        </div>

        <div className={styles.controls}>
          <p role="status">{status}</p>
          <button
            type="button"
            ref={reset}
            className={styles.reset}
            onClick={(event) => {
              if (event.detail === 0)
                board.current?.focus({ preventScroll: true });
              setGrid(Array(9).fill(""));
            }}
            disabled={moves === 0}
          >
            <LuRotateCcw aria-hidden />
            {t(finished ? "reset" : "restart")}
          </button>
        </div>
      </div>
    </section>
  );
}
