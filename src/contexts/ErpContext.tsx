import React, { createContext, useContext, useState, useEffect } from 'react';

export interface ItemLocation {
  storeId: string;
  zone: string;
  shelf: string;
  bin: string;
}

export interface OpeningCostEntry {
  id: string;
  itemId: string;
  storeId: string;
  zone: string;
  shelf: string;
  bin: string;
  openingCost: number;
  openingQty: number;
  date: string;
}

export interface Category {
  id: string;
  code: string;
  name: string;
  description?: string;
  defaultLocation?: {
    storeId: string;
    zone: string;
    shelf: string;
    bin: string;
  };
}

export interface InventoryCountItem {
  itemId: string;
  zone: string;
  shelf: string;
  bin: string;
  expectedQty: number;
  countedQty: number;
  avgCost: number;
  reasonId?: string;
}

export interface InventoryCount {
  id: string;
  code: string;
  storeId: string;
  branch?: string;
  date: string;
  startTime?: string;
  endTime?: string;
  status: string; // 'Draft' | 'InProgress' | 'PendingApproval' | 'Approved' | 'Cancelled'
  responsible?: string;
  committee?: string[];
  items: InventoryCountItem[];
  notes?: string;
  approvedBy?: string;
  approvedDate?: string;
  countType?: 'periodic' | 'sudden';
  auditLogs?: Array<{
    user: string;
    action: string;
    date: string;
    time: string;
  }>;
}

export interface Unit {
  id: string;
  code: string;
  name: string;
  category: 'quantity' | 'weight' | 'length' | 'volume';
  isBase: boolean;
  conversionRate: number;
  description?: string;
  linkedLocations?: Array<{
    storeId: string;
    zone: string;
  }>;
}

export interface Item {
  id: string;
  code: string;
  name: string;
  category: string;
  unit: string;
  balance: number;
  reserved: number;
  available: number;
  avgCost: number;
  sellPrice: number;
  status: string;
  barcode: string;
  image?: string;
  notes?: string;
  itemType?: string;
  itemOptions?: string[];
  locations?: ItemLocation[];
  reorderLimit?: number;
  brand?: string;
  supplierId?: string;
}

export interface Store {
  id: string;
  code: string;
  name: string;
  type: string;
  manager: string;
  phone: string;
  email: string;
  address: string;
  notes: string;
  status: string;
}

export interface StockBalance {
  itemId: string;
  storeId: string;
  balance: number;
  reserved: number;
  available: number;
}

export interface TransferItem {
  itemId: string;
  qty: number;
  unit: string;
  notes?: string;
}

export interface StockTransfer {
  id: string;
  code: string;
  date: string;
  fromStoreId: string;
  toStoreId: string;
  status: 'Draft' | 'Pending' | 'Approved' | 'Posted' | 'Cancelled';
  items: TransferItem[];
  notes?: string;
}

export interface StockTransferRequest {
  id: string;
  code: string;
  date: string;
  requestingStoreId: string; // Destination
  supplyingStoreId: string; // Source
  status: 'Draft' | 'Pending' | 'Approved' | 'Rejected' | 'Converted to Transfer';
  items: TransferItem[];
  notes?: string;
}

export interface StockMovement {
  id: string;
  itemId: string;
  storeId: string;
  type: 'IN' | 'OUT' | 'TRANSFER_IN' | 'TRANSFER_OUT';
  qty: number;
  reference: string;
  date: string;
  user?: string;
}

export interface Customer {
  id: string;
  code: string;
  name: string;
  phone: string;
  email: string;
  category: string;
  status: string;
}

export interface Supplier {
  id: string;
  code: string;
  name: string;
  phone: string;
  email: string;
  category: string;
  status: string;
  taxNumber?: string;
  address?: string;
  creditLimit?: number;
  balance?: number;
}

export interface Buyer {
  id: string;
  code: string;
  name: string;
  phone: string;
  email?: string;
  level: string;
  assignedCats: string;
  status: string;
  notes?: string;
}

export interface SalesInvoice {
  id: string;
  number: string;
  date: string;
  customerId: string;
  customerName: string;
  items: Array<{
    itemId: string;
    name: string;
    qty: number;
    price: number;
    total: number;
  }>;
  subtotal: number;
  tax: number;
  total: number;
  status: 'paid' | 'unpaid' | 'partial';
  paymentMethod: string;
}

interface ErpContextType {
  items: Item[];
  stores: Store[];
  stockBalances: StockBalance[];
  setStockBalances: React.Dispatch<React.SetStateAction<StockBalance[]>>;
  transfers: StockTransfer[];
  transferRequests: StockTransferRequest[];
  stockMovements: StockMovement[];
  setStockMovements: React.Dispatch<React.SetStateAction<StockMovement[]>>;
  customers: Customer[];
  suppliers: Supplier[];
  buyers: Buyer[];
  salesInvoices: SalesInvoice[];
  units: Unit[];
  openingCosts: OpeningCostEntry[];
  inventoryCounts: InventoryCount[];
  categories: Category[];
  adjustmentReasons: string[];
  addAdjustmentReason: (reason: string) => void;
  deleteAdjustmentReason: (reason: string) => void;

  // CRUD Items
  addItem: (item: Omit<Item, 'id' | 'balance' | 'reserved' | 'available'>) => void;
  editItem: (id: string, item: Partial<Item>) => void;
  deleteItem: (id: string) => boolean;

  // CRUD Stores
  addStore: (store: Omit<Store, 'id'>) => void;
  editStore: (id: string, store: Partial<Store>) => void;
  deleteStore: (id: string) => { success: boolean; error?: string };

  // CRUD Units
  addUnit: (unit: Omit<Unit, 'id'>) => void;
  editUnit: (id: string, unit: Partial<Unit>) => void;
  deleteUnit: (id: string) => boolean;

  // CRUD Opening Costs
  addOpeningCost: (entry: Omit<OpeningCostEntry, 'id' | 'date'>) => void;
  deleteOpeningCost: (id: string) => void;

  // CRUD Inventory Counts
  addInventoryCount: (count: Omit<InventoryCount, 'id' | 'code' | 'date'>) => void;
  editInventoryCount: (id: string, fields: Partial<InventoryCount>) => void;
  adjustInventoryCount: (id: string, approverName?: string, adjustmentReason?: string) => void;
  deleteInventoryCount: (id: string) => void;

  // CRUD Categories
  addCategory: (cat: Omit<Category, 'id'>) => void;
  editCategory: (id: string, cat: Partial<Category>) => void;
  deleteCategory: (id: string) => boolean;

  // CRUD Suppliers
  addSupplier: (supplier: Omit<Supplier, 'id' | 'balance'>) => void;
  editSupplier: (id: string, supplier: Partial<Supplier>) => void;
  deleteSupplier: (id: string) => boolean;

  // CRUD Buyers
  addBuyer: (buyer: Omit<Buyer, 'id'>) => void;
  editBuyer: (id: string, buyer: Partial<Buyer>) => void;
  deleteBuyer: (id: string) => boolean;

  // CRUD Transfers
  addTransfer: (transfer: Omit<StockTransfer, 'id'>) => void;
  editTransfer: (id: string, transfer: Partial<StockTransfer>) => void;
  postTransfer: (id: string) => void;
  deleteTransfer: (id: string) => void;

  // CRUD Requests
  addTransferRequest: (req: Omit<StockTransferRequest, 'id'>) => void;
  editTransferRequest: (id: string, req: Partial<StockTransferRequest>) => void;
  convertRequestToTransfer: (id: string) => void;
  deleteTransferRequest: (id: string) => void;

  // Register Invoice
  addInvoice: (invoice: Omit<SalesInvoice, 'id'>) => void;

  // Real-time stock computation
  getStockForStore: (storeId: string) => Array<Item & { balanceInStore: number; reservedInStore: number; availableInStore: number }>;
  getItemTotalStock: (itemId: string) => { balance: number; reserved: number; available: number };

