import { render, screen, userEvent, waitFor } from '@testing-library/react-native';
import { processColor } from 'react-native';

import { MonthArrow } from '@/components/MonthArrow';
import { colors, iconColors, radii, shadows, spacing } from '@/theme';

async function renderArrow(direction: 'previous' | 'next', disabled?: boolean) {
  const onPress = jest.fn();
  await render(
    <MonthArrow direction={direction} disabled={disabled} onPress={onPress} testID="arrow" />,
  );
  return onPress;
}

// The chevron, the way react-native-svg renders it, with its colours stored as numbers.
function chevron() {
  const icon = screen.getByTestId('arrow-icon', { includeHiddenElements: true });
  return {
    icon,
    svg: icon.queryAll((node) => node.type === 'RNSVGSvgView')[0],
    paths: icon.queryAll((node) => node.type === 'RNSVGPath'),
  };
}

describe('MonthArrow', () => {
  it.each([
    ['previous', 'Vorige maand', '0deg'],
    ['next', 'Volgende maand', '180deg'],
  ] as const)('%s is a button named "%s", with its chevron turned %s', async (direction, name, rotate) => {
    const onPress = await renderArrow(direction);

    await userEvent.setup().press(screen.getByRole('button', { name }));
    expect(onPress).toHaveBeenCalledTimes(1);
    expect(chevron().icon).toHaveStyle({ transform: [{ rotate }] });
  });

  it('draws a 16-point chevron with 16 points around it, a touch area of 48', async () => {
    await renderArrow('previous');

    expect(screen.getByRole('button', { name: 'Vorige maand' })).toHaveStyle({
      padding: spacing.l,
      borderRadius: radii.s,
    });
    expect(chevron().svg.props.width).toBe(16);
  });

  it.each([
    [false, iconColors.default.foreground],
    [true, iconColors.disabled.foreground],
  ])('disabled: %s draws the chevron in its icon colour', async (disabled, colour) => {
    await renderArrow('next', disabled);

    for (const path of chevron().paths) {
      expect(path.props.stroke).toEqual({ type: 0, payload: processColor(colour) });
    }
  });

  it("doesn't respond when disabled, and screen readers hear it as dimmed", async () => {
    const onPress = await renderArrow('next', true);
    const arrow = screen.getByRole('button', { name: 'Volgende maand' });

    expect(arrow).toBeDisabled();
    await userEvent.setup().press(arrow);
    expect(onPress).not.toHaveBeenCalled();
  });

  it('gets the veil and the inner shadow while pressed', async () => {
    await renderArrow('previous');
    const arrow = () => screen.getByRole('button', { name: 'Vorige maand' });

    const pressing = userEvent.setup().longPress(arrow(), { duration: 300 });
    await waitFor(() =>
      expect(arrow()).toHaveStyle({
        backgroundColor: colors.state.pressed,
        boxShadow: shadows.pressed,
      }),
    );
    await pressing;
    expect(arrow()).not.toHaveStyle({ boxShadow: shadows.pressed });
  });
});
