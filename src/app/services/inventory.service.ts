import { Inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { InventoryProduct } from '../models/inventory-product';
import { API_BASE_URL } from '../config/api-base-url';

export interface CreateProductResponse {
  message: string;
  product: InventoryProduct;
}

@Injectable({
  providedIn: 'root',
})
export class InventoryService {
  private readonly productsUrl: string;
  private readonly uploadUrl: string;
  private readonly uploadImagesUrl: string;

  constructor(
    private http: HttpClient,
    @Inject(API_BASE_URL) apiBaseUrl: string
  ) {
    const base = apiBaseUrl.replace(/\/$/, '');
    this.productsUrl = `${base}/api/products`;
    this.uploadUrl = `${base}/api/uploads/image`;
    this.uploadImagesUrl = `${base}/api/uploads/images`;
  }

  list(): Observable<InventoryProduct[]> {
    return this.http.get<InventoryProduct[]>(this.productsUrl, {
      params: { includeInactive: 'true' },
    });
  }

  create(payload: Partial<InventoryProduct>): Observable<CreateProductResponse> {
    return this.http.post<CreateProductResponse>(this.productsUrl, payload);
  }

  update(id: string, updates: Partial<InventoryProduct>): Observable<InventoryProduct> {
    return this.http.put<InventoryProduct>(`${this.productsUrl}/${id}`, updates);
  }

  remove(id: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.productsUrl}/${id}`);
  }

  uploadImage(file: File): Observable<{ url: string }> {
    const fd = new FormData();
    fd.append('image', file);
    return this.http.post<{ url: string }>(this.uploadUrl, fd);
  }

  uploadImages(files: File[]): Observable<{ urls: string[] }> {
    const fd = new FormData();

    files.forEach((file) => {
      fd.append('images', file);
    });

    return this.http.post<{ urls: string[] }>(this.uploadImagesUrl, fd);
  }
}
