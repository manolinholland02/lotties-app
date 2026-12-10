import { fireEvent, render, screen, userEvent, waitFor } from '@testing-library/react-native';

import { ToggleChip } from '@/components/ToggleChip';
import { colors, shadows, textStyles } from '@/theme';

async function renderChip(selected = false) {
  const onChange = jest.fn();
  await render(<ToggleChip label="Krampen" selected={selected} onChange={onChange} testID="cramps" />);
  return onChange;
}

function chip() {
  return screen.getByRole('checkbox', { name: 'Krampen' });
}

describe('ToggleChip', () => {
  it.each([false, true])(
    'is a checkbox that screen readers hear as selected: %s, and reports the opposite when tapped',
    async (selected) => {
      const onChange = await renderChip(selected);
      expect(screen.getByRole('checkbox', { name: 'Krampen', checked: selected })).toBeOnTheScreen();
      await userEvent.setup().press(chip());
      expect(onChange).toHaveBeenCalledWith(!selected);
    },
  );

  it.each([
    [false, colors.layout.navigation, textStyles.body, colors.primary.black],
    [true, colors.layout.headerOrFooter, textStyles.label, colors.primary.white],
  ])(
    'selected: %s has the background and text from Figma',
    async (selected, background, textStyle, text) => {
      await renderChip(selected);
      expect(chip()).toHaveStyle({ backgroundColor: background });
      expect(screen.getByText('Krampen')).toHaveStyle({ ...textStyle, color: text });
    },
  );

  it.each([
    [false, colors.state.pressed],
    [true, colors.state.pressedOnDark],
  ])('selected: %s gets the veil and the inner shadow while pressed', async (selected, veil) => {
    await renderChip(selected);
    const pressing = userEvent.setup().longPress(chip(), { duration: 300 });
    await waitFor(() => expect(chip()).toHaveStyle({ boxShadow: shadows.pressed }));
    expect(screen.getByTestId('cramps-veil')).toHaveStyle({ backgroundColor: veil });
    await pressing;
    expect(chip()).not.toHaveStyle({ boxShadow: shadows.pressed });
  });

  it('is at least 40 points high, and grows its touch area to 44', async () => {
    await renderChip();
    expect(chip()).toHaveStyle({ minHeight: 40 });
    // Figma's "Krampen" chip is 104 × 40 points: it needs 4 more points, half above and half below.
    await fireEvent.layout(chip(), { width: 104, height: 40 });
    expect(chip().props.hitSlop).toEqual({ top: 2, bottom: 2, left: 0, right: 0 });
  });
});
