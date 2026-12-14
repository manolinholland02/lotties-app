import { useState } from 'react';
import { View } from 'react-native';

import { MonthCalendar } from '@/components/MonthCalendar';
import { ScreenTemplate } from '@/components/ScreenTemplate';
import type { PeriodSelection } from '@/domain/calendar';
import { localIsoDate } from '@/domain/isoDate';
import { spacing } from '@/theme';

// The first route the app opens. Until the Welcome screen replaces this route (#39), the app opens on the
// newest finished part, so that it can be checked on a phone (Decision 31). For now that's the month
// calendar on its own, to try picking a period, until the last period screen (#36) puts it under its
// question (Decision 33). The picked period isn't saved: that's #36 too.
export default function Index() {
  const [selection, setSelection] = useState<PeriodSelection>({ start: null, end: null });
  return (
    <ScreenTemplate>
      <View style={{ paddingHorizontal: spacing.xl, paddingVertical: spacing.xxl }}>
        <MonthCalendar
          selection={selection}
          onChange={setSelection}
          today={localIsoDate(new Date())}
        />
      </View>
    </ScreenTemplate>
  );
}
