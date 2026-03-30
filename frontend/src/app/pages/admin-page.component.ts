import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CartItem, OrderAppService, PaymentStatus, Product } from '../core/order-app.service';

const ADMIN_PASSWORD = 'Eubucco35';
const ADMIN_SESSION_KEY = 'lpdr-admin-access';

@Component({
  selector: 'app-admin-page',
  imports: [CommonModule, FormsModule, CurrencyPipe, DatePipe, RouterLink],
  templateUrl: './admin-page.component.html',
  styleUrl: './admin-page.component.css'
})
export class AdminPageComponent {
  protected readonly app = inject(OrderAppService);
  protected readonly password = signal('');
  protected readonly error = signal('');
  protected readonly verbalCustomerName = signal('');
  protected readonly verbalCart = signal<CartItem[]>([]);
  protected readonly accessGranted = signal(
    typeof sessionStorage !== 'undefined' && sessionStorage.getItem(ADMIN_SESSION_KEY) === 'true'
  );
  protected readonly verbalTotal = computed(() =>
    this.verbalCart().reduce((acc, item) => acc + item.price * item.quantity, 0)
  );
  protected readonly pendingClientOrders = computed(() =>
    this.app.orders().filter((order) => order.orderSource === 'CLIENT_APP')
  );
  protected readonly verbalOrders = computed(() =>
    this.app.orders().filter((order) => order.orderSource === 'ADMIN_DESK')
  );

  constructor() {
    if (this.accessGranted()) {
      this.app.loadProducts();
      this.app.loadOrders();
    }
  }

  protected unlockAdmin(): void {
    if (this.password() !== ADMIN_PASSWORD) {
      this.error.set('La contrasena es incorrecta.');
      return;
    }

    this.error.set('');
    this.accessGranted.set(true);
    sessionStorage.setItem(ADMIN_SESSION_KEY, 'true');
    this.app.loadProducts();
    this.app.loadOrders();
  }

  protected logout(): void {
    this.accessGranted.set(false);
    this.password.set('');
    this.error.set('');
    sessionStorage.removeItem(ADMIN_SESSION_KEY);
  }

  protected addProduct(product: Product): void {
    if (!product.available) {
      this.app.adminFeedback.set('Ese producto no esta disponible para el pedido verbal.');
      return;
    }

    const existing = this.verbalCart().find((item) => item.id === product.id);
    if (existing) {
      this.verbalCart.update((items) =>
        items.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        )
      );
    } else {
      this.verbalCart.update((items) => [...items, { ...product, quantity: 1 }]);
    }
  }

  protected removeProduct(productId: number): void {
    this.verbalCart.update((items) => items.filter((item) => item.id !== productId));
  }

  protected registerVerbalOrder(): void {
    this.app.createAdminOrder(
      this.verbalCustomerName(),
      this.verbalCart().map((item) => ({
        productId: item.id,
        quantity: item.quantity
      }))
    );

    if (!this.verbalCustomerName().trim() || !this.verbalCart().length) {
      return;
    }

    this.verbalCustomerName.set('');
    this.verbalCart.set([]);
  }

  protected paymentStatusLabel(paymentStatus: PaymentStatus): string {
    switch (paymentStatus) {
      case 'CONFIRMED':
        return 'Pago confirmado';
      case 'PENDING_ADMIN_CONFIRMATION':
        return 'Pago pendiente de confirmacion';
      default:
        return 'Transferencia Bancolombia pendiente';
    }
  }
}
