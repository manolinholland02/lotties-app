import { useRouter } from 'expo-router';

import { localIsoDate } from '@/domain/isoDate';
import { PrivacyStatementScreen } from '@/screens/PrivacyStatementScreen';

// The privacy statement (Decision 31). While the app opens on it, there's no screen before it, so "Terug"
// (Back) only goes back when there is a screen to go back to. Privacy (#30) and the consent screen (#38)
// will link here.
export default function PrivacyStatementRoute() {
  const router = useRouter();
  return (
    <PrivacyStatementScreen
      today={localIsoDate(new Date())}
      onBack={() => {
        if (router.canGoBack()) {
          router.back();
        }
      }}
    />
  );
}
