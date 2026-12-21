// Theme, V4 (IMPLEMENTATIONv4.md §4.2; WP-1 the automatic half, WP-6 the toggle).
//
// Automatic (WP-1): with no attribute on <html> the page follows the reader's system
// setting (prefers-color-scheme) through tokens.css, and nothing is stored.
//
// Manual (WP-6): the appearance switch in the header (components/reps/ThemeSwitch.astro)
// sets data-theme="light" or data-theme="dark" on <html>. tokens.css honours both.
// Choosing Light or Dark stores that one word in the browser's localStorage under
// THEME_STORAGE_KEY, and only then: the reader's click is the only thing that writes it.
// Choosing "Match my device" deletes the key and removes the attribute, so the system
// setting wins again. The key is listed on /privacy (lib/storageDisclosure.ts
// STORED_ON_DEVICE); tests/test_privacy_accuracy.py fails if a key used in site/src is
// not listed there.
//
// This module is imported by browser scripts: it must not import anything that reads
// the file system.

export type Theme = "light" | "dark";
/** What the reader can pick: a fixed theme, or the device's own setting. */
export type ThemeChoice = Theme | "system";

/** The attribute the toggle writes on <html>. */
export const THEME_ATTR = "data-theme";

/** Page ground per theme, for <meta name="theme-color"> (the browser chrome on a
 *  phone). Values are --navy, light and dark (tokens.css), because the masthead is the
 *  top of every page. */
export const THEME_COLOR: Record<Theme, string> = {
  light: "#102238",
  dark: "#0a1626",
};

/** The localStorage key for a chosen theme. Listed on /privacy. */
export const THEME_STORAGE_KEY = "civic-ledger:theme";

/** Labels for the three choices, in the order the switch shows them. */
export const THEME_CHOICES: readonly { value: ThemeChoice; label: string }[] = [
  { value: "system", label: "Match my device" },
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
];

function isTheme(v: unknown): v is Theme {
  return v === "light" || v === "dark";
}

/** The stored choice, or "system" when nothing is stored (or storage is blocked). */
export function storedTheme(): ThemeChoice {
  try {
    const v = window.localStorage.getItem(THEME_STORAGE_KEY);
    return isTheme(v) ? v : "system";
  } catch {
    return "system";
  }
}

/** Show a choice on this page. Stores nothing. */
export function applyTheme(choice: ThemeChoice): void {
  const root = document.documentElement;
  if (choice === "system") root.removeAttribute(THEME_ATTR);
  else root.setAttribute(THEME_ATTR, choice);
}

/** The reader picked a choice: show it, and store it (Light, Dark) or delete the
 *  stored one (Match my device). Returns false when the browser refuses storage; the
 *  page still shows the choice. */
export function chooseTheme(choice: ThemeChoice): boolean {
  applyTheme(choice);
  try {
    if (choice === "system") window.localStorage.removeItem(THEME_STORAGE_KEY);
    else window.localStorage.setItem(THEME_STORAGE_KEY, choice);
    return true;
  } catch {
    return false;
  }
}

/** The theme actually showing: the attribute, else the system setting. */
export function effectiveTheme(): Theme {
  const set = document.documentElement.getAttribute(THEME_ATTR);
  if (isTheme(set)) return set;
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

/** Inline, render-blocking snippet that applies a stored choice before the page paints.
 *  Rendered with `is:inline` by ThemeSwitch.astro (the earliest place WP-6 owns in the
 *  page). It only reads the key; with nothing stored it does nothing. WP-1/WP-14 may
 *  move it into <head> in Layout.astro (status note request); the text is the same. */
export const THEME_BOOT =
  `try{var t=localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)});` +
  `if(t==="light"||t==="dark")document.documentElement.setAttribute(${JSON.stringify(THEME_ATTR)},t)}catch(e){}`;
