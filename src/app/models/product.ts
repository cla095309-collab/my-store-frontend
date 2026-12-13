
export interface ProductColor {
  name: string;
  code: string;
  images: string[];
}

export interface Product {
  id?: number;
  _id?: string;

  title: string;
  price: number;

  imageUrl?: string;
  image?: string;
  images?: string[];

  colors?: ProductColor[];
  sizes: string[];

  description: string;
  stock?: number;
  active?: boolean;
}
