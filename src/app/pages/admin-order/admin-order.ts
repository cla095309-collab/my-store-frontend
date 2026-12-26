import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, effect, OnDestroy, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { Order } from '../../models/order';
import { OrderService } from '../../services/order.service';
import { HttpClient } from '@angular/common/http';
import { Product, ProductColor } from '../../models/product';
import { ProductService } from '../../services/product.service';
import { SettingsService, StoreSettings } from '../../services/settings.service';
import { TranslateService } from '../../services/translate.service';
import { LanguageService } from '../../services/language.service';

interface AlgeriaCommune {
  id: number;
  commune_name_ascii: string;
  commune_name: string;
  daira_name_ascii: string;
  daira_name: string;
  wilaya_code: string;
  wilaya_name_ascii: string;
  wilaya_name: string;
}

@Component({
  selector: 'app-admin-order',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './admin-order.html',
  styleUrl: './admin-order.css',
})
export class AdminOrder implements OnInit, OnDestroy {

  algeriaCommunes: AlgeriaCommune[] = [];
  algeriaCities: { value: string; label: string; }[] = [];
  municipalities: { value: string; label: string; }[] = [];
  wilayas: { value: string; label: string; }[] = [];

  products: Product[] = [];
  availableColors: ProductColor[] = [];
  storeSettings?: StoreSettings;

  order?: Order;
  originalOrder?: Order;
  orderId?: string;

  showReviewModal = false;
  showDeleteModal = false;

  availableSizes: string[] = [];

  isLoading = false;
  isSaving = false;
  isDeleting = false;
  isExporting = false;

