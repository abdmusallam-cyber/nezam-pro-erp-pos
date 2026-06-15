import React, { useState, useMemo, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../contexts/LanguageContext';
import { useErp } from '../../contexts/ErpContext';
import { 
  FileText, Search, Plus, Trash2, Printer, CheckCircle, XCircle, 
  AlertTriangle, Package, ChevronRight, Eye, Info, Calendar, Coins
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { warehousePagesConfig } from '../../data/warehousePagesData';

interface OpeningItem {
  itemId: string;
  code: string;
  name: string;
  unit: string;
  qty: number;
  cost: number; // cost per unit
  total: number; // qty * cost
}

interface OpeningBalanceVoucher {
  id: string;
  code: string;
  date: string;
  storeId: string;
  storeName: string;
  status: 'Draft' | 'Approved' | 'Cancelled';
  items: OpeningItem[];
  totalQuantity: number;
  totalValuation: number;
  notes?: string;
  registeredBy: string;
}

// Helper to migrate and sanitize legacy or generic vouchers
const sanitizeVouchers = (data: any[]): OpeningBalanceVoucher[] => {
  return data.map((v: any) => {
    if (v && typeof v === 'object' && Array.isArray(v.items) && typeof v.totalValuation === 'number') {
      return v as OpeningBalanceVoucher;
    }
    const legacyQty = typeof v.totalQuantity === 'number' ? v.totalQuantity : 10;
    const legacyValuation = typeof v.totalValuation === 'number' ? v.totalValuation : 25000;
    const legacyItems = Array.isArray(v.items) ? v.items : [
      { itemId: '1', code: 'ITM-001', name: v.name || 'لابتوب ديل Pro', unit: 'قطعة', qty: legacyQty, cost: legacyValuation / legacyQty, total: legacyValuation }
    ];
    return {
      id: v.id || Date.now().toString() + Math.random().toString(),
      code: v.code || `OPN-2026-00${v.id || '1'}`,
      date: v.date || '2026-06-15',
      storeId: v.storeId || '1',
      storeName: v.storeName || 'المستودع الرئيسي (الرياض)',
      status: v.status === 'Approved' || v.status === 'مكتمل' || v.id === '5' || v.status === 'نشط' ? 'Approved' : 'Draft',
      items: legacyItems,
      totalQuantity: legacyQty,
      totalValuation: legacyValuation,
      notes: v.notes || 'رصيد افتتاحي أولي لبداية النشاط',
      registeredBy: v.registeredBy || 'أمين المستودع'
    };
  });
};

export function OpeningBalancePage() {
  const { lang, dir } = useLanguage();
  const { 
    items: erpItems, 
    stores: erpStores, 
    stockBalances,
    setStockBalances,
    setStockMovements,
    currencySymbol, 
    currencyCode 
  } = useErp();

  // Load opening vouchers from localStorage with fallback to config initial data
  const [vouchers, setVouchers] = useState<OpeningBalanceVoucher[]>(() => {
    const saved = localStorage.getItem('generic_page_المخازن_رصيد افتتاحي');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return sanitizeVouchers(parsed);
        }
      } catch (e) {}
    }
    const conf = warehousePagesConfig.find(p => p.path === 'opening-balance');
    const init = conf ? conf.initialData : [];
    return sanitizeVouchers(init);
  });

  // Save to localStorage
  useEffect(() => {
    localStorage.setItem('generic_page_المخازن_رصيد افتتاحي', JSON.stringify(vouchers));
    window.dispatchEvent(new Event('erp-sync'));
  }, [vouchers]);

  // UI Control states
  const [searchQuery, setSearchQuery] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [viewingVoucher, setViewingVoucher] = useState<OpeningBalanceVoucher | null>(null);

  // Form states
  const [storeId, setStoreId] = useState('1');
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [status, setStatus] = useState<'Draft' | 'Approved'>('Draft');
  const [notes, setNotes] = useState('');
  const [registeredBy, setRegisteredBy] = useState('مشرف المخزون');
  const [selectedItems, setSelectedItems] = useState<OpeningItem[]>([]);
  const [currentItemId, setCurrentItemId] = useState('');
  const [currentQty, setCurrentQty] = useState<number>(1);
  const [currentCost, setCurrentCost] = useState<number>(0);

  // Pre-fill store
  useEffect(() => {
    if (erpStores.length > 0 && !storeId) {
      setStoreId(erpStores[0].id);
    }
  }, [erpStores, storeId]);

  // Set default cost (avgCost) when item changes
  useEffect(() => {
    if (currentItemId) {
      const item = erpItems.find(i => i.id === currentItemId);
      if (item) {
        setCurrentCost(item.avgCost || 0);
      }
    }
  }, [currentItemId, erpItems]);

  // Calculate Form Totals
  const formTotalQty = useMemo(() => {
    return selectedItems.reduce((sum, item) => sum + item.qty, 0);
  }, [selectedItems]);

  const formTotalValuation = useMemo(() => {
    return selectedItems.reduce((sum, item) => sum + item.total, 0);
  }, [selectedItems]);

  // Filtered Vouchers
  const filteredVouchers = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return vouchers;
    return vouchers.filter(v => 
      v.code.toLowerCase().includes(q) || 
      v.storeName.toLowerCase().includes(q) ||
      (v.notes && v.notes.toLowerCase().includes(q))
    );
  }, [vouchers, searchQuery]);

  // Add Item to Grid
  const handleAddItem = () => {
    if (!currentItemId) return;
    const item = erpItems.find(i => i.id === currentItemId);
    if (!item) return;

    const cost = currentCost;
    const qty = currentQty;
    const total = cost * qty;

    // Check if item already added
    const exists = selectedItems.find(si => si.itemId === currentItemId);
    if (exists) {
      setSelectedItems(prev => prev.map(si => si.itemId === currentItemId ? {
        ...si,
        qty: si.qty + qty,
        total: si.total + total
      } : si));
    } else {
      setSelectedItems(prev => [...prev, {
        itemId: item.id,
        code: item.code,
        name: item.name,
        unit: item.unit || 'حبة',
        qty,
        cost,
        total
      }]);
    }

    // Reset item input
    setCurrentItemId('');
    setCurrentQty(1);
    setCurrentCost(0);
  };

  // Remove Item from Grid
  const handleRemoveItem = (idx: number) => {
    setSelectedItems(prev => prev.filter((_, i) => i !== idx));
  };

  // Submit Form
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedItems.length === 0) {
      alert(lang === 'ar' ? 'الرجاء إضافة صنف واحد على الأقل للرصيد الافتتاحي' : 'Please add at least one item to the opening balance');
      return;
    }

    const store = erpStores.find(s => s.id === storeId);
    const voucherCode = `OPN-${new Date().getFullYear()}-${String(vouchers.length + 1).padStart(3, '0')}`;

    const newVoucher: OpeningBalanceVoucher = {
      id: Date.now().toString(),
      code: voucherCode,
      date,
      storeId,
      storeName: store ? store.name : 'المستودع الرئيسي',
      status,
      items: selectedItems,
      totalQuantity: formTotalQty,
      totalValuation: formTotalValuation,
      notes,
      registeredBy
    };

    if (status === 'Approved') {
      // 1. Update Stock Balances (increment quantities)
      setStockBalances(prev => {
        const copy = [...prev];
        selectedItems.forEach(itm => {
          const idx = copy.findIndex(b => b.itemId === itm.itemId && b.storeId === storeId);
          if (idx > -1) {
            copy[idx] = {
              ...copy[idx],
              balance: copy[idx].balance + itm.qty,
              available: copy[idx].available + itm.qty
            };
          } else {
            copy.push({
              itemId: itm.itemId,
              storeId,
              balance: itm.qty,
              reserved: 0,
              available: itm.qty
            });
          }
        });
        return copy;
      });

      // 2. Log Inbound movements
      const newMovements = selectedItems.map((itm, idx) => ({
        id: `OPN-IN-${Date.now()}-${idx}`,
        itemId: itm.itemId,
        storeId,
        type: 'IN' as const,
        qty: itm.qty,
        reference: voucherCode,
        date,
        user: registeredBy
      }));
      setStockMovements(prev => [...newMovements, ...prev]);

      // 3. Post Double-entry Journal Voucher (JV)
      const jvKey = 'generic_page_قيد اليومية';
      const savedJvs = localStorage.getItem(jvKey);
      let jvsList = savedJvs ? JSON.parse(savedJvs) : [];
      
      const newJv = {
        id: `jv-opn-${Date.now()}`,
        entry_id: `JV-${voucherCode}`,
        ref_no: voucherCode,
        date,
        description: `قيد إثبات قيد أرصدة افتتاحية للمخازن بسند رقم ${voucherCode} للمستودع ${store ? store.name : 'الرئيسي'} - إجمالي التقييم الافتتاحي: ${formTotalValuation.toLocaleString()} ${currencySymbol}`,
        value: `${formTotalValuation.toLocaleString()} ${currencyCode}`,
        status: 'معتمد ومرحل بالدفاتر التاريخية'
      };
      localStorage.setItem(jvKey, JSON.stringify([newJv, ...jvsList]));
    }

    setVouchers(prev => [newVoucher, ...prev]);
    setIsFormOpen(false);
    setSelectedItems([]);
    setNotes('');
    setStatus('Draft');
  };

  // Delete Voucher
  const handleDeleteVoucher = (id: string) => {
    const vc = vouchers.find(v => v.id === id);
    if (vc?.status === 'Approved') {
      alert(lang === 'ar' ? 'لا يمكن حذف السندات المعتمدة والمرحلة مالياً لحفظ التوازن المخزني!' : 'Approved opening balances cannot be deleted.');
      return;
    }
    if (confirm(lang === 'ar' ? 'هل أنت متأكد من حذف سند الرصيد الافتتاحي هذا؟' : 'Are you sure you want to delete this voucher?')) {
      setVouchers(prev => prev.filter(v => v.id !== id));
    }
  };

  return (
    <div className="space-y-6 text-right" dir="rtl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <Coins className="w-7 h-7 text-blue-600" />
            الأرصدة الافتتاحية للمستودع (Opening Balances)
          </h1>
          <div className="flex items-center gap-2 mt-1.5 text-xs text-slate-500">
            <Link to="/warehouses" className="hover:text-blue-600">المخازن</Link>
            <span>/</span>
            <span>أوامر الشغل</span>
            <span>/</span>
            <span className="text-slate-800 font-semibold">الأرصدة الافتتاحية</span>
          </div>
        </div>

        <div className="flex gap-2">
          <Link 
            to="/warehouses"
            className="flex items-center gap-1.5 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 hover:text-slate-900 rounded-lg text-xs font-bold transition border border-slate-300 shadow-sm cursor-pointer"
          >
            <ChevronRight className="h-4 w-4 shrink-0" />
            العودة للوحة المستودعات
          </Link>
          <button
            onClick={() => {
              setSelectedItems([]);
              setIsFormOpen(true);
            }}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-bold text-xs transition shadow-sm cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            إعداد سند رصيد افتتاحي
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
              placeholder="البحث برقم السند أو المستودع..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white border border-slate-300 rounded-lg py-2 pl-3 pr-9 text-xs outline-none focus:ring-2 focus:ring-blue-500 transition-shadow"
            />
          </div>
        </div>

        {/* Vouchers Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-right text-slate-600">
            <thead className="text-xs text-slate-500 uppercase bg-slate-50 border-b border-slate-200">
              <tr>
                <th scope="col" className="px-6 py-4 font-bold text-slate-700">رقم السند</th>
                <th scope="col" className="px-6 py-4 font-bold text-slate-700">تاريخ القيد</th>
                <th scope="col" className="px-6 py-4 font-bold text-slate-700">المستودع المعني</th>
                <th scope="col" className="px-6 py-4 font-bold text-slate-700 text-center">إجمالي الكميات البادئة</th>
                <th scope="col" className="px-6 py-4 font-bold text-slate-700">إجمالي قيمة الأرصدة</th>
                <th scope="col" className="px-6 py-4 font-bold text-slate-700 text-center">حالة السند</th>
                <th scope="col" className="px-6 py-4 font-bold text-slate-700 text-center">الإجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredVouchers.length > 0 ? (
                filteredVouchers.map(voucher => (
                  <tr key={voucher.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4 font-mono font-bold text-blue-600 whitespace-nowrap">{voucher.code}</td>
                    <td className="px-6 py-4 text-slate-500 whitespace-nowrap">{voucher.date}</td>
                    <td className="px-6 py-4 font-bold text-slate-800 whitespace-nowrap">{voucher.storeName}</td>
                    <td className="px-6 py-4 text-center font-bold text-slate-750 whitespace-nowrap">{voucher.totalQuantity}</td>
                    <td className="px-6 py-4 font-bold text-slate-850 whitespace-nowrap" dir="ltr">
                      {(voucher.totalValuation ?? 0).toLocaleString()} {currencySymbol}
                    </td>
                    <td className="px-6 py-4 text-center whitespace-nowrap">
                      <span className={cn(
                        "px-2.5 py-1 rounded-full text-[10px] font-bold border",
                        voucher.status === 'Approved'
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200" 
                          : "bg-amber-50 text-amber-700 border-amber-200"
                      )}>
                        {voucher.status === 'Approved' ? 'معتمد ومُرحل' : 'مسودة'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center whitespace-nowrap">
                      <div className="flex items-center justify-center gap-1.5">
                        <button 
                          onClick={() => setViewingVoucher(voucher)}
                          className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-md transition"
                          title="عرض تفاصيل المستند"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => {
                            setViewingVoucher(voucher);
                            setTimeout(() => window.print(), 150);
                          }}
                          className="p-1.5 text-slate-400 hover:text-indigo-650 hover:bg-indigo-50 rounded-md transition"
                          title="طباعة السند"
                        >
                          <Printer className="w-4 h-4" />
                        </button>
                        <button 
                          disabled={voucher.status === 'Approved'}
                          onClick={() => handleDeleteVoucher(voucher.id)}
                          className="p-1.5 text-slate-400 hover:text-red-650 hover:bg-red-50 rounded-md transition disabled:opacity-30 disabled:cursor-not-allowed"
                          title="حذف السند"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-slate-400 font-bold">لا توجد سجلات أرصدة افتتاحية مطابقة للبحث</td>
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
                <Coins className="w-5 h-5 text-blue-600" />
                قيد أرصدة افتتاحية جديدة للمخزن
              </h3>
              <button onClick={() => setIsFormOpen(false)} className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-100 transition">
                <XCircle className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-6 flex-1 text-slate-700">
              {/* Top Details Grid */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-100">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">المستودع المستهدف*</label>
                  <select 
                    required
                    value={storeId}
                    onChange={(e) => setStoreId(e.target.value)}
                    className="w-full bg-white border border-slate-350 rounded-lg py-2 px-3 text-xs outline-none focus:ring-2 focus:ring-blue-500 font-bold"
                  >
                    {erpStores.map(s => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">تاريخ القيد الافتتاحي*</label>
                  <input 
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-lg py-2 px-3 text-xs outline-none focus:ring-2 focus:ring-blue-500 font-bold font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">حالة القيد والاعتماد*</label>
                  <select 
                    required
                    value={status}
                    onChange={(e) => setStatus(e.target.value as any)}
                    className="w-full bg-white border border-slate-350 rounded-lg py-2 px-3 text-xs outline-none focus:ring-2 focus:ring-blue-500 font-bold"
                  >
                    <option value="Draft">مسودة (Draft)</option>
                    <option value="Approved">معتمد ومُرحل (Approved)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">مُسجّل القيد</label>
                  <input 
                    type="text" 
                    required 
                    value={registeredBy}
                    onChange={(e) => setRegisteredBy(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-lg py-2 px-3 text-xs outline-none focus:ring-2 focus:ring-blue-500 font-bold"
                  />
                </div>
              </div>

              {/* Items Catalog Add Section */}
              <div className="border border-slate-200 rounded-xl p-4 space-y-4">
                <h4 className="font-bold text-xs text-slate-800 border-b border-slate-100 pb-2 flex items-center gap-1.5">
                  <Package className="w-4 h-4 text-indigo-500" />
                  إضافة بنود الأرصدة والكميات الافتتاحية
                </h4>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                  <div className="md:col-span-2">
                    <label className="block text-xs font-bold text-slate-600 mb-1">اختر الصنف من دليل النظام*</label>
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
                    <label className="block text-xs font-bold text-slate-600 mb-1">الكمية الافتتاحية*</label>
                    <input 
                      type="number" 
                      min={1}
                      value={currentQty}
                      onChange={(e) => setCurrentQty(Math.max(1, parseInt(e.target.value) || 1))}
                      className="w-full bg-white border border-slate-300 rounded-lg py-2 px-3 text-xs outline-none focus:ring-2 focus:ring-blue-500 font-bold"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">تكلفة الوحدة الافتتاحية*</label>
                    <input 
                      type="number" 
                      min={0}
                      step="any"
                      value={currentCost}
                      onChange={(e) => setCurrentCost(Math.max(0, parseFloat(e.target.value) || 0))}
                      className="w-full bg-white border border-slate-300 rounded-lg py-2 px-3 text-xs outline-none focus:ring-2 focus:ring-blue-500 font-bold"
                    />
                  </div>

                  <div className="md:col-span-4 flex justify-end">
                    <button
                      type="button"
                      disabled={!currentItemId}
                      onClick={handleAddItem}
                      className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2 rounded-lg font-bold text-xs transition shadow-sm disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      إدراج للجدول
                    </button>
                  </div>
                </div>
              </div>

              {/* Items Table Grid */}
              <div className="border border-slate-200 rounded-xl overflow-hidden">
                <table className="w-full text-xs text-right text-slate-600">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-700 font-bold">
                    <tr>
                      <th className="px-4 py-3">كود الصنف</th>
                      <th className="px-4 py-3">الوصف</th>
                      <th className="px-4 py-3 text-center">الكمية الافتتاحية</th>
                      <th className="px-4 py-3 text-center">الوحدة</th>
                      <th className="px-4 py-3 text-center">تكلفة الوحدة البادئة</th>
                      <th className="px-4 py-3 text-center">القيمة التقديرية الإجمالية</th>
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
                          <td className="px-4 py-3 text-center font-mono" dir="ltr">{(item.cost ?? 0).toLocaleString()}</td>
                          <td className="px-4 py-3 text-center font-bold text-indigo-750 font-mono" dir="ltr">{(item.total ?? 0).toLocaleString()}</td>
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
                        <td colSpan={7} className="px-4 py-6 text-center text-slate-400 font-medium">الجدول فارغ، يرجى إدراج أصناف افتتاحية أعلاه.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Bottom Layout - Notes & Summary */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4 border-t border-slate-200">
                {/* Notes Input */}
                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-slate-600 mb-1">ملاحظات وسبب قيد الرصيد الافتتاحي</label>
                  <textarea 
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="ملاحظات حول الجرد المبدئي، بدء السنة المالية، ربط النظام الجديد..."
                    className="w-full bg-white border border-slate-300 rounded-lg py-2.5 px-3 text-xs outline-none focus:ring-2 focus:ring-blue-500 h-24 resize-none"
                  />
                </div>

                {/* Summary Box */}
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/80 space-y-3">
                  <div className="flex justify-between text-xs text-slate-500">
                    <span>إجمالي الكمية المدخلة:</span>
                    <span className="font-mono font-bold text-slate-800">{formTotalQty}</span>
                  </div>
                  <div className="border-t border-slate-200 pt-2.5 flex justify-between text-sm font-bold text-slate-800">
                    <span>إجمالي تقييم الأرصدة:</span>
                    <span className="font-mono text-blue-700">{formTotalValuation.toLocaleString()} {currencySymbol}</span>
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
                  className="px-5 py-2.5 text-xs font-bold text-white hover:bg-blue-700 bg-blue-600 rounded-lg transition shadow-sm cursor-pointer"
                >
                  حفظ وترحيل السند
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Voucher Detail / Print Preview Modal */}
      {viewingVoucher && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/65 backdrop-blur-sm print:relative print:p-0 print:bg-white print:z-0">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-3xl overflow-hidden flex flex-col max-h-[95vh] print:shadow-none print:rounded-none print:max-h-full print:w-full">
            {/* Modal Header (Hidden on Print) */}
            <div className="flex justify-between items-center p-4 border-b border-slate-200 bg-slate-50 print:hidden">
              <h3 className="font-bold text-sm text-slate-800">تفاصيل مستند رصيد افتتاحي للمستودع</h3>
              <div className="flex gap-2">
                <button 
                  onClick={() => window.print()}
                  className="flex items-center gap-1 bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  طباعة
                </button>
                <button 
                  onClick={() => setViewingVoucher(null)} 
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
                <h2 className="text-2xl font-black text-slate-900 tracking-wider">شركة نظام المتقدمة للتجارة والتقنية</h2>
                <p className="text-xs text-slate-500 font-bold mt-1">الرياض - المملكة العربية السعودية | الرقم الضريبي: 300123456700003</p>
                <div className="mt-4 bg-slate-100/80 inline-block px-6 py-1.5 rounded-lg border border-slate-200 font-black text-sm">
                  سند رصد الأرصدة الافتتاحية (Opening Stock Balance Voucher)
                </div>
              </div>

              {/* Voucher Meta Info Grid */}
              <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200/50 text-xs">
                <div className="space-y-1.5">
                  <div className="flex gap-2">
                    <span className="text-slate-400 font-bold">رقم السند الكودي:</span>
                    <span className="font-mono font-black text-blue-700">{viewingVoucher.code}</span>
                  </div>
                  <div className="flex gap-2">
                    <span className="text-slate-400 font-bold">تاريخ التوريد الافتتاحي:</span>
                    <span className="font-bold">{viewingVoucher.date}</span>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex gap-2">
                    <span className="text-slate-400 font-bold">المستودع المستلم:</span>
                    <span className="font-bold">{viewingVoucher.storeName}</span>
                  </div>
                  <div className="flex gap-2">
                    <span className="text-slate-400 font-bold">مُعدّ السند:</span>
                    <span className="font-bold">{viewingVoucher.registeredBy}</span>
                  </div>
                  <div className="flex gap-2">
                    <span className="text-slate-400 font-bold">حالة المستند:</span>
                    <span className="font-bold text-emerald-700 border border-emerald-300 px-1.5 py-0.5 rounded bg-emerald-50/30 text-[10px]">
                      {viewingVoucher.status === 'Approved' ? 'معتمد ومُرحل للمخزون والمالية' : 'مسودة قيد المراجعة'}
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
                      <th className="px-4 py-2.5 text-center">الكمية الافتتاحية</th>
                      <th className="px-4 py-2.5 text-center">تكلفة الوحدة</th>
                      <th className="px-4 py-2.5 text-center">القيمة التقديرية</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {(viewingVoucher.items || []).map((item, idx) => (
                      <tr key={idx}>
                        <td className="px-4 py-2.5 font-mono">{item.code}</td>
                        <td className="px-4 py-2.5 font-bold">{item.name}</td>
                        <td className="px-4 py-2.5 text-center font-bold">{item.qty} {item.unit}</td>
                        <td className="px-4 py-2.5 text-center font-mono" dir="ltr">{(item.cost ?? 0).toLocaleString()}</td>
                        <td className="px-4 py-2.5 text-center font-black text-slate-900 font-mono" dir="ltr">{(item.total ?? 0).toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Summary calculations block */}
              <div className="flex justify-between items-start pt-4 border-t border-slate-200">
                <div className="text-xs text-slate-400 font-medium max-w-md">
                  {viewingVoucher.notes && (
                    <div>
                      <span className="font-bold text-slate-650 block mb-1">البيانات الإيضاحية:</span>
                      <p className="bg-slate-50 p-2.5 rounded border border-slate-100 text-slate-605">{viewingVoucher.notes}</p>
                    </div>
                  )}
                </div>

                <div className="w-64 bg-slate-50 p-3 rounded-lg border border-slate-200 text-xs space-y-2">
                  <div className="flex justify-between text-slate-505">
                    <span>إجمالي الوحدات:</span>
                    <span className="font-mono font-bold text-slate-800">{viewingVoucher.totalQuantity}</span>
                  </div>
                  <div className="border-t border-slate-300 pt-2 font-bold text-sm text-blue-800 flex justify-between">
                    <span>إجمالي قيمة السند:</span>
                    <span className="font-mono font-black">{(viewingVoucher.totalValuation ?? 0).toLocaleString()} {currencySymbol}</span>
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
                  <span className="font-bold text-slate-400 block mb-12">أمين المستودع المستلم</span>
                  <div className="border-t border-slate-300 mx-6 pt-1 font-semibold text-slate-700">التوقيع والتاريخ</div>
                </div>
                <div>
                  <span className="font-bold text-slate-400 block mb-12">اعتماد الإدارة / المدير المالي</span>
                  <div className="border-t border-slate-300 mx-6 pt-1 font-semibold text-slate-700">التوقيع والتاريخ</div>
                </div>
              </div>

              {/* Printed QR Code placeholder */}
              <div className="hidden print:flex flex-col items-center justify-center pt-8 text-center text-[9px] text-slate-400 font-bold border-t border-slate-100">
                <div className="w-16 h-16 bg-slate-100 border border-slate-300 rounded flex items-center justify-center mb-1 text-[8px] font-mono text-center">QR CODE</div>
                <span>سند أرصدة افتتاحية معتمد تشغيلياً بالنظام المالي للمؤسسة</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
