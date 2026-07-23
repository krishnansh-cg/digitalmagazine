export function SwiftyPrompt({ children, tone = "default" }: { children: string; tone?: "default" | "good" | "warn" }) {
  return (
    <div className={`swifty-prompt swifty-${tone}`} role="status">
      <span className="swifty-mark" aria-hidden="true">S</span>
      <span>{children}</span>
    </div>
  );
}
