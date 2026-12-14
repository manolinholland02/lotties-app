import { render, screen, userEvent, within } from '@testing-library/react-native';
import { useState } from 'react';
import { AccessibilityInfo } from 'react-native';

import { MonthCalendar } from '@/components/MonthCalendar';
import type { PeriodSelection } from '@/domain/calendar';
import type { IsoDate } from '@/domain/types';
import { colors, radii, shadows, spacing, textStyles } from '@/theme';

// Tuesday 28 October 2025, in the month of Figma's last period frames.
const today = '2025-10-28';
const nothingPicked: PeriodSelection = { start: null, end: null };

// The screen holds the picked period, as the last period screen (#36) will, so each tap shows the way it
// will in the app.
function PeriodScreen(props: {
  initial: PeriodSelection;
  today: IsoDate;
  onChange: (selection: PeriodSelection) => void;
}) {
  const [selection, setSelection] = useState(props.initial);
  return (
    <MonthCalendar
      selection={selection}
      today={props.today}
      onChange={(next) => {
        setSelection(next);
        props.onChange(next);
      }}
    />
  );
}

async function renderCalendar(initial = nothingPicked) {
  const onChange = jest.fn();
  await render(<PeriodScreen initial={initial} today={today} onChange={onChange} />);
  return onChange;
}

// A day, found by its full date, the way a screen reader names it.
function day(name: string) {
  return screen.getByRole('button', { name });
}
function dayNumber(name: string, number: string) {
  return within(day(name)).getByText(number);
}
// The days screen readers hear as selected, by their testID.
function pickedDays() {
  return screen.getAllByRole('button', { selected: true }).map((button) => button.props.testID);
}

// React Native's test setup replaces the announcements with a mock, which keeps its calls between tests.
const announce = jest.mocked(AccessibilityInfo.announceForAccessibility);
beforeEach(() => announce.mockClear());

