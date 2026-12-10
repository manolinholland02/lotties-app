import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, radii, shadows, spacing, textStyles } from '@/theme';

type Props = {
  // Figma's Type: Primary (coral) or Secondary (dark teal).
  variant: 'primary' | 'secondary';
  label: string;
  onPress: () => void;
  // Grey, and it doesn't respond: for example until both days of a period are picked.
  disabled?: boolean;
  testID: string;
};

// Figma's Large size is 50 points high.
const largeHeight = 50;

// While pressed, Figma lays a veil over the button: black at 5% on coral, white at 10% on dark teal.
const looks = {
  primary: {
    background: colors.callToAction.cta1,
    text: colors.text.onCta1,
    veil: colors.state.pressed,
  },
  secondary: {
    background: colors.callToAction.cta2,
    text: colors.primary.white,
    veil: colors.state.pressedOnDark,
  },
};
const disabledLook = { background: colors.text.abstract, text: colors.primary.white };

// Figma's "Button", Large size: full width and at least 50 points high. While pressed, it gets the veil
// and Figma's inner shadow (Decision 28). A long label or large text wraps and makes the button taller:
// text is never cut off (Decision 10).
export function Button({ variant, label, onPress, disabled = false, testID }: Props) {
  const look = disabled ? disabledLook : looks[variant];
  return (
    <Pressable
      role="button"
      onPress={onPress}
      disabled={disabled}
      testID={testID}
      style={({ pressed }) => ({
        alignSelf: 'stretch',
        justifyContent: 'center',
        minHeight: largeHeight,
        paddingHorizontal: spacing.l,
        paddingVertical: spacing.m,
        borderRadius: radii.s,
        overflow: 'hidden',
        backgroundColor: look.background,
        boxShadow: pressed ? shadows.pressed : undefined,
      })}
    >
      {({ pressed }) => (
        <>
          {pressed ? (
            <View
              testID={`${testID}-veil`}
              style={[StyleSheet.absoluteFill, { backgroundColor: looks[variant].veil }]}
            />
          ) : null}
          <Text style={[textStyles.button, { color: look.text, textAlign: 'center' }]}>{label}</Text>
        </>
      )}
    </Pressable>
  );
}
