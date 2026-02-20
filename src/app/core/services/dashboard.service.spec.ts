import { TestBed } from '@angular/core/testing';
import { DashboardService } from './dashboard.service';
import { Widget } from '../models/widget.model';

describe('DashboardService', () => {
  let service: DashboardService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    service = TestBed.inject(DashboardService);
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should have a default dashboard on init', () => {
    expect(service.allDashboards().length).toBe(1);
    expect(service.activeDashboard()).toBeTruthy();
    expect(service.activeDashboard()!.name).toBe('My Dashboard');
  });

  it('should add a new dashboard', () => {
    service.addDashboard('Test Dashboard');
    expect(service.allDashboards().length).toBe(2);
    expect(service.activeDashboard()!.name).toBe('Test Dashboard');
  });

  it('should switch dashboards', () => {
    service.addDashboard('Second');
    const firstId = service.allDashboards()[0].id;
    service.switchDashboard(firstId);
    expect(service.activeDashboard()!.id).toBe(firstId);
  });

  it('should rename a dashboard', () => {
    const id = service.activeDashboard()!.id;
    service.renameDashboard(id, 'New Name');
    expect(service.activeDashboard()!.name).toBe('New Name');
  });

  it('should delete a dashboard and create default if none left', () => {
    const id = service.activeDashboard()!.id;
    service.deleteDashboard(id);
    expect(service.allDashboards().length).toBe(1);
    expect(service.activeDashboard()!.name).toBe('My Dashboard');
  });

  it('should add widgets to active dashboard', () => {
    const widget: Widget = {
      id: 'w1',
      type: 'stat',
      title: 'Test',
      config: { value: 100, label: 'Test', icon: 'metric' },
      gridPosition: { x: 0, y: 0, cols: 2, rows: 2 }
    };
    service.addWidgets([widget]);
    expect(service.activeWidgets().length).toBe(1);
    expect(service.activeWidgets()[0].id).toBe('w1');
  });

  it('should remove a widget', () => {
    const widget: Widget = {
      id: 'w1',
      type: 'stat',
      title: 'Test',
      config: { value: 100, label: 'Test', icon: 'metric' },
      gridPosition: { x: 0, y: 0, cols: 2, rows: 2 }
    };
    service.addWidgets([widget]);
    service.removeWidget('w1');
    expect(service.activeWidgets().length).toBe(0);
  });

  it('should update a widget', () => {
    const widget: Widget = {
      id: 'w1',
      type: 'stat',
      title: 'Test',
      config: { value: 100, label: 'Test', icon: 'metric' },
      gridPosition: { x: 0, y: 0, cols: 2, rows: 2 }
    };
    service.addWidgets([widget]);
    service.updateWidget('w1', { title: 'Updated' });
    expect(service.activeWidgets()[0].title).toBe('Updated');
  });

  it('should update widget position', () => {
    const widget: Widget = {
      id: 'w1',
      type: 'stat',
      title: 'Test',
      config: { value: 100, label: 'Test', icon: 'metric' },
      gridPosition: { x: 0, y: 0, cols: 2, rows: 2 }
    };
    service.addWidgets([widget]);
    service.updateWidgetPosition('w1', { x: 1, y: 2, cols: 3, rows: 4 });
    const updated = service.activeWidgets()[0];
    expect(updated.gridPosition.x).toBe(1);
    expect(updated.gridPosition.y).toBe(2);
  });
});
