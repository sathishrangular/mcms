import { Injectable, signal, effect } from '@angular/core';

export type ThemeMode = 'light' | 'dark' | 'system';

export interface ThemeColor {
  name: string;
  value: string;
  class: string;
}

export const THEME_COLORS: ThemeColor[] = [
  { name: 'Blue', value: '#3b82f6', class: 'theme-blue' },
  { name: 'Indigo', value: '#6366f1', class: 'theme-indigo' },
  { name: 'Purple', value: '#8b5cf6', class: 'theme-purple' },
  { name: 'Pink', value: '#ec4899', class: 'theme-pink' },
  { name: 'Red', value: '#ef4444', class: 'theme-red' },
  { name: 'Orange', value: '#f97316', class: 'theme-orange' },
  { name: 'Green', value: '#22c55e', class: 'theme-green' },
  { name: 'Teal', value: '#14b8a6', class: 'theme-teal' },
];

@Injectable({
  providedIn: 'root'
})
export class ThemeService {
  private readonly THEME_MODE_KEY = 'mcms_theme_mode';
  private readonly THEME_COLOR_KEY = 'mcms_theme_color';

  // Signals for reactive state
  private themeModeSignal = signal<ThemeMode>(this.getStoredThemeMode());
  private themeColorSignal = signal<string>(this.getStoredThemeColor());
  private isDarkSignal = signal<boolean>(false);

  // Public readonly signals
  readonly themeMode = this.themeModeSignal.asReadonly();
  readonly themeColor = this.themeColorSignal.asReadonly();
  readonly isDark = this.isDarkSignal.asReadonly();

  readonly availableColors = THEME_COLORS;

  constructor() {
    // Apply theme on initialization
    this.applyTheme();

    // Listen for system theme changes
    if (typeof window !== 'undefined') {
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      mediaQuery.addEventListener('change', () => {
        if (this.themeModeSignal() === 'system') {
          this.applyTheme();
        }
      });
    }

    // React to theme mode changes
    effect(() => {
      const mode = this.themeModeSignal();
      this.applyTheme();
      localStorage.setItem(this.THEME_MODE_KEY, mode);
    });

    // React to theme color changes
    effect(() => {
      const color = this.themeColorSignal();
      this.applyThemeColor();
      localStorage.setItem(this.THEME_COLOR_KEY, color);
    });
  }

  private getStoredThemeMode(): ThemeMode {
    if (typeof localStorage === 'undefined') return 'light';
    const stored = localStorage.getItem(this.THEME_MODE_KEY);
    return (stored as ThemeMode) || 'light';
  }

  private getStoredThemeColor(): string {
    if (typeof localStorage === 'undefined') return 'theme-blue';
    return localStorage.getItem(this.THEME_COLOR_KEY) || 'theme-blue';
  }

  setThemeMode(mode: ThemeMode): void {
    this.themeModeSignal.set(mode);
  }

  setThemeColor(colorClass: string): void {
    this.themeColorSignal.set(colorClass);
  }

  toggleDarkMode(): void {
    const currentMode = this.themeModeSignal();
    if (currentMode === 'dark') {
      this.setThemeMode('light');
    } else {
      this.setThemeMode('dark');
    }
  }

  private applyTheme(): void {
    if (typeof document === 'undefined') return;

    const mode = this.themeModeSignal();
    let isDark = false;

    if (mode === 'system') {
      isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    } else {
      isDark = mode === 'dark';
    }

    this.isDarkSignal.set(isDark);

    const html = document.documentElement;
    if (isDark) {
      html.classList.add('dark');
    } else {
      html.classList.remove('dark');
    }
  }

  private applyThemeColor(): void {
    if (typeof document === 'undefined') return;

    const colorClass = this.themeColorSignal();
    const html = document.documentElement;

    // Remove all theme color classes
    THEME_COLORS.forEach(color => {
      html.classList.remove(color.class);
    });

    // Add the selected theme color class
    html.classList.add(colorClass);
  }

  getColorByClass(colorClass: string): ThemeColor | undefined {
    return THEME_COLORS.find(c => c.class === colorClass);
  }
}
