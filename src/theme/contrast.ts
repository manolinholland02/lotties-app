import { colors } from './colors';

// The contrast ratio between two colours, as WCAG 2.2 defines it: from 1 (the same colour) to 21
// (black on white). Text needs at least 4.5 (success criterion 1.4.3). Colours are '#rrggbb': a
// transparent colour has no contrast of its own, because it depends on what is behind it.
export function contrastRatio(first: string, second: string): number {
  const [lighter, darker] = [luminance(first), luminance(second)].sort((a, b) => b - a);
  return (lighter + 0.05) / (darker + 0.05);
}

function luminance(color: string): number {
  if (!/^#[0-9a-f]{6}$/i.test(color)) {
    throw new Error(`Expected a colour like #rrggbb, got ${color}`);
  }
  const [r, g, b] = [1, 3, 5].map((start) => linear(parseInt(color.slice(start, start + 2), 16) / 255));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function linear(channel: number): number {
  return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
}

// The text colours the MVP screens put on each background, found in the 27 MVP frames in Figma. A test
// checks that every pair has a contrast of at least 4.5. When a screen puts text on a new background,
// add the pair here.
export const textOnBackground = [
  { text: colors.text.abstract, background: colors.layout.container },
  { text: colors.text.link, background: colors.layout.container },
  { text: colors.text.onCta1, background: colors.callToAction.cta1 },
  { text: colors.text.abstract, background: colors.primary.white },
  { text: colors.primary.white, background: colors.text.abstract },
  { text: colors.text.link, background: colors.primary.white },
  { text: colors.text.number, background: colors.layout.container },
  { text: colors.text.main, background: colors.layout.container },
  { text: colors.primary.black, background: colors.layout.navigation },
  { text: colors.text.main, background: colors.primary.white },
  { text: colors.primary.white, background: colors.callToAction.cta2 },
  { text: colors.primary.white, background: colors.primary.main },
  { text: colors.primary.black, background: colors.layout.container },
  { text: colors.primary.black, background: colors.primary.white },
  // The pressed colours of the text links and the back button (Decision 28). The pressed button's veil
  // and the faded links are see-through, so they can't be checked here.
  { text: colors.text.linkPressed, background: colors.layout.container },
  { text: colors.text.linkPressed, background: colors.primary.white },
  { text: colors.text.abstractPressed, background: colors.layout.container },
  // A picked day's number on the month calendar's period circle (Decision 32).
  { text: colors.primary.black, background: colors.calendar.menstruation },
];
