import { contrastRatio, fonts, textOnBackground, textStyles } from '@/theme';

describe('contrastRatio', () => {
  it('gives 21 for black on white and 1 for two equal colours', () => {
    expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21);
    expect(contrastRatio('#e7f1f7', '#e7f1f7')).toBe(1);
  });

  it('gives 4.54 for #767676 on white, whichever colour comes first', () => {
    expect(contrastRatio('#767676', '#ffffff')).toBeCloseTo(4.54, 2);
    expect(contrastRatio('#ffffff', '#767676')).toBe(contrastRatio('#767676', '#ffffff'));
  });

  it('refuses a transparent colour, whose contrast depends on what is behind it', () => {
    expect(() => contrastRatio('#0000000d', '#ffffff')).toThrow('Expected a colour like #rrggbb');
  });
});

describe('theme', () => {
  it.each(textOnBackground)(
    'text $text on $background has a contrast of at least 4.5',
    ({ text, background }) => {
      expect(contrastRatio(text, background)).toBeGreaterThanOrEqual(4.5);
    },
  );

  it.each(Object.entries(textStyles))(
    'text style %s uses a font the app loads and sets no line height',
    (_name, style) => {
      expect(Object.keys(fonts)).toContain(style.fontFamily);
      expect(style.lineHeight).toBeUndefined();
    },
  );
});
