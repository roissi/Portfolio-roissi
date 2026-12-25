import type { ReactNode } from "react";
import styles from "./ChapterHeading.module.css";

type Props = {
  motif: "orbit" | "frames" | "voices" | "steps" | "signal";
  title: string;
  children?: ReactNode;
};

export function ChapterHeading({ motif, title, children }: Props) {
  return (
    <div className={styles.row}>
      <h2 className={styles.title}>
        <svg
          aria-hidden="true"
          viewBox="-50 -50 100 100"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          {motif === "orbit" &&
            Array.from({ length: 14 }, (_, i) => (
              <ellipse
                key={i}
                rx="46"
                ry="19"
                transform={`rotate(${(i * 180) / 14})`}
              />
            ))}
          {motif === "frames" &&
            Array.from({ length: 6 }, (_, i) => (
              <rect
                key={i}
                x={-43 + i * 5}
                y={-13 - i * 5}
                width="61"
                height="51"
              />
            ))}
          {motif === "voices" &&
            Array.from({ length: 12 }, (_, i) => (
              <ellipse
                key={i}
                cx={i * 6 - 33}
                rx="13"
                ry={44 - Math.abs(5.5 - i) ** 2}
              />
            ))}
          {motif === "steps" &&
            Array.from({ length: 8 }, (_, i) => (
              <path
                key={i}
                transform={`translate(0 ${i * 7 - 24.5})`}
                d="M-45 0 0-19 45 0 0 19Z"
              />
            ))}
          {motif === "signal" &&
            Array.from({ length: 10 }, (_, i) => (
              <circle
                key={i}
                cx={-34 + i * 3.8}
                cy={34 - i * 3.8}
                r={4 + i * 4.65}
              />
            ))}
        </svg>
        {title}
      </h2>
      <span className={styles.rule} aria-hidden="true" />
      {children}
    </div>
  );
}
