import { Component, Input, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TableWidgetConfig } from '../../../core/models/widget.model';

@Component({
  selector: 'app-table-widget',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './table-widget.component.html',
  styleUrl: './table-widget.component.scss'
})
export class TableWidgetComponent {
  @Input() config!: TableWidgetConfig;

  sortField = signal('');
  sortDirection = signal<'asc' | 'desc'>('asc');

  sortedData = signal<Record<string, any>[]>([]);

  ngOnChanges(): void {
    this.updateSortedData();
  }

  ngOnInit(): void {
    this.updateSortedData();
  }

  sortBy(field: string): void {
    if (this.sortField() === field) {
      this.sortDirection.update(d => d === 'asc' ? 'desc' : 'asc');
    } else {
      this.sortField.set(field);
      this.sortDirection.set('asc');
    }
    this.updateSortedData();
  }

  private updateSortedData(): void {
    if (!this.config?.data) {
      this.sortedData.set([]);
      return;
    }

    let data = [...this.config.data];
    const field = this.sortField();

    if (field) {
      data.sort((a, b) => {
        const valA = a[field];
        const valB = b[field];
        const comparison = String(valA).localeCompare(String(valB), undefined, { numeric: true });
        return this.sortDirection() === 'asc' ? comparison : -comparison;
      });
    }

    this.sortedData.set(data);
  }
}
