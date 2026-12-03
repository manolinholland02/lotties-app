import { render, screen } from '@testing-library/react-native';
import { type ComponentProps } from 'react';
import { processColor } from 'react-native';

import { Icon } from '@/components/Icon';
import { iconPaths, type IconName } from '@/components/iconPaths';
import { iconColors } from '@/theme';

// react-native-svg draws through native views: in tests, an icon renders as an RNSVGSvgView with one
// RNSVGPath per path. It stores a colour as a number, the way React Native's processColor() does.
async function renderIcon(props: Partial<ComponentProps<typeof Icon>> = {}) {
  await render(<Icon name="home" testID="icon" {...props} />);
  const icon = screen.getByTestId('icon', { includeHiddenElements: true });
  const svg = icon.queryAll((node) => node.type === 'RNSVGSvgView')[0];
  const paths = icon.queryAll((node) => node.type === 'RNSVGPath');
  return { icon, svg, paths };
}

describe('Icon', () => {
  it.each([
    ['small', 16],
    ['medium', 24],
    ['large', 32],
  ] as const)('is %s at %i points, with a 2-point stroke', async (size, points) => {
    const { svg, paths } = await renderIcon({ size });

    expect(svg.props.width).toBe(points);
    expect(svg.props.height).toBe(points);
    for (const path of paths) {
      // The stroke is drawn on a 24-point grid that is scaled to the icon's size.
      expect((path.props.strokeWidth * points) / 24).toBe(2);
    }
  });

  it.each(['default', 'onDark', 'disabled'] as const)('uses the %s icon colour', async (color) => {
    const { paths } = await renderIcon({ color });

    for (const path of paths) {
      expect(path.props.stroke).toEqual({ type: 0, payload: processColor(iconColors[color].foreground) });
    }
  });

  it('turns the icon by the rotation, and not at all by default', async () => {
    const turned = await renderIcon({ rotation: 180 });
    expect(turned.icon).toHaveStyle({ transform: [{ rotate: '180deg' }] });

    const upright = await renderIcon();
    expect(upright.icon).toHaveStyle({ transform: [{ rotate: '0deg' }] });
  });

  it.each(Object.keys(iconPaths) as IconName[])('draws the paths of %s', async (name) => {
    const { paths } = await renderIcon({ name });

    expect(paths.map((path) => path.props.d)).toEqual(iconPaths[name]);
  });

  it('is hidden from screen readers', async () => {
    await renderIcon();

    expect(screen.queryByTestId('icon')).toBeNull();
    expect(screen.getByTestId('icon', { includeHiddenElements: true })).toBeOnTheScreen();
  });
});
