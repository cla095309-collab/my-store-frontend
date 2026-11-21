export interface InventoryProduct {
  _id: string;
  title: string;
  price: number;
  sizes: string[];
  description: string;
  imageUrl: string;
  stock: number;
  active: boolean;
  createdAt?: string;
  updatedAt?: string;
}