describe('MonthCalendar', () => {
  it("opens on today's month, with the weekdays from Monday, heard in full", async () => {
    await renderCalendar();

    expect(screen.getByRole('heading', { name: 'Oktober 2025' })).toBeOnTheScreen();
    const weekdays = [
      ['maandag', 'Ma'],
      ['dinsdag', 'Di'],
      ['woensdag', 'Wo'],
      ['donderdag', 'Do'],
      ['vrijdag', 'Vr'],
      ['zaterdag', 'Za'],
      ['zondag', 'Zo'],
    ];
    const shown = screen.getAllByLabelText(/^(maan|dins|woens|donder|vrij|zater|zon)dag$/);
    expect(shown).toHaveLength(7);
    weekdays.forEach(([spoken, label], index) => {
      expect(shown[index]).toHaveAccessibleName(spoken);
      expect(shown[index]).toHaveTextContent(label);
      expect(shown[index]).toHaveStyle({ ...textStyles.caption, color: colors.text.abstract });
    });
  });

  it("is Figma's white card, with its rows 308 points across where they fit", async () => {
    await renderCalendar();
    const title = screen.getByRole('heading', { name: 'Oktober 2025' });
    const weekdays = screen.getByLabelText('maandag').parent;
    const weeks = screen.getByTestId('calendar-day-2025-09-29').parent?.parent;

    expect(title).toHaveStyle({ ...textStyles.heading, color: colors.primary.black });
    for (const row of [title.parent, weekdays, weeks]) {
      expect(row).toHaveStyle({ width: '100%', maxWidth: 7 * 44 });
    }
    expect(weeks?.parent).toHaveStyle({
      backgroundColor: colors.primary.white,
      borderRadius: radii.l,
      boxShadow: shadows.card,
      paddingTop: spacing.s,
      paddingBottom: spacing.m,
      paddingHorizontal: spacing.xs,
      gap: spacing.s,
      alignItems: 'center',
    });
  });

  it('shows the weeks October touches, from Monday 29 September to Sunday 2 November', async () => {
    await renderCalendar();

    const days = screen.getAllByTestId(/^calendar-day-\d{4}-\d{2}-\d{2}$/);
    expect(days).toHaveLength(5 * 7);
    expect(days[0]).toHaveAccessibleName('maandag 29 september');
    expect(within(days[0]).getByText('29')).toBeOnTheScreen();
    expect(days[34]).toHaveAccessibleName('zondag 2 november');
    // #20's example, with its right weekday.
    expect(dayNumber('dinsdag 21 oktober', '21')).toBeOnTheScreen();
  });

  it('picks a period with two taps, with the period circle on each day, and starts again on the third', async () => {
    const onChange = await renderCalendar();
    const user = userEvent.setup();

    await user.press(day('dinsdag 21 oktober'));
    expect(onChange).toHaveBeenLastCalledWith({ start: '2025-10-21', end: null });
    await user.press(day('maandag 27 oktober'));
    expect(onChange).toHaveBeenLastCalledWith({ start: '2025-10-21', end: '2025-10-27' });

    expect(pickedDays()).toEqual(
      ['21', '22', '23', '24', '25', '26', '27'].map((number) => `calendar-day-2025-10-${number}`),
    );
    expect(screen.getByTestId('calendar-day-2025-10-24-mark')).toHaveStyle({
      backgroundColor: colors.calendar.menstruation,
      borderColor: colors.calendar.periodOutline,
      borderWidth: 1.5,
    });
    expect(screen.getByTestId('calendar-day-2025-10-28-mark')).toHaveStyle({ borderWidth: 0 });
    expect(screen.getByTestId('calendar-day-2025-10-28-mark')).not.toHaveStyle({
      backgroundColor: colors.calendar.menstruation,
    });

    await user.press(day('dinsdag 14 oktober'));
    expect(onChange).toHaveBeenLastCalledWith({ start: '2025-10-14', end: null });
    expect(pickedDays()).toEqual(['calendar-day-2025-10-14']);
  });

  it('rings today, and no other day', async () => {
    await renderCalendar();

    expect(screen.getByTestId('calendar-day-2025-10-28-today')).toHaveStyle({
      borderColor: colors.text.main,
      borderWidth: 2,
    });
    expect(screen.getAllByTestId(/-today$/)).toHaveLength(1);
  });

  it('dims the days after today for a first day, and a tap on them does nothing', async () => {
    const onChange = await renderCalendar();

    expect(day('dinsdag 28 oktober')).toBeEnabled();
    expect(day('woensdag 29 oktober')).toBeDisabled();
    expect(day('zondag 2 november')).toBeDisabled();
    expect(dayNumber('woensdag 29 oktober', '29')).toHaveStyle({ color: colors.text.disabled });

    await userEvent.setup().press(day('woensdag 29 oktober'));
    expect(onChange).not.toHaveBeenCalled();
  });

  it('allows a last day 14 days after the first, also after today, and not 15', async () => {
    const onChange = await renderCalendar();
    const user = userEvent.setup();
    await user.press(day('donderdag 16 oktober'));

    expect(day('donderdag 30 oktober')).toBeEnabled();
    expect(day('vrijdag 31 oktober')).toBeDisabled();
    await user.press(day('vrijdag 31 oktober'));
    await user.press(day('donderdag 30 oktober'));
    expect(onChange).toHaveBeenLastCalledWith({ start: '2025-10-16', end: '2025-10-30' });
  });

  it("greys the neighbouring months' days, and a picked one is black on its circle", async () => {
    await renderCalendar();

    expect(dayNumber('maandag 29 september', '29')).toHaveStyle({ color: colors.text.abstract });
    expect(dayNumber('dinsdag 21 oktober', '21')).toHaveStyle({ color: colors.primary.black });
    await userEvent.setup().press(day('maandag 29 september'));
    expect(dayNumber('maandag 29 september', '29')).toHaveStyle({ color: colors.primary.black });
  });

  it('opens the month before with "Vorige maand", read out, with no limit', async () => {
    await renderCalendar();
    const user = userEvent.setup();
    const previous = screen.getByRole('button', { name: 'Vorige maand' });

    await user.press(previous);
    expect(screen.getByRole('heading', { name: 'September 2025' })).toBeOnTheScreen();
    expect(announce.mock.calls).toEqual([['September 2025']]);
    expect(day('maandag 1 september')).toBeEnabled();

    for (let month = 0; month < 12; month += 1) {
      await user.press(previous);
    }
    expect(screen.getByRole('heading', { name: 'September 2024' })).toBeOnTheScreen();
    // A day in an earlier year than today's is named with its year.
    expect(day('zondag 1 september 2024')).toBeEnabled();
  });

  it('keeps "Volgende maand" closed until the next month has a day that can be picked', async () => {
    await renderCalendar();
    const user = userEvent.setup();
    const next = () => screen.getByRole('button', { name: 'Volgende maand' });
    expect(next()).toBeDisabled();

    await user.press(day('maandag 20 oktober'));
    expect(next()).toBeEnabled();
    await user.press(next());
    expect(screen.getByRole('heading', { name: 'November 2025' })).toBeOnTheScreen();
    expect(announce.mock.calls).toEqual([['November 2025']]);
    expect(day('maandag 3 november')).toBeEnabled();
    expect(day('dinsdag 4 november')).toBeDisabled();
    expect(next()).toBeDisabled();
  });

  it('opens on the month of the picked first day', async () => {
    await renderCalendar({ start: '2025-09-25', end: '2025-09-30' });

    expect(screen.getByRole('heading', { name: 'September 2025' })).toBeOnTheScreen();
    expect(day('donderdag 25 september')).toBeSelected();
    expect(day('woensdag 24 september')).not.toBeSelected();
  });

  it('stops the day numbers and the weekday letters growing at 200%, and nothing else', async () => {
    await renderCalendar();

    expect(dayNumber('dinsdag 21 oktober', '21')).toHaveProp('maxFontSizeMultiplier', 2);
    expect(screen.getByLabelText('maandag')).toHaveProp('maxFontSizeMultiplier', 2);
    expect(screen.getByRole('heading', { name: 'Oktober 2025' })).not.toHaveProp(
      'maxFontSizeMultiplier',
    );
  });
});
