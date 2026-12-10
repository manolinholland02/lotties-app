import { useFonts } from 'expo-font';
import { Slot } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { fonts } from '@/theme/fonts';

// Keep the splash screen up until the fonts are ready, so text never shows in another font first.
// Called at module level, as the expo-splash-screen docs recommend, so it runs before the first render.
SplashScreen.preventAutoHideAsync();

// The root layout wraps every route in src/app. Slot shows the current route without a
// navigator: there is only one route for now, and the first issue that navigates between
// screens chooses the navigator.
export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts(fonts);
  // If the fonts fail to load, the app still starts: text then uses the system font.
  const ready = fontsLoaded || fontError !== null;

  useEffect(() => {
    if (ready) {
      SplashScreen.hide();
    }
  }, [ready]);

  if (!ready) {
    return null;
  }

  // The status bar is the phone's own. Every screen is light, also when the phone is in dark mode
  // (NF-006), so the status bar always gets dark icons (Decision 27).
  return (
    <>
      <Slot />
      <StatusBar style="dark" />
    </>
  );
}
