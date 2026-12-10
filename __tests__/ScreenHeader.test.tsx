import { render, screen, userEvent } from '@testing-library/react-native';

import { ScreenHeader } from '@/components/ScreenHeader';

describe('ScreenHeader', () => {
  it('shows the title as a heading', async () => {
    await render(<ScreenHeader title="Over Lotties" onBack={jest.fn()} />);
    expect(screen.getByRole('heading', { name: 'Over Lotties' })).toBeOnTheScreen();
  });

  it('goes back with its "Terug" button', async () => {
    const onBack = jest.fn();
    await render(<ScreenHeader title="Privacy" onBack={onBack} />);
    await userEvent.setup().press(screen.getByRole('button', { name: 'Terug' }));
    expect(onBack).toHaveBeenCalledTimes(1);
  });

  it('never shortens a long title', async () => {
    const title = 'Privacyverklaring van Underwear Innovations B.V.';
    await render(<ScreenHeader title={title} onBack={jest.fn()} />);
    const heading = screen.getByRole('heading', { name: title });
    expect(heading.props.numberOfLines).toBeUndefined();
    expect(heading.props.adjustsFontSizeToFit).toBeFalsy();
  });
});
