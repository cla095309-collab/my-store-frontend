import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, Inject, OnDestroy, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { InventoryProduct } from '../../models/inventory-product';
import { InventoryService } from '../../services/inventory.service';
import { API_BASE_URL } from '../../config/api-base-url';

@Component({
  selector: 'app-admin-inventory',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './admin-inventory.html',
  styleUrl: './admin-inventory.css',
})
export class AdminInventory implements OnInit, OnDestroy {
  products: InventoryProduct[] = [];
  isLoading = false;
  errorMessage = '';
  infoMessage = '';

  searchText = '';

  creating = false;
  uploading = false;

  newTitle = '';
  newPrice = 0;
  newStock = 0;
  newSizes = '';
  newDescription = '';
  newImageUrl = '';
  newActive = true;

  private subs = new Subscription();
  private readonly backendBase: string;
  private destroyed = false;

  constructor(
    private inventory: InventoryService,
    private cdr: ChangeDetectorRef,
    @Inject(API_BASE_URL) apiBaseUrl: string
  ) {
    this.backendBase = apiBaseUrl.replace(/\/$/, '');
  }

  ngOnInit(): void {
    this.load();
  }

  ngOnDestroy(): void {
    this.destroyed = true;
    this.subs.unsubscribe();
  }

  load(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.subs.add(
      this.inventory.list().subscribe({
      next: (products) => {
          this.products = products;
          this.isLoading = false;
          this.render();
        },
        error: () => {
          this.errorMessage =
            'Failed to load inventory. Check that the backend is running on http://localhost:3000.';
          this.isLoading = false;
          this.render();
        },
      })
    );
  }

  get filteredProducts(): InventoryProduct[] {
    const q = this.searchText.trim().toLowerCase();
    if (!q) return this.products;
    return this.products.filter((p) => p.title.toLowerCase().includes(q));
  }

  resolveImageUrl(url: string): string {
    if (!url) return '';
    if (url.startsWith('http://') || url.startsWith('https://')) return url;
    return `${this.backendBase}${url}`;
  }

  async onPickImage(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement | null;
    const file = input?.files?.[0];
    if (!file) return;

    this.uploading = true;
    this.infoMessage = '';
    this.errorMessage = '';

    this.inventory.uploadImage(file).subscribe({
      next: ({ url }) => {
        this.newImageUrl = url;
        this.uploading = false;
        this.infoMessage = 'Image uploaded.';
        this.render();
      },
      error: () => {
        this.uploading = false;
        this.errorMessage = 'Failed to upload image.';
        this.render();
      },
    });
  }

  create(): void {
    if (this.creating) return;
    this.errorMessage = '';
    this.infoMessage = '';

    const title = this.newTitle.trim();
    if (!title) {
      this.errorMessage = 'Title is required.';
      return;
    }

    const price = Number(this.newPrice);
    const stock = Number(this.newStock);
    if (!Number.isFinite(price) || price < 0) {
      this.errorMessage = 'Price must be a number >= 0.';
      return;
    }
    if (!Number.isFinite(stock) || stock < 0) {
      this.errorMessage = 'Stock must be a number >= 0.';
      return;
    }

    const sizes = this.newSizes
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    this.creating = true;
    this.inventory
      .create({
        title,
        price,
        stock,
        sizes,
        description: this.newDescription.trim(),
        imageUrl: this.newImageUrl.trim(),
        active: this.newActive,
      })
      .subscribe({
        next: () => {
          this.creating = false;
          this.infoMessage = 'Product created.';
          this.resetForm();
          this.load();
          this.render();
        },
        error: () => {
          this.creating = false;
          this.errorMessage = 'Failed to create product.';
          this.render();
        },
      });
  }

  save(p: InventoryProduct): void {
    this.errorMessage = '';
    this.infoMessage = '';

    this.inventory
      .update(p._id, {
        title: p.title,
        price: p.price,
        stock: p.stock,
        active: p.active,
        imageUrl: p.imageUrl,
        description: p.description,
        sizes: p.sizes,
      })
      .subscribe({
        next: () => {
          this.infoMessage = 'Saved.';
          this.render();
        },
        error: () => {
          this.errorMessage = 'Failed to save changes.';
          this.render();
        },
      });
  }

  remove(p: InventoryProduct): void {
    const ok = confirm(`Delete "${p.title}"?`);
    if (!ok) return;

    this.errorMessage = '';
    this.infoMessage = '';

    this.inventory.remove(p._id).subscribe({
      next: () => {
        this.infoMessage = 'Deleted.';
        this.load();
        this.render();
      },
      error: () => {
        this.errorMessage = 'Failed to delete.';
        this.render();
      },
    });
  }

  private resetForm(): void {
    this.newTitle = '';
    this.newPrice = 0;
    this.newStock = 0;
    this.newSizes = '';
    this.newDescription = '';
    this.newImageUrl = '';
    this.newActive = true;
  }

  private render(): void {
    if (!this.destroyed) {
      this.cdr.markForCheck();
    }
  }
}
