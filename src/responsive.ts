import { Dimensions, PixelRatio, ScaledSize } from 'react-native';

/**
 * Responsive sizing helpers.
 *
 * Strategy:
 *   - Reference device: iPhone 13 / 14 (390pt wide). Base font sizes are
 *     authored for that width and then scaled against the actual device.
 *   - Scale factor is clamped tight so a Pixel Fold in unfolded mode or a
 *     landscape tablet doesn't blow fonts up into billboards, and an iPhone
 *     SE 1st gen doesn't shrink them into noise.
 *   - We respect the user's system font-scale setting up to +20%, so
 *     accessibility still works without wrecking the layout.
 *
 * Dimensions are captured once at boot. Rotation is rare for this app
 * (strictly portrait use-case), so we don't listen to change events.
 */

const BASE_W = 390;

const win: ScaledSize = Dimensions.get('window');
const shortest = Math.min(win.width, win.height);

export const screenWidth = win.width;
export const screenHeight = win.height;

/** Phones under 360pt shortest-side: iPhone SE 1st gen, older Androids. */
export const isSmall = shortest < 360;
/** Really tiny: iPhone SE 1st gen (320pt). Used rarely, mostly for padding. */
export const isXSmall = shortest < 340;
/** Phablets / Pro Max class: more breathing room available. */
export const isLarge = shortest >= 410;

const clamp = (v: number, min: number, max: number) =>
  Math.min(max, Math.max(min, v));

const widthFactor = clamp(shortest / BASE_W, 0.88, 1.06);

/**
 * Scale a dimension (padding, radius, chart size) linearly with screen
 * width. Rounded to the nearest pixel.
 */
export const scale = (n: number): number => Math.round(n * widthFactor);

/**
 * Scale a font size. Slightly tighter clamp than `scale` so text stays
 * comfortable on both extremes, plus a bounded honouring of the system
 * font-scale for accessibility.
 */
export const fs = (n: number): number => {
  const fontFactor = clamp(shortest / BASE_W, 0.9, 1.04);
  const sys = clamp(PixelRatio.getFontScale(), 1, 1.2);
  return Math.round(n * fontFactor * sys);
};
