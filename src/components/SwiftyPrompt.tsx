import { SwiftyArt, type SwiftyPose } from "@/src/components/MissionArt";

export function SwiftyPrompt({
  children,
  tone = "default",
  pose,
}: {
  children: string;
  tone?: "default" | "good" | "warn";
  pose?: SwiftyPose;
}) {
  const shownPose = pose ?? (tone === "good" ? "celebrating" : tone === "warn" ? "warning" : "pointing");
  return (
    <div className={`swifty-prompt swifty-${tone}`} role="status">
      <SwiftyArt pose={shownPose} decorative />
      <span>{children}</span>
    </div>
  );
}
