// Figma's shadows. They aren't Figma variables, but they're kept here so that no colour is written into a
// component.
export const shadows = {
  // A pressed button, answer or chip: an inner shadow 2 points down, blurred over 4, black at 12%
  // (Decision 28).
  pressed: 'inset 0px 2px 4px 0px #0000001f',
  // The month calendar's card: 4 points down, blurred over 2, black at 25% (Decision 32).
  card: '0px 4px 2px 0px #00000040',
};
