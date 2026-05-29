import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { Asset } from 'src/app/model/assert.model';
import { Order } from 'src/app/model/order.model';

@Component({
  selector: 'app-trading-index',
  templateUrl: './index.component.html',
})
export class IndexComponent implements OnInit {
  assets: Asset[] = [];
  orders: Order[] = [];
  selected: Asset = {} as Asset;

  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.loadAssets();
  }

  loadAssets() {
    this.http
      .get<{ data: Asset[] }>('http://localhost:3000/api/market')
      .subscribe({
        next: (response) => {
          this.assets = response.data;
        },
        error: (err) => {
          alert(err.error.message)
        },
      });
  }

  get baseBalance() {
    return 10;
  }

  setSelected(asset: Asset) {
    this.selected = asset;
  }

  handleCreate(order: Order) {
    this.orders = [order, ...this.orders];
  }

  handleCancel(id: string) {
    this.orders = this.orders.filter((o) => o.id !== id);
  }
}
