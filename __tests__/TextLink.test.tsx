import { fireEvent, render, screen, userEvent, waitFor } from '@testing-library/react-native';

import { TextLink } from '@/components/TextLink';
import { colors, textStyles } from '@/theme';

type Variant = 'accent' | 'accentSmall' | 'subtle' | 'plain';

async function renderLink(variant: Variant, role: 'link' | 'button' = 'button') {
  const onPress = jest.fn();
  await render(
    <TextLink variant={variant} role={role} label="Overslaan" onPress={onPress} testID="skip" />,
  );
  return onPress;
}

// Holds the element down, runs check while it's pressed, then lets go.
async function pressAndHold(element: ReturnType<typeof screen.getByRole>, check: () => void) {
  const pressing = userEvent.setup().longPress(element, { duration: 300 });
  await waitFor(check);
  await pressing;
}

describe('TextLink', () => {
  it.each(['link', 'button'] as const)(
    'has the role it is given (%s), is named by its label, and calls onPress',
    async (role) => {
      const onPress = await renderLink('accent', role);
      await userEvent.setup().press(screen.getByRole(role, { name: 'Overslaan' }));
      expect(onPress).toHaveBeenCalledTimes(1);
    },
  );

  it.each([
    ['accent', textStyles.label, colors.text.link],
    ['accentSmall', textStyles.caption, colors.text.link],
    ['subtle', textStyles.button, colors.text.abstract],
    ['plain', textStyles.body, colors.primary.black],
  ] as const)('%s has the text style and colour from Figma', async (variant, style, color) => {
    await renderLink(variant);
    expect(screen.getByText('Overslaan')).toHaveStyle({ ...style, color });
  });

  it.each([
    ['accent', colors.text.link, colors.text.linkPressed],
    ['accentSmall', colors.text.link, colors.text.linkPressed],
    ['subtle', colors.text.abstract, colors.text.abstractPressed],
  ] as const)('%s turns a shade deeper while pressed', async (variant, color, pressedColor) => {
    await renderLink(variant);
    await pressAndHold(screen.getByRole('button', { name: 'Overslaan' }), () =>
      expect(screen.getByText('Overslaan')).toHaveStyle({ color: pressedColor }),
    );
    expect(screen.getByText('Overslaan')).toHaveStyle({ color });
  });

  it('plain fades to 60% while pressed', async () => {
    await renderLink('plain');
    const link = () => screen.getByRole('button', { name: 'Overslaan' });
    expect(link()).toHaveStyle({ opacity: 1 });
    await pressAndHold(link(), () => expect(link()).toHaveStyle({ opacity: 0.6 }));
    expect(link()).toHaveStyle({ opacity: 1 });
  });

  describe('with icon', () => {
    async function renderClear() {
      await render(
        <TextLink
          variant="withIcon"
          icon="trash"
          role="button"
          label="Selectie wissen"
          onPress={jest.fn()}
          testID="clear"
        />,
      );
      return () => screen.getByRole('button', { name: 'Selectie wissen' });
    }

    it('shows its text in teal, and its icon hidden from screen readers', async () => {
      await renderClear();
      expect(screen.getByText('Selectie wissen')).toHaveStyle({
        ...textStyles.small,
        color: colors.text.main,
      });
      expect(screen.queryByTestId('clear-icon')).not.toBeOnTheScreen();
      expect(screen.getByTestId('clear-icon', { includeHiddenElements: true })).toBeOnTheScreen();
    });

    it('fades to 75% while pressed', async () => {
      const link = await renderClear();
      await pressAndHold(link(), () => expect(link()).toHaveStyle({ opacity: 0.75 }));
      expect(link()).toHaveStyle({ opacity: 1 });
    });
  });

  it.each([
    // Figma's Accent small "Link" is 26 × 16: 18 points short in width and 28 in height.
    [{ width: 26, height: 16 }, { top: 14, bottom: 14, left: 9, right: 9 }],
    [{ width: 120, height: 25 }, { top: 9.5, bottom: 9.5, left: 0, right: 0 }],
    [{ width: 44, height: 44 }, { top: 0, bottom: 0, left: 0, right: 0 }],
    [{ width: 200, height: 60 }, { top: 0, bottom: 0, left: 0, right: 0 }],
  ])('grows a %o link to a touch area of at least 44 × 44', async (size, hitSlop) => {
    await renderLink('accentSmall');
    await fireEvent.layout(screen.getByRole('button', { name: 'Overslaan' }), size);
    expect(screen.getByRole('button', { name: 'Overslaan' }).props.hitSlop).toEqual(hitSlop);
  });
});
