// The root layout keeps the splash screen up until the fonts are ready, so text never shows in
// another font first. useFonts and the splash screen are mocked to set the loading state; the
// layout itself is the real src/app/_layout.tsx.
import { useFonts } from 'expo-font';
import { renderRouter, screen } from 'expo-router/testing-library';
import * as SplashScreen from 'expo-splash-screen';
import { Text } from 'react-native';

jest.mock('expo-font', () => ({ ...jest.requireActual('expo-font'), useFonts: jest.fn() }));
jest.mock('expo-splash-screen', () => ({
  ...jest.requireActual('expo-splash-screen'),
  preventAutoHideAsync: jest.fn(),
  hide: jest.fn(),
}));

const mockUseFonts = jest.mocked(useFonts);

// Renders the real root layout with a stand-in index route that shows a text, so the test can
// see whether the layout renders the routes.
async function renderApp() {
  await renderRouter({
    appDir: './src/app',
    overrides: { index: () => <Text>Index route</Text> },
  });
}

describe('root layout', () => {
  beforeEach(() => {
    mockUseFonts.mockReset();
    jest.mocked(SplashScreen.hide).mockClear();
  });

  it('loads only Roboto SemiBold, and Open Sans Regular and SemiBold', async () => {
    mockUseFonts.mockReturnValue([true, null]);
    await renderApp();

    expect(mockUseFonts).toHaveBeenCalledWith({
      Roboto_600SemiBold: expect.anything(),
      OpenSans_400Regular: expect.anything(),
      OpenSans_600SemiBold: expect.anything(),
    });
  });

  it('keeps the splash screen up and shows nothing while the fonts load', async () => {
    mockUseFonts.mockReturnValue([false, null]);
    await renderApp();

    expect(SplashScreen.preventAutoHideAsync).toHaveBeenCalled();
    expect(SplashScreen.hide).not.toHaveBeenCalled();
    expect(screen.queryByText('Index route')).not.toBeOnTheScreen();
  });

  it('hides the splash screen and shows the app once the fonts have loaded', async () => {
    mockUseFonts.mockReturnValue([true, null]);
    await renderApp();

    expect(SplashScreen.hide).toHaveBeenCalledTimes(1);
    expect(screen.getByText('Index route')).toBeOnTheScreen();
  });

  it('still starts, with the system font, when the fonts fail to load', async () => {
    mockUseFonts.mockReturnValue([false, new Error('The fonts could not be loaded')]);
    await renderApp();

    expect(SplashScreen.hide).toHaveBeenCalledTimes(1);
    expect(screen.getByText('Index route')).toBeOnTheScreen();
  });
});
