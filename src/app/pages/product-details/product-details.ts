import { Component, Inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { catchError, of, switchMap } from 'rxjs';
import { TranslateService } from '../../services/translate.service';
import { ProductService } from '../../services/product.service';
import { Product , ProductColor } from '../../models/product';
import { OrderForm } from '../../layout/order-form/order-form';
import { sample_products } from '../../data';
import { API_BASE_URL } from '../../config/api-base-url';

@Component({
  selector: 'app-product-details',
  standalone: true,
  imports: [CommonModule, OrderForm],
  templateUrl: './product-details.html',
  styleUrl: './product-details.css',
})
export class ProductDetails implements OnInit {
  selectedImage = signal('');
  // تحويل المتغيرات إلى Signals
  product = signal<Product | undefined>(undefined);
  loading = signal(true);
  errorMessage = signal('');
  
  showOrderForm = signal(false);
  showSuccessMessage = signal(false);

  selectedColor = signal<ProductColor | null>(null);
  
 selectedSize = signal('');
  
  quantity = signal(1);

  
  
  private readonly backendBase: string;

  constructor(
    private route: ActivatedRoute,
    public translateService: TranslateService,
    private productService: ProductService,
    @Inject(API_BASE_URL) apiBaseUrl: string
  ) {
    this.backendBase = apiBaseUrl.replace(/\/$/, '');
  }

  ngOnInit(): void {
    this.route.paramMap.pipe(
      switchMap(params => {
        const id = params.get('id')!;
        return this.productService.getProductById(id);
      }),
      catchError(() => of(sample_products[0]))
    ).subscribe({
     next: (product) => {
  this.product.set(product);
  this.selectedSize.set(product.sizes?.[0] ?? '');
  const firstColor = product.colors?.[0] ?? null;
  const images = this.getProductImages(product);
  this.selectedImage.set(firstColor?.images?.[0] ?? images[0] ?? '');

  this.loading.set(false);
this.selectedColor.set(firstColor);
},
      error: (err) => {
        console.error('Error fetching product:', err);
        this.loading.set(false);
        this.errorMessage.set('تعذر تحميل المنتج حاليًا.');
      }
    });

    
  }

  resolveImageUrl(product: Product): string {
    const url = product.imageUrl ?? product.image ?? 'assets/products/hoodie.jpg';
    if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('assets/')) return url;
    return `${this.backendBase}${url.startsWith('/') ? url : `/${url}`}`;
  }

  // استخدام .update لتغيير الحالة
  toggleOrderForm() {
    this.showOrderForm.update(val => !val);
  }

 selectColor(color: ProductColor): void {
  this.selectedColor.set(color);

  const colorImages = color.images ?? [];

  if (colorImages.length > 0) {
    this.selectedImage.set(colorImages[0]);
  }
}

  selectSize(size: string) {
    this.selectedSize.set(size);
  }

  increaseQuantity(): void {
  const stock = this.product()?.stock ?? 0;

  this.quantity.update(value =>
    value < stock ? value + 1 : value
  );
} 

isOutOfStock(): boolean {
  return (this.product()?.stock ?? 0) <= 0;
}

  decreaseQuantity() {
    this.quantity.update(val => val > 1 ? val - 1 : 1);
  }

  getProductImages(product: Product): string[] {
  const images = product.images?.length
    ? product.images
    : product.imageUrl
      ? [product.imageUrl]
      : product.image
        ? [product.image]
        : [];

  return images;
}

selectImage(image: string): void {
  this.selectedImage.set(image);
  this.updateSelectedColor(image);
}

selectNextImage(product: Product): void {
  const images = this.getProductImages(product);

  if (images.length <= 1) return;

  const currentIndex = images.indexOf(this.selectedImage());
  const nextIndex = (currentIndex + 1) % images.length;

  this.selectImage(images[nextIndex]);
}

selectPreviousImage(product: Product): void {
  const images = this.getProductImages(product);

  if (images.length <= 1) return;

  const currentIndex = images.indexOf(this.selectedImage());
  const previousIndex =
    (currentIndex - 1 + images.length) % images.length;

  this.selectImage(images[previousIndex]);
}

private updateSelectedColor(image: string): void {
  const colors = this.product()?.colors ?? [];
  const color = colors.find(item => item.images?.includes(image));

  if (color) {
    this.selectedColor.set(color);
  }
}


resolveImagePath(image: string): string {
  if (
    image.startsWith('http://') ||
    image.startsWith('https://') ||
    image.startsWith('assets/')
  ) {
    return image;
  }

  return `${this.backendBase}${image.startsWith('/') ? image : `/${image}`}`;
}

}
