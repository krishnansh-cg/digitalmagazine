/* eslint-disable @next/next/no-img-element -- This motif is a tiny local SVG. */
import type { ReaderEvidenceCard } from "@/src/game/types";
import { ASSET_PATHS } from "@/src/assets/assetManifest";
import { CardReveal, EvidenceReveal } from "@/src/components/Motion";
import { MemberAvatar } from "@/src/components/CartoonAvatar";

export function ReaderEvidenceCards({
  cards,
  selectable = false,
  selectedIndex = null,
  strongestIndex = null,
  pulseStrongest = false,
  onSelect,
  compact = false,
}: {
  cards: ReaderEvidenceCard[];
  selectable?: boolean;
  selectedIndex?: number | null;
  strongestIndex?: number | null;
  pulseStrongest?: boolean;
  onSelect?: (index: number) => void;
  compact?: boolean;
}) {
  return (
    <EvidenceReveal compact={compact}>
      {cards.map((card, index) => {
        const statusClass =
          card.status === "Got it"
            ? "is-got-it"
            : card.status === "Almost"
              ? "is-almost"
              : "is-missed";
        const className = `reader-evidence-card ${statusClass} ${
          selectedIndex === index ? "is-selected" : ""
        } ${
          pulseStrongest && strongestIndex === index
            ? "is-strongest-clue"
            : ""
        }`;
        const content = (
          <>
            <img className="evidence-card-motif" src={ASSET_PATHS.motifs.evidence} alt="" aria-hidden="true" />
            <div className="reader-card-top">
              <span className="evidence-avatar" aria-hidden="true">
                <MemberAvatar
                  member={{
                    name: card.name,
                    avatar: card.avatar,
                    avatarType: card.avatarType,
                    role: "",
                    confirmed: true,
                    selfieCaptures: 0,
                  }}
                  size="small"
                />
              </span>
              <span className="evidence-name">{card.name}</span>
              <b>{card.status}</b>
            </div>
            <small>Picked</small>
            <strong>{card.choiceLabel}</strong>
            <p>{card.reason}</p>
            {selectable ? <i className="evidence-pick-mark">✓</i> : null}
          </>
        );

        return selectable ? (
          <CardReveal
            as="button"
            type="button"
            className={className}
            key={`${card.name}-${index}`}
            index={index}
            onClick={() => onSelect?.(index)}
            aria-pressed={selectedIndex === index}
            data-testid={`evidence-card-${index}`}
          >
            {content}
          </CardReveal>
        ) : (
          <CardReveal as="article" className={className} key={`${card.name}-${index}`} index={index}>
            {content}
          </CardReveal>
        );
      })}
    </EvidenceReveal>
  );
}
