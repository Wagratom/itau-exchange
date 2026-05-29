import { HttpClient } from '@angular/common/http';
import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges } from '@angular/core';
import { OrderEventService } from 'src/app/core/services/order-event.service';
import { Asset } from 'src/app/model/assert.model';
import { Order } from 'src/app/model/order.model';

@Component({
  selector: 'app-order-form',
  templateUrl: './order-form.component.html',
})
export class OrderFormComponent implements OnChanges {
  @Input() asset!: Asset;
  @Output() onCreateOrder = new EventEmitter<Order>();

  constructor(private http: HttpClient,  private orderEvent: OrderEventService) {}

  type: 'COMPRA' | 'VENDA' = "COMPRA";
  quantity: number = 0;
  price: number = 0;
  pct: number = 0;

  ngOnChanges(changes: SimpleChanges) {
    if (changes['asset'] && this.asset.price) {
      this.quantity = 1;
      this.price = this.asset.price || 0;
    }
  }

  onQuantityChange(event: Event) {
    if (!this.asset.price) return alert("selecione um ativo antes!")

    const value = Number((event.target as HTMLInputElement).value);

    if (value < 0) return;

    this.quantity = value;
    this.price = value * this.asset.price
  }

  setType(type: 'COMPRA' | 'VENDA') {
    this.type = type
  }

  get base() {
    return this.asset.symbol ? this.asset.symbol : ""
  }

  setPercent(p: number) {
    this.pct = p;
  }

  submit() {
    if (!this.asset?.price) return alert("selecione um ativo antes!");

    this.http.post<{ data: Order }>("http://localhost:3000/api/orders", {
      userId: "user-001",
      symbol: this.asset.symbol,
      type: this.type,
      quantity: this.quantity,
      price: this.price
    }).subscribe({
      next: (resp) => {
        this.orderEvent.emitOrder(resp.data);
      },
      error: (err) => {
        alert(err.error.message);
      }
    });
  }
}
