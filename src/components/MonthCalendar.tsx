import { useState } from 'react';
import { AccessibilityInfo, Text, View } from 'react-native';

import {
  canOpenNextMonth,
  canPickDay,
  isPicked,
  monthWeeks,
  pickDay,
  type PeriodSelection,
} from '@/domain/calendar';
import { capitalize, dayNumber, describeDate, monthTitle, weekdayLabels } from '@/domain/dateWording';
import { addMonths, firstOfMonth } from '@/domain/isoDate';
import type { IsoDate } from '@/domain/types';
import { colors, radii, shadows, spacing, textStyles } from '@/theme';

import { CalendarDay } from './CalendarDay';
import { MonthArrow } from './MonthArrow';

type Props = {
  // The picked period, which the screen holds.
  selection: PeriodSelection;
  onChange: (selection: PeriodSelection) => void;
  // The user's local day: what can be picked, and today's ring.
  today: IsoDate;
};

// Figma's days are 44 points wide, so its grid is 7 × 44 = 308. The header, the weekdays and the weeks
// are that wide where the card has room, centred, as in Figma's frame. Where it hasn't, as on a phone
// with Display Zoom, they take the card's width and the days get narrower, so no day is cut off
// (Decision 33).
const gridWidth = 7 * 44;
const rowWidth = { width: '100%', maxWidth: gridWidth } as const;
// The weekday letters stop growing at 200%, like the day numbers (Decision 32).
const maxTextScale = 2;

// Figma's "Month calendar", for picking the first and the last day of a period (Decision 32). The rules
// are in src/domain/calendar.ts; this draws them. It opens on the month of the picked first day, or else
// today's month, and keeps the month on show itself.
export function MonthCalendar({ selection, onChange, today }: Props) {
  const [month, setMonth] = useState(() => firstOfMonth(selection.start ?? today));

  // A screen reader stays on the arrow, so it hears the new month read out.
  function showMonth(next: IsoDate) {
    setMonth(next);
    AccessibilityInfo.announceForAccessibility(capitalize(monthTitle(next)));
  }

  return (
    // Figma's card has 22 and 23 points beside the grid: what's left of its 353 points. Here that room is
    // what's left too, and at least 4 points.
    <View
      style={{
        backgroundColor: colors.primary.white,
        borderRadius: radii.l,
        paddingTop: spacing.s,
        paddingBottom: spacing.m,
        paddingHorizontal: spacing.xs,
        gap: spacing.s,
        alignItems: 'center',
        boxShadow: shadows.card,
      }}
    >
      <View
        style={[
          rowWidth,
          { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
        ]}
      >
        <MonthArrow
          direction="previous"
          onPress={() => showMonth(addMonths(month, -1))}
          testID="calendar-previous"
        />
        <Text
          role="heading"
          style={[
            textStyles.heading,
            { color: colors.primary.black, textAlign: 'center', flexShrink: 1 },
          ]}
        >
          {capitalize(monthTitle(month))}
        </Text>
        <MonthArrow
          direction="next"
          disabled={!canOpenNextMonth(selection, month, today)}
          onPress={() => showMonth(addMonths(month, 1))}
          testID="calendar-next"
        />
      </View>
      <View style={[rowWidth, { flexDirection: 'row' }]}>
        {weekdayLabels().map(({ label, spoken }) => (
          <Text
            key={spoken}
            aria-label={spoken}
            maxFontSizeMultiplier={maxTextScale}
            style={[
              textStyles.caption,
              { flex: 1, color: colors.text.abstract, textAlign: 'center' },
            ]}
          >
            {capitalize(label)}
          </Text>
        ))}
      </View>
      <View style={rowWidth}>
        {monthWeeks(month).map((week) => (
          <View key={week[0]} style={{ flexDirection: 'row' }}>
            {week.map((day) => (
              <CalendarDay
                key={day}
                number={dayNumber(day)}
                name={describeDate(day, today).spoken}
                otherMonth={firstOfMonth(day) !== month}
                picked={isPicked(selection, day)}
                today={day === today}
                disabled={!canPickDay(selection, day, today)}
                onPress={() => onChange(pickDay(selection, day))}
                testID={`calendar-day-${day}`}
              />
            ))}
          </View>
        ))}
      </View>
    </View>
  );
}
