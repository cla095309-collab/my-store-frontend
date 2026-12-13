export interface ProductColor {
  name: string;
  code: string;
  images: string[];
}

export interface InventoryProduct {
  _id: string;
  title: string;
  price: number;
  sizes: string[];
  description: string;
  imageUrl: string;
  images?: string[];
  colors?: ProductColor[];
  stock: number;
  active: boolean;
  createdAt?: string;
  updatedAt?: string;
}