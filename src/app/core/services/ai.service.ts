import { Injectable } from '@angular/core';
import { Widget, WidgetType, ChartWidgetConfig, TableWidgetConfig, StatWidgetConfig, ChartType } from '../models/widget.model';
import { environment } from '../../../environments/environment';

interface ParsedWidget {
  type: WidgetType;
  title: string;
  config: any;
}

@Injectable({
  providedIn: 'root'
})
export class AIService {

  private readonly SYSTEM_PROMPT = `You are a dashboard widget generator. Given a user prompt, return a JSON array of widget configurations.

Each widget must have this structure:
{
  "type": "chart" | "table" | "stat",
  "title": "Widget Title",
  "config": { ... }
}

For chart widgets, config must be:
{
  "chartType": "bar" | "line" | "pie" | "doughnut",
  "labels": ["Label1", "Label2", ...],
  "datasets": [{ "label": "Dataset Name", "data": [10, 20, 30], "backgroundColor": ["#4F46E5", "#7C3AED", "#EC4899"] }]
}

For table widgets, config must be:
{
  "columns": [{ "field": "name", "header": "Name" }, ...],
  "data": [{ "name": "John", ... }, ...]
}

For stat widgets, config must be:
{
  "value": "1,234",
  "label": "Total Users",
  "icon": "people",
  "trend": { "direction": "up", "percentage": 12.5 }
}

Icon options: "people", "revenue", "metric".
Generate realistic sample data. Return ONLY the JSON array, no markdown, no code fences, no explanation.`;

  private readonly GEMINI_MODELS = ['gemini-2.0-flash', 'gemini-1.5-flash'];

  async generateWidgets(prompt: string): Promise<Widget[]> {
    if (environment.geminiApiKey) {
      try {
        return await this.generateWithGemini(prompt);
      } catch (error: any) {
        const msg = error?.message || '';
        if (msg.includes('429') || msg.includes('quota')) {
          console.warn('Gemini rate limited, falling back to local parser');
          return this.generateLocally(prompt);
        }
        throw error;
      }
    }
    return this.generateLocally(prompt);
  }

  private async generateWithGemini(prompt: string, modelIndex = 0): Promise<Widget[]> {
    const { GoogleGenerativeAI } = await import('@google/generative-ai');
    const genAI = new GoogleGenerativeAI(environment.geminiApiKey);

    const modelName = this.GEMINI_MODELS[modelIndex] || this.GEMINI_MODELS[0];

    const model = genAI.getGenerativeModel({
      model: modelName,
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 2048,
        responseMimeType: 'application/json'
      }
    });

    const fullPrompt = `${this.SYSTEM_PROMPT}\n\nUser request: ${prompt}`;

