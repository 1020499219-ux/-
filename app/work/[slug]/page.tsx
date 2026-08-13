"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { useParams } from "next/navigation";
import XiaohongshuLink from "../../XiaohongshuLink";
import { featuredProjects, projectBySlug } from "../../project-data";

export default function ProjectDetailPage() {
  const params = useParams<{ slug: string }>();
  const slug = Array.isArray(params.slug) ? params.slug[0] : params.slug;
  const project = useMemo(() => projectBySlug(slug) ?? featuredProjects[0], [slug]);
  const nextProject = useMemo(() => {
    const currentIndex = featuredProjects.findIndex((item) => item.slug === project.slug);
    return featuredProjects[(currentIndex + 1) % featuredProjects.length];
  }, [project.slug]);
  const [progress, setProgress] = useState(0);
  const [isOutroActive, setIsOutroActive] = useState(false);
  const [outroGrowth, setOutroGrowth] = useState(0);
  const [outroType, setOutroType] = useState({ chineseScale: 1, lineWidth: 0 });
  const outroShellRef = useRef<HTMLElement>(null);
  const outroRef = useRef<HTMLElement>(null);
  const chineseTitleRef = useRef<HTMLElement>(null);
  const englishTitleRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let animationFrame = 0;
    let currentGrowth = 0;
    let targetGrowth = 0;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const animateGrowth = () => {
      animationFrame = 0;
      if (reducedMotion) {
        currentGrowth = targetGrowth;
        setOutroGrowth(currentGrowth);
        setIsOutroActive(currentGrowth > 0.02);
        return;
      }

      currentGrowth += (targetGrowth - currentGrowth) * 0.12;

      if (Math.abs(targetGrowth - currentGrowth) < 0.0005) {
        currentGrowth = targetGrowth;
      }

      setOutroGrowth(currentGrowth);
      setIsOutroActive(currentGrowth > 0.02);
      if (currentGrowth !== targetGrowth) {
        animationFrame = window.requestAnimationFrame(animateGrowth);
      }
    };

    const updateProgress = () => {
      const outroTop = outroShellRef.current?.offsetTop ?? document.documentElement.scrollHeight;
      const contentScrollable = Math.max(1, outroTop - window.innerHeight);
      setProgress(Math.min(100, Math.max(0, (window.scrollY / contentScrollable) * 100)));

      const shell = outroShellRef.current;
      if (shell) {
        const headerHeight = window.innerWidth <= 720 ? 106 : 68;
        const stageHeight = Math.max(1, window.innerHeight - headerHeight);
        const scrollRange = Math.max(1, shell.offsetHeight - stageHeight);
        const anticipation = Math.min(88, window.innerHeight * 0.08);
        targetGrowth = Math.min(1, Math.max(0, (window.innerHeight + anticipation - shell.getBoundingClientRect().top) / scrollRange));
        if (!animationFrame) animationFrame = window.requestAnimationFrame(animateGrowth);
      }
    };

    updateProgress();
    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress);
    return () => {
      window.cancelAnimationFrame(animationFrame);
      window.removeEventListener("scroll", updateProgress);
      window.removeEventListener("resize", updateProgress);
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    const alignOutroTitles = () => {
      const chineseWidth = chineseTitleRef.current?.offsetWidth ?? 0;
      const englishWidth = englishTitleRef.current?.offsetWidth ?? 0;
      if (!chineseWidth || !englishWidth || cancelled) return;

      const next = {
        chineseScale: englishWidth / chineseWidth,
        lineWidth: englishWidth,
      };
      setOutroType((current) =>
        Math.abs(current.chineseScale - next.chineseScale) < 0.001 &&
        Math.abs(current.lineWidth - next.lineWidth) < 0.5
          ? current
          : next,
      );
    };

    document.fonts?.ready.then(alignOutroTitles);
    const observer = new ResizeObserver(alignOutroTitles);
    if (chineseTitleRef.current) observer.observe(chineseTitleRef.current);
    if (englishTitleRef.current) observer.observe(englishTitleRef.current);
    window.addEventListener("resize", alignOutroTitles);

    return () => {
      cancelled = true;
      observer.disconnect();
      window.removeEventListener("resize", alignOutroTitles);
    };
  }, []);

  const outroPairStyle = {
    "--outro-chinese-scale": outroType.chineseScale,
    "--outro-line-width": outroType.lineWidth ? `${outroType.lineWidth}px` : "auto",
  } as CSSProperties;

  return (
    <main className="project-detail-page">
      <header className="minimal-header home-header detail-header">
        <nav className="top-notes home-top-notes" aria-label="主导航">
          <span className="top-note top-note-wall" style={{ "--note-index": 0 } as CSSProperties}>(Wall-Facing)</span>
          <span className="top-note top-note-plan" style={{ "--note-index": 1 } as CSSProperties}>(Plan)</span>
          <div className="top-nav-tabs" style={{ "--note-index": 2 } as CSSProperties}>
            <a href="/">Home</a>
            <a href="/projects" aria-current="page">Project</a>
          </div>
          <span className="top-note top-note-one" style={{ "--note-index": 3 } as CSSProperties}>One-on-One</span>
          <XiaohongshuLink />
        </nav>
      </header>

      <div className="detail-layout">
        <aside className="detail-meta" aria-label="项目资料">
          <dl>
            <div>
              <dt>WORK</dt>
              <dd>{project.name}</dd>
            </div>
            <div>
              <dt>DESCRIPTION</dt>
              <dd>{project.description}</dd>
            </div>
            <div>
              <dt>FOCUS</dt>
              <dd>{project.focus}</dd>
            </div>
            <div>
              <dt>YEAR</dt>
              <dd>{project.year}</dd>
            </div>
            <div>
              <dt>ROLE</dt>
              <dd>{project.role}</dd>
            </div>
          </dl>

          <div className="detail-scroll-progress" aria-label={`页面进度 ${Math.round(progress)}%`}>
            <span>{Math.round(progress)}%</span>
            <div className="detail-progress-track" aria-hidden="true">
              <i style={{ "--detail-progress": progress / 100 } as CSSProperties} />
            </div>
          </div>
        </aside>

        <section className="detail-media-list" aria-label={`${project.name} 项目图片`}>
          {project.images.map((image, index) => (
            <figure className="detail-media-frame" key={image}>
              <img
                src={image}
                alt={`${project.name} project image ${index + 1}`}
                loading={index === 0 ? "eager" : "lazy"}
              />
              <figcaption>{String(index + 1).padStart(2, "0")}</figcaption>
            </figure>
          ))}

          <section className="detail-next-work" aria-label={`${project.name} 当前项目`}>
            <span>CURRENT WORK</span>
            <span className="detail-next-title">
              <strong>{project.name}</strong>
              <span className="detail-next-chinese">{project.chineseName}</span>
            </span>
            <a href={`/work/${nextProject.slug}`} aria-label={`查看下一个项目：${nextProject.name}`}>→</a>
          </section>
        </section>
      </div>

      <section className="detail-end-shell" ref={outroShellRef}>
        <div className="detail-end-stage">
          <section
            className={`detail-end-reveal${isOutroActive ? " is-active" : ""}`}
            ref={outroRef}
            aria-label="Winemaster"
            style={{ "--outro-growth": 0.22 + outroGrowth * 0.78 } as CSSProperties}
          >
            <div className="detail-end-marquee">
              <div className="detail-end-track">
                <div className="detail-end-sequence">
                  <span className="detail-end-pair" style={outroPairStyle}>
                    <strong ref={chineseTitleRef}>温酒大人</strong>
                    <span ref={englishTitleRef}>winemaster</span>
                  </span>
                  <span className="detail-end-pair" style={outroPairStyle}>
                    <strong>温酒大人</strong>
                    <span>winemaster</span>
                  </span>
                </div>
                <div className="detail-end-sequence" aria-hidden="true">
                  <span className="detail-end-pair" style={outroPairStyle}>
                    <strong>温酒大人</strong>
                    <span>winemaster</span>
                  </span>
                  <span className="detail-end-pair" style={outroPairStyle}>
                    <strong>温酒大人</strong>
                    <span>winemaster</span>
                  </span>
                </div>
              </div>
            </div>
          </section>
        </div>
      </section>

    </main>
  );
}
