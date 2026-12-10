import { Pressable, Text } from 'react-native';

import { t } from '@/i18n';
import { colors, spacing, textStyles } from '@/theme';

import { Icon } from './Icon';
import { useTouchArea } from './useTouchArea';

type Props = {
  onPress: () => void;
  // Grey, and it doesn't respond: the question screens keep it disabled until an answer is chosen.
  disabled?: boolean;
  testID: string;
};

// While pressed, the button fades like Figma's black text links (Decision 29).
const pressedOpacity = 0.6;

// Figma's "Next button": "Volgende" (Next) with an arrow after it, bottom right on the onboarding
// questions. It's 25 points high in Figma, so its touch area grows to 44 points through hitSlop
// (Decision 28).
export function NextButton({ onPress, disabled = false, testID }: Props) {
  const { hitSlop, onLayout } = useTouchArea();
  return (
    <Pressable
      role="button"
      onPress={onPress}
      disabled={disabled}
      hitSlop={hitSlop}
      onLayout={onLayout}
      testID={testID}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        // Figma's 6 between the text and the arrow, rounded up on the spacing scale.
        gap: spacing.s,
        opacity: pressed ? pressedOpacity : 1,
      })}
    >
      <Text
        style={[
          textStyles.button,
          { color: disabled ? colors.text.abstract : colors.primary.black },
        ]}
      >
        {t('onboarding.next')}
      </Text>
      <Icon
        name="arrowRight"
        color={disabled ? 'disabled' : 'default'}
        testID={`${testID}-arrow`}
      />
    </Pressable>
  );
}
