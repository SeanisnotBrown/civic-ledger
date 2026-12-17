// Theme, V4 (IMPLEMENTATIONv4.md §4.2). WP-1 ships the automatic half: the page follows
// the reader's system setting (prefers-color-scheme) through tokens.css, and nothing is
// stored. The manual toggle, which stores a choice on the device and therefore ships
// with its /privacy line, is WP-6's (§7.3 WP-6 owns "theme.ts (toggle part)").
//
// Contract for the toggle: it sets data-theme="light" or data-theme="dark" on <html>.
// tokens.css already honours both, and with no attribute the system setting wins.

export type Theme = "light" | "dark";

/** The attribute the toggle writes on <html>. */
export const THEME_ATTR = "data-theme";

/** Page ground per theme, for <meta name="theme-color"> (the browser chrome on a
 *  phone). Values are --navy, light and dark (tokens.css), because the masthead is the
 *  top of every page. */
export const THEME_COLOR: Record<Theme, string> = {
  light: "#102238",
  dark: "#0a1626",
};

/** The stored-choice key WP-6 uses. WP-1 never reads or writes it: until WP-6 ships,
 *  the site stores nothing on the device (privacy page, rule 8). */
export const THEME_STORAGE_KEY: string | null = null;
