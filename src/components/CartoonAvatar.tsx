/* eslint-disable @next/next/no-img-element -- Phase 8 art is pre-sized, optimized, and locally served. */
import { CARTOON_AVATARS } from "@/src/data/missionData";
import type { TeamMember } from "@/src/game/types";
import { ASSET_PATHS } from "@/src/assets/assetManifest";

export function CartoonAvatar({
  avatarId,
  size = "medium",
}: {
  avatarId: string;
  size?: "small" | "medium" | "large";
}) {
  const avatar = CARTOON_AVATARS.find((item) => item.id === avatarId) ?? CARTOON_AVATARS[0];
  return (
    <span
      className={`cartoon-avatar cartoon-${size} hair-${avatar.style}`}
      style={{
        "--avatar-skin": avatar.skin,
        "--avatar-hair": avatar.hair,
        "--avatar-shirt": avatar.shirt,
      } as React.CSSProperties}
      aria-hidden="true"
    >
      <img
        className="cartoon-avatar-art"
        src={ASSET_PATHS.avatars[avatar.id as keyof typeof ASSET_PATHS.avatars]}
        alt=""
        width="256"
        height="256"
        loading="lazy"
        decoding="async"
        onError={(event) => {
          event.currentTarget.hidden = true;
        }}
      />
      <i className="cartoon-neck" />
      <i className="cartoon-shirt" />
      <i className="cartoon-ear ear-left" />
      <i className="cartoon-ear ear-right" />
      <i className="cartoon-head">
        <i className="cartoon-hair" />
        <i className="cartoon-eye eye-left" />
        <i className="cartoon-eye eye-right" />
        <i className="cartoon-smile" />
      </i>
    </span>
  );
}

export function MemberAvatar({
  member,
  size = "medium",
}: {
  member: TeamMember;
  size?: "small" | "medium" | "large";
}) {
  if (member.avatarType === "selfie" && member.avatar.startsWith("data:image/")) {
    // Device-local data URLs should not pass through an image optimizer.
    return <img className={`selfie-avatar avatar-${size}`} src={member.avatar} alt="" />;
  }
  return <CartoonAvatar avatarId={member.avatar} size={size} />;
}
