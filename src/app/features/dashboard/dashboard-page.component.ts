import { Component, signal, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PromptInputComponent } from './prompt-input/prompt-input.component';
import { WidgetHostComponent } from './widget-host/widget-host.component';
import { WidgetConfigPanelComponent } from './widget-config/widget-config-panel.component';
import { Widget } from '../../core/models/widget.model';

@Component({
  selector: 'app-dashboard-page',
  standalone: true,
  imports: [CommonModule, PromptInputComponent, WidgetHostComponent, WidgetConfigPanelComponent],
  templateUrl: './dashboard-page.component.html',
  styleUrl: './dashboard-page.component.scss'
})
export class DashboardPageComponent {
  @ViewChild('promptInput') promptInputRef!: PromptInputComponent;

  editingWidget = signal<Widget | null>(null);

  onEditWidget(widget: Widget): void {
    this.editingWidget.set(widget);
  }

  onSuggestion(text: string): void {
    if (this.promptInputRef) {
      this.promptInputRef.promptText = text;
      this.promptInputRef.submitPrompt();
    }
  }
}
