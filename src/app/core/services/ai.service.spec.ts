import { TestBed } from '@angular/core/testing';
import { AIService } from './ai.service';

describe('AIService', () => {
  let service: AIService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AIService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should generate chart widget for "revenue chart" prompt', async () => {
    const widgets = await service.generateWidgets('Create revenue chart');
    expect(widgets.length).toBeGreaterThan(0);
    const chart = widgets.find(w => w.type === 'chart');
    expect(chart).toBeTruthy();
  });

  it('should generate table widget for "users table" prompt', async () => {
    const widgets = await service.generateWidgets('Show users table');
    expect(widgets.length).toBeGreaterThan(0);
    const table = widgets.find(w => w.type === 'table');
    expect(table).toBeTruthy();
  });

  it('should generate stat widget for "total count" prompt', async () => {
    const widgets = await service.generateWidgets('Show total count stat');
    expect(widgets.length).toBeGreaterThan(0);
    const stat = widgets.find(w => w.type === 'stat');
    expect(stat).toBeTruthy();
  });

  it('should generate default widgets for unrecognized prompts', async () => {
    const widgets = await service.generateWidgets('something random');
    expect(widgets.length).toBeGreaterThan(0);
  });

  it('should preview prompt correctly', () => {
    const preview = service.previewPrompt('Create chart and table');
    expect(preview.length).toBe(2);
    expect(preview.find(p => p.type === 'chart')).toBeTruthy();
    expect(preview.find(p => p.type === 'table')).toBeTruthy();
  });

  it('should return empty preview for empty prompt', () => {
    const preview = service.previewPrompt('');
    expect(preview.length).toBe(0);
  });

  it('should detect pie chart type', async () => {
    const widgets = await service.generateWidgets('Create a pie chart');
    const chart = widgets.find(w => w.type === 'chart');
    expect(chart).toBeTruthy();
    expect((chart!.config as any).chartType).toBe('pie');
  });
});
