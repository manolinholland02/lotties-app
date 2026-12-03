// The colours from the Figma variable collections "Colors" and "Icon colors", with Figma's names in
// camelCase: "Text/on cta-1" is colors.text.onCta1. A colour that refers to another colour in Figma
// refers to it here too.

const text = {
  main: '#01434c',
  secondary: '#93b7bc',
  number: '#064857',
  abstract: '#6d6b6b',
  abstractPressed: '#565555',
  disabled: '#a8a8a8',
  link: '#c3312c',
  linkPressed: '#a70911',
  period: '#ae455a',
  error: '#d40000',
  onCta1: '#002b34',
};

const primary = {
  white: '#ffffff',
  black: '#000000',
  main: '#06424c',
  error: '#ff3b30',
  highlight: '#ecb27c',
};

export const colors = {
  layout: {
    container: '#e7f1f7',
    navigation: '#92b7bb',
    headerOrFooter: '#01434c',
    cardNeutral: '#d5d5d5',
    divider: '#cfcfcf',
  },
  text,
  primary,
  callToAction: {
    cta1: '#fe695d',
    cta2: '#01434c',
  },
  calendar: {
    today: '#fbe7b5',
    menstruation: '#f58597',
    fertileWindow: '#f8e1fe',
    ovulation: '#c976e2',
    fertileOutline: '#a654be',
    periodOutline: text.period,
  },
  icon: {
    dark: '#292929',
  },
  state: {
    pressed: '#0000000d', // black at 5%
    pressedOnDark: '#ffffff1a', // white at 10%
  },
  // The fills of Figma's "Lotties logo" component. They aren't Figma variables, but they're kept here
  // so that every colour still comes from the theme.
  logo: {
    black: '#1d1d1b',
    white: primary.white,
  },
};

// "Icon colors" has three modes (Default, On dark and Disabled), and each mode sets both icon colours.
export const iconColors = {
  default: { foreground: colors.text.main, contrast: colors.primary.white },
  onDark: { foreground: colors.primary.white, contrast: colors.text.main },
  disabled: { foreground: colors.text.disabled, contrast: colors.primary.white },
};
