import { render, screen, userEvent, waitFor } from '@testing-library/react-native';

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

  it('has a touch area of at least 44 points high, without looking bigger', async () => {
    await render(<BackButton label="Terug" onPress={jest.fn()} />);
    const { hitSlop } = screen.getByRole('button', { name: 'Terug' }).props;
    // Figma's button is 25 points high.
    expect(25 + hitSlop.top + hitSlop.bottom).toBeGreaterThanOrEqual(44);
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
