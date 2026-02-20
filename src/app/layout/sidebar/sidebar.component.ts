import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DashboardService } from '../../core/services/dashboard.service';
import { listStagger, fadeIn } from '../../shared/animations/widget.animations';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, FormsModule],
  animations: [listStagger, fadeIn],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.scss'
})
export class SidebarComponent {
  dashboardService = inject(DashboardService);
  collapsed = signal(false);

  constructor() {
    document.addEventListener('toggle-sidebar', () => {
      this.collapsed.update(c => !c);
    });
  }

  createDashboard(): void {
    const count = this.dashboardService.allDashboards().length + 1;
    this.dashboardService.addDashboard(`Dashboard ${count}`);
  }

  deleteDashboard(event: Event, id: string): void {
    event.stopPropagation();
    this.dashboardService.deleteDashboard(id);
  }
}
