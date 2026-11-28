"use client";

import Image from "next/image";
import { useRef, useState, useCallback, useEffect } from "react";

const IMAGE_WIDTH = 260;
const SPEED = 30;

export default function Gallery({ images }: { images: string[] }) {
  const doubled = [...images, ...images];
  const halfWidth = images.length * IMAGE_WIDTH;

  const offsetRef = useRef(0);
  const trackRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const dragStartX = useRef(0);
  const dragOffsetStart = useRef(0);

  function applyTransform() {
    if (trackRef.current) {
      trackRef.current.style.transform = `translateX(${-offsetRef.current}px)`;
    }
  }

  function wrapOffset() {
    if (offsetRef.current >= halfWidth) {
      offsetRef.current -= halfWidth;
    } else if (offsetRef.current < 0) {
      offsetRef.current += halfWidth;
    }
  }

  const handlePointerDown = useCallback((e: React.PointerEvent) => {
    setIsDragging(true);
    dragStartX.current = e.clientX;
    dragOffsetStart.current = offsetRef.current;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  }, []);

  const handlePointerMove = useCallback(
    (e: React.PointerEvent) => {
      if (!isDragging) return;
      const delta = dragStartX.current - e.clientX;
      offsetRef.current = dragOffsetStart.current + delta;
      wrapOffset();
      applyTransform();
    },
    [isDragging]
  );

  const handlePointerUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  useEffect(() => {
    if (isDragging) return;

    let animId: number;
    let lastTime = 0;

    const step = (time: number) => {
      if (lastTime) {
        const dt = (time - lastTime) / 1000;
        offsetRef.current += SPEED * dt;
        wrapOffset();
        applyTransform();
      }
      lastTime = time;
      animId = requestAnimationFrame(step);
    };

    animId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(animId);
  }, [isDragging]);

  return (
    <div
      className="overflow-hidden bg-teal-dark cursor-grab active:cursor-grabbing select-none"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
    >
      <div ref={trackRef} className="flex w-max will-change-transform">
        {doubled.map((src, i) => (
          <div
            key={`${src}-${i}`}
            className="relative shrink-0 overflow-hidden"
            style={{ width: IMAGE_WIDTH, height: 200 }}
          >
            <Image
              src={src}
              alt={`Galanga plat ${(i % images.length) + 1}`}
              fill
              className="object-cover pointer-events-none"
              sizes="260px"
              draggable={false}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
