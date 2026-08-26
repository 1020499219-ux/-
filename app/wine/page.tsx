import type { CSSProperties } from "react";
import XiaohongshuLink from "../XiaohongshuLink";
import WarpText from "./WarpText";
import WineWorkDeck from "./WineWorkDeck";

export default function WinePage() {
  return (
    <main className="wine-page">
      <header className="minimal-header home-header">
        <nav className="top-notes home-top-notes" aria-label="主导航">
          <a className="site-logo" href="/" aria-label="返回首页">
            <img src="/site-logo.png" alt="" width={40} height={40} />
          </a>
          <div className="top-nav-tabs" style={{ "--note-index": 2 } as CSSProperties}>
            <a href="/wine" aria-current="page">Wine</a>
            <a href="/">Home</a>
            <a href="/projects">Project</a>
          </div>
          <XiaohongshuLink />
        </nav>
      </header>

      <section className="wine-stage" aria-labelledby="wine-about-title">
        <div className="wine-about-copy">
          <h2 id="wine-about-title">About Wenjiu</h2>
          <p>
            Wenjiu is a senior UI and experience designer, creative practitioner,
            and mentor focused on digital experiences, visual systems, and
            distinctive portfolio expression.
          </p>
        </div>

        <WineWorkDeck />

        <div className="wine-cn-copy">
          <p>
            温酒发起的UI 创造营，面向从零基础到进阶创作阶段的设计学习者，围绕 UI 视觉、UX
            思维、作品集与求职能力展开。
          </p>
          <p>
            通过直播主课、一对一辅导和真实项目实践，帮助学员把零散知识逐步转化为可展示、可求职、可持续成长的设计能力，并建立属于自己的视觉判断与创作方法。
          </p>
        </div>

        <h1 aria-label="Wine">
          <WarpText
            text="wine"
            color="#f8f5ff"
            warpStrength={0.07}
            warpScale={1.4}
            speed={0.45}
            pointerInfluence={0.24}
            pointerStrength={0.34}
            refraction={0.018}
            ripple
            fontSize="inherit"
            fontWeight={650}
            style={{ height: "100%" }}
          />
        </h1>
      </section>
    </main>
  );
}
