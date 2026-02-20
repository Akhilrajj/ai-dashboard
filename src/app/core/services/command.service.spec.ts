import { TestBed } from '@angular/core/testing';
import { CommandService, Command } from './command.service';

describe('CommandService', () => {
  let service: CommandService;
  let executionLog: string[];

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    service = TestBed.inject(CommandService);
    executionLog = [];
  });

  afterEach(() => {
    localStorage.clear();
  });

  function createTestCommand(name: string): Command {
    return {
      type: name,
      execute: () => executionLog.push(`exec:${name}`),
      undo: () => executionLog.push(`undo:${name}`)
    };
  }

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should execute a command', () => {
    const cmd = createTestCommand('A');
    service.execute(cmd);
    expect(executionLog).toEqual(['exec:A']);
    expect(service.canUndo()).toBeTrue();
  });

  it('should undo a command', () => {
    const cmd = createTestCommand('A');
    service.execute(cmd);
    service.undo();
    expect(executionLog).toEqual(['exec:A', 'undo:A']);
    expect(service.canUndo()).toBeFalse();
    expect(service.canRedo()).toBeTrue();
  });

  it('should redo a command', () => {
    const cmd = createTestCommand('A');
    service.execute(cmd);
    service.undo();
    service.redo();
    expect(executionLog).toEqual(['exec:A', 'undo:A', 'exec:A']);
    expect(service.canRedo()).toBeFalse();
  });

  it('should clear redo stack on new command', () => {
    service.execute(createTestCommand('A'));
    service.undo();
    service.execute(createTestCommand('B'));
    expect(service.canRedo()).toBeFalse();
  });

  it('should handle multiple undo/redo', () => {
    service.execute(createTestCommand('A'));
    service.execute(createTestCommand('B'));
    service.undo();
    service.undo();
    expect(service.canUndo()).toBeFalse();
    service.redo();
    service.redo();
    expect(service.canRedo()).toBeFalse();
  });

  it('should clear history', () => {
    service.execute(createTestCommand('A'));
    service.clearHistory();
    expect(service.canUndo()).toBeFalse();
    expect(service.canRedo()).toBeFalse();
  });
});
