"use client";

import { useEffect, useMemo, useState, type CSSProperties } from "react";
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

  useEffect(() => {
    const updateProgress = () => {
      const contentScrollable = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      setProgress(Math.min(100, Math.max(0, (window.scrollY / contentScrollable) * 100)));
    };

    updateProgress();
    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress);
    return () => {
      window.removeEventListener("scroll", updateProgress);
      window.removeEventListener("resize", updateProgress);
    };
  }, []);

  return (
    <main className="project-detail-page">
      <header className="minimal-header home-header detail-header">
        <nav className="top-notes home-top-notes" aria-label="主导航">
          <div className="top-nav-tabs" style={{ "--note-index": 2 } as CSSProperties}>
            <a href="/wine">Wine</a>
            <a href="/">Home</a>
            <a href="/projects" aria-current="page">Project</a>
          </div>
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

    </main>
  );
}
