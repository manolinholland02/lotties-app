import { Pressable, Text } from 'react-native';

import { colors, spacing, textStyles } from '@/theme';

import { Icon } from './Icon';

type Props = {
  // The visible text, which is also the name screen readers hear: "Terug" (Back) in the screen header,
  // "Vorige" (Previous) on the onboarding questions.
  label: string;
  onPress: () => void;
  testID?: string;
};

// Figma's button is 25 points high. hitSlop adds 10 points above and below, so the touch area is 45
// points high without changing how it looks (Decision 10).
const touchMargin = { top: 10, bottom: 10 };

// Figma's "Back button": an arrow pointing left, and a text. Figma has no pressed state for it, so
// while pressed the text takes the pressed colour Figma gives grey text (Decision 27).
export function BackButton({ label, onPress, testID }: Props) {
  return (
    <Pressable
      role="button"
      onPress={onPress}
      hitSlop={touchMargin}
      testID={testID}
      style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.s }}
    >
      {({ pressed }) => (
        <>
          <Icon name="arrowRight" rotation={180} testID={testID && `${testID}-arrow`} />
          <Text
            style={[
              textStyles.button,
              { color: pressed ? colors.text.abstractPressed : colors.text.abstract },
            ]}
          >
            {label}
          </Text>
        </>
      )}
    </Pressable>
  );
}
