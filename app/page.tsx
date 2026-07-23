import type { Metadata } from "next";
import { GameApp } from "@/src/GameApp";

export const metadata: Metadata = {
  title: "Digital Magazine Mission",
  description: "A team cyber-safety mission for Grade 4.",
};

export default function Home() {
  return <GameApp />;
}
