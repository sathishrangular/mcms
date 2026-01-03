import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { HeaderComponent } from '../header/header.component';
import { SidebarComponent } from '../sidebar/sidebar.component';
import { FooterComponent } from '../footer/footer.component';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [
    CommonModule,
    RouterOutlet,
    HeaderComponent,
    SidebarComponent,
    FooterComponent,
  ],
  template: `
    <!-- Header -->
    <app-header (toggleSidebar)="toggleSidebar()" />

    <!-- Sidebar -->
    <app-sidebar [isOpen]="sidebarOpen()" (closeSidebar)="closeSidebar()" />

    <!-- Main Content -->
    <main class="lg:ml-64 pt-16 min-h-screen bg-gray-50 dark:bg-gray-900 flex flex-col">
      <!-- Page Content -->
      <div class="flex-1 w-full">
        <router-outlet />
      </div>

      <!-- Footer -->
      <app-footer />
    </main>
  `,
  styles: [`
    :host {
      display: block;
      min-height: 100vh;
    }
  `]
})
export class MainLayoutComponent {
  sidebarOpen = signal(false);

  toggleSidebar(): void {
    this.sidebarOpen.update((open) => !open);
  }

  closeSidebar(): void {
    this.sidebarOpen.set(false);
  }
}
