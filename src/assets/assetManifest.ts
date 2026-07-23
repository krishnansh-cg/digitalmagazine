export type MissionAsset = {
  id: string;
  filename: string;
  path: string;
  use: string;
  alt: string;
  sourceDescription: string;
  fallback: string;
  width: number;
  height: number;
  format: "webp" | "svg";
  transparent: boolean;
};

const generated2p5d = "Generated with Codex image generation from the Phase 8 art bible.";
const authoredSvg = "Hand-authored SVG following the Phase 8 art bible.";

function asset(
  id: string,
  path: string,
  use: string,
  alt: string,
  sourceDescription: string,
  fallback: string,
  width: number,
  height: number,
  format: MissionAsset["format"],
  transparent: boolean,
): MissionAsset {
  return {
    id,
    filename: path.split("/").at(-1) ?? path,
    path,
    use,
    alt,
    sourceDescription,
    fallback,
    width,
    height,
    format,
    transparent,
  };
}

export const ASSET_PATHS = {
  backgrounds: {
    intro: "/assets/mission/backgrounds/intro-newsroom.webp",
    newsDesk: "/assets/mission/backgrounds/news-desk.webp",
    readerLab: "/assets/mission/backgrounds/reader-lab.webp",
    revisionRoom: "/assets/mission/backgrounds/revision-room.webp",
    completion: "/assets/mission/backgrounds/completion-celebration.webp",
  },
  swifty: {
    neutral: "/assets/mission/swifty/swifty-neutral.webp",
    pointing: "/assets/mission/swifty/swifty-pointing.webp",
    thinking: "/assets/mission/swifty/swifty-thinking.webp",
    warning: "/assets/mission/swifty/swifty-warning.webp",
    celebrating: "/assets/mission/swifty/swifty-celebrating.webp",
  },
  dangers: {
    "shared-password": "/assets/mission/dangers/danger-password.webp",
    "game-chat-link": "/assets/mission/dangers/danger-game-link.webp",
    "personal-details": "/assets/mission/dangers/danger-personal-details.webp",
    "online-meet": "/assets/mission/dangers/danger-online-friend.webp",
  },
  avatars: {
    mika: "/assets/mission/avatars/avatar-mika.webp",
    ari: "/assets/mission/avatars/avatar-ari.webp",
    zoya: "/assets/mission/avatars/avatar-zoya.webp",
    leo: "/assets/mission/avatars/avatar-leo.webp",
    nia: "/assets/mission/avatars/avatar-nia.webp",
    sam: "/assets/mission/avatars/avatar-sam.webp",
    iman: "/assets/mission/avatars/avatar-iman.webp",
    kai: "/assets/mission/avatars/avatar-kai.webp",
  },
  roles: {
    researcher: "/assets/mission/icons/role-researcher.svg",
    writer: "/assets/mission/icons/role-writer.svg",
    designer: "/assets/mission/icons/role-designer.svg",
    "test-runner": "/assets/mission/icons/role-test-runner.svg",
  },
  icons: {
    safety: "/assets/mission/icons/safety-shield.svg",
    warning: "/assets/mission/icons/gentle-warning.svg",
  },
  layouts: {
    "split-spotlight": "/assets/mission/layouts/split-spotlight.svg",
    "hero-story": "/assets/mission/layouts/hero-story.svg",
    "story-scroll": "/assets/mission/layouts/story-scroll.svg",
  },
  motifs: {
    paper: "/assets/mission/motifs/paper-panel.svg",
    evidence: "/assets/mission/motifs/evidence-card.svg",
  },
  stamps: {
    published: "/assets/mission/stamps/published.svg",
    signed: "/assets/mission/stamps/signed.svg",
  },
  props: {
    pencilCup: "/assets/mission/props/pencil-cup.svg",
  },
} as const;

