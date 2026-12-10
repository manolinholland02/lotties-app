import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, radii, shadows, spacing, textStyles } from '@/theme';

import { useTouchArea } from './useTouchArea';

type Props = {
  label: string;
  selected: boolean;
  // A tap reports the opposite of what the chip is now. The question screen decides what that means for
  // the other answers.
  onChange: (selected: boolean) => void;
  testID: string;
};

// Figma's Toggle chip is 40 points high.
const minHeight = 40;

// A selected chip goes from light to dark, a contrast of 4.8 between the two, and its text turns
// SemiBold, so the state doesn't depend on seeing colour (Decision 30). While pressed, Figma lays a veil
// over it: black at 5% on soft teal, white at 10% on dark teal.
const looks = {
  unselected: {
    background: colors.layout.navigation,
    text: textStyles.body,
    textColour: colors.primary.black,
    veil: colors.state.pressed,
  },
  selected: {
    background: colors.layout.headerOrFooter,
    text: textStyles.label,
    textColour: colors.primary.white,
    veil: colors.state.pressedOnDark,
  },
};

// Figma's "Toggle chip": a pill as wide as its text, which a tap switches on or off. It's 40 points high,
// so its touch area grows to 44 through hitSlop (Decision 28). The question screen lays the chips out.
export function ToggleChip({ label, selected, onChange, testID }: Props) {
  const { hitSlop, onLayout } = useTouchArea();
  const look = selected ? looks.selected : looks.unselected;
  return (
    <Pressable
      role="checkbox"
      aria-checked={selected}
      onPress={() => onChange(!selected)}
      hitSlop={hitSlop}
      onLayout={onLayout}
      testID={testID}
      style={({ pressed }) => ({
        justifyContent: 'center',
        alignItems: 'center',
        minHeight,
        paddingHorizontal: spacing.l,
        paddingVertical: spacing.s,
        borderRadius: radii.full,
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
              style={[StyleSheet.absoluteFill, { backgroundColor: look.veil }]}
            />
          ) : null}
          <Text style={[look.text, { color: look.textColour, textAlign: 'center' }]}>{label}</Text>
        </>
      )}
    </Pressable>
  );
}
