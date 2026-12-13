import { HttpClient } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Product } from '../models/product';
import { API_BASE_URL } from '../config/api-base-url';


@Injectable({
  providedIn: 'root'
})
export class ProductService {
  private readonly productsUrl: string;

  constructor(
    private http: HttpClient,
    @Inject(API_BASE_URL) apiBaseUrl: string
  ) {
    this.productsUrl = `${apiBaseUrl.replace(/\/$/, '')}/api/products`;
  }

  getProducts(): Observable<Product[]> {
    return this.http.get<Product[]>(this.productsUrl);
  }

  getProductById(id: string | number): Observable<Product> {
    return this.http.get<Product>(`${this.productsUrl}/${id}`);
  }
}

