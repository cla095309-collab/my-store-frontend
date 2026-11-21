import { Inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Order } from '../models/order';
import { API_BASE_URL } from '../config/api-base-url';

export interface CreateOrderResponse {
  message: string;
  order: Order;
}

@Injectable({
  providedIn: 'root'
})
export class OrderService {

  private readonly apiUrl: string;

  constructor(
    private http: HttpClient,
    @Inject(API_BASE_URL) apiBaseUrl: string
  ) {
    this.apiUrl = `${apiBaseUrl.replace(/\/$/, '')}/api/orders`;
  }

  getOrders(): Observable<Order[]> {
    return this.http.get<Order[]>(this.apiUrl);
  }

  createOrder(order: Order): Observable<CreateOrderResponse> {
    return this.http.post<CreateOrderResponse>(this.apiUrl, order);
  }

  updateOrder(id: string, changes: Partial<Order>): Observable<Order> {
    return this.http.put<Order>(`${this.apiUrl}/${id}`, changes);
  }

  deleteOrder(id: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.apiUrl}/${id}`);
  }

  getOrderById(id: string): Observable<Order> {
    return this.http.get<Order>(`https://my-store-backend-vfoj.onrender.com/api/orders/${id}`);
  }

  downloadOrderPdf(id: string): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/${id}/pdf`, { responseType: 'blob' });
  }

}
