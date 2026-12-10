// Renders the real route folder, src/app, with Expo Router's testing helpers.
import { renderRouter, screen } from 'expo-router/testing-library';

describe('app routes', () => {
  it('opens on the index route', async () => {
    await renderRouter('./src/app');

    expect(screen).toHavePathname('/');
    // Without src/app/index.tsx the pathname is still '/', but the segments become ['+not-found'].
    expect(screen).toHaveSegments([]);
  });

  it('shows the empty screen template on the start route, until the Welcome screen (#39)', async () => {
    await renderRouter('./src/app');

    expect(screen.getByTestId('screen-template')).toBeOnTheScreen();
  });
});
