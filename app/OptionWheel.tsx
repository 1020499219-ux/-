"use client";

import { useRef, type CSSProperties, type PointerEvent, type WheelEvent } from "react";

type OptionWheelProps = {
  items: readonly string[];
  hrefs?: readonly string[];
  selectedIndex: number;
  textColor?: string;
  activeColor?: string;
  side?: "left" | "right";
  fontSize?: number;
  spacing?: number;
  curve?: number;
  tilt?: number;
  blur?: number;
  fade?: number;
  smoothing?: number;
  inset?: number;
  draggable?: boolean;
  onChange: (index: number, item: string) => void;
  onActivate?: (index: number, item: string) => void;
  onInteractionStart?: () => void;
  onInteractionEnd?: () => void;
};

export default function OptionWheel({
  items,
  hrefs,
  selectedIndex,
  textColor = "#707070",
  activeColor = "#ffffff",
  side = "right",
  fontSize = 1.25,
  spacing = 1.55,
  curve = 1,
  tilt = 6,
  blur = 1.5,
  fade = 0.22,
  smoothing = 200,
  inset = 34,
  draggable = true,
  onChange,
  onActivate,
  onInteractionStart,
  onInteractionEnd,
}: OptionWheelProps) {
  const dragStart = useRef<number | null>(null);
  const dragIndex = useRef(selectedIndex);
  const didDrag = useRef(false);
  const lastWheelTime = useRef(0);

  const select = (nextIndex: number) => {
    const bounded = Math.max(0, Math.min(items.length - 1, nextIndex));
    if (bounded !== selectedIndex) onChange(bounded, items[bounded]);
  };

  const handleWheel = (event: WheelEvent<HTMLDivElement>) => {
    event.stopPropagation();
    event.preventDefault();
    const now = performance.now();
    if (now - lastWheelTime.current < smoothing) return;
    lastWheelTime.current = now;
    select(selectedIndex + (event.deltaY > 0 ? 1 : -1));
  };

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (!draggable) return;
    dragStart.current = event.clientY;
    dragIndex.current = selectedIndex;
    didDrag.current = false;
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (dragStart.current === null) return;
    if (Math.abs(dragStart.current - event.clientY) > 6) {
      didDrag.current = true;
      if (!event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.setPointerCapture(event.pointerId);
      }
    }
    const step = Math.round((dragStart.current - event.clientY) / 48);
    select(dragIndex.current + step);
  };

  const handlePointerEnd = (event: PointerEvent<HTMLDivElement>) => {
    dragStart.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  return (
    <div
      className={`option-wheel option-wheel-${side}`}
      role="listbox"
      aria-label="项目选择器"
      aria-activedescendant={`option-wheel-item-${selectedIndex}`}
      tabIndex={0}
      style={{
        "--wheel-text": textColor,
        "--wheel-active": activeColor,
        "--wheel-font-size": `${fontSize}rem`,
        "--wheel-inset": `${inset}px`,
        "--wheel-smoothing": `${smoothing}ms`,
      } as CSSProperties}
      onWheel={handleWheel}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerEnd}
      onPointerCancel={handlePointerEnd}
      onPointerEnter={onInteractionStart}
      onPointerLeave={onInteractionEnd}
      onFocus={onInteractionStart}
      onBlur={onInteractionEnd}
      onKeyDown={(event) => {
        if (event.key === "ArrowDown") { event.preventDefault(); select(selectedIndex + 1); }
        if (event.key === "ArrowUp") { event.preventDefault(); select(selectedIndex - 1); }
        if (event.key === "Home") { event.preventDefault(); select(0); }
        if (event.key === "End") { event.preventDefault(); select(items.length - 1); }
        if ((event.key === "Enter" || event.key === " ") && hrefs?.[selectedIndex]) {
          event.preventDefault();
          window.location.assign(hrefs[selectedIndex]);
        }
      }}
    >
      <span className="option-wheel-axis" aria-hidden="true" />
      {items.map((item, index) => {
        const offset = index - selectedIndex;
        const distance = Math.abs(offset);
        const vertical = offset * spacing * fontSize * 42;
        const curveDirection = side === "right" ? -1 : 1;
        const horizontal = Math.pow(distance, 1.45) * curve * 13 * curveDirection;
        const opacity = index === selectedIndex ? 1 : Math.max(0.16, 0.78 - distance * fade);
        const itemStyle = {
          "--wheel-y": `${vertical}px`,
          "--wheel-x": `${horizontal}px`,
          "--wheel-tilt": `${offset * tilt}deg`,
          "--wheel-blur": `${Math.min(distance * blur, 3.5)}px`,
          "--wheel-opacity": opacity,
          "--wheel-scale": index === selectedIndex ? 1 : Math.max(0.78, 0.94 - distance * 0.035),
        } as CSSProperties;
        const sharedProps = {
          id: `option-wheel-item-${index}`,
          className: `option-wheel-item ${index === selectedIndex ? "is-selected" : ""}`,
          role: "option",
          "aria-selected": index === selectedIndex,
          style: itemStyle,
        };

        if (hrefs?.[index]) {
          return (
            <a
              {...sharedProps}
              href={hrefs[index]}
              key={item}
              onClick={(event) => {
                if (didDrag.current) {
                  event.preventDefault();
                  return;
                }
                event.preventDefault();
                onActivate?.(index, item);
                window.location.assign(hrefs[index]);
              }}
            >{item}</a>
          );
        }

        return (
          <button
            {...sharedProps}
            type="button"
            key={item}
            onClick={() => {
              select(index);
              onActivate?.(index, item);
            }}
          >{item}</button>
        );
      })}
    </div>
  );
}
