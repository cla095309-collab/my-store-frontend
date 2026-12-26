export interface Order {
  _id?: string;
  customerName: string;
  phone: string;
  address: string;
  wilaya: string;
  municipality: string;
  shippingType: 'home' | 'desk';
  shippingPrice: number;
  product: string;
  size?: string;
  color?: string;
  quantity?: number;
  price: number;
  totalPrice: number;
  status: 'pending' | 'confirmed' |  'delivered' | 'cancelled'| 'completed';
  source?: 'Facebook' | 'TikTok' | 'Instagram' | 'Google' | 'YouTube' | 'Direct' | 'Other';
  orderDate: Date;
  createdAt?: Date;
  updatedAt?: Date;
}
