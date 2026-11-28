"use client";

import Image from "next/image";

export default function Gallery({ images }: { images: string[] }) {
  const doubled = [...images, ...images];

  return (
    <div className="overflow-hidden bg-teal-dark py-4">
      <div
        className="flex gap-4 animate-scroll"
        style={{
          width: `${doubled.length * 280}px`,
        }}
      >
        {doubled.map((src, i) => (
          <div
            key={`${src}-${i}`}
            className="relative w-[260px] h-[180px] rounded-xl overflow-hidden shrink-0"
          >
            <Image
              src={src}
              alt={`Galanga plat ${(i % images.length) + 1}`}
              fill
              className="object-cover"
              sizes="260px"
            />
          </div>
        ))}
      </div>
    </div>
  );
}
