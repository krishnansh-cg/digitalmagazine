type Props = {
  id: string;
  label: string;
  icon?: string;
  selected: boolean;
  onClick: () => void;
  compact?: boolean;
};

export function ChoiceCard({ id, label, icon, selected, onClick, compact = false }: Props) {
  return (
    <button
      type="button"
      className={`choice-card ${selected ? "is-selected" : ""} ${compact ? "is-compact" : ""}`}
      onClick={onClick}
      aria-pressed={selected}
      data-testid={`choice-${id}`}
    >
      {icon ? <span className="choice-icon" aria-hidden="true">{icon}</span> : null}
      <span>{label}</span>
      <span className="choice-check" aria-hidden="true">✓</span>
    </button>
  );
}
