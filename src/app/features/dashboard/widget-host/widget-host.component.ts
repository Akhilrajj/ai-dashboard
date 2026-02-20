import { Component, inject, Input, Output, EventEmitter, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GridsterModule, GridsterConfig, GridsterItem, GridType, CompactType, DisplayGrid } from 'angular-gridster2';
import { Widget } from '../../../core/models/widget.model';
import { DashboardService } from '../../../core/services/dashboard.service';
import { ChartWidgetComponent } from '../../widgets/chart-widget/chart-widget.component';
import { TableWidgetComponent } from '../../widgets/table-widget/table-widget.component';
import { StatWidgetComponent } from '../../widgets/stat-widget/stat-widget.component';
import { widgetEnterLeave } from '../../../shared/animations/widget.animations';

@Component({
  selector: 'app-widget-host',
  standalone: true,
  imports: [CommonModule, GridsterModule, ChartWidgetComponent, TableWidgetComponent, StatWidgetComponent],
  animations: [widgetEnterLeave],
  templateUrl: './widget-host.component.html',
  styleUrl: './widget-host.component.scss'
})
export class WidgetHostComponent {
  private dashboardService = inject(DashboardService);

  widgets = this.dashboardService.activeWidgets;

  @Output() editWidget = new EventEmitter<Widget>();
  @Output() suggestion = new EventEmitter<string>();

  gridsterOptions: GridsterConfig = {
    gridType: GridType.ScrollVertical,
    compactType: CompactType.CompactUpAndLeft,
    displayGrid: DisplayGrid.OnDragAndResize,
    pushItems: true,
    swap: false,
    draggable: {
      enabled: true,
      ignoreContentClass: 'widget-body'
    },
    resizable: {
      enabled: true
    },
    minCols: 12,
    maxCols: 12,
    minRows: 8,
    maxRows: 100,
    fixedRowHeight: 100,
    margin: 12,
    outerMargin: true,
    outerMarginTop: 12,
    outerMarginRight: 12,
    outerMarginBottom: 12,
    outerMarginLeft: 12,
    itemChangeCallback: (item: GridsterItem) => {
      const widgetId = item['widgetId'];
      if (widgetId) {
        this.dashboardService.updateWidgetPosition(widgetId, {
          x: item.x, y: item.y, cols: item.cols, rows: item.rows
        });
      }
    }
  };

  toGridsterItem(widget: Widget): GridsterItem {
    return {
      x: widget.gridPosition.x,
      y: widget.gridPosition.y,
      cols: widget.gridPosition.cols,
      rows: widget.gridPosition.rows,
      widgetId: widget.id
    } as GridsterItem;
  }

  onEditWidget(widget: Widget): void {
    this.editWidget.emit(widget);
  }

  onDeleteWidget(widget: Widget): void {
    this.dashboardService.removeWidget(widget.id);
  }

  useSuggestion(text: string): void {
    this.suggestion.emit(text);
  }
}
