import { Pressable } from 'react-native';

import { t } from '@/i18n';
import { colors, radii, shadows, spacing } from '@/theme';

import { Icon } from './Icon';

type Props = {
  direction: 'previous' | 'next';
  // Grey, and it doesn't respond: the next month stays closed while it has no day that can be picked.
  disabled?: boolean;
  onPress: () => void;
  testID: string;
};

// Figma's "Month arrow", in the month calendar's header. It's an icon only, so it's named for screen
// readers: "Vorige maand" (Previous month) or "Volgende maand" (Next month). The chevron is the Icon's
// small size, 16 points (Figma draws 14), and the padding makes the touch area 48 points (Decision 33).
// While pressed, it gets Figma's veil and inner shadow, with the corners of a button.
export function MonthArrow({ direction, disabled = false, onPress, testID }: Props) {
  return (
    <Pressable
      role="button"
      aria-label={t(direction === 'previous' ? 'calendar.previousMonth' : 'calendar.nextMonth')}
      disabled={disabled}
      onPress={onPress}
      testID={testID}
      style={({ pressed }) => ({
        padding: spacing.l,
        borderRadius: radii.s,
        backgroundColor: pressed ? colors.state.pressed : undefined,
        boxShadow: pressed ? shadows.pressed : undefined,
      })}
    >
      <Icon
        name="chevronLeft"
        size="small"
        color={disabled ? 'disabled' : 'default'}
        rotation={direction === 'next' ? 180 : 0}
        testID={`${testID}-icon`}
      />
    </Pressable>
  );
}
