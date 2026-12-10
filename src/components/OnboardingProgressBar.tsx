import { View } from 'react-native';

import { t } from '@/i18n';
import { colors, radii, spacing } from '@/theme';

import { TextLink } from './TextLink';

// The onboarding asks five questions.
const questionCount = 5;
// Figma's bar is 12 points high.
const barHeight = 12;

type Props = {
  // The question the user is on, from 1 to 5.
  step: 1 | 2 | 3 | 4 | 5;
  // "Overslaan" (Skip) ends the questions (Decision 6).
  onSkip: () => void;
};

// Figma's "Onboarding progress bar": a bar that fills from 20% at question 1 to 100% at question 5,
// with "Overslaan" (Skip) under it on the right. Screen readers hear the question, such as "Vraag 2
// van 5" (Question 2 of 5), instead of a percentage (Decision 29).
export function OnboardingProgressBar({ step, onSkip }: Props) {
  return (
    <View style={{ gap: spacing.s }}>
      <View
        accessible
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={questionCount}
        aria-valuenow={step}
        aria-valuetext={t('onboarding.progress', { step, total: questionCount })}
        testID="onboarding-progress"
        style={{
          height: barHeight,
          borderRadius: radii.full,
          backgroundColor: colors.layout.navigation,
        }}
      >
        <View
          testID="onboarding-progress-fill"
          style={{
            width: `${(step / questionCount) * 100}%`,
            height: '100%',
            borderRadius: radii.full,
            backgroundColor: colors.primary.main,
          }}
        />
      </View>
      {/* Skipping does something rather than open a page, so it's a button (Decision 28). */}
      <View style={{ alignItems: 'flex-end' }}>
        <TextLink
          variant="subtle"
          role="button"
          label={t('onboarding.skip')}
          onPress={onSkip}
          testID="onboarding-skip"
        />
      </View>
    </View>
  );
}
