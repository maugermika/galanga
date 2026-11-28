"use client";

import Image from "next/image";
import { useRef, useState, useCallback, useEffect } from "react";

export default function Gallery({ images }: { images: string[] }) {
  const doubled = [...images, ...images];
  const containerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const dragStartX = useRef(0);
  const scrollStartX = useRef(0);

  const handlePointerDown = useCallback((e: React.PointerEvent) => {
    setIsDragging(true);
    dragStartX.current = e.clientX;
    const container = containerRef.current;
    if (container) {
      scrollStartX.current = container.scrollLeft;
      container.setPointerCapture(e.pointerId);
    }
  }, []);

  const handlePointerMove = useCallback(
    (e: React.PointerEvent) => {
      if (!isDragging) return;
      const delta = dragStartX.current - e.clientX;
      if (containerRef.current) {
        containerRef.current.scrollLeft = scrollStartX.current + delta;
      }
    },
    [isDragging]
  );

  const handlePointerUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  useEffect(() => {
    if (isDragging) return;
    const container = containerRef.current;
    const track = trackRef.current;
    if (!container || !track) return;

    let animId: number;
    let lastTime = 0;
    const speed = 30;

    const step = (time: number) => {
      if (lastTime) {
        const dt = (time - lastTime) / 1000;
        container.scrollLeft += speed * dt;
        const halfWidth = track.scrollWidth / 2;
        if (container.scrollLeft >= halfWidth) {
          container.scrollLeft -= halfWidth;
        }
      }
      lastTime = time;
      animId = requestAnimationFrame(step);
    };

    animId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(animId);
  }, [isDragging]);

  return (
    <div
      ref={containerRef}
      className="overflow-hidden bg-teal-dark cursor-grab active:cursor-grabbing select-none"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
    >
      <div ref={trackRef} className="flex w-max">
        {doubled.map((src, i) => (
          <div
            key={`${src}-${i}`}
            className="relative w-[260px] h-[200px] shrink-0 overflow-hidden"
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
