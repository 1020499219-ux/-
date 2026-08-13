import type { CSSProperties } from "react";

const XIAOHONGSHU_PROFILE_URL =
  "https://www.xiaohongshu.com/user/profile/574572d65e87e74f6dc973f7?xsec_token=ABmo4JIHr7ShoECft7L_G3RZ6E6OrkoYKv-vJ_bhQEigc=&xsec_source=pc_user";

export default function XiaohongshuLink() {
  return (
    <a
      className="top-note top-note-camp top-note-social"
      style={{ "--note-index": 4 } as CSSProperties}
      href={XIAOHONGSHU_PROFILE_URL}
      target="_blank"
      rel="noreferrer noopener"
      aria-label="在小红书打开温酒大人主页（新标签页）"
    >
      <span>小红书：温酒大人</span>
      <svg className="top-note-social-arrow" aria-hidden="true" viewBox="0 0 12 12" width="12" height="12">
        <path d="M3 9 9 3M4.5 3H9v4.5" />
      </svg>
    </a>
  );
}