export const MISSION_ASSETS: MissionAsset[] = [
  asset("bg-intro", ASSET_PATHS.backgrounds.intro, "Intro newsroom backdrop", "", generated2p5d, "Cream-to-lavender CSS gradient", 1600, 900, "webp", false),
  asset("bg-news-desk", ASSET_PATHS.backgrounds.newsDesk, "Team, danger, message, and design backdrop", "", generated2p5d, "Cream CSS background with edge shapes", 1600, 900, "webp", false),
  asset("bg-reader-lab", ASSET_PATHS.backgrounds.readerLab, "Reader Lab backdrop", "", generated2p5d, "Pale teal CSS gradient", 1600, 900, "webp", false),
  asset("bg-revision", ASSET_PATHS.backgrounds.revisionRoom, "Diagnosis and revision backdrop", "", generated2p5d, "Warm cream CSS gradient", 1600, 900, "webp", false),
  asset("bg-completion", ASSET_PATHS.backgrounds.completion, "Completion celebration backdrop", "", generated2p5d, "Cream CSS background with confetti", 1600, 900, "webp", false),

  asset("swifty-neutral", ASSET_PATHS.swifty.neutral, "Neutral Swifty prompt pose", "Swifty, the friendly newsroom bird", generated2p5d, "Round S mascot mark", 384, 384, "webp", true),
  asset("swifty-pointing", ASSET_PATHS.swifty.pointing, "Swifty points toward the next action", "Swifty points to the next step", generated2p5d, "Round S mascot mark", 384, 384, "webp", true),
  asset("swifty-thinking", ASSET_PATHS.swifty.thinking, "Swifty thinking hint pose", "Swifty thinks about a clue", generated2p5d, "Round S mascot mark", 384, 384, "webp", true),
  asset("swifty-warning", ASSET_PATHS.swifty.warning, "Swifty gives a gentle warning", "Swifty gives a gentle warning", generated2p5d, "Round S mascot mark", 384, 384, "webp", true),
  asset("swifty-celebrating", ASSET_PATHS.swifty.celebrating, "Swifty celebrates progress", "Swifty celebrates", generated2p5d, "Round S mascot mark", 384, 384, "webp", true),

  asset("danger-shared-password", ASSET_PATHS.dangers["shared-password"], "Shared password danger card", "Two children passing a game password", generated2p5d, "Key icon in a CSS illustration", 512, 512, "webp", true),
  asset("danger-game-chat-link", ASSET_PATHS.dangers["game-chat-link"], "Unknown link danger card", "A hand pauses before an unknown game link", generated2p5d, "Link icon in a CSS illustration", 512, 512, "webp", true),
  asset("danger-personal-details", ASSET_PATHS.dangers["personal-details"], "Personal details danger card", "A hand protects private details in a chat", generated2p5d, "Chat icon in a CSS illustration", 512, 512, "webp", true),
  asset("danger-online-meet", ASSET_PATHS.dangers["online-meet"], "Online friend meeting danger card", "A child pauses before sharing a meeting place", generated2p5d, "Map pin icon in a CSS illustration", 512, 512, "webp", true),

  ...Object.entries(ASSET_PATHS.avatars).map(([id, path]) =>
    asset(`avatar-${id}`, path, `${id} cartoon avatar`, `${id} cartoon avatar`, generated2p5d, "CSS cartoon avatar", 256, 256, "webp", true),
  ),
  ...Object.entries(ASSET_PATHS.roles).map(([id, path]) =>
    asset(`role-${id}`, path, `${id} role icon`, `${id} role`, authoredSvg, "Role emoji", 64, 64, "svg", true),
  ),

  asset("icon-safety", ASSET_PATHS.icons.safety, "Safe-step marker", "Safety shield", authoredSvg, "Shield emoji", 64, 64, "svg", true),
  asset("icon-warning", ASSET_PATHS.icons.warning, "Gentle warning marker", "Warning sign", authoredSvg, "Warning emoji", 64, 64, "svg", true),
  ...Object.entries(ASSET_PATHS.layouts).map(([id, path]) =>
    asset(`layout-${id}`, path, `${id} layout thumbnail`, `${id} page layout`, authoredSvg, "CSS layout blocks", 160, 96, "svg", true),
  ),
  asset("motif-paper", ASSET_PATHS.motifs.paper, "Paper panel motif", "", authoredSvg, "Rounded cream card", 320, 220, "svg", true),
  asset("motif-evidence", ASSET_PATHS.motifs.evidence, "Reader evidence card motif", "", authoredSvg, "Speech bubble icon", 120, 120, "svg", true),
  asset("stamp-published", ASSET_PATHS.stamps.published, "Publish animation stamp", "Published star stamp", authoredSvg, "CSS circle stamp", 100, 100, "svg", true),
  asset("stamp-signed", ASSET_PATHS.stamps.signed, "Team co-sign stamp", "Signed check stamp", authoredSvg, "CSS signed label", 100, 100, "svg", true),
  asset("prop-pencil-cup", ASSET_PATHS.props.pencilCup, "Small newsroom pencil cup", "", authoredSvg, "CSS stationery shapes", 96, 96, "svg", true),
];

export function getMissionAsset(id: string) {
  return MISSION_ASSETS.find((asset) => asset.id === id);
}
