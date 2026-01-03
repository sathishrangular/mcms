import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ThemeService, ThemeMode, THEME_COLORS } from '../../core/services/theme.service';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="p-6">
      <div class="mb-6">
        <h1 class="text-2xl font-bold text-gray-900 dark:text-white">Settings</h1>
        <p class="text-sm text-gray-500 dark:text-gray-400 mt-1">Configure system settings</p>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <!-- Appearance Settings -->
        <div class="bg-white dark:bg-gray-800 rounded-lg shadow-card border border-gray-200 dark:border-gray-700">
          <div class="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
            <h2 class="text-lg font-semibold text-gray-900 dark:text-white">Appearance</h2>
            <p class="text-sm text-gray-500 dark:text-gray-400 mt-1">Customize the look and feel</p>
          </div>
          <div class="p-6 space-y-6">
            <!-- Theme Mode -->
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Theme Mode</label>
              <div class="grid grid-cols-3 gap-3">
                <button
                  (click)="setThemeMode('light')"
                  class="flex flex-col items-center p-4 rounded-lg border-2 transition-all"
                  [class.border-primary-500]="themeService.themeMode() === 'light'"
                  [class.bg-primary-50]="themeService.themeMode() === 'light'"
                  [class.dark:bg-primary-900]="themeService.themeMode() === 'light'"
                  [class.border-gray-200]="themeService.themeMode() !== 'light'"
                  [class.dark:border-gray-600]="themeService.themeMode() !== 'light'"
                  [class.hover:border-gray-300]="themeService.themeMode() !== 'light'"
                >
                  <div class="w-10 h-10 rounded-full bg-yellow-100 flex items-center justify-center mb-2">
                    <svg class="w-6 h-6 text-yellow-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"/>
                    </svg>
                  </div>
                  <span class="text-sm font-medium text-gray-700 dark:text-gray-300">Light</span>
                </button>

                <button
                  (click)="setThemeMode('dark')"
                  class="flex flex-col items-center p-4 rounded-lg border-2 transition-all"
                  [class.border-primary-500]="themeService.themeMode() === 'dark'"
                  [class.bg-primary-50]="themeService.themeMode() === 'dark'"
                  [class.dark:bg-primary-900]="themeService.themeMode() === 'dark'"
                  [class.border-gray-200]="themeService.themeMode() !== 'dark'"
                  [class.dark:border-gray-600]="themeService.themeMode() !== 'dark'"
                  [class.hover:border-gray-300]="themeService.themeMode() !== 'dark'"
                >
                  <div class="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center mb-2">
                    <svg class="w-6 h-6 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"/>
                    </svg>
                  </div>
                  <span class="text-sm font-medium text-gray-700 dark:text-gray-300">Dark</span>
                </button>

                <button
                  (click)="setThemeMode('system')"
                  class="flex flex-col items-center p-4 rounded-lg border-2 transition-all"
                  [class.border-primary-500]="themeService.themeMode() === 'system'"
                  [class.bg-primary-50]="themeService.themeMode() === 'system'"
                  [class.dark:bg-primary-900]="themeService.themeMode() === 'system'"
                  [class.border-gray-200]="themeService.themeMode() !== 'system'"
                  [class.dark:border-gray-600]="themeService.themeMode() !== 'system'"
                  [class.hover:border-gray-300]="themeService.themeMode() !== 'system'"
                >
                  <div class="w-10 h-10 rounded-full bg-gradient-to-r from-yellow-100 to-gray-800 flex items-center justify-center mb-2">
                    <svg class="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/>
                    </svg>
                  </div>
                  <span class="text-sm font-medium text-gray-700 dark:text-gray-300">System</span>
                </button>
              </div>
            </div>

            <!-- Primary Color -->
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Primary Color</label>
              <div class="grid grid-cols-4 gap-3">
                @for (color of themeColors; track color.class) {
                  <button
                    (click)="setThemeColor(color.class)"
                    class="flex flex-col items-center p-3 rounded-lg border-2 transition-all"
                    [class.border-gray-900]="themeService.themeColor() === color.class"
                    [class.dark:border-white]="themeService.themeColor() === color.class"
                    [class.border-gray-200]="themeService.themeColor() !== color.class"
                    [class.dark:border-gray-600]="themeService.themeColor() !== color.class"
                    [class.hover:border-gray-300]="themeService.themeColor() !== color.class"
                  >
                    <div
                      class="w-8 h-8 rounded-full mb-2 ring-2 ring-offset-2 ring-transparent"
                      [style.backgroundColor]="color.value"
                      [class.ring-gray-900]="themeService.themeColor() === color.class"
                      [class.dark:ring-white]="themeService.themeColor() === color.class"
                    ></div>
                    <span class="text-xs font-medium text-gray-600 dark:text-gray-400">{{ color.name }}</span>
                  </button>
                }
              </div>
            </div>
          </div>
        </div>

        <!-- Preview Card -->
        <div class="bg-white dark:bg-gray-800 rounded-lg shadow-card border border-gray-200 dark:border-gray-700">
          <div class="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
            <h2 class="text-lg font-semibold text-gray-900 dark:text-white">Preview</h2>
            <p class="text-sm text-gray-500 dark:text-gray-400 mt-1">See how your theme looks</p>
          </div>
          <div class="p-6 space-y-4">
            <!-- Sample Card -->
            <div class="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
              <div class="flex items-center gap-3 mb-3">
                <div class="w-10 h-10 rounded-full bg-primary-500 flex items-center justify-center">
                  <span class="text-white font-bold text-sm">JD</span>
                </div>
                <div>
                  <p class="font-medium text-gray-900 dark:text-white">John Doe</p>
                  <p class="text-sm text-gray-500 dark:text-gray-400">Customer</p>
                </div>
              </div>
              <div class="flex gap-2">
                <span class="px-2 py-1 text-xs font-medium bg-primary-100 dark:bg-primary-900 text-primary-700 dark:text-primary-300 rounded-full">Active</span>
                <span class="px-2 py-1 text-xs font-medium bg-success-100 dark:bg-success-900 text-success-700 dark:text-success-300 rounded-full">Verified</span>
              </div>
            </div>

            <!-- Sample Buttons -->
            <div class="flex flex-wrap gap-2">
              <button class="px-4 py-2 text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 rounded-lg transition-colors">
                Primary Button
              </button>
              <button class="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-600 hover:bg-gray-200 dark:hover:bg-gray-500 rounded-lg transition-colors">
                Secondary
              </button>
              <button class="px-4 py-2 text-sm font-medium text-primary-600 dark:text-primary-400 border border-primary-600 dark:border-primary-400 hover:bg-primary-50 dark:hover:bg-primary-900 rounded-lg transition-colors">
                Outline
              </button>
            </div>

            <!-- Sample Progress -->
            <div>
              <div class="flex justify-between text-sm mb-1">
                <span class="text-gray-600 dark:text-gray-400">Progress</span>
                <span class="text-gray-900 dark:text-white font-medium">75%</span>
              </div>
              <div class="w-full h-2 bg-gray-200 dark:bg-gray-600 rounded-full overflow-hidden">
                <div class="h-full bg-primary-500 rounded-full" style="width: 75%"></div>
              </div>
            </div>

            <!-- Sample Input -->
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Sample Input</label>
              <input
                type="text"
                placeholder="Enter text..."
                class="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              />
            </div>
          </div>
        </div>

        <!-- Notification Settings -->
        <div class="bg-white dark:bg-gray-800 rounded-lg shadow-card border border-gray-200 dark:border-gray-700">
          <div class="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
            <h2 class="text-lg font-semibold text-gray-900 dark:text-white">Notifications</h2>
            <p class="text-sm text-gray-500 dark:text-gray-400 mt-1">Manage notification preferences</p>
          </div>
          <div class="p-6 space-y-4">
            <div class="flex items-center justify-between">
              <div>
                <p class="font-medium text-gray-900 dark:text-white">Email Notifications</p>
                <p class="text-sm text-gray-500 dark:text-gray-400">Receive email updates</p>
              </div>
              <button
                (click)="emailNotifications = !emailNotifications"
                class="relative w-11 h-6 rounded-full transition-colors"
                [class.bg-primary-600]="emailNotifications"
                [class.bg-gray-300]="!emailNotifications"
                [class.dark:bg-gray-600]="!emailNotifications"
              >
                <span
                  class="absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform"
                  [class.translate-x-5]="emailNotifications"
                ></span>
              </button>
            </div>
            <div class="flex items-center justify-between">
              <div>
                <p class="font-medium text-gray-900 dark:text-white">Push Notifications</p>
                <p class="text-sm text-gray-500 dark:text-gray-400">Receive push notifications</p>
              </div>
              <button
                (click)="pushNotifications = !pushNotifications"
                class="relative w-11 h-6 rounded-full transition-colors"
                [class.bg-primary-600]="pushNotifications"
                [class.bg-gray-300]="!pushNotifications"
                [class.dark:bg-gray-600]="!pushNotifications"
              >
                <span
                  class="absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform"
                  [class.translate-x-5]="pushNotifications"
                ></span>
              </button>
            </div>
            <div class="flex items-center justify-between">
              <div>
                <p class="font-medium text-gray-900 dark:text-white">Collection Reminders</p>
                <p class="text-sm text-gray-500 dark:text-gray-400">Daily collection reminders</p>
              </div>
              <button
                (click)="collectionReminders = !collectionReminders"
                class="relative w-11 h-6 rounded-full transition-colors"
                [class.bg-primary-600]="collectionReminders"
                [class.bg-gray-300]="!collectionReminders"
                [class.dark:bg-gray-600]="!collectionReminders"
              >
                <span
                  class="absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform"
                  [class.translate-x-5]="collectionReminders"
                ></span>
              </button>
            </div>
          </div>
        </div>

        <!-- Language & Region -->
        <div class="bg-white dark:bg-gray-800 rounded-lg shadow-card border border-gray-200 dark:border-gray-700">
          <div class="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
            <h2 class="text-lg font-semibold text-gray-900 dark:text-white">Language & Region</h2>
            <p class="text-sm text-gray-500 dark:text-gray-400 mt-1">Set your language and regional preferences</p>
          </div>
          <div class="p-6 space-y-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Language</label>
              <select class="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500">
                <option value="en">English</option>
                <option value="hi">Hindi</option>
                <option value="ta">Tamil</option>
                <option value="te">Telugu</option>
                <option value="kn">Kannada</option>
              </select>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Currency</label>
              <select class="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500">
                <option value="INR">Indian Rupee (₹)</option>
                <option value="USD">US Dollar ($)</option>
              </select>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Date Format</label>
              <select class="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500">
                <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                <option value="YYYY-MM-DD">YYYY-MM-DD</option>
              </select>
            </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class SettingsComponent {
  themeService = inject(ThemeService);
  themeColors = THEME_COLORS;

  // Notification toggles
  emailNotifications = true;
  pushNotifications = true;
  collectionReminders = true;

  setThemeMode(mode: ThemeMode): void {
    this.themeService.setThemeMode(mode);
  }

  setThemeColor(colorClass: string): void {
    this.themeService.setThemeColor(colorClass);
  }
}
