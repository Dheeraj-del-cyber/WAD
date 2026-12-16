---
version: alpha
name: Worksruthi Redline
description: A stark, high-impact identity system built around oversized condensed headlines, minimal chrome, and a single aggressive accent.
colors:
  primary: "#e33529"
  secondary: "#1c1b1a"
  tertiary: "#f3f3e9"
  neutral: "#e5e7eb"
  surface: "#f3f3e9"
  on-surface: "#e33529"
  background: "#f3f3e9"
  text: "#e33529"
  accent: "#e33529"
  border: "#e5e7eb"
  muted: "#1c1b1a"
  error: "#e33529"
typography:
  headline-display:
    fontFamily: Impact
    fontSize: 196.325px
    fontWeight: 400
    lineHeight: 236px
    letterSpacing: 0px
  headline-lg:
    fontFamily: Impact
    fontSize: 96px
    fontWeight: 400
    lineHeight: 1
    letterSpacing: 0px
  headline-md:
    fontFamily: Impact
    fontSize: 55.2px
    fontWeight: 400
    lineHeight: 55.2px
    letterSpacing: 0px
  headline-sm:
    fontFamily: Impact
    fontSize: 32px
    fontWeight: 400
    lineHeight: 1
    letterSpacing: 0px
  body-lg:
    fontFamily: Geist
    fontSize: 20px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: Geist
    fontSize: 18px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0px
  body-sm:
    fontFamily: Geist
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  label-lg:
    fontFamily: Geist
    fontSize: 19.2px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  label-md:
    fontFamily: Geist
    fontSize: 16px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  label-sm:
    fontFamily: Geist
    fontSize: 14px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0px
  paragraph-display:
    fontFamily: Impact
    fontSize: 16px
    fontWeight: 400
    lineHeight: 153.133px
    letterSpacing: 0px
rounded:
  none: 0px
  sm: 4px
  md: 8px
  lg: 12px
  xl: 16px
  full: 9999px
spacing:
  xs: 6px
  sm: 24px
  md: 38px
  lg: 48px
  xl: 154px
  gutter: 24px
  section: 154px
  base: 16px
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.secondary}"
    typography: "{typography.label-lg}"
    rounded: "{rounded.sm}"
    padding: "16px 26px"
    height: "52px"
  button-secondary:
    backgroundColor: "transparent"
    textColor: "{colors.primary}"
    typography: "{typography.label-lg}"
    rounded: "{rounded.sm}"
    padding: "16px 26px"
    height: "52px"
  button-link:
    backgroundColor: "transparent"
    textColor: "{colors.primary}"
    typography: "{typography.label-lg}"
    rounded: "{rounded.none}"
    padding: "0px"
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    rounded: "{rounded.md}"
    padding: "16px"
  input:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.secondary}"
    rounded: "{rounded.sm}"
    padding: "16px"
  chip:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.primary}"
    typography: "{typography.label-sm}"
    rounded: "{rounded.full}"
    padding: "6px 12px"
---

# Worksruthi Redline

## Overview

This system feels loud, editorial, and intentionally minimal: one huge condensed voice, one vivid red accent, and almost no decorative softness. It reads as confident and provocative rather than playful, with a poster-like composition that privileges scale over density. The overall tone is stark but clean, aimed at an audience that can handle strong visual hierarchy and a bold brand presence.

## Colors

