import { useState } from 'react';
import type { Insets, LayoutChangeEvent } from 'react-native';

// Every touch target is at least 44 × 44 points (Decision 10).
const minTouchSize = 44;

// The hitSlop that makes a control's touch area at least 44 × 44 points, from its measured size: each
// side gets half of what's missing, and nothing when the control is big enough. So a small control gets
// a big enough touch area at every text size and for every label, without changing how it looks
// (Decision 28). Pass both values to the control's Pressable.
export function useTouchArea(): {
  hitSlop: Insets;
  onLayout: (event: LayoutChangeEvent) => void;
} {
  const [hitSlop, setHitSlop] = useState<Insets>({ top: 0, bottom: 0, left: 0, right: 0 });
  function onLayout(event: LayoutChangeEvent) {
    const { width, height } = event.nativeEvent.layout;
    const vertical = Math.max(0, (minTouchSize - height) / 2);
    const horizontal = Math.max(0, (minTouchSize - width) / 2);
    setHitSlop({ top: vertical, bottom: vertical, left: horizontal, right: horizontal });
  }
  return { hitSlop, onLayout };
}
