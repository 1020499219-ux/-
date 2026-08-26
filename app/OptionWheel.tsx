"use client";

import { useRef, type CSSProperties, type PointerEvent, type WheelEvent } from "react";

type OptionWheelProps = {
  items: readonly string[];
  hrefs?: readonly string[];
  selectedIndex: number;
  showSelection?: boolean;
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
  onInteractionStart?: (index: number, item: string) => void;
  onInteractionEnd?: () => void;
};

export default function OptionWheel({
  items,
  hrefs,
  selectedIndex,
  showSelection = true,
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
    if (bounded !== selectedIndex) {
      window.dispatchEvent(new CustomEvent("portfolio:sound", { detail: { kind: "step" } }));
      onChange(bounded, items[bounded]);
    }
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
      aria-activedescendant={showSelection ? `option-wheel-item-${selectedIndex}` : undefined}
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
        const isSelected = showSelection && index === selectedIndex;
        const opacity = isSelected ? 1 : Math.max(0.16, 0.78 - distance * fade);
        const itemBlur = Math.min(distance * blur, 3.5);
        const itemScale = isSelected ? 1 : Math.max(0.78, 0.94 - distance * 0.035);
        const entranceDirection = index % 2 === 0 ? 1 : -1;
        const entranceX = entranceDirection * (14 + Math.min(distance, 4) * 2.5);
        const entranceTilt = entranceDirection * (3 + Math.min(distance, 3) * 0.65);
        const itemStyle = {
          "--wheel-y": `${vertical}px`,
          "--wheel-x": `${horizontal}px`,
          "--wheel-tilt": `${offset * tilt}deg`,
          "--wheel-blur": `${itemBlur}px`,
          "--wheel-opacity": opacity,
          "--wheel-scale": itemScale,
          "--wheel-entry-x": `${entranceX}px`,
          "--wheel-entry-x-tail": `${entranceX * 0.12}px`,
          "--wheel-entry-tilt": `${entranceTilt}deg`,
          "--wheel-entry-tilt-tail": `${entranceTilt * 0.12}deg`,
          "--wheel-entry-blur": `${itemBlur + 8 + Math.min(distance, 4) * 0.55}px`,
          "--wheel-entry-blur-tail": `${itemBlur + 1.4}px`,
          "--wheel-entry-opacity": Math.max(0.08, opacity * 0.42),
          "--wheel-entry-opacity-tail": Math.max(0.14, opacity * 0.88),
          "--wheel-entry-scale": itemScale * 0.95,
          "--wheel-entry-scale-tail": itemScale * 0.995,
          "--wheel-entry-delay": `${Math.min(distance * 12, 48)}ms`,
        } as CSSProperties;
        const sharedProps = {
          id: `option-wheel-item-${index}`,
          className: `option-wheel-item ${isSelected ? "is-selected" : ""}`,
          role: "option",
          "aria-selected": isSelected,
          style: itemStyle,
        };

        if (hrefs?.[index]) {
          return (
            <a
              {...sharedProps}
              href={hrefs[index]}
              key={item}
              onPointerEnter={() => onInteractionStart?.(index, item)}
              onPointerLeave={onInteractionEnd}
              onFocus={() => onInteractionStart?.(index, item)}
              onBlur={onInteractionEnd}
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
            onPointerEnter={() => onInteractionStart?.(index, item)}
            onPointerLeave={onInteractionEnd}
            onFocus={() => onInteractionStart?.(index, item)}
            onBlur={onInteractionEnd}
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
