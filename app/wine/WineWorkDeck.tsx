"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

const deckProjects = [
  { src: "/wine-works/wine-01.webp", alt: "温酒个人作品 01", label: "Wenjiu 01" },
  { src: "/wine-works/wine-02.webp", alt: "温酒个人作品 02", label: "Wenjiu 02" },
  { src: "/wine-works/wine-03.webp", alt: "温酒个人作品 03", label: "Wenjiu 03" },
  { src: "/wine-works/wine-04.webp", alt: "温酒个人作品 04", label: "Wenjiu 04" },
  { src: "/wine-works/wine-05.webp", alt: "温酒个人作品 05", label: "Wenjiu 05" },
] as const;
const cycleDuration = 6100;
const exitAt = 4800;

export default function WineWorkDeck() {
  const deckRef = useRef<HTMLDivElement>(null);
  const [cycle, setCycle] = useState(0);
  const [isExiting, setIsExiting] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncPreference = () => setReduceMotion(mediaQuery.matches);
    const observer = new IntersectionObserver(
      ([entry]) => setIsVisible(entry.isIntersecting && !document.hidden),
      { threshold: 0.1 },
    );
    const syncVisibility = () => setIsVisible(!document.hidden);

    syncPreference();
    const stage = deckRef.current?.closest(".wine-stage");
    if (stage) observer.observe(stage);
    mediaQuery.addEventListener("change", syncPreference);
    document.addEventListener("visibilitychange", syncVisibility);

    return () => {
      observer.disconnect();
      mediaQuery.removeEventListener("change", syncPreference);
      document.removeEventListener("visibilitychange", syncVisibility);
    };
  }, []);

  useEffect(() => {
    if (reduceMotion || !isVisible) {
      setIsExiting(false);
      return;
    }

    const exitTimer = window.setTimeout(() => setIsExiting(true), exitAt);
    const restartTimer = window.setTimeout(() => {
      setIsExiting(false);
      setCycle((current) => current + 1);
    }, cycleDuration);

    return () => {
      window.clearTimeout(exitTimer);
      window.clearTimeout(restartTimer);
    };
  }, [cycle, isVisible, reduceMotion]);

  return (
    <div
      className={`wine-work-deck${isExiting ? " is-exiting" : ""}`}
      ref={deckRef}
      role="group"
      aria-label="温酒作品卡片自动循环展示"
    >
      {deckProjects.map((project, index) => (
        <figure
          className="wine-work-card"
          key={`${cycle}-${project.src}`}
          aria-hidden={index !== 0}
          style={{
            "--arrival-delay": `${980 + (deckProjects.length - index - 1) * 420}ms`,
          } as CSSProperties}
        >
          <img src={project.src} alt={index === 0 ? project.alt : ""} />
          <figcaption>{project.label}</figcaption>
        </figure>
      ))}
    </div>
  );
}
