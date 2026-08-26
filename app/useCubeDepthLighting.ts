"use client";

import { useEffect, type RefObject } from "react";

type DepthItem = {
  element: HTMLElement;
  kind: "tile" | "selected";
  localPosition: DOMPoint;
  localNormal: DOMPoint;
};

const clamp = (value: number, minimum: number, maximum: number) =>
  Math.min(maximum, Math.max(minimum, value));

const smoothstep = (value: number) => {
  const t = clamp(value, 0, 1);
  return t * t * (3 - 2 * t);
};

const matrixFor = (element: Element) => {
  const transform = getComputedStyle(element).transform;
  return transform === "none" ? new DOMMatrixReadOnly() : new DOMMatrixReadOnly(transform);
};

// The rear 40% stays close to black, the middle band falls away quickly,
// and the nearest third keeps a long, bright highlight range.
const brightnessFromDepth = (depth: number) => {
  if (depth < 0.4) return 0.16 + smoothstep(depth / 0.4) * 0.16;
  if (depth < 0.65) return 0.32 + smoothstep((depth - 0.4) / 0.25) * 0.5;
  return 0.82 + smoothstep((depth - 0.65) / 0.35) * 0.18;
};

const contrastFromDepth = (depth: number) => {
  if (depth < 0.4) return 0.78 + smoothstep(depth / 0.4) * 0.06;
  if (depth < 0.65) return 0.84 + smoothstep((depth - 0.4) / 0.25) * 0.1;
  return 0.94 + smoothstep((depth - 0.65) / 0.35) * 0.06;
};

const buildDepthItems = (cube: HTMLElement): DepthItem[] => {
  const tiles = Array.from(cube.querySelectorAll<HTMLElement>(".cube-tile"));
  const panels = Array.from(cube.querySelectorAll<HTMLElement>(".selected-project-panel"));

  const tileItems = tiles.flatMap<DepthItem>((element) => {
    const face = element.closest<HTMLElement>(".cube-face");
    if (!face) return [];

    const faceMatrix = matrixFor(face);
    const x = element.offsetLeft + element.offsetWidth / 2 - face.clientWidth / 2;
    const y = element.offsetTop + element.offsetHeight / 2 - face.clientHeight / 2;

    return [{
      element,
      kind: "tile",
      localPosition: faceMatrix.transformPoint(new DOMPoint(x, y, 0, 1)),
      localNormal: faceMatrix.transformPoint(new DOMPoint(0, 0, 1, 0)),
    }];
  });

  const panelItems = panels.map<DepthItem>((element) => {
    const panelMatrix = matrixFor(element);
    const transformedCenter = panelMatrix.transformPoint(new DOMPoint(0, 0, 0, 1));
    const x = element.offsetLeft + element.offsetWidth / 2 - cube.clientWidth / 2;
    const y = element.offsetTop + element.offsetHeight / 2 - cube.clientHeight / 2;

    return {
      element,
      kind: "selected",
      localPosition: new DOMPoint(
        x + transformedCenter.x,
        y + transformedCenter.y,
        transformedCenter.z,
        1,
      ),
      localNormal: panelMatrix.transformPoint(new DOMPoint(0, 0, 1, 0)),
    };
  });

  return [...tileItems, ...panelItems];
};

export default function useCubeDepthLighting(
  cubeRef: RefObject<HTMLDivElement | null>,
  geometryKey: number,
) {
  useEffect(() => {
    const cube = cubeRef.current;
    if (!cube) return;

    let items = buildDepthItems(cube);
    let frame = 0;
    let previousTime = performance.now();
    let running = true;
    const currentBrightness = new WeakMap<HTMLElement, number>();
    const currentContrast = new WeakMap<HTMLElement, number>();

    const render = (time: number) => {
      if (!running) return;

      const cubeMatrix = matrixFor(cube);
      const focused = cube.classList.contains("cube-focused");
      const visibleItems = items.filter((item) => item.kind === "tile" || focused);
      const projected = visibleItems.map((item) => ({
        item,
        position: cubeMatrix.transformPoint(item.localPosition),
        normal: cubeMatrix.transformPoint(item.localNormal),
      }));

      let farthestDepth = Infinity;
      let nearestDepth = -Infinity;
      projected.forEach(({ position }) => {
        farthestDepth = Math.min(farthestDepth, position.z);
        nearestDepth = Math.max(nearestDepth, position.z);
      });

      const depthRange = Math.max(1, nearestDepth - farthestDepth);
      const deltaSeconds = Math.min(0.05, Math.max(0, (time - previousTime) / 1000));
      const damping = 1 - Math.exp(-deltaSeconds * 8.5);
      previousTime = time;

      projected.forEach(({ item, position, normal }) => {
        const normalizedDepth = clamp((position.z - farthestDepth) / depthRange, 0, 1);
        const depthBrightness = brightnessFromDepth(normalizedDepth);
        const depthContrast = contrastFromDepth(normalizedDepth);
        const normalLength = Math.hypot(normal.x, normal.y, normal.z) || 1;
        const facingCamera = smoothstep((normal.z / normalLength + 1) / 2);
        const orientationFactor = 0.88 + facingCamera * 0.12;

        // Depth establishes the hierarchy. Orientation can only shade a surface
        // slightly further; it never lifts a rear image back into competition.
        const targetBrightness = clamp(
          depthBrightness * orientationFactor,
          0.15,
          1,
        );
        const brightness = currentBrightness.get(item.element) ?? targetBrightness;
        const contrast = currentContrast.get(item.element) ?? depthContrast;
        const nextBrightness = brightness + (targetBrightness - brightness) * damping;
        const nextContrast = contrast + (depthContrast - contrast) * damping;

        currentBrightness.set(item.element, nextBrightness);
        currentContrast.set(item.element, nextContrast);
        item.element.style.setProperty("--cube-brightness", nextBrightness.toFixed(3));
        item.element.style.setProperty("--cube-contrast", nextContrast.toFixed(3));
      });

      frame = requestAnimationFrame(render);
    };

    const resizeObserver = new ResizeObserver(() => {
      items = buildDepthItems(cube);
    });
    resizeObserver.observe(cube);

    const syncVisibility = () => {
      running = !document.hidden;
      if (running) {
        previousTime = performance.now();
        frame = requestAnimationFrame(render);
      } else {
        cancelAnimationFrame(frame);
      }
    };

    document.addEventListener("visibilitychange", syncVisibility);
    frame = requestAnimationFrame(render);

    return () => {
      running = false;
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      document.removeEventListener("visibilitychange", syncVisibility);
    };
  }, [cubeRef, geometryKey]);
}
