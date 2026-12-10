import { fireEvent, render, screen, within } from '@testing-library/react-native';
import { type ReactNode } from 'react';
import { Dimensions, Text } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { ScreenHeader } from '@/components/ScreenHeader';
import { ScreenTemplate } from '@/components/ScreenTemplate';
import { colors } from '@/theme';

// An iPhone 15's safe areas: 59 points for the status bar and the Dynamic Island, 34 for the home bar.
const iPhone15 = {
  frame: { x: 0, y: 0, width: 393, height: 852 },
  insets: { top: 59, right: 0, bottom: 34, left: 0 },
};

async function renderTemplate(header?: ReactNode) {
  await render(
    <SafeAreaProvider initialMetrics={iPhone15}>
      <ScreenTemplate header={header}>
        <Text>Inhoud</Text>
      </ScreenTemplate>
    </SafeAreaProvider>,
  );
}

const header = <ScreenHeader title="Over Lotties" onBack={jest.fn()} />;
// The template compares the header's height with a quarter of the screen. Jest's React Native has its
// own screen size, so the tests use that.
const quarterOfScreen = Dimensions.get('window').height / 4;

function headingInScrollView() {
  return within(screen.getByTestId('screen-template-scroll')).queryByRole('heading', {
    name: 'Over Lotties',
  });
}

describe('ScreenTemplate', () => {
  it('fills the screen with the light background, inside the safe areas', async () => {
    await renderTemplate();
    expect(screen.getByTestId('screen-template')).toHaveStyle({
      flex: 1,
      backgroundColor: colors.layout.container,
      paddingTop: 59,
      paddingLeft: 0,
      paddingRight: 0,
    });
  });

  it('scrolls the content when it does not fit, with room for the home bar', async () => {
    await renderTemplate();
    const scrollView = screen.getByTestId('screen-template-scroll');
    expect(within(scrollView).getByText('Inhoud')).toBeOnTheScreen();
    expect(scrollView.props.alwaysBounceVertical).toBe(false);
    expect(scrollView.props.contentContainerStyle).toEqual({ flexGrow: 1, paddingBottom: 34 });
  });

  it('has no header unless it gets one', async () => {
    await renderTemplate();
    expect(screen.queryByTestId('screen-template-header')).not.toBeOnTheScreen();
  });

  it('keeps the header above the scrolling content', async () => {
    await renderTemplate(header);
    expect(screen.getByRole('heading', { name: 'Over Lotties' })).toBeOnTheScreen();
    expect(headingInScrollView()).not.toBeOnTheScreen();
  });

  it('keeps the header fixed while it takes up to a quarter of the screen', async () => {
    await renderTemplate(header);
    await fireEvent.layout(screen.getByTestId('screen-template-header'), {
      height: quarterOfScreen,
    });
    expect(headingInScrollView()).not.toBeOnTheScreen();
  });

  it('lets the header scroll along when it takes more than a quarter of the screen', async () => {
    await renderTemplate(header);
    await fireEvent.layout(screen.getByTestId('screen-template-header'), {
      height: quarterOfScreen + 1,
    });
    expect(headingInScrollView()).toBeOnTheScreen();
  });
});
