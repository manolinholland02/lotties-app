import { render, screen, userEvent } from '@testing-library/react-native';

import { OnboardingProgressBar } from '@/components/OnboardingProgressBar';
import { colors } from '@/theme';

describe('OnboardingProgressBar', () => {
  it.each([1, 2, 3, 4, 5] as const)(
    'fills the bar to question %i of 5, and screen readers hear which question it is',
    async (step) => {
      await render(<OnboardingProgressBar step={step} onSkip={jest.fn()} />);
      expect(screen.getByRole('progressbar')).toHaveAccessibilityValue({
        min: 0,
        max: 5,
        now: step,
        text: `Vraag ${step} van 5`,
      });
      expect(screen.getByTestId('onboarding-progress-fill')).toHaveStyle({ width: `${step * 20}%` });
    },
  );

  it('has a 12-point track and a fill in the colours from Figma', async () => {
    await render(<OnboardingProgressBar step={2} onSkip={jest.fn()} />);
    expect(screen.getByRole('progressbar')).toHaveStyle({
      height: 12,
      backgroundColor: colors.layout.navigation,
    });
    expect(screen.getByTestId('onboarding-progress-fill')).toHaveStyle({
      backgroundColor: colors.primary.main,
    });
  });

  it('skips with its "Overslaan" button', async () => {
    const onSkip = jest.fn();
    await render(<OnboardingProgressBar step={3} onSkip={onSkip} />);
    await userEvent.setup().press(screen.getByRole('button', { name: 'Overslaan' }));
    expect(onSkip).toHaveBeenCalledTimes(1);
  });
});
