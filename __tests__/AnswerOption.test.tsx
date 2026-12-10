import { render, screen, userEvent, waitFor } from '@testing-library/react-native';
import { type ComponentProps } from 'react';
import { processColor } from 'react-native';

import { AnswerOption } from '@/components/AnswerOption';
import { colors, shadows } from '@/theme';

async function renderOption(props: Partial<ComponentProps<typeof AnswerOption>> = {}) {
  const onChange = jest.fn();
  await render(
    <AnswerOption
      variant="radio"
      label="Regelmatig"
      selected={false}
      onChange={onChange}
      testID="regular"
      {...props}
    />,
  );
  return onChange;
}

// The shapes of the marker, the way react-native-svg renders them, with its colours stored as numbers.
function marker() {
  const node = screen.getByTestId('regular-marker', { includeHiddenElements: true });
  return {
    circles: node.queryAll((child) => child.type === 'RNSVGCircle'),
    paths: node.queryAll((child) => child.type === 'RNSVGPath'),
  };
}
function svgColour(colour: string) {
  return { type: 0, payload: processColor(colour) };
}

describe('AnswerOption', () => {
  describe('radio', () => {
    it.each([false, true])(
      'is a radio named by its label, and screen readers hear selected: %s',
      async (selected) => {
        await renderOption({ selected });
        const radio = screen.getByRole('radio', { name: 'Regelmatig', checked: selected });
        if (selected) {
          expect(radio).toBeChecked();
        } else {
          expect(radio).not.toBeChecked();
        }
      },
    );

    it.each([false, true])(
      'reports true when tapped, also when it is already selected (%s)',
      async (selected) => {
        const onChange = await renderOption({ selected });
        await userEvent.setup().press(screen.getByRole('radio', { name: 'Regelmatig' }));
        expect(onChange).toHaveBeenCalledWith(true);
      },
    );

    it('shows a grey ring, and a white ring with a dot when selected', async () => {
      await renderOption();
      expect(marker().circles).toHaveLength(1);
      expect(marker().circles[0].props.stroke).toEqual(svgColour(colors.text.abstract));

      await renderOption({ selected: true });
      const { circles } = marker();
      expect(circles).toHaveLength(2);
      expect(circles[0].props.stroke).toEqual(svgColour(colors.primary.white));
      expect(circles[1].props).toMatchObject({ r: 7.5, fill: svgColour(colors.primary.white) });
    });
  });

  describe('checkbox', () => {
    it.each([false, true])(
      'is a checkbox that reports the opposite of %s when tapped',
      async (selected) => {
        const onChange = await renderOption({ variant: 'checkbox', selected });
        const checkbox = screen.getByRole('checkbox', { name: 'Regelmatig', checked: selected });
        await userEvent.setup().press(checkbox);
        expect(onChange).toHaveBeenCalledWith(!selected);
      },
    );

    it('shows a grey ring, and a white disc with a dark teal tick when selected', async () => {
      await renderOption({ variant: 'checkbox' });
      expect(marker().circles[0].props.stroke).toEqual(svgColour(colors.text.abstract));
      expect(marker().paths).toHaveLength(0);

      await renderOption({ variant: 'checkbox', selected: true });
      const { circles, paths } = marker();
      expect(circles[0].props.fill).toEqual(svgColour(colors.primary.white));
      expect(paths).toHaveLength(1);
      expect(paths[0].props).toMatchObject({
        d: 'M6 12L10.5 19L18 5',
        stroke: svgColour(colors.primary.main),
      });
    });
  });

  it.each([
    [false, colors.layout.navigation, colors.text.abstract, colors.primary.black],
    [true, colors.primary.main, colors.primary.main, colors.primary.white],
  ])(
    'selected: %s has the background, border and text colour from Figma',
    async (selected, background, border, text) => {
      await renderOption({ selected });
      expect(screen.getByRole('radio')).toHaveStyle({
        backgroundColor: background,
        borderColor: border,
        borderWidth: 1,
      });
      expect(screen.getByText('Regelmatig')).toHaveStyle({ color: text });
    },
  );

  it.each([
    [false, colors.state.pressed],
    [true, colors.state.pressedOnDark],
  ])('selected: %s gets the veil and the inner shadow while pressed', async (selected, veil) => {
    await renderOption({ selected });
    const row = () => screen.getByRole('radio');
    const pressing = userEvent.setup().longPress(row(), { duration: 300 });
    await waitFor(() => expect(row()).toHaveStyle({ boxShadow: shadows.pressed }));
    expect(screen.getByTestId('regular-veil')).toHaveStyle({ backgroundColor: veil });
    await pressing;
    expect(row()).not.toHaveStyle({ boxShadow: shadows.pressed });
    expect(screen.queryByTestId('regular-veil')).not.toBeOnTheScreen();
  });

  it('hides its marker from screen readers', async () => {
    await renderOption();
    expect(screen.queryByTestId('regular-marker')).not.toBeOnTheScreen();
  });

  it('is at least 55 points high, and never shortens a long label', async () => {
    const label = 'Ik weet het niet zeker, want mijn cyclus verandert vaak';
    await renderOption({ label });
    expect(screen.getByRole('radio', { name: label })).toHaveStyle({ minHeight: 55 });
    expect(screen.getByText(label).props.numberOfLines).toBeUndefined();
  });
});
