// Deterministic design presets. Each preset only swaps CSS variables defined
// in src/styles/presets.css — no theming framework, no runtime style injection.

export const THEME_PRESETS = [
  'professional',
  'modern-saas',
  'minimal',
  'corporate',
  'healthcare',
  'fintech',
  'dark-dashboard',
] as const;

export type ThemePreset = (typeof THEME_PRESETS)[number];

/**
 * Activate a design preset by setting `data-theme` on <html>.
 * Pass `null` to revert to the base theme in tailwind.css.
 *
 *   applyThemePreset('modern-saas');
 *
 * `dark-dashboard` is dark by default; for any other preset, toggle dark mode
 * separately with `document.documentElement.classList.toggle('dark')`.
 */
export function applyThemePreset(preset: ThemePreset | null): void {
  const root = document.documentElement;
  if (preset) {
    root.dataset['theme'] = preset;
  } else {
    delete root.dataset['theme'];
  }
}
