export type WidgetType = 'chart' | 'table' | 'stat';
export type ChartType = 'bar' | 'line' | 'pie' | 'doughnut';

export interface Widget {
  id: string;
  type: WidgetType;
  title: string;
  config: ChartWidgetConfig | TableWidgetConfig | StatWidgetConfig;
  gridPosition: GridPosition;
}

export interface GridPosition {
  x: number;
  y: number;
  cols: number;
  rows: number;
}

export interface ChartWidgetConfig {
  chartType: ChartType;
  labels: string[];
  datasets: ChartDataset[];
}

export interface ChartDataset {
  label: string;
  data: number[];
  backgroundColor?: string[];
  borderColor?: string;
  borderWidth?: number;
}

export interface TableWidgetConfig {
  columns: TableColumn[];
  data: Record<string, any>[];
}

export interface TableColumn {
  field: string;
  header: string;
}

export interface StatWidgetConfig {
  value: string | number;
  label: string;
  icon?: string;
  trend?: {
    direction: 'up' | 'down';
    percentage: number;
  };
}