- **Primary (#e33529):** A saturated red-orange used for the hero wordmark, active text, strong calls to action, and the core accent identity. It carries nearly all the expressive energy in the system.
- **Secondary (#1c1b1a):** A near-black used sparingly for contrast on button text and for anchoring dark UI moments. It helps keep the red from feeling visually flat.
- **Tertiary (#f3f3e9):** A warm off-white background tone that softens the contrast slightly compared with pure white. It gives the layout a paper-like editorial feel.
- **Neutral (#e5e7eb):** A restrained border gray used for subtle structural separation in cards and containers. It should remain quiet and never compete with the accent.
- **Surface (#f3f3e9):** The default card and page surface, matching the warm background for a nearly seamless field.
- **On-surface (#e33529):** The default text color on surfaces, preserving the brand’s red-forward personality even in neutral containers.
- **Error (#e33529):** Error states should reuse the same red family rather than introducing a second warning color. This keeps the palette disciplined and highly branded.

## Typography

The typography system is split between Impact for display hierarchy and Geist for practical UI copy. Impact provides the dramatic, compressed, poster-style headlines seen in the screenshot, while Geist brings clarity and legibility for buttons, labels, and secondary content. The visual language is mostly sentence case with no visible uppercase tracking treatment; letter spacing stays at zero for maximum punch and density.

- `headline-display`, `headline-lg`, and `headline-md` are the expressive hero tiers for oversized statements, section titles, and page-level impact.
- `headline-sm` is the smallest display tier for compact but still brand-heavy headings.
- `body-lg`, `body-md`, and `body-sm` support readable interface text in Geist, with modest line heights and no extra tracking.
- `label-lg`, `label-md`, and `label-sm` are used for buttons, metadata, and controls where crisp readability matters more than drama.
- `paragraph-display` captures the unusual long-line-height treatment visible in the source; use it only when recreating that highly stylized editorial rhythm.

## Layout

The layout is spacious and centered around a very large vertical rhythm rather than a dense grid. Generous section spacing, especially the `xl` and `section` scale, creates long breathing room around the hero and keeps the composition feeling like a poster with a lot of negative space. Use a fixed, intentional container width for content blocks, but allow the hero to dominate the viewport with broad horizontal margins and minimal competing elements.

Spacing should follow a few strong steps rather than many micro-increments. Use `xs` for tight internal adjustments, `sm` for component separation, `md` and `lg` for section and module spacing, and reserve `xl` for major page breaks. Cards and panels should stay lightly padded at 16px, while page-level sections should feel expansive and editorial.

## Elevation & Depth

The system is essentially flat. There are no meaningful shadows, no layered blur effects, and no dramatic elevation cues; hierarchy comes from size, contrast, and whitespace instead. If separation is needed, use the warm surface color and the 1px neutral border rather than shadows or overlays.

## Shapes

The shape language is minimal and slightly softened, with small radii on interactive elements and cards. `rounded.sm` creates the standard button and input feel, while `rounded.md` gives cards a subtly more settled frame. Avoid pill-heavy or overly playful geometry except for chips and utility tags, where `rounded.full` is acceptable.

## Components

Buttons should feel direct and utilitarian, not glossy.
- `button-primary` uses the brand red fill with near-black text, `rounded.sm`, and 16px by 26px padding. It should be the most prominent action on the page.
- `button-secondary` is outlined and transparent, with red text and border. Use it for lower-priority actions that still need strong visibility.
- `button-link` is text-only with underlined red text and no container chrome. Reserve it for inline or tertiary actions.
- Button sizing should remain consistent at about 52px height; do not introduce tall, rounded, pill-shaped CTA treatment.
- Hover and focus states should be subtle rather than decorative, since the base design already carries strong contrast.

Cards are quiet containers with a very light frame.
- `card` should use the surface color, a 1px neutral border, `rounded.md`, and 16px padding.
- Keep card shadows off entirely; the border is enough to define structure.
- Cards should not introduce alternate background tints or heavy internal separators unless absolutely necessary.

Inputs should stay restrained and match the card language.
- Use a surface fill, minimal border treatment, and `rounded.sm`.
- Inputs should feel integrated with the page rather than visually elevated.
- Focus states should rely on red border or text reinforcement, not glow or shadow.

Chips and small tags should be simple, readable pills.
- `chip` uses `rounded.full`, compact padding, and red text on the surface tone.
- Avoid dense iconography inside chips unless it is essential to meaning.

Lists, metadata, and inline UI text should default to Geist and keep alignment clean. Any supporting controls should avoid mixed radius systems or decorative fills that would dilute the identity.

## Do's and Don'ts

- Do use Impact for big statements and section titles to preserve the brand’s poster-like voice.
- Do keep spacing generous and let whitespace carry hierarchy.
- Do rely on red as the main expressive color and keep additional hues to a minimum.
- Do use flat containers with subtle borders instead of shadows.
- Don't introduce gradients, glassmorphism, or heavy depth effects.
- Don't switch to rounded, friendly typography for headlines; keep the compressed, hard-edged look.
- Don't overcomplicate components with multiple fills, outlines, or layered states.
- Don't dilute the palette by adding new accent colors unless they serve a clear functional purpose.