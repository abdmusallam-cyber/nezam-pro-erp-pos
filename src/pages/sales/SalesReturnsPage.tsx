import React, { useState, useMemo, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../contexts/LanguageContext';
import { useErp } from '../../contexts/ErpContext';
import { 
  FileText, Search, Plus, Trash2, Printer, CheckCircle, XCircle, 
  AlertTriangle, Scan, Package, Sliders, MapPin, FileSpreadsheet,
  ChevronRight, Eye, RefreshCcw, User, ArrowLeftRight
} from 'lucide-react';
import { cn } from '../../lib/utils';

interface ReturnItem {
  itemId: string;
  code: string;
  name: string;
  unit: string;
  barcode: string;
  soldQty: number; // 0 if manually added without invoice link
  returnedQty: number;
  price: number;
  tax: number;
  total: number;
  reason: 'damage' | 'mismatch' | 'unused' | 'other';
  condition: 'good' | 'defective' | 'scrap';
}

interface SalesReturn {
  id: string;
  date: string;
  branch: string;
  storeId: string;
  customerId: string;
  invoiceNumber: string; // 'none' if direct
  status: 'draft' | 'approved' | 'cancelled';
  receiverName: string;
  notes: string;
  items: ReturnItem[];
  itemsCount: number;
  totalQuantities: number;
  totalValue: number;
  taxValue: number;
  discountValue: number;
  netValue: number;
}

const mockSalesInvoices = [
  {
    id: 'INV-1001',
    number: 'INV-1001',
    date: '2026-06-14',
    customerId: '1',
    customerName: 'شركة التميمي العالمية',
    items: [
      { itemId: '1', name: 'لابتوب ديل', qty: 2, price: 3200, total: 6400 },
      { itemId: '2', name: 'شاشة سامسونج', qty: 3, price: 800, total: 2400 }
    ],
    subtotal: 8800,
    tax: 1320,
    total: 10120,
    status: 'paid' as const,
    paymentMethod: 'Cash'
  },
  {
    id: 'INV-1002',
    number: 'INV-1002',
    date: '2026-06-15',
    customerId: '2',
    customerName: 'مؤسسة العلي للمقاولات',
    items: [
      { itemId: '2', name: 'شاشة سامسونج', qty: 1, price: 800, total: 800 },
      { itemId: '3', name: 'طابعة اتش بي', qty: 2, price: 400, total: 800 }
    ],
    subtotal: 1600,
    tax: 240,
    total: 1840,
    status: 'paid' as const,
    paymentMethod: 'Bank Transfer'
  }
];

export function SalesReturnsPage() {
  const { lang, dir } = useLanguage();
  const isWarehousePath = window.location.pathname.startsWith('/warehouses');
  const backPath = isWarehousePath ? '/warehouses' : '/sales';
  const backLabel = isWarehousePath ? (lang === 'ar' ? 'العودة للمستودعات' : 'Back to Warehouses') : (lang === 'ar' ? 'العودة للمبيعات' : 'Back to Sales');
  const { 
    items: erpItems, 
    stores, 
    customers, 
    salesInvoices,
    currencySymbol, 
    currencyCode, 
    setStockBalances, 
    setStockMovements 
  } = useErp();

  const defaultTaxPercent = useMemo(() => {
    return parseFloat(localStorage.getItem('default_tax_percent') || '15') || 15;
  }, []);
  const taxRate = defaultTaxPercent / 100;

  // Load customers from Sales page Customer Data list
  const salesCustomers = useMemo(() => {
    const saved = localStorage.getItem('generic_page_العملاء');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      } catch (e) {
        // fallback
      }
    }
    // Fallback to the context customers
    return customers.map(c => ({
      id: c.id,
      code: c.code,
      name: c.name,
      phone: c.phone || '0501234567',
      limit: '100,000 SAR',
      balance: '12,400 SAR',
      status: c.status || 'نشط'
    }));
  }, [customers]);

  // Combine context and local mock sales invoices
  const allInvoices = useMemo(() => {
    const combined = [...salesInvoices];
    mockSalesInvoices.forEach(m => {
      if (!combined.some(c => c.number === m.number)) {
        combined.push({
          id: m.id,
          number: m.number,
          date: m.date,
          customerId: m.customerId,
          customerName: m.customerName,
          items: m.items.map(itm => ({
            itemId: itm.itemId,
            name: itm.name,
            qty: itm.qty,
            price: itm.price,
            total: itm.total
          })),
          subtotal: m.subtotal,
          tax: m.tax,
          total: m.total,
          status: m.status,
          paymentMethod: m.paymentMethod
        });
      }
    });
    return combined;
  }, [salesInvoices]);

  // Returns State
  const [returns, setReturns] = useState<SalesReturn[]>(() => {
    const saved = localStorage.getItem('erp_sales_returns');
    if (saved) return JSON.parse(saved);
    return [
      {
        id: 'RET-2026-001',
        date: '2026-06-10',
        branch: 'فرع الرياض الرئيسي',
        storeId: '1',
        customerId: '1',
        invoiceNumber: 'INV-1001',
        status: 'approved',
        receiverName: 'عادل العتيبي',
        notes: 'تم فحص وإرجاع الشاشة للعميل لسبب خلل فني طفيف وتم إيداعها بالمستودع',
        items: [
          { itemId: '2', code: 'ITM-002', name: 'شاشة سامسونج', unit: 'قطعة', barcode: '987654321', soldQty: 3, returnedQty: 1, price: 800, tax: 120, total: 920, reason: 'damage', condition: 'defective' }
        ],
        itemsCount: 1,
        totalQuantities: 1,
        totalValue: 800,
        taxValue: 120,
        discountValue: 0,
        netValue: 920
      }
    ];
  });

  useEffect(() => {
    localStorage.setItem('erp_sales_returns', JSON.stringify(returns));
  }, [returns]);

  // UI state
  const [view, setView] = useState<'list' | 'form'>('list');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showCatalog, setShowCatalog] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [itemSearchQuery, setItemSearchQuery] = useState('');
  const [barcodeScanInput, setBarcodeScanInput] = useState('');
  const [scanMessage, setScanMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Form Fields
  const [formId, setFormId] = useState('');
  const [formDate, setFormDate] = useState('');
  const [formBranch, setFormBranch] = useState('فرع الرياض الرئيسي');
  const [formStoreId, setFormStoreId] = useState('1');
  const [formCustomerId, setFormCustomerId] = useState('');
  const [formInvoiceNumber, setFormInvoiceNumber] = useState('none');
  const [formStatus, setFormStatus] = useState<'draft' | 'approved' | 'cancelled'>('draft');
  const [formReceiverName, setFormReceiverName] = useState('أخصائي الجودة والسلامة');
  const [formNotes, setFormNotes] = useState('');
  const [formItems, setFormItems] = useState<ReturnItem[]>([]);

  // Modals
  const [isPrintOpen, setIsPrintOpen] = useState(false);
  const [printReturn, setPrintReturn] = useState<SalesReturn | null>(null);

  const isAlreadyApproved = useMemo(() => {
    if (!editingId) return false;
    return returns.find(r => r.id === editingId)?.status === 'approved';
  }, [editingId, returns]);

  const filteredReturns = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return returns.filter(r => 
      r.id.toLowerCase().includes(q) ||
      r.invoiceNumber.toLowerCase().includes(q) ||
      r.receiverName.toLowerCase().includes(q)
    );
  }, [returns, searchQuery]);

  const filteredErpItems = useMemo(() => {
    const q = itemSearchQuery.toLowerCase().trim();
    if (!q) return erpItems;
    return erpItems.filter(item => 
      item.name.toLowerCase().includes(q) ||
      item.code.toLowerCase().includes(q)
    );
  }, [erpItems, itemSearchQuery]);

  // Load Invoice Items into return items grid
  useEffect(() => {
    if (formInvoiceNumber !== 'none') {
      const selectedInv = allInvoices.find(inv => inv.number === formInvoiceNumber);
      if (selectedInv) {
        // Auto match customer
        const matchedCust = salesCustomers.find(c => c.name === selectedInv.customerName || c.id === selectedInv.customerId);
        if (matchedCust) {
          setFormCustomerId(matchedCust.id);
        } else {
          setFormCustomerId(selectedInv.customerId);
        }
        
        // Map items
        const mapped = selectedInv.items.map(invItm => {
          const erpItm = erpItems.find(e => e.id === invItm.itemId || e.name === invItm.name);
          const subtotal = invItm.qty * invItm.price;
          const taxVal = subtotal * taxRate;
          
          return {
            itemId: invItm.itemId,
            code: erpItm?.code || `ITM-${invItm.itemId}`,
            name: invItm.name,
            unit: erpItm?.unit || 'قطعة',
            barcode: erpItm?.barcode || '',
            soldQty: invItm.qty,
            returnedQty: invItm.qty,
            price: invItm.price,
            tax: Number(taxVal.toFixed(2)),
            total: Number((subtotal + taxVal).toFixed(2)),
            reason: 'unused' as const,
            condition: 'good' as const
          };
        });
        setFormItems(mapped);
      }
    } else {
      // Clear if changed back to 'none' and was loaded from invoice
      if (editingId === null) {
        setFormItems([]);
      }
    }
  }, [formInvoiceNumber, erpItems, allInvoices, salesCustomers, editingId]);

  const handleAddItemFromSystem = (item: any) => {
    const existingIdx = formItems.findIndex(i => i.itemId === item.id);
    if (existingIdx > -1) {
      setFormItems(prev => {
        const copy = [...prev];
        const itm = copy[existingIdx];
        const nextQty = itm.returnedQty + 1;
        const subtotal = nextQty * itm.price;
        const taxVal = subtotal * taxRate;
        copy[existingIdx] = {
          ...itm,
          returnedQty: nextQty,
          tax: Number(taxVal.toFixed(2)),
          total: Number((subtotal + taxVal).toFixed(2))
        };
        return copy;
      });
    } else {
      const subtotal = 1 * item.sellPrice;
      const taxVal = subtotal * taxRate;
      
      const newItm: ReturnItem = {
        itemId: item.id,
        code: item.code,
        name: item.name,
        unit: item.unit,
        barcode: item.barcode,
        soldQty: 0,
        returnedQty: 1,
        price: item.sellPrice,
        tax: Number(taxVal.toFixed(2)),
        total: Number((subtotal + taxVal).toFixed(2)),
        reason: 'unused',
        condition: 'good'
      };
      setFormItems(prev => [...prev, newItm]);
    }
  };

  const handleBarcodeScanSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const barcode = barcodeScanInput.trim();
    if (!barcode) return;

    const foundItem = erpItems.find(i => i.barcode === barcode || i.code === barcode);
    if (!foundItem) {
      setScanMessage({ type: 'error', text: lang === 'ar' ? 'الصنف غير معرف بنظام الباركود!' : 'Item not found!' });
      setTimeout(() => setScanMessage(null), 3000);
      setBarcodeScanInput('');
      return;
    }

    const existingIdx = formItems.findIndex(i => i.itemId === foundItem.id);
    if (existingIdx > -1) {
      setFormItems(prev => {
        const copy = [...prev];
        const itm = copy[existingIdx];
        const nextQty = itm.returnedQty + 1;
        const subtotal = nextQty * itm.price;
        const taxVal = subtotal * taxRate;
        copy[existingIdx] = {
          ...itm,
          returnedQty: nextQty,
          tax: taxVal,
          total: subtotal + taxVal
        };
        return copy;
      });
      setScanMessage({ type: 'success', text: `تم زيادة الكمية المرتجعة للصنف: ${foundItem.name}` });
    } else {
      const subtotal = 1 * foundItem.sellPrice;
      const taxVal = subtotal * taxRate;
      
      const newItm: ReturnItem = {
        itemId: foundItem.id,
        code: foundItem.code,
        name: foundItem.name,
        unit: foundItem.unit,
        barcode: foundItem.barcode,
        soldQty: 0,
        returnedQty: 1,
        price: foundItem.sellPrice,
        tax: Number(taxVal.toFixed(2)),
        total: Number((subtotal + taxVal).toFixed(2)),
        reason: 'unused',
        condition: 'good'
      };
      setFormItems(prev => [...prev, newItm]);
      setScanMessage({ type: 'success', text: `تم إدراج الصنف المرتجع: ${foundItem.name}` });
    }
    setTimeout(() => setScanMessage(null), 3000);
    setBarcodeScanInput('');
  };

  const formCalculations = useMemo(() => {
    let totalQty = 0;
    let totalVal = 0;
    let taxVal = 0;
    
    formItems.forEach(i => {
      totalQty += i.returnedQty;
      totalVal += i.returnedQty * i.price;
      taxVal += i.tax;
    });

    const netValue = totalVal + taxVal;
    return {
      totalQuantities: totalQty,
      totalValue: totalVal,
      itemsCount: formItems.length,
      taxValue: taxVal,
      discountValue: 0,
      netValue
    };
  }, [formItems]);

  const handleOpenAdd = () => {
    setEditingId(null);
    setFormId(`RET-2026-00${returns.length + 1}`);
    setFormDate(new Date().toISOString().split('T')[0]);
    setFormBranch('فرع الرياض الرئيسي');
    setFormStoreId('1');
    setFormCustomerId('');
    setFormInvoiceNumber('none');
    setFormStatus('draft');
    setFormReceiverName('فاحص المرتجعات');
    setFormNotes('');
    setFormItems([]);
    setShowCatalog(false);
    setView('form');
  };

  const handleOpenEdit = (ret: SalesReturn) => {
    if (ret.status === 'approved') {
      alert(lang === 'ar' ? 'تنبيه: هذا السند معتمد ومرحل بالفعل! يمكنك استعراضه فقط، ولن يسمح بتعديل البيانات أو الترحيل مجدداً.' : 'Approved and posted receipt. You can only view it.');
    }
    setEditingId(ret.id);
    setFormId(ret.id);
    setFormDate(ret.date);
    setFormBranch(ret.branch);
    setFormStoreId(ret.storeId);
    setFormCustomerId(ret.customerId);
    setFormInvoiceNumber(ret.invoiceNumber);
    setFormStatus(ret.status);
    setFormReceiverName(ret.receiverName);
    setFormNotes(ret.notes);
    setFormItems(ret.items);
    setShowCatalog(false);
    setView('form');
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formCustomerId || formItems.length === 0) {
      alert(lang === 'ar' ? 'يرجى اختيار العميل وإضافة صنف واحد على الأقل للمردودات' : 'Please select a customer and add at least one item');
      return;
    }

    const newReturn: SalesReturn = {
      id: formId,
      date: formDate,
      branch: formBranch,
      storeId: formStoreId,
      customerId: formCustomerId,
      invoiceNumber: formInvoiceNumber,
      status: formStatus,
      receiverName: formReceiverName,
      notes: formNotes,
      items: formItems,
      ...formCalculations
    };

    const originalReturn = editingId ? returns.find(r => r.id === editingId) : null;
    const isNowApproved = formStatus === 'approved' && (!originalReturn || originalReturn.status !== 'approved');

    if (isNowApproved) {
      // Execute System Linkages
      
      // 1. Stock Updates: return items back to stock
      setStockBalances(prev => {
        const copy = [...prev];
        formItems.forEach(itm => {
          const idx = copy.findIndex(b => b.itemId === itm.itemId && b.storeId === formStoreId);
          if (idx > -1) {
            // increment balance
            copy[idx] = {
              ...copy[idx],
              balance: copy[idx].balance + itm.returnedQty,
              available: copy[idx].available + itm.returnedQty
            };
          } else {
            // insert new balance
            copy.push({
              itemId: itm.itemId,
              storeId: formStoreId,
              balance: itm.returnedQty,
              reserved: 0,
              available: itm.returnedQty
            });
          }
        });
        return copy;
      });

      // 2. Logging Movements
      const newMovements = formItems.map((itm, idx) => ({
        id: `RET-IN-${Date.now()}-${idx}`,
        itemId: itm.itemId,
        storeId: formStoreId,
        type: 'IN' as const, // items coming back IN to the warehouse
        qty: itm.returnedQty,
        reference: formId,
        date: formDate,
        user: formReceiverName
      }));
      setStockMovements(prev => [...newMovements, ...prev]);

      // 3. Customer outstanding balance decrement:
      const savedCustomers = localStorage.getItem('generic_page_العملاء');
      let customerList = savedCustomers ? JSON.parse(savedCustomers) : [];
      if (customerList.length === 0) {
        const erpCustSaved = localStorage.getItem('erp_customers');
        if (erpCustSaved) customerList = JSON.parse(erpCustSaved);
      }
      
      const custIdx = customerList.findIndex((c: any) => c.id === formCustomerId || c.code === formCustomerId);
      if (custIdx > -1) {
        const currentCust = customerList[custIdx];
        const balanceStr = currentCust.balance || '0';
        const balanceVal = parseFloat(balanceStr.replace(/[^0-9.-]+/g, '')) || 0;
        const nextBalance = Math.max(0, balanceVal - formCalculations.netValue);
        customerList[custIdx] = {
          ...currentCust,
          balance: `${nextBalance.toLocaleString()} ${currencySymbol}`
        };
        localStorage.setItem('generic_page_العملاء', JSON.stringify(customerList));
        localStorage.setItem('erp_customers', JSON.stringify(customerList));
      }

      // 4. Accounting Entries:
      const jvKey = 'generic_page_قيد اليومية';
      const savedJvs = localStorage.getItem(jvKey);
      let jvsList = savedJvs ? JSON.parse(savedJvs) : [];
      const customerName = salesCustomers.find(c => c.id === formCustomerId)?.name || salesCustomers.find(c => c.code === formCustomerId)?.name || 'عميل خارجي';
      
      const newJv = {
        id: `jv-ret-${Date.now()}`,
        entry_id: `JV-${formId}`,
        ref_no: formId,
        date: formDate,
        description: `قيد إثبات مردودات مبيعات إذن الإرجاع ${formId} للعميل ${customerName} - قيمة المردودات: ${formCalculations.totalValue.toLocaleString()} ${currencySymbol}، ضريبة المخرجات المستردة: ${formCalculations.taxValue.toLocaleString()} ${currencySymbol}، صافي الرصيد المخصوم من حساب العميل: ${formCalculations.netValue.toLocaleString()} ${currencySymbol}`,
        value: `${formCalculations.netValue.toLocaleString()} ${currencyCode}`,
        status: 'معتمد ومرحل بالدفاتر التاريخية'
      };
      localStorage.setItem(jvKey, JSON.stringify([newJv, ...jvsList]));
    }

    if (editingId) {
      setReturns(prev => prev.map(r => r.id === editingId ? newReturn : r));
    } else {
      setReturns(prev => [newReturn, ...prev]);
    }

    setView('list');
  };

  const handleDelete = (id: string) => {
    const ret = returns.find(r => r.id === id);
    if (ret?.status === 'approved') {
      alert(lang === 'ar' ? 'لا يمكن حذف المردودات المعتمدة والمرحلة مالياً لحفظ التوازن المالي والجرد!' : 'Approved returns cannot be deleted.');
      return;
    }
    if (confirm(lang === 'ar' ? 'هل أنت متأكد من حذف إذن المرتجع نهائياً؟' : 'Are you sure you want to delete this return?')) {
      setReturns(prev => prev.filter(r => r.id !== id));
    }
  };

  const handlePrint = (ret: SalesReturn) => {
    setPrintReturn(ret);
    setIsPrintOpen(true);
  };

  return (
    <div className="space-y-6">
      {view === 'list' ? (
        <div className="space-y-6">
          {/* Header */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div className="flex items-start gap-3">
              <Link 
                to={backPath}
                className="flex items-center justify-center p-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition border border-slate-300 shadow-sm cursor-pointer"
                title={backLabel}
              >
                <ChevronRight className="h-5 w-5 shrink-0" />
              </Link>
              <div>
                <h1 className="text-2xl font-bold text-slate-800">مردودات ومستندات مرتجع المبيعات (Sales Returns)</h1>
                <p className="text-sm text-slate-400 mt-1">تسجيل وإثبات عمليات استرجاع السلع والخدمات المباعة للعملاء وإعادتها للمخازن وتحديث حساباتهم المالية.</p>
              </div>
            </div>
            <button 
              onClick={handleOpenAdd}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg font-bold text-xs shadow-sm cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              إعداد مستند مرتجع مبيعات
            </button>
          </div>

          {/* Filters Bar */}
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row gap-4 justify-between items-center">
            <div className="relative w-full md:w-80">
              <Search className={cn("absolute top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400", dir === 'rtl' ? 'right-3' : 'left-3')} />
              <input 
                type="text" 
                placeholder="البحث برقم المرتجع، الفاتورة الأصلية..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={cn(
                  "w-full bg-white border border-slate-300 rounded-lg py-2.5 text-xs font-semibold outline-none focus:ring-2 focus:ring-blue-500/30 text-slate-800",
                  dir === 'rtl' ? 'pl-3 pr-10' : 'pl-10 pr-3'
                )}
              />
            </div>
          </div>

          {/* Table */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-right text-slate-500">
                <thead className="text-xs text-slate-500 bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="px-5 py-3.5 font-semibold text-slate-700">رقم المرتجع</th>
                    <th className="px-5 py-3.5 font-semibold text-slate-700">التاريخ</th>
                    <th className="px-5 py-3.5 font-semibold text-slate-700">العميل</th>
                    <th className="px-5 py-3.5 font-semibold text-slate-700">الفاتورة الأصلية</th>
                    <th className="px-5 py-3.5 font-semibold text-slate-700">مستودع الاستلام</th>
                    <th className="px-5 py-3.5 font-semibold text-slate-700">القيمة الإجمالية</th>
                    <th className="px-5 py-3.5 font-semibold text-slate-700">الحالة</th>
                    <th className="px-5 py-3.5 font-semibold text-slate-700 text-center">الإجراءات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-xs">
                  {filteredReturns.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="px-5 py-12 text-center text-slate-400 font-medium">لا توجد مستندات مرتجع مبيعات مسجلة تطابق البحث.</td>
                    </tr>
                  ) : (
                    filteredReturns.map(ret => {
                      const customerName = salesCustomers.find(c => c.id === ret.customerId)?.name || salesCustomers.find(c => c.code === ret.customerId)?.name || 'عميل غير محدد';
                      const storeName = stores.find(st => st.id === ret.storeId)?.name || 'مستودع فرعي';
                      return (
                        <tr key={ret.id} className="hover:bg-slate-50">
                          <td className="px-5 py-4 font-bold text-blue-600 font-mono">{ret.id}</td>
                          <td className="px-5 py-4 font-mono text-slate-400">{ret.date}</td>
                          <td className="px-5 py-4 font-semibold text-slate-800">{customerName}</td>
                          <td className="px-5 py-4 font-mono font-semibold text-slate-600">{ret.invoiceNumber === 'none' ? 'إرجاع مباشر (بدون فاتورة)' : ret.invoiceNumber}</td>
                          <td className="px-5 py-4 text-slate-500 font-medium">{storeName}</td>
                          <td className="px-5 py-4 font-bold text-slate-800 font-mono">{ret.netValue.toLocaleString()} {currencySymbol}</td>
                          <td className="px-5 py-4">
                            <span className={cn(
                              "px-2 py-0.5 rounded-full font-bold text-[10px]",
                              ret.status === 'approved' ? "bg-emerald-50 text-emerald-700 border border-emerald-300" :
                              ret.status === 'cancelled' ? "bg-red-50 text-red-700 border border-red-300" :
                              "bg-amber-50 text-amber-700 border border-amber-300"
                            )}>
                              {ret.status === 'approved' ? 'معتمد ومرحل' :
                               ret.status === 'cancelled' ? 'ملغي' : 'مسودة'}
                            </span>
                          </td>
                          <td className="px-5 py-4 text-center">
                            <div className="flex items-center justify-center gap-2">
                              <button 
                                onClick={() => handleOpenEdit(ret)}
                                className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-md cursor-pointer"
                                title="تعديل أو عرض التفاصيل"
                              >
                                <Eye className="h-4 w-4" />
                              </button>
                              <button 
                                onClick={() => handlePrint(ret)}
                                className="p-1.5 text-slate-400 hover:text-slate-800 hover:bg-slate-100 rounded-md cursor-pointer"
                                title="طباعة المستند"
                              >
                                <Printer className="h-4 w-4" />
                              </button>
                              <button 
                                onClick={() => handleDelete(ret.id)}
                                className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md cursor-pointer"
                                title="حذف"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSave} className="space-y-6">
          {isAlreadyApproved && (
            <div className="bg-amber-50 border border-amber-200 p-4 rounded-xl flex items-center gap-3 text-xs text-amber-800 font-semibold shadow-sm">
              <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
              <div>
                <p className="font-extrabold text-amber-900">هذا السند معتمد ومرحل بالكامل بالدفاتر والمستودعات</p>
                <p className="text-[10px] text-amber-700 mt-0.5">لا يمكن تعديل البيانات أو الحذف أو الترحيل مجدداً لضمان سلامة الدفاتر المحاسبية وأرصدة العملاء والمنتجات.</p>
              </div>
            </div>
          )}

          {/* Header Title with Back Button */}
          <div className="flex justify-between items-center border-b border-slate-200 pb-4">
            <div className="flex items-center gap-2">
              <button 
                type="button" 
                onClick={() => setView('list')}
                className="p-1 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-md cursor-pointer"
              >
                <ChevronRight className="h-6 w-6" />
              </button>
              <div>
                <h1 className="text-xl font-bold text-slate-800">
                  {editingId ? (isAlreadyApproved ? `تفاصيل مستند المرتجع: ${editingId}` : `تعديل مستند المرتجع: ${editingId}`) : 'إعداد مستند مرتجع مبيعات جديد'}
                </h1>
                <p className="text-xs text-slate-400">فحص جودة السلع المرجعة وإعادتها لأرصدة المخازن وتخفيض مديونية العميل</p>
              </div>
            </div>

            <div className="flex gap-2">
              <button 
                type="button"
                onClick={() => setView('list')}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-bold text-xs cursor-pointer border border-slate-300"
              >
                {isAlreadyApproved ? 'إغلاق' : 'إلغاء'}
              </button>
              {!isAlreadyApproved && (
                <button 
                  type="submit"
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold text-xs shadow-sm cursor-pointer"
                >
                  حفظ المستند
                </button>
              )}
            </div>
          </div>

          <fieldset disabled={isAlreadyApproved} className="w-full min-w-0">
            <div className="space-y-6">
              {/* Form Header Card */}
              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
                <h3 className="font-bold text-slate-800 text-xs border-b border-slate-100 pb-2">🧾 أولاً: بيانات المرتجع الإدارية (Header)</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {/* Return Document ID */}
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 mb-1">رقم سند الإرجاع</label>
                    <input 
                      type="text" 
                      value={formId}
                      onChange={(e) => setFormId(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-300 rounded-lg py-2 px-3 text-xs font-mono font-bold text-slate-600 outline-none"
                      readOnly={!editingId}
                    />
                  </div>

                  {/* Return Date */}
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 mb-1">تاريخ المرتجع</label>
                    <input 
                      type="date" 
                      value={formDate}
                      onChange={(e) => setFormDate(e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded-lg py-2 px-3 text-xs font-mono outline-none"
                      required
                    />
                  </div>

                  {/* Branch */}
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 mb-1">الفرع</label>
                    <select 
                      value={formBranch}
                      onChange={(e) => setFormBranch(e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded-lg py-2 px-3 text-xs font-semibold outline-none cursor-pointer"
                    >
                      <option value="فرع الرياض الرئيسي">فرع الرياض الرئيسي</option>
                      <option value="فرع المنطقة الغربية - جدة">فرع المنطقة الغربية - جدة</option>
                      <option value="فرع المنطقة الشرقية - الدمام">فرع المنطقة الشرقية - الدمام</option>
                    </select>
                  </div>

                  {/* Destination Store */}
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 mb-1">المخزن المستلم (الوجهة)</label>
                    <select 
                      value={formStoreId}
                      onChange={(e) => setFormStoreId(e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded-lg py-2 px-3 text-xs font-semibold outline-none cursor-pointer"
                    >
                      {stores.map(st => (
                        <option key={st.id} value={st.id}>{st.name}</option>
                      ))}
                    </select>
                  </div>

                  {/* Original Invoice Selector (Link) */}
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 mb-1">مرتبط بفاتورة مبيعات أصلية</label>
                    <select 
                      value={formInvoiceNumber}
                      onChange={(e) => setFormInvoiceNumber(e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded-lg py-2.5 px-3 text-xs font-mono font-bold text-indigo-700 outline-none cursor-pointer"
                    >
                      <option value="none">بدون فاتورة (إرجاع حر مباشر)</option>
                      {allInvoices.map(inv => (
                        <option key={inv.id} value={inv.number}>{inv.number} - {inv.customerName}</option>
                      ))}
                    </select>
                  </div>

                  {/* Customer Selector */}
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 mb-1">العميل</label>
                    <select 
                      value={formCustomerId}
                      onChange={(e) => setFormCustomerId(e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded-lg py-2.5 px-3 text-xs font-semibold outline-none cursor-pointer"
                      required
                    >
                      <option value="">اختر العميل...</option>
                      {salesCustomers.map(cust => (
                        <option key={cust.id} value={cust.id}>{cust.code} - {cust.name}</option>
                      ))}
                    </select>
                  </div>

                  {/* Return Status */}
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 mb-1">حالة السند</label>
                    <select 
                      value={formStatus}
                      onChange={(e) => setFormStatus(e.target.value as any)}
                      className="w-full bg-white border border-slate-300 rounded-lg py-2 px-3 text-xs font-bold outline-none cursor-pointer"
                    >
                      <option value="draft">مسودة</option>
                      <option value="approved">معتمد ومرحل للمخزن والمالية</option>
                      <option value="cancelled">ملغي</option>
                    </select>
                  </div>

                  {/* Receiver Name */}
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 mb-1">الفاحص / المستلم (الموظف)</label>
                    <input 
                      type="text" 
                      value={formReceiverName}
                      onChange={(e) => setFormReceiverName(e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded-lg py-2 px-3 text-xs outline-none"
                      required
                    />
                  </div>

                  {/* Notes */}
                  <div className="md:col-span-2">
                    <label className="block text-[11px] font-bold text-slate-500 mb-1">ملاحظات وسبب الإرجاع العام</label>
                    <input 
                      type="text" 
                      value={formNotes}
                      onChange={(e) => setFormNotes(e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded-lg py-2 px-3 text-xs outline-none"
                      placeholder="اكتب أية ملاحظات بخصوص شحن السلع أو حالتها..."
                    />
                  </div>
                </div>
              </div>

              {/* Barcode scanner and Quick item add */}
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-5 rounded-xl border border-blue-100 shadow-sm flex flex-col lg:flex-row gap-4 items-center justify-between">
                <div className="flex items-center gap-2 w-full lg:w-auto">
                  <Scan className="w-5 h-5 text-blue-600 animate-pulse" />
                  <div>
                    <h4 className="font-bold text-slate-800 text-xs">🔍 جهاز إدخال الباركود للمرتجعات</h4>
                    <p className="text-[10px] text-slate-400 mt-0.5">اكتب باركود الصنف أو رمزه واضغط Enter لإدراجه في الجدول تلقائياً</p>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto items-stretch sm:items-center">
                  <form onSubmit={handleBarcodeScanSubmit} className="flex gap-2 flex-1 sm:w-80">
                    <input 
                      type="text" 
                      placeholder="اكتب الباركود أو الكود واضغط Enter..." 
                      value={barcodeScanInput}
                      onChange={(e) => setBarcodeScanInput(e.target.value)}
                      className="bg-white border border-slate-300 rounded-lg py-2 px-3 text-xs outline-none font-mono text-slate-800 flex-1"
                    />
                    <button 
                      type="submit" 
                      className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold text-xs cursor-pointer transition-all active:scale-95"
                    >
                      إدراج سريع
                    </button>
                  </form>

                  <button 
                    type="button"
                    onClick={() => setShowCatalog(!showCatalog)}
                    className={cn(
                      "px-4 py-2 rounded-lg font-bold text-xs cursor-pointer flex items-center justify-center gap-2 border transition-all active:scale-95",
                      showCatalog 
                        ? "bg-blue-100 text-blue-800 border-blue-300 hover:bg-blue-200" 
                        : "bg-white text-slate-700 border-slate-300 hover:bg-slate-50"
                    )}
                  >
                    <Package className="w-4 h-4 text-blue-600" />
                    {showCatalog ? 'إخفاء دليل الأصناف' : 'تصفح دليل الأصناف'}
                  </button>
                </div>

                {scanMessage && (
                  <span className={cn(
                    "px-3 py-1.5 rounded-lg text-xs font-bold ml-2 animate-bounce",
                    scanMessage.type === 'success' ? "bg-emerald-100 text-emerald-800" : "bg-red-100 text-red-800"
                  )}>
                    {scanMessage.text}
                  </span>
                )}
              </div>

              {/* دليل أصناف النظام (Inline Selector) */}
              {showCatalog && (
                <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4 transition-all duration-300 ease-in-out">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-slate-100 pb-3">
                    <div>
                      <h3 className="font-bold text-slate-800 text-xs flex items-center gap-2">
                        <Package className="w-4 h-4 text-blue-600" />
                        📦 دليل أصناف النظام لإدراج المرتجعات السريع
                      </h3>
                      <p className="text-[10px] text-slate-400 mt-1">اضغط على بطاقة أي صنف بالأسفل لإضافته مباشرة أو زيادة كميته المرتجعة أدناه</p>
                    </div>
                    
                    {/* Search box for items */}
                    <div className="relative w-full sm:w-72">
                      <Search className="absolute top-1/2 -translate-y-1/2 right-2.5 h-3.5 w-3.5 text-slate-400" />
                      <input 
                        type="text"
                        placeholder="بحث سريع باسم الصنف أو الكود..."
                        value={itemSearchQuery}
                        onChange={(e) => setItemSearchQuery(e.target.value)}
                        disabled={isAlreadyApproved}
                        className="w-full bg-slate-50 border border-slate-300 rounded-lg py-1.5 pl-3 pr-8 text-[11px] outline-none focus:ring-2 focus:ring-blue-500/30 text-slate-800"
                      />
                    </div>
                  </div>

                  {/* Items list inline grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 max-h-[170px] overflow-y-auto p-1 text-right">
                    {filteredErpItems.length === 0 ? (
                      <div className="col-span-full text-center py-6 text-[11px] text-slate-400">لا توجد أصناف تطابق البحث</div>
                    ) : (
                      filteredErpItems.map(item => {
                        const addedItem = formItems.find(fi => fi.itemId === item.id);
                        return (
                          <div 
                            key={item.id}
                            onClick={() => !isAlreadyApproved && handleAddItemFromSystem(item)}
                            className={cn(
                              "p-3 rounded-lg border text-right transition cursor-pointer flex flex-col justify-between gap-1 select-none",
                              addedItem 
                                ? "bg-blue-50/50 border-blue-200 hover:bg-blue-50" 
                                : "bg-slate-50/30 border-slate-200 hover:border-blue-300 hover:bg-blue-50/10",
                              isAlreadyApproved && "cursor-not-allowed hover:bg-slate-50/30 hover:border-slate-200"
                            )}
                          >
                            <div className="flex justify-between items-start">
                              <div className="min-w-0 flex-1">
                                <p className="font-bold text-[11px] text-slate-700 truncate">{item.name}</p>
                                <p className="text-[9px] text-slate-400 font-mono mt-0.5">{item.code}</p>
                              </div>
                              {!isAlreadyApproved && (
                                <div className="shrink-0 mr-2">
                                  {addedItem ? (
                                    <span className="bg-emerald-100 text-emerald-800 font-bold text-[9px] px-1.5 py-0.5 rounded">
                                      {addedItem.returnedQty}
                                    </span>
                                  ) : (
                                    <span className="text-blue-600 bg-blue-50 hover:bg-blue-100 p-0.5 rounded text-[9px]">
                                      ➕
                                    </span>
                                  )}
                                </div>
                              )}
                            </div>
                            
                            <div className="flex justify-between items-center text-[9px] text-slate-400 mt-1 border-t border-slate-100/70 pt-1">
                              <span>{item.category}</span>
                              <span className="font-mono">الرصيد: {item.balance}</span>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              )}

              {/* Form Items Grid */}
              <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden space-y-4 p-6">
                <div className="flex justify-between items-center border-b border-slate-100 pb-2">
                  <h3 className="font-bold text-slate-800 text-xs flex items-center gap-2">
                    <Sliders className="w-4 h-4 text-blue-600" />
                    📦 ثانياً: جدول تفاصيل الأصناف المرتجعة (Items Grid)
                  </h3>
                  <div className="text-[10px] text-slate-400 font-bold">
                    (اختر الأصناف من لوحة الدليل بالأعلى أو فحص الباركود للإدراج)
                  </div>
                </div>

                {/* Grid Table */}
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-right text-slate-500">
                    <thead className="text-[10px] text-slate-500 bg-slate-50 border-b border-slate-200">
                      <tr>
                        <th className="px-3 py-2 text-right">كود/اسم الصنف</th>
                        <th className="px-3 py-2 text-center">الوحدة</th>
                        <th className="px-3 py-2 text-center">الكمية بالفاتورة (Invoice Qty)</th>
                        <th className="px-3 py-2 text-center">الكمية المرتجعة</th>
                        <th className="px-3 py-2 text-right">سعر البيع</th>
                        <th className="px-3 py-2 text-right">ضريبة المخرجات (15%)</th>
                        <th className="px-3 py-2 text-right">الإجمالي</th>
                        <th className="px-3 py-2 text-center">سبب المردود</th>
                        <th className="px-3 py-2 text-center">حالة الصنف</th>
                        <th className="px-3 py-2 text-center">حذف</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {formItems.length === 0 ? (
                        <tr>
                          <td colSpan={10} className="px-3 py-8 text-center text-slate-400 font-bold">لم يتم إدراج أي أصناف للإرجاع بعد.</td>
                        </tr>
                      ) : (
                        formItems.map((itm, index) => {
                          const isQtyExcess = itm.soldQty > 0 && itm.returnedQty > itm.soldQty;
                          return (
                            <tr key={itm.itemId} className={cn("hover:bg-slate-50/50", isQtyExcess && "bg-red-50/20")}>
                              {/* Code & Name */}
                              <td className="px-3 py-3 font-semibold text-slate-800">
                                <p>{itm.name}</p>
                                <p className="text-[10px] text-slate-400 font-mono mt-0.5">{itm.code}</p>
                                {isQtyExcess && (
                                  <span className="inline-flex items-center gap-0.5 bg-red-100 text-red-800 font-bold px-1 rounded text-[8px] mt-1">
                                    <AlertTriangle className="w-2.5 h-2.5" />
                                    المرتجع يتجاوز المباع
                                  </span>
                                )}
                              </td>

                              {/* Unit */}
                              <td className="px-3 py-3 text-center text-slate-400">{itm.unit}</td>

                              {/* Sold Qty */}
                              <td className="px-3 py-3 text-center font-bold font-mono text-indigo-700 bg-indigo-50/20">
                                {itm.soldQty || 'إدخال حر'}
                              </td>

                              {/* Returned Qty */}
                              <td className="px-3 py-3 text-center">
                                <input 
                                  type="number"
                                  value={itm.returnedQty || 0}
                                  min={1}
                                  max={itm.soldQty > 0 ? itm.soldQty : undefined}
                                  onChange={(e) => {
                                    const nextQty = Math.max(1, Number(e.target.value));
                                    setFormItems(prev => {
                                      const copy = [...prev];
                                      const subtotal = nextQty * itm.price;
                                      const taxVal = subtotal * taxRate;
                                      copy[index] = {
                                        ...itm,
                                        returnedQty: nextQty,
                                        tax: Number(taxVal.toFixed(2)),
                                        total: Number((subtotal + taxVal).toFixed(2))
                                      };
                                      return copy;
                                    });
                                  }}
                                  className="w-16 border border-slate-300 rounded px-1.5 py-1 text-center font-bold font-mono text-slate-800 outline-none"
                                />
                              </td>

                              {/* Selling Price */}
                              <td className="px-3 py-3 text-right font-mono font-bold text-slate-800">
                                {itm.price.toLocaleString()} {currencySymbol}
                              </td>

                              {/* Tax */}
                              <td className="px-3 py-3 text-right text-slate-400 font-mono">
                                {itm.tax.toLocaleString()}
                              </td>

                              {/* Total */}
                              <td className="px-3 py-3 text-right font-bold font-mono text-slate-800">
                                {itm.total.toLocaleString()}
                              </td>

                              {/* Reason for return */}
                              <td className="px-3 py-3 text-center">
                                <select 
                                  value={itm.reason}
                                  onChange={(e) => {
                                    const val = e.target.value as any;
                                    setFormItems(prev => {
                                      const copy = [...prev];
                                      copy[index] = { ...itm, reason: val };
                                      return copy;
                                    });
                                  }}
                                  className="text-[10px] bg-white border border-slate-300 rounded py-1 px-1.5 outline-none cursor-pointer"
                                >
                                  <option value="unused">لم يتم الاستخدام</option>
                                  <option value="damage">تلف بالصنف</option>
                                  <option value="mismatch">مخالف للمواصفات</option>
                                  <option value="other">أخرى</option>
                                </select>
                              </td>

                              {/* Condition */}
                              <td className="px-3 py-3 text-center">
                                <select 
                                  value={itm.condition}
                                  onChange={(e) => {
                                    const val = e.target.value as any;
                                    setFormItems(prev => {
                                      const copy = [...prev];
                                      copy[index] = { ...itm, condition: val };
                                      return copy;
                                    });
                                  }}
                                  className={cn(
                                    "text-[10px] bg-white border rounded py-1 px-1.5 outline-none cursor-pointer font-bold",
                                    itm.condition === 'good' ? "text-emerald-700 border-emerald-300" :
                                    itm.condition === 'defective' ? "text-amber-700 border-amber-300" : "text-red-700 border-red-300"
                                  )}
                                >
                                  <option value="good">سليم (يعاد للبيع)</option>
                                  <option value="defective">معيب (صيانة/تخزين تالف)</option>
                                  <option value="scrap">خردة (إهلاك مباشر)</option>
                                </select>
                              </td>

                              {/* Delete Action */}
                              <td className="px-3 py-3 text-center">
                                <button 
                                  type="button"
                                  onClick={() => {
                                    setFormItems(prev => prev.filter(x => x.itemId !== itm.itemId));
                                  }}
                                  className="text-red-500 hover:text-red-700 hover:bg-red-50 p-1 rounded transition-colors cursor-pointer border-none bg-transparent"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Summary and Linkages */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* System linkages info */}
                <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4 lg:col-span-2">
                  <h3 className="font-bold text-slate-800 text-xs border-b border-slate-100 pb-2 flex items-center gap-2">
                    <ArrowLeftRight className="w-4 h-4 text-emerald-600" />
                    🔗 ربط ومزامنة النظام التلقائية (System Linkages)
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                    <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                      <span className="font-bold text-slate-800 block mb-1">1. جرد المستودعات</span>
                      <span className="text-[10px] text-slate-400">إعادة إدخال الأصناف السليمة والمعيبة إلى رصيد مستودع: {stores.find(st => st.id === formStoreId)?.name || 'المستودع المختار'}</span>
                    </div>
                    <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                      <span className="font-bold text-slate-800 block mb-1">2. حسابات العملاء</span>
                      <span className="text-[10px] text-slate-400">تخفيض الرصيد المستحق على العميل بقيمة المرتجع الصافي: {formCustomerId ? (salesCustomers.find(c => c.id === formCustomerId)?.name || 'العميل المختار') : 'غير محدد'}</span>
                    </div>
                    <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                      <span className="font-bold text-slate-800 block mb-1">3. القيود المحاسبية الآلية</span>
                      <span className="text-[10px] text-slate-400">إنشاء قيد محاسبي تلقائي: مدين حساب مردودات المبيعات ومدين حساب ضريبة المخرجات، ودائن حساب العميل/الصندوق</span>
                    </div>
                  </div>
                </div>

                {/* Return totals summary */}
                <div className="bg-slate-900 text-white p-5 rounded-xl border border-slate-800 shadow-sm space-y-3">
                  <h3 className="font-bold text-slate-200 text-xs border-b border-slate-800 pb-2 flex items-center gap-2">
                    <FileSpreadsheet className="w-4 h-4 text-blue-400" />
                    📊 ملخص الحسابات الإجمالي للمرتجع
                  </h3>
                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between text-slate-400">
                      <span>عدد الأصناف:</span>
                      <span className="font-bold text-slate-200">{formCalculations.itemsCount} أصناف</span>
                    </div>
                    <div className="flex justify-between text-slate-400">
                      <span>إجمالي الكميات المسترجعة:</span>
                      <span className="font-bold text-slate-200">{formCalculations.totalQuantities} قطعة</span>
                    </div>
                    <div className="flex justify-between text-slate-400">
                      <span>إجمالي القيمة التأسيسية:</span>
                      <span className="font-bold text-slate-200">{formCalculations.totalValue.toLocaleString()} {currencySymbol}</span>
                    </div>
                    <div className="flex justify-between text-slate-400">
                      <span>ضريبة القيمة المضافة المستردة (15%):</span>
                      <span className="font-bold text-slate-200">+{formCalculations.taxValue.toLocaleString()} {currencySymbol}</span>
                    </div>
                    <div className="border-t border-slate-800 pt-2 flex justify-between text-sm font-black text-blue-400">
                      <span>الصافي المخصوم / الدائن:</span>
                      <span>{formCalculations.netValue.toLocaleString()} {currencySymbol}</span>
                    </div>
                  </div>
                </div>
              </div>

            </div>
          </fieldset>
        </form>
      )}

      {/* Official printable document preview modal */}
      {isPrintOpen && printReturn && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-3xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="flex justify-between items-center p-4 border-b border-slate-200 bg-slate-50">
              <h3 className="font-bold text-sm text-slate-800 flex items-center gap-2">
                <Printer className="w-4 h-4 text-blue-600" />
                معاينة وطباعة إذن مرتجع مبيعات رسمي
              </h3>
              <button 
                onClick={() => setIsPrintOpen(false)}
                className="text-slate-400 hover:text-slate-600 font-bold p-1 rounded-lg cursor-pointer"
              >
                إغلاق المعاينة
              </button>
            </div>

            <div className="p-8 overflow-y-auto space-y-6 flex-1 text-slate-800" id="print-area">
              {/* Header Invoice print */}
              <div className="flex justify-between items-start border-b-2 border-slate-900 pb-4">
                <div>
                  <h1 className="text-xl font-bold text-slate-900 flex items-center gap-1.5">
                    <span className="flex h-6 w-6 items-center justify-center rounded bg-blue-600 text-white text-[12px] font-black">N</span>
                    نِظام ERP للمؤسسات والأعمال
                  </h1>
                  <p className="text-[10px] text-slate-400 mt-1">المملكة العربية السعودية | الرياض</p>
                  <p className="text-[10px] text-slate-400">الرقم الضريبي: 300098765400003</p>
                </div>
                <div className="text-left">
                  <h2 className="text-lg font-black text-red-600">سند مرتجع مبيعات رسمي</h2>
                  <p className="text-xs font-mono font-bold mt-1">رقم المستند: {printReturn.id}</p>
                  <p className="text-[10px] text-slate-400 font-mono">التاريخ: {printReturn.date}</p>
                </div>
              </div>

              {/* Partners Metadata Print */}
              <div className="grid grid-cols-2 gap-6 text-xs bg-slate-50 p-4 rounded-xl border border-slate-200">
                <div className="space-y-1">
                  <span className="font-bold text-slate-500 block mb-1">بيانات العميل (Customer Details):</span>
                  <p className="font-bold text-slate-800">العميل: {salesCustomers.find(c => c.id === printReturn.customerId)?.name || 'عميل غير محدد'}</p>
                  <p className="text-slate-600">الهاتف: {salesCustomers.find(c => c.id === printReturn.customerId)?.phone || '0501234567'}</p>
                </div>
                <div className="space-y-1 text-left">
                  <span className="font-bold text-slate-500 block mb-1">تفاصيل الاستلام والوجهة:</span>
                  <p className="font-bold text-slate-800">المستودع المستلم: {stores.find(st => st.id === printReturn.storeId)?.name || 'المستودع الرئيسي'}</p>
                  <p className="text-slate-600">رقم الفاتورة الأصلية: {printReturn.invoiceNumber === 'none' ? 'استرجاع مباشر' : printReturn.invoiceNumber}</p>
                  <p className="text-slate-600">الفرع: {printReturn.branch}</p>
                </div>
              </div>

              {/* Items Grid Print */}
              <div className="space-y-2">
                <table className="w-full text-xs text-right border-collapse border border-slate-300">
                  <thead className="bg-slate-100 font-bold text-slate-800 border-b border-slate-300">
                    <tr>
                      <th className="border border-slate-300 px-3 py-2 text-right">كود الصنف</th>
                      <th className="border border-slate-300 px-3 py-2 text-right">اسم الصنف المسترجع</th>
                      <th className="border border-slate-300 px-3 py-2 text-center">الوحدة</th>
                      <th className="border border-slate-300 px-3 py-2 text-center">الكمية المرتجعة</th>
                      <th className="border border-slate-300 px-3 py-2 text-right">سعر البيع</th>
                      <th className="border border-slate-300 px-3 py-2 text-right">الضريبة (15%)</th>
                      <th className="border border-slate-300 px-3 py-2 text-right">الإجمالي الكلي</th>
                    </tr>
                  </thead>
                  <tbody>
                    {printReturn.items.map(itm => (
                      <tr key={itm.itemId}>
                        <td className="border border-slate-300 px-3 py-2 font-mono text-slate-600">{itm.code}</td>
                        <td className="border border-slate-300 px-3 py-2 font-bold">{itm.name}</td>
                        <td className="border border-slate-300 px-3 py-2 text-center">{itm.unit}</td>
                        <td className="border border-slate-300 px-3 py-2 text-center font-bold font-mono">{itm.returnedQty}</td>
                        <td className="border border-slate-300 px-3 py-2 text-right font-mono">{itm.price.toLocaleString()} {currencySymbol}</td>
                        <td className="border border-slate-300 px-3 py-2 text-right font-mono">{itm.tax.toLocaleString()} {currencySymbol}</td>
                        <td className="border border-slate-300 px-3 py-2 text-right font-bold font-mono">{(itm.total).toLocaleString()} {currencySymbol}</td>
                      </tr>
                    ))}
                    <tr className="bg-slate-50 font-bold">
                      <td colSpan={3} className="border border-slate-300 px-3 py-2 text-right">الإجمالي الكلي للمستردات والضريبة</td>
                      <td className="border border-slate-300 px-3 py-2 text-center font-mono">{printReturn.totalQuantities}</td>
                      <td className="border border-slate-300 px-3 py-2"></td>
                      <td className="border border-slate-300 px-3 py-2 text-right font-mono">{printReturn.taxValue.toLocaleString()} {currencySymbol}</td>
                      <td className="border border-slate-300 px-3 py-2 text-right font-mono text-red-600">{printReturn.netValue.toLocaleString()} {currencySymbol}</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Footer print QR and Signatures */}
              <div className="flex justify-between items-center border-t border-slate-200 pt-6 mt-8">
                {/* QR Code Placeholder with styling */}
                <div className="flex items-center gap-3">
                  <div className="p-1.5 border border-slate-300 rounded bg-slate-50">
                    <div className="w-16 h-16 bg-gradient-to-br from-slate-900 to-slate-700 flex flex-wrap p-1 gap-1">
                      <div className="w-3 h-3 bg-white"></div>
                      <div className="w-3 h-3 bg-white"></div>
                      <div className="w-3 h-3 bg-slate-900"></div>
                      <div className="w-3 h-3 bg-white"></div>
                      <div className="w-3 h-3 bg-slate-900"></div>
                      <div className="w-3 h-3 bg-white"></div>
                      <div className="w-3 h-3 bg-slate-900"></div>
                      <div className="w-3 h-3 bg-white"></div>
                    </div>
                  </div>
                  <div className="text-[10px] text-slate-400 space-y-0.5">
                    <p className="font-bold text-slate-600">إشعار دائن إلكتروني معتمد</p>
                    <p>مرحل مخزنياً ومالياً للعميل</p>
                    <p className="font-mono">{printReturn.id}</p>
                  </div>
                </div>

                {/* Signatures */}
                <div className="flex gap-12 text-center text-xs">
                  <div className="w-28 space-y-4">
                    <span className="font-bold text-slate-500 block">توقيع موظف الاستلام</span>
                    <div className="h-6 border-b border-slate-300"></div>
                    <span className="font-semibold text-slate-700">{printReturn.receiverName}</span>
                  </div>
                  <div className="w-28 space-y-4">
                    <span className="font-bold text-slate-500 block">اعتماد الإدارة المالية</span>
                    <div className="h-6 border-b border-slate-300"></div>
                    <span className="font-semibold text-slate-400">توقيع وختم الموافقة</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-4 border-t border-slate-200 bg-slate-50 flex justify-end gap-2">
              <button 
                onClick={() => {
                  const printContents = document.getElementById('print-area')?.innerHTML;
                  const printWindow = window.open('', '_blank');
                  if (printWindow && printContents) {
                    printWindow.document.write(`
                      <html dir="rtl" lang="ar">
                        <head>
                          <title>إشعار دائن - ${printReturn.id}</title>
                          <style>
                            body { font-family: 'Cairo', Tahoma, sans-serif; padding: 30px; }
                            table { width: 100%; border-collapse: collapse; margin-top: 15px; }
                            th, td { border: 1px solid #ddd; padding: 8px; text-align: right; }
                            th { background-color: #f2f2f2; }
                            .text-right { text-align: right; }
                            .text-left { text-align: left; }
                            .flex { display: flex; }
                            .justify-between { justify-content: space-between; }
                            .grid { display: grid; grid-template-cols: 1fr 1fr; gap: 20px; }
                            .border-b-2 { border-bottom: 2px solid #000; }
                            .bg-slate-50 { background-color: #f9fafb; }
                            .p-4 { padding: 16px; }
                            .rounded-xl { border-radius: 12px; }
                            .border { border: 1px solid #e5e7eb; }
                            .mt-8 { margin-top: 32px; }
                          </style>
                        </head>
                        <body>
                          ${printContents}
                          <script>window.print();</script>
                        </body>
                      </html>
                    `);
                    printWindow.document.close();
                  }
                }}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-sm"
              >
                <Printer className="w-4 h-4" />
                طباعة إذن الإرجاع
              </button>
              <button 
                onClick={() => setIsPrintOpen(false)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-bold text-xs cursor-pointer border"
              >
                إغلاق المعاينة
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
