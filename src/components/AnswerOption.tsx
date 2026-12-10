import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { colors, radii, shadows, spacing, textStyles } from '@/theme';

type Props = {
  // Figma's Type: Radio (pick one) or Checkbox (pick several).
  variant: 'radio' | 'checkbox';
  label: string;
  selected: boolean;
  // A tap on a radio row always reports true, as radio buttons do. A tap on a checkbox row reports the
  // opposite of what it is now. The question screen decides what that means for the other answers.
  onChange: (selected: boolean) => void;
  testID: string;
};

// Figma's Answer option is 55 points high.
const minHeight = 55;

// While pressed, Figma lays a veil over the row: black at 5% on soft teal, white at 10% on dark teal. A
// selected row keeps its border in the background's colour, so nothing shifts when the state changes.
const looks = {
  unselected: {
    background: colors.layout.navigation,
    border: colors.text.abstract,
    text: colors.primary.black,
    veil: colors.state.pressed,
  },
  selected: {
    background: colors.primary.main,
    border: colors.primary.main,
    text: colors.primary.white,
    veil: colors.state.pressedOnDark,
  },
};

// Figma's "Answer option": a full-width row with the label on the left and a marker on the right. The
// label wraps and makes the row taller: text is never cut off (Decision 10).
export function AnswerOption({ variant, label, selected, onChange, testID }: Props) {
  const look = selected ? looks.selected : looks.unselected;
  const Marker = variant === 'radio' ? RadioButton : Checkbox;
  return (
    <Pressable
      role={variant}
      aria-checked={selected}
      onPress={() => onChange(variant === 'radio' ? true : !selected)}
      testID={testID}
      style={({ pressed }) => ({
        alignSelf: 'stretch',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: spacing.m,
        minHeight,
        paddingHorizontal: spacing.xl,
        paddingVertical: spacing.m,
        borderRadius: radii.full,
        borderWidth: 1,
        borderColor: look.border,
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
          <Text style={[textStyles.button, { color: look.text, flexShrink: 1 }]}>{label}</Text>
          <Marker selected={selected} testID={`${testID}-marker`} />
        </>
      )}
    </Pressable>
  );
}

type MarkerProps = { selected: boolean; testID: string };

// The markers are drawn on Figma's 24-point grid, with Figma's own shapes. They're hidden from screen
// readers, because the row's role and state already say what they show (Decision 30).
const markerSize = 24;
const ringColour = (selected: boolean) => (selected ? colors.primary.white : colors.text.abstract);

// Figma's "Radio button": a ring, with a dot when selected.
function RadioButton({ selected, testID }: MarkerProps) {
  return (
    <View aria-hidden testID={testID}>
      <Svg width={markerSize} height={markerSize} viewBox="0 0 24 24">
        <Circle cx={12} cy={12} r={11} strokeWidth={2} stroke={ringColour(selected)} fill="none" />
        {selected ? <Circle cx={12} cy={12} r={7.5} fill={colors.primary.white} /> : null}
      </Svg>
    </View>
  );
}

// Figma's "Checkbox": a ring, or a white disc with a tick when selected.
function Checkbox({ selected, testID }: MarkerProps) {
  return (
    <View aria-hidden testID={testID}>
      <Svg width={markerSize} height={markerSize} viewBox="0 0 24 24">
        <Circle
          cx={12}
          cy={12}
          r={11}
          strokeWidth={2}
          stroke={ringColour(selected)}
          fill={selected ? colors.primary.white : 'none'}
        />
        {selected ? (
          <Path
            d="M6 12L10.5 19L18 5"
            stroke={colors.primary.main}
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        ) : null}
      </Svg>
    </View>
  );
}
