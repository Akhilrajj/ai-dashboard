import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StatWidgetConfig } from '../../../core/models/widget.model';

@Component({
  selector: 'app-stat-widget',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './stat-widget.component.html',
  styleUrl: './stat-widget.component.scss'
})
export class StatWidgetComponent {
  @Input() config!: StatWidgetConfig;
}
