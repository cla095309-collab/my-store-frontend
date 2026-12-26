import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';

import { CommonModule } from '@angular/common';
import { TranslateService } from '../../services/translate.service';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Order } from '../../models/order';
import { OrderService } from '../../services/order.service';
import { RealtimeService } from '../../services/realtime.service';
import { Subscription } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { LanguageService } from '../../services/language.service';

interface AlgeriaCommune {
  commune_name_ascii: string;
  commune_name: string;
  wilaya_name_ascii: string;
  wilaya_name: string;
}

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


  communes: AlgeriaCommune[] = [];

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
    public translateService: TranslateService,
    private http: HttpClient,
    private languageService: LanguageService,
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
    this.http
  .get<AlgeriaCommune[]>('assets/data/algeria-communes-58-wilayas.json')
  .subscribe(data => {
    this.communes = data;
    this.render();
  });
  }

  refreshData(): void {
    this.loadOrders();
  }



  /* ============ Pagination + newest-first sort ============ */
  currentPage = 1;
  pageSize = 10;

  /** الفلتر الحالي مع الفرز التنازلي حسب التاريخ (الأحدث أولاً) */
  get sortedFilteredOrders(): Order[] {
    return [...this.filteredOrders].sort((a, b) => {
      const da = new Date(a.orderDate).getTime();
      const db = new Date(b.orderDate).getTime();
      return (Number.isFinite(db) ? db : 0) - (Number.isFinite(da) ? da : 0);
    });
  }

  get totalFiltered(): number {
    return this.sortedFilteredOrders.length;
  }

  get totalPages(): number {
    return Math.max(1, Math.ceil(this.totalFiltered / this.pageSize));
  }

  get paginatedOrders(): Order[] {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.sortedFilteredOrders.slice(start, start + this.pageSize);
  }

  get pageNumbers(): number[] {
    return Array.from({ length: this.totalPages }, (_, i) => i + 1);
  }

  get pageStart(): number {
    return this.totalFiltered === 0 ? 0 : (this.currentPage - 1) * this.pageSize + 1;
  }

  get pageEnd(): number {
    return Math.min(this.currentPage * this.pageSize, this.totalFiltered);
  }

  goToPage(page: number): void {
    if (page < 1 || page > this.totalPages) return;
    this.currentPage = page;
  }

  prevPage(): void { this.goToPage(this.currentPage - 1); }
  nextPage(): void { this.goToPage(this.currentPage + 1); }

  setPageSize(size: number): void {
    this.pageSize = size;
    this.currentPage = 1;
  }

  onSearchChange(value: string): void {
    this.searchText = value;
    this.currentPage = 1;
  }

  onStatusChange(value: string): void {
    const nextStatus = value as Order['status'] | '';

    if (nextStatus === '' || this.statusOptions.includes(nextStatus)) {
      this.statusFilter = nextStatus;
    }

    this.currentPage = 1;
  }

  /* ============ KPI Stats ============ */
  get stats() {
    const list = this.orders;
    const sum = (s: Order['status']) => list.filter(o => o.status === s).length;
    const revenue = list
      .filter(o => o.status !== 'cancelled')
      .reduce((acc, o) => acc + (Number(o.totalPrice) || 0), 0);

    return {
      total: list.length,
      pending: sum('pending'),
      confirmed: sum('confirmed'),
      delivered: sum('delivered'),
      cancelled: sum('cancelled'),
      completed: sum('completed'),
      revenue,
    };
  }

  /* ============ Smart pagination (with ellipsis) ============ */
  get visiblePageNumbers(): (number | '...')[] {
    const total = this.totalPages;
    const cur = this.currentPage;
    if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);

    if (cur <= 3) {
      return [1, 2, 3, 4, '...', total];
    }
    if (cur >= total - 2) {
      return [1, '...', total - 3, total - 2, total - 1, total];
    }
    return [1, '...', cur - 1, cur, cur + 1, '...', total];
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


translateAddress(address: string): string {
  if (!address) return address;

  const lang = this.languageService.language();

  if (lang === 'en') return address;

  const parts = address.split(' - ');

  if (parts.length !== 2) return address;

  const wilayaName = parts[0].trim();
  const communeName = parts[1].trim();

  const commune = this.communes.find(
    c =>
      c.wilaya_name_ascii.toLowerCase() === wilayaName.toLowerCase() &&
      c.commune_name_ascii.toLowerCase() === communeName.toLowerCase()
  );

  if (!commune) return address;

  if (lang === 'ar') {
    return `${commune.wilaya_name} - ${commune.commune_name}`;
  }

  return `${commune.wilaya_name_ascii} - ${commune.commune_name_ascii}`;
}

  private render(): void {
    if (!this.destroyed) {
      this.cdr.markForCheck();
    }
  }
  
}
