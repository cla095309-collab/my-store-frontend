import { Component, Input, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';

import { Product } from '../../models/product';
import { OrderForm } from '../order-form/order-form';
import { API_BASE_URL } from '../../config/api-base-url';
import { TranslateService } from '../../services/translate.service';

@Component({
  selector: 'app-product-card',
  imports: [CommonModule, OrderForm],
  templateUrl: './product-card.html',
  styleUrl: './product-card.css',
})
export class ProductCard {

  @Input() product!: Product;

  private readonly backendBase: string;

  constructor(
    @Inject(API_BASE_URL) apiBaseUrl: string,
    public translateService: TranslateService
  ) {
    this.backendBase = apiBaseUrl.replace(/\/$/, '');
  }

  resolveImageUrl(url: string): string {
    if (!url) return '';

    if (url.startsWith('http://') || url.startsWith('https://')) {
      return url;
    }

    if (url.startsWith('assets/') || url.startsWith('/assets/')) {
      return url;
    }

    return `${this.backendBase}${url.startsWith('/') ? url : `/${url}`}`;
  }
}