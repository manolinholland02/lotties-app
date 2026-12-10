import { Pressable, Text, type TextStyle } from 'react-native';

import { colors, spacing, textStyles } from '@/theme';

import { Icon } from './Icon';
import { type IconName } from './iconPaths';
import { useTouchArea } from './useTouchArea';

type Variant = 'accent' | 'accentSmall' | 'subtle' | 'plain' | 'withIcon';

type Props = {
  label: string;
  onPress: () => void;
  // "link" when it opens another page or website, "button" when it does something on the screen.
  // Screen readers say which after the label (Decision 28).
  role: 'link' | 'button';
  testID: string;
} & (
  // Only With icon has an icon, and it always has one.
  { variant: Exclude<Variant, 'withIcon'>; icon?: never } | { variant: 'withIcon'; icon: IconName }
);

type Look = { text: TextStyle; color: string; pressedColor?: string; pressedOpacity?: number };

// Figma's five types. While pressed, pink and grey links turn a shade deeper, and black and teal links
// fade. Figma keeps every state above a contrast of 4.5.
const looks: Record<Variant, Look> = {
  accent: { text: textStyles.label, color: colors.text.link, pressedColor: colors.text.linkPressed },
  accentSmall: {
    text: textStyles.caption,
    color: colors.text.link,
    pressedColor: colors.text.linkPressed,
  },
  subtle: {
    text: textStyles.button,
    color: colors.text.abstract,
    pressedColor: colors.text.abstractPressed,
  },
  plain: { text: textStyles.body, color: colors.primary.black, pressedOpacity: 0.6 },
  withIcon: { text: textStyles.small, color: colors.text.main, pressedOpacity: 0.75 },
};

// Figma's "Text link": tappable text without a button shape. Its touch area grows to 44 × 44 points
// through hitSlop, without changing how it looks. The screen places it, for example centred under a
// text.
export function TextLink({ variant, label, onPress, role, icon, testID }: Props) {
  const { hitSlop, onLayout } = useTouchArea();
  const look = looks[variant];
  return (
    <Pressable
      role={role}
      onPress={onPress}
      hitSlop={hitSlop}
      onLayout={onLayout}
      testID={testID}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        // Figma's 6 between the icon and the text, rounded up on the spacing scale.
        gap: spacing.s,
        opacity: pressed && look.pressedOpacity !== undefined ? look.pressedOpacity : 1,
      })}
    >
      {({ pressed }) => (
        <>
          {icon ? <Icon name={icon} size="small" testID={`${testID}-icon`} /> : null}
          <Text
            style={[
              look.text,
              { color: pressed && look.pressedColor ? look.pressedColor : look.color },
            ]}
          >
            {label}
          </Text>
        </>
      )}
    </Pressable>
  );
}
