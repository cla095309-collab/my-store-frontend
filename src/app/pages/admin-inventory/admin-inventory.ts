import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, Inject, OnDestroy, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { InventoryProduct } from '../../models/inventory-product';
import { InventoryService } from '../../services/inventory.service';
import { API_BASE_URL } from '../../config/api-base-url';
import { TranslateService } from '../../services/translate.service';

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
  savingProductId: string | null = null;
  savingImagesProductId: string | null = null;
  deletingProductId: string | null = null;
  toastMessage = '';
  toastType: 'success' | 'error' = 'success';
  selectedImages: File[] = [];
  imagePreviews: string[] = [];
  searchText = '';
  uploadedImageUrls: string[] = [];
  newColors: {
    name: string;
    code: string;
    images: string[];
  }[] = [];
  pendingDeleteProduct: InventoryProduct | null = null;
  colorName = '';
  colorCode = '#000000';
  selectedColorImages: string[] = [];

  editingProductId: string | null = null;

  editingImages: string[] = [];
  newImageFiles: File[] = [];
  newImagePreviews: string[] = [];
  uploadingEditorImages = false;

  editingColors: {
    name: string;
    code: string;
    images: string[];
  }[] = [];

  showCreateForm = false;

  toggleCreateForm(): void {
    this.showCreateForm = !this.showCreateForm;
  }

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
  private toastTimer?: ReturnType<typeof setTimeout>;

  constructor(
    private inventory: InventoryService,
    private cdr: ChangeDetectorRef,
    public translateService: TranslateService,
    @Inject(API_BASE_URL) apiBaseUrl: string
  ) {
    this.backendBase = apiBaseUrl.replace(/\/$/, '');
  }

  ngOnInit(): void {
    this.load();
  }

  ngOnDestroy(): void {
    this.destroyed = true;
    if (this.toastTimer) clearTimeout(this.toastTimer);
    this.subs.unsubscribe();
  }

  /** ✅ helper داخلي للترجمة مع استبدال placeholders */
  private tr(key: string, replacements?: Record<string, string>): string {
    let text = this.translateService.translate(key);
    if (replacements) {
      for (const [k, v] of Object.entries(replacements)) {
        text = text.replace(`{${k}}`, v);
      }
    }
    return text;
  }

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

  getMarketingLink(productId: string, platform: string): string {
    const productUrl = `${window.location.origin}/product/${productId}`;
    return `${productUrl}?utm_source=${platform}`;
  }

  async copyMarketingLink(
    productId: string,
    platform: string
  ): Promise<void> {
    const link = this.getMarketingLink(productId, platform);

    try {
      await navigator.clipboard.writeText(link);
      this.showToast(this.tr('marketingLinkCopied', { platform }));
    } catch {
      this.showToast(this.tr('copyLinkFailed'), 'error');
    }
  }

  load(): void {
    if (this.isLoading) return;

    this.isLoading = true;

    this.subs.add(
      this.inventory.list().subscribe({
        next: (products) => {
          this.products = products;
          this.isLoading = false;
          this.render();
        },
        error: () => {
          this.isLoading = false;
          this.showToast(this.tr('inventoryLoadFailed'), 'error');
        },
      })
    );
  }

  get filteredProducts(): InventoryProduct[] {
    const q = this.searchText.trim().toLowerCase();
    if (!q) return this.products;
    return this.products.filter((p) => p.title.toLowerCase().includes(q));
  }

  removeSelectedImage(index: number): void {
    this.selectedImages.splice(index, 1);
    this.imagePreviews.splice(index, 1);
  }

  uploadSelectedImages(): void {
    if (!this.selectedImages.length || this.uploading) return;

    this.uploading = true;

    this.inventory.uploadImages(this.selectedImages).subscribe({
      next: ({ urls }) => {
        this.uploadedImageUrls = urls;
        this.newImageUrl = urls[0] ?? '';
        this.uploading = false;

        this.showToast(
          this.tr('imagesUploadedCount', { count: String(urls.length) })
        );
      },
      error: () => {
        this.uploading = false;
        this.showToast(this.tr('imagesUploadFailed'), 'error');
      },
    });
  }

  async onPickImage(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement | null;
    const file = input?.files?.[0];

    if (!file || this.uploading) return;

    this.uploading = true;

    this.inventory.uploadImage(file).subscribe({
      next: ({ url }) => {
        this.newImageUrl = url;
        this.uploading = false;
        this.showToast(this.tr('imageUploaded'));
      },
      error: () => {
        this.uploading = false;
        this.showToast(this.tr('imageUploadFailed'), 'error');
      },
    });
  }

  onPickImages(event: Event): void {
    const input = event.target as HTMLInputElement;
    const files = Array.from(input.files ?? []);

    if (!files.length) return;

    this.selectedImages = [...this.selectedImages, ...files];

    files.forEach((file) => {
      const reader = new FileReader();

      reader.onload = () => {
        this.imagePreviews.push(reader.result as string);
        this.render();
      };

      reader.readAsDataURL(file);
    });

    input.value = '';
  }

  resolveImageUrl(url: string): string {
    if (!url) return '';
    if (url.startsWith('http://') || url.startsWith('https://')) return url;
    return `${this.backendBase}${url}`;
  }

  create(): void {
    if (this.creating) return;

    const title = this.newTitle.trim();
    if (!title) {
      this.showToast(this.tr('titleRequired'));
      return;
    }

    const price = Number(this.newPrice);
    const stock = Number(this.newStock);
    if (!Number.isFinite(price) || price < 0) {
      this.showToast(this.tr('priceInvalid'));
      return;
    }
    if (!Number.isFinite(stock) || stock < 0) {
      this.showToast(this.tr('stockInvalid'));
      return;
    }

    if (this.selectedImages.length > 0 && this.uploadedImageUrls.length === 0) {
      this.showToast(this.tr('uploadImagesFirst'));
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
        imageUrl: this.uploadedImageUrls[0] ?? this.newImageUrl.trim(),
        images: this.uploadedImageUrls,
        colors: this.newColors,
        active: this.newActive,
      })
      .subscribe({
        next: () => {
          console.log('product body', {
            title,
            price,
            stock,
            sizes,
            description: this.newDescription.trim(),
            imageUrl: this.uploadedImageUrls[0] ?? this.newImageUrl.trim(),
            images: this.uploadedImageUrls,
            colors: this.newColors,
            active: this.newActive,
          });
          this.creating = false;
          this.showToast(this.tr('productCreated'));
          this.resetForm();
          this.load();
          this.render();
        },
        error: () => {
          this.creating = false;
          this.showToast(this.tr('productCreateFailed'), 'error');
          this.render();
        },
      });
  }

  toggleColorImage(imageUrl: string): void {
    if (this.selectedColorImages.includes(imageUrl)) {
      this.selectedColorImages = this.selectedColorImages.filter(
        (image) => image !== imageUrl
      );
    } else {
      this.selectedColorImages = [...this.selectedColorImages, imageUrl];
    }
  }

  addColor(): void {
    const name = this.colorName.trim();

    if (!name) {
      this.showToast(this.tr('colorNameRequired'));
      return;
    }

    if (!this.uploadedImageUrls.length) {
      this.showToast(this.tr('uploadProductImagesFirst'));
      return;
    }

    if (!this.selectedColorImages.length) {
      this.showToast(this.tr('selectColorImage'));
      return;
    }

    const exists = this.newColors.some(
      (color) => color.name.toLowerCase() === name.toLowerCase()
    );

    if (exists) {
      this.showToast(this.tr('colorAlreadyExists'));
      return;
    }

    this.newColors.push({
      name,
      code: this.colorCode,
      images: [...this.selectedColorImages],
    });

    this.colorName = '';
    this.colorCode = '#000000';
    this.selectedColorImages = [];
  }

  removeColor(index: number): void {
    this.newColors.splice(index, 1);
  }

  toggleImageColorEditor(p: InventoryProduct): void {
    if (this.editingProductId === p._id) {
      this.editingProductId = null;
    } else {
      this.openImageColorEditor(p);
    }
  }

  openImageColorEditor(p: InventoryProduct): void {
    this.editingProductId = p._id;

    this.editingImages = [
      ...(p.images?.length ? p.images : p.imageUrl ? [p.imageUrl] : [])
    ];
    this.editingColors = (p.colors ?? []).map(color => ({
      ...color,
      images: [...color.images]
    }));

    this.newImageFiles = [];
    this.newImagePreviews = [];
  }

  setMainImage(index: number): void {
    if (index <= 0 || index >= this.editingImages.length) return;

    const [image] = this.editingImages.splice(index, 1);
    this.editingImages.unshift(image);
  }

  moveImage(index: number, direction: -1 | 1): void {
    const newIndex = index + direction;

    if (newIndex < 0 || newIndex >= this.editingImages.length) return;

    const [image] = this.editingImages.splice(index, 1);
    this.editingImages.splice(newIndex, 0, image);
  }

  removeImage(index: number): void {
    if (index < 0 || index >= this.editingImages.length) return;

    const image = this.editingImages[index];

    this.editingImages.splice(index, 1);

    this.editingColors.forEach(color => {
      color.images = color.images.filter(url => url !== image);
    });
  }

  onEditorImagesSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const files = Array.from(input.files ?? []);

    if (!files.length) return;

    this.newImageFiles = [...this.newImageFiles, ...files];

    files.forEach(file => {
      const reader = new FileReader();

      reader.onload = () => {
        this.newImagePreviews.push(reader.result as string);
        this.render();
      };

      reader.readAsDataURL(file);
    });

    input.value = '';
  }

  addEditingColor(): void {
    this.editingColors.push({
      name: '',
      code: '#000000',
      images: []
    });
  }

  removeEditingColor(index: number): void {
    if (index < 0 || index >= this.editingColors.length) return;

    this.editingColors.splice(index, 1);
  }

  uploadEditorImages(): void {
    if (!this.newImageFiles.length || this.uploadingEditorImages) return;

    this.uploadingEditorImages = true;

    this.inventory.uploadImages(this.newImageFiles).subscribe({
      next: ({ urls }) => {
        this.editingImages = [...this.editingImages, ...urls];

        this.newImageFiles = [];
        this.newImagePreviews = [];

        this.uploadingEditorImages = false;

        this.showToast(
          this.tr('imagesUploadedCount', { count: String(urls.length) })
        );
      },
      error: () => {
        this.uploadingEditorImages = false;

        this.showToast(this.tr('imagesUploadFailed'), 'error');
      },
    });
  }

  saveImageColorChanges(p: InventoryProduct): void {
    if (
      this.uploadingEditorImages ||
      this.savingImagesProductId === p._id
    ) {
      return;
    }

    const images = [...this.editingImages];

    const colors = this.editingColors.map(color => ({
      ...color,
      images: color.images.filter(image => images.includes(image))
    }));

    this.savingImagesProductId = p._id;

    this.inventory.update(p._id, {
      imageUrl: images[0] ?? '',
      images,
      colors,
      active: p.active
    }).subscribe({
      next: () => {
        p.imageUrl = images[0] ?? '';
        p.images = images;
        p.colors = colors;

        this.savingImagesProductId = null;
        this.showToast(this.tr('imagesColorsSaved'));
      },
      error: () => {
        this.savingImagesProductId = null;
        this.showToast(this.tr('imagesColorsSaveFailed'), 'error');
      }
    });
  }

  save(p: InventoryProduct): void {
    if (this.savingProductId === p._id) return;

    this.savingProductId = p._id;

    this.inventory.update(p._id, {
      title: p.title,
      price: p.price,
      stock: p.stock,
      active: p.active,
      imageUrl: p.imageUrl,
      images: p.images ?? [],
      colors: p.colors ?? [],
      description: p.description,
      sizes: p.sizes,
    }).subscribe({
      next: () => {
        this.savingProductId = null;
        this.showToast(this.tr('productSaved'));
      },
      error: () => {
        this.savingProductId = null;
        this.showToast(this.tr('productSaveFailed'), 'error');
      },
    });
  }

  remove(p: InventoryProduct): void {
    if (this.deletingProductId === p._id) return;

   

    this.deletingProductId = p._id;

    this.inventory.remove(p._id).subscribe({
      next: () => {
        this.pendingDeleteProduct = null;
        this.deletingProductId = null;

        this.products = this.products.filter(
          product => product._id !== p._id
        );

        this.showToast(this.tr('productDeleted'));
      },
      error: () => {
        this.deletingProductId = null;
        this.showToast(this.tr('productDeleteFailed'), 'error');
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

    this.selectedImages = [];
    this.imagePreviews = [];
    this.uploadedImageUrls = [];
    this.newColors = [];
    this.colorName = '';
    this.colorCode = '#000000';
    this.selectedColorImages = [];
  }

  private render(): void {
    if (!this.destroyed) {
      this.cdr.markForCheck();
    }
  }


openDeleteConfirm(p: InventoryProduct): void {
  this.pendingDeleteProduct = p;
}

cancelDelete(): void {
  if (this.deletingProductId) return;

  this.pendingDeleteProduct = null;
}

confirmDelete(): void {
  const product = this.pendingDeleteProduct;

  if (!product || this.deletingProductId) return;

  this.remove(product);
}


}