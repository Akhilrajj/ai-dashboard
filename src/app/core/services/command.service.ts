import { Injectable, signal, computed } from '@angular/core';
import { Widget } from '../models/widget.model';
import { DashboardService } from './dashboard.service';

export interface Command {
  type: string;
  execute(): void;
  undo(): void;
}

@Injectable({
  providedIn: 'root'
})
export class CommandService {
  private undoStack = signal<Command[]>([]);
  private redoStack = signal<Command[]>([]);

  readonly canUndo = computed(() => this.undoStack().length > 0);
  readonly canRedo = computed(() => this.redoStack().length > 0);

  constructor(private dashboardService: DashboardService) {}

  execute(command: Command): void {
    command.execute();
    this.undoStack.update(stack => [...stack, command]);
    this.redoStack.set([]); // Clear redo stack on new action
  }

  undo(): void {
    const stack = this.undoStack();
    if (stack.length === 0) return;

    const command = stack[stack.length - 1];
    command.undo();
    this.undoStack.update(s => s.slice(0, -1));
    this.redoStack.update(s => [...s, command]);
  }

  redo(): void {
    const stack = this.redoStack();
    if (stack.length === 0) return;

    const command = stack[stack.length - 1];
    command.execute();
    this.redoStack.update(s => s.slice(0, -1));
    this.undoStack.update(s => [...s, command]);
  }

  // Command factories
  createAddWidgetsCommand(widgets: Widget[]): Command {
    const widgetIds = widgets.map(w => w.id);
    return {
      type: 'ADD_WIDGETS',
      execute: () => this.dashboardService.addWidgets(widgets),
      undo: () => {
        widgetIds.forEach(id => this.dashboardService.removeWidget(id));
      }
    };
  }

  createRemoveWidgetCommand(widget: Widget): Command {
    return {
      type: 'REMOVE_WIDGET',
      execute: () => this.dashboardService.removeWidget(widget.id),
      undo: () => this.dashboardService.addWidgets([widget])
    };
  }

  createUpdateWidgetCommand(widgetId: string, oldWidget: Widget, newUpdates: Partial<Widget>): Command {
    const oldValues: Partial<Widget> = {};
    for (const key of Object.keys(newUpdates) as (keyof Widget)[]) {
      (oldValues as any)[key] = (oldWidget as any)[key];
    }
    return {
      type: 'UPDATE_WIDGET',
      execute: () => this.dashboardService.updateWidget(widgetId, newUpdates),
      undo: () => this.dashboardService.updateWidget(widgetId, oldValues)
    };
  }

  clearHistory(): void {
    this.undoStack.set([]);
    this.redoStack.set([]);
  }
}
