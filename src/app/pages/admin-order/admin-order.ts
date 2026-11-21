import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { Order } from '../../models/order';
import { OrderService } from '../../services/order.service';

@Component({
  selector: 'app-admin-order',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './admin-order.html',
  styleUrl: './admin-order.css',
})
export class AdminOrder implements OnInit, OnDestroy {
  order?: Order;
  orderId?: string;

  isLoading = false;
  isSaving = false;
  isDeleting = false;
  isExporting = false;

  errorMessage = '';
  successMessage = '';
  private subs = new Subscription();
  private destroyed = false;

  readonly statusOptions: Order['status'][] = [
    'pending',
    'confirmed',
    'delivered',
    'cancelled',
    'completed',
  ];

  constructor(
    private route: ActivatedRoute,
    private orderService: OrderService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    console.log('see status of isLoading variable:', this.isLoading);
    this.subs.add(this.route.paramMap.subscribe((params) => {
      const id = params.get('id') ?? undefined;
      this.orderId = id;

      if (!id) {
        this.order = undefined;
        this.errorMessage = 'Missing order id in URL.';
        this.render();
        return;
      }

      this.loadOrder(id);
    }));
  }

  ngOnDestroy(): void {
    this.destroyed = true;
    this.subs.unsubscribe();
  }

  loadOrder(id: string): void {
    this.isLoading = true;
    this.errorMessage = '';
    this.successMessage = '';
    this.order = undefined;

    this.orderService.getOrderById(id).subscribe({
      next: (data) => {
        console.log('order loaded:', data);

        this.order = data;
        this.isLoading = false;
        this.render();
      },

      error: () => {
        this.orderService.getOrders().subscribe({
          next: (orders) => {
            console.log('fallback orders:', orders);

            const found = orders.find((o) => o._id === id);

            if (!found) {
              this.errorMessage = 'Order not found.';
              this.order = undefined;
            } else {
              this.order = found;
            }

            this.isLoading = false;
            this.render();
          },

          error: () => {
            this.errorMessage =
              'Failed to load order. Backend is not responding.';
            this.isLoading = false;
            this.render();
          },
        });
      },
    });
  }

  updateStatus(): void {
    if (!this.order?._id) return;

    this.isSaving = true;
    this.errorMessage = '';
    this.successMessage = '';

    this.orderService.updateOrder(this.order._id, {
      status: this.order.status,
    }).subscribe({
      next: (updated) => {
        this.order = updated;
        this.successMessage = 'Order updated.';
        this.isSaving = false;
        this.render();
      },

      error: () => {
        this.errorMessage = 'Failed to update order.';
        this.isSaving = false;
        this.render();
      },
    });
  }

  deleteOrder(): void {
    if (!this.order?._id) return;

    const ok = confirm('Delete this order permanently?');
    if (!ok) return;

    this.isDeleting = true;

    this.orderService.deleteOrder(this.order._id).subscribe({
      next: () => {
        this.isDeleting = false;
        this.router.navigate(['/admin']);
        this.render();
      },

      error: () => {
        this.errorMessage = 'Failed to delete order.';
        this.isDeleting = false;
        this.render();
      },
    });
  }

  refresh(): void {
    if (!this.orderId) return;
    this.loadOrder(this.orderId);
  }

  exportPdf(): void {
    if (!this.orderId || this.isExporting) return;

    this.isExporting = true;

    this.orderService.downloadOrderPdf(this.orderId).subscribe({
      next: (blob) => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `order_${this.orderId}.pdf`;
        a.click();
        URL.revokeObjectURL(url);

        this.isExporting = false;
        this.successMessage = 'PDF exported.';
        this.render();
      },

      error: () => {
        this.isExporting = false;
        this.errorMessage = 'Failed to export PDF.';
        this.render();
      },
    });
  }

  private render(): void {
    if (!this.destroyed) {
      this.cdr.markForCheck();
    }
  }
}
