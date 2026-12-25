"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { useRef, useState, type Touch, type TouchEvent } from "react";
import {
  LuArrowLeft,
  LuArrowRight,
  LuMaximize2,
  LuX,
  LuZoomIn,
  LuZoomOut,
} from "react-icons/lu";
import styles from "./ProjectGallery.module.css";

type Props = {
  title: string;
  images: { src: string; caption: string }[];
};

export function ProjectGallery({ title, images }: Props) {
  const t = useTranslations("Projects.gallery");
  const dialog = useRef<HTMLDialogElement>(null);
  const start = useRef<Touch | null>(null);
  const [index, setIndex] = useState<number | null>(null);
  const [zoomed, setZoomed] = useState(false);

  function move(step: number) {
    setZoomed(false);
    setIndex((current) =>
      current === null
        ? null
        : (current + step + images.length) % images.length,
    );
  }

  function swipe(event: TouchEvent) {
    const origin = start.current;
    start.current = null;
    if (zoomed || !origin || event.touches.length) return;
    const touch = event.changedTouches[0];
    const dx = touch.clientX - origin.clientX;
    const dy = touch.clientY - origin.clientY;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      move(dx < 0 ? 1 : -1);
    }
  }

  return (
    <div className={styles.gallery}>
      {images.map(({ src, caption }, i) => (
        <button
          type="button"
          className={styles.preview}
          key={src}
          aria-label={t("open", { caption })}
          aria-haspopup="dialog"
          onClick={() => {
            setIndex(i);
            dialog.current?.showModal();
          }}
        >
          <Image
            src={src}
            fill
            alt={caption}
            sizes={
              i === 0
                ? "(max-width: 895px) 91vw, (max-width: 1399px) 46vw, 615px"
                : "(max-width: 895px) 45vw, (max-width: 1399px) 23vw, 300px"
            }
          />
          <LuMaximize2 aria-hidden />
        </button>
      ))}
      <dialog
        className={styles.viewer}
        ref={dialog}
        aria-label={title}
        onClose={() => {
          setIndex(null);
          setZoomed(false);
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) dialog.current?.close();
        }}
        onKeyDown={(event) => {
          // Leave the arrow keys to the native scroll area when inspecting a detail.
          if (
            zoomed &&
            event.target instanceof HTMLElement &&
            event.target.id === "project-screen"
          )
            return;
          if (event.key === "ArrowRight") move(1);
          if (event.key === "ArrowLeft") move(-1);
        }}
      >
        <div className={styles.bar}>
          <strong>{title}</strong>
          {index !== null && (
            <button
              type="button"
              aria-label={t(zoomed ? "fit" : "zoom")}
              aria-controls="project-screen"
              onClick={() => setZoomed(!zoomed)}
            >
              {zoomed ? <LuZoomOut aria-hidden /> : <LuZoomIn aria-hidden />}
            </button>
          )}
          <button
            type="button"
            aria-label={t("close")}
            onClick={() => dialog.current?.close()}
          >
            <LuX aria-hidden />
          </button>
        </div>
        {index !== null && (
          <>
            <div
              id="project-screen"
              className={styles.screen}
              tabIndex={zoomed ? 0 : undefined}
              data-zoomed={zoomed}
              onTouchStart={(event) => {
                start.current =
                  event.touches.length === 1 ? event.touches[0] : null;
              }}
              onTouchEnd={swipe}
            >
              <Image
                key={images[index].src}
                src={images[index].src}
                alt={images[index].caption}
                width={1440}
                height={960}
                sizes={zoomed ? "max(1000px, 165vw)" : "100vw"}
                loading="eager"
              />
            </div>
            <div className={styles.bar}>
              <button
                type="button"
                aria-label={t("previous")}
                onClick={() => move(-1)}
              >
                <LuArrowLeft aria-hidden />
              </button>
              <div role="status" aria-atomic="true">
                <span>
                  {t("position", { index: index + 1, count: images.length })}
                </span>
                {images[index].caption}
              </div>
              <button
                type="button"
                aria-label={t("next")}
                onClick={() => move(1)}
              >
                <LuArrowRight aria-hidden />
              </button>
            </div>
          </>
        )}
      </dialog>
    </div>
  );
}
