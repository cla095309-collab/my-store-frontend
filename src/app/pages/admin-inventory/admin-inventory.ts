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
  selectedImages: File[] = [];
imagePreviews: string[] = [];
  searchText = '';
uploadedImageUrls: string[] = [];
newColors: {
  name: string;
  code: string;
  images: string[];
}[] = [];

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
            'Failed to load inventory. Please check the backend connection.';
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


removeSelectedImage(index: number): void {
  this.selectedImages.splice(index, 1);
  this.imagePreviews.splice(index, 1);
}


uploadSelectedImages(): void {
  if (!this.selectedImages.length || this.uploading) return;

  this.uploading = true;
  this.errorMessage = '';
  this.infoMessage = '';

  this.inventory.uploadImages(this.selectedImages).subscribe({
    next: ({ urls }) => {
      this.uploadedImageUrls = urls;
      this.newImageUrl = urls[0] ?? '';
      this.uploading = false;
      this.infoMessage = `${urls.length} images uploaded successfully.`;
      this.render();
    },
    error: () => {
      this.uploading = false;
      this.errorMessage = 'Failed to upload images.';
      this.render();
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

    if (this.selectedImages.length > 0 && this.uploadedImageUrls.length === 0) {
  this.errorMessage = 'Please upload the selected images first.';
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
    this.errorMessage = 'Color name is required.';
    return;
  }

  if (!this.uploadedImageUrls.length) {
    this.errorMessage = 'Upload product images first.';
    return;
  }

  if (!this.selectedColorImages.length) {
    this.errorMessage = 'Select at least one image for this color.';
    return;
  }

  const exists = this.newColors.some(
    (color) => color.name.toLowerCase() === name.toLowerCase()
  );

  if (exists) {
    this.errorMessage = 'This color already exists.';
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
  this.errorMessage = '';
  this.infoMessage = 'Color added.';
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

  // Remove this image from every color that uses it.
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
  this.errorMessage = '';
  this.infoMessage = '';

  this.inventory.uploadImages(this.newImageFiles).subscribe({
    next: ({ urls }) => {
      this.editingImages = [...this.editingImages, ...urls];

      this.newImageFiles = [];
      this.newImagePreviews = [];

      this.uploadingEditorImages = false;
      this.infoMessage = `${urls.length} images uploaded successfully.`;
      this.render();
    },
    error: () => {
      this.uploadingEditorImages = false;
      this.errorMessage = 'Failed to upload images.';
      this.render();
    },
  });
}



saveImageColorChanges(p: InventoryProduct): void {
  if (this.uploadingEditorImages) return;

  const images = [...this.editingImages];

  const colors = this.editingColors.map(color => ({
    ...color,
    images: color.images.filter(image => images.includes(image))
  }));

  this.inventory.update(p._id, {
    imageUrl: images[0] ?? '',
    images,
    colors
  }).subscribe({
    next: () => {
      p.imageUrl = images[0] ?? '';
      p.images = images;
      p.colors = colors;

      this.infoMessage = 'Images and colors saved successfully.';
      this.render();
    },
    error: () => {
      this.errorMessage = 'Failed to save images and colors.';
      this.render();
    }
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
      images: p.images ?? [],
      colors: p.colors ?? [],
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
}
