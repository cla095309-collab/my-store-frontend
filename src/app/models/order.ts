export interface Order {
  _id?: string;
  customerName: string;
  phone: string;
  address: string;
  product: string;
  size?: string;
  color?: string;
  quantity?: number;
  price: number;
  status: 'pending' | 'confirmed' |  'delivered' | 'cancelled'| 'completed';
  orderDate: Date;
  createdAt?: Date;
  updatedAt?: Date;
}
