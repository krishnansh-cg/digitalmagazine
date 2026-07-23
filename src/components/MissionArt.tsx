"use client";

/* eslint-disable @next/next/no-img-element -- Art is pre-optimized WebP/SVG with explicit responsive sizing. */
import { useEffect } from "react";
import { ASSET_PATHS } from "@/src/assets/assetManifest";
import { STAGES, type StageId } from "@/src/config/stages";

const STAGE_BACKGROUNDS: Record<StageId, string> = {
  intro: ASSET_PATHS.backgrounds.intro,
  team: ASSET_PATHS.backgrounds.newsDesk,
  danger: ASSET_PATHS.backgrounds.newsDesk,
  message: ASSET_PATHS.backgrounds.newsDesk,
  identity: ASSET_PATHS.backgrounds.newsDesk,
  publish: ASSET_PATHS.backgrounds.newsDesk,
  handoff: ASSET_PATHS.backgrounds.readerLab,
  reader: ASSET_PATHS.backgrounds.readerLab,
  evidence: ASSET_PATHS.backgrounds.readerLab,
  diagnose: ASSET_PATHS.backgrounds.revisionRoom,
  fix: ASSET_PATHS.backgrounds.revisionRoom,
  retest: ASSET_PATHS.backgrounds.readerLab,
  reflect: ASSET_PATHS.backgrounds.revisionRoom,
  cosign: ASSET_PATHS.backgrounds.revisionRoom,
  complete: ASSET_PATHS.backgrounds.completion,
};

function nextDistinctBackground(stage: StageId) {
  const index = STAGES.findIndex((item) => item.id === stage);
  const current = STAGE_BACKGROUNDS[stage];
  return STAGES.slice(index + 1)
    .map((item) => STAGE_BACKGROUNDS[item.id])
    .find((path) => path !== current);
}

export function StageBackdrop({ stage }: { stage: StageId }) {
  const source = STAGE_BACKGROUNDS[stage];

  useEffect(() => {
    const nextSource = nextDistinctBackground(stage);
    if (!nextSource) return;
    const image = new Image();
    image.decoding = "async";
    image.src = nextSource;
  }, [stage]);

  return (
    <div className={`stage-backdrop backdrop-${stage}`} aria-hidden="true">
      <img
        key={source}
        src={source}
        alt=""
        width="1600"
        height="900"
        loading={stage === "intro" ? "eager" : "lazy"}
        fetchPriority={stage === "intro" ? "high" : "auto"}
        decoding="async"
      />
    </div>
  );
}

export function RoleIcon({
  roleId,
  className = "",
}: {
  roleId: string;
  className?: string;
}) {
  const source = ASSET_PATHS.roles[roleId as keyof typeof ASSET_PATHS.roles];
  if (!source) return null;
  return <img className={`role-art-icon ${className}`} src={source} alt="" aria-hidden="true" />;
}

export type SwiftyPose = keyof typeof ASSET_PATHS.swifty;

export function SwiftyArt({
  pose = "neutral",
  className = "",
  decorative = false,
}: {
  pose?: SwiftyPose;
  className?: string;
  decorative?: boolean;
}) {
  const alt = decorative ? "" : {
    neutral: "Swifty, the friendly newsroom bird",
    pointing: "Swifty points to the next step",
    thinking: "Swifty thinks about a clue",
    warning: "Swifty gives a gentle warning",
    celebrating: "Swifty celebrates",
  }[pose];
  return (
    <img
      className={`swifty-art swifty-pose-${pose} ${className}`}
      src={ASSET_PATHS.swifty[pose]}
      alt={alt}
      width="384"
      height="384"
      loading={pose === "neutral" ? "eager" : "lazy"}
      decoding="async"
    />
  );
}
