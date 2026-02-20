import { Injectable, signal, computed, effect } from '@angular/core';
import { Dashboard } from '../models/dashboard.model';
import { Widget } from '../models/widget.model';
import { StorageService } from './storage.service';

@Injectable({
  providedIn: 'root'
})
export class DashboardService {
  private dashboards = signal<Dashboard[]>([]);
  private activeDashboardId = signal<string>('');

  readonly allDashboards = computed(() => this.dashboards());
  readonly activeDashboard = computed(() =>
    this.dashboards().find(d => d.id === this.activeDashboardId()) || null
  );
  readonly activeWidgets = computed(() =>
    this.activeDashboard()?.widgets || []
  );

  constructor(private storageService: StorageService) {
    // Load from storage
    const saved = this.storageService.loadDashboards();
    if (saved.length > 0) {
      this.dashboards.set(saved);
      const savedActiveId = this.storageService.loadActiveDashboardId();
      this.activeDashboardId.set(savedActiveId || saved[0].id);
    } else {
      // Create a default dashboard
      const defaultDashboard = this.createNewDashboard('My Dashboard');
      this.dashboards.set([defaultDashboard]);
      this.activeDashboardId.set(defaultDashboard.id);
    }

    // Auto-save on changes
    effect(() => {
      const current = this.dashboards();
      this.storageService.saveDashboards(current);
    });

    effect(() => {
      const activeId = this.activeDashboardId();
      this.storageService.saveActiveDashboardId(activeId);
    });
  }

  private createNewDashboard(name: string): Dashboard {
    return {
      id: this.generateId(),
      name,
      widgets: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
  }

  private generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
  }

  private updateDashboards(updater: (dashboards: Dashboard[]) => Dashboard[]): void {
    this.dashboards.update(dashboards => {
      const updated = updater([...dashboards]);
      return updated;
    });
  }

  private updateActiveDashboard(updater: (dashboard: Dashboard) => Dashboard): void {
    this.updateDashboards(dashboards =>
      dashboards.map(d =>
        d.id === this.activeDashboardId()
          ? updater({ ...d, updatedAt: new Date().toISOString() })
          : d
      )
    );
  }

  // Dashboard CRUD
  addDashboard(name: string): void {
    const newDashboard = this.createNewDashboard(name);
    this.dashboards.update(d => [...d, newDashboard]);
    this.activeDashboardId.set(newDashboard.id);
  }

  switchDashboard(id: string): void {
    this.activeDashboardId.set(id);
  }

  renameDashboard(id: string, name: string): void {
    this.updateDashboards(dashboards =>
      dashboards.map(d => d.id === id ? { ...d, name, updatedAt: new Date().toISOString() } : d)
    );
  }

  deleteDashboard(id: string): void {
    this.dashboards.update(d => d.filter(db => db.id !== id));
    const remaining = this.dashboards();
    if (remaining.length === 0) {
      this.addDashboard('My Dashboard');
    } else if (this.activeDashboardId() === id) {
      this.activeDashboardId.set(remaining[0].id);
    }
  }

  // Widget CRUD
  addWidgets(widgets: Widget[]): void {
    this.updateActiveDashboard(d => ({
      ...d,
      widgets: [...d.widgets, ...widgets]
    }));
  }

  removeWidget(widgetId: string): Widget | null {
    let removedWidget: Widget | null = null;
    this.updateActiveDashboard(d => {
      removedWidget = d.widgets.find(w => w.id === widgetId) || null;
      return {
        ...d,
        widgets: d.widgets.filter(w => w.id !== widgetId)
      };
    });
    return removedWidget;
  }

  updateWidget(widgetId: string, updates: Partial<Widget>): void {
    this.updateActiveDashboard(d => ({
      ...d,
      widgets: d.widgets.map(w =>
        w.id === widgetId ? { ...w, ...updates } : w
      )
    }));
  }

  updateWidgetPosition(widgetId: string, position: { x: number; y: number; cols: number; rows: number }): void {
    this.updateWidget(widgetId, { gridPosition: position });
  }

  // For undo/redo - restore full widget list
  setWidgets(widgets: Widget[]): void {
    this.updateActiveDashboard(d => ({ ...d, widgets }));
  }

  getWidgetById(id: string): Widget | undefined {
    return this.activeWidgets().find(w => w.id === id);
  }
}
