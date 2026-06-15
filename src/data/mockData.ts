import { Product, Category, Transaction, Invoice } from '../types';

export const mockCategories: Category[] = [
  { id: '1', nameEn: 'Electronics', nameAr: 'إلكترونيات', color: 'bg-blue-500' },
  { id: '2', nameEn: 'Clothing', nameAr: 'ملابس', color: 'bg-indigo-500' },
  { id: '3', nameEn: 'Food', nameAr: 'مواد غذائية', color: 'bg-emerald-500' },
];

export const mockProducts: Product[] = [
  { id: '101', nameEn: 'Laptop Pro', nameAr: 'لابتوب برو', category: '1', price: 4500, cost: 3800, stock: 15, minStock: 5, barcode: '123456789', unit: 'pcs', taxRate: 15 },
  { id: '102', nameEn: 'Wireless Mouse', nameAr: 'ماوس لاسلكي', category: '1', price: 150, cost: 80, stock: 45, minStock: 10, barcode: '987654321', unit: 'pcs', taxRate: 15 },
  { id: '103', nameEn: 'Cotton T-Shirt', nameAr: 'تيشيرت قطن', category: '2', price: 85, cost: 40, stock: 120, minStock: 20, barcode: '112233445', unit: 'pcs', taxRate: 15 },
  { id: '104', nameEn: 'Olive Oil 1L', nameAr: 'زيت زيتون 1 لتر', category: '3', price: 45, cost: 25, stock: 200, minStock: 50, barcode: '556677889', unit: 'pcs', taxRate: 0 },
];

export const mockTransactions: Transaction[] = [
  { id: 'T1', type: 'sale', amount: 4650, date: new Date().toISOString(), reference: 'INV-1001', status: 'paid' },
  { id: 'T2', type: 'expense', amount: 500, date: new Date().toISOString(), reference: 'EXP-401', status: 'paid' },
  { id: 'T3', type: 'sale', amount: 150, date: new Date(Date.now() - 86400000).toISOString(), reference: 'INV-1000', status: 'paid' },
  { id: 'T4', type: 'purchase', amount: 2500, date: new Date(Date.now() - 86400000 * 2).toISOString(), reference: 'PO-201', status: 'paid' },
];
