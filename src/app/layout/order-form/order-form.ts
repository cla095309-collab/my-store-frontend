import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component,Input,SimpleChanges, OnDestroy } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { Order } from '../../models/order';
import { OrderService } from '../../services/order.service';
import { ProductService } from '../../services/product.service';
import { Product } from '../../models/product';
import { SettingsService, StoreSettings } from '../../services/settings.service';
import { TranslateService } from '../../services/translate.service';
import { HttpClient } from '@angular/common/http';
import { LanguageService } from '../../services/language.service';
import { effect } from '@angular/core';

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
  selector: 'app-order-form',
  imports: [CommonModule, FormsModule],
  templateUrl: './order-form.html',
  styleUrl: './order-form.css',
})
export class OrderForm implements OnDestroy {

 @Input() product!: Product;
@Input() selectedSize = '';
@Input() selectedColor = '';
@Input() selectedQuantity = 1;
  isSubmitting = false;
orderSuccess = false;
  order: Order = this.createEmptyOrder();
  selectedCity = '';
  selectedMunicipality = '';
  products: Product[] = [];

  shippingType: 'home' | 'desk' = 'home';
  shippingPrice = 0;


private algeriaCommunes: AlgeriaCommune[] = [];



  showConfirmationModal = false;

  confirmedOrderTotal = 0;

  storeSettings: StoreSettings | null = null;
  // City to Municipalities mapping
  

ngOnChanges(changes: SimpleChanges): void {
  if (changes['product'] && this.product) {
    this.order.product = this.product.title;
    this.order.price = this.product.price;
  }

  if (changes['selectedSize']) {
    this.order.size = this.selectedSize;
  }

  if (changes['selectedQuantity']) {
    this.order.quantity = this.selectedQuantity;
  }

  if (changes['selectedColor']) {
    this.order.color = this.selectedColor;
  }

  this.order.totalPrice =
    this.order.price * (this.order.quantity ?? 1);
}


  municipalities: (string | { value: string; label: string })[] = [];

 algeriaCities: { value: string; label: string }[] = [];
  
  sizes: string[] = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL', '4XL'];
  private destroyed = false;

  constructor(
    private orderService: OrderService,
    private productService: ProductService,
    private settingsService: SettingsService,
    private cdr: ChangeDetectorRef,
    private http: HttpClient,
    
    private languageService: LanguageService,
    public translateService: TranslateService
  ) {
    this.loadProducts();
    this.loadStoreSettings();
    this.loadAlgeriaCommunes();
    effect(() => {
  const lang = this.languageService.language();

  if (this.algeriaCommunes.length > 0) {
    this.loadAlgeriaWilayas();

    if (this.selectedCity) {
      this.municipalities = this.algeriaCommunes
        .filter(commune => commune.wilaya_name_ascii === this.selectedCity)
        .map(commune => ({
          value: commune.commune_name_ascii,
          label: lang === 'ar'
            ? commune.commune_name
            : commune.commune_name_ascii
        }))
        .sort((a, b) => a.label.localeCompare(b.label));
    }
  }
});
  }

  ngOnDestroy(): void {
    this.destroyed = true;
  }


private loadAlgeriaWilayas(): void {
  const wilayas = new Map<string, string>();

  const lang = this.languageService.language();

  this.algeriaCommunes.forEach((commune) => {
    const label = lang === 'ar'
      ? commune.wilaya_name
      : commune.wilaya_name_ascii;

    wilayas.set(commune.wilaya_name_ascii, label);
  });

  this.algeriaCities = Array.from(wilayas, ([value, label]) => ({
    value,
    label
  })).sort((a, b) => a.value.localeCompare(b.value));
}



  loadStoreSettings(): void {
  this.settingsService.getSettings().subscribe({
    next: (response) => {
      this.storeSettings = response.data;
      this.updateShippingPrice();
      this.render();
    },
    error: (error) => {
      console.error('Failed to load store settings:', error);
    }
  });
}

