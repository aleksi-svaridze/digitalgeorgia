const STORAGE_KEY = "theme";
const DARK_QUERY = "(prefers-color-scheme: dark)";

/** Runs in <head> before the first paint, so the page never flashes in the wrong theme. */
export const THEME_SCRIPT = `(() => {
  let saved = null;
  try { saved = localStorage.getItem("${STORAGE_KEY}"); } catch {}
  const dark = saved ? saved === "dark" : matchMedia("${DARK_QUERY}").matches;
  document.documentElement.classList.toggle("dark", dark);
})()`;

/** Uses the saved choice or, without one, the system theme. */
function applyTheme() {
  let saved: string | null = null;
  try {
    saved = localStorage.getItem(STORAGE_KEY);
  } catch {
    // Storage can be blocked; follow the system then.
  }
  const dark = saved ? saved === "dark" : matchMedia(DARK_QUERY).matches;
  document.documentElement.classList.toggle("dark", dark);
}

/** Follows changes of the system theme and choices made in other tabs. */
export function watchTheme() {
  const system = matchMedia(DARK_QUERY);
  // Error pages are rendered in the browser, where THEME_SCRIPT does not run.
  applyTheme();
  system.addEventListener("change", applyTheme);
  window.addEventListener("storage", applyTheme);
  return () => {
    system.removeEventListener("change", applyTheme);
    window.removeEventListener("storage", applyTheme);
  };
}

export function toggleTheme() {
  const dark = document.documentElement.classList.toggle("dark");
  try {
    // Choosing the system's own theme means following the system again.
    if (dark === matchMedia(DARK_QUERY).matches) localStorage.removeItem(STORAGE_KEY);
    else localStorage.setItem(STORAGE_KEY, dark ? "dark" : "light");
  } catch {
    // Without storage the choice lasts until the next page load.
  }
}
