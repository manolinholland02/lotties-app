import { render, screen, userEvent, waitFor } from '@testing-library/react-native';
import { type ComponentProps } from 'react';

import { CalendarDay } from '@/components/CalendarDay';
import { colors, radii, shadows, spacing, textStyles } from '@/theme';

async function renderDay(props: Partial<ComponentProps<typeof CalendarDay>> = {}) {
  const onPress = jest.fn();
  await render(
    <CalendarDay
      number="21"
      name="dinsdag 21 oktober"
      otherMonth={false}
      picked={false}
      today={false}
      disabled={false}
      onPress={onPress}
      testID="day"
      {...props}
    />,
  );
  return onPress;
}

function day() {
  return screen.getByRole('button', { name: 'dinsdag 21 oktober' });
}

describe('CalendarDay', () => {
  it('is a button named by its full date that shows its number', async () => {
    const onPress = await renderDay();

    expect(day()).toHaveTextContent('21');
    expect(day()).not.toBeSelected();
    await userEvent.setup().press(day());
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('is 50 points high, shares the width of its week, and has a 36-point circle for its marks', async () => {
    await renderDay();

    expect(day()).toHaveStyle({ flex: 1, minHeight: 50, paddingTop: spacing.xxs });
    expect(screen.getByTestId('day-mark')).toHaveStyle({
      width: 36,
      height: 36,
      borderRadius: radii.full,
    });
    expect(screen.getByText('21')).toHaveStyle(textStyles.body);
  });

  it.each([
    ['this month', {}, colors.primary.black],
    ['another month', { otherMonth: true }, colors.text.abstract],
    ['another month, picked', { otherMonth: true, picked: true }, colors.primary.black],
    ['this month, disabled', { disabled: true }, colors.text.disabled],
    ['another month, disabled', { otherMonth: true, disabled: true }, colors.text.disabled],
  ])('numbers a day of %s in its colour', async (_, props, colour) => {
    await renderDay(props);

    expect(screen.getByText('21')).toHaveStyle({ color: colour });
  });

  it('gets the period circle when picked, and screen readers hear it as selected', async () => {
    await renderDay({ picked: true });

    expect(day()).toBeSelected();
    expect(screen.getByTestId('day-mark')).toHaveStyle({
      backgroundColor: colors.calendar.menstruation,
      borderColor: colors.calendar.periodOutline,
      borderWidth: 1.5,
    });
  });

  it("gets the ring when it's today", async () => {
    await renderDay({ today: true });

    expect(screen.getByTestId('day-today')).toHaveStyle({
      borderRadius: radii.full,
      borderColor: colors.text.main,
      borderWidth: 2,
    });
  });

  it("doesn't respond when disabled, and screen readers hear it as dimmed", async () => {
    const onPress = await renderDay({ disabled: true });

    expect(day()).toBeDisabled();
    await userEvent.setup().press(day());
    expect(onPress).not.toHaveBeenCalled();
  });

  it('gets the veil and the inner shadow over its marks while pressed', async () => {
    await renderDay({ picked: true, today: true });

    expect(screen.queryByTestId('day-veil')).toBeNull();
    const pressing = userEvent.setup().longPress(day(), { duration: 300 });
    await waitFor(() =>
      expect(screen.getByTestId('day-veil')).toHaveStyle({
        borderRadius: radii.full,
        backgroundColor: colors.state.pressed,
        boxShadow: shadows.pressed,
      }),
    );
    await pressing;
    expect(screen.queryByTestId('day-veil')).toBeNull();
  });
});
