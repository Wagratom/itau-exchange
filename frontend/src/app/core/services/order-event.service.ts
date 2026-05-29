import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';
import { Order } from 'src/app/model/order.model';

@Injectable({ providedIn: 'root' })
export class OrderEventService {

  private orderCreatedSubject = new Subject<Order>();

  orderCreated$ = this.orderCreatedSubject.asObservable();

  emitOrder(order: Order) {
    this.orderCreatedSubject.next(order);
  }
}
