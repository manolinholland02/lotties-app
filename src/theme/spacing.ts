// Figma has no variables for spacing or corner radii, so these scales come from the values the MVP
// frames use. A value between two steps moves to the nearest step, and a tie goes up so nothing gets
// tighter: 3 → 4, 6 → 8, 10 → 12, 13 → 12, 15 → 16, 22 and 23 → 24, 30 → 32. The 56 above the content
// in the frames is room for the status bar, which the app takes from the phone's safe area instead.
export const spacing = {
  xxs: 2,
  xs: 4,
  s: 8,
  m: 12,
  l: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
};

// Buttons use s, cards m or l (the Profile sheet's 25 becomes l), and pills and circles full.
export const radii = {
  s: 10,
  m: 16,
  l: 20,
  full: 999,
};
