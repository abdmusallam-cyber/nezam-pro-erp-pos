import React, { useState, useMemo, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../contexts/LanguageContext';
import { useErp } from '../../contexts/ErpContext';
import { 
  FileText, Search, Plus, Trash2, Printer, CheckCircle, XCircle, 
  AlertTriangle, Package, ChevronRight, Eye, User, ShoppingCart, Info, Calendar
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { salesPagesConfig } from '../../data/salesPagesData';

interface OrderItem {
  itemId: string;
  code: string;
  name: string;
  unit: string;
  qty: number;
  price: number;
  tax: number;
  total: number;
}

interface SalesOrder {
  id: string;
  code: string;
  date: string;
  customerId: string;
  customerName: string;
  storeId: string;
  storeName: string;
  status: 'Draft' | 'Approved' | 'Delivered' | 'Cancelled';
  items: OrderItem[];
  subtotal: number;
  tax: number;
  total: number;
  notes?: string;
  approvalStatus?: string;
  executionStatus?: string;
}

export function SalesOrdersPage() {
  const { lang, dir } = useLanguage();
  const { 
    items: erpItems, 
    stores: erpStores, 
    customers: erpCustomers, 
    stockBalances,
    currencySymbol, 
    currencyCode 
  } = useErp();

  const defaultTaxPercent = useMemo(() => {
    return parseFloat(localStorage.getItem('default_tax_percent') || '15') || 15;
  }, []);
  const taxRate = defaultTaxPercent / 100;

  const printSettings = useMemo(() => {
    const saved = localStorage.getItem('print_settings');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return {
          companyName: parsed.companyName || 'شركة نظام المتقدمة للتجارة والتقنية',
          companyAddress: parsed.companyAddress || 'الرياض - المملكة العربية السعودية | الرقم الضريبي: 300123456700003'
        };
      } catch (e) {}
    }
    return {
      companyName: 'شركة نظام المتقدمة للتجارة والتقنية',
      companyAddress: 'الرياض - المملكة العربية السعودية | الرقم الضريبي: 300123456700003'
    };
  }, []);

  // Load orders from localStorage with fallback to initial config data
  const [orders, setOrders] = useState<SalesOrder[]>(() => {
    const saved = localStorage.getItem('generic_page_المبيعات_أمر بيع');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed.map((o: any) => ({
            id: o.id || Date.now().toString(),
            code: o.code || o.number || `SO-${Date.now()}`,
            date: o.date || new Date().toISOString().split('T')[0],
            customerId: o.customerId || '1',
            customerName: o.customerName || o.customer || 'عميل عام',
            storeId: o.storeId || '1',
            storeName: o.storeName || 'المستودع الرئيسي',
            status: o.status || (o.approval && o.approval.includes('موافق') ? 'Approved' : 'Draft'),
            items: Array.isArray(o.items) ? o.items : [
              { itemId: '1', code: 'ITM-01', name: 'لابتوب ديل', unit: 'قطعة', qty: 1, price: 3200, tax: 480, total: 3680 }
            ],
            subtotal: o.subtotal || 3200,
            tax: o.tax || 480,
            total: typeof o.total === 'number' ? o.total : parseFloat(String(o.total || '').replace(/[^\d.]/g, '')) || 3680,
            notes: o.notes || '',
            approvalStatus: o.approval || 'موافق عليه والترحيل ساري',
            executionStatus: o.execution || 'تم التسليم بالكامل وبدون مشاكل'
          }));
        }
      } catch (e) {}
    }
    const conf = salesPagesConfig.find(p => p.path === 'orders');
    const init = conf ? conf.initialData : [];
    return init.map((o: any) => ({
      id: o.id || Date.now().toString(),
      code: o.code || `SO-2026-00${o.id}`,
      date: o.date || '2026-06-12',
      customerId: o.id === '1' ? '1' : o.id === '2' ? '2' : '3',
      customerName: o.customer || 'عميل عام',
      storeId: '1',
      storeName: 'المستودع الرئيسي (الرياض)',
      status: o.code === 'SO-2026-001' ? 'Approved' : o.code === 'SO-2026-002' ? 'Draft' : 'Cancelled',
      items: [
        { itemId: '1', code: 'ITM-01', name: 'لابتوب ديل Pro', unit: 'قطعة', qty: 1, price: 3200, tax: 480, total: 3680 }
      ],
      subtotal: 3200,
      tax: 480,
      total: parseFloat(String(o.total || '').replace(/[^\d.]/g, '')) || 3680,
      notes: '',
      approvalStatus: o.approval,
      executionStatus: o.execution
    }));
  });

  // Save to localStorage
  useEffect(() => {
    localStorage.setItem('generic_page_المبيعات_أمر بيع', JSON.stringify(orders));
    window.dispatchEvent(new Event('erp-sync'));
  }, [orders]);

  // UI Control states
  const [searchQuery, setSearchQuery] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [viewingOrder, setViewingOrder] = useState<SalesOrder | null>(null);

  // Form states
  const [customerId, setCustomerId] = useState('');
  const [storeId, setStoreId] = useState('1');
  const [status, setStatus] = useState<'Draft' | 'Approved' | 'Delivered' | 'Cancelled'>('Draft');
  const [notes, setNotes] = useState('');
  const [selectedItems, setSelectedItems] = useState<OrderItem[]>([]);
  const [currentItemId, setCurrentItemId] = useState('');
  const [currentQty, setCurrentQty] = useState<number>(1);
  const [currentPrice, setCurrentPrice] = useState<number>(0);

  // Pre-fill customers
  useEffect(() => {
    if (erpCustomers.length > 0 && !customerId) {
      setCustomerId(erpCustomers[0].id);
    }
  }, [erpCustomers, customerId]);

  // Set default price when item changes
  useEffect(() => {
    if (currentItemId) {
      const item = erpItems.find(i => i.id === currentItemId);
      if (item) {
        setCurrentPrice(item.sellPrice || 0);
      }
    }
  }, [currentItemId, erpItems]);

  // Get available stock for current item in selected store
  const currentItemStock = useMemo(() => {
    if (!currentItemId || !storeId) return 0;
    const bal = stockBalances.find(sb => sb.itemId === currentItemId && sb.storeId === storeId);
    return bal ? bal.available : 0;
  }, [currentItemId, storeId, stockBalances]);

  // Calculate Form Totals
  const formSubtotal = useMemo(() => {
    return selectedItems.reduce((sum, item) => sum + (item.price * item.qty), 0);
  }, [selectedItems]);

  const formTax = useMemo(() => {
    return selectedItems.reduce((sum, item) => sum + item.tax, 0);
  }, [selectedItems]);

  const formTotal = useMemo(() => {
    return formSubtotal + formTax;
  }, [formSubtotal, formTax]);

  // Filtered Orders
  const filteredOrders = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return orders;
    return orders.filter(o => 
      o.code.toLowerCase().includes(q) || 
      o.customerName.toLowerCase().includes(q) ||
      (o.notes && o.notes.toLowerCase().includes(q))
    );
  }, [orders, searchQuery]);

  // Add Item to Grid
  const handleAddItem = () => {
    if (!currentItemId) return;
    const item = erpItems.find(i => i.id === currentItemId);
    if (!item) return;

    // Check stock warning
    if (currentQty > currentItemStock) {
      alert(lang === 'ar' 
        ? `تنبيه: الكمية المطلوبة (${currentQty}) تتجاوز المخزون المتاح حالياً (${currentItemStock})` 
        : `Warning: Requested quantity (${currentQty}) exceeds available stock (${currentItemStock})`
      );
    }

    const price = currentPrice;
    const qty = currentQty;
    const tax = price * qty * taxRate;
    const total = (price * qty) + tax;

    // Check if item already added
    const exists = selectedItems.find(si => si.itemId === currentItemId);
    if (exists) {
      setSelectedItems(prev => prev.map(si => si.itemId === currentItemId ? {
        ...si,
        qty: si.qty + qty,
        tax: si.tax + tax,
        total: si.total + total
      } : si));
    } else {
      setSelectedItems(prev => [...prev, {
        itemId: item.id,
        code: item.code,
        name: item.name,
        unit: item.unit || 'حبة',
        qty,
        price,
        tax,
        total
      }]);
    }

    // Reset item input
    setCurrentItemId('');
    setCurrentQty(1);
    setCurrentPrice(0);
  };

  // Remove Item from Grid
  const handleRemoveItem = (idx: number) => {
    setSelectedItems(prev => prev.filter((_, i) => i !== idx));
  };

  // Submit Form
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedItems.length === 0) {
      alert(lang === 'ar' ? 'الرجاء إضافة صنف واحد على الأقل لأمر البيع' : 'Please add at least one item to the sales order');
      return;
    }

    const customer = erpCustomers.find(c => c.id === customerId);
    const store = erpStores.find(s => s.id === storeId);

    const newOrder: SalesOrder = {
      id: Date.now().toString(),
      code: `SO-${new Date().getFullYear()}-${String(orders.length + 1).padStart(3, '0')}`,
      date: new Date().toISOString().split('T')[0],
      customerId,
      customerName: customer ? customer.name : 'عميل عام',
      storeId,
      storeName: store ? store.name : 'المستودع الافتراضي',
      status,
      items: selectedItems,
      subtotal: formSubtotal,
      tax: formTax,
      total: formTotal,
      notes,
      approvalStatus: status === 'Approved' || status === 'Delivered' ? 'موافق عليه والترحيل ساري' : 'قيد المراجعة الإدارية',
      executionStatus: status === 'Delivered' ? 'تم التسليم بالكامل وبدون مشاكل' : 'قيد التجهيز بالمستودع'
    };

    setOrders(prev => [newOrder, ...prev]);
    setIsFormOpen(false);
    setSelectedItems([]);
    setNotes('');
    setStatus('Draft');
  };

  // Delete Order
  const handleDeleteOrder = (id: string) => {
    if (confirm(lang === 'ar' ? 'هل أنت متأكد من حذف أمر البيع هذا؟' : 'Are you sure you want to delete this sales order?')) {
      setOrders(prev => prev.filter(o => o.id !== id));
    }
  };

  return (
    <div className="space-y-6 text-right" dir="rtl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <ShoppingCart className="w-7 h-7 text-blue-600" />
            أوامر البيع المعتمدة (Sales Orders)
          </h1>
          <div className="flex items-center gap-2 mt-1.5 text-xs text-slate-500">
            <Link to="/sales" className="hover:text-blue-600">المبيعات</Link>
            <span>/</span>
            <span>مستندات وعمليات</span>
            <span>/</span>
            <span className="text-slate-800 font-semibold">أوامر البيع</span>
          </div>
        </div>

        <div className="flex gap-2">
          <Link 
            to="/sales"
            className="flex items-center gap-1.5 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 hover:text-slate-900 rounded-lg text-xs font-bold transition border border-slate-300 shadow-sm cursor-pointer"
          >
            <ChevronRight className="h-4 w-4 shrink-0" />
            العودة لقسم المبيعات
          </Link>
          <button
            onClick={() => {
              setSelectedItems([]);
              setIsFormOpen(true);
            }}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-bold text-xs transition shadow-sm cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            إنشاء أمر بيع جديد
          </button>
        </div>
      </div>

      {/* Main Container */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden relative pt-1">
        <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-blue-600 to-indigo-650" />
        
        {/* Search Toolbar */}
        <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row gap-4 justify-between items-center bg-slate-50/50">
          <div className="relative w-full sm:w-80">
            <Search className="absolute top-1/2 -translate-y-1/2 right-3 h-4 w-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="البحث برقم الأمر أو العميل..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white border border-slate-300 rounded-lg py-2 pl-3 pr-9 text-xs outline-none focus:ring-2 focus:ring-blue-500 transition-shadow"
            />
          </div>
        </div>

        {/* Orders Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-right text-slate-600">
            <thead className="text-xs text-slate-500 uppercase bg-slate-50 border-b border-slate-200">
              <tr>
                <th scope="col" className="px-6 py-4 font-bold text-slate-700">رقم أمر البيع</th>
                <th scope="col" className="px-6 py-4 font-bold text-slate-700">تاريخ الطلب</th>
                <th scope="col" className="px-6 py-4 font-bold text-slate-700">اسم العميل</th>
                <th scope="col" className="px-6 py-4 font-bold text-slate-700">المبلغ الإجمالي</th>
                <th scope="col" className="px-6 py-4 font-bold text-slate-700 text-center">حالة الاعتماد</th>
                <th scope="col" className="px-6 py-4 font-bold text-slate-700 text-center">حالة التسليم</th>
                <th scope="col" className="px-6 py-4 font-bold text-slate-700 text-center">الإجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredOrders.length > 0 ? (
                filteredOrders.map(order => (
                  <tr key={order.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4 font-mono font-bold text-blue-600 whitespace-nowrap">{order.code}</td>
                    <td className="px-6 py-4 text-slate-500 whitespace-nowrap">{order.date}</td>
                    <td className="px-6 py-4 font-bold text-slate-800 whitespace-nowrap">{order.customerName}</td>
                    <td className="px-6 py-4 font-bold text-slate-850 whitespace-nowrap" dir="ltr">
                      {order.total.toLocaleString()} {currencySymbol}
                    </td>
                    <td className="px-6 py-4 text-center whitespace-nowrap">
                      <span className={cn(
                        "px-2.5 py-1 rounded-full text-[10px] font-bold border",
                        order.status === 'Approved' || order.status === 'Delivered'
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200" 
                          : order.status === 'Cancelled'
                          ? "bg-red-50 text-red-700 border-red-200"
                          : "bg-amber-50 text-amber-700 border-amber-200"
                      )}>
                        {order.status === 'Approved' || order.status === 'Delivered' ? 'موافق عليه' : order.status === 'Cancelled' ? 'ملغى' : 'مسودة / قيد المراجعة'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center whitespace-nowrap">
                      <span className={cn(
                        "px-2.5 py-1 rounded-full text-[10px] font-bold border",
                        order.status === 'Delivered'
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200" 
                          : "bg-slate-50 text-slate-500 border-slate-200"
                      )}>
                        {order.status === 'Delivered' ? 'تم التسليم' : 'قيد الانتظار'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center whitespace-nowrap">
                      <div className="flex items-center justify-center gap-1.5">
                        <button 
                          onClick={() => setViewingOrder(order)}
                          className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-md transition"
                          title="عرض تفاصيل المستند"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => {
                            setViewingOrder(order);
                            setTimeout(() => window.print(), 150);
                          }}
                          className="p-1.5 text-slate-400 hover:text-indigo-650 hover:bg-indigo-50 rounded-md transition"
                          title="طباعة أمر البيع"
                        >
                          <Printer className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => handleDeleteOrder(order.id)}
                          className="p-1.5 text-slate-400 hover:text-red-650 hover:bg-red-50 rounded-md transition"
                          title="حذف المستند"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-slate-400 font-bold">لا توجد أوامر بيع مطابقة للبحث</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Form Dialog Modal */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-4xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="flex justify-between items-center p-4 border-b border-slate-200 bg-slate-50">
              <h3 className="font-bold text-lg text-slate-800 flex items-center gap-2">
                <ShoppingCart className="w-5 h-5 text-blue-600" />
                تحرير مستند أمر بيع جديد
              </h3>
              <button onClick={() => setIsFormOpen(false)} className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-100 transition">
                <XCircle className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-6 flex-1 text-slate-700">
              {/* Top Details Grid */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-100">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">العميل المستلم*</label>
                  <select 
                    required
                    value={customerId}
                    onChange={(e) => setCustomerId(e.target.value)}
                    className="w-full bg-white border border-slate-350 rounded-lg py-2 px-3 text-xs outline-none focus:ring-2 focus:ring-blue-500 font-bold"
                  >
                    {erpCustomers.map(c => (
                      <option key={c.id} value={c.id}>{c.name} ({c.code})</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">مستودع الصرف*</label>
                  <select 
                    required
                    value={storeId}
                    onChange={(e) => setStoreId(e.target.value)}
                    className="w-full bg-white border border-slate-350 rounded-lg py-2 px-3 text-xs outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {erpStores.map(s => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">حالة الاعتماد*</label>
                  <select 
                    required
                    value={status}
                    onChange={(e) => setStatus(e.target.value as any)}
                    className="w-full bg-white border border-slate-350 rounded-lg py-2 px-3 text-xs outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="Draft">مسودة (Draft)</option>
                    <option value="Approved">معتمد (Approved)</option>
                    <option value="Delivered">تم التسليم (Delivered)</option>
                    <option value="Cancelled">ملغى (Cancelled)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">تاريخ أمر الشغل</label>
                  <div className="relative">
                    <Calendar className="absolute top-1/2 -translate-y-1/2 right-3 h-4 w-4 text-slate-400" />
                    <input 
                      type="text" 
                      disabled 
                      value={new Date().toLocaleDateString('ar-SA')}
                      className="w-full bg-slate-100 border border-slate-300 rounded-lg py-2 pl-3 pr-9 text-xs font-bold outline-none text-slate-500"
                    />
                  </div>
                </div>
              </div>

              {/* Items Catalog Add Section */}
              <div className="border border-slate-200 rounded-xl p-4 space-y-4">
                <h4 className="font-bold text-xs text-slate-800 border-b border-slate-100 pb-2 flex items-center gap-1.5">
                  <Package className="w-4 h-4 text-indigo-500" />
                  إضافة أصناف وخدمات لأمر البيع
                </h4>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                  <div className="md:col-span-2">
                    <label className="block text-xs font-bold text-slate-600 mb-1">اختر الصنف من الدليل*</label>
                    <select 
                      value={currentItemId}
                      onChange={(e) => setCurrentItemId(e.target.value)}
                      className="w-full bg-white border border-slate-350 rounded-lg py-2 px-3 text-xs outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">-- اختر صنفاً --</option>
                      {erpItems.map(i => (
                        <option key={i.id} value={i.id}>{i.name} ({i.code})</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">الكمية المطلوبة*</label>
                    <input 
                      type="number" 
                      min={1}
                      value={currentQty}
                      onChange={(e) => setCurrentQty(Math.max(1, parseInt(e.target.value) || 1))}
                      className="w-full bg-white border border-slate-300 rounded-lg py-2 px-3 text-xs outline-none focus:ring-2 focus:ring-blue-500 font-bold"
                    />
                  </div>

                  <div>
                    <button
                      type="button"
                      disabled={!currentItemId}
                      onClick={handleAddItem}
                      className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white py-2 rounded-lg font-bold text-xs transition shadow-sm disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      إدراج للجدول
                    </button>
                  </div>
                </div>

                {/* Live Stock Display Warning */}
                {currentItemId && (
                  <div className={cn(
                    "p-2.5 rounded-lg text-xs font-bold border flex items-center gap-2",
                    currentItemStock > 0 
                      ? "bg-blue-50/50 text-blue-800 border-blue-200" 
                      : "bg-red-50 text-red-700 border-red-200"
                  )}>
                    <Info className="w-4 h-4 shrink-0" />
                    <span>
                      المخزون المتاح في المستودع المختار لهذا الصنف: 
                      <span className="font-mono px-1 font-black text-sm">{currentItemStock}</span> وحدة.
                    </span>
                  </div>
                )}
              </div>

              {/* Items Table Grid */}
              <div className="border border-slate-200 rounded-xl overflow-hidden">
                <table className="w-full text-xs text-right text-slate-600">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-700 font-bold">
                    <tr>
                      <th className="px-4 py-3">كود الصنف</th>
                      <th className="px-4 py-3">الوصف</th>
                      <th className="px-4 py-3 text-center">الكمية</th>
                      <th className="px-4 py-3 text-center">الوحدة</th>
                      <th className="px-4 py-3 text-center">سعر الوحدة</th>
                      <th className="px-4 py-3 text-center">الضريبة ({defaultTaxPercent}%)</th>
                      <th className="px-4 py-3 text-center">المجموع شامل الضريبة</th>
                      <th className="px-4 py-3 text-center">إجراء</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {selectedItems.length > 0 ? (
                      selectedItems.map((item, idx) => (
                        <tr key={idx} className="hover:bg-slate-50/30">
                          <td className="px-4 py-3 font-mono font-bold text-slate-700">{item.code}</td>
                          <td className="px-4 py-3 font-bold text-slate-800">{item.name}</td>
                          <td className="px-4 py-3 text-center font-bold text-slate-900">{item.qty}</td>
                          <td className="px-4 py-3 text-center text-slate-500">{item.unit}</td>
                          <td className="px-4 py-3 text-center font-mono" dir="ltr">{item.price.toLocaleString()}</td>
                          <td className="px-4 py-3 text-center font-mono text-slate-500" dir="ltr">{item.tax.toLocaleString()}</td>
                          <td className="px-4 py-3 text-center font-bold text-indigo-750 font-mono" dir="ltr">{item.total.toLocaleString()}</td>
                          <td className="px-4 py-3 text-center">
                            <button 
                              type="button" 
                              onClick={() => handleRemoveItem(idx)}
                              className="text-red-500 hover:text-red-750 hover:bg-red-50 p-1 rounded transition"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={8} className="px-4 py-6 text-center text-slate-400 font-medium">الجدول فارغ، يرجى إدراج أصناف أعلاه.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Bottom Layout - Notes & Summary */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4 border-t border-slate-200">
                {/* Notes Input */}
                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-slate-600 mb-1">ملاحظات وشروط أمر البيع</label>
                  <textarea 
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="شروط التسليم، طريقة الشحن، شروط الدفع والائتمان..."
                    className="w-full bg-white border border-slate-300 rounded-lg py-2.5 px-3 text-xs outline-none focus:ring-2 focus:ring-blue-500 h-24 resize-none"
                  />
                </div>

                {/* Summary Box */}
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/80 space-y-3">
                  <div className="flex justify-between text-xs text-slate-500">
                    <span>المجموع الفرعي:</span>
                    <span className="font-mono font-bold">{formSubtotal.toLocaleString()} {currencySymbol}</span>
                  </div>
                  <div className="flex justify-between text-xs text-slate-500">
                    <span>ضريبة القيمة المضافة ({defaultTaxPercent}%):</span>
                    <span className="font-mono font-bold">{formTax.toLocaleString()} {currencySymbol}</span>
                  </div>
                  <div className="border-t border-slate-200 pt-2.5 flex justify-between text-sm font-bold text-slate-800">
                    <span>المجموع الإجمالي:</span>
                    <span className="font-mono text-blue-700">{formTotal.toLocaleString()} {currencySymbol}</span>
                  </div>
                </div>
              </div>

              {/* Form Controls */}
              <div className="pt-6 border-t border-slate-200 flex justify-end gap-2 bg-slate-50/20">
                <button 
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="px-5 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-200 bg-slate-100 rounded-lg transition"
                >
                  إلغاء
                </button>
                <button 
                  type="submit"
                  className="px-5 py-2.5 text-xs font-bold text-white hover:bg-blue-700 bg-blue-600 rounded-lg transition shadow-sm cursor-pointer animate-pulse"
                >
                  حفظ واعتماد أمر البيع
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Invoice Detail / Print Preview Modal */}
      {viewingOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/65 backdrop-blur-sm print:relative print:p-0 print:bg-white print:z-0">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-3xl overflow-hidden flex flex-col max-h-[95vh] print:shadow-none print:rounded-none print:max-h-full print:w-full">
            {/* Modal Header (Hidden on Print) */}
            <div className="flex justify-between items-center p-4 border-b border-slate-200 bg-slate-50 print:hidden">
              <h3 className="font-bold text-sm text-slate-800">تفاصيل مستند أمر بيع معتمد</h3>
              <div className="flex gap-2">
                <button 
                  onClick={() => window.print()}
                  className="flex items-center gap-1 bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  طباعة
                </button>
                <button 
                  onClick={() => setViewingOrder(null)} 
                  className="text-slate-400 hover:text-slate-650 p-1.5 rounded-lg hover:bg-slate-100"
                >
                  <XCircle className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Document Content (Voucher) */}
            <div className="p-8 overflow-y-auto space-y-6 flex-1 text-slate-800 print:p-0">
              {/* Printed Heading Header */}
              <div className="border-b-4 border-double border-slate-300 pb-5 text-center">
                <h2 className="text-2xl font-black text-slate-900 tracking-wider">{printSettings.companyName}</h2>
                <p className="text-xs text-slate-500 font-bold mt-1">{printSettings.companyAddress}</p>
                <div className="mt-4 bg-slate-100/80 inline-block px-6 py-1.5 rounded-lg border border-slate-200 font-black text-sm">
                  مستند أمر بيع (Sales Order Voucher)
                </div>
              </div>

              {/* Voucher Meta Info Grid */}
              <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200/50 text-xs">
                <div className="space-y-1.5">
                  <div className="flex gap-2">
                    <span className="text-slate-400 font-bold">رقم المستند:</span>
                    <span className="font-mono font-black text-blue-700">{viewingOrder.code}</span>
                  </div>
                  <div className="flex gap-2">
                    <span className="text-slate-400 font-bold">تاريخ الإصدار:</span>
                    <span className="font-bold">{viewingOrder.date}</span>
                  </div>
                  <div className="flex gap-2">
                    <span className="text-slate-400 font-bold">مستودع التوريد:</span>
                    <span className="font-bold">{viewingOrder.storeName}</span>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex gap-2">
                    <span className="text-slate-400 font-bold">حساب العميل:</span>
                    <span className="font-bold">{viewingOrder.customerName}</span>
                  </div>
                  <div className="flex gap-2">
                    <span className="text-slate-400 font-bold">طبيعة التصدير:</span>
                    <span className="font-bold text-emerald-700 border border-emerald-300 px-1.5 py-0.5 rounded bg-emerald-50/30 text-[10px]">
                      {viewingOrder.status === 'Approved' || viewingOrder.status === 'Delivered' ? 'أمر بيع معتمد ومؤكد' : 'مسودة قيد الكتابة'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Items Grid Table */}
              <div className="border border-slate-300 rounded-lg overflow-hidden">
                <table className="w-full text-xs text-right text-slate-700">
                  <thead className="bg-slate-100 border-b border-slate-350 text-slate-900 font-bold">
                    <tr>
                      <th className="px-4 py-2.5">كود الصنف</th>
                      <th className="px-4 py-2.5">الوصف والبيان</th>
                      <th className="px-4 py-2.5 text-center">الكمية</th>
                      <th className="px-4 py-2.5 text-center">سعر الوحدة</th>
                      <th className="px-4 py-2.5 text-center">الضريبة ({defaultTaxPercent}%)</th>
                      <th className="px-4 py-2.5 text-center">شامل الضريبة</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {viewingOrder.items.map((item, idx) => (
                      <tr key={idx}>
                        <td className="px-4 py-2.5 font-mono">{item.code}</td>
                        <td className="px-4 py-2.5 font-bold">{item.name}</td>
                        <td className="px-4 py-2.5 text-center font-bold">{item.qty} {item.unit}</td>
                        <td className="px-4 py-2.5 text-center font-mono" dir="ltr">{item.price.toLocaleString()}</td>
                        <td className="px-4 py-2.5 text-center font-mono text-slate-500" dir="ltr">{item.tax.toLocaleString()}</td>
                        <td className="px-4 py-2.5 text-center font-black text-slate-900 font-mono" dir="ltr">{item.total.toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Summary calculations block */}
              <div className="flex justify-between items-start pt-4 border-t border-slate-200">
                <div className="text-xs text-slate-400 font-medium max-w-md">
                  {viewingOrder.notes && (
                    <div>
                      <span className="font-bold text-slate-650 block mb-1">الشروط والملاحظات:</span>
                      <p className="bg-slate-50 p-2.5 rounded border border-slate-100 text-slate-605">{viewingOrder.notes}</p>
                    </div>
                  )}
                </div>

                <div className="w-64 bg-slate-50 p-3 rounded-lg border border-slate-200 text-xs space-y-2">
                  <div className="flex justify-between text-slate-505">
                    <span>المجموع الصافي:</span>
                    <span className="font-mono font-bold">{viewingOrder.subtotal.toLocaleString()} {currencySymbol}</span>
                  </div>
                  <div className="flex justify-between text-slate-505">
                    <span>ضريبة القيمة المضافة:</span>
                    <span className="font-mono font-bold">{viewingOrder.tax.toLocaleString()} {currencySymbol}</span>
                  </div>
                  <div className="border-t border-slate-300 pt-2 font-bold text-sm text-blue-800 flex justify-between">
                    <span>المجموع الكلي:</span>
                    <span className="font-mono font-black">{viewingOrder.total.toLocaleString()} {currencySymbol}</span>
                  </div>
                </div>
              </div>

              {/* Printed Signatures Section */}
              <div className="pt-16 border-t-2 border-dashed border-slate-200 grid grid-cols-3 gap-6 text-center text-xs">
                <div>
                  <span className="font-bold text-slate-400 block mb-12">أعده بواسطة / المحضر</span>
                  <div className="border-t border-slate-300 mx-6 pt-1 font-semibold text-slate-700">التوقيع والتاريخ</div>
                </div>
                <div>
                  <span className="font-bold text-slate-400 block mb-12">اعتماد مستودع الصرف</span>
                  <div className="border-t border-slate-300 mx-6 pt-1 font-semibold text-slate-700">التوقيع والتاريخ</div>
                </div>
                <div>
                  <span className="font-bold text-slate-400 block mb-12">اعتماد الحسابات / الإدارة</span>
                  <div className="border-t border-slate-300 mx-6 pt-1 font-semibold text-slate-700">التوقيع والتاريخ</div>
                </div>
              </div>

              {/* Printed QR Code placeholder */}
              <div className="hidden print:flex flex-col items-center justify-center pt-8 text-center text-[9px] text-slate-400 font-bold border-t border-slate-100">
                <div className="w-16 h-16 bg-slate-100 border border-slate-300 rounded flex items-center justify-center mb-1 text-[8px] font-mono text-center">QR CODE</div>
                <span>فاتورة أمر بيع مبسطة مشفرة بموجب لوائح هيئة الزكاة والضريبة والجمارك</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
