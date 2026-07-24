"use client";

import type {
  ComponentPropsWithoutRef,
  CSSProperties,
  ElementType,
  HTMLAttributes,
  ReactNode,
} from "react";
import { useEffect, useRef } from "react";

export const MOTION_TIMING = {
  button: 150,
  card: 220,
  panel: 280,
  screen: 420,
  publish: 820,
} as const;

export function ScreenTransition({
  stage,
  children,
}: {
  stage: string;
  children: ReactNode;
}) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    focusNewHeading(containerRef.current);
  }, [stage]);

  return (
    <div
      className="screen-transition"
      data-stage={stage}
      key={stage}
      ref={containerRef}
    >
      {children}
    </div>
  );
}

export function FadeSwap({
  swapKey,
  children,
  className = "",
}: {
  swapKey: string | number;
  children: ReactNode;
  className?: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    focusNewHeading(containerRef.current);
  }, [swapKey]);

  return (
    <div className={`fade-swap ${className}`} key={swapKey} ref={containerRef}>
      {children}
    </div>
  );
}

export function StageIntro({
  eyebrow,
  title,
  instruction,
}: {
  eyebrow?: string;
  title: string;
  instruction: string;
}) {
  return (
    <header className="screen-heading stage-intro">
      {eyebrow ? <span className="eyebrow">{eyebrow}</span> : null}
      <h1>{title}</h1>
      <p>{instruction}</p>
    </header>
  );
}

type CardRevealElement = "button" | "article" | "div";

type CardRevealProps<T extends CardRevealElement = "div"> = {
  as?: T;
  children: ReactNode;
  index?: number;
} & Omit<ComponentPropsWithoutRef<T>, "as" | "children">;

export function CardReveal<T extends CardRevealElement = "div">({
  as,
  children,
  className = "",
  index = 0,
  style,
  ...props
}: CardRevealProps<T>) {
  const Component = (as ?? "div") as ElementType;
  return (
    <Component
      className={`card-reveal ${className}`}
      style={{ "--reveal-index": index, ...style } as CSSProperties}
      {...props}
    >
      {children}
    </Component>
  );
}

export function RoleFocus({
  active,
  children,
  className = "",
  ...props
}: HTMLAttributes<HTMLDivElement> & {
  active: boolean;
  children: ReactNode;
}) {
  return (
    <div
      className={`role-focus ${active ? "is-role-active" : ""} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

export function SuccessPulse({
  active = true,
  children,
  className = "",
}: {
  active?: boolean;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`success-pulse ${active ? "is-active" : ""} ${className}`}>
      {children}
    </div>
  );
}

export function PublishTransition({
  published,
  children,
}: {
  published: boolean;
  children: ReactNode;
}) {
  return (
    <div className={`publish-stage publish-transition ${published ? "is-published" : ""}`}>
      {children}
    </div>
  );
}

export function EvidenceReveal({
  children,
  compact = false,
}: {
  children: ReactNode;
  compact?: boolean;
}) {
  return (
    <div className={`reader-evidence-cards evidence-reveal ${compact ? "is-compact" : ""}`}>
      {children}
    </div>
  );
}

export function SignOffStamp({ children }: { children: ReactNode }) {
  return <em className="cosign-stamp sign-off-stamp">{children}</em>;
}

function focusNewHeading(container: HTMLDivElement | null) {
  if (!container || typeof document === "undefined") return;
  const active = document.activeElement;
  if (active && active !== document.body && container.contains(active)) return;
  const heading = container.querySelector<HTMLHeadingElement>("h1");
  if (!heading) return;
  heading.tabIndex = -1;
  heading.focus({ preventScroll: true });
}
