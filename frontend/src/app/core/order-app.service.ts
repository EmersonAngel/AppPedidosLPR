import { computed, inject, Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { appConfig } from './app-config';

export type Product = {
  id: number;
  name: string;
  description: string;
  price: number;
  stockQuantity: number;
  available: boolean;
};

export type CartItem = Product & {
  quantity: number;
};

export type OrderStatus = 'PENDING' | 'DELIVERED';
export type OrderSource = 'CLIENT_APP' | 'ADMIN_DESK';
export type PaymentMethod = 'CASH' | 'BANCOLOMBIA_TRANSFER';
export type PaymentStatus = 'PENDING_ADMIN_CONFIRMATION' | 'PENDING_BANCOLOMBIA' | 'CONFIRMED';

export type CustomerOrder = {
  id: number;
  customerName: string;
  items: Array<{
    productId: number;
    productName: string;
    quantity: number;
    unitPrice: number;
  }>;
  total: number;
  status: OrderStatus;
  orderSource: OrderSource;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  createdAt: string;
};

const CATALOG_API = appConfig.catalogApiUrl;
const ORDER_API = appConfig.orderApiUrl;

@Injectable({ providedIn: 'root' })
export class OrderAppService {
  private readonly http = inject(HttpClient);

  readonly customerName = signal('');
  readonly selectedPaymentMethod = signal<PaymentMethod>('CASH');
  readonly products = signal<Product[]>([]);
  readonly cart = signal<CartItem[]>([]);
  readonly orders = signal<CustomerOrder[]>([]);
  readonly lastSubmittedOrder = signal<CustomerOrder | null>(null);
  readonly loadingProducts = signal(false);
  readonly loadingOrders = signal(false);
  readonly loadingSubmittedOrder = signal(false);
  readonly submittingOrder = signal(false);
  readonly feedback = signal('Cargando menu inicial...');
  readonly adminFeedback = signal('Sincronizando pedidos...');
  readonly total = computed(() =>
    this.cart().reduce((acc, item) => acc + item.price * item.quantity, 0)
  );
  readonly pendingOrdersForActiveCustomer = computed(() => {
    const referenceName =
      this.lastSubmittedOrder()?.customerName.trim().toLowerCase() ?? this.customerName().trim().toLowerCase();
    if (!referenceName) {
      return [];
    }

    return this.orders().filter(
      (order) => order.status === 'PENDING' && order.customerName.trim().toLowerCase() === referenceName
    );
  });

  loadProducts(): void {
    this.loadingProducts.set(true);
    this.http.get<Product[]>(`${CATALOG_API}/products`).subscribe({
      next: (products) => {
        this.products.set(products);
        this.loadingProducts.set(false);
        this.feedback.set('Menu actualizado.');
      },
      error: () => {
        this.loadingProducts.set(false);
        this.feedback.set('No fue posible cargar el menu. Verifica que el catalogo este disponible.');
      }
    });
  }

  loadOrders(): void {
    this.loadingOrders.set(true);
    this.http.get<CustomerOrder[]>(ORDER_API).subscribe({
      next: (orders) => {
        this.orders.set(orders);
        this.loadingOrders.set(false);
        this.adminFeedback.set('Pedidos sincronizados.');
      },
      error: () => {
        this.loadingOrders.set(false);
        this.adminFeedback.set('No fue posible cargar pedidos. Verifica que el servicio de pedidos este disponible.');
      }
    });
  }

  addToCart(product: Product): void {
    if (!product.available) {
      this.feedback.set('Ese producto no esta disponible en este momento.');
      return;
    }

    const existing = this.cart().find((item) => item.id === product.id);
    if (existing) {
      this.cart.update((items) =>
        items.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        )
      );
    } else {
      this.cart.update((items) => [...items, { ...product, quantity: 1 }]);
    }

    this.feedback.set(`${product.name} agregado al pedido.`);
  }

  removeFromCart(productId: number): void {
    this.cart.update((items) => items.filter((item) => item.id !== productId));
    this.feedback.set('Producto retirado del pedido.');
  }

  submitOrder(): void {
    if (!this.customerName().trim()) {
      this.feedback.set('Necesitamos el nombre del cliente para entregar el pedido.');
      return;
    }
    if (!this.cart().length) {
      this.feedback.set('Debes agregar al menos un producto.');
      return;
    }

    this.submittingOrder.set(true);
    this.http
      .post<CustomerOrder>(ORDER_API, {
        customerName: this.customerName(),
        orderSource: 'CLIENT_APP',
        paymentMethod: this.selectedPaymentMethod(),
        items: this.cart().map((item) => ({
          productId: item.id,
          quantity: item.quantity
        }))
      })
      .subscribe({
        next: (createdOrder) => {
          this.submittingOrder.set(false);
          this.lastSubmittedOrder.set(createdOrder);
          this.cart.set([]);
          this.customerName.set('');
          this.selectedPaymentMethod.set('CASH');
          this.orders.update((orders) => [createdOrder, ...orders]);
          this.feedback.set(`Pedido #${createdOrder.id} registrado correctamente.`);
          this.adminFeedback.set('Nuevo pedido recibido en espera.');
          this.loadProducts();
        },
        error: () => {
          this.submittingOrder.set(false);
          this.feedback.set('No fue posible crear el pedido.');
        }
      });
  }

  refreshSubmittedOrderStatus(): void {
    const submittedOrder = this.lastSubmittedOrder();
    if (!submittedOrder) {
      return;
    }

    this.loadingSubmittedOrder.set(true);
    this.http.get<CustomerOrder[]>(ORDER_API).subscribe({
      next: (orders) => {
        const updatedOrder = orders.find((order) => order.id === submittedOrder.id) ?? submittedOrder;
        this.lastSubmittedOrder.set(updatedOrder);
        this.loadingSubmittedOrder.set(false);
      },
      error: () => {
        this.loadingSubmittedOrder.set(false);
        this.feedback.set('No fue posible actualizar el estado del pedido.');
      }
    });
  }

  clearSubmittedOrder(): void {
    this.lastSubmittedOrder.set(null);
    this.feedback.set('Puedes iniciar un nuevo pedido cuando quieras.');
  }

  createAdminOrder(customerName: string, items: Array<{ productId: number; quantity: number }>): void {
    if (!customerName.trim()) {
      this.adminFeedback.set('Debes escribir el nombre del cliente para registrar el pedido verbal.');
      return;
    }
    if (!items.length) {
      this.adminFeedback.set('Agrega al menos un producto al pedido verbal.');
      return;
    }

    this.http
      .post<CustomerOrder>(ORDER_API, {
        customerName,
        orderSource: 'ADMIN_DESK',
        paymentMethod: 'CASH',
        items
      })
      .subscribe({
        next: (createdOrder) => {
          this.orders.update((orders) => [createdOrder, ...orders]);
          this.adminFeedback.set(`Pedido verbal #${createdOrder.id} registrado correctamente.`);
          this.loadProducts();
        },
        error: () => {
          this.adminFeedback.set('No fue posible registrar el pedido verbal.');
        }
      });
  }

  markDelivered(orderId: number): void {
    this.http.patch<CustomerOrder>(`${ORDER_API}/${orderId}/deliver`, {}).subscribe({
      next: (updatedOrder) => {
        this.orders.update((orders) =>
          orders.map((order) => (order.id === updatedOrder.id ? updatedOrder : order))
        );
        if (this.lastSubmittedOrder()?.id === updatedOrder.id) {
          this.lastSubmittedOrder.set(updatedOrder);
        }
        this.adminFeedback.set(`Pedido #${updatedOrder.id} marcado como entregado.`);
      },
      error: () => {
        this.adminFeedback.set('No fue posible actualizar el estado del pedido.');
      }
    });
  }

  confirmCashPayment(orderId: number): void {
    this.http.patch<CustomerOrder>(`${ORDER_API}/${orderId}/confirm-cash`, {}).subscribe({
      next: (updatedOrder) => {
        this.orders.update((orders) =>
          orders.map((order) => (order.id === updatedOrder.id ? updatedOrder : order))
        );
        if (this.lastSubmittedOrder()?.id === updatedOrder.id) {
          this.lastSubmittedOrder.set(updatedOrder);
        }
        this.adminFeedback.set(`Pago en efectivo del pedido #${updatedOrder.id} confirmado.`);
      },
      error: () => {
        this.adminFeedback.set('No fue posible confirmar el pago en efectivo.');
      }
    });
  }
}
