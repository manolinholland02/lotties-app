import { fireEvent, render, screen, userEvent, waitFor } from '@testing-library/react-native';
import { processColor } from 'react-native';

import { NextButton } from '@/components/NextButton';
import { colors, iconColors } from '@/theme';

async function renderNext(disabled = false) {
  const onPress = jest.fn();
  await render(<NextButton onPress={onPress} disabled={disabled} testID="next" />);
  return onPress;
}

function next() {
  return screen.getByRole('button', { name: 'Volgende' });
}

// The colour of each line of the arrow, the way react-native-svg stores it.
function arrowColours() {
  const arrow = screen.getByTestId('next-arrow', { includeHiddenElements: true });
  return arrow.queryAll((node) => node.type === 'RNSVGPath').map((path) => path.props.stroke);
}

describe('NextButton', () => {
  it('is a button named "Volgende" that calls onPress', async () => {
    const onPress = await renderNext();
    await userEvent.setup().press(next());
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('is black, with the teal arrow', async () => {
    await renderNext();
    expect(screen.getByText('Volgende')).toHaveStyle({ color: colors.primary.black });
    for (const colour of arrowColours()) {
      expect(colour).toEqual({ type: 0, payload: processColor(iconColors.default.foreground) });
    }
  });

  it('is grey, announced as disabled, and does nothing when disabled', async () => {
    const onPress = await renderNext(true);
    expect(next()).toBeDisabled();
    expect(screen.getByText('Volgende')).toHaveStyle({ color: colors.text.abstract });
    for (const colour of arrowColours()) {
      expect(colour).toEqual({ type: 0, payload: processColor(iconColors.disabled.foreground) });
    }
    await userEvent.setup().press(next());
    expect(onPress).not.toHaveBeenCalled();
  });

  it('fades to 60% while pressed', async () => {
    await renderNext();
    expect(next()).toHaveStyle({ opacity: 1 });
    const pressing = userEvent.setup().longPress(next(), { duration: 300 });
    await waitFor(() => expect(next()).toHaveStyle({ opacity: 0.6 }));
    await pressing;
    expect(next()).toHaveStyle({ opacity: 1 });
  });

  it('hides its arrow from screen readers', async () => {
    await renderNext();
    expect(screen.queryByTestId('next-arrow')).not.toBeOnTheScreen();
  });

  it('grows its touch area to 44 points high, without looking bigger', async () => {
    await renderNext();
    // Figma's button is 117 × 25 points: it needs 19 more points, half above and half below.
    await fireEvent.layout(next(), { width: 117, height: 25 });
    expect(next().props.hitSlop).toEqual({ top: 9.5, bottom: 9.5, left: 0, right: 0 });
  });
});
