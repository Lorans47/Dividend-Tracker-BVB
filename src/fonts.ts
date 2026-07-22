import { Platform, Text, TextInput } from 'react-native';

/**
 * Aptos font stack. On web, we rely on the font being installed locally (all
 * Windows 11 users and Microsoft 365 subscribers have it). The fallbacks
 * ensure readable typography on systems where Aptos isn't present yet.
 *
 * Native: we ship no Aptos .ttf, so RN simply falls back to the system font
 * when 'Aptos' can't be resolved — same behavior as a CSS font stack.
 */
export const FONT_FAMILY = Platform.select({
  web: '"Aptos", "Aptos Display", "Segoe UI Variable", "Segoe UI", -apple-system, BlinkMacSystemFont, Roboto, Helvetica, Arial, sans-serif',
  ios: 'Aptos',
  android: 'Aptos',
  default: 'Aptos',
}) as string;

/**
 * Install Aptos as the default font for every <Text> / <TextInput> in the
 * app. Must be called once before the root component mounts. Component
 * styles still win — we only provide the baseline fontFamily.
 */
export const installDefaultFont = (): void => {
  const applyDefault = (C: any) => {
    const prev = C.defaultProps ?? {};
    const prevStyle = prev.style ?? null;
    C.defaultProps = {
      ...prev,
      style: [{ fontFamily: FONT_FAMILY }, prevStyle],
    };
  };
  applyDefault(Text);
  applyDefault(TextInput);

  // On web, also set the document-level font so any non-RN-rendered element
  // (e.g. alerts, scrollbars, native <input> placeholders) picks up Aptos.
  if (Platform.OS === 'web' && typeof document !== 'undefined') {
    const id = '__aptos_font_css__';
    if (!document.getElementById(id)) {
      const style = document.createElement('style');
      style.id = id;
      style.textContent = `html, body, #root, #root * { font-family: ${FONT_FAMILY}; }`;
      document.head.appendChild(style);
    }
  }
};
