import type { Metadata } from "next";
import { headers } from "next/headers";
import "./globals.css";

const title = "Digital Magazine Mission";
const description = "Pick a danger, build a clear safety message, and test it with your team.";

export async function generateMetadata(): Promise<Metadata> {
  const requestHeaders = await headers();
  const host =
    requestHeaders.get("x-forwarded-host") ??
    requestHeaders.get("host") ??
    "digital-magazine-mission.convegenius-7979.chatgpt.site";
  const protocol = requestHeaders.get("x-forwarded-proto") ?? "https";
  let origin = "https://digital-magazine-mission.convegenius-7979.chatgpt.site";
  try {
    origin = new URL(`${protocol}://${host}`).origin;
  } catch {
    // Keep the production fallback for malformed proxy headers.
  }
  const socialImage = `${origin}/og.png`;

  return {
    title,
    description,
    icons: {
      icon: "/favicon.svg",
      shortcut: "/favicon.svg",
    },
    openGraph: {
      title,
      description,
      type: "website",
      images: [{ url: socialImage, width: 1536, height: 1024, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [socialImage],
    },
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
