import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { OrderEventService } from 'src/app/core/services/order-event.service';
import { Order } from 'src/app/model/order.model';

@Component({
  selector: 'app-orders-panel',
  templateUrl: './orders-panel.component.html',
})
export class OrdersPanelComponent implements OnInit {

  orders: Order[] = [];
  oppened: Order[] = [];

  tab: 'open' | 'history' = 'open';

  constructor(private http: HttpClient, private orderEvent: OrderEventService) { }

  ngOnInit() {
    this.loadOrders();

    this.orderEvent.orderCreated$.subscribe(order => {
      this.oppened = [order, ...this.oppened];
      this.orders = [order, ...this.orders]
    });
  }

  loadOrders() {
    this.http
      .get<{ data: Order[] }>('http://localhost:3000/api/orders/user/user-001')
      .subscribe({
        next: (response) => {
          this.orders = response.data;
          this.buildOppened();
        },
        error: (err) => {
          console.error('Erro ao buscar orders', err);
        },
      });
  }

  buildOppened() {
    this.oppened = this.orders.filter(oppened => oppened.status === "PENDENTE");
  }

  setTab(t: 'open' | 'history') {
    this.tab = t;
  }

  cancel(id: string) {
    this.http.delete(`http://localhost:3000/api/orders/${id}`).subscribe({
      next: () => {
        this.oppened = this.oppened.filter(oppened => oppened.id !== id);
        this.orders = this.orders.map(order =>
          order.id === id
            ? { ...order, status: 'CANCELADA' }
            : order
        )
      },
      error: (err) => {
        alert(err.error.message);
      },
    });
  }

  pct(filled: number) {
    return filled * 100;
  }
}
