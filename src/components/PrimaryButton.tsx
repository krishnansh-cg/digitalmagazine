import type { ButtonHTMLAttributes, ReactNode } from "react";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  children: ReactNode;
  icon?: string;
};

export function PrimaryButton({ children, icon = "→", className = "", ...props }: Props) {
  return (
    <button className={`primary-button ${className}`} data-testid="primary-action" {...props}>
      <span>{children}</span>
      <span aria-hidden="true">{icon}</span>
    </button>
  );
}
