import { Product } from "./models/product";

export const sample_products: Product[] = [
  {
    id: 1,
    title: "Black Hoodie",
    image: "assets/products/hoodie.jpg",
    price: 3500,
    sizes: ["S", "M", "L"],
    description: "Premium oversized hoodie"
  },

  {
    id: 2,
    title: "White T-Shirt",
    image: "assets/products/tshirt.jpg",
    price: 2000,
    sizes: ["M", "L"],
    description: "Soft cotton t-shirt"
  }
];