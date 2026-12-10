import { ScreenTemplate } from '@/components/ScreenTemplate';

// The first route the app opens. Until the Welcome screen replaces it (#39), it shows the empty screen
// template, so a phone shows the light background and the dark status bar icons (Decision 27).
export default function Index() {
  return <ScreenTemplate />;
}
