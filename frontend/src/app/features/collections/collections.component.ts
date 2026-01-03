import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-collections',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="p-6">
      <div class="mb-6">
        <h1 class="text-2xl font-bold text-gray-900">Collections</h1>
        <p class="text-sm text-gray-500 mt-1">Track daily and monthly collections</p>
      </div>
      <div class="bg-white rounded-lg shadow-card border border-gray-200 p-6">
        <p class="text-gray-500">Collections list will be displayed here.</p>
      </div>
    </div>
  `
})
export class CollectionsComponent {}
