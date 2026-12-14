// Renders the real route folder, src/app, with Expo Router's testing helpers.
import { userEvent } from '@testing-library/react-native';
import { renderRouter, screen } from 'expo-router/testing-library';

describe('app routes', () => {
  it('opens on the privacy statement, the newest finished screen until Welcome (#39)', async () => {
    await renderRouter('./src/app');

    // The start route sends the app on to the statement's route.
    expect(screen).toHavePathname('/privacy-statement');
    expect(screen).toHaveSegments(['privacy-statement']);
    expect(screen.getByRole('heading', { name: 'Privacyverklaring' })).toBeOnTheScreen();
  });

  it('leaves the statement\'s "Terug" without effect while there is no screen before it', async () => {
    await renderRouter('./src/app');

    // Going back without a screen to go back to would write an error to the console, which fails the
    // test (jest.setup.ts).
    await userEvent.setup().press(screen.getByRole('button', { name: 'Terug' }));
    expect(screen).toHavePathname('/privacy-statement');
  });
});
