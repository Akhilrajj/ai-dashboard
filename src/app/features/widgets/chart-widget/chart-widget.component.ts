import { Component, Input, OnChanges, SimpleChanges, ViewChild, ElementRef, AfterViewInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ChartWidgetConfig } from '../../../core/models/widget.model';
import { Chart, ChartConfiguration, registerables } from 'chart.js';

Chart.register(...registerables);

@Component({
  selector: 'app-chart-widget',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './chart-widget.component.html',
  styleUrl: './chart-widget.component.scss'
})
export class ChartWidgetComponent implements AfterViewInit, OnChanges, OnDestroy {
  @Input() config!: ChartWidgetConfig;
  @ViewChild('chartCanvas') canvasRef!: ElementRef<HTMLCanvasElement>;

  private chart: Chart | null = null;

  ngAfterViewInit(): void {
    this.createChart();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['config'] && !changes['config'].firstChange) {
      this.createChart();
    }
  }

  ngOnDestroy(): void {
    this.chart?.destroy();
  }

  private createChart(): void {
    if (!this.canvasRef?.nativeElement || !this.config) return;

    this.chart?.destroy();

    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const gridColor = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)';
    const textColor = isDark ? '#94a3b8' : '#64748b';

    const chartConfig: ChartConfiguration = {
      type: this.config.chartType,
      data: {
        labels: this.config.labels,
        datasets: this.config.datasets.map(ds => ({
          ...ds,
          backgroundColor: ds.backgroundColor || this.getDefaultColors(),
          borderColor: ds.borderColor || ds.backgroundColor?.[0] || '#4F46E5',
          borderWidth: ds.borderWidth || (this.config.chartType === 'line' ? 2 : 0),
          borderRadius: this.config.chartType === 'bar' ? 6 : 0,
          tension: this.config.chartType === 'line' ? 0.3 : 0,
          fill: this.config.chartType === 'line' ? false : undefined
        }))
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: this.config.datasets.length > 1 || ['pie', 'doughnut'].includes(this.config.chartType),
            position: 'bottom',
            labels: { color: textColor, padding: 16, usePointStyle: true, pointStyleWidth: 8 }
          }
        },
        scales: ['pie', 'doughnut'].includes(this.config.chartType) ? {} : {
          x: { grid: { color: gridColor }, ticks: { color: textColor } },
          y: { grid: { color: gridColor }, ticks: { color: textColor }, beginAtZero: true }
        }
      }
    };

    this.chart = new Chart(this.canvasRef.nativeElement, chartConfig);
  }

  private getDefaultColors(): string[] {
    return ['#4F46E5', '#7C3AED', '#EC4899', '#F59E0B', '#10B981', '#3B82F6', '#EF4444', '#8B5CF6'];
  }
}
