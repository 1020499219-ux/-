"use client";

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { featuredProjects } from "../project-data";

export default function HoverProjectList() {
  const containerRef = useRef<HTMLDivElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const targetPosition = useRef({ x: 0, y: 0 });
  const currentPosition = useRef({ x: 0, y: 0 });
  const [hovered, setHovered] = useState<number | null>(null);

  useEffect(() => {
    let frame = 0;

    const followPointer = () => {
      const current = currentPosition.current;
      const target = targetPosition.current;
      current.x += (target.x - current.x) * 0.14;
      current.y += (target.y - current.y) * 0.14;

      if (previewRef.current) {
        previewRef.current.style.transform = `translate3d(${current.x}px, ${current.y}px, 0) translate(-50%, -50%)`;
      }

      frame = requestAnimationFrame(followPointer);
    };

    frame = requestAnimationFrame(followPointer);
    return () => cancelAnimationFrame(frame);
  }, []);

  const updatePointer = (event: PointerEvent<HTMLDivElement>) => {
    const bounds = containerRef.current?.getBoundingClientRect();
    if (!bounds) return;

    targetPosition.current = {
      x: event.clientX - bounds.left + 210,
      y: event.clientY - bounds.top,
    };

    if (currentPosition.current.x === 0 && currentPosition.current.y === 0) {
      currentPosition.current = targetPosition.current;
    }
  };

  const previewProject = (index: number) => {
    if (hovered !== index) {
      window.dispatchEvent(new CustomEvent("portfolio:sound", { detail: { kind: "slide" } }));
    }
    setHovered(index);
  };

  return (
    <div
      className={`hover-project-list ${hovered !== null ? "has-active-project" : ""}`}
      ref={containerRef}
      onPointerMove={updatePointer}
      onPointerLeave={() => setHovered(null)}
    >
      <div className="project-hover-preview" ref={previewRef} aria-hidden="true">
        {featuredProjects.map((project, index) => {
          const position = hovered === null || index > hovered ? 1 : index < hovered ? -1 : 0;
          return (
            <span
              className="project-hover-image"
              key={project.slug}
              style={{ "--preview-position": `${position * 100}%` } as CSSProperties}
            >
              <img src={project.images[0]} alt="" />
            </span>
          );
        })}
      </div>

      <nav className="project-name-list" aria-label="全部项目">
        {featuredProjects.map((project, index) => (
          <a
            className={hovered === index ? "is-hovered" : ""}
            href={`/work/${project.slug}`}
            key={project.slug}
            style={{ "--project-index": index } as CSSProperties}
            onPointerEnter={() => previewProject(index)}
            onFocus={() => previewProject(index)}
            onBlur={() => setHovered(null)}
          >
            <span>{project.name}</span>
            <small>{project.chineseName}</small>
          </a>
        ))}
      </nav>
    </div>
  );
}
