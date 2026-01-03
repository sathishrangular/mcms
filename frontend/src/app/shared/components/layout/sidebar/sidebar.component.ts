import { Component, inject, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../../../core/services/auth.service';

interface MenuItem {
  label: string;
  icon?: string;
  route?: string;
  children?: MenuItem[];
  permission?: string;
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <!-- Overlay for mobile -->
    @if (isOpen()) {
      <div
        class="fixed inset-0 bg-black/50 z-40 lg:hidden"
        (click)="closeSidebar.emit()"
      ></div>
    }

    <!-- Sidebar -->
    <aside
      class="fixed top-16 left-0 bottom-0 w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 z-40 transition-transform duration-300 lg:translate-x-0"
      [class.translate-x-0]="isOpen()"
      [class.-translate-x-full]="!isOpen()"
    >
      <div class="flex flex-col h-full">
        <!-- Navigation -->
        <nav class="flex-1 overflow-y-auto py-4 px-3">
          @for (item of menuItems; track item.label) {
            @if (!item.permission || hasPermission(item.permission)) {
              @if (item.children) {
                <!-- Menu with children -->
                <div class="mb-2">
                  <button
                    (click)="toggleSubmenu(item.label)"
                    class="flex items-center justify-between w-full px-3 py-2.5 text-sm font-medium text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                  >
                    <div class="flex items-center gap-3">
                      <span [innerHTML]="item.icon" class="w-5 h-5 text-gray-500 dark:text-gray-400"></span>
                      <span>{{ item.label }}</span>
                    </div>
                    <svg
                      class="w-4 h-4 text-gray-400 dark:text-gray-500 transition-transform"
                      [class.rotate-180]="openSubmenus.has(item.label)"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/>
                    </svg>
                  </button>
                  @if (openSubmenus.has(item.label)) {
                    <div class="mt-1 ml-4 pl-4 border-l border-gray-200 dark:border-gray-600">
                      @for (child of item.children; track child.label) {
                        <a
                          [routerLink]="child.route"
                          routerLinkActive="bg-primary-50 dark:bg-primary-900 text-primary-700 dark:text-primary-300 border-l-2 border-primary-600 -ml-[1px]"
                          class="flex items-center gap-3 px-3 py-2 text-sm text-gray-600 dark:text-gray-400 rounded-r-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                          (click)="onMobileClick()"
                        >
                          {{ child.label }}
                        </a>
                      }
                    </div>
                  }
                </div>
              } @else {
                <!-- Single menu item -->
                <a
                  [routerLink]="item.route"
                  routerLinkActive="bg-primary-50 dark:bg-primary-900 text-primary-700 dark:text-primary-300"
                  [routerLinkActiveOptions]="{ exact: item.route === '/dashboard' }"
                  class="flex items-center gap-3 px-3 py-2.5 mb-1 text-sm font-medium text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                  (click)="onMobileClick()"
                >
                  <span [innerHTML]="item.icon" class="w-5 h-5 text-gray-500 dark:text-gray-400"></span>
                  <span>{{ item.label }}</span>
                </a>
              }
            }
          }
        </nav>

        <!-- Bottom Section -->
        <div class="p-4 border-t border-gray-200 dark:border-gray-700">
          <div class="bg-primary-50 dark:bg-primary-900 rounded-lg p-4">
            <p class="text-sm font-medium text-primary-900 dark:text-primary-100">Need Help?</p>
            <p class="text-xs text-primary-700 dark:text-primary-300 mt-1">Contact support for assistance</p>
            <button class="mt-3 w-full px-3 py-2 text-xs font-medium text-primary-700 dark:text-primary-300 bg-white dark:bg-gray-800 rounded-lg hover:bg-primary-100 dark:hover:bg-gray-700 transition-colors">
              Contact Support
            </button>
          </div>
        </div>
      </div>
    </aside>
  `
})
export class SidebarComponent {
  private authService = inject(AuthService);

  isOpen = input<boolean>(false);
  closeSidebar = output<void>();

  openSubmenus = new Set<string>();

  menuItems: MenuItem[] = [
    {
      label: 'Dashboard',
      icon: '<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"/></svg>',
      route: '/dashboard',
    },
    {
      label: 'Organizations',
      icon: '<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"/></svg>',
      route: '/organizations',
      permission: 'organizations.access',
    },
    {
      label: 'Branches',
      icon: '<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/></svg>',
      route: '/branches',
      permission: 'branches.access',
    },
    {
      label: 'Users',
      icon: '<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"/></svg>',
      permission: 'users.access',
      children: [
        { label: 'All Users', route: '/users' },
        { label: 'Roles', route: '/users/roles' },
        { label: 'Permissions', route: '/users/permissions' },
      ],
    },
    {
      label: 'Customers',
      icon: '<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"/></svg>',
      permission: 'customers.access',
      children: [
        { label: 'All Customers', route: '/customers' },
        { label: 'Add Customer', route: '/customers/add' },
        { label: 'Groups', route: '/customers/groups' },
      ],
    },
    {
      label: 'Loans',
      icon: '<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>',
      permission: 'loans.access',
      children: [
        { label: 'All Loans', route: '/loans' },
        { label: 'New Application', route: '/loans/apply' },
        { label: 'Pending Approvals', route: '/loans/pending' },
        { label: 'Disbursements', route: '/loans/disbursements' },
      ],
    },
    {
      label: 'Collections',
      icon: '<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z"/></svg>',
      permission: 'collections.access',
      children: [
        { label: 'Daily Collections', route: '/collections/daily' },
        { label: 'Collection History', route: '/collections/history' },
        { label: 'Due List', route: '/collections/due' },
        { label: 'Overdue', route: '/collections/overdue' },
      ],
    },
    {
      label: 'Agents',
      icon: '<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h3m-3 4h2"/></svg>',
      permission: 'agents.access',
      children: [
        { label: 'All Agents', route: '/agents' },
        { label: 'Field Officers', route: '/agents/field-officers' },
        { label: 'Referral Agents', route: '/agents/referrals' },
        { label: 'Commissions', route: '/agents/commissions' },
      ],
    },
    {
      label: 'Tasks',
      icon: '<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"/></svg>',
      permission: 'tasks.access',
      children: [
        { label: 'My Tasks', route: '/tasks' },
        { label: 'Field Visits', route: '/tasks/visits' },
        { label: 'Approvals', route: '/tasks/approvals' },
      ],
    },
    {
      label: 'Reports',
      icon: '<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>',
      permission: 'reports.access',
      children: [
        { label: 'Collection Reports', route: '/reports/collections' },
        { label: 'Loan Reports', route: '/reports/loans' },
        { label: 'Agent Performance', route: '/reports/agents' },
        { label: 'Financial Summary', route: '/reports/financial' },
      ],
    },
    {
      label: 'Settings',
      icon: '<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/></svg>',
      permission: 'settings.access',
      route: '/settings',
    },
  ];

  toggleSubmenu(label: string): void {
    if (this.openSubmenus.has(label)) {
      this.openSubmenus.delete(label);
    } else {
      this.openSubmenus.add(label);
    }
  }

  hasPermission(permission: string): boolean {
    return this.authService.hasPermission(permission);
  }

  onMobileClick(): void {
    if (window.innerWidth < 1024) {
      this.closeSidebar.emit();
    }
  }
}
