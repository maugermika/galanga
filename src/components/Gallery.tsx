"use client";

import { useRef, useCallback, useEffect, useMemo } from "react";

const TRACK_HEIGHT = 200;
const SPEED = 30;

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export default function Gallery({ images }: { images: string[] }) {
  const shuffled = useMemo(() => shuffle(images), [images]);
  const doubled = [...shuffled, ...shuffled];

  const offsetRef = useRef(0);
  const trackRef = useRef<HTMLDivElement>(null);
  const halfWidthRef = useRef(0);
  const draggingRef = useRef(false);
  const dragStartX = useRef(0);
  const dragStartY = useRef(0);
  const dragOffsetStart = useRef(0);
  const directionRef = useRef<"h" | "v" | null>(null);
  const lastTimeRef = useRef(0);

  function applyTransform() {
    if (trackRef.current) {
      trackRef.current.style.transform = `translateX(${-offsetRef.current}px)`;
    }
  }

  function wrapOffset() {
    const hw = halfWidthRef.current;
    if (hw <= 0) return;
    if (offsetRef.current >= hw) offsetRef.current -= hw;
    else if (offsetRef.current < 0) offsetRef.current += hw;
  }

  function measureHalf() {
    if (!trackRef.current) return;
    let w = 0;
    const children = trackRef.current.children;
    for (let i = 0; i < shuffled.length && i < children.length; i++) {
      w += (children[i] as HTMLElement).offsetWidth;
    }
    if (w > 0) halfWidthRef.current = w;
  }

  useEffect(() => {
    const step = (time: number) => {
      if (halfWidthRef.current <= 0) measureHalf();

      if (!draggingRef.current || directionRef.current === "v") {
        if (lastTimeRef.current) {
          const dt = (time - lastTimeRef.current) / 1000;
          offsetRef.current += SPEED * dt;
          wrapOffset();
          applyTransform();
        }
      }
      lastTimeRef.current = time;
      requestAnimationFrame(step);
    };
    const id = requestAnimationFrame(step);
    return () => cancelAnimationFrame(id);
  }, []);

  const handlePointerDown = useCallback((e: React.PointerEvent) => {
    draggingRef.current = true;
    dragStartX.current = e.clientX;
    dragStartY.current = e.clientY;
    dragOffsetStart.current = offsetRef.current;
    directionRef.current = null;
  }, []);

  const handlePointerMove = useCallback((e: React.PointerEvent) => {
    if (!draggingRef.current) return;
    const dx = e.clientX - dragStartX.current;
    const dy = e.clientY - dragStartY.current;
    if (!directionRef.current) {
      if (Math.abs(dx) < 5 && Math.abs(dy) < 5) return;
      directionRef.current = Math.abs(dx) > Math.abs(dy) ? "h" : "v";
    }
    if (directionRef.current === "v") return;
    e.preventDefault();
    offsetRef.current = dragOffsetStart.current - dx;
    wrapOffset();
    applyTransform();
  }, []);

  const handlePointerUp = useCallback(() => {
    draggingRef.current = false;
    directionRef.current = null;
  }, []);

  const handleImageLoad = useCallback(() => {
    measureHalf();
  }, []);

  return (
    <div
      className="overflow-hidden bg-teal-dark cursor-grab active:cursor-grabbing select-none touch-pan-y"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
    >
      <div
        ref={trackRef}
        className="flex w-max will-change-transform"
        style={{ height: TRACK_HEIGHT }}
      >
        {doubled.map((src, i) => (
          <img
            key={`${src}-${i}`}
            src={src}
            alt={`Galanga plat ${(i % shuffled.length) + 1}`}
            className="h-full w-auto block pointer-events-none"
            draggable={false}
            onLoad={handleImageLoad}
          />
        ))}
      </div>
    </div>
  );
}
