import { Component, HostListener, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Observable } from 'rxjs';

import { ProductService } from '../../services/product';
import { AnalyticsService } from './../../services/analytics.service';
import { OrderForm } from '../../layout/order-form/order-form';
import { Product } from '../../models/product';
import { API_BASE_URL } from '../../config/api-base-url';

@Component({
  selector: 'app-home',
  templateUrl: './home.html',
  styleUrls: ['./home.css'],
  imports: [CommonModule, OrderForm]
})
export class HomeComponent implements OnInit {

  products$!: Observable<Product[]>;
  private visitId?: string;
  private readonly backendBase: string;

  constructor(
    private productService: ProductService,
    private analyticsService: AnalyticsService,
    @Inject(API_BASE_URL) apiBaseUrl: string
  ) {
    this.backendBase = apiBaseUrl.replace(/\/$/, '');
  }

  ngOnInit(): void {

    this.products$ = this.productService.getProducts();

    this.analyticsService.startVisit({
      country: 'Unknown',
      device: 'Unknown'
    }).subscribe({
      next: (res) => {
        this.visitId = res.visitId;
        console.log('Visit started:', this.visitId);
      },
      error: (err) => {
        console.error('Error starting visit:', err);
      }
    });
  }
// hendel image urls
  resolveImageUrl(url: string): string {
    if (!url) return '';
    if (url.startsWith('http://') || url.startsWith('https://')) return url;
    if (url.startsWith('assets/') || url.startsWith('/assets/')) return url;
    return `${this.backendBase}${url.startsWith('/') ? url : `/${url}`}`;
  }

  @HostListener('window:beforeunload')
  onBeforeUnload() {
    if (this.visitId) {
      this.analyticsService.endVisit(this.visitId).subscribe({
        next: (res) => {
          console.log('Visit ended:', res.message);
        },
        error: (err) => {
          console.error('Error ending visit:', err);
        }
      });
    }
  }
}
