import { Component, inject } from '@angular/core';
import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { OrderAppService } from '../core/order-app.service';

@Component({
  selector: 'app-client-page',
  imports: [CommonModule, FormsModule, CurrencyPipe, DatePipe, RouterLink],
  templateUrl: './client-page.component.html',
  styleUrl: './client-page.component.css'
})
export class ClientPageComponent {
  protected readonly app = inject(OrderAppService);

  constructor() {
    if (!this.app.products().length) {
      this.app.loadProducts();
    }
    if (!this.app.orders().length) {
      this.app.loadOrders();
    }
  }
}
