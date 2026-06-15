export type UserRole = 'admin' | 'accountant' | 'cashier' | 'manager';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface Product {
  id: string;
  nameEn: string;
  nameAr: string;
  category: string;
  price: number;
  cost: number;
  stock: number;
  minStock: number;
  barcode: string;
  unit: string;
  imageUrl?: string;
  taxRate: number;
}

export interface Category {
  id: string;
  nameEn: string;
  nameAr: string;
  color?: string;
}

export interface Transaction {
  id: string;
  type: 'sale' | 'purchase' | 'expense';
  amount: number;
  date: string;
  reference: string;
  status: 'paid' | 'unpaid' | 'partial';
}

export interface InvoiceItem {
  productId: string;
  quantity: number;
  price: number;
  total: number;
}

export interface Invoice {
  id: string;
  number: string;
  date: string;
  customerId: string;
  items: InvoiceItem[];
  subtotal: number;
  tax: number;
  total: number;
  status: 'paid' | 'unpaid' | 'partial';
  paymentMethod: string;
}
