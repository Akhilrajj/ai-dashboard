import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ThemeService } from '../../core/services/theme.service';
import { DashboardService } from '../../core/services/dashboard.service';
import { CommandService } from '../../core/services/command.service';
import { fadeIn } from '../../shared/animations/widget.animations';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, FormsModule],
  animations: [fadeIn],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss'
})
export class HeaderComponent {
  themeService = inject(ThemeService);
  dashboardService = inject(DashboardService);
  commandService = inject(CommandService);

  isEditingName = false;
  editName = '';
  showExportMenu = false;
  sidebarOpen = false;

  toggleSidebar(): void {
    this.sidebarOpen = !this.sidebarOpen;
    document.dispatchEvent(new CustomEvent('toggle-sidebar'));
  }

  startEditingName(): void {
    this.editName = this.dashboardService.activeDashboard()?.name || '';
    this.isEditingName = true;
  }

  saveName(): void {
    const dashboard = this.dashboardService.activeDashboard();
    if (dashboard && this.editName.trim()) {
      this.dashboardService.renameDashboard(dashboard.id, this.editName.trim());
    }
    this.isEditingName = false;
  }

  exportJSON(): void {
    this.showExportMenu = false;
    const dashboard = this.dashboardService.activeDashboard();
    if (!dashboard) return;

    const blob = new Blob([JSON.stringify(dashboard, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${dashboard.name.replace(/\s+/g, '-').toLowerCase()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async exportPDF(): Promise<void> {
    this.showExportMenu = false;
    const dashboardEl = document.querySelector('.widget-host-container');
    if (!dashboardEl) return;

    const html2canvas = (await import('html2canvas')).default;
    const { jsPDF } = await import('jspdf');

    const canvas = await html2canvas(dashboardEl as HTMLElement, {
      scale: 2,
      useCORS: true,
      backgroundColor: getComputedStyle(document.documentElement).getPropertyValue('--bg-primary').trim() || '#ffffff'
    });

    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF('l', 'mm', 'a4');
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

    pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
    pdf.save(`${this.dashboardService.activeDashboard()?.name || 'dashboard'}.pdf`);
  }
}