  /* ============== TOAST ============== */
  toastMessage = '';
  toastType: 'success' | 'error' = 'success';
  private toastTimer?: ReturnType<typeof setTimeout>;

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
    private productService: ProductService,
    private cdr: ChangeDetectorRef,
    public languageService: TranslateService,
    private languageStateService: LanguageService,
    private settingsService: SettingsService,
    private http: HttpClient
  ) {
    effect(() => {
      this.languageStateService.language();
      if (this.algeriaCommunes.length > 0) this.updateLocationOptions();
    });
  }

  /* ============== TOAST METHODS ============== */
  private showToast(
    message: string,
    type: 'success' | 'error' = 'success'
  ): void {
    this.toastMessage = message;
    this.toastType = type;

    if (this.toastTimer) {
      clearTimeout(this.toastTimer);
    }

    this.toastTimer = setTimeout(() => {
      this.closeToast();
    }, 5000);

    this.render();
  }

  closeToast(): void {
    if (this.toastTimer) {
      clearTimeout(this.toastTimer);
      this.toastTimer = undefined;
    }
    this.toastMessage = '';
    this.render();
  }

  ngOnInit(): void {
    console.log('see status of isLoading variable:', this.isLoading);
    this.subs.add(this.route.paramMap.subscribe((params) => {
      const id = params.get('id') ?? undefined;
      this.orderId = id;

      if (!id) {
        this.order = undefined;
        this.showToast(this.languageService.translate('orderMissingId'), 'error');
        return;
      }

      this.loadOrder(id);
      this.loadAlgeriaData();
      this.loadProducts();
      this.loadShippingSettings();
    }));
  }

  loadProducts(): void {
    this.productService.getProducts().subscribe({
      next: (products) => {
        this.products = products;
        if (this.order) this.updateAvailableColors();
        this.render();
      },
      error: (err) => {
        console.error('Failed to load products:', err);
      },
    });
  }

  loadShippingSettings(): void {
    this.settingsService.getSettings().subscribe({
      next: (response) => {
        this.storeSettings = response.data;
      },
      error: (err) => {
        console.error('Failed to load shipping settings:', err);
      }
    });
  }

  updateAvailableColors(): void {
    if (!this.order) return;
    const product = this.products.find(
      p => p.title === this.order!.product
    );
    this.availableColors = product?.colors ?? [];
    this.availableSizes = product?.sizes ?? [];
  }

  onProductChange(): void {
    this.updateAvailableColors();
    if (!this.order) return;

    const colorExists = this.availableColors.some(
      color => color.name === this.order!.color
    );
    if (!colorExists) this.order.color = '';

    const sizeExists = this.availableSizes.some(
      size => size === this.order!.size
    );
    if (!sizeExists) this.order.size = '';
  }

  onShippingTypeChange(): void {
    if (!this.order || !this.storeSettings) return;

    const wilaya = this.order.wilaya;
    const shippingType = this.order.shippingType;

    const prices = this.storeSettings.shippingPrices[wilaya];
    if (!prices) {
      console.warn('Shipping prices not found for wilaya:', wilaya);
      return;
    }

    if (shippingType === 'home') {
      this.order.shippingPrice = prices.home;
    } else if (shippingType === 'desk') {
      this.order.shippingPrice = prices.desk;
    }

    this.render();
  }

  updateAddress(): void {
    if (!this.order) return;
    this.order.address = `${this.order.wilaya} - ${this.order.municipality}`;
  }

  ngOnDestroy(): void {
    this.destroyed = true;
    if (this.toastTimer) clearTimeout(this.toastTimer);
    this.subs.unsubscribe();
  }

  loadAlgeriaData(): void {
    this.http
      .get<AlgeriaCommune[]>('assets/data/algeria-communes-58-wilayas.json')
      .subscribe({
        next: (data) => {
          this.algeriaCommunes = data;
          this.updateLocationOptions();
          this.render();
        },
        error: (err) => {
          console.error('Failed to load Algeria data:', err);
          this.showToast(
            this.languageService.translate('algeriaDataLoadFailed'),
            'error'
          );
        },
      });
  }

  private updateLocationOptions(): void {
    const lang = this.languageStateService.language();
    const uniqueWilayas = new Map<string, string>();

    this.algeriaCommunes.forEach((commune) => {
      uniqueWilayas.set(
        commune.wilaya_name_ascii,
        lang === 'ar' ? commune.wilaya_name : commune.wilaya_name_ascii
      );
    });

    this.wilayas = Array.from(uniqueWilayas.entries())
      .map(([value, label]) => ({ value, label }))
      .sort((a, b) => a.label.localeCompare(b.label));

    if (this.order?.wilaya) this.updateMunicipalities();
  }

  updateMunicipalities(): void {
    if (!this.order) return;

    this.municipalities = this.algeriaCommunes
      .filter(commune => commune.wilaya_name_ascii === this.order!.wilaya)
      .map(commune => ({
        value: commune.commune_name_ascii,
        label: this.languageStateService.language() === 'ar'
          ? commune.commune_name
          : commune.commune_name_ascii,
      }))
      .sort((a, b) => a.label.localeCompare(b.label));
  }

  onWilayaChange(): void {
    if (!this.order) return;
    this.order.municipality = '';
    this.updateMunicipalities();
    this.updateAddress();
    this.onShippingTypeChange();
  }

  loadOrder(id: string): void {
    this.isLoading = true;
    this.closeToast();

    this.order = undefined;
    this.originalOrder = undefined;

    this.orderService.getOrderById(id).subscribe({
      next: (data) => {
        this.order = { ...data };
        this.originalOrder = { ...data };
        this.updateAvailableColors();
        this.isLoading = false;
        this.render();
      },
      error: (err) => {
        console.error('Failed to load order by ID:', err);

        this.orderService.getOrders().subscribe({
          next: (orders) => {
            const found = orders.find((o) => o._id === id);
            this.updateAvailableColors();

            if (!found) {
              this.showToast(
                this.languageService.translate('orderNotFound'),
                'error'
              );
              this.order = undefined;
              this.originalOrder = undefined;
            } else {
              this.order = { ...found };
              this.originalOrder = { ...found };
            }

            this.isLoading = false;
            this.render();
          },
          error: (fallbackErr) => {
            console.error('Failed to load orders:', fallbackErr);
            this.showToast(
              this.languageService.translate('orderLoadFailed'),
              'error'
            );
            this.order = undefined;
            this.originalOrder = undefined;
            this.isLoading = false;
            this.render();
          },
        });
      },
    });
  }

  updateStatus(): void {
    if (!this.order?._id) return;

    const price = Number(this.order.price);
    const quantity = Number(this.order.quantity);
    const shippingPrice = Number(this.order.shippingPrice ?? 0);

    if (
      !Number.isFinite(price) ||
      !Number.isFinite(quantity) ||
      !Number.isFinite(shippingPrice) ||
      price < 0 ||
      quantity <= 0 ||
      shippingPrice < 0
    ) {
      this.showToast(
        this.languageService.translate('invalidPriceQuantity'),
        'error'
      );
      return;
    }

    this.order.price = price;
    this.order.quantity = quantity;
    this.order.shippingPrice = shippingPrice;
    this.order.totalPrice = price * quantity + shippingPrice;

    const changes = this.getOrderChanges();

    if (changes.length === 0) {
      this.showToast(
        this.languageService.translate('noChangesToSave'),
        'error'
      );
      return;
    }

    this.showReviewModal = true;
  }

  getOrderChanges(): { field: string; oldValue: string; newValue: string }[] {
    if (!this.order || !this.originalOrder) return [];

    const fields: (keyof Order)[] = [
      'customerName', 'phone', 'address', 'wilaya', 'municipality',
      'shippingType', 'shippingPrice', 'product', 'size', 'color',
      'quantity', 'price', 'totalPrice', 'status', 'source',
    ];

    return fields
      .filter(field => this.order![field] !== this.originalOrder![field])
      .map(field => ({
        field,
        oldValue: String(this.originalOrder![field] ?? '-'),
        newValue: String(this.order![field] ?? '-'),
      }));
  }

  openReview(): void {
    if (!this.order || !this.originalOrder) return;
    this.closeToast();
    this.showReviewModal = true;
  }

  closeReview(): void {
    this.showReviewModal = false;
  }

  confirmSave(): void {
    if (!this.order?._id) return;

    this.isSaving = true;
    this.showReviewModal = false;
    this.closeToast();

    this.orderService.updateOrder(this.order._id, {
      ...this.order,
      address: `${this.order.wilaya} - ${this.order.municipality}`,
      price: Number(this.order.price),
      quantity: Number(this.order.quantity),
      shippingPrice: Number(this.order.shippingPrice ?? 0),
      totalPrice:
        Number(this.order.price) * Number(this.order.quantity) +
        Number(this.order.shippingPrice ?? 0),
    }).subscribe({
      next: (updated) => {
        this.order = { ...updated };
        this.originalOrder = { ...updated };
        this.showToast(this.languageService.translate('orderUpdated'));
        this.isSaving = false;
        this.render();
      },
      error: () => {
        this.showToast(
          this.languageService.translate('orderUpdateFailed'),
          'error'
        );
        this.isSaving = false;
        this.render();
      },
    });
  }

  deleteOrder(): void {
    if (!this.order?._id) return;
    this.closeToast();
    this.showDeleteModal = true;
  }

  confirmDelete(): void {
    if (!this.order?._id) return;

    this.isDeleting = true;
    this.showDeleteModal = false;
    this.closeToast();

    this.orderService.deleteOrder(this.order._id).subscribe({
      next: () => {
        this.isDeleting = false;
        this.router.navigate(['/admin']);
        this.render();
      },
      error: () => {
        this.showToast(
          this.languageService.translate('orderDeleteFailed'),
          'error'
        );
        this.isDeleting = false;
        this.render();
      },
    });
  }

  closeDeleteModal(): void {
    this.showDeleteModal = false;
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
        this.showToast(this.languageService.translate('pdfExported'));
        this.render();
      },
      error: () => {
        this.isExporting = false;
        this.showToast(
          this.languageService.translate('pdfExportFailed'),
          'error'
        );
        this.render();
      },
    });
  }

  private render(): void {
    if (!this.destroyed) {
      this.cdr.markForCheck();
    }
  }

  translateAddress(address: string): string {
    if (!address) return address;
    const parts = address.split(' - ');
    if (parts.length !== 2) return address;

    const wilayaName = parts[0].trim();
    const communeName = parts[1].trim();

    const normalize = (value: string) => value.trim().toLocaleLowerCase();
    const commune = this.algeriaCommunes.find(c =>
      [c.wilaya_name_ascii, c.wilaya_name].some(name => normalize(name) === normalize(wilayaName)) &&
      [c.commune_name_ascii, c.commune_name].some(name => normalize(name) === normalize(communeName))
    );

    if (!commune) return address;

    const lang = this.languageStateService.language();
    return lang === 'ar'
      ? `${commune.wilaya_name} - ${commune.commune_name}`
      : `${commune.wilaya_name_ascii} - ${commune.commune_name_ascii}`;
  }
}