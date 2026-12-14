import { render, screen, userEvent } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { privacyStatement } from '@/domain/privacyStatement';
import { PrivacyStatementScreen } from '@/screens/PrivacyStatementScreen';

// An iPhone 15's safe areas, for the screen template.
const iPhone15 = {
  frame: { x: 0, y: 0, width: 393, height: 852 },
  insets: { top: 59, right: 0, bottom: 34, left: 0 },
};

async function renderStatement(today = '2026-12-10') {
  const onBack = jest.fn();
  await render(
    <SafeAreaProvider initialMetrics={iPhone15}>
      <PrivacyStatementScreen today={today} onBack={onBack} />
    </SafeAreaProvider>,
  );
  return onBack;
}

// The nine section titles, in Figma's order.
const sectionTitles = [
  'Wie zijn wij?',
  'Welke gegevens gebruiken we?',
  'Waarvoor?',
  'Op welke grond?',
  'Hoe maken we schattingen?',
  'Hoe lang bewaren we je gegevens?',
  'Met wie delen we je gegevens?',
  'Wat zijn je rechten?',
  'Ben je jonger dan 16?',
];

describe('PrivacyStatementScreen', () => {
  it('has the screen title and the nine section titles as headings, in Figma’s order', async () => {
    await renderStatement();
    const headings = screen.getAllByRole('heading').map((heading) => heading.props.children);
    expect(headings).toEqual(['Privacyverklaring', ...sectionTitles]);
  });

  it('shows the intro, and paragraphs that can be copied', async () => {
    await renderStatement();
    expect(
      screen.getByText(
        'Hier lees je welke gegevens Lotties gebruikt, waarvoor, en wat je rechten zijn.',
      ),
    ).toBeOnTheScreen();
    const who = screen.getByText(/Mail naar privacy@lottiesperiod\.com\.$/);
    expect(who.props.selectable).toBe(true);
    const rights = screen.getByText(/Profiel › Privacy/);
    expect(rights.props.selectable).toBe(true);
  });

  it('shows the version and date the consent choices save, with the year in a later year', async () => {
    await renderStatement('2026-12-10');
    expect(privacyStatement).toEqual({ version: '1.0', date: '2025-11-01' });
    expect(screen.getByText('Versie 1.0 · 1 november 2025')).toBeOnTheScreen();
  });

  it('takes its version and date from privacyStatement, the constant the consent choices save', async () => {
    // Undone at the end, also if the test fails: jest.restoreAllMocks() would also undo the console
    // check of jest.setup.ts.
    const version = jest.replaceProperty(privacyStatement, 'version', '1.1');
    const date = jest.replaceProperty(privacyStatement, 'date', '2026-03-02');
    try {
      await renderStatement('2026-12-10');
      expect(screen.getByText('Versie 1.1 · 2 maart')).toBeOnTheScreen();
    } finally {
      version.restore();
      date.restore();
    }
  });

  it('leaves the year out in the statement’s own year', async () => {
    await renderStatement('2025-12-01');
    expect(screen.getByText('Versie 1.0 · 1 november')).toBeOnTheScreen();
  });

  it('goes back with "Terug"', async () => {
    const onBack = await renderStatement();
    await userEvent.setup().press(screen.getByRole('button', { name: 'Terug' }));
    expect(onBack).toHaveBeenCalledTimes(1);
  });
});
