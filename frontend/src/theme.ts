import {
  createTheme,
  type CSSVariablesResolver,
  defaultVariantColorsResolver,
  type MantineColorsTuple,
} from '@mantine/core';

/** Each is also a CSS variable, such as --colour-linen-dark for linenDark. */
export const colours = {
  ink: '#353738',
  linen: '#f5f2e8',
  green: '#7fae5b',
  honey: '#e6b65e',
  cinnamon: '#be6e46',
  greenFaded: '#cfd6c0',
  linenDark: '#e6e1d1',
  onGreen: '#1f2121',
  onHoney: '#242525',
  mutedOnLinen: '#5d5f5c',
  mutedOnInk: '#c9c7bc',
  borderLinen: '#c9c5b6',
  dividerLinen: '#d6d2c3',
  borderInk: '#56595a',
};

/** Mantine needs ten shades of a colour, lightest first. The fifth is the one in `colours`. */
const greenShades: MantineColorsTuple = [
  '#eff6ea',
  '#d3e4c6',
  '#b7d2a3',
  '#9bc07f',
  '#7fae5b',
  '#6f9a4f',
  '#5f8543',
  '#4f7137',
  '#3f5c2b',
  '#2f481f',
];

const linenShades: MantineColorsTuple = [
  '#fbf9f2',
  '#efebde',
  '#e6e1d1',
  '#d6d2c3',
  '#c9c5b6',
  '#b3b0a5',
  '#8f8d84',
  '#5d5f5c',
  '#4c4e4d',
  '#353738',
];

const font = "'Archivo Variable', system-ui, sans-serif";

export const theme = createTheme({
  white: colours.linen,
  black: colours.ink,
  colors: { accent: greenShades, gray: linenShades },
  primaryColor: 'accent',
  primaryShade: 4,
  autoContrast: true,
  defaultRadius: 8,
  fontFamily: font,
  headings: { fontFamily: font, fontWeight: '800' },
  components: {
    Modal: { styles: { title: { fontSize: 18, fontWeight: 800 } } },
  },
  variantColorResolver: (input) => {
    const variant = defaultVariantColorsResolver(input);
    const isAccent = (input.color ?? input.theme.primaryColor) === 'accent';

    return isAccent ? { ...variant, color: input.variant === 'filled' ? colours.onGreen : colours.ink } : variant;
  },
});

export const cssVariables: CSSVariablesResolver = () => ({
  variables: Object.fromEntries(
    Object.entries(colours).map(([name, value]) => [
      `--colour-${name.replace(/[A-Z]/g, (capital) => `-${capital.toLowerCase()}`)}`,
      value,
    ]),
  ),
  light: {
    '--mantine-color-dimmed': colours.mutedOnLinen,
    '--mantine-color-placeholder': colours.mutedOnLinen,
    '--mantine-color-error': 'var(--mantine-color-red-9)',
  },
  dark: {},
});
