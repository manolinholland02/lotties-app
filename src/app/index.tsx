import { Redirect } from 'expo-router';

// The first route the app opens. Until the Welcome screen replaces this route (#39), the app opens on the
// newest finished screen, so that it can be checked on a phone: for now the privacy statement
// (Decision 31).
export default function Index() {
  return <Redirect href="/privacy-statement" />;
}
