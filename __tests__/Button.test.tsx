import { render, screen, userEvent, waitFor } from '@testing-library/react-native';
import { type ComponentProps } from 'react';

import { Button } from '@/components/Button';
import { colors, shadows } from '@/theme';

async function renderButton(props: Partial<ComponentProps<typeof Button>> = {}) {
  const onPress = jest.fn();
  await render(
    <Button variant="primary" label="Verder" onPress={onPress} testID="continue" {...props} />,
  );
  return onPress;
}

function button() {
  return screen.getByRole('button', { name: 'Verder' });
}

describe('Button', () => {
  it.each(['primary', 'secondary'] as const)(
    'is a %s button named by its label, which calls onPress',
    async (variant) => {
      const onPress = await renderButton({ variant });
      await userEvent.setup().press(button());
      expect(onPress).toHaveBeenCalledTimes(1);
    },
  );

  it.each([
    ['primary', colors.callToAction.cta1, colors.text.onCta1],
    ['secondary', colors.callToAction.cta2, colors.primary.white],
  ] as const)('%s has the colours from Figma', async (variant, background, text) => {
    await renderButton({ variant });
    expect(button()).toHaveStyle({ backgroundColor: background });
    expect(screen.getByText('Verder')).toHaveStyle({ color: text });
  });

  it.each([
    ['primary', colors.state.pressed],
    ['secondary', colors.state.pressedOnDark],
  ] as const)('%s gets the veil and the inner shadow while pressed', async (variant, veil) => {
    await renderButton({ variant });
    expect(button()).not.toHaveStyle({ boxShadow: shadows.pressed });
    expect(screen.queryByTestId('continue-veil')).not.toBeOnTheScreen();

    const pressing = userEvent.setup().longPress(button(), { duration: 300 });
    await waitFor(() => expect(button()).toHaveStyle({ boxShadow: shadows.pressed }));
    expect(screen.getByTestId('continue-veil')).toHaveStyle({ backgroundColor: veil });
    await pressing;

    expect(button()).not.toHaveStyle({ boxShadow: shadows.pressed });
    expect(screen.queryByTestId('continue-veil')).not.toBeOnTheScreen();
  });

  it('is grey, announced as disabled, and does nothing when disabled', async () => {
    const onPress = await renderButton({ disabled: true });
    expect(button()).toBeDisabled();
    expect(button()).toHaveStyle({ backgroundColor: colors.text.abstract });
    expect(screen.getByText('Verder')).toHaveStyle({ color: colors.primary.white });
    await userEvent.setup().press(button());
    expect(onPress).not.toHaveBeenCalled();
  });

  it('is at least 50 points high, which is a big enough touch area', async () => {
    await renderButton();
    expect(button()).toHaveStyle({ minHeight: 50 });
  });

  it('never shortens a long label', async () => {
    const label = 'Ja, Lotties mag mijn gezondheidsgegevens gebruiken';
    await renderButton({ label });
    expect(screen.getByRole('button', { name: label })).toBeOnTheScreen();
    expect(screen.getByText(label).props.numberOfLines).toBeUndefined();
  });
});
