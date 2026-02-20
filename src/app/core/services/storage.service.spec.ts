import { TestBed } from '@angular/core/testing';
import { StorageService } from './storage.service';

describe('StorageService', () => {
  let service: StorageService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(StorageService);
    localStorage.clear();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should save and load dashboards', () => {
    const dashboards = [
      { id: '1', name: 'Test', widgets: [], createdAt: '', updatedAt: '' }
    ];
    service.saveDashboards(dashboards);
    const loaded = service.loadDashboards();
    expect(loaded.length).toBe(1);
    expect(loaded[0].name).toBe('Test');
  });

  it('should return empty array when no dashboards saved', () => {
    expect(service.loadDashboards()).toEqual([]);
  });

  it('should save and load theme', () => {
    service.saveTheme('dark');
    expect(service.loadTheme()).toBe('dark');
  });

  it('should default to light theme', () => {
    expect(service.loadTheme()).toBe('light');
  });

  it('should save and load active dashboard id', () => {
    service.saveActiveDashboardId('test-id');
    expect(service.loadActiveDashboardId()).toBe('test-id');
  });
});
