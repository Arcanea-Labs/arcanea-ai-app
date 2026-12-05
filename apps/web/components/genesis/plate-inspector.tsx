"use client";

import Image from "next/image";
import { useId, useRef, useState } from "react";
import s from "./folio.module.css";

type Props = {
  name: string;
  src: string;
  alt: string;
  width: number;
  height: number;
  unoptimized: boolean;
};

export function PlateInspector({
  name,
  src,
  alt,
  width,
  height,
  unoptimized,
}: Props) {
  const titleId = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [actualSize, setActualSize] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);

  function show() {
    dialog.current?.showModal();
    close.current?.focus();
    setOpen(true);
  }

  function restore() {
    setOpen(false);
    setActualSize(false);
    setImageFailed(false);
    trigger.current?.focus();
  }

  return (
    <>
      <button
        ref={trigger}
        type="button"
        className={s.inspectTrigger}
        onClick={show}
        aria-haspopup="dialog"
      >
        Inspect full image
      </button>
      <dialog
        ref={dialog}
        className={s.inspector}
        aria-labelledby={titleId}
        onClose={restore}
      >
        <div className={s.inspectBar}>
          <div>
            <h2 id={titleId}>{name}</h2>
            <p>
              {width} × {height} px · Published rendition
            </p>
          </div>
          <div className={s.inspectControls}>
            <button
              type="button"
              aria-pressed={actualSize}
              disabled={imageFailed}
              onClick={() => setActualSize((value) => !value)}
            >
              Actual size
            </button>
            <button
              ref={close}
              type="button"
              onClick={() => dialog.current?.close()}
            >
              Close
            </button>
          </div>
        </div>
        {open &&
          (imageFailed ? (
            <p role="status" className={s.inspectError}>
              The image couldn’t load. Close and reopen the viewer to retry.
            </p>
          ) : (
            <div
              className={actualSize ? s.inspectActual : s.inspectFit}
              tabIndex={actualSize ? 0 : undefined}
              role={actualSize ? "region" : undefined}
              aria-label={actualSize ? "Scrollable full-size image" : undefined}
            >
              <Image
                src={src}
                alt={alt}
                width={width}
                height={height}
                sizes={`${width}px`}
                loading="eager"
                unoptimized={unoptimized}
                style={actualSize ? { width, height: "auto" } : undefined}
                onError={() => setImageFailed(true)}
              />
            </div>
          ))}
      </dialog>
    </>
  );
}
