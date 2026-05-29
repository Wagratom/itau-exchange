import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-sparkline',
  templateUrl: './sparkline.component.html',
})
export class SparklineComponent {
  @Input() data: number[] = [];
  @Input() positive: boolean = true;
  @Input() width: number = 96;
  @Input() height: number = 28;

  get min(): number {
    return this.data.length ? Math.min(...this.data) : 0;
  }

  get max(): number {
    return this.data.length ? Math.max(...this.data) : 0;
  }

  get range(): number {
    return this.max - this.min || 1;
  }

  get stepX(): number {
    return this.data.length > 1 ? this.width / (this.data.length - 1) : 0;
  }

  get points(): string {
    return this.data
      .map((v, i) => {
        const x = i * this.stepX;
        const y = this.height - ((v - this.min) / this.range) * this.height;
        return `${x},${y}`;
      })
      .join(' ');
  }

  get stroke(): string {
    return this.positive ? 'hsl(var(--bull))' : 'hsl(var(--bear))';
  }

  get fill(): string {
    return this.positive
      ? 'hsl(var(--bull) / 0.15)'
      : 'hsl(var(--bear) / 0.15)';
  }
}
