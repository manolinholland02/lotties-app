import { View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { iconColors } from '@/theme';

import { iconPaths, type IconName } from './iconPaths';

// Figma's three icon sizes, in points.
const sizes = { small: 16, medium: 24, large: 32 };

type Props = {
  name: IconName;
  size?: keyof typeof sizes;
  // Figma's "Icon colors" modes: default, on dark and disabled.
  color?: keyof typeof iconColors;
  // Arrows that point another way are the same icon, turned, as in Figma.
  rotation?: 0 | 90 | 180 | 270;
  testID?: string;
};

// Figma's "Icon" component. Icons are always hidden from screen readers: a control whose only label
// is an icon gives itself an accessible name instead.
export function Icon({ name, size = 'medium', color = 'default', rotation = 0, testID }: Props) {
  const points = sizes[size];
  return (
    <View aria-hidden testID={testID} style={{ transform: [{ rotate: `${rotation}deg` }] }}>
      <Svg width={points} height={points} viewBox="0 0 24 24">
        {iconPaths[name].map((d) => (
          <Path
            key={d}
            d={d}
            fill="none"
            stroke={iconColors[color].foreground}
            // Figma keeps a 2-point stroke at every size, so the stroke is scaled against the 24-point grid.
            strokeWidth={(2 * 24) / points}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ))}
      </Svg>
    </View>
  );
}
