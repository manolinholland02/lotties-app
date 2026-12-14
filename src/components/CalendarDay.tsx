import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, radii, shadows, spacing, textStyles } from '@/theme';

type Props = {
  // The day's number, such as '21'.
  number: string;
  // What screen readers hear: the full date, such as 'dinsdag 21 oktober 2025'.
  name: string;
  // A day of a neighbouring month, which shows with a grey number.
  otherMonth: boolean;
  // Part of the picked period.
  picked: boolean;
  today: boolean;
  // A day that can't be picked: a lighter grey, heard as dimmed, and it doesn't respond.
  disabled: boolean;
  onPress: () => void;
  testID: string;
};

// Figma's day is 50 points high, with a 36-point circle for its marks 2 points from the top. Its width
// comes from the row: seven days share it, 44 points each where they fit (Decision 33).
const dayHeight = 50;
const markSize = 36;
// The day numbers grow with the phone's text size up to 200%, so seven days always fit across the phone
// (Decision 32). Screen readers hear the full date anyway.
const maxTextScale = 2;

// Figma's "Calendar day", with the marks the period picker needs: the pink period circle for a picked day,
// the teal ring for today, and the pressed veil. The week strip (#21) adds its own marks.
export function CalendarDay({
  number,
  name,
  otherMonth,
  picked,
  today,
  disabled,
  onPress,
  testID,
}: Props) {
  // A picked day's number stays black on the pink circle, also in a neighbouring month, so it keeps a
  // contrast of 4.5:1. Days that can't be picked take Text/disabled, the one exception (Decision 32).
  const numberColour = disabled
    ? colors.text.disabled
    : otherMonth && !picked
      ? colors.text.abstract
      : colors.primary.black;
  return (
    <Pressable
      role="button"
      aria-label={name}
      aria-selected={picked}
      disabled={disabled}
      onPress={onPress}
      testID={testID}
      style={{ flex: 1, minHeight: dayHeight, alignItems: 'center', paddingTop: spacing.xxs }}
    >
      {({ pressed }) => (
        <View
          testID={`${testID}-mark`}
          style={{
            width: markSize,
            height: markSize,
            borderRadius: radii.full,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: picked ? colors.calendar.menstruation : undefined,
            borderWidth: picked ? 1.5 : 0,
            borderColor: colors.calendar.periodOutline,
          }}
        >
          {today ? (
            <View
              testID={`${testID}-today`}
              style={[
                StyleSheet.absoluteFill,
                { borderRadius: radii.full, borderWidth: 2, borderColor: colors.text.main },
              ]}
            />
          ) : null}
          {pressed ? (
            <View
              testID={`${testID}-veil`}
              style={[
                StyleSheet.absoluteFill,
                {
                  borderRadius: radii.full,
                  backgroundColor: colors.state.pressed,
                  boxShadow: shadows.pressed,
                },
              ]}
            />
          ) : null}
          <Text
            maxFontSizeMultiplier={maxTextScale}
            style={[textStyles.body, { color: numberColour }]}
          >
            {number}
          </Text>
        </View>
      )}
    </Pressable>
  );
}
