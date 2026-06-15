import React, { useState, useMemo, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../contexts/LanguageContext';
import { useErp } from '../../contexts/ErpContext';
import { 
  FileText, Search, Plus, Trash2, Printer, CheckCircle, XCircle, 
  AlertTriangle, Scan, Barcode, Eye, ChevronRight, 
  RotateCw, Sliders, MapPin, FileSpreadsheet, ArrowLeftRight,
  Package, ClipboardList
} from 'lucide-react';
import { cn } from '../../lib/utils';

interface ReturnItem {
  itemId: string;
  code: string;
  name: string;
  unit: string;
  barcode: string;
  availableQty: number; // Available quantity in the selected store
  receivedQty: number;   // Original received quantity (if linked to Goods Receipt)
  returnedQty: number;   // Quantity being returned
  price: number;         // Purchase cost price
  tax: number;           // 15% tax
  total: number;         // (price * returnedQty) + tax
  reason: 'damage' | 'mismatch' | 'deficit' | 'other';
  notes: string;
}

interface PurchaseReturn {
  id: string;
  date: string;
  branch: string;
  storeId: string;
  vendorId: string;
  vendorName: string;
  receiptNumber: string; // Linked Goods Receipt ID or 'none'
  status: 'draft' | 'approved' | 'cancelled';
  purchaserName: string;
  notes: string;
  items: ReturnItem[];
  itemsCount: number;
  totalQuantities: number;
  totalValue: number;    // Subtotal cost
  taxValue: number;      // VAT
  netValue: number;      // Total including VAT
}

export function PurchaseReturnsPage() {
  const { lang, dir } = useLanguage();
  const isWarehousePath = window.location.pathname.startsWith('/warehouses');
  const backPath = isWarehousePath ? '/warehouses' : '/purchases';
  const backLabel = isWarehousePath ? (lang === 'ar' ? 'العودة للمستودعات' : 'Back to Warehouses') : (lang === 'ar' ? 'العودة للمشتريات' : 'Back to Purchases');
  const { 
    items: erpItems, 
    stores, 
    stockBalances, 
    currencySymbol, 
    currencyCode, 
    setStockBalances, 
    setStockMovements 
  } = useErp();

  // Load suppliers from localStorage (Purchases suppliers) or fallback
  const purchasesSuppliers = useMemo(() => {
    const saved = localStorage.getItem('generic_page_الموردين');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      } catch (e) {}
    }
    return [
      { id: '1', code: 'SUP-4001', name: 'الشركة المتحدة للمعدات والأجهزة التقنية', phone: '0112345678', limit: '250,000 SAR', balance: '87,200 SAR', status: 'نشط' },
      { id: '2', code: 'SUP-4002', name: 'مؤسسة حلول النظم والشبكات والكمبيوتر', phone: '0126754321', limit: '150,000 SAR', balance: '124,000 SAR', status: 'نشط' },
      { id: '3', code: 'SUP-4003', name: 'شركة التوريد المتكامل للخدمات والبرمجيات', phone: '0139876543', limit: '500,000 SAR', balance: '0 SAR', status: 'نشط' }
    ];
  }, []);

  // Load goods receipts list to enable linking returns to a receipt
  const linkedReceipts = useMemo(() => {
    const saved = localStorage.getItem('erp_goods_receipts');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed.filter((r: any) => r.status === 'approved');
        }
      } catch (e) {}
    }
    return [];
  }, []);

  // Save/load Purchase Returns from localStorage
  const [returns, setReturns] = useState<PurchaseReturn[]>(() => {
    const saved = localStorage.getItem('erp_purchase_returns');
    if (saved) return JSON.parse(saved);
    return [
      {
        id: 'PRT-2026-001',
        date: '2026-06-12',
        branch: 'فرع الرياض الرئيسي',
        storeId: '1',
        vendorId: '1',
        vendorName: 'الشركة المتحدة للمعدات والأجهزة التقنية',
        receiptNumber: 'REC-2026-001',
        status: 'approved',
        purchaserName: 'عبد الرحمن صالح',
        notes: 'إرجاع شاشة سامسونج لوجود عيب مصنعي في الشحنة المستلمة',
        items: [
          { itemId: '2', code: 'ITM-002', name: 'شاشة سامسونج', unit: 'قطعة', barcode: '987654321', availableQty: 80, receivedQty: 15, returnedQty: 1, price: 800, tax: 120, total: 920, reason: 'damage', notes: 'عيب مصنعي بالبكسل' }
        ],
        itemsCount: 1,
        totalQuantities: 1,
        totalValue: 800,
        taxValue: 120,
        netValue: 920
      }
    ];
  });

  useEffect(() => {
    localStorage.setItem('erp_purchase_returns', JSON.stringify(returns));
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
  const [formVendorId, setFormVendorId] = useState('');
  const [formReceiptNumber, setFormReceiptNumber] = useState('none');
  const [formStatus, setFormStatus] = useState<'draft' | 'approved' | 'cancelled'>('draft');
  const [formPurchaserName, setFormPurchaserName] = useState('');
  const [formNotes, setFormNotes] = useState('');
  const [formItems, setFormItems] = useState<ReturnItem[]>([]);

  // Modal Print State
  const [isPrintOpen, setIsPrintOpen] = useState(false);
  const [printReturn, setPrintReturn] = useState<PurchaseReturn | null>(null);

  const isAlreadyApproved = useMemo(() => {
    if (!editingId) return false;
    return returns.find(r => r.id === editingId)?.status === 'approved';
  }, [editingId, returns]);

  // Filters
  const filteredReturns = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return returns.filter(r => 
      r.id.toLowerCase().includes(q) ||
      r.vendorName.toLowerCase().includes(q) ||
      r.receiptNumber.toLowerCase().includes(q)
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

  // Helper to fetch item stock balance inside the selected store
  const getItemStockForStore = (itemId: string, storeId: string) => {
    const bal = stockBalances.find(b => b.itemId === itemId && b.storeId === storeId);
    return bal ? bal.available : 0;
  };

  // Recalculate available stock when the warehouse store selection changes
  useEffect(() => {
    setFormItems(prev => prev.map(itm => {
      const avail = getItemStockForStore(itm.itemId, formStoreId);
      return {
        ...itm,
        availableQty: avail
      };
    }));
  }, [formStoreId, stockBalances]);

  // Load items from Goods Receipt if selected
  useEffect(() => {
    if (formReceiptNumber !== 'none') {
      const selectedRec = linkedReceipts.find(rec => rec.id === formReceiptNumber);
      if (selectedRec) {
        // Auto match vendor
        setFormVendorId(selectedRec.vendorId);
        setFormStoreId(selectedRec.storeId);
        
        // Map items
        const mapped = selectedRec.items.map((recItm: any) => {
          const erpItm = erpItems.find(e => e.id === recItm.itemId || e.name === recItm.name);
          const available = getItemStockForStore(recItm.itemId, selectedRec.storeId);
          const taxRate = 0.15;
          const subtotal = recItm.receivedQty * recItm.price;
          const taxVal = subtotal * taxRate;
          
          return {
            itemId: recItm.itemId,
            code: erpItm?.code || recItm.code,
            name: recItm.name,
            unit: erpItm?.unit || recItm.unit || 'قطعة',
            barcode: erpItm?.barcode || recItm.barcode || '',
            availableQty: available,
            receivedQty: recItm.receivedQty,
            returnedQty: Math.min(recItm.receivedQty, available),
            price: recItm.price,
            tax: Number(taxVal.toFixed(2)),
            total: Number((subtotal + taxVal).toFixed(2)),
            reason: 'damage' as const,
            notes: ''
          };
        });
        setFormItems(mapped);
      }
    } else {
      if (editingId === null) {
        setFormItems([]);
      }
    }
  }, [formReceiptNumber, erpItems, linkedReceipts, editingId]);

  const handleAddItemFromSystem = (item: any) => {
    const existingIdx = formItems.findIndex(i => i.itemId === item.id);
    const available = getItemStockForStore(item.id, formStoreId);
    
    if (existingIdx > -1) {
      setFormItems(prev => {
        const copy = [...prev];
        const itm = copy[existingIdx];
        const nextQty = itm.returnedQty + 1;
        
        if (nextQty > available) {
          alert(lang === 'ar' 
            ? `عذراً، الرصيد المتاح من (${item.name}) في هذا المستودع هو ${available} فقط!` 
            : `Sorry, available stock for (${item.name}) is only ${available}!`);
          return prev;
        }

        const subtotal = nextQty * itm.price;
        const taxVal = subtotal * 0.15;

        copy[existingIdx] = {
          ...itm,
          returnedQty: nextQty,
          tax: Number(taxVal.toFixed(2)),
          total: Number((subtotal + taxVal).toFixed(2))
        };
        return copy;
      });
    } else {
      if (available <= 0) {
        alert(lang === 'ar' 
          ? `عذراً، لا يوجد رصيد متاح من (${item.name}) في هذا المستودع للارتجاع!` 
          : `Sorry, no available stock for (${item.name}) in this warehouse!`);
        return;
      }
      
      const price = item.avgCost || item.sellPrice * 0.7; // fallback to cost
      const subtotal = 1 * price;
      const taxVal = subtotal * 0.15;
      
      const newItm: ReturnItem = {
        itemId: item.id,
        code: item.code,
        name: item.name,
        unit: item.unit,
        barcode: item.barcode,
        availableQty: available,
        receivedQty: 0,
        returnedQty: 1,
        price,
        tax: Number(taxVal.toFixed(2)),
        total: Number((subtotal + taxVal).toFixed(2)),
        reason: 'damage',
        notes: ''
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

    const available = getItemStockForStore(foundItem.id, formStoreId);
    const existingIdx = formItems.findIndex(i => i.itemId === foundItem.id);

    if (existingIdx > -1) {
      setFormItems(prev => {
        const copy = [...prev];
        const itm = copy[existingIdx];
        const nextQty = itm.returnedQty + 1;
        
        if (nextQty > available) {
          setScanMessage({ type: 'error', text: lang === 'ar' ? 'الكمية تتجاوز الرصيد المتاح!' : 'Exceeds available stock!' });
          setTimeout(() => setScanMessage(null), 3000);
          return prev;
        }

        const subtotal = nextQty * itm.price;
        const taxVal = subtotal * 0.15;

        copy[existingIdx] = {
          ...itm,
          returnedQty: nextQty,
          tax: Number(taxVal.toFixed(2)),
          total: Number((subtotal + taxVal).toFixed(2))
        };
        setScanMessage({ type: 'success', text: `تم زيادة الكمية للصنف: ${foundItem.name}` });
        return copy;
      });
    } else {
      if (available <= 0) {
        setScanMessage({ type: 'error', text: lang === 'ar' ? 'الرصيد المتاح صفر!' : 'Available stock is zero!' });
        setTimeout(() => setScanMessage(null), 3000);
        setBarcodeScanInput('');
        return;
      }
      
      const price = foundItem.avgCost || foundItem.sellPrice * 0.7;
      const subtotal = 1 * price;
      const taxVal = subtotal * 0.15;

      const newItm: ReturnItem = {
        itemId: foundItem.id,
        code: foundItem.code,
        name: foundItem.name,
        unit: foundItem.unit,
        barcode: foundItem.barcode,
        availableQty: available,
        receivedQty: 0,
        returnedQty: 1,
        price,
        tax: Number(taxVal.toFixed(2)),
        total: Number((subtotal + taxVal).toFixed(2)),
        reason: 'damage',
        notes: ''
      };
      setFormItems(prev => [...prev, newItm]);
      setScanMessage({ type: 'success', text: `تم إدراج الصنف بنجاح: ${foundItem.name}` });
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

    return {
      itemsCount: formItems.length,
      totalQuantities: totalQty,
      totalValue: Number(totalVal.toFixed(2)),
      taxValue: Number(taxVal.toFixed(2)),
      netValue: Number((totalVal + taxVal).toFixed(2))
    };
  }, [formItems]);

  const handleOpenAdd = () => {
    setEditingId(null);
    setFormId(`PRT-2026-00${returns.length + 1}`);
    setFormDate(new Date().toISOString().split('T')[0]);
    setFormBranch('فرع الرياض الرئيسي');
    setFormStoreId('1');
    setFormVendorId('');
    setFormReceiptNumber('none');
    setFormStatus('draft');
    setFormPurchaserName('');
    setFormNotes('');
    setFormItems([]);
    setShowCatalog(false);
    setView('form');
  };

  const handleOpenEdit = (ret: PurchaseReturn) => {
    if (ret.status === 'approved') {
      alert(lang === 'ar' ? 'تنبيه: هذا السند معتمد ومرحل بالفعل بالكامل! يمكنك استعراضه فقط، ولن يسمح بتعديل الكميات أو الترحيل مجدداً.' : 'Approved and posted receipt. You can only view it.');
    }
    setEditingId(ret.id);
    setFormId(ret.id);
    setFormDate(ret.date);
    setFormBranch(ret.branch);
    setFormStoreId(ret.storeId);
    setFormVendorId(ret.vendorId);
    setFormReceiptNumber(ret.receiptNumber);
    setFormStatus(ret.status);
    setFormPurchaserName(ret.purchaserName);
    setFormNotes(ret.notes);
    setFormItems(ret.items.map(itm => ({
      ...itm,
      availableQty: getItemStockForStore(itm.itemId, ret.storeId)
    })));
    setShowCatalog(false);
    setView('form');
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formVendorId || formItems.length === 0) {
      alert(lang === 'ar' ? 'يرجى اختيار المورد وإضافة صنف واحد على الأقل للمردودات' : 'Please select a supplier and add at least one item');
      return;
    }

    // Double check stock availability before final approval
    if (formStatus === 'approved') {
      let overdrawn = false;
      formItems.forEach(itm => {
        const currentAvail = getItemStockForStore(itm.itemId, formStoreId);
        if (itm.returnedQty > currentAvail) {
          alert(lang === 'ar' 
            ? `خطأ: الكمية المرجعة لصنف (${itm.name}) تتجاوز المتوفر حالياً (${currentAvail})!` 
            : `Error: Return quantity for (${itm.name}) exceeds available stock (${currentAvail})!`);
          overdrawn = true;
        }
      });
      if (overdrawn) return;
    }

    const selectedVendorName = purchasesSuppliers.find(s => s.id === formVendorId || s.code === formVendorId)?.name || 'مورد خارجي';

    const newReturn: PurchaseReturn = {
      id: formId,
      date: formDate,
      branch: formBranch,
      storeId: formStoreId,
      vendorId: formVendorId,
      vendorName: selectedVendorName,
      receiptNumber: formReceiptNumber,
      status: formStatus,
      purchaserName: formPurchaserName,
      notes: formNotes,
      items: formItems,
      ...formCalculations
    };

    const originalReturn = editingId ? returns.find(r => r.id === editingId) : null;
    const isNowApproved = formStatus === 'approved' && (!originalReturn || originalReturn.status !== 'approved');

    if (isNowApproved) {
      // Execute System Linkages
      
      // 1. Stock Updates: decrement stock from warehouse
      setStockBalances(prev => {
        const copy = [...prev];
        formItems.forEach(itm => {
          const idx = copy.findIndex(b => b.itemId === itm.itemId && b.storeId === formStoreId);
          if (idx > -1) {
            copy[idx] = {
              ...copy[idx],
              balance: Math.max(0, copy[idx].balance - itm.returnedQty),
              available: Math.max(0, copy[idx].available - itm.returnedQty)
            };
          }
        });
        return copy;
      });

      // 2. Logging Movements
      const newMovements = formItems.map((itm, idx) => ({
        id: `PRT-OUT-${Date.now()}-${idx}`,
        itemId: itm.itemId,
        storeId: formStoreId,
        type: 'OUT' as const,
        qty: itm.returnedQty,
        reference: formId,
        date: formDate,
        user: formPurchaserName
      }));
      setStockMovements(prev => [...newMovements, ...prev]);

      // 3. Supplier outstanding credit balance reduction:
      const savedSuppliers = localStorage.getItem('generic_page_الموردين');
      let supplierList = savedSuppliers ? JSON.parse(savedSuppliers) : [];
      
      const suppIdx = supplierList.findIndex((s: any) => s.id === formVendorId || s.code === formVendorId || s.name === selectedVendorName);
      if (suppIdx > -1) {
        const currentSupp = supplierList[suppIdx];
        const balanceStr = currentSupp.balance || '0';
        const balanceVal = parseFloat(balanceStr.replace(/[^0-9.-]+/g, '')) || 0;
        const nextBalance = Math.max(0, balanceVal - formCalculations.netValue);
        supplierList[suppIdx] = {
          ...currentSupp,
          balance: `${nextBalance.toLocaleString()} ${currencySymbol}`
        };
        localStorage.setItem('generic_page_الموردين', JSON.stringify(supplierList));
      }

      // 4. Accounting Entries:
      const jvKey = 'generic_page_قيد اليومية';
      const savedJvs = localStorage.getItem(jvKey);
      let jvsList = savedJvs ? JSON.parse(savedJvs) : [];
      const storeName = stores.find(s => s.id === formStoreId)?.name || 'مستودع فرعي';
      
      const newJv = {
        id: `jv-prt-${Date.now()}`,
        entry_id: `JV-${formId}`,
        ref_no: formId,
        date: formDate,
        description: `قيد إثبات مردودات مشتريات إذن الإرجاع ${formId} للمورد ${selectedVendorName} - قيمة المردودات المستردة: ${formCalculations.totalValue.toLocaleString()} ${currencySymbol}، ضريبة المدخلات المستردة: ${formCalculations.taxValue.toLocaleString()} ${currencySymbol}، صافي الرصيد المخصوم من حساب المورد: ${formCalculations.netValue.toLocaleString()} ${currencySymbol} - القيد: مدين حساب المورد، دائن حساب المخزن ودائن حساب ضريبة المدخلات بمستودع: ${storeName}`,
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
    const rec = returns.find(r => r.id === id);
    if (rec?.status === 'approved') {
      alert(lang === 'ar' ? 'لا يمكن حذف مستندات المرتجع المعتمدة والمرحلة محاسبياً لحفظ أرصدة المخازن والحسابات!' : 'Approved returns cannot be deleted.');
      return;
    }
    if (confirm(lang === 'ar' ? 'هل أنت متأكد من حذف سند مرتجع المشتريات نهائياً؟' : 'Are you sure you want to delete this return?')) {
      setReturns(prev => prev.filter(r => r.id !== id));
    }
  };

  const handlePrint = (ret: PurchaseReturn) => {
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
                <h1 className="text-2xl font-bold text-slate-800">مردودات المشتريات (Purchase Returns)</h1>
                <p className="text-sm text-slate-400 mt-1">تسجيل وإرجاع البضائع للموردين وتخفيض مديونية الدائنية ومزامنة الأرصدة المستودعية.</p>
              </div>
            </div>
            <button 
              onClick={handleOpenAdd}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg font-bold text-xs shadow-sm cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              إعداد سند مرتجع مشتريات
            </button>
          </div>

          {/* Filters Bar */}
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row gap-4 justify-between items-center">
            <div className="relative w-full md:w-80">
              <Search className={cn("absolute top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400", dir === 'rtl' ? 'right-3' : 'left-3')} />
              <input 
                type="text" 
                placeholder="البحث برقم المرتجع، المورد، الإذن الأصلي..."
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
                    <th className="px-5 py-3.5 font-semibold text-slate-700">رقم السند</th>
                    <th className="px-5 py-3.5 font-semibold text-slate-700">التاريخ</th>
                    <th className="px-5 py-3.5 font-semibold text-slate-700">المورد</th>
                    <th className="px-5 py-3.5 font-semibold text-slate-700">إذن الاستلام المرتبط</th>
                    <th className="px-5 py-3.5 font-semibold text-slate-700">المستودع المرتجع منه</th>
                    <th className="px-5 py-3.5 font-semibold text-slate-700">عدد المواد</th>
                    <th className="px-5 py-3.5 font-semibold text-slate-700">القيمة الإجمالية</th>
                    <th className="px-5 py-3.5 font-semibold text-slate-700">الحالة</th>
                    <th className="px-5 py-3.5 font-semibold text-slate-700 text-center">الإجراءات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-xs">
                  {filteredReturns.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="px-5 py-12 text-center text-slate-400 font-medium">لا توجد سندات مرتجع مشتريات تطابق البحث.</td>
                    </tr>
                  ) : (
                    filteredReturns.map(ret => {
                      const storeName = stores.find(st => st.id === ret.storeId)?.name || 'مستودع فرعي';
                      return (
                        <tr key={ret.id} className="hover:bg-slate-50">
                          <td className="px-5 py-4 font-bold text-blue-600 font-mono">{ret.id}</td>
                          <td className="px-5 py-4 font-mono text-slate-400">{ret.date}</td>
                          <td className="px-5 py-4 font-semibold text-slate-800">{ret.vendorName}</td>
                          <td className="px-5 py-4 font-mono font-semibold text-slate-600">
                            {ret.receiptNumber === 'none' ? 'إرجاع حر' : ret.receiptNumber}
                          </td>
                          <td className="px-5 py-4 text-slate-500 font-medium">{storeName}</td>
                          <td className="px-5 py-4 text-slate-500 font-medium">{ret.itemsCount} أصناف</td>
                          <td className="px-5 py-4 font-bold text-slate-700 font-mono">{ret.netValue.toLocaleString()} {currencySymbol}</td>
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
                                title="حذف نهائي"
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
                <p className="font-extrabold text-amber-900">هذا السند معتمد ومرحل بالكامل مخزنياً ومالياً للمورد</p>
                <p className="text-[10px] text-amber-700 mt-0.5">تم ترحيل خصم المواد من المخزن وتسجيل القيود المحاسبية وتعديل حساب المورد. السند للقراءة فقط لحفظ التوازن.</p>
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
                  {editingId ? (isAlreadyApproved ? `تفاصيل مرتجع المشتريات: ${editingId}` : `تعديل مرتجع المشتريات: ${editingId}`) : 'إعداد سند مرتجع مشتريات جديد'}
                </h1>
                <p className="text-xs text-slate-400">إرجاع البضائع للمورد مع فحص جودة المنتجات والتعديل المخزني والمالي الفوري</p>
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
                  حفظ السند
                </button>
              )}
            </div>
          </div>

          <fieldset disabled={isAlreadyApproved} className="w-full min-w-0">
            <div className="space-y-6">
              {/* Form Header Card */}
              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
                <h3 className="font-bold text-slate-800 text-xs border-b border-slate-100 pb-2">🧾 أولاً: بيانات المرتجع والمورد (Header)</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {/* Receipt ID */}
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 mb-1">رقم إذن المرتجع</label>
                    <input 
                      type="text" 
                      value={formId}
                      onChange={(e) => setFormId(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-300 rounded-lg py-2 px-3 text-xs font-mono font-bold text-slate-600 outline-none"
                      readOnly={!editingId}
                    />
                  </div>

                  {/* Date */}
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 mb-1">تاريخ الارتجاع</label>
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
                    <label className="block text-[11px] font-bold text-slate-500 mb-1">المرتجع من مستودع</label>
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

                  {/* Goods Receipt Link */}
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 mb-1">مرتبط بإذن استلام وارد (GRN)</label>
                    <select 
                      value={formReceiptNumber}
                      onChange={(e) => setFormReceiptNumber(e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded-lg py-2 px-3 text-xs font-bold outline-none cursor-pointer text-indigo-700"
                    >
                      <option value="none">مرتجع حر (بدون ربط بإذن استلام)</option>
                      {linkedReceipts.map(rec => (
                        <option key={rec.id} value={rec.id}>{rec.id} - {rec.vendorName}</option>
                      ))}
                    </select>
                  </div>

                  {/* Supplier/Vendor */}
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 mb-1">المورد المستلم</label>
                    <select 
                      value={formVendorId}
                      onChange={(e) => setFormVendorId(e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded-lg py-2 px-3 text-xs font-bold outline-none cursor-pointer text-slate-800"
                      required
                      disabled={formReceiptNumber !== 'none'}
                    >
                      <option value="">اختر المورد...</option>
                      {purchasesSuppliers.map(s => (
                        <option key={s.id} value={s.id}>{s.code} - {s.name}</option>
                      ))}
                    </select>
                  </div>

                  {/* Buyer/Purchaser */}
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 mb-1">مسؤول الشراء / الموظف</label>
                    <input 
                      type="text" 
                      value={formPurchaserName}
                      onChange={(e) => setFormPurchaserName(e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded-lg py-2 px-3 text-xs outline-none"
                      placeholder="اسم موظف المشتريات المعني"
                      required
                    />
                  </div>

                  {/* Status */}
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

                  {/* Notes */}
                  <div className="md:col-span-4">
                    <label className="block text-[11px] font-bold text-slate-500 mb-1">بيان وملاحظات الارتجاع الكلية</label>
                    <input 
                      type="text" 
                      value={formNotes}
                      onChange={(e) => setFormNotes(e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded-lg py-2 px-3 text-xs outline-none"
                      placeholder="أية تفاصيل إضافية لشرح مبرر الاسترجاع المالي والمخزني للمورد..."
                    />
                  </div>
                </div>
              </div>

              {/* Barcode scanner and Quick item add */}
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-5 rounded-xl border border-blue-100 shadow-sm flex flex-col lg:flex-row gap-4 items-center justify-between">
                <div className="flex items-center gap-2 w-full lg:w-auto">
                  <Scan className="w-5 h-5 text-blue-600 animate-pulse" />
                  <div>
                    <h4 className="font-bold text-slate-800 text-xs">🔍 جهاز إدخال الباركود السريع لمرتجع المشتريات</h4>
                    <p className="text-[10px] text-slate-400 mt-0.5">اكتب باركود الصنف المنصرف للمورد واضغط Enter لإدراجه في الجدول</p>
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
                        📦 دليل أصناف النظام لإدراج المرتجع
                      </h3>
                      <p className="text-[10px] text-slate-400 mt-1">اضغط على بطاقة أي صنف بالأسفل لإضافته مباشرة أو زيادة كميته المسترجعة</p>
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
                              <span className="font-mono">الرصيد: {getItemStockForStore(item.id, formStoreId)}</span>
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
                    📦 ثانياً: جدول تفاصيل الأصناف المرجعة (Items Grid)
                  </h3>
                  <div className="text-[10px] text-slate-400 font-bold">
                    (تأكد من مطابقة كمية الارتجاع مع المتوفر الفعلي بالمستودع)
                  </div>
                </div>

                {/* Grid Table */}
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-right text-slate-500">
                    <thead className="text-[10px] text-slate-500 bg-slate-50 border-b border-slate-200">
                      <tr>
                        <th className="px-3 py-2 text-right">كود/اسم الصنف</th>
                        <th className="px-3 py-2 text-center">الوحدة</th>
                        {formReceiptNumber !== 'none' && <th className="px-3 py-2 text-center">الكمية المستلمة أصلاً</th>}
                        <th className="px-3 py-2 text-center">الرصيد المتاح بالمستودع</th>
                        <th className="px-3 py-2 text-center">الكمية المرجعة</th>
                        <th className="px-3 py-2 text-right">تكلفة الوحدة (سعر الشراء)</th>
                        <th className="px-3 py-2 text-right">ضريبة المردودات (15%)</th>
                        <th className="px-3 py-2 text-right">إجمالي القيمة المستردة</th>
                        <th className="px-3 py-2 text-center">مبرر الارتجاع</th>
                        <th className="px-3 py-2 text-left">ملاحظات الصنف</th>
                        <th className="px-3 py-2 text-center">حذف</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {formItems.length === 0 ? (
                        <tr>
                          <td colSpan={formReceiptNumber !== 'none' ? 11 : 10} className="px-3 py-8 text-center text-slate-400 font-bold">لم يتم إدراج أي أصناف لمرتجع المشتريات بعد.</td>
                        </tr>
                      ) : (
                        formItems.map((itm, index) => {
                          const isQtyExcess = itm.returnedQty > itm.availableQty;
                          const isGRNQtyExcess = formReceiptNumber !== 'none' && itm.returnedQty > itm.receivedQty;
                          return (
                            <tr key={itm.itemId} className={cn("hover:bg-slate-50/50", (isQtyExcess || isGRNQtyExcess) && "bg-red-50/20")}>
                              {/* Code & Name */}
                              <td className="px-3 py-3 font-semibold text-slate-800">
                                <p>{itm.name}</p>
                                <p className="text-[10px] text-slate-400 font-mono mt-0.5">{itm.code}</p>
                                {isQtyExcess && (
                                  <span className="inline-flex items-center gap-0.5 bg-red-100 text-red-800 font-bold px-1 rounded text-[8px] mt-1">
                                    <AlertTriangle className="w-2.5 h-2.5" />
                                    تجاوز المتوفر بالمستودع!
                                  </span>
                                )}
                                {isGRNQtyExcess && (
                                  <span className="inline-flex items-center gap-0.5 bg-red-100 text-red-800 font-bold px-1 rounded text-[8px] mt-1">
                                    <AlertTriangle className="w-2.5 h-2.5" />
                                    تجاوز كمية إذن الاستلام الأصلي!
                                  </span>
                                )}
                              </td>

                              {/* Unit */}
                              <td className="px-3 py-3 text-center text-slate-400">{itm.unit}</td>

                              {/* Received Qty (if GRN is linked) */}
                              {formReceiptNumber !== 'none' && (
                                <td className="px-3 py-3 text-center font-bold font-mono text-indigo-700 bg-slate-50">
                                  {itm.receivedQty}
                                </td>
                              )}

                              {/* Available Qty */}
                              <td className="px-3 py-3 text-center font-bold font-mono text-blue-700 bg-blue-50/20">
                                {itm.availableQty}
                              </td>

                              {/* Returned Qty */}
                              <td className="px-3 py-3 text-center">
                                <input 
                                  type="number"
                                  value={itm.returnedQty || 0}
                                  min={1}
                                  max={Math.min(itm.availableQty, formReceiptNumber !== 'none' ? itm.receivedQty : Infinity)}
                                  onChange={(e) => {
                                    const nextQty = Math.max(1, Number(e.target.value));
                                    if (nextQty > itm.availableQty) {
                                      alert(lang === 'ar' ? 'الكمية تتجاوز الرصيد المتاح بالمخزن!' : 'Exceeds available stock!');
                                      return;
                                    }
                                    if (formReceiptNumber !== 'none' && nextQty > itm.receivedQty) {
                                      alert(lang === 'ar' ? 'الكمية تتجاوز الكمية المستلمة في إذن الاستلام الأصلي!' : 'Exceeds original received quantity!');
                                      return;
                                    }
                                    
                                    setFormItems(prev => {
                                      const copy = [...prev];
                                      const subtotal = nextQty * itm.price;
                                      const taxVal = subtotal * 0.15;
                                      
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

                              {/* Price */}
                              <td className="px-3 py-3 text-right font-mono text-slate-500">
                                {itm.price.toLocaleString()} {currencySymbol}
                              </td>

                              {/* Tax */}
                              <td className="px-3 py-3 text-right font-mono text-slate-500">
                                {itm.tax.toLocaleString()} {currencySymbol}
                              </td>

                              {/* Total Cost */}
                              <td className="px-3 py-3 text-right font-bold font-mono text-slate-800">
                                {itm.total.toLocaleString()} {currencySymbol}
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
                                  <option value="damage">{lang === 'ar' ? 'تلف / كسر' : 'Damaged'}</option>
                                  <option value="mismatch">{lang === 'ar' ? 'مخالف للمواصفات' : 'Specs Mismatch'}</option>
                                  <option value="deficit">{lang === 'ar' ? 'شحنة زائدة' : 'Over-shipment'}</option>
                                  <option value="other">{lang === 'ar' ? 'أخرى' : 'Other'}</option>
                                </select>
                              </td>

                              {/* Notes */}
                              <td className="px-3 py-3 text-left">
                                <input 
                                  type="text"
                                  value={itm.notes}
                                  onChange={(e) => {
                                    const val = e.target.value;
                                    setFormItems(prev => {
                                      const copy = [...prev];
                                      copy[index] = { ...itm, notes: val };
                                      return copy;
                                    });
                                  }}
                                  className="w-full border border-slate-200 rounded px-2 py-0.5 outline-none text-xs text-slate-600"
                                  placeholder="ملاحظات العيب الفني..."
                                />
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
                    <ClipboardList className="w-4 h-4 text-emerald-600" />
                    🔗 الربط الآلي لمرتجع المشتريات بالنظام (System Linkages)
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                    <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                      <span className="font-bold text-slate-800 block mb-1">1. خصم رصيد المخزن الفوري</span>
                      <span className="text-[10px] text-slate-400">سحب تلقائي للمواد المرجعة من المستودع: {stores.find(st => st.id === formStoreId)?.name || 'المستودع المختار'} وتحديث الجرد.</span>
                    </div>
                    <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                      <span className="font-bold text-slate-800 block mb-1">2. تخفيض مديونية المورد</span>
                      <span className="text-[10px] text-slate-400">تخفيض الرصيد الدائن المستحق للمورد في قاعدة بيانات المشتريات تلقائياً بقيمة المردودات الصافية.</span>
                    </div>
                    <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                      <span className="font-bold text-slate-800 block mb-1">3. قيد اليومية المزدوج</span>
                      <span className="text-[10px] text-slate-400">إثبات العملية محاسبياً (مدين حساب المورد، دائن حساب المخزن ودائن حساب ضريبة المدخلات).</span>
                    </div>
                  </div>
                </div>

                {/* Return totals summary */}
                <div className="bg-slate-900 text-white p-5 rounded-xl border border-slate-800 shadow-sm space-y-3">
                  <h3 className="font-bold text-slate-200 text-xs border-b border-slate-800 pb-2 flex items-center gap-2">
                    <FileSpreadsheet className="w-4 h-4 text-blue-400" />
                    📊 ملخص الحسابات والقيمة المالية المستردة
                  </h3>
                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between text-slate-400">
                      <span>إجمالي البنود:</span>
                      <span className="font-bold text-slate-200">{formCalculations.itemsCount} أصناف</span>
                    </div>
                    <div className="flex justify-between text-slate-400">
                      <span>إجمالي الكميات المرجعة:</span>
                      <span className="font-bold text-slate-200">{formCalculations.totalQuantities} قطعة</span>
                    </div>
                    <div className="flex justify-between text-slate-400">
                      <span>القيمة قبل الضريبة:</span>
                      <span className="font-bold text-slate-200">{formCalculations.totalValue.toLocaleString()} {currencySymbol}</span>
                    </div>
                    <div className="flex justify-between text-slate-400">
                      <span>ضريبة القيمة المضافة (15%):</span>
                      <span className="font-bold text-slate-200">{formCalculations.taxValue.toLocaleString()} {currencySymbol}</span>
                    </div>
                    <div className="border-t border-slate-800 pt-2 flex justify-between text-sm font-black text-blue-400">
                      <span>إجمالي القيمة المستردة الصافية:</span>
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
                معاينة وطباعة إشعار مرتجع مشتريات للمورد
              </h3>
              <button 
                onClick={() => setIsPrintOpen(false)}
                className="text-slate-400 hover:text-slate-600 font-bold p-1 rounded-lg cursor-pointer"
              >
                إغلاق المعاينة
              </button>
            </div>

            <div className="p-8 overflow-y-auto space-y-6 flex-1 text-slate-800" id="print-area">
              {/* Header print */}
              <div className="flex justify-between items-start border-b-2 border-slate-900 pb-4">
                <div>
                  <h1 className="text-xl font-bold text-slate-900 flex items-center gap-1.5">
                    <span className="flex h-6 w-6 items-center justify-center rounded bg-blue-600 text-white text-[12px] font-black">N</span>
                    نِظام ERP للمؤسسات والأعمال
                  </h1>
                  <p className="text-[10px] text-slate-400 mt-1">المملكة العربية السعودية | الرياض</p>
                  <p className="text-[10px] text-slate-400">الرقم الضريبي للمنشأة: 300098765400003</p>
                </div>
                <div className="text-left">
                  <h2 className="text-lg font-black text-blue-700">سند مرتجع مشتريات معتمد</h2>
                  <p className="text-xs font-mono font-bold mt-1">رقم السند: {printReturn.id}</p>
                  <p className="text-[10px] text-slate-400 font-mono">التاريخ: {printReturn.date}</p>
                </div>
              </div>

              {/* Metadata Print */}
              <div className="grid grid-cols-2 gap-6 text-xs bg-slate-50 p-4 rounded-xl border border-slate-200">
                <div className="space-y-1">
                  <span className="font-bold text-slate-500 block mb-1">تفاصيل المورد المستلم:</span>
                  <p className="font-bold text-slate-800">المورد: {printReturn.vendorName}</p>
                  <p className="text-slate-600">رقم إذن الاستلام المرتبط: {printReturn.receiptNumber === 'none' ? 'ارتجاع حر مباشر' : printReturn.receiptNumber}</p>
                </div>
                <div className="space-y-1 text-left">
                  <span className="font-bold text-slate-500 block mb-1">تفاصيل المستودع والمنشأ:</span>
                  <p className="font-bold text-slate-800">المرتجع من مستودع: {stores.find(st => st.id === printReturn.storeId)?.name || 'المستودع الرئيسي'}</p>
                  <p className="text-slate-600">الفرع المسؤول: {printReturn.branch}</p>
                  <p className="text-slate-600">مقدم السند: {printReturn.purchaserName || 'مسؤول المشتريات'}</p>
                </div>
              </div>

              {/* Items Grid Print */}
              <div className="space-y-2">
                <table className="w-full text-xs text-right border-collapse border border-slate-300">
                  <thead className="bg-slate-100 font-bold text-slate-800 border-b border-slate-300">
                    <tr>
                      <th className="border border-slate-300 px-3 py-2 text-right">كود الصنف</th>
                      <th className="border border-slate-300 px-3 py-2 text-right">اسم المادة / الصنف</th>
                      <th className="border border-slate-300 px-3 py-2 text-center">الوحدة</th>
                      <th className="border border-slate-300 px-3 py-2 text-center">الكمية المرجعة</th>
                      <th className="border border-slate-300 px-3 py-2 text-right">تكلفة الشراء</th>
                      <th className="border border-slate-300 px-3 py-2 text-right">الضريبة (15%)</th>
                      <th className="border border-slate-300 px-3 py-2 text-right">إجمالي القيمة</th>
                      <th className="border border-slate-300 px-3 py-2 text-left">السبب / الملاحظة</th>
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
                        <td className="border border-slate-300 px-3 py-2 text-left text-slate-500 font-medium">
                          {itm.reason === 'damage' ? 'تلف بالشحن' : itm.reason === 'mismatch' ? 'غير مطابق للمواصفات' : itm.reason === 'deficit' ? 'فائض توريد' : 'أخرى'}
                          {itm.notes ? ` - ${itm.notes}` : ''}
                        </td>
                      </tr>
                    ))}
                    <tr className="bg-slate-50 font-bold">
                      <td colSpan={3} className="border border-slate-300 px-3 py-2 text-right">الإجمالي الكلي لمردودات المشتريات</td>
                      <td className="border border-slate-300 px-3 py-2 text-center font-mono">{printReturn.totalQuantities}</td>
                      <td className="border border-slate-300 px-3 py-2 text-right font-mono">{printReturn.totalValue.toLocaleString()} {currencySymbol}</td>
                      <td className="border border-slate-300 px-3 py-2 text-right font-mono">{printReturn.taxValue.toLocaleString()} {currencySymbol}</td>
                      <td className="border border-slate-300 px-3 py-2 text-right font-mono text-blue-700">{printReturn.netValue.toLocaleString()} {currencySymbol}</td>
                      <td className="border border-slate-300 px-3 py-2"></td>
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
                    <p className="font-bold text-slate-600">مرتجع مشتريات معتمد</p>
                    <p>تم خصم المستودع وتسوية حساب المورد</p>
                    <p className="font-mono">{printReturn.id}</p>
                  </div>
                </div>

                {/* Signatures */}
                <div className="flex gap-12 text-center text-xs">
                  <div className="w-28 space-y-4">
                    <span className="font-bold text-slate-500 block">أمين المستودع (المسلم)</span>
                    <div className="h-6 border-b border-slate-300"></div>
                    <span className="font-semibold text-slate-700">{printReturn.purchaserName || 'مسؤول الصرف'}</span>
                  </div>
                  <div className="w-28 space-y-4">
                    <span className="font-bold text-slate-500 block">توقيع ممثل المورد المستلم</span>
                    <div className="h-6 border-b border-slate-300"></div>
                    <span className="font-semibold text-slate-400">التوقيع / الختم</span>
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
                          <title>إشعار مرتجع - ${printReturn.id}</title>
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
                طباعة إشعار المرتجع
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
