import React, { useState, useMemo, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../contexts/LanguageContext';
import { useErp } from '../../contexts/ErpContext';
import { 
  FileText, Search, Plus, Trash2, Printer, CheckCircle, XCircle, 
  AlertTriangle, Package, ChevronRight, Eye, User, FileSpreadsheet, Info, Calendar, Clock
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { salesPagesConfig } from '../../data/salesPagesData';

interface QuoteItem {
  itemId: string;
  code: string;
  name: string;
  unit: string;
  qty: number;
  price: number;
  tax: number;
  total: number;
}

interface SalesQuote {
  id: string;
  code: string;
  date: string;
  validUntil: string;
  customerId: string;
  customerName: string;
  status: 'Draft' | 'Sent' | 'Approved' | 'Expired';
  items: QuoteItem[];
  subtotal: number;
  tax: number;
  total: number;
  notes?: string;
  deliveryPeriod?: string; // فترة التوريد المتوقعة
  warrantyPeriod?: string; // فترة الضمان
}

export function SalesQuotesPage() {
  const { lang, dir } = useLanguage();
  const { 
    items: erpItems, 
    customers: erpCustomers, 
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

  // Load quotes from localStorage with fallback to initial config data
  const [quotes, setQuotes] = useState<SalesQuote[]>(() => {
    const saved = localStorage.getItem('generic_page_المبيعات_عروض الأسعار');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed.map((q: any) => ({
            id: q.id || Date.now().toString(),
            code: q.code || `QT-${Date.now()}`,
            date: q.date || new Date().toISOString().split('T')[0],
            validUntil: q.validUntil || new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // +15 days default
            customerId: q.customerId || '1',
            customerName: q.customerName || q.customer || 'عميل عام',
            status: q.status || 'Sent',
            items: Array.isArray(q.items) ? q.items : [
              { itemId: '2', code: 'ITM-02', name: 'شاشة سامسونج OLED', unit: 'قطعة', qty: 5, price: 800, tax: 600, total: 4600 }
            ],
            subtotal: q.subtotal || 4000,
            tax: q.tax || 600,
            total: typeof q.total === 'number' ? q.total : parseFloat(String(q.total || '').replace(/[^\d.]/g, '')) || 4600,
            notes: q.notes || '',
            deliveryPeriod: q.deliveryPeriod || 'خلال 3 أيام عمل من التعميد',
            warrantyPeriod: q.warrantyPeriod || 'سنتين ضمان الوكيل'
          }));
        }
      } catch (e) {}
    }
    const conf = salesPagesConfig.find(p => p.path === 'quotes');
    const init = conf ? conf.initialData : [];
    return init.map((q: any) => ({
      id: q.id || Date.now().toString(),
      code: q.code || `QT-2026-00${q.id}`,
      date: q.date || '2026-06-14',
      validUntil: '2026-06-30',
      customerId: q.id === '1' ? '1' : q.id === '2' ? '2' : '3',
      customerName: q.customer || 'عميل عام',
      status: q.code === 'QT-2026-001' ? 'Approved' : q.code === 'QT-2026-002' ? 'Sent' : 'Draft',
      items: [
        { itemId: '2', code: 'ITM-02', name: 'شاشة سامسونج OLED', unit: 'قطعة', qty: 2, price: 800, tax: 240, total: 1840 }
      ],
      subtotal: 1600,
      tax: 240,
      total: parseFloat(String(q.total || '').replace(/[^\d.]/g, '')) || 1840,
      notes: '',
      deliveryPeriod: 'خلال 3 أيام عمل',
      warrantyPeriod: 'سنتين'
    }));
  });

  // Save to localStorage
  useEffect(() => {
    localStorage.setItem('generic_page_المبيعات_عروض الأسعار', JSON.stringify(quotes));
    window.dispatchEvent(new Event('erp-sync'));
  }, [quotes]);

  // UI Control states
  const [searchQuery, setSearchQuery] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [viewingQuote, setViewingQuote] = useState<SalesQuote | null>(null);

  // Form states
  const [customerId, setCustomerId] = useState('');
  const [validUntil, setValidUntil] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 15); // Default 15 days validity
    return d.toISOString().split('T')[0];
  });
  const [status, setStatus] = useState<'Draft' | 'Sent' | 'Approved' | 'Expired'>('Sent');
  const [notes, setNotes] = useState('');
  const [deliveryPeriod, setDeliveryPeriod] = useState('خلال 3 أيام عمل من التعميد');
  const [warrantyPeriod, setWarrantyPeriod] = useState('ضمان لمدة سنتين شامل قطع الغيار');
  const [selectedItems, setSelectedItems] = useState<QuoteItem[]>([]);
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

  // Filtered Quotes
  const filteredQuotes = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return quotes;
    return quotes.filter(qt => 
      qt.code.toLowerCase().includes(q) || 
      qt.customerName.toLowerCase().includes(q) ||
      (qt.notes && qt.notes.toLowerCase().includes(q))
    );
  }, [quotes, searchQuery]);

  // Add Item to Grid
  const handleAddItem = () => {
    if (!currentItemId) return;
    const item = erpItems.find(i => i.id === currentItemId);
    if (!item) return;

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
      alert(lang === 'ar' ? 'الرجاء إضافة صنف واحد على الأقل لعرض السعر' : 'Please add at least one item to the quotation');
      return;
    }

    const customer = erpCustomers.find(c => c.id === customerId);

    const newQuote: SalesQuote = {
      id: Date.now().toString(),
      code: `QT-${new Date().getFullYear()}-${String(quotes.length + 1).padStart(3, '0')}`,
      date: new Date().toISOString().split('T')[0],
      validUntil,
      customerId,
      customerName: customer ? customer.name : 'عميل عام',
      status,
      items: selectedItems,
      subtotal: formSubtotal,
      tax: formTax,
      total: formTotal,
      notes,
      deliveryPeriod,
      warrantyPeriod
    };

    setQuotes(prev => [newQuote, ...prev]);
    setIsFormOpen(false);
    setSelectedItems([]);
    setNotes('');
    setStatus('Sent');
  };

  // Delete Quote
  const handleDeleteQuote = (id: string) => {
    if (confirm(lang === 'ar' ? 'هل أنت متأكد من حذف عرض السعر هذا؟' : 'Are you sure you want to delete this quotation?')) {
      setQuotes(prev => prev.filter(q => q.id !== id));
    }
  };

  return (
    <div className="space-y-6 text-right" dir="rtl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <FileText className="w-7 h-7 text-blue-600" />
            عروض الأسعار المكتوبة (Sales Quotations)
          </h1>
          <div className="flex items-center gap-2 mt-1.5 text-xs text-slate-500">
            <Link to="/sales" className="hover:text-blue-600">المبيعات</Link>
            <span>/</span>
            <span>مستندات وعمليات</span>
            <span>/</span>
            <span className="text-slate-800 font-semibold">عروض الأسعار</span>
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
            إنشاء عرض سعر جديد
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
              placeholder="البحث برقم العرض أو العميل..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white border border-slate-300 rounded-lg py-2 pl-3 pr-9 text-xs outline-none focus:ring-2 focus:ring-blue-500 transition-shadow"
            />
          </div>
        </div>

        {/* Quotes Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-right text-slate-600">
            <thead className="text-xs text-slate-500 uppercase bg-slate-50 border-b border-slate-200">
              <tr>
                <th scope="col" className="px-6 py-4 font-bold text-slate-700">رقم العرض الكودي</th>
                <th scope="col" className="px-6 py-4 font-bold text-slate-700">تاريخ الإصدار</th>
                <th scope="col" className="px-6 py-4 font-bold text-slate-700">تاريخ انتهاء الصلاحية</th>
                <th scope="col" className="px-6 py-4 font-bold text-slate-700">العميل المستهدف</th>
                <th scope="col" className="px-6 py-4 font-bold text-slate-700">المجموع شامل الضريبة</th>
                <th scope="col" className="px-6 py-4 font-bold text-slate-700 text-center">حالة العرض</th>
                <th scope="col" className="px-6 py-4 font-bold text-slate-700 text-center">الإجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredQuotes.length > 0 ? (
                filteredQuotes.map(quote => (
                  <tr key={quote.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4 font-mono font-bold text-blue-600 whitespace-nowrap">{quote.code}</td>
                    <td className="px-6 py-4 text-slate-500 whitespace-nowrap">{quote.date}</td>
                    <td className="px-6 py-4 text-slate-500 whitespace-nowrap flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      <span>{quote.validUntil}</span>
                    </td>
                    <td className="px-6 py-4 font-bold text-slate-800 whitespace-nowrap">{quote.customerName}</td>
                    <td className="px-6 py-4 font-bold text-slate-850 whitespace-nowrap" dir="ltr">
                      {quote.total.toLocaleString()} {currencySymbol}
                    </td>
                    <td className="px-6 py-4 text-center whitespace-nowrap">
                      <span className={cn(
                        "px-2.5 py-1 rounded-full text-[10px] font-bold border",
                        quote.status === 'Approved'
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200" 
                          : quote.status === 'Expired'
                          ? "bg-red-50 text-red-700 border-red-200"
                          : quote.status === 'Sent'
                          ? "bg-blue-50 text-blue-700 border-blue-200"
                          : "bg-amber-50 text-amber-700 border-amber-200"
                      )}>
                        {quote.status === 'Approved' ? 'مقبول ومعتمد' : quote.status === 'Expired' ? 'منتهي الصلاحية' : quote.status === 'Sent' ? 'مرسل للعميل' : 'مسودة مؤقتة'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center whitespace-nowrap">
                      <div className="flex items-center justify-center gap-1.5">
                        <button 
                          onClick={() => setViewingQuote(quote)}
                          className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-md transition"
                          title="عرض تفاصيل العرض"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => {
                            setViewingQuote(quote);
                            setTimeout(() => window.print(), 150);
                          }}
                          className="p-1.5 text-slate-400 hover:text-indigo-650 hover:bg-indigo-50 rounded-md transition"
                          title="طباعة عرض السعر"
                        >
                          <Printer className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => handleDeleteQuote(quote.id)}
                          className="p-1.5 text-slate-400 hover:text-red-650 hover:bg-red-50 rounded-md transition"
                          title="حذف العرض"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-slate-400 font-bold">لا توجد عروض أسعار مطابقة للبحث</td>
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
                <FileText className="w-5 h-5 text-blue-600" />
                تحرير مستند عرض سعر جديد
              </h3>
              <button onClick={() => setIsFormOpen(false)} className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-100 transition">
                <XCircle className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-6 flex-1 text-slate-700">
              {/* Top Details Grid */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-100">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">العميل المستهدف*</label>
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
                  <label className="block text-xs font-bold text-slate-600 mb-1">تاريخ صلاحية العرض*</label>
                  <input 
                    type="date"
                    required
                    value={validUntil}
                    onChange={(e) => setValidUntil(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-lg py-2 px-3 text-xs outline-none focus:ring-2 focus:ring-blue-500 font-bold font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">حالة العرض*</label>
                  <select 
                    required
                    value={status}
                    onChange={(e) => setStatus(e.target.value as any)}
                    className="w-full bg-white border border-slate-350 rounded-lg py-2 px-3 text-xs outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="Draft">مسودة (Draft)</option>
                    <option value="Sent">مرسل للعميل (Sent)</option>
                    <option value="Approved">مقبول ومعتمد (Approved)</option>
                    <option value="Expired">منتهي الصلاحية (Expired)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">تاريخ المستند</label>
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
                  إضافة بنود الأصناف والخدمات لعرض السعر
                </h4>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                  <div className="md:col-span-2">
                    <label className="block text-xs font-bold text-slate-600 mb-1">اختر الصنف/الخدمة من الدليل*</label>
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
                      <th className="px-4 py-3 text-center">سعر الوحدة مقترح</th>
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

              {/* Terms & Info grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">فترة التوريد المتوقعة (Delivery period)</label>
                  <input 
                    type="text" 
                    value={deliveryPeriod}
                    onChange={(e) => setDeliveryPeriod(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-lg py-2 px-3 text-xs outline-none focus:ring-2 focus:ring-blue-500 font-bold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">شروط الضمان والدعم الفني (Warranty terms)</label>
                  <input 
                    type="text" 
                    value={warrantyPeriod}
                    onChange={(e) => setWarrantyPeriod(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-lg py-2 px-3 text-xs outline-none focus:ring-2 focus:ring-blue-500 font-bold"
                  />
                </div>
              </div>

              {/* Bottom Layout - Notes & Summary */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4 border-t border-slate-200">
                {/* Notes Input */}
                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-slate-600 mb-1">شروط وأحكام العرض المالية والإدارية</label>
                  <textarea 
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="شروط الدفع المسبق، تفاصيل التجميع، سياسة الدعم بعد التركيب..."
                    className="w-full bg-white border border-slate-300 rounded-lg py-2.5 px-3 text-xs outline-none focus:ring-2 focus:ring-blue-500 h-24 resize-none"
                  />
                </div>

                {/* Summary Box */}
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/80 space-y-3">
                  <div className="flex justify-between text-xs text-slate-500">
                    <span>المجموع الصافي:</span>
                    <span className="font-mono font-bold">{formSubtotal.toLocaleString()} {currencySymbol}</span>
                  </div>
                  <div className="flex justify-between text-xs text-slate-500">
                    <span>ضريبة القيمة المضافة ({defaultTaxPercent}%):</span>
                    <span className="font-mono font-bold">{formTax.toLocaleString()} {currencySymbol}</span>
                  </div>
                  <div className="border-t border-slate-200 pt-2.5 flex justify-between text-sm font-bold text-slate-800">
                    <span>المجموع الإجمالي للعرض:</span>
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
                  className="px-5 py-2.5 text-xs font-bold text-white hover:bg-blue-700 bg-blue-600 rounded-lg transition shadow-sm cursor-pointer"
                >
                  حفظ عرض السعر
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Quotation Print Preview Modal */}
      {viewingQuote && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/65 backdrop-blur-sm print:relative print:p-0 print:bg-white print:z-0">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-3xl overflow-hidden flex flex-col max-h-[95vh] print:shadow-none print:rounded-none print:max-h-full print:w-full">
            {/* Modal Header (Hidden on Print) */}
            <div className="flex justify-between items-center p-4 border-b border-slate-200 bg-slate-50 print:hidden">
              <h3 className="font-bold text-sm text-slate-800">تفاصيل مستند عرض سعر رسمي للعميل</h3>
              <div className="flex gap-2">
                <button 
                  onClick={() => window.print()}
                  className="flex items-center gap-1 bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  طباعة
                </button>
                <button 
                  onClick={() => setViewingQuote(null)} 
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
                  عرض سعر تجاري (Commercial Quotation Voucher)
                </div>
              </div>

              {/* Voucher Meta Info Grid */}
              <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200/50 text-xs">
                <div className="space-y-1.5">
                  <div className="flex gap-2">
                    <span className="text-slate-400 font-bold">رقم عرض السعر:</span>
                    <span className="font-mono font-black text-blue-700">{viewingQuote.code}</span>
                  </div>
                  <div className="flex gap-2">
                    <span className="text-slate-400 font-bold">تاريخ الإصدار:</span>
                    <span className="font-bold">{viewingQuote.date}</span>
                  </div>
                  <div className="flex gap-2">
                    <span className="text-slate-400 font-bold">صلاحية العرض حتى:</span>
                    <span className="font-bold text-red-650 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {viewingQuote.validUntil}
                    </span>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex gap-2">
                    <span className="text-slate-400 font-bold">موجه إلى السادة:</span>
                    <span className="font-bold">{viewingQuote.customerName}</span>
                  </div>
                  <div className="flex gap-2">
                    <span className="text-slate-400 font-bold">مدة التوريد المتوقعة:</span>
                    <span className="font-bold text-slate-700">{viewingQuote.deliveryPeriod}</span>
                  </div>
                  <div className="flex gap-2">
                    <span className="text-slate-400 font-bold">مدة الضمان المعتمدة:</span>
                    <span className="font-bold text-slate-700">{viewingQuote.warrantyPeriod}</span>
                  </div>
                </div>
              </div>

              {/* Items Grid Table */}
              <div className="border border-slate-300 rounded-lg overflow-hidden">
                <table className="w-full text-xs text-right text-slate-700">
                  <thead className="bg-slate-100 border-b border-slate-350 text-slate-900 font-bold">
                    <tr>
                      <th className="px-4 py-2.5">كود الصنف</th>
                      <th className="px-4 py-2.5">البيان وصنف الخدمة</th>
                      <th className="px-4 py-2.5 text-center">الكمية المقترحة</th>
                      <th className="px-4 py-2.5 text-center">سعر الوحدة بالعرض</th>
                      <th className="px-4 py-2.5 text-center">الضريبة ({defaultTaxPercent}%)</th>
                      <th className="px-4 py-2.5 text-center">شامل الضريبة</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {viewingQuote.items.map((item, idx) => (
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
                  {viewingQuote.notes && (
                    <div>
                      <span className="font-bold text-slate-650 block mb-1">شروط عامة وأحكام:</span>
                      <p className="bg-slate-50 p-2.5 rounded border border-slate-100 text-slate-605">{viewingQuote.notes}</p>
                    </div>
                  )}
                </div>

                <div className="w-64 bg-slate-50 p-3 rounded-lg border border-slate-200 text-xs space-y-2">
                  <div className="flex justify-between text-slate-505">
                    <span>المجموع الفرعي لعرض السعر:</span>
                    <span className="font-mono font-bold">{viewingQuote.subtotal.toLocaleString()} {currencySymbol}</span>
                  </div>
                  <div className="flex justify-between text-slate-505">
                    <span>ضريبة القيمة المضافة ({defaultTaxPercent}%):</span>
                    <span className="font-mono font-bold">{viewingQuote.tax.toLocaleString()} {currencySymbol}</span>
                  </div>
                  <div className="border-t border-slate-300 pt-2 font-bold text-sm text-blue-800 flex justify-between">
                    <span>المجموع الإجمالي النهائي:</span>
                    <span className="font-mono font-black">{viewingQuote.total.toLocaleString()} {currencySymbol}</span>
                  </div>
                </div>
              </div>

              {/* Printed Signatures Section */}
              <div className="pt-16 border-t-2 border-dashed border-slate-200 grid grid-cols-2 gap-6 text-center text-xs">
                <div>
                  <span className="font-bold text-slate-400 block mb-12">مقدم العرض / مسؤول المبيعات</span>
                  <div className="border-t border-slate-300 mx-6 pt-1 font-semibold text-slate-700">التوقيع والتاريخ</div>
                </div>
                <div>
                  <span className="font-bold text-slate-400 block mb-12">موافقة وتعميد العميل الكريم</span>
                  <div className="border-t border-slate-300 mx-6 pt-1 font-semibold text-slate-700">التوقيع والتاريخ والختم</div>
                </div>
              </div>

              {/* Printed QR Code placeholder */}
              <div className="hidden print:flex flex-col items-center justify-center pt-8 text-center text-[9px] text-slate-400 font-bold border-t border-slate-100">
                <div className="w-16 h-16 bg-slate-100 border border-slate-300 rounded flex items-center justify-center mb-1 text-[8px] font-mono text-center">QR CODE</div>
                <span>مستند عرض سعر مبدئي مبسط مشفر بموجب لوائح هيئة الزكاة والضريبة والجمارك</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
