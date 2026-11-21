import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';

import { CommonModule } from '@angular/common';

import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Order } from '../../models/order';
import { OrderService } from '../../services/order.service';
import { RealtimeService } from '../../services/realtime.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './admin.html',
  styleUrl: './admin.css',
})
export class Admin implements OnInit, OnDestroy {
  orders: Order[] = [];
  isLoading = false;
  errorMessage = '';
  infoMessage = '';
  onlineVisitors = 0;
  private subs = new Subscription();
  private infoMessageTimer: ReturnType<typeof setTimeout> | null = null;
  private destroyed = false;

  searchText = '';
  statusFilter: Order['status'] | '' = '';

  readonly statusOptions: Order['status'][] = [
    'pending',
    'confirmed',
    'delivered',
    'cancelled',
    'completed',
  ];

  constructor(
    private orderService: OrderService,
    private router: Router,
    private realtime: RealtimeService,
    private cdr: ChangeDetectorRef
  ){}

  ngOnInit(): void {
    this.loadOrders();

    this.subs.add(
      this.realtime.visitorsCount$.subscribe((count) => {
        this.onlineVisitors = count;
        this.render();
      })
    );

    this.subs.add(
      this.realtime.newOrder$.subscribe((order) => {
        this.infoMessage = `New order received: ${order.customerName} (${order.product})`;
        this.render();

        if (this.infoMessageTimer) {
          clearTimeout(this.infoMessageTimer);
        }

        this.loadOrders();

        this.infoMessageTimer = setTimeout(() => {
          if (this.infoMessage.startsWith('New order received')) this.infoMessage = '';
          this.render();
        }, 5000);
      })
    );
  }

  refreshData(): void {
    this.loadOrders();
  }

  ngOnDestroy(): void {
    this.destroyed = true;
    if (this.infoMessageTimer) {
      clearTimeout(this.infoMessageTimer);
      this.infoMessageTimer = null;
    }
    this.subs.unsubscribe();
  }

  loadOrders(){
    this.isLoading = true;
    this.errorMessage = '';

    this.orderService
      .getOrders()
      .subscribe({
        next:(data)=>{
          this.orders = data;
          this.isLoading = false;
          console.log(data);
          this.render();
        },
        error:(err)=>{
          console.log(err);
          this.errorMessage = 'Failed to load orders. Check that the backend is running on http://localhost:3000.';
          this.isLoading = false;
          this.render();
        }
      });
  }

  get filteredOrders(): Order[] {
    const search = this.searchText.trim().toLowerCase();
    const status = this.statusFilter;

    return this.orders.filter((order) => {
      const matchesSearch =
        search === '' ||
        order.customerName.toLowerCase().includes(search) ||
        order.phone.toLowerCase().includes(search) ||
        order.address.toLowerCase().includes(search) ||
        order.product.toLowerCase().includes(search);

      const matchesStatus = status === '' || order.status === status;

      return matchesSearch && matchesStatus;
    });
  }

  openOrder(orderId?: string): void {
    if (!orderId) return;
    this.router.navigate(['/admin/order', orderId]);
  }

  private render(): void {
    if (!this.destroyed) {
      this.cdr.markForCheck();
    }
  }
  
}
