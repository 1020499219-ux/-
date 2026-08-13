export type FeaturedProject = {
  slug: string;
  name: string;
  chineseName: string;
  description: string;
  focus: string;
  year: string;
  role: string;
  images: readonly string[];
};

export const featuredProjects: readonly FeaturedProject[] = [
  {
    slug: "quickshot",
    name: "Quickshot APP",
    chineseName: "快枪 APP",
    description: "A live-event product experience shaped around discovery, ticketing and the energy of being there.",
    focus: "UI/UX · Visual System",
    year: "2024",
    role: "Product Design",
    images: [
      "/projects/quickshot/cover.jpg",
      "/projects/quickshot/hover-01.jpg",
      "/projects/quickshot/hover-02.jpg",
      "/projects/quickshot/hover-03.jpg",
      "/projects/quickshot/hover-04.jpg",
      "/projects/quickshot/hover-05.jpg",
    ],
  },
  {
    slug: "qutopia",
    name: "Qutopia",
    chineseName: "趣托邦",
    description: "A playful social platform where shared interests become new communities, identities and offline connections.",
    focus: "UI/UX · Brand Experience",
    year: "2025",
    role: "Product & Visual Design",
    images: [
      "/projects/qutopia/cover.jpg",
      "/projects/qutopia/hover-01.jpg",
      "/projects/qutopia/hover-02.jpg",
      "/projects/qutopia/hover-03.jpg",
      "/projects/qutopia/hover-04.jpg",
      "/projects/qutopia/hover-05.jpg",
    ],
  },
  {
    slug: "liuwan",
    name: "LiuWan",
    chineseName: "遛弯",
    description: "A city-walk companion that turns everyday routes, local stories and small discoveries into a shared journey.",
    focus: "UI/UX · IP Design",
    year: "2026",
    role: "Product & Character Design",
    images: [
      "/projects/liuwan/cover.jpg",
      "/projects/liuwan/hover-01.jpg",
      "/projects/liuwan/hover-02.jpg",
      "/projects/liuwan/hover-03.jpg",
      "/projects/liuwan/hover-04.jpg",
      "/projects/liuwan/hover-05.jpg",
    ],
  },
  {
    slug: "heli",
    name: "Heli",
    chineseName: "盒哩",
    description: "A gifting experience that brings dates, relationships and surprise moments together in one expressive system.",
    focus: "UI/UX · Visual Identity",
    year: "2026",
    role: "Product Design",
    images: [
      "/projects/heli/cover.jpg",
      "/projects/heli/hover-01.jpg",
      "/projects/heli/hover-02.jpg",
      "/projects/heli/hover-03.jpg",
      "/projects/heli/hover-04.jpg",
      "/projects/heli/hover-05.jpg",
      "/projects/heli/hover-06.jpg",
    ],
  },
  {
    slug: "wucifang",
    name: "Wucifang",
    chineseName: "物次方",
    description: "A youth-oriented marketplace that combines collectible discovery, community exchange and expressive digital identity.",
    focus: "UI/UX · Visual Definition",
    year: "2025",
    role: "Product & Visual Design",
    images: [
      "/projects/wucifang/cover.jpg",
      "/projects/wucifang/hover-01.jpg",
      "/projects/wucifang/hover-02.jpg",
      "/projects/wucifang/hover-03.jpg",
      "/projects/wucifang/hover-04.jpg",
      "/projects/wucifang/hover-05.jpg",
    ],
  },
  {
    slug: "sniff-city",
    name: "Sniff City",
    chineseName: "嗅嗅城市",
    description: "A curious city-exploration service that helps people collect routes, hidden places and personal discoveries.",
    focus: "UI/UX · IP Design",
    year: "2026",
    role: "Product & Visual Design",
    images: [
      "/projects/sniff-city/cover.jpg",
      "/projects/sniff-city/hover-01.jpg",
      "/projects/sniff-city/hover-02.jpg",
      "/projects/sniff-city/hover-03.jpg",
      "/projects/sniff-city/hover-04.jpg",
      "/projects/sniff-city/hover-05.jpg",
      "/projects/sniff-city/hover-06.jpg",
    ],
  },
] as const;

export const projectBySlug = (slug: string) => featuredProjects.find((project) => project.slug === slug);
