import { useState, type ReactNode } from 'react';
import { ScrollView, View, useWindowDimensions, type LayoutChangeEvent } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors } from '@/theme';

type Props = {
  // A ScreenHeader, for the screens that have one.
  header?: ReactNode;
  children?: ReactNode;
};

// Figma's "Screen template", the frame every screen is built in (Decision 27). It fills the screen with
// the light background, keeps everything inside the safe areas, and scrolls the content when it's taller
// than the screen, as it soon is with large text (Decision 10). The status bar is the phone's own: the
// root layout only asks for dark icons. The template adds no side padding, because screens use 20 or 30
// points in Figma.
export function ScreenTemplate({ header, children }: Props) {
  const insets = useSafeAreaInsets();
  const { height: screenHeight } = useWindowDimensions();
  // The header stays above the scrolling content, unless it's taller than a quarter of the screen, as
  // with very large text. Then it scrolls along, so there's room left to read.
  const [headerScrolls, setHeaderScrolls] = useState(false);
  function measureHeader(event: LayoutChangeEvent) {
    setHeaderScrolls(event.nativeEvent.layout.height > screenHeight / 4);
  }
  const headerView = header ? (
    <View onLayout={measureHeader} testID="screen-template-header">
      {header}
    </View>
  ) : null;

  return (
    <View
      testID="screen-template"
      style={{
        flex: 1,
        backgroundColor: colors.layout.container,
        paddingTop: insets.top,
        paddingLeft: insets.left,
        paddingRight: insets.right,
      }}
    >
      {headerScrolls ? null : headerView}
      {/* It only scrolls when the content is taller than the screen, and doesn't bounce on iOS when it
      fits. The bottom inset goes under the content, so its last line clears the home bar. */}
      <ScrollView
        testID="screen-template-scroll"
        alwaysBounceVertical={false}
        contentContainerStyle={{ flexGrow: 1, paddingBottom: insets.bottom }}
      >
        {headerScrolls ? headerView : null}
        {children}
      </ScrollView>
    </View>
  );
}
