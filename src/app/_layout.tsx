import { Slot } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

// The root layout wraps every route in src/app. Slot shows the current route without a
// navigator: there is only one route for now, and the first issue that navigates between
// screens chooses the navigator.
export default function RootLayout() {
  return (
    <>
      <Slot />
      <StatusBar style="auto" />
    </>
  );
}
