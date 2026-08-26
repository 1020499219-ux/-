import type { CSSProperties } from "react";
import XiaohongshuLink from "../XiaohongshuLink";
import HoverProjectList from "./HoverProjectList";

export default function ProjectsPage() {
  return (
    <main className="projects-index-page">
      <header className="minimal-header home-header">
        <nav className="top-notes home-top-notes" aria-label="主导航">
          <div className="top-nav-tabs" style={{ "--note-index": 2 } as CSSProperties}>
            <a href="/wine">Wine</a>
            <a href="/">Home</a>
            <a href="/projects" aria-current="page">Project</a>
          </div>
          <XiaohongshuLink />
        </nav>
      </header>

      <section className="projects-index-stage" aria-label="项目列表">
        <HoverProjectList />
      </section>
    </main>
  );
}