  currencyCode: string;
  currencySymbol: string;
  updateCurrency: (currencyName: string) => void;
}

const ErpContext = createContext<ErpContextType | undefined>(undefined);

export function ErpProvider({ children }: { children: React.ReactNode }) {
  // Currency States
  const [currencyCode, setCurrencyCode] = useState(() => localStorage.getItem('default_currency_code') || 'SAR');
  const [currencySymbol, setCurrencySymbol] = useState(() => {
    const code = localStorage.getItem('default_currency_code') || 'SAR';
    switch (code) {
      case 'SAR': return 'ر.س';
      case 'USD': return '$';
      case 'AED': return 'د.إ';
      case 'EGP': return 'ج.م';
      default: return 'ر.س';
    }
  });

  const updateCurrency = (currencyName: string) => {
    const match = currencyName.match(/\(([^)]+)\)/);
    const code = match ? match[1] : 'SAR';
    localStorage.setItem('default_currency', currencyName);
    localStorage.setItem('default_currency_code', code);
    setCurrencyCode(code);

    let symbol = 'ر.س';
    switch (code) {
      case 'SAR': symbol = 'ر.س'; break;
      case 'USD': symbol = '$'; break;
      case 'AED': symbol = 'د.إ'; break;
      case 'EGP': symbol = 'ج.م'; break;
    }
    setCurrencySymbol(symbol);
  };

  // Items State
  const [items, setItems] = useState<Item[]>(() => {
    const saved = localStorage.getItem('erp_items');
    if (saved) return JSON.parse(saved);
    return [
      { id: '1', code: 'ITM-001', name: 'لابتوب ديل', category: 'إلكترونيات', unit: 'قطعة', balance: 50, reserved: 5, available: 45, avgCost: 2500, sellPrice: 3200, status: 'نشط', barcode: '123456789', notes: 'Dell Latitude Core i7', locations: [{ storeId: '1', zone: 'A', shelf: '1', bin: '1' }], reorderLimit: 10, brand: 'ديل', supplierId: '2' },
      { id: '2', code: 'ITM-002', name: 'شاشة سامسونج', category: 'إلكترونيات', unit: 'قطعة', balance: 120, reserved: 20, available: 100, avgCost: 800, sellPrice: 1100, status: 'نشط', barcode: '987654321', notes: 'Samsung Odyssey G5', locations: [{ storeId: '1', zone: 'A', shelf: '1', bin: '2' }], reorderLimit: 15, brand: 'سامسونج', supplierId: '2' },
      { id: '3', code: 'ITM-003', name: 'طابعة اتش بي', category: 'إلكترونيات', unit: 'قطعة', balance: 30, reserved: 0, available: 30, avgCost: 400, sellPrice: 650, status: 'موقوف', barcode: '112233445', notes: 'HP Laser Jet MFP', locations: [{ storeId: '1', zone: 'B', shelf: '2', bin: '3' }], reorderLimit: 5, brand: 'اتش بي', supplierId: '2' },
      { id: '4', code: 'ITM-004', name: 'ورق A4', category: 'قرطاسية', unit: 'كرتونة', balance: 500, reserved: 100, available: 400, avgCost: 15, sellPrice: 25, status: 'نشط', barcode: '556677889', notes: 'Double A 80g', locations: [{ storeId: '1', zone: 'C', shelf: '3', bin: '4' }], reorderLimit: 100, brand: 'دبل أ', supplierId: '1' },
      { id: '5', code: 'ITM-005', name: 'قلم حبر أسود', category: 'قرطاسية', unit: 'علبة', balance: 1000, reserved: 50, available: 950, avgCost: 10, sellPrice: 20, status: 'نشط', barcode: '667788990', notes: 'Class Pen Black 50pcs', locations: [{ storeId: '1', zone: 'C', shelf: '4', bin: '2' }], reorderLimit: 200, brand: 'كلاس', supplierId: '1' },
    ];
  });

  // Stores State
  const [stores, setStores] = useState<Store[]>(() => {
    const saved = localStorage.getItem('erp_stores');
    if (saved) return JSON.parse(saved);
    return [
      { id: '1', code: 'STR-001', name: 'المستودع الرئيسي', type: 'رئيسي', manager: 'أحمد محمود', phone: '0501234567', email: 'main@erp.com', address: 'الرياض - الملز', notes: 'المستودع المركزي للمجموعة', status: 'نشط' },
      { id: '2', code: 'STR-002', name: 'مستودع فرع الرياض', type: 'فرعي', manager: 'محمد الحربي', phone: '0502345678', email: 'riyadh@erp.com', address: 'الرياض - السلي', notes: 'مستودع مخصص لخدمة فروع الوسطى', status: 'نشط' },
      { id: '3', code: 'STR-003', name: 'مستودع فرع جدة', type: 'فرعي', manager: 'خالد الصعيدي', phone: '0503456789', email: 'jeddah@erp.com', address: 'جدة - حي الصفا', notes: 'مستودع مخصص للمنطقة الغربية', status: 'نشط' },
      { id: '4', code: 'STR-004', name: 'مستودع التوالف', type: 'توالف', manager: 'ياسر العتيبي', phone: '0504567890', email: 'damaged@erp.com', address: 'الرياض - العزيزية', notes: 'مخصص للمواد التالفة والمرتجعة', status: 'نشط' },
    ];
  });

  // Stock balances per store
  const [stockBalances, setStockBalances] = useState<StockBalance[]>(() => {
    const saved = localStorage.getItem('erp_balances');
    if (saved) return JSON.parse(saved);
    return [
      // STR-001 (Main)
      { itemId: '1', storeId: '1', balance: 40, reserved: 5, available: 35 },
      { itemId: '2', storeId: '1', balance: 100, reserved: 20, available: 80 },
      { itemId: '3', storeId: '1', balance: 25, reserved: 0, available: 25 },
      { itemId: '4', storeId: '1', balance: 400, reserved: 100, available: 300 },
      { itemId: '5', storeId: '1', balance: 800, reserved: 50, available: 750 },
      // STR-002 (Riyadh)
      { itemId: '1', storeId: '2', balance: 10, reserved: 0, available: 10 },
      { itemId: '2', storeId: '2', balance: 20, reserved: 0, available: 20 },
      { itemId: '3', storeId: '2', balance: 5, reserved: 0, available: 5 },
      { itemId: '4', storeId: '2', balance: 100, reserved: 0, available: 100 },
      { itemId: '5', storeId: '2', balance: 200, reserved: 0, available: 200 },
    ];
  });

  // Transfers
  const [transfers, setTransfers] = useState<StockTransfer[]>(() => {
    const saved = localStorage.getItem('erp_transfers');
    if (saved) return JSON.parse(saved);
    return [
      {
        id: '1',
        code: 'TRF-001',
        date: '2026-06-10',
        fromStoreId: '1',
        toStoreId: '2',
        status: 'Posted',
        items: [
          { itemId: '1', qty: 5, unit: 'قطعة' },
          { itemId: '2', qty: 10, unit: 'قطعة' }
        ],
        notes: 'تم ترحيل وتحويل كميات احتياطية'
      },
      {
        id: '2',
        code: 'TRF-002',
        date: '2026-06-14',
        fromStoreId: '1',
        toStoreId: '3',
        status: 'Draft',
        items: [
          { itemId: '4', qty: 50, unit: 'كرتونة' }
        ],
        notes: 'طلب توريد ورق دبل إي'
      }
    ];
  });

  // Transfer Requests
  const [transferRequests, setTransferRequests] = useState<StockTransferRequest[]>(() => {
    const saved = localStorage.getItem('erp_transfer_requests');
    if (saved) return JSON.parse(saved);
    return [
      {
        id: '1',
        code: 'TRQ-001',
        date: '2026-06-12',
        requestingStoreId: '2',
        supplyingStoreId: '1',
        status: 'Pending',
        items: [{ itemId: '1', qty: 2, unit: 'قطعة' }],
        notes: 'عجز في مخزون عميل فرعي'
      }
    ];
  });

  // Stock movements record
  const [stockMovements, setStockMovements] = useState<StockMovement[]>(() => {
    const saved = localStorage.getItem('erp_movements');
    if (saved) return JSON.parse(saved);
    return [
      { id: '1', itemId: '1', storeId: '1', type: 'OUT', qty: 5, reference: 'TRF-001', date: '2026-06-10', user: 'أحمد محمود' },
      { id: '2', itemId: '1', storeId: '2', type: 'TRANSFER_IN', qty: 5, reference: 'TRF-001', date: '2026-06-10', user: 'محمد الحربي' },
      { id: '3', itemId: '2', storeId: '1', type: 'OUT', qty: 10, reference: 'TRF-001', date: '2026-06-10', user: 'أحمد محمود' },
      { id: '4', itemId: '2', storeId: '2', type: 'TRANSFER_IN', qty: 10, reference: 'TRF-001', date: '2026-06-10', user: 'محمد الحربي' }
    ];
  });

  // Customers
  const [customers, setCustomers] = useState<Customer[]>(() => {
    const genericSaved = localStorage.getItem('generic_page_المبيعات_العملاء') || localStorage.getItem('generic_page_العملاء');
    if (genericSaved) {
      try {
        const parsed = JSON.parse(genericSaved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map((c: any) => ({
            id: c.id,
            code: c.code || '',
            name: c.name || '',
            phone: c.phone || '',
            email: c.email || '',
            category: c.category || 'عميل عام',
            status: c.status || 'نشط'
          }));
        }
      } catch (e) {}
    }
    const saved = localStorage.getItem('erp_customers');
    if (saved) return JSON.parse(saved);
    return [
      { id: '1', code: 'CST-001', name: 'شركة التميمي العالمية', phone: '0555121234', email: 'info@tamimi.com', category: 'عميل مميز', status: 'نشط' },
      { id: '2', code: 'CST-002', name: 'مؤسسة العلي للمقاولات', phone: '0544212134', email: 'contact@alali.com', category: 'عميل جملة', status: 'نشط' },
      { id: '3', code: 'CST-003', name: 'أحمد سعيد المنصوري', phone: '0533314561', email: 'ahmed@gmail.com', category: 'تجزئة', status: 'نشط' },
    ];
  });

  // Suppliers
  const [suppliers, setSuppliers] = useState<Supplier[]>(() => {
    const genericSaved = localStorage.getItem('generic_page_المشتريات_الموردين') || localStorage.getItem('generic_page_الموردين');
    if (genericSaved) {
      try {
        const parsed = JSON.parse(genericSaved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map((s: any) => ({
            id: s.id,
            code: s.code || '',
            name: s.name || '',
            phone: s.phone || '',
            email: s.email || '',
            category: s.category || 'مورد عام',
            status: s.status || 'نشط',
            taxNumber: s.taxNumber || s.tax_number || '',
            address: s.address || '',
            creditLimit: s.creditLimit !== undefined ? Number(s.creditLimit) : (s.limit !== undefined ? parseFloat(String(s.limit).replace(/[^\d.]/g, '')) || 0 : 100000),
            balance: s.balance !== undefined ? Number(String(s.balance).replace(/[^\d.-]/g, '')) || 0 : 0
          }));
        }
      } catch (e) {}
    }
    const saved = localStorage.getItem('erp_suppliers');
    if (saved) return JSON.parse(saved);
    return [
      { id: '1', code: 'SUP-4001', name: 'الشركة المتحدة للمعدات والأجهزة التقنية', phone: '0112345678', email: 'supply@unitedtech.com', category: 'مورد رئيسي', status: 'نشط', taxNumber: '310123456700003', address: 'الرياض - الملز', creditLimit: 250000, balance: 87200 },
      { id: '2', code: 'SUP-4002', name: 'مؤسسة حلول النظم والشبكات والكمبيوتر', phone: '0126754321', email: 'tech@networksol.com.sa', category: 'مورد محلي', status: 'نشط', taxNumber: '310123456700004', address: 'جدة - شارع فلسطين', creditLimit: 150000, balance: 124000 },
      { id: '3', code: 'SUP-4003', name: 'شركة التوريد المتكامل للخدمات والبرمجيات', phone: '0139876543', email: 'info@globalsupply.com', category: 'مورد رئيسي', status: 'نشط', taxNumber: '310123456700005', address: 'الدمام - حي الشاطئ', creditLimit: 500000, balance: 0 },
      { id: '4', code: 'SUP-4004', name: 'مستورد الشرق الإلكتروني للألعاب والقطع التالفة', phone: '0551234987', email: 'east@eastgaming.com', category: 'مورد خارجي', status: 'موقوف مؤقتاً', taxNumber: '310123456700006', address: 'الرياض - حراج الكمبيوتر', creditLimit: 50000, balance: 3100 }
    ];
  });

  // Buyers
  const [buyers, setBuyers] = useState<Buyer[]>(() => {
    const genericSaved = localStorage.getItem('generic_page_المشتريات_مسؤول شراء');
    if (genericSaved) {
      try {
        const parsed = JSON.parse(genericSaved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map((b: any) => ({
            id: b.id,
            code: b.code || '',
            name: b.name || '',
            phone: b.phone || '',
            email: b.email || '',
            level: b.level || 'مفتوح (شراء كلي)',
            assignedCats: b.assignedCats || b.assigned_cats || '',
            status: b.status || 'نشط',
            notes: b.notes || ''
          }));
        }
      } catch (e) {}
    }
    const saved = localStorage.getItem('erp_buyers');
    if (saved) return JSON.parse(saved);
    return [
      { id: '1', code: 'BUY-01', name: 'عبد الرحمن صالح القرني', phone: '0504443322', email: 'al-qarni@nezam.pro', level: 'حتى 100,000 SAR', assignedCats: 'أجهزة كمبيوتر ولابتوبات وشاشات', status: 'نشط', notes: 'مسؤول مشتريات الأجهزة' },
      { id: '2', code: 'BUY-02', name: 'يوسف بن عبد الله الشمري', phone: '0547778899', email: 'y.al-shamri@nezam.pro', level: 'مفتوح (شراء كلي)', assignedCats: 'سيرفرات وحزم حلول سحابية متكاملة', status: 'نشط', notes: 'مدير المشتريات العامة والحلول الكبرى' },
      { id: '3', code: 'BUY-03', name: 'فهد سيف السهلي', phone: '0568881122', email: 'f.al-sahli@nezam.pro', level: 'حتى 30,000 SAR', assignedCats: 'أكسسوارات وقطع ملحقة وقطع غيار', status: 'نشط', notes: 'مساعد شراء مستلزمات طرفية وقطع غيار' }
    ];
  });

  // Sales Invoices
  const [salesInvoices, setSalesInvoices] = useState<SalesInvoice[]>(() => {
    const saved = localStorage.getItem('erp_sales_invoices');
    if (saved) return JSON.parse(saved);
    return [
      {
        id: '1',
        number: 'INV-1001',
        date: '2026-06-14',
        customerId: '1',
        customerName: 'شركة التميمي العالمية',
        items: [
          { itemId: '1', name: 'لابتوب ديل', qty: 1, price: 3200, total: 3200 }
        ],
        subtotal: 3200,
        tax: 480,
        total: 3680,
        status: 'paid',
        paymentMethod: 'Cash'
      }
    ];
  });

  // Sync state to localstorage
  useEffect(() => {
    localStorage.setItem('erp_items', JSON.stringify(items));
  }, [items]);

  useEffect(() => {
    localStorage.setItem('erp_stores', JSON.stringify(stores));
  }, [stores]);

  useEffect(() => {
    localStorage.setItem('erp_balances', JSON.stringify(stockBalances));
  }, [stockBalances]);

  useEffect(() => {
    localStorage.setItem('erp_transfers', JSON.stringify(transfers));
  }, [transfers]);

  useEffect(() => {
    localStorage.setItem('erp_transfer_requests', JSON.stringify(transferRequests));
  }, [transferRequests]);

  useEffect(() => {
    localStorage.setItem('erp_movements', JSON.stringify(stockMovements));
  }, [stockMovements]);

  useEffect(() => {
    localStorage.setItem('erp_customers', JSON.stringify(customers));
  }, [customers]);

  useEffect(() => {
    localStorage.setItem('erp_suppliers', JSON.stringify(suppliers));
  }, [suppliers]);

  useEffect(() => {
    localStorage.setItem('erp_buyers', JSON.stringify(buyers));
  }, [buyers]);

  useEffect(() => {
    localStorage.setItem('erp_sales_invoices', JSON.stringify(salesInvoices));
  }, [salesInvoices]);

  // Listen for erp-sync custom event or storage updates to keep customers/suppliers in sync
  useEffect(() => {
    const handleSync = () => {
      // Sync customers
      const genericCust = localStorage.getItem('generic_page_المبيعات_العملاء') || localStorage.getItem('generic_page_العملاء');
      if (genericCust) {
        try {
          const parsed = JSON.parse(genericCust);
          if (Array.isArray(parsed)) {
            setCustomers(parsed.map((c: any) => ({
              id: c.id,
              code: c.code || '',
              name: c.name || '',
              phone: c.phone || '',
              email: c.email || '',
              category: c.category || 'عميل عام',
              status: c.status || 'نشط'
            })));
          }
        } catch (e) {}
      }
      // Sync suppliers
      const genericSupp = localStorage.getItem('generic_page_المشتريات_الموردين') || localStorage.getItem('generic_page_الموردين');
      if (genericSupp) {
        try {
          const parsed = JSON.parse(genericSupp);
          if (Array.isArray(parsed)) {
            setSuppliers(parsed.map((s: any) => ({
              id: s.id,
              code: s.code || '',
              name: s.name || '',
              phone: s.phone || '',
              email: s.email || '',
              category: s.category || 'مورد عام',
              status: s.status || 'نشط',
              taxNumber: s.taxNumber || s.tax_number || '',
              address: s.address || '',
              creditLimit: s.creditLimit !== undefined ? Number(s.creditLimit) : (s.limit !== undefined ? parseFloat(String(s.limit).replace(/[^\d.]/g, '')) || 0 : 100000),
              balance: s.balance !== undefined ? Number(String(s.balance).replace(/[^\d.-]/g, '')) || 0 : 0
            })));
          }
        } catch (e) {}
      }
      // Sync buyers
      const genericBuyers = localStorage.getItem('generic_page_المشتريات_مسؤول شراء');
      if (genericBuyers) {
        try {
          const parsed = JSON.parse(genericBuyers);
          if (Array.isArray(parsed)) {
            setBuyers(parsed.map((b: any) => ({
              id: b.id,
              code: b.code || '',
              name: b.name || '',
              phone: b.phone || '',
              email: b.email || '',
              level: b.level || 'مفتوح (شراء كلي)',
              assignedCats: b.assignedCats || b.assigned_cats || '',
              status: b.status || 'نشط',
              notes: b.notes || ''
            })));
          }
        } catch (e) {}
      }
    };
    window.addEventListener('erp-sync', handleSync);
    window.addEventListener('storage', handleSync);
    return () => {
      window.removeEventListener('erp-sync', handleSync);
      window.removeEventListener('storage', handleSync);
    };
  }, []);

  const [units, setUnits] = useState<Unit[]>(() => {
    const saved = localStorage.getItem('erp_units');
    if (saved) return JSON.parse(saved);
    return [
      { id: '1', code: 'PCS', name: 'قطعة/حبة', category: 'quantity', isBase: true, conversionRate: 1, description: 'وحدة القياس الافتراضية المفردة' },
      { id: '2', code: 'CTN', name: 'كرتونة', category: 'quantity', isBase: false, conversionRate: 12, description: 'كرتونة تحتوي على 12 قطعة', linkedLocations: [{ storeId: '1', zone: 'C' }] },
      { id: '3', code: 'BOX', name: 'علبة', category: 'quantity', isBase: false, conversionRate: 6, description: 'علبة تحتوي على 6 قطع', linkedLocations: [{ storeId: '1', zone: 'B' }] },
      { id: '4', code: 'KG', name: 'كيلو جرام', category: 'weight', isBase: true, conversionRate: 1, description: 'وحدة قياس الوزن الأساسية' },
      { id: '5', code: 'MTR', name: 'متر', category: 'length', isBase: true, conversionRate: 1, description: 'وحدة قياس الطول الأساسية' }
    ];
  });

  useEffect(() => {
    localStorage.setItem('erp_units', JSON.stringify(units));
  }, [units]);

  const [openingCosts, setOpeningCosts] = useState<OpeningCostEntry[]>(() => {
    const saved = localStorage.getItem('erp_opening_costs');
    if (saved) return JSON.parse(saved);
    return [
      { id: '1', itemId: '1', storeId: '1', zone: 'A', shelf: '1', bin: '1', openingCost: 2500, openingQty: 40, date: '2026-06-01' },
      { id: '2', itemId: '2', storeId: '1', zone: 'A', shelf: '1', bin: '2', openingCost: 800, openingQty: 100, date: '2026-06-02' },
      { id: '3', itemId: '3', storeId: '1', zone: 'B', shelf: '2', bin: '3', openingCost: 400, openingQty: 25, date: '2026-06-03' },
      { id: '4', itemId: '4', storeId: '1', zone: 'C', shelf: '3', bin: '4', openingCost: 15, openingQty: 400, date: '2026-06-04' },
      { id: '5', itemId: '5', storeId: '1', zone: 'C', shelf: '4', bin: '2', openingCost: 10, openingQty: 800, date: '2026-06-05' }
    ];
  });

  useEffect(() => {
    localStorage.setItem('erp_opening_costs', JSON.stringify(openingCosts));
  }, [openingCosts]);

  const [inventoryCounts, setInventoryCounts] = useState<InventoryCount[]>(() => {
    const saved = localStorage.getItem('erp_inventory_counts');
    if (saved) return JSON.parse(saved);
    return [
      {
        id: '1',
        code: 'CNT-001',
        storeId: '1',
        branch: 'فرع الرياض الرئيسي',
        date: '2026-06-12',
        startTime: '09:00',
        endTime: '14:30',
        status: 'Approved',
        responsible: 'أحمد محمود',
        committee: ['أحمد محمود', 'خالد الصعيدي'],
        notes: 'جرد ربع سنوي لقسم الإلكترونيات',
        countType: 'periodic',
        items: [
          { itemId: '1', zone: 'A', shelf: '1', bin: '1', expectedQty: 40, countedQty: 38, avgCost: 2500, reasonId: 'تلف' },
          { itemId: '2', zone: 'A', shelf: '1', bin: '2', expectedQty: 100, countedQty: 100, avgCost: 800 }
        ],
        approvedBy: 'المدير العام (Admin)',
        approvedDate: '2026-06-12',
        auditLogs: [
          { user: 'أحمد محمود', action: 'بدء الجرد الفعلي للموقع', date: '2026-06-12', time: '09:00' },
          { user: 'أحمد محمود', action: 'إنهاء إدخال الكميات الفعلية وتجهيز المطابقة', date: '2026-06-12', time: '14:15' },
          { user: 'المدير العام (Admin)', action: 'اعتماد الجرد وتسوية الفروقات (السبب: تلف بعض الوحدات)', date: '2026-06-12', time: '14:30' }
        ]
      },
      {
        id: '2',
        code: 'CNT-002',
        storeId: '1',
        branch: 'فرع الرياض الرئيسي',
        date: '2026-06-15',
        startTime: '08:30',
        endTime: '11:00',
        status: 'Draft',
        responsible: 'محمد الحربي',
        committee: ['محمد الحربي', 'سارة الشمري'],
        notes: 'جرد دوري للأصناف الراكدة',
        countType: 'periodic',
        items: [
          { itemId: '3', zone: 'B', shelf: '2', bin: '3', expectedQty: 25, countedQty: 25, avgCost: 400 },
          { itemId: '4', zone: 'C', shelf: '3', bin: '4', expectedQty: 400, countedQty: 405, avgCost: 15, reasonId: 'زيادة جرد' }
        ],
        auditLogs: [
          { user: 'محمد الحربي', action: 'إنشاء محضر الجرد وحفظ كمسودة أولية', date: '2026-06-15', time: '08:30' }
        ]
      }
    ];
  });

  useEffect(() => {
    localStorage.setItem('erp_inventory_counts', JSON.stringify(inventoryCounts));
  }, [inventoryCounts]);

  const [adjustmentReasons, setAdjustmentReasons] = useState<string[]>(() => {
    const saved = localStorage.getItem('erp_adjustment_reasons');
    if (saved) return JSON.parse(saved);
    return ['خطأ بيع', 'خطأ شراء', 'تلف', 'فقد', 'كسر', 'سرقة', 'تحويل خاطئ', 'زيادة جرد', 'أخرى'];
  });

  useEffect(() => {
    localStorage.setItem('erp_adjustment_reasons', JSON.stringify(adjustmentReasons));
  }, [adjustmentReasons]);

  const addAdjustmentReason = (reason: string) => {
    const trimmed = reason.trim();
    if (!trimmed) return;
    if (adjustmentReasons.includes(trimmed)) return;
    setAdjustmentReasons(prev => [...prev, trimmed]);
  };

  const deleteAdjustmentReason = (reason: string) => {
    setAdjustmentReasons(prev => prev.filter(r => r !== reason));
  };

  const [categories, setCategories] = useState<Category[]>(() => {
    const saved = localStorage.getItem('erp_categories');
    if (saved) return JSON.parse(saved);
    return [
      { id: '1', code: 'CAT-001', name: 'إلكترونيات', description: 'الأجهزة والمستلزمات الإلكترونية', defaultLocation: { storeId: '1', zone: 'A', shelf: '1', bin: '1' } },
      { id: '2', code: 'CAT-002', name: 'قرطاسية', description: 'المستلزمات المكتبية والأوراق والكتب', defaultLocation: { storeId: '1', zone: 'C', shelf: '3', bin: '4' } }
    ];
  });

  useEffect(() => {
    localStorage.setItem('erp_categories', JSON.stringify(categories));
  }, [categories]);

  // Track aggregates automatically to synchronize main items table
  useEffect(() => {
    setItems(prevItems => {
      let changed = false;
      const updated = prevItems.map(itm => {
        const matchingBalances = stockBalances.filter(b => b.itemId === itm.id);
        const sumBal = matchingBalances.reduce((s, b) => s + b.balance, 0);
        const sumRes = matchingBalances.reduce((s, b) => s + b.reserved, 0);
        const sumAvail = sumBal - sumRes;

        if (itm.balance !== sumBal || itm.reserved !== sumRes || itm.available !== sumAvail) {
          changed = true;
          return {
            ...itm,
            balance: sumBal,
            reserved: sumRes,
            available: sumAvail
          };
        }
        return itm;
      });
      return changed ? updated : prevItems;
    });
  }, [stockBalances]);

  // CRUD Items
  const addItem = (itemData: Omit<Item, 'id' | 'balance' | 'reserved' | 'available'>) => {
    const newId = Date.now().toString();
    const newItem: Item = {
      ...itemData,
      id: newId,
      balance: 0,
      reserved: 0,
      available: 0
    };
    setItems(prev => [newItem, ...prev]);

    // Seed stock balances for this item as 0 across all existing stores
    const initialBals = stores.map(store => ({
      itemId: newId,
      storeId: store.id,
      balance: 0,
      reserved: 0,
      available: 0
    }));
    setStockBalances(prev => [...prev, ...initialBals]);
  };

  const editItem = (id: string, updatedFields: Partial<Item>) => {
    setItems(prev => prev.map(itm => itm.id === id ? { ...itm, ...updatedFields } : itm));
  };

  const deleteItem = (id: string): boolean => {
    // Check if item has non-zero stock in any warehouse
    const positiveStocks = stockBalances.filter(b => b.itemId === id && b.balance > 0);
    if (positiveStocks.length > 0) {
      alert('لا يمكن حذف الصنف لأن لديه رصيد مخزني متاح في واحد أو أكثر من المخازن! يرجى تصفية الكميات أولاً.');
      return false;
    }
    setItems(prev => prev.filter(itm => itm.id !== id));
    setStockBalances(prev => prev.filter(b => b.itemId !== id));
    return true;
  };

  // CRUD Stores
  const addStore = (storeData: Omit<Store, 'id'>) => {
    const newId = Date.now().toString();
    const newStore: Store = {
      ...storeData,
      id: newId
    };
    setStores(prev => [...prev, newStore]);

    // Seed stock balances to 0 for all items in the new store
    const initialBals = items.map(itm => ({
      itemId: itm.id,
      storeId: newId,
      balance: 0,
      reserved: 0,
      available: 0
    }));
    setStockBalances(prev => [...prev, ...initialBals]);
  };

  const editStore = (id: string, updatedFields: Partial<Store>) => {
    setStores(prev => prev.map(s => s.id === id ? { ...s, ...updatedFields } : s));
  };

  const deleteStore = (id: string): { success: boolean; error?: string } => {
    // Check if store has any items with balance > 0
    const storedStocks = stockBalances.filter(b => b.storeId === id && b.balance > 0);
    if (storedStocks.length > 0) {
      return {
        success: false,
        error: 'لا يمكن حذف هذا المخزن لأنه يحتوي على أرصدة أصناف نشطة! يمكنك تغيير حالة المخزن إلى غير نشط بدلاً من ذلك.'
      };
    }
    setStores(prev => prev.filter(s => s.id !== id));
    setStockBalances(prev => prev.filter(b => b.storeId !== id));
    return { success: true };
  };

  // CRUD Units
  const addUnit = (unitData: Omit<Unit, 'id'>) => {
    const newId = Date.now().toString();
    const newUnit: Unit = {
      ...unitData,
      id: newId
    };
    setUnits(prev => [...prev, newUnit]);
  };

  const editUnit = (id: string, updatedFields: Partial<Unit>) => {
    setUnits(prev => prev.map(u => u.id === id ? { ...u, ...updatedFields } : u));
  };

  const deleteUnit = (id: string): boolean => {
    setUnits(prev => prev.filter(u => u.id !== id));
    return true;
  };

  // CRUD Opening Costs
  const addOpeningCost = (entryData: Omit<OpeningCostEntry, 'id' | 'date'>) => {
    const newId = Date.now().toString();
    const newEntry: OpeningCostEntry = {
      ...entryData,
      id: newId,
      date: new Date().toISOString().split('T')[0]
    };
    setOpeningCosts(prev => [newEntry, ...prev]);

    // Update item average cost and locations
    setItems(prevItems => prevItems.map(itm => {
      if (itm.id === entryData.itemId) {
        const locExists = itm.locations?.some(l => 
          l.storeId === entryData.storeId && 
          l.zone === entryData.zone && 
          l.shelf === entryData.shelf && 
          l.bin === entryData.bin
        );
        const updatedLocs = locExists 
          ? (itm.locations || []) 
          : [...(itm.locations || []), { 
              storeId: entryData.storeId, 
              zone: entryData.zone, 
              shelf: entryData.shelf, 
              bin: entryData.bin 
            }];

        return {
          ...itm,
          avgCost: entryData.openingCost,
          locations: updatedLocs
        };
      }
      return itm;
    }));

    // Update stock balance
    setStockBalances(prev => {
      const exists = prev.some(b => b.itemId === entryData.itemId && b.storeId === entryData.storeId);
      if (exists) {
        return prev.map(b => 
          (b.itemId === entryData.itemId && b.storeId === entryData.storeId)
            ? { ...b, balance: entryData.openingQty, available: entryData.openingQty - b.reserved }
            : b
        );
      } else {
        return [...prev, {
          itemId: entryData.itemId,
          storeId: entryData.storeId,
          balance: entryData.openingQty,
          reserved: 0,
          available: entryData.openingQty
        }];
      }
    });
  };

  const deleteOpeningCost = (id: string) => {
    const entry = openingCosts.find(e => e.id === id);
    if (!entry) return;

    setOpeningCosts(prev => prev.filter(e => e.id !== id));

    // Reset stock balance to 0 (or adjust)
    setStockBalances(prev => prev.map(b => 
      (b.itemId === entry.itemId && b.storeId === entry.storeId)
        ? { ...b, balance: 0, available: 0 - b.reserved }
        : b
    ));
  };

  // CRUD Inventory Counts
  const addInventoryCount = (countData: Omit<InventoryCount, 'id' | 'code' | 'date'>) => {
    const newId = Date.now().toString();
    const newCode = `CNT-${(inventoryCounts.length + 1).toString().padStart(3, '0')}`;
    
    const initialLog = {
      user: countData.responsible || 'مسؤول الجرد',
      action: 'إنشاء محضر الجرد المخزني وحفظه كمسودة',
      date: new Date().toISOString().split('T')[0],
      time: new Date().toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' })
    };

    const newCount: InventoryCount = {
      ...countData,
      id: newId,
      code: newCode,
      date: new Date().toISOString().split('T')[0],
      status: countData.status || 'Draft',
      auditLogs: [initialLog]
    };
    setInventoryCounts(prev => [newCount, ...prev]);
  };

  const editInventoryCount = (id: string, updatedFields: Partial<InventoryCount>) => {
    setInventoryCounts(prev => prev.map(c => {
      if (c.id === id) {
        const nextLogs = c.auditLogs || [];
        const logMsg = updatedFields.status && updatedFields.status !== c.status 
          ? `تغيير حالة الجرد إلى: ${updatedFields.status}`
          : `تعديل محتويات وتفاصيل محضر الجرد`;
        
        const newLog = {
          user: updatedFields.responsible || c.responsible || 'مسؤول النظام',
          action: logMsg,
          date: new Date().toISOString().split('T')[0],
          time: new Date().toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' })
        };

        return {
          ...c,
          ...updatedFields,
          auditLogs: [...nextLogs, newLog]
        };
      }
      return c;
    }));
  };

  const adjustInventoryCount = (id: string, approverName?: string, adjustmentReason?: string) => {
    const count = inventoryCounts.find(c => c.id === id);
    if (!count || count.status === 'Approved' || count.status === 'Adjusted') return;

    const approver = approverName || 'مسؤول النظام';
    const reasonText = adjustmentReason || 'تسوية جرد مخزني';

    // 1. Update stock balances
    setStockBalances(prevBals => {
      const copy = [...prevBals];
      count.items.forEach(item => {
        const idx = copy.findIndex(b => b.itemId === item.itemId && b.storeId === count.storeId);
        const counted = item.countedQty;

        if (idx > -1) {
          copy[idx] = {
            ...copy[idx],
            balance: counted,
            available: counted - copy[idx].reserved
          };
        } else {
          copy.push({
            itemId: item.itemId,
            storeId: count.storeId,
            balance: counted,
            reserved: 0,
            available: counted
          });
        }
      });
      return copy;
    });

    // 2. Add stock movements
    const movementsToAdd: StockMovement[] = [];
    let netDeficitValue = 0;
    let netSurplusValue = 0;

    count.items.forEach((item, idx) => {
      const diff = item.countedQty - item.expectedQty;
      const diffVal = diff * item.avgCost;
      
      if (diff < 0) {
        netDeficitValue += Math.abs(diffVal);
      } else if (diff > 0) {
        netSurplusValue += diffVal;
      }

      if (diff !== 0) {
        movementsToAdd.push({
          id: `MOV-CNT-${Date.now()}-${idx}`,
          itemId: item.itemId,
          storeId: count.storeId,
          type: diff > 0 ? 'IN' : 'OUT',
          qty: Math.abs(diff),
          reference: count.code,
          date: new Date().toISOString().split('T')[0],
          user: approver
        });
      }

      // Ensure item location coordinates are updated/linked if specified
      if (item.zone || item.shelf || item.bin) {
        setItems(prevItems => prevItems.map(itm => {
          if (itm.id === item.itemId) {
            const locExists = itm.locations?.some(l => 
              l.storeId === count.storeId && 
              l.zone === item.zone && 
              l.shelf === item.shelf && 
              l.bin === item.bin
            );
            const updatedLocs = locExists 
              ? (itm.locations || []) 
              : [...(itm.locations || []), { 
                  storeId: count.storeId, 
                  zone: item.zone, 
                  shelf: item.shelf, 
                  bin: item.bin 
                }];
            
            return {
              ...itm,
              avgCost: item.avgCost > 0 ? item.avgCost : itm.avgCost,
              locations: updatedLocs
            };
          }
          return itm;
        }));
      }
    });

    if (movementsToAdd.length > 0) {
      setStockMovements(prev => [...movementsToAdd, ...prev]);
    }

    // 3. Post Accounting Journal Entry to LocalStorage ('generic_page_قيد اليومية')
    const totalDiffValue = netSurplusValue - netDeficitValue;
    if (totalDiffValue !== 0) {
      const jvKey = 'generic_page_قيد اليومية';
      const savedJvs = localStorage.getItem(jvKey);
      let jvsList = savedJvs ? JSON.parse(savedJvs) : [
        { id: '1', entry_id: 'JV-2026-0089', ref_no: 'REF-8877', date: '2026-06-10', description: 'إثبات مصروف الإيجار السنوي الدوري لفرع جدة لشهر يونيو واستحقاقه للمستلِم المالي', value: `18,000 ${currencyCode}`, status: 'معتمد ومرحل بالدفاتر التاريخية' }
      ];

      const jvId = `JV-CNT-${count.code}`;
      
      const newJv = {
        id: `jv-${Date.now()}`,
        entry_id: jvId,
        ref_no: count.code,
        date: new Date().toISOString().split('T')[0],
        description: `تسوية جرد ${count.countType === 'sudden' ? 'مفاجئ' : 'دوري'} برقم ${count.code}. عجز بقيمة: ${netDeficitValue.toLocaleString()} ${currencySymbol} (مدين: مصروف فروقات جرد، دائن: المخزون)، زيادة بقيمة: ${netSurplusValue.toLocaleString()} ${currencySymbol} (مدين: حساب المخزون، دائن: أرباح فروقات الجرد) - السبب: ${reasonText}`,
        value: `${Math.abs(totalDiffValue).toLocaleString()} ${currencyCode}`,
        status: 'معتمد ومرحل بالدفاتر التاريخية'
      };

      jvsList = [newJv, ...jvsList];
      localStorage.setItem(jvKey, JSON.stringify(jvsList));
    }

    // 4. Mark the sheet as Approved and log it
    setInventoryCounts(prev => prev.map(c => {
      if (c.id === id) {
        const nextLogs = c.auditLogs || [];
        const newLog = {
          user: approver,
          action: `اعتماد الجرد وتسوية الفروقات مخزنياً ومالياً (السبب: ${reasonText})`,
          date: new Date().toISOString().split('T')[0],
          time: new Date().toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' })
        };
        
        return { 
          ...c, 
          status: 'Approved',
          approvedBy: approver,
          approvedDate: new Date().toISOString().split('T')[0],
          auditLogs: [...nextLogs, newLog]
        };
      }
      return c;
    }));
  };

  const deleteInventoryCount = (id: string) => {
    const count = inventoryCounts.find(c => c.id === id);
    if (count && (count.status === 'Approved' || count.status === 'Adjusted')) {
      alert('لا يمكن حذف محضر جرد معتمد!');
      return;
    }
    setInventoryCounts(prev => prev.filter(c => c.id !== id));
  };

  // CRUD Categories
  const addCategory = (catData: Omit<Category, 'id'>) => {
    const newId = Date.now().toString();
    const newCat: Category = {
      ...catData,
      id: newId
    };
    setCategories(prev => [...prev, newCat]);
  };

  const editCategory = (id: string, updatedFields: Partial<Category>) => {
    setCategories(prev => prev.map(c => c.id === id ? { ...c, ...updatedFields } : c));
  };

  const deleteCategory = (id: string): boolean => {
    const cat = categories.find(c => c.id === id);
    if (!cat) return false;
    
    // Check if any items belong to this category
    const hasItems = items.some(itm => itm.category === cat.name || itm.category === cat.id);
    if (hasItems) {
      alert('لا يمكن حذف هذا التصنيف لوجود أصناف مرتبطة به حالياً!');
      return false;
    }
    
    setCategories(prev => prev.filter(c => c.id !== id));
    return true;
  };

  // CRUD Suppliers
  const addSupplier = (supplierData: Omit<Supplier, 'id' | 'balance'>) => {
    const newId = Date.now().toString();
    const newSupplier: Supplier = {
      ...supplierData,
      id: newId,
      balance: 0
    };
    setSuppliers(prev => {
      const next = [newSupplier, ...prev];
      const genericData = next.map(s => ({
        id: s.id,
        code: s.code,
        name: s.name,
        phone: s.phone,
        limit: s.creditLimit !== undefined ? `${s.creditLimit.toLocaleString()} SAR` : '0 SAR',
        balance: `${(s.balance || 0).toLocaleString()} SAR`,
        status: s.status,
        taxNumber: s.taxNumber,
        address: s.address,
        category: s.category,
        email: s.email
      }));
      localStorage.setItem('generic_page_المشتريات_الموردين', JSON.stringify(genericData));
      localStorage.setItem('generic_page_الموردين', JSON.stringify(genericData));
      return next;
    });
    window.dispatchEvent(new Event('erp-sync'));
  };

  const editSupplier = (id: string, updatedFields: Partial<Supplier>) => {
    setSuppliers(prev => {
      const next = prev.map(s => s.id === id ? { ...s, ...updatedFields } : s);
      const genericData = next.map(s => ({
        id: s.id,
        code: s.code,
        name: s.name,
        phone: s.phone,
        limit: s.creditLimit !== undefined ? `${s.creditLimit.toLocaleString()} SAR` : '0 SAR',
        balance: `${(s.balance || 0).toLocaleString()} SAR`,
        status: s.status,
        taxNumber: s.taxNumber,
        address: s.address,
        category: s.category,
        email: s.email
      }));
      localStorage.setItem('generic_page_المشتريات_الموردين', JSON.stringify(genericData));
      localStorage.setItem('generic_page_الموردين', JSON.stringify(genericData));
      return next;
    });
    window.dispatchEvent(new Event('erp-sync'));
  };

  const deleteSupplier = (id: string): boolean => {
    let succeeded = false;
    setSuppliers(prev => {
      const exists = prev.some(s => s.id === id);
      if (!exists) return prev;
      const next = prev.filter(s => s.id !== id);
      succeeded = true;
      const genericData = next.map(s => ({
        id: s.id,
        code: s.code,
        name: s.name,
        phone: s.phone,
        limit: s.creditLimit !== undefined ? `${s.creditLimit.toLocaleString()} SAR` : '0 SAR',
        balance: `${(s.balance || 0).toLocaleString()} SAR`,
        status: s.status,
        taxNumber: s.taxNumber,
        address: s.address,
        category: s.category,
        email: s.email
      }));
      localStorage.setItem('generic_page_المشتريات_الموردين', JSON.stringify(genericData));
      localStorage.setItem('generic_page_الموردين', JSON.stringify(genericData));
      return next;
    });
    window.dispatchEvent(new Event('erp-sync'));
    return succeeded;
  };

  // CRUD Buyers
  const addBuyer = (buyerData: Omit<Buyer, 'id'>) => {
    const newId = Date.now().toString();
    const newBuyer: Buyer = {
      ...buyerData,
      id: newId
    };
    setBuyers(prev => {
      const next = [newBuyer, ...prev];
      const genericData = next.map(b => ({
        id: b.id,
        code: b.code,
        name: b.name,
        phone: b.phone,
        level: b.level,
        assigned_cats: b.assignedCats,
        status: b.status,
        email: b.email,
        notes: b.notes
      }));
      localStorage.setItem('generic_page_المشتريات_مسؤول شراء', JSON.stringify(genericData));
      return next;
    });
    window.dispatchEvent(new Event('erp-sync'));
  };

  const editBuyer = (id: string, updatedFields: Partial<Buyer>) => {
    setBuyers(prev => {
      const next = prev.map(b => b.id === id ? { ...b, ...updatedFields } : b);
      const genericData = next.map(b => ({
        id: b.id,
        code: b.code,
        name: b.name,
        phone: b.phone,
        level: b.level,
        assigned_cats: b.assignedCats,
        status: b.status,
        email: b.email,
        notes: b.notes
      }));
      localStorage.setItem('generic_page_المشتريات_مسؤول شراء', JSON.stringify(genericData));
      return next;
    });
    window.dispatchEvent(new Event('erp-sync'));
  };

  const deleteBuyer = (id: string): boolean => {
    let succeeded = false;
    setBuyers(prev => {
      const exists = prev.some(b => b.id === id);
      if (!exists) return prev;
      const next = prev.filter(b => b.id !== id);
      succeeded = true;
      const genericData = next.map(b => ({
        id: b.id,
        code: b.code,
        name: b.name,
        phone: b.phone,
        level: b.level,
        assigned_cats: b.assignedCats,
        status: b.status,
        email: b.email,
        notes: b.notes
      }));
      localStorage.setItem('generic_page_المشتريات_مسؤول شراء', JSON.stringify(genericData));
      return next;
    });
    window.dispatchEvent(new Event('erp-sync'));
    return succeeded;
  };

  // CRUD Transfers
  const addTransfer = (transferData: Omit<StockTransfer, 'id'>) => {
    const newId = (transfers.length + 1).toString();
    const newTrans: StockTransfer = {
      ...transferData,
      id: newId
    };
    setTransfers(prev => [newTrans, ...prev]);

    // If already posted at creation (user selected Posted status)
    if (newTrans.status === 'Posted') {
      executeStockTransfer(newTrans);
    }
  };

  const editTransfer = (id: string, updatedFields: Partial<StockTransfer>) => {
    const existing = transfers.find(t => t.id === id);
    if (!existing) return;

    // Transitioning from something else to Posted
    const willPost = updatedFields.status === 'Posted' && existing.status !== 'Posted';

    setTransfers(prev => prev.map(t => t.id === id ? { ...t, ...updatedFields } : t));

    if (willPost) {
      executeStockTransfer({ ...existing, ...updatedFields } as StockTransfer);
    }
  };

  const postTransfer = (id: string) => {
    const existing = transfers.find(t => t.id === id);
    if (existing && existing.status !== 'Posted') {
      setTransfers(prev => prev.map(t => t.id === id ? { ...t, status: 'Posted' } : t));
      executeStockTransfer(existing);
    }
  };

  const executeStockTransfer = (transfer: StockTransfer) => {
    const { fromStoreId, toStoreId, items: transferItems, code } = transfer;

    // Apply stock balances logic
    setStockBalances(prevBals => {
      const copy = [...prevBals];
      transferItems.forEach(ti => {
        // Subtract from target source store
        const srcIdx = copy.findIndex(b => b.itemId === ti.itemId && b.storeId === fromStoreId);
        if (srcIdx > -1) {
          copy[srcIdx] = {
            ...copy[srcIdx],
            balance: Math.max(0, copy[srcIdx].balance - ti.qty),
            available: Math.max(0, copy[srcIdx].available - ti.qty)
          };
        } else {
          copy.push({
            itemId: ti.itemId,
            storeId: fromStoreId,
            balance: 0,
            reserved: 0,
            available: 0
          });
        }

        // Add to destination store
        const dstIdx = copy.findIndex(b => b.itemId === ti.itemId && b.storeId === toStoreId);
        if (dstIdx > -1) {
          copy[dstIdx] = {
            ...copy[dstIdx],
            balance: copy[dstIdx].balance + ti.qty,
            available: copy[dstIdx].available + ti.qty
          };
        } else {
          copy.push({
            itemId: ti.itemId,
            storeId: toStoreId,
            balance: ti.qty,
            reserved: 0,
            available: ti.qty
          });
        }
      });
      return copy;
    });

    // Record Stock Movement Logs
    const newLogs: StockMovement[] = [];
    transferItems.forEach((ti, idx) => {
      newLogs.push({
        id: `M-OUT-${Date.now()}-${idx}`,
        itemId: ti.itemId,
        storeId: fromStoreId,
        type: 'TRANSFER_OUT',
        qty: ti.qty,
        reference: code,
        date: transfer.date || new Date().toISOString().split('T')[0],
        user: 'مسؤول النظام'
      });
      newLogs.push({
        id: `M-IN-${Date.now()}-${idx}`,
        itemId: ti.itemId,
        storeId: toStoreId,
        type: 'TRANSFER_IN',
        qty: ti.qty,
        reference: code,
        date: transfer.date || new Date().toISOString().split('T')[0],
        user: 'مسؤول النظام'
      });
    });

    setStockMovements(prev => [...newLogs, ...prev]);
  };

  const deleteTransfer = (id: string) => {
    const existing = transfers.find(t => t.id === id);
    if (existing && existing.status === 'Posted') {
      alert('لا يمكن حذف أمر تحويل تم ترحيله مسبقاً وسرى على الأرصدة!');
      return;
    }
    setTransfers(prev => prev.filter(t => t.id !== id));
  };

  // CRUD Transfer Requests
  const addTransferRequest = (reqData: Omit<StockTransferRequest, 'id'>) => {
    const newId = (transferRequests.length + 1).toString();
    const newReq: StockTransferRequest = {
      ...reqData,
      id: newId
    };
    setTransferRequests(prev => [newReq, ...prev]);
  };

  const editTransferRequest = (id: string, updatedFields: Partial<StockTransferRequest>) => {
    setTransferRequests(prev => prev.map(r => r.id === id ? { ...r, ...updatedFields } : r));
  };

  const convertRequestToTransfer = (id: string) => {
    const req = transferRequests.find(r => r.id === id);
    if (!req) return;

    // Create stock transfer draft
    const newTrfCode = `TRF-GEN-${Date.now().toString().slice(-4)}`;
    const newTrf: StockTransfer = {
      id: Date.now().toString(),
      code: newTrfCode,
      date: new Date().toISOString().split('T')[0],
      fromStoreId: req.supplyingStoreId,
      toStoreId: req.requestingStoreId,
      status: 'Draft',
      items: req.items,
      notes: `نُشئ تلقائياً من طلب التحويل رقم ${req.code}`
    };

    setTransfers(prev => [newTrf, ...prev]);
    setTransferRequests(prev => prev.map(r => r.id === id ? { ...r, status: 'Converted to Transfer' } : r));
    alert(`تم تحويل الطلب بنجاح إلى مسودة أمر تحويل بضاعة برقم: ${newTrfCode}`);
  };

  const deleteTransferRequest = (id: string) => {
    setTransferRequests(prev => prev.filter(r => r.id !== id));
  };

  // Register Invoice & update balances
  const addInvoice = (invoiceData: Omit<SalesInvoice, 'id'>) => {
    const newId = Date.now().toString();
    const newInv: SalesInvoice = {
      ...invoiceData,
      id: newId
    };
    setSalesInvoices(prev => [newInv, ...prev]);

    // Update stock balances of items in the Main Store (1) for simplicity
    setStockBalances(prevBals => {
      const copy = [...prevBals];
      invoiceData.items.forEach(itm => {
        const idx = copy.findIndex(b => b.itemId === itm.itemId && b.storeId === '1');
        if (idx > -1) {
          copy[idx] = {
            ...copy[idx],
            balance: Math.max(0, copy[idx].balance - itm.qty),
            available: Math.max(0, copy[idx].available - itm.qty)
          };
        }
      });
      return copy;
    });

    // Logging Stock movements for invoice
    const newLogs = invoiceData.items.map((pi, idx) => ({
      id: `INV-OUT-${Date.now()}-${idx}`,
      itemId: pi.itemId,
      storeId: '1',
      type: 'OUT' as const,
      qty: pi.qty,
      reference: invoiceData.number,
      date: invoiceData.date,
      user: 'الكاشير'
    }));
    setStockMovements(prev => [...newLogs, ...prev]);
  };

  // Stock utility computations
  const getStockForStore = (storeId: string) => {
    return items.map(itm => {
      const balObj = stockBalances.find(b => b.itemId === itm.id && b.storeId === storeId);
      return {
        ...itm,
        balanceInStore: balObj ? balObj.balance : 0,
        reservedInStore: balObj ? balObj.reserved : 0,
        availableInStore: balObj ? (balObj.balance - balObj.reserved) : 0
      };
    });
  };

  const getItemTotalStock = (itemId: string) => {
    const itemBals = stockBalances.filter(b => b.itemId === itemId);
    const sumBal = itemBals.reduce((x, b) => x + b.balance, 0);
    const sumRes = itemBals.reduce((x, b) => x + b.reserved, 0);
    return {
      balance: sumBal,
      reserved: sumRes,
      available: sumBal - sumRes
    };
  };

  return (
    <ErpContext.Provider value={{
      items,
      stores,
      stockBalances,
      transfers,
      transferRequests,
      stockMovements,
      customers,
      suppliers,
      buyers,
      salesInvoices,
      units,
      openingCosts,
      inventoryCounts,
      categories,
      adjustmentReasons,

      addItem,
      editItem,
      deleteItem,

      addSupplier,
      editSupplier,
      deleteSupplier,

      addBuyer,
      editBuyer,
      deleteBuyer,

      addStore,
      editStore,
      deleteStore,

      addUnit,
      editUnit,
      deleteUnit,

      addOpeningCost,
      deleteOpeningCost,

      addInventoryCount,
      editInventoryCount,
      adjustInventoryCount,
      deleteInventoryCount,

      addCategory,
      editCategory,
      deleteCategory,

      addAdjustmentReason,
      deleteAdjustmentReason,

      addTransfer,
      editTransfer,
      postTransfer,
      deleteTransfer,

      addTransferRequest,
      editTransferRequest,
      convertRequestToTransfer,
      deleteTransferRequest,

      addInvoice,

      getStockForStore,
      getItemTotalStock,

      currencyCode,
      currencySymbol,
      updateCurrency,
      setStockBalances,
      setStockMovements
    }}>
      {children}
    </ErpContext.Provider>
  );
}

export const useErp = () => {
  const context = useContext(ErpContext);
  if (!context) throw new Error('useErp must be used within ErpProvider');
  return context;
};
