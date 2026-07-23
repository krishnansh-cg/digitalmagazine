import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Digital Magazine Mission",
  description: "Build, test, and improve a safety magazine with your team.",
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
};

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
