import type { TextStyle } from 'react-native';

import type { fonts } from './fonts';

type FontName = keyof typeof fonts;

// The 8 Figma text styles. Each weight is loaded as its own font (see fonts.ts), so the weight is part
// of the font name; setting fontWeight as well could make React Native look for another face. Figma's
// line height is Auto, so no lineHeight is set and the text keeps its natural height at every size.
function textStyle(fontFamily: FontName, fontSize: number): TextStyle {
  return { fontFamily, fontSize, letterSpacing: 0.5 };
}

export const textStyles = {
  display: textStyle('Roboto_600SemiBold', 36),
  title: textStyle('Roboto_600SemiBold', 24),
  heading: textStyle('Roboto_600SemiBold', 20),
  button: textStyle('OpenSans_600SemiBold', 18),
  body: textStyle('OpenSans_400Regular', 16),
  label: textStyle('OpenSans_600SemiBold', 16),
  small: textStyle('OpenSans_600SemiBold', 14),
  caption: textStyle('OpenSans_600SemiBold', 12),
};