    try {
      const result = await model.generateContent(fullPrompt);
      const content = result.response.text();

      // Parse the JSON response
      let parsed: ParsedWidget[];
      try {
        parsed = JSON.parse(content);
      } catch {
        const cleaned = content.replace(/```json?\n?/g, '').replace(/```/g, '').trim();
        parsed = JSON.parse(cleaned);
      }

      if (!Array.isArray(parsed)) {
        parsed = [parsed];
      }

      return this.mapToWidgets(parsed);
    } catch (error: any) {
      // If rate limited on current model, try next model
      if ((error?.message?.includes('429') || error?.message?.includes('quota')) && modelIndex < this.GEMINI_MODELS.length - 1) {
        console.warn(`${modelName} rate limited, trying ${this.GEMINI_MODELS[modelIndex + 1]}`);
        return this.generateWithGemini(prompt, modelIndex + 1);
      }
      throw error;
    }
  }

  private generateLocally(prompt: string): Promise<Widget[]> {
    const lower = prompt.toLowerCase();
    const widgets: ParsedWidget[] = [];

    // Parse prompt for chart keywords
    if (lower.includes('chart') || lower.includes('graph') || lower.includes('revenue') || lower.includes('sales')) {
      const chartType = this.detectChartType(lower);
      widgets.push({
        type: 'chart',
        title: this.extractTitle(lower, 'chart') || 'Revenue Chart',
        config: this.generateChartConfig(chartType, lower)
      });
    }

    // Parse prompt for table keywords
    if (lower.includes('table') || lower.includes('list') || lower.includes('users') || lower.includes('data')) {
      widgets.push({
        type: 'table',
        title: this.extractTitle(lower, 'table') || 'Data Table',
        config: this.generateTableConfig(lower)
      });
    }

    // Parse prompt for stat keywords
    if (lower.includes('stat') || lower.includes('metric') || lower.includes('kpi') || lower.includes('total') || lower.includes('count')) {
      widgets.push({
        type: 'stat',
        title: this.extractTitle(lower, 'stat') || 'Key Metric',
        config: this.generateStatConfig(lower)
      });
    }

    // If nothing matched, create a default dashboard
    if (widgets.length === 0) {
      widgets.push(
        {
          type: 'stat',
          title: 'Total Revenue',
          config: { value: '$48,250', label: 'Total Revenue', icon: 'revenue', trend: { direction: 'up', percentage: 12.5 } } as StatWidgetConfig
        },
        {
          type: 'chart',
          title: 'Monthly Revenue',
          config: this.generateChartConfig('bar', lower)
        },
        {
          type: 'table',
          title: 'Recent Activity',
          config: this.generateTableConfig(lower)
        }
      );
    }

    return Promise.resolve(this.mapToWidgets(widgets));
  }

  private detectChartType(prompt: string): ChartType {
    if (prompt.includes('pie')) return 'pie';
    if (prompt.includes('doughnut') || prompt.includes('donut')) return 'doughnut';
    if (prompt.includes('line') || prompt.includes('trend')) return 'line';
    return 'bar';
  }

  private extractTitle(prompt: string, widgetType: string): string {
    const patterns = [
      /(?:create|show|add|display|make)\s+(?:a\s+)?(.+?)(?:\s+chart|\s+table|\s+stat|\s+graph|\s+and|$)/i,
    ];
    for (const pattern of patterns) {
      const match = prompt.match(pattern);
      if (match && match[1]) {
        const title = match[1].trim();
        if (title.length > 2 && title.length < 50) {
          return title.charAt(0).toUpperCase() + title.slice(1);
        }
      }
    }
    return '';
  }

  private generateChartConfig(chartType: ChartType, prompt: string): ChartWidgetConfig {
    const colors = ['#4F46E5', '#7C3AED', '#EC4899', '#F59E0B', '#10B981', '#3B82F6'];

    if (chartType === 'pie' || chartType === 'doughnut') {
      return {
        chartType,
        labels: ['Product A', 'Product B', 'Product C', 'Product D', 'Product E'],
        datasets: [{
          label: 'Distribution',
          data: [30, 25, 20, 15, 10],
          backgroundColor: colors.slice(0, 5)
        }]
      };
    }

    return {
      chartType,
      labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
      datasets: [
        {
          label: prompt.includes('revenue') ? 'Revenue' : 'Dataset 1',
          data: [12000, 19000, 15000, 22000, 18000, 25000],
          backgroundColor: [colors[0]],
          borderColor: colors[0],
          borderWidth: 2
        },
        {
          label: 'Previous Period',
          data: [10000, 15000, 13000, 18000, 16000, 20000],
          backgroundColor: [colors[1]],
          borderColor: colors[1],
          borderWidth: 2
        }
      ]
    };
  }

  private generateTableConfig(prompt: string): TableWidgetConfig {
    if (prompt.includes('user')) {
      return {
        columns: [
          { field: 'name', header: 'Name' },
          { field: 'email', header: 'Email' },
          { field: 'role', header: 'Role' },
          { field: 'status', header: 'Status' }
        ],
        data: [
          { name: 'Alice Johnson', email: 'alice@example.com', role: 'Admin', status: 'Active' },
          { name: 'Bob Smith', email: 'bob@example.com', role: 'Editor', status: 'Active' },
          { name: 'Carol Williams', email: 'carol@example.com', role: 'Viewer', status: 'Inactive' },
          { name: 'David Brown', email: 'david@example.com', role: 'Editor', status: 'Active' },
          { name: 'Eve Davis', email: 'eve@example.com', role: 'Admin', status: 'Active' }
        ]
      };
    }

    return {
      columns: [
        { field: 'product', header: 'Product' },
        { field: 'category', header: 'Category' },
        { field: 'price', header: 'Price' },
        { field: 'stock', header: 'Stock' }
      ],
      data: [
        { product: 'Widget Pro', category: 'Electronics', price: '$299.99', stock: 142 },
        { product: 'Gadget Plus', category: 'Electronics', price: '$149.99', stock: 89 },
        { product: 'Tool Master', category: 'Hardware', price: '$79.99', stock: 234 },
        { product: 'Smart Hub', category: 'IoT', price: '$199.99', stock: 56 },
        { product: 'Data Drive', category: 'Storage', price: '$129.99', stock: 178 }
      ]
    };
  }

  private generateStatConfig(prompt: string): StatWidgetConfig {
    if (prompt.includes('user') || prompt.includes('count')) {
      return {
        value: '2,847',
        label: 'Total Users',
        icon: 'people',
        trend: { direction: 'up', percentage: 8.2 }
      };
    }
    if (prompt.includes('revenue') || prompt.includes('sales')) {
      return {
        value: '$48,250',
        label: 'Total Revenue',
        icon: 'revenue',
        trend: { direction: 'up', percentage: 12.5 }
      };
    }
    return {
      value: '1,234',
      label: 'Key Metric',
      icon: 'metric',
      trend: { direction: 'up', percentage: 5.3 }
    };
  }

  private mapToWidgets(parsed: ParsedWidget[]): Widget[] {
    let xPos = 0;
    let yPos = 0;

    return parsed.map((pw, index) => {
      const cols = pw.type === 'stat' ? 4 : pw.type === 'table' ? 6 : 6;
      const rows = pw.type === 'stat' ? 2 : 3;

      // 12-column grid positioning
      if (xPos + cols > 12) {
        xPos = 0;
        yPos += 3;
      }

      const widget: Widget = {
        id: `widget-${Date.now()}-${index}-${Math.random().toString(36).substring(2, 7)}`,
        type: pw.type,
        title: pw.title,
        config: pw.config,
        gridPosition: { x: xPos, y: yPos, cols, rows }
      };

      xPos += cols;
      return widget;
    });
  }

  // For real-time preview - quick parse without API call
  previewPrompt(prompt: string): { type: WidgetType; title: string }[] {
    const lower = prompt.toLowerCase();
    const previews: { type: WidgetType; title: string }[] = [];

    if (lower.includes('chart') || lower.includes('graph') || lower.includes('revenue') || lower.includes('sales')) {
      previews.push({ type: 'chart', title: 'Chart Widget' });
    }
    if (lower.includes('table') || lower.includes('list') || lower.includes('users') || lower.includes('data')) {
      previews.push({ type: 'table', title: 'Table Widget' });
    }
    if (lower.includes('stat') || lower.includes('metric') || lower.includes('kpi') || lower.includes('total') || lower.includes('count')) {
      previews.push({ type: 'stat', title: 'Stat Widget' });
    }

    return previews;
  }
}
