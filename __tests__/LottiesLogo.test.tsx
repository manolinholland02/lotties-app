import { render, screen } from '@testing-library/react-native';
import { type ComponentProps } from 'react';
import { processColor } from 'react-native';

import { LottiesLogo } from '@/components/LottiesLogo';
import { colors } from '@/theme';

// react-native-svg draws through native views: in tests, the logo renders as an RNSVGSvgView with one
// RNSVGPath per shape. It stores a colour as a number, the way React Native's processColor() does.
async function renderLogo(props: Partial<ComponentProps<typeof LottiesLogo>> = {}) {
  await render(<LottiesLogo testID="logo" {...props} />);
  const logo = screen.getByTestId('logo', { includeHiddenElements: true });
  const svg = logo.queryAll((node) => node.type === 'RNSVGSvgView')[0];
  const fills = logo.queryAll((node) => node.type === 'RNSVGPath').map((path) => path.props.fill);
  return { svg, fills };
}

describe('LottiesLogo', () => {
  it('is black by default, and white when asked', async () => {
    const black = await renderLogo();
    expect(black.fills).toHaveLength(7);
    expect(new Set(black.fills.map((fill) => fill.payload))).toEqual(new Set([processColor(colors.logo.black)]));

    const white = await renderLogo({ color: 'white' });
    expect(new Set(white.fills.map((fill) => fill.payload))).toEqual(new Set([processColor(colors.logo.white)]));
  });

  it('is 124 × 62 points by default, and keeps that shape at another width', async () => {
    const standard = await renderLogo();
    expect([standard.svg.props.width, standard.svg.props.height]).toEqual([124, 62]);

    const wide = await renderLogo({ width: 200 });
    expect([wide.svg.props.width, wide.svg.props.height]).toEqual([200, 100]);
  });

  it('is hidden from screen readers without a label', async () => {
    await renderLogo();

    expect(screen.queryByTestId('logo')).toBeNull();
    expect(screen.queryByRole('image')).toBeNull();
  });

  it('is an image with that name when it has a label', async () => {
    await renderLogo({ label: 'Lotties' });

    expect(screen.getByRole('image', { name: 'Lotties' })).toBeOnTheScreen();
  });
});
