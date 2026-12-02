
"use client";

import { useRef, useState } from "react";

export default function DraggableButton() {
  const [position, setPosition] = useState(0);
  const dragging = useRef(false);
  const startX = useRef(0);
  const initialPosition = useRef(0);

  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    dragging.current = true;
    startX.current = e.clientX;
    initialPosition.current = position;

    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!dragging.current) return;

    const deltaX = e.clientX - startX.current;

    // Restrict movement between 0 and 300px
    const newPosition = Math.min(
      300,
      Math.max(0, initialPosition.current + deltaX)
    );

    setPosition(newPosition);
  };

  const handlePointerUp = () => {
    dragging.current = false;
  };

  return (
    <div className="w-full max-w-[350px] h-16 bg-gray-200 rounded-full relative overflow-hidden">
      <button
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        style={{ transform: `translateX(${position}px)` }}
        className="absolute left-0 top-0 h-16 w-16 rounded-full bg-blue-600 text-white cursor-grab active:cursor-grabbing touch-none select-none"
      >
        Drag
      </button>
    </div>
  );
}
