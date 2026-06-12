/**
 * TechPulse - Theme Manager
 * Handles dark/light mode with system preference detection,
 * localStorage persistence, and smooth transitions.
 */

const ThemeManager = (() => {

  const STORAGE_KEY = 'tp_theme';
  const DARK_CLASS = 'dark';

  /**
   * Get the current active theme.
   */
  function getTheme() {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) return stored;
    // Fall back to system preference
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  /**
   * Apply theme to the document root.
   */
  function applyTheme(theme) {
    const html = document.documentElement;
    if (theme === 'dark') {
      html.classList.add(DARK_CLASS);
    } else {
      html.classList.remove(DARK_CLASS);
    }
    // Update all toggle button icons
    updateToggleIcons(theme);
  }

  /**
   * Toggle between dark and light.
   */
  function toggle() {
    const current = getTheme();
    const next = current === 'dark' ? 'light' : 'dark';
    localStorage.setItem(STORAGE_KEY, next);
    applyTheme(next);
    return next;
  }

  /**
   * Update all theme toggle button icons on the page.
   */
  function updateToggleIcons(theme) {
    document.querySelectorAll('[data-theme-toggle]').forEach(btn => {
      const sunIcon = btn.querySelector('.icon-sun');
      const moonIcon = btn.querySelector('.icon-moon');
      if (sunIcon) sunIcon.style.display = theme === 'dark' ? 'block' : 'none';
      if (moonIcon) moonIcon.style.display = theme === 'dark' ? 'none' : 'block';
    });
  }

  /**
   * Initialize theme on page load.
   * Call this in every page's <head> to prevent flash.
   */
  function init() {
    // Apply immediately to prevent FOUC
    applyTheme(getTheme());

    // Listen for system preference changes
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
      // Only respond if user hasn't set a preference
      if (!localStorage.getItem(STORAGE_KEY)) {
        applyTheme(e.matches ? 'dark' : 'light');
      }
    });

    // Wire up any toggle buttons present on this page
    document.addEventListener('DOMContentLoaded', () => {
      document.querySelectorAll('[data-theme-toggle]').forEach(btn => {
        btn.addEventListener('click', toggle);
      });
      updateToggleIcons(getTheme());
    });
  }

  return { init, toggle, getTheme, applyTheme };

})();

// Initialize immediately (before DOM ready) to prevent flash
ThemeManager.init();
