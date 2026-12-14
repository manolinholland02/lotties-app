// Renders the real route folder, src/app, with Expo Router's testing helpers.
import { userEvent } from '@testing-library/react-native';
import { renderRouter, screen } from 'expo-router/testing-library';

import { capitalize, monthTitle } from '@/domain/dateWording';
import { localIsoDate } from '@/domain/isoDate';

describe('app routes', () => {
  it('opens on the month calendar until the last period screen (#36), and keeps what is picked', async () => {
    await renderRouter('./src/app');
    // The route reads the phone's clock, so the test does too.
    const today = localIsoDate(new Date());

    expect(screen).toHavePathname('/');
    expect(screen.getByRole('heading', { name: capitalize(monthTitle(today)) })).toBeOnTheScreen();
    expect(screen.getByTestId(`calendar-day-${today}-today`)).toBeOnTheScreen();

    await userEvent.setup().press(screen.getByTestId(`calendar-day-${today}`));
    expect(screen.getByTestId(`calendar-day-${today}`)).toBeSelected();
  });

  it('shows the privacy statement at its route, where "Terug" has no effect without a screen before it', async () => {
    await renderRouter('./src/app', { initialUrl: '/privacy-statement' });
    expect(screen.getByRole('heading', { name: 'Privacyverklaring' })).toBeOnTheScreen();

    // Going back without a screen to go back to would write an error to the console, which fails the
    // test (jest.setup.ts).
    await userEvent.setup().press(screen.getByRole('button', { name: 'Terug' }));
    expect(screen).toHavePathname('/privacy-statement');
  });
});
