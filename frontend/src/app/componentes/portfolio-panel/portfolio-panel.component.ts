import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';

type Position = {
  symbol: string,
  quantity: number,
  avgPrice: number
};

@Component({
  selector: 'app-portfolio-panel',
  templateUrl: './portfolio-panel.component.html',
})
export class PortfolioPanelComponent implements OnInit {

  positions: Position[] = [];
  equity: number = 0;
  MathRef = Math;
  patrimony = 0;
  pl = ""

  constructor(private http: HttpClient) { }

  ngOnInit() {
    this.http.get<{ data: Position[] }>("http://localhost:3000/api/users/user-001/positions")
      .subscribe({
        next: (res) => {
          this.positions = res.data
          this.patrimony = this.positions.reduce(
            (total, position) => total + (position.quantity * position.avgPrice),
            0
          );
          this.pl = "+11.4%"
        },
        error: (error) => { }
      })
  }

  get dayPnl(): number {
    return 100;
  }

  get dayPnlPct(): number {
    return this.equity ? (this.dayPnl / this.equity) * 100 : 0;
  }

  fmtUsd(value: number): string {
    return value.toLocaleString('en-US', { maximumFractionDigits: 2 });
  }

  fmtNum(value: number): string {
    return value.toLocaleString('en-US', { maximumFractionDigits: 4 });
  }
}
