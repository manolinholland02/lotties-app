import { Redirect } from 'expo-router';

// The first route the app opens. Until the consent screen exists, the app opens on the privacy statement,
// so it can be checked on a phone. The consent screen takes over (#38), and then the Welcome screen
// replaces this route (#39) (Decision 31).
export default function Index() {
  return <Redirect href="/privacy-statement" />;
}
