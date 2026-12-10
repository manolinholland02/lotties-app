import { fireEvent, render, screen, userEvent, waitFor } from '@testing-library/react-native';

import { BackButton } from '@/components/BackButton';
import { colors } from '@/theme';

describe('BackButton', () => {
  it.each(['Terug', 'Vorige'])('is a button that screen readers call "%s"', async (label) => {
    await render(<BackButton label={label} onPress={jest.fn()} />);
    expect(screen.getByRole('button', { name: label })).toBeOnTheScreen();
  });

  it('calls onPress when pressed', async () => {
    const onPress = jest.fn();
    await render(<BackButton label="Terug" onPress={onPress} />);
    await userEvent.setup().press(screen.getByRole('button', { name: 'Terug' }));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('grows its touch area to 44 points high, without looking bigger', async () => {
    await render(<BackButton label="Terug" onPress={jest.fn()} />);
    // Figma's button is 90 × 25 points: it needs 19 more points, half above and half below.
    await fireEvent.layout(screen.getByRole('button', { name: 'Terug' }), { width: 90, height: 25 });
    expect(screen.getByRole('button', { name: 'Terug' }).props.hitSlop).toEqual({
      top: 9.5,
      bottom: 9.5,
      left: 0,
      right: 0,
    });
  });

  it('hides its arrow from screen readers', async () => {
    await render(<BackButton label="Terug" onPress={jest.fn()} testID="back" />);
    expect(screen.queryByTestId('back-arrow')).not.toBeOnTheScreen();
    expect(screen.getByTestId('back-arrow', { includeHiddenElements: true })).toBeOnTheScreen();
  });

  it('darkens its text while pressed', async () => {
    await render(<BackButton label="Terug" onPress={jest.fn()} />);
    expect(screen.getByText('Terug')).toHaveStyle({ color: colors.text.abstract });
    const pressing = userEvent
      .setup()
      .longPress(screen.getByRole('button', { name: 'Terug' }), { duration: 300 });
    await waitFor(() =>
      expect(screen.getByText('Terug')).toHaveStyle({ color: colors.text.abstractPressed }),
    );
    await pressing;
    expect(screen.getByText('Terug')).toHaveStyle({ color: colors.text.abstract });
  });
});
