import { Pressable, Text } from 'react-native';

import { colors, spacing, textStyles } from '@/theme';

import { Icon } from './Icon';
import { useTouchArea } from './useTouchArea';

type Props = {
  // The visible text, which is also the name screen readers hear: "Terug" (Back) in the screen header,
  // "Vorige" (Previous) on the onboarding questions.
  label: string;
  onPress: () => void;
  testID?: string;
};

// Figma's "Back button": an arrow pointing left, and a text. Figma has no pressed state for it, so
// while pressed the text takes the pressed colour Figma gives grey text (Decision 27). It's 25 points
// high in Figma, so its touch area grows to 44 points through hitSlop (Decision 28).
export function BackButton({ label, onPress, testID }: Props) {
  const { hitSlop, onLayout } = useTouchArea();
  return (
    <Pressable
      role="button"
      onPress={onPress}
      hitSlop={hitSlop}
      onLayout={onLayout}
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
