import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="p-6">
      <div class="mb-6">
        <h1 class="text-2xl font-bold text-gray-900">My Profile</h1>
        <p class="text-sm text-gray-500 mt-1">Manage your account settings</p>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <!-- Profile Card -->
        <div class="bg-white rounded-lg shadow-card border border-gray-200 p-6">
          <div class="flex flex-col items-center">
            <div class="w-24 h-24 bg-primary-100 rounded-full flex items-center justify-center mb-4">
              <span class="text-3xl font-bold text-primary-700">
                {{ getUserInitials() }}
              </span>
            </div>
            <h2 class="text-xl font-semibold text-gray-900">{{ authService.userFullName() }}</h2>
            <p class="text-sm text-gray-500">{{ user?.email }}</p>
            <span class="mt-2 px-3 py-1 text-xs font-medium bg-primary-100 text-primary-700 rounded-full">
              {{ user?.role?.name }}
            </span>
          </div>
        </div>

        <!-- Profile Details -->
        <div class="lg:col-span-2 bg-white rounded-lg shadow-card border border-gray-200 p-6">
          <h3 class="text-lg font-semibold text-gray-900 mb-4">Profile Information</h3>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label class="text-sm font-medium text-gray-500">First Name</label>
              <p class="text-gray-900">{{ user?.firstName }}</p>
            </div>
            <div>
              <label class="text-sm font-medium text-gray-500">Last Name</label>
              <p class="text-gray-900">{{ user?.lastName || '-' }}</p>
            </div>
            <div>
              <label class="text-sm font-medium text-gray-500">Email</label>
              <p class="text-gray-900">{{ user?.email }}</p>
            </div>
            <div>
              <label class="text-sm font-medium text-gray-500">Phone</label>
              <p class="text-gray-900">{{ user?.phone || '-' }}</p>
            </div>
            <div>
              <label class="text-sm font-medium text-gray-500">Employee Code</label>
              <p class="text-gray-900">{{ user?.employeeCode || '-' }}</p>
            </div>
            <div>
              <label class="text-sm font-medium text-gray-500">Status</label>
              <p>
                <span class="px-2 py-1 text-xs font-medium rounded-full"
                  [class.bg-green-100]="user?.status === 'ACTIVE'"
                  [class.text-green-700]="user?.status === 'ACTIVE'"
                  [class.bg-red-100]="user?.status !== 'ACTIVE'"
                  [class.text-red-700]="user?.status !== 'ACTIVE'">
                  {{ user?.status }}
                </span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class ProfileComponent {
  authService = inject(AuthService);

  get user() {
    return this.authService.currentUser();
  }

  getUserInitials(): string {
    const user = this.user;
    if (!user) return 'U';
    const first = user.firstName?.charAt(0) || '';
    const last = user.lastName?.charAt(0) || '';
    return (first + last).toUpperCase() || 'U';
  }
}
