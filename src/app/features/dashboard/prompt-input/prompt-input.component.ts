import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AIService } from '../../../core/services/ai.service';
import { DashboardService } from '../../../core/services/dashboard.service';
import { CommandService } from '../../../core/services/command.service';
import { WidgetType } from '../../../core/models/widget.model';
import { fadeIn } from '../../../shared/animations/widget.animations';
import { Subject, debounceTime, distinctUntilChanged } from 'rxjs';

@Component({
  selector: 'app-prompt-input',
  standalone: true,
  imports: [CommonModule, FormsModule],
  animations: [fadeIn],
  templateUrl: './prompt-input.component.html',
  styleUrl: './prompt-input.component.scss'
})
export class PromptInputComponent {
  private aiService = inject(AIService);
  private dashboardService = inject(DashboardService);
  private commandService = inject(CommandService);

  promptText = '';
  isLoading = signal(false);
  errorMessage = signal('');
  previewWidgets = signal<{ type: WidgetType; title: string }[]>([]);

  private promptChange$ = new Subject<string>();

  constructor() {
    this.promptChange$.pipe(
      debounceTime(300),
      distinctUntilChanged()
    ).subscribe(text => {
      if (text.trim()) {
        this.previewWidgets.set(this.aiService.previewPrompt(text));
      } else {
        this.previewWidgets.set([]);
      }
    });
  }

  onPromptChange(text: string): void {
    this.promptChange$.next(text);
    this.errorMessage.set('');
  }

  async submitPrompt(): Promise<void> {
    const text = this.promptText.trim();
    if (!text || this.isLoading()) return;

    this.isLoading.set(true);
    this.errorMessage.set('');

    try {
      const widgets = await this.aiService.generateWidgets(text);

      // Use command service for undo support
      const command = this.commandService.createAddWidgetsCommand(widgets);
      this.commandService.execute(command);

      this.promptText = '';
      this.previewWidgets.set([]);
    } catch (error: any) {
      this.errorMessage.set(error.message || 'Failed to generate widgets. Please try again.');
    } finally {
      this.isLoading.set(false);
    }
  }
}
