
import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Observable } from 'rxjs';
import { ProductService } from '../../services/product.service';
import { Product } from '../../models/product';
import { API_BASE_URL } from '../../config/api-base-url';
import { RouterModule } from '@angular/router';
import { TranslateService } from '../../services/translate.service';

@Component({
  selector: 'app-home',
  templateUrl: './home.html',
  styleUrls: ['./home.css'],
  imports: [CommonModule, RouterModule]
})
export class HomeComponent {

  products$!: Observable<Product[]>;
  private readonly backendBase: string;

  constructor(
    private productService: ProductService,
    @Inject(API_BASE_URL) apiBaseUrl: string,
    public translateService: TranslateService
  ) {
    this.backendBase = apiBaseUrl.replace(/\/$/, '');
    this.products$ = this.productService.getProducts();
  }

  resolveImageUrl(url: string): string {
    if (!url) return '';
    if (url.startsWith('http://') || url.startsWith('https://')) return url;
    if (url.startsWith('assets/') || url.startsWith('/assets/')) return url;
    return `${this.backendBase}${url.startsWith('/') ? url : `/${url}`}`;
  }
}
