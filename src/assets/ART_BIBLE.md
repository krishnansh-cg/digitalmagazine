# Digital Magazine Mission — 2.5D Art Bible

## Visual style

Bright editorial 2.5D: clean clay-like forms, layered paper surfaces, softly
bevelled devices, and simple newsroom props. The finish is premium and playful
without becoming toy-like, realistic, comic-book, cyberpunk, or hacker themed.
Shapes stay readable at Chromebook scale and support the existing low-text UI.

## Colour language

- Mission violet: `#5B3DF5` — navigation, progress, primary actions.
- Coral: `#FF7B69` — Researcher, friendly warnings, warm accents.
- Teal: `#2AB7A9` — Designer, clarity, positive evidence.
- Golden yellow: `#F1A62B` — Test Runner, attention, celebration.
- Berry: `#E45769` — stamps and small editorial accents.
- Cream: `#FFFAF2` — main light-mode environment.
- Paper white: `#FFFFFF` — cards and magazine surfaces.
- Ink: `#211946` — text and high-contrast edges.
- Soft lavender: `#EEE9FF` — depth planes and quiet backgrounds.

Colour is purposeful: violet guides action, coral signals “pause”, teal marks
clarity, and yellow rewards progress. No neon green, black-terminal palettes,
ominous red glows, or dark cybersecurity motifs.

## Perspective

Use a gentle three-quarter isometric/orthographic view with a shallow 18–22°
downward camera angle. Vertical lines remain almost vertical. Background props
may lean into perspective at the edges, while the central 55% stays calm for UI.
Card illustrations use a front-biased three-quarter view and strong silhouette.

## Light direction

One soft key light from the upper left, a weaker cool fill from the upper right,
and a faint warm bounce from below. Highlights sit on upper-left bevels.
Lighting must match across every zone, character, icon, and prop.

## Edge treatment

Rounded geometry, clean antialiased silhouettes, 2–4 px equivalent soft bevels,
and a restrained lavender rim on pale objects. No heavy black outlines, jagged
comic edges, glossy plastic glare, or photoreal micro-detail.

## Character proportions

- Swifty: compact helper bird, large readable head, small rounded body, short
  wings, smooth feather masses, and simple dot eyes. Never more than 18% of a
  full screen.
- Children: friendly bust portraits with heads about 45% of the asset height,
  natural facial proportions, small clean features, varied hair silhouettes,
  shoulders visible, and no exaggerated “chibi” treatment.
- Hands and gestures use simple mitten-like forms with clear posing.

## Texture level

Very low texture density. Use a subtle paper grain or soft clay speckle at
2–4% opacity. Faces and icons remain clean. Avoid noise, scratches, grunge,
fabric weave, realistic pores, or busy patterns.

## Depth treatment

Use three layers:

1. soft environment plane;
2. mid-depth furniture or editorial props near the edges;
3. small foreground accents that never cover controls.

Objects use shallow extrusion and soft bevels. Depth supports grouping; it does
not compete with reading.

## Shadow style

Soft, short contact shadows with 18–24 px equivalent blur and 10–16% violet-gray
opacity. Background objects may use a broad ambient shadow. Transparent assets
contain no baked cast shadow; CSS supplies any context-specific grounding.

## Background density

- Central 55%: low detail and even contrast for game UI.
- Middle ring: sparse furniture, shelves, paper, screens, or lab props.
- Outer 18%: most decorative detail.
- Maximum four prop clusters per background.
- No embedded text, logos, UI panels, faces, or story-specific answers.

Each zone is distinct:

- Intro Newsroom — welcoming studio, sunrise warmth, magazine wall and news desk.
- News Desk — active creation studio, paper trays, colour swatches, layout tools.
- Reader Lab — mint/lavender testing area, reading lamps, observation cards.
- Revision Room — coral/teal workshop, moveable panels, magnifier and edit tools.
- Completion Celebration — bright newsroom stage, paper confetti and spotlights.

## Transparent-asset rules

- Generate on a perfectly flat `#00FF00` chroma-key field unless green appears
  in the subject, then use `#FF00FF`.
- The key field has no gradient, texture, floor, reflection, or lighting change.
- Subjects have generous 10% padding, crisp silhouettes, and no cast shadow.
- Remove the key locally with soft matte and despill.
- Validate an alpha channel, transparent corners, clean edges, and no key fringe.
- CSS adds drop shadows so the same asset works on every palette.
- Every generated asset has a CSS/SVG fallback and never blocks interaction.

## Image dimensions and formats

| Asset | Generated master | Shipped size | Format |
| --- | ---: | ---: | --- |
| Zone background | 2048×1152 | 1600×900 | opaque WebP |
| Swifty pose | 1024×1024 | 384×384 | alpha WebP |
| Danger illustration | 1024×1024 | 512×512 | alpha WebP |
| Cartoon avatar | 1024×1024 | 256×256 | alpha WebP |
| Role icon | 96×96 viewBox | responsive | SVG |
| Magazine motif | 96–240 px viewBox | responsive | SVG |
| Layout thumbnail | 180×120 viewBox | responsive | SVG |

Backgrounds use `object-fit: cover` with a centered focal point. Transparent art
uses `object-fit: contain`. Later-stage backgrounds are lazy loaded; only the
current and next zone are requested.

## Naming conventions

- Backgrounds: `bg-{zone}.webp`
- Swifty: `swifty-{pose}.webp`
- Dangers: `danger-{danger-id}.webp`
- Avatars: `avatar-{avatar-id}.webp`
- Roles: `role-{role-id}.svg`
- Magazine/supporting art: `{family}-{purpose}.svg`
- Chroma masters: `source-{final-name}.png` in temporary generation work only

Names are lowercase kebab-case. Final assets live below
`public/assets/mission/`. Source descriptions, alt text, loading behaviour, and
fallbacks are recorded in `src/assets/assetManifest.ts`.
