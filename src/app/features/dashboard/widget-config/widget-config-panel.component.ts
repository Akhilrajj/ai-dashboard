import { Component, inject, Input, Output, EventEmitter, signal, OnChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Widget, ChartWidgetConfig, TableWidgetConfig, StatWidgetConfig, ChartType } from '../../../core/models/widget.model';
import { DashboardService } from '../../../core/services/dashboard.service';
import { CommandService } from '../../../core/services/command.service';
import { slideInRight } from '../../../shared/animations/widget.animations';

@Component({
  selector: 'app-widget-config-panel',
  standalone: true,
  imports: [CommonModule, FormsModule],
  animations: [slideInRight],
  templateUrl: './widget-config-panel.component.html',
  styleUrl: './widget-config-panel.component.scss'
})
export class WidgetConfigPanelComponent implements OnChanges {
  private dashboardService = inject(DashboardService);
  private commandService = inject(CommandService);

  @Input() widget: Widget | null = null;
  @Output() close = new EventEmitter<void>();

  editTitle = '';
  chartType: ChartType = 'bar';
  statValue = '';
  statLabel = '';

  ngOnChanges(): void {
    if (this.widget) {
      this.editTitle = this.widget.title;

      if (this.widget.type === 'chart') {
        const config = this.widget.config as ChartWidgetConfig;
        this.chartType = config.chartType;
      }

      if (this.widget.type === 'stat') {
        const config = this.widget.config as StatWidgetConfig;
        this.statValue = String(config.value);
        this.statLabel = config.label;
      }
    }
  }

  saveChanges(): void {
    if (!this.widget) return;

    const updates: Partial<Widget> = { title: this.editTitle };

    if (this.widget.type === 'chart') {
      const currentConfig = this.widget.config as ChartWidgetConfig;
      updates.config = { ...currentConfig, chartType: this.chartType };
    }

    if (this.widget.type === 'stat') {
      const currentConfig = this.widget.config as StatWidgetConfig;
      updates.config = { ...currentConfig, value: this.statValue, label: this.statLabel };
    }

    const command = this.commandService.createUpdateWidgetCommand(
      this.widget.id, this.widget, updates
    );
    this.commandService.execute(command);

    this.close.emit();
  }
}
