"use client";

import { useRef, useState, type CSSProperties } from "react";
import OptionWheel from "./OptionWheel";
import XiaohongshuLink from "./XiaohongshuLink";
import { featuredProjects } from "./project-data";
import useCubeDepthLighting from "./useCubeDepthLighting";

const projects = [
  ...featuredProjects.map((project) => [project.name, project.chineseName] as const),
  ["Soft Signal", "柔软信号"], ["Morrow Studio", "明日工作室"], ["Common Ground", "共同地带"],
  ["Tiny Planet", "微型星球"], ["After Rain", "雨后计划"], ["Slow Object", "慢物件"],
  ["Good Neighbour", "好邻居"], ["Second Nature", "第二自然"], ["Open Kitchen", "开放厨房"],
  ["Paper Moon", "纸月亮"], ["Almost Home", "快到家了"], ["Shared Table", "共享餐桌"],
  ["Quiet Hours", "安静时刻"], ["New Ritual", "新日常"], ["Field Guide", "生活指南"],
  ["Little Things", "小事一桩"], ["Room Eleven", "十一号房间"], ["Sunday Press", "周日印刷所"],
] as const;

const toCubeThumbnail = (image: string) =>
  image
    .replace("/projects/", "/cube-thumbnails/")
    .replace(/\.(?:jpe?g|png)$/i, ".webp");

// The cube uses its own lightweight assets. Project pages keep the originals.
const projectImageGroups = featuredProjects.map((project) =>
  project.images.map(toCubeThumbnail),
);
const faces = ["front", "back", "right", "left", "top", "bottom"] as const;
const tilesPerFace = 6;

export default function Home() {
  const cubeRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(2);
  const [hovering, setHovering] = useState(false);
  const [hasSelectedProject, setHasSelectedProject] = useState(false);
  const selectedImages = projectImageGroups[active] ?? projectImageGroups[0];

  useCubeDepthLighting(cubeRef, active);

  const setCubeSpeed = (rate: number) => {
    cubeRef.current?.getAnimations().forEach((animation) => animation.updatePlaybackRate(rate));
  };

  const focusProject = (index: number) => {
    setActive(index);
    setHovering(true);
    setHasSelectedProject(true);
    setCubeSpeed(0.17);
  };

  const releaseProject = () => {
    setHovering(false);
    setCubeSpeed(1);
  };

  return (
    <main className="portfolio-shell">
      <header className="minimal-header home-header">
        <nav className="top-notes home-top-notes" aria-label="主导航">
          <a className="site-logo" href="/" aria-label="返回首页">
            <img src="/site-logo.png" alt="" width={40} height={40} />
          </a>
          <div className="top-nav-tabs" style={{ "--note-index": 2 } as CSSProperties}>
            <a href="/wine">Wine</a>
            <a href="/" aria-current="page">Home</a>
            <a href="/projects">Project</a>
          </div>
          <XiaohongshuLink />
        </nav>
      </header>

      <section className="portfolio-stage" id="project-showcase" aria-label="项目作品集">
        <div className="showcase-heading">
          <p className="showcase-kicker">Outstanding Works</p>
          <p className="showcase-title">
            <span>by UI Creation Camp</span>
            <span>Trainees</span>
          </p>
          <p className="showcase-cn-label">创造营学员作品</p>
        </div>

        <p className="showcase-intro">
          <span>No borrowed formulas.</span>
          <span>Build a visual language of your own</span>
        </p>

        <h1 aria-label="Wine">
          {["wine"].map((word) => (
            <span className="word-line" key={word}>
              {word.split("").map((letter, letterIndex) => {
                return (
                  <span
                    className={`word-letter word-letter-${letter}`}
                    key={`${word}-${letterIndex}`}
                    style={{ "--letter-index": letterIndex } as CSSProperties}
                  >{letter}</span>
                );
              })}
            </span>
          ))}
        </h1>

        <div className="cube-zone" aria-label={`${projects[active][1]} ${projects[active][0]}`}>
          <div className="cube-arrival">
            <div
              className={`cube-focus-scale ${hovering ? "is-focused" : ""}`}
              aria-hidden="true"
            >
              <div className="cube-entrance-rotation">
                <div className={`cube ${hovering ? "cube-focused" : ""}`} ref={cubeRef} aria-hidden="true">
                  {faces.map((face, faceIndex) => (
                    <div className={`cube-face cube-face-${face}`} key={face}>
                      {Array.from({ length: tilesPerFace }, (_, tileIndex) => {
                        const groupIndex = (faceIndex + tileIndex) % projectImageGroups.length;
                        const imageIndex = (faceIndex * 2 + tileIndex) % projectImageGroups[groupIndex].length;
                        const image = projectImageGroups[groupIndex][imageIndex];
                        const tileState = hovering ? "tile-muted" : "tile-default";
                        return <span
                          className={`cube-tile ${tileState}`}
                          key={`${face}-${tileIndex}`}
                          style={{ backgroundImage: `url("${image}")` }}
                        />;
                      })}
                    </div>
                  ))}
                  <div className="selected-project-panels">
                    {selectedImages.map((image, index) => (
                      <span
                        className={`selected-project-panel selected-project-panel-${index + 1}`}
                        key={`${projects[active][0]}-${index}`}
                        style={{ backgroundImage: `url("${image}")` }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <aside className="option-wheel-slot" id="project-list" aria-label="项目列表">
          <OptionWheel
            items={projects.slice(0, 6).map(([english]) => english)}
            hrefs={featuredProjects.map((project) => `/work/${project.slug}`)}
            selectedIndex={active}
            showSelection={hasSelectedProject}
            textColor="#6f6f6b"
            activeColor="#bafd38"
            side="right"
            fontSize={1.25}
            spacing={1.55}
            curve={1}
            tilt={6}
            blur={0.7}
            fade={0.22}
            smoothing={200}
            inset={34}
            draggable
            onChange={(index) => focusProject(index)}
            onInteractionStart={() => focusProject(active)}
            onInteractionEnd={releaseProject}
          />
        </aside>
      </section>
    </main>
  );
}
