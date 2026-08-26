"use client";

import {
  useEffect,
  useId,
  useRef,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
} from "react";

type WarpTextProps = {
  text: string;
  color?: string;
  warpStrength?: number;
  warpScale?: number;
  speed?: number;
  pointerInfluence?: number;
  pointerStrength?: number;
  refraction?: number;
  ripple?: boolean;
  fontSize?: string;
  fontWeight?: number;
  style?: CSSProperties;
};

export default function WarpText({
  text,
  color = "currentColor",
  warpStrength = 0.08,
  warpScale = 1.7,
  speed = 0.55,
  pointerInfluence = 0.42,
  pointerStrength = 0.38,
  refraction = 0.018,
  ripple = true,
  fontSize = "inherit",
  fontWeight = 650,
  style,
}: WarpTextProps) {
  const rootRef = useRef<HTMLSpanElement>(null);
  const displacementRef = useRef<SVGFEDisplacementMapElement>(null);
  const turbulenceRef = useRef<SVGFETurbulenceElement>(null);
  const frameRef = useRef<number | null>(null);
  const pointerRef = useRef({ x: 0.5, y: 0.5 });
  const glyphPositionsRef = useRef<number[]>([]);
  const filterId = `wine-warp-${useId().replace(/:/g, "")}`;

  useEffect(() => {
    return () => {
      if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
    };
  }, []);

  const stopWarp = () => {
    if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
    frameRef.current = null;
    displacementRef.current?.setAttribute("scale", "0");
    rootRef.current?.classList.remove("is-warping");
    rootRef.current?.querySelectorAll<HTMLElement>(".wine-warp-glyph").forEach((glyph) => {
      glyph.style.transform = "";
      glyph.style.filter = "";
      glyph.classList.remove("is-warp-active");
    });
  };

  const runWarp = (time: number) => {
    const root = rootRef.current;
    if (!root) return;

    const ripplePhase = Math.sin(time * speed * 0.0035);

    let strongestInfluence = 0;

    root.querySelectorAll<HTMLElement>(".wine-warp-glyph").forEach((glyph, index) => {
      const glyphPosition = glyphPositionsRef.current[index] ?? (text.length === 1 ? 0.5 : index / (text.length - 1));
      const distance = Math.abs(pointerRef.current.x - glyphPosition);
      const rawInfluence = Math.max(0, 1 - distance / Math.max(pointerInfluence, 0.01));
      const influence = rawInfluence * rawInfluence * (3 - 2 * rawInfluence);
      const wave = ripple ? Math.sin(time * speed * 0.006 + index * warpScale) : 0;
      const localPointerX = (pointerRef.current.x - glyphPosition) / Math.max(pointerInfluence, 0.01);
      const bend = localPointerX * pointerStrength * 8 * influence;
      const lift = (0.5 - pointerRef.current.y) * pointerStrength * 8 * influence;
      const rippleY = wave * warpStrength * 12 * influence;
      const stretchY = 1 + influence * pointerStrength * 0.035;
      const stretchX = 1 - influence * pointerStrength * 0.018;
      const isActive = influence > 0.035;

      strongestInfluence = Math.max(strongestInfluence, influence);
      glyph.classList.toggle("is-warp-active", isActive);
      glyph.style.filter = isActive ? `url(#${filterId})` : "";
      glyph.style.transform = isActive
        ? `translate3d(${bend}px,${lift + rippleY}px,0) skewY(${bend * 0.12}deg) scale3d(${stretchX},${stretchY},1)`
        : "";
    });

    const refractionScale = Math.min(
      14,
      Math.max(4, root.clientHeight * warpStrength * warpScale * 0.45),
    ) * (refraction / 0.018) * strongestInfluence;
    displacementRef.current?.setAttribute(
      "scale",
      String(Math.max(0, refractionScale + ripplePhase * pointerStrength * 1.5 * strongestInfluence)),
    );
    turbulenceRef.current?.setAttribute(
      "baseFrequency",
      `${0.004 + pointerRef.current.x * 0.003} ${0.016 + pointerRef.current.y * 0.01 + ripplePhase * 0.0025}`,
    );
    frameRef.current = requestAnimationFrame(runWarp);
  };

  const startWarp = (event: ReactPointerEvent<HTMLSpanElement>) => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const root = rootRef.current;
    if (root) {
      glyphPositionsRef.current = Array.from(root.querySelectorAll<HTMLElement>(".wine-warp-glyph")).map((glyph) => {
        const letter = glyph.parentElement as HTMLElement | null;
        if (!letter || root.clientWidth === 0) return 0.5;
        return (letter.offsetLeft + letter.offsetWidth / 2) / root.clientWidth;
      });
    }
    updatePointer(event);
    window.dispatchEvent(new CustomEvent("portfolio:sound", { detail: { kind: "warp" } }));
    rootRef.current?.classList.add("is-warping");
    if (frameRef.current === null) frameRef.current = requestAnimationFrame(runWarp);
  };

  const updatePointer = (event: ReactPointerEvent<HTMLSpanElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    pointerRef.current = {
      x: Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width)),
      y: Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height)),
    };
  };

  return (
    <>
      <span
        className="word-line wine-warp-word"
        ref={rootRef}
        aria-hidden="true"
        onPointerEnter={startWarp}
        onPointerMove={updatePointer}
        onPointerLeave={stopWarp}
        style={{
          ...style,
          color,
          fontSize,
          fontWeight,
        }}
      >
        {text.split("").map((letter, letterIndex) => (
          <span
            className={`word-letter word-letter-${letter}`}
            key={`${letter}-${letterIndex}`}
            style={{ "--letter-index": letterIndex } as CSSProperties}
          >
            <span className="wine-warp-glyph">{letter}</span>
          </span>
        ))}
      </span>
      <svg className="wine-warp-filter" aria-hidden="true">
        <filter
          id={filterId}
          x="-45%"
          y="-45%"
          width="190%"
          height="190%"
          colorInterpolationFilters="sRGB"
        >
          <feTurbulence
            ref={turbulenceRef}
            type="fractalNoise"
            baseFrequency="0.006 0.021"
            numOctaves="2"
            seed="7"
            result="noise"
          />
          <feDisplacementMap
            ref={displacementRef}
            in="SourceGraphic"
            in2="noise"
            scale="0"
            xChannelSelector="R"
            yChannelSelector="B"
          />
        </filter>
      </svg>
    </>
  );
}
