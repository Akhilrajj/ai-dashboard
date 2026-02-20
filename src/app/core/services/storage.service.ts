import { Injectable } from '@angular/core';
import { Dashboard } from '../models/dashboard.model';

const DASHBOARDS_KEY = 'ai-dashboard-builder-dashboards';
const ACTIVE_DASHBOARD_KEY = 'ai-dashboard-builder-active-id';
const THEME_KEY = 'ai-dashboard-builder-theme';

@Injectable({
  providedIn: 'root'
})
export class StorageService {

  saveDashboards(dashboards: Dashboard[]): void {
    localStorage.setItem(DASHBOARDS_KEY, JSON.stringify(dashboards));
  }

  loadDashboards(): Dashboard[] {
    const data = localStorage.getItem(DASHBOARDS_KEY);
    return data ? JSON.parse(data) : [];
  }

  saveActiveDashboardId(id: string): void {
    localStorage.setItem(ACTIVE_DASHBOARD_KEY, id);
  }

  loadActiveDashboardId(): string | null {
    return localStorage.getItem(ACTIVE_DASHBOARD_KEY);
  }

  saveTheme(theme: 'light' | 'dark'): void {
    localStorage.setItem(THEME_KEY, theme);
  }

  loadTheme(): 'light' | 'dark' {
    return (localStorage.getItem(THEME_KEY) as 'light' | 'dark') || 'light';
  }
}
