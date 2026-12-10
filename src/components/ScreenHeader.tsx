import { Text, View } from 'react-native';

import { t } from '@/i18n';
import { colors, spacing, textStyles } from '@/theme';

import { BackButton } from './BackButton';

type Props = {
  title: string;
  onBack: () => void;
};

// Figma's "Screen header", Stacked layout: "Terug" (Back), with the screen's title centred below it. The
// spacing is Figma's, on the spacing scale: 24 below the safe area, 32 between the button and the title,
// and Figma's 30 on the sides, which becomes 32 (src/theme/spacing.ts).
export function ScreenHeader({ title, onBack }: Props) {
  return (
    <View style={{ paddingTop: spacing.xxl, paddingHorizontal: spacing.xxxl, gap: spacing.xxxl }}>
      {/* The row keeps the button as wide as its content, so its touch area doesn't fill the line. */}
      <View style={{ flexDirection: 'row' }}>
        <BackButton label={t('screenHeader.back')} onPress={onBack} testID="screen-header-back" />
      </View>
      {/* A long title wraps onto more lines: it's never shrunk or cut off (Decision 10). */}
      <Text
        role="heading"
        style={[textStyles.title, { color: colors.text.main, textAlign: 'center' }]}
      >
        {title}
      </Text>
    </View>
  );
}
