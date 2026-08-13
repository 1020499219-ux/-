import type { CSSProperties } from "react";
import XiaohongshuLink from "../XiaohongshuLink";
import HoverProjectList from "./HoverProjectList";

export default function ProjectsPage() {
  return (
    <main className="projects-index-page">
      <header className="minimal-header home-header">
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

      <section className="projects-index-stage" aria-label="项目列表">
        <HoverProjectList />
      </section>
    </main>
  );
}