  onCityChange(): void {
  this.selectedMunicipality = '';
  this.order.address = '';
  this.updateShippingPrice();

  const selectedCity = this.selectedCity;
  const lang = this.languageService.language();

  if (selectedCity) {
    this.municipalities = this.algeriaCommunes
      .filter(commune => commune.wilaya_name_ascii === selectedCity)
      .map(commune => ({
        value: commune.commune_name_ascii,
        label: lang === 'ar'
          ? commune.commune_name
          : commune.commune_name_ascii
      }))
      .sort((a, b) => a.label.localeCompare(b.label));
  } else {
    this.municipalities = [];
  }
}

private loadAlgeriaCommunes(): void {
  this.http
    .get<AlgeriaCommune[]>('assets/data/algeria-communes-58-wilayas.json')
    .subscribe({
      next: (data) => {
        this.algeriaCommunes = data;
        this.loadAlgeriaWilayas();
      },
      error: (err) => {
        console.error('Failed to load Algeria communes:', err);
      }
    });
}


onShippingTypeChange(): void {
  this.updateShippingPrice();
}
  onMunicipalityChange() {
    // Combine city and municipality for the full address
    this.order.address = `${this.selectedCity} - ${this.selectedMunicipality}`;
  }

//====================
//close the success modal
//====================
  closeSuccessModal(): void {
  this.orderSuccess = false;
}

submitOrder(form: NgForm) {

  if (form.invalid) {
    form.control.markAllAsTouched();
    return;
  }

  if (!this.selectedCity || !this.selectedMunicipality) {
    alert('Please select both city and municipality');
    return;
  }

  if (this.isSubmitting) {
    return;
  }

  // Calculate products total + shipping
  this.confirmedOrderTotal =
    this.order.price * (this.order.quantity ?? 1) +
    this.shippingPrice;

  // Open confirmation modal
  this.showConfirmationModal = true;

  this.render();
}


confirmOrder(form: NgForm): void {

  if (this.isSubmitting) {
    return;
  }

 this.order.totalPrice = this.confirmedOrderTotal;

this.order.wilaya = this.selectedCity;
this.order.municipality = this.selectedMunicipality;
this.order.shippingType = this.shippingType;
this.order.shippingPrice = this.shippingPrice;
const savedSource = localStorage.getItem('traffic_source');

this.order.source = (
  ['Facebook', 'TikTok', 'Instagram', 'Google', 'YouTube', 'Direct', 'Other']
    .includes(savedSource || '')
    ? savedSource
    : 'Direct'
) as Order['source'];

  this.isSubmitting = true;
  this.showConfirmationModal = false;
  this.orderSuccess = false;

  this.render();

  this.orderService.createOrder(this.order).subscribe({
    next: (response) => {
      console.log('Order created:', response.order);

      this.orderSuccess = true;

      form.resetForm();
      this.selectedCity = '';
      this.selectedMunicipality = '';
      this.municipalities = [];

      this.order = this.createEmptyOrder();

if (this.product) {
  this.order.product = this.product.title;
  this.order.price = this.product.price;
  this.order.quantity = this.selectedQuantity || 1;
  this.order.totalPrice = this.order.price * this.order.quantity;
}

      this.shippingType = 'home';
      this.shippingPrice = 0;
      this.confirmedOrderTotal = 0;

      this.isSubmitting = false;
      this.loadProducts();
      this.render();
    },
    error: (err: any) => {
      console.log(err);

      this.isSubmitting = false;
      this.render();

      alert('Failed to submit order. Please try again.');
    }
  });
}




updateShippingPrice(): void {
  if (!this.storeSettings || !this.selectedCity) {
    this.shippingPrice = 0;
    return;
  }

  const shippingPrices = this.storeSettings.shippingPrices ?? {};
  const selectedWilaya = this.algeriaCommunes.find(
    commune => commune.wilaya_name_ascii === this.selectedCity
  );

  // Settings created by older versions may use accents, different spacing,
  // or the old "El Meniaa" spelling. Keep exact lookup first, then resolve
  // those equivalent keys without changing the value stored for the order.
  const exactPrices = shippingPrices[this.selectedCity];
  const matchingKey = exactPrices
    ? this.selectedCity
    : Object.keys(shippingPrices).find(key =>
        this.normalizeWilayaName(key) === this.normalizeWilayaName(this.selectedCity) ||
        (!!selectedWilaya && key === selectedWilaya.wilaya_code)
      );
  const prices = matchingKey ? shippingPrices[matchingKey] : undefined;

  if (!prices) {
    this.shippingPrice = 0;
    return;
  }

  this.shippingPrice = prices[this.shippingType] ?? 0;
}

private normalizeWilayaName(value: string): string {
  const normalized = value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');

  return ({
    algiers: 'alger',
    elmeniaa: 'elmenia',
    elmeghair: 'elmeghaier'
  } as Record<string, string>)[normalized] ?? normalized;
}
  private loadProducts(): void {
    this.productService.getProducts().subscribe({
      next: (products: Product[]) => {
        this.products = products;

        if (!this.order.product && products.length > 0) {
          this.order.product = products[0].title;
        }

        this.render();
      },
      error: (err: any) => {
        console.log(err);
        this.render();
      },
    });
  }

  onProductChange(): void {
  const selectedProduct = this.products.find(
    product => product.title === this.order.product,
    
  );

  if (selectedProduct) {
    this.order.price = selectedProduct.price;
  }
}

  private createEmptyOrder(): Order {
    return {
      customerName: '',
      phone: '',
      address: '',
      wilaya: '',
      municipality: '',
      shippingType: 'home',
      shippingPrice: 0,
      product: '',
      size: 'M',
      quantity: 1,
      price: 0,
      totalPrice: 0,
      status: 'pending',
      orderDate: new Date(),
    };
  }


get displayedWilaya(): string {
  const lang = this.languageService.language();
  const wilaya = this.selectedCity || this.order.wilaya;

  const commune = this.algeriaCommunes.find(
    c => c.wilaya_name_ascii === wilaya
  );

  if (!commune) return wilaya;

  return lang === 'ar'
    ? commune.wilaya_name
    : commune.wilaya_name_ascii;
}

get displayedMunicipality(): string {
  const lang = this.languageService.language();
  const municipality =
    this.selectedMunicipality || this.order.municipality;

  const commune = this.algeriaCommunes.find(
    c => c.commune_name_ascii === municipality
  );

  if (!commune) return municipality;

  return lang === 'ar'
    ? commune.commune_name
    : commune.commune_name_ascii;
}

get displayedAddress(): string {
  if (this.selectedCity && this.selectedMunicipality) {
    return `${this.displayedWilaya} - ${this.displayedMunicipality}`;
  }

  if (this.order.wilaya && this.order.municipality) {
    return `${this.displayedWilaya} - ${this.displayedMunicipality}`;
  }

  return this.order.address;
}




  private render(): void {
    if (!this.destroyed) {
      this.cdr.markForCheck();
    }
  }



  getMunicipalityValue(municipality: string | { value: string; label: string }): string {
  return typeof municipality === 'string'
    ? municipality
    : municipality.value;
}

getMunicipalityLabel(municipality: string | { value: string; label: string }): string {
  return typeof municipality === 'string'
    ? municipality
    : municipality.label;
}
}
