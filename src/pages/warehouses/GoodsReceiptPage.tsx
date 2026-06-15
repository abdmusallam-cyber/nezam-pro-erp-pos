import React, { useState, useMemo, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../contexts/LanguageContext';
import { useErp } from '../../contexts/ErpContext';
import { 
  FileText, Search, Plus, Trash2, Printer, CheckCircle, XCircle, 
  AlertTriangle, Scan, ShieldAlert, Barcode, Eye, ChevronRight, 
  RotateCcw, Sliders, MapPin, BadgeCheck, FileSpreadsheet, ArrowLeftRight,
  Package
} from 'lucide-react';
import { cn } from '../../lib/utils';

interface ReceiptItem {
  itemId: string;
  code: string;
  name: string;
  unit: string;
  barcode: string;
  requestedQty: number;
  receivedQty: number;
  rejectedQty: number;
  price: number;
  discount: number;
  tax: number;
  total: number;
  location: string;
  expiryDate: string;
  batchNumber: string;
  qualityMatch: boolean;
  rejectReason: 'damage' | 'mismatch' | 'deficit' | 'none';
}

interface GoodsReceipt {
  id: string;
  date: string;
  branch: string;
  storeId: string;
  vendorId: string;
  poNumber: string;
  vendorInvoiceNo: string;
  receiptMethod: 'full' | 'partial';
  status: 'draft' | 'received' | 'approved' | 'cancelled';
  receiverName: string;
  notes: string;
  items: ReceiptItem[];
  totalQuantities: number;
  totalValue: number;
  itemsCount: number;
  taxValue: number;
  discountValue: number;
  netValue: number;
}

const mockPOs = [
  {
    code: 'PO-2026-001',
    supplierId: '1', // SUP-4001 Company United
    supplierName: 'الشركة المتحدة للمعدات والأجهزة التقنية',
    items: [
      { itemId: '1', code: 'ITM-001', name: 'لابتوب ديل', unit: 'قطعة', barcode: '123456789', qty: 10, price: 2500 },
      { itemId: '2', code: 'ITM-002', name: 'شاشة سامسونج', unit: 'قطعة', barcode: '987654321', qty: 15, price: 800 }
    ]
  },
  {
    code: 'PO-2026-002',
    supplierId: '2', // SUP-4002 Network Solutions
    supplierName: 'مؤسسة حلول النظم والشبكات والكمبيوتر',
    items: [
      { itemId: '2', code: 'ITM-002', name: 'شاشة سامسونج', unit: 'قطعة', barcode: '987654321', qty: 20, price: 800 },
      { itemId: '3', code: 'ITM-003', name: 'طابعة اتش بي', unit: 'قطعة', barcode: '112233445', qty: 5, price: 400 }
    ]
  }
];

export function GoodsReceiptPage() {
  const { lang, dir } = useLanguage();
  const { 
    items: erpItems, 
    stores, 
    suppliers, 
    currencySymbol, 
    currencyCode, 
    setStockBalances, 
    setStockMovements 
  } = useErp();

  // Load suppliers from the Purchases module Suppliers page
  const purchasesSuppliers = useMemo(() => {
    const saved = localStorage.getItem('generic_page_الموردين');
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
    // Fallback to the initial data of Suppliers under Purchases
    return [
      { id: '1', code: 'SUP-4001', name: 'الشركة المتحدة للمعدات والأجهزة التقنية', phone: '0112345678', limit: '250,000 SAR', balance: '87,200 SAR', status: 'نشط' },
      { id: '2', code: 'SUP-4002', name: 'مؤسسة حلول النظم والشبكات والكمبيوتر', phone: '0126754321', limit: '150,000 SAR', balance: '124,000 SAR', status: 'نشط' },
      { id: '3', code: 'SUP-4003', name: 'شركة التوريد المتكامل للخدمات والبرمجيات', phone: '0139876543', limit: '500,000 SAR', balance: '0 SAR', status: 'نشط' },
      { id: '4', code: 'SUP-4004', name: 'مستورد الشرق الإلكتروني للألعاب والقطع التالفة', phone: '0551234987', limit: '50,000 SAR', balance: '3,100 SAR', status: 'موقوف مؤقتاً' }
    ];
  }, []);



  // Receipts State
  const [receipts, setReceipts] = useState<GoodsReceipt[]>(() => {
    const saved = localStorage.getItem('erp_goods_receipts');
    if (saved) return JSON.parse(saved);
    return [
      {
        id: 'REC-2026-001',
        date: '2026-06-10',
        branch: 'فرع الرياض الرئيسي',
        storeId: '1',
        vendorId: '1', // SUP-001 Bin Laden
        poNumber: 'PO-2026-001',
        vendorInvoiceNo: 'INV-VEN-887',
        receiptMethod: 'full',
        status: 'approved',
        receiverName: 'عبد العزيز القحطاني',
        notes: 'تم فحص الشحنة وتوريدها بالكامل بدون مشاكل أو تالف',
        items: [
          { itemId: '1', code: 'ITM-001', name: 'لابتوب ديل', unit: 'قطعة', barcode: '123456789', requestedQty: 10, receivedQty: 10, rejectedQty: 0, price: 2500, discount: 0, tax: 3750, total: 28750, location: 'Zone A - Rack 1 - Bin 1', expiryDate: '', batchNumber: 'BATCH-DELL-99', qualityMatch: true, rejectReason: 'none' },
          { itemId: '2', code: 'ITM-002', name: 'شاشة سامسونج', unit: 'قطعة', barcode: '987654321', requestedQty: 15, receivedQty: 15, rejectedQty: 0, price: 800, discount: 0, tax: 1800, total: 13800, location: 'Zone A - Rack 2 - Bin 1', expiryDate: '', batchNumber: 'BATCH-SAMS-11', qualityMatch: true, rejectReason: 'none' },
        ],
        totalQuantities: 25,
        totalValue: 37000,
        itemsCount: 2,
        taxValue: 5550,
        discountValue: 0,
        netValue: 42550
      },
      {
        id: 'REC-2026-002',
        date: '2026-06-12',
        branch: 'فرع الرياض الرئيسي',
        storeId: '2',
        vendorId: '2', // SUP-002 Aljedaie
        poNumber: 'PO-2026-002',
        vendorInvoiceNo: 'INV-JED-0092',
        receiptMethod: 'partial',
        status: 'received',
        receiverName: 'ياسين الفهد',
        notes: 'استلام جزئي بسبب نقص توريد كمية شاشات سامسونج من المورد ومطابقة التوالف بفحص الجودة',
        items: [
          { itemId: '2', code: 'ITM-002', name: 'شاشة سامسونج', unit: 'قطعة', barcode: '987654321', requestedQty: 20, receivedQty: 12, rejectedQty: 2, price: 800, discount: 0, tax: 1440, total: 11040, location: 'Zone A - Rack 2 - Bin 1', expiryDate: '', batchNumber: 'LOT-SAMS-01', qualityMatch: false, rejectReason: 'damage' },
        ],
        totalQuantities: 12,
        totalValue: 9600,
        itemsCount: 1,
        taxValue: 1440,
        discountValue: 0,
        netValue: 11040
      }
    ];
  });

  useEffect(() => {
    localStorage.setItem('erp_goods_receipts', JSON.stringify(receipts));
  }, [receipts]);

  // UI state
  const [view, setView] = useState<'list' | 'form'>('list');
  const [editingId, setEditingId] = useState<string | null>(null);

  // Active document state helper
  const isAlreadyApproved = useMemo(() => {
    if (!editingId) return false;
    return receipts.find(r => r.id === editingId)?.status === 'approved';
  }, [editingId, receipts]);

  const [itemSearchQuery, setItemSearchQuery] = useState('');

  const filteredErpItems = useMemo(() => {
    const q = itemSearchQuery.toLowerCase().trim();
    if (!q) return erpItems;
    return erpItems.filter(item => 
      item.name.toLowerCase().includes(q) ||
      item.code.toLowerCase().includes(q)
    );
  }, [erpItems, itemSearchQuery]);

  const handleAddItemFromSystem = (item: any) => {
    const existingIdx = formItems.findIndex(i => i.itemId === item.id);
    if (existingIdx > -1) {
      setFormItems(prev => {
        const copy = [...prev];
        const itm = copy[existingIdx];
        const nextQty = itm.receivedQty + 1;
        const subtotal = nextQty * itm.price - itm.discount;
        const taxVal = subtotal * 0.15;
        copy[existingIdx] = {
          ...itm,
          receivedQty: nextQty,
          tax: Number(taxVal.toFixed(2)),
          total: Number((subtotal + taxVal).toFixed(2))
        };
        return copy;
      });
    } else {
      const zone = item.category === 'إلكترونيات' ? 'Zone A' : item.category === 'قرطاسية' ? 'Zone C' : 'Zone B';
      const suggestedLoc = `${zone} - Rack ${item.id} - Bin 1`;
      const taxRate = 0.15;
      const subtotal = 1 * item.sellPrice * 0.8;
      const taxVal = subtotal * taxRate;
      
      const newItm: ReceiptItem = {
        itemId: item.id,
        code: item.code,
        name: item.name,
        unit: item.unit,
        barcode: item.barcode,
        requestedQty: 0,
        receivedQty: 1,
        rejectedQty: 0,
        price: Number(subtotal.toFixed(2)),
        discount: 0,
        tax: Number(taxVal.toFixed(2)),
        total: Number((subtotal + taxVal).toFixed(2)),
        location: suggestedLoc,
        expiryDate: '',
        batchNumber: `LOT-IN-${Date.now().toString().slice(-4)}`,
        qualityMatch: true,
        rejectReason: 'none'
      };
      setFormItems(prev => [...prev, newItm]);
    }
  };

  const [searchQuery, setSearchQuery] = useState('');
  const [barcodeScanInput, setBarcodeScanInput] = useState('');
  const [scanMessage, setScanMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Form Fields
  const [formId, setFormId] = useState('');
  const [formDate, setFormDate] = useState('');
  const [formBranch, setFormBranch] = useState('فرع الرياض الرئيسي');
  const [formStoreId, setFormStoreId] = useState('1');
  const [formVendorId, setFormVendorId] = useState('');
  const [formPoNumber, setFormPoNumber] = useState('none');
  const [formVendorInvoiceNo, setFormVendorInvoiceNo] = useState('');
  const [formReceiptMethod, setFormReceiptMethod] = useState<'full' | 'partial'>('full');
  const [formStatus, setFormStatus] = useState<'draft' | 'received' | 'approved' | 'cancelled'>('draft');
  const [formReceiverName, setFormReceiverName] = useState('أمين المستودع');
  const [formNotes, setFormNotes] = useState('');
  const [formItems, setFormItems] = useState<ReceiptItem[]>([]);
  const [formDirectReturn, setFormDirectReturn] = useState(false);
  const [showCatalog, setShowCatalog] = useState(false);

  // Modals
  const [isPrintOpen, setIsPrintOpen] = useState(false);
  const [printReceipt, setPrintReceipt] = useState<GoodsReceipt | null>(null);
  const [barcodePrintItem, setBarcodePrintItem] = useState<ReceiptItem | null>(null);

  // Filtered Receipts
  const filteredReceipts = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return receipts.filter(r => 
      r.id.toLowerCase().includes(q) ||
      r.poNumber.toLowerCase().includes(q) ||
      r.vendorInvoiceNo.toLowerCase().includes(q) ||
      r.receiverName.toLowerCase().includes(q)
    );
  }, [receipts, searchQuery]);

  // Load PO Items into the grid
  useEffect(() => {
    if (formPoNumber !== 'none') {
      const selectedPO = mockPOs.find(po => po.code === formPoNumber);
      if (selectedPO) {
        // Auto match vendor
        setFormVendorId(selectedPO.supplierId);
        
        // Map items
        const mappedItems = selectedPO.items.map(poItm => {
          const erpItm = erpItems.find(e => e.id === poItm.itemId);
          
          // Suggest location dynamically based on category
          const zone = erpItm?.category === 'إلكترونيات' ? 'Zone A' : erpItm?.category === 'قرطاسية' ? 'Zone C' : 'Zone B';
          const suggestedLoc = `${zone} - Rack ${poItm.itemId} - Bin 1`;

          const taxRate = 0.15; // 15% VAT
          const subtotal = poItm.qty * poItm.price;
          const taxVal = subtotal * taxRate;
          
          return {
            itemId: poItm.itemId,
            code: poItm.code,
            name: poItm.name,
            unit: poItm.unit,
            barcode: poItm.barcode,
            requestedQty: poItm.qty,
            receivedQty: poItm.qty, // Default matching quantity
            rejectedQty: 0,
            price: poItm.price,
            discount: 0,
            tax: taxVal,
            total: subtotal + taxVal,
            location: suggestedLoc,
            expiryDate: '',
            batchNumber: `LOT-${Date.now().toString().slice(-4)}`,
            qualityMatch: true,
            rejectReason: 'none' as const
          };
        });
        setFormItems(mappedItems);
      }
    } else {
      setFormItems([]);
    }
  }, [formPoNumber, erpItems]);

  // Barcode scanning Simulator
  const handleBarcodeScanSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const barcode = barcodeScanInput.trim();
    if (!barcode) return;

    // Look up item in ERP list
    const foundItem = erpItems.find(i => i.barcode === barcode || i.code === barcode);
    if (!foundItem) {
      setScanMessage({ type: 'error', text: lang === 'ar' ? 'الصنف غير معرف بنظام الباركود!' : 'Item not found in database!' });
      setTimeout(() => setScanMessage(null), 3000);
      setBarcodeScanInput('');
      return;
    }

    // Check if item already exists in formItems
    const existingIdx = formItems.findIndex(i => i.itemId === foundItem.id);
    if (existingIdx > -1) {
      setFormItems(prev => {
        const copy = [...prev];
        const itm = copy[existingIdx];
        const nextQty = itm.receivedQty + 1;
        const subtotal = nextQty * itm.price - itm.discount;
        const taxVal = subtotal * 0.15;
        copy[existingIdx] = {
          ...itm,
          receivedQty: nextQty,
          tax: taxVal,
          total: subtotal + taxVal
        };
        return copy;
      });
      setScanMessage({ type: 'success', text: `تم زيادة الكمية للصنف: ${foundItem.name}` });
    } else {
      // Add new row
      const zone = foundItem.category === 'إلكترونيات' ? 'Zone A' : foundItem.category === 'قرطاسية' ? 'Zone C' : 'Zone B';
      const suggestedLoc = `${zone} - Rack ${foundItem.id} - Bin 1`;
      const taxRate = 0.15;
      const subtotal = 1 * foundItem.sellPrice * 0.8; // simulated purchase cost is 80% of sell price
      const taxVal = subtotal * taxRate;
      
      const newItm: ReceiptItem = {
        itemId: foundItem.id,
        code: foundItem.code,
        name: foundItem.name,
        unit: foundItem.unit,
        barcode: foundItem.barcode,
        requestedQty: 0, // emergency addition
        receivedQty: 1,
        rejectedQty: 0,
        price: Number(subtotal.toFixed(2)),
        discount: 0,
        tax: Number(taxVal.toFixed(2)),
        total: Number((subtotal + taxVal).toFixed(2)),
        location: suggestedLoc,
        expiryDate: '',
        batchNumber: `LOT-EMER-${Date.now().toString().slice(-4)}`,
        qualityMatch: true,
        rejectReason: 'none'
      };
      setFormItems(prev => [...prev, newItm]);
      setScanMessage({ type: 'success', text: `تم إدراج الصنف الجديد: ${foundItem.name}` });
    }
    setTimeout(() => setScanMessage(null), 3000);
    setBarcodeScanInput('');
  };

  // Calculations for Form Items
  const formCalculations = useMemo(() => {
    let totalQty = 0;
    let totalVal = 0;
    let taxVal = 0;
    let discountVal = 0;
    
    formItems.forEach(i => {
      totalQty += i.receivedQty;
      totalVal += i.receivedQty * i.price;
      taxVal += i.tax;
      discountVal += i.discount;
    });

    const netValue = totalVal - discountVal + taxVal;
    return {
      totalQuantities: totalQty,
      totalValue: totalVal,
      itemsCount: formItems.length,
      taxValue: taxVal,
      discountValue: discountVal,
      netValue
    };
  }, [formItems]);

  // CRUD Actions
  const handleOpenAdd = () => {
    setEditingId(null);
    setFormId(`REC-2026-00${receipts.length + 1}`);
    setFormDate(new Date().toISOString().split('T')[0]);
    setFormBranch('فرع الرياض الرئيسي');
    setFormStoreId('1');
    setFormVendorId('');
    setFormPoNumber('none');
    setFormVendorInvoiceNo('');
    setFormReceiptMethod('full');
    setFormStatus('draft');
    setFormReceiverName('مشرف المخزون');
    setFormItems([]);
    setFormDirectReturn(false);
    setShowCatalog(false);
    setView('form');
  };

  const handleOpenEdit = (rec: GoodsReceipt) => {
    if (rec.status === 'approved') {
      alert(lang === 'ar' ? 'تنبيه: هذا السند معتمد ومرحل بالفعل بالكامل! يمكنك استعراضه فقط، ولن يسمح بتعديل الكميات أو الترحيل مجدداً.' : 'Approved and posted receipt. You can only view it.');
    }
    setEditingId(rec.id);
    setFormId(rec.id);
    setFormDate(rec.date);
    setFormBranch(rec.branch);
    setFormStoreId(rec.storeId);
    setFormVendorId(rec.vendorId);
    setFormPoNumber(rec.poNumber);
    setFormVendorInvoiceNo(rec.vendorInvoiceNo);
    setFormReceiptMethod(rec.receiptMethod);
    setFormStatus(rec.status);
    setFormReceiverName(rec.receiverName);
    setFormNotes(rec.notes);
    setFormItems(rec.items);
    setFormDirectReturn(false);
    setShowCatalog(false);
    setView('form');
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formVendorId || formItems.length === 0) {
      alert(lang === 'ar' ? 'يرجى اختيار المورد وإضافة صنف واحد على الأقل للاستلام' : 'Please select a vendor and add at least one item');
      return;
    }

    const newReceipt: GoodsReceipt = {
      id: formId,
      date: formDate,
      branch: formBranch,
      storeId: formStoreId,
      vendorId: formVendorId,
      poNumber: formPoNumber,
      vendorInvoiceNo: formVendorInvoiceNo,
      receiptMethod: formReceiptMethod,
      status: formStatus,
      receiverName: formReceiverName,
      notes: formNotes,
      items: formItems,
      ...formCalculations
    };

    const originalReceipt = editingId ? receipts.find(r => r.id === editingId) : null;
    const isNowApproved = formStatus === 'approved' && (!originalReceipt || originalReceipt.status !== 'approved');

    if (isNowApproved) {
      // Execute System Linkages
      
      // 1. Stock Updates
      setStockBalances(prev => {
        const copy = [...prev];
        formItems.forEach(itm => {
          const idx = copy.findIndex(b => b.itemId === itm.itemId && b.storeId === formStoreId);
          if (idx > -1) {
            // increment balance
            copy[idx] = {
              ...copy[idx],
              balance: copy[idx].balance + itm.receivedQty,
              available: copy[idx].available + itm.receivedQty
            };
          } else {
            // insert new balance
            copy.push({
              itemId: itm.itemId,
              storeId: formStoreId,
              balance: itm.receivedQty,
              reserved: 0,
              available: itm.receivedQty
            });
          }
        });
        return copy;
      });

      // 2. Logging Movements
      const newMovements = formItems.map((itm, idx) => ({
        id: `REC-IN-${Date.now()}-${idx}`,
        itemId: itm.itemId,
        storeId: formStoreId,
        type: 'IN' as const,
        qty: itm.receivedQty,
        reference: formId,
        date: formDate,
        user: formReceiverName
      }));
      setStockMovements(prev => [...newMovements, ...prev]);

      // 3. Accounting Entries simulation
      const jvKey = 'generic_page_قيد اليومية';
      const savedJvs = localStorage.getItem(jvKey);
      let jvsList = savedJvs ? JSON.parse(savedJvs) : [];
      const supplierName = purchasesSuppliers.find(s => s.id === formVendorId)?.name || purchasesSuppliers.find(s => s.code === formVendorId)?.name || 'مورد خارجي';
      
      const newJv = {
        id: `jv-rec-${Date.now()}`,
        entry_id: `JV-${formId}`,
        ref_no: formId,
        date: formDate,
        description: `قيد إثبات توريد بضائع إذن الاستلام ${formId} من المورد ${supplierName} - قيمة المشتريات: ${formCalculations.totalValue.toLocaleString()} ${currencySymbol}، الضريبة: ${formCalculations.taxValue.toLocaleString()} ${currencySymbol}، صافي مستحق للمورد: ${formCalculations.netValue.toLocaleString()} ${currencySymbol}`,
        value: `${formCalculations.netValue.toLocaleString()} ${currencyCode}`,
        status: 'معتمد ومرحل بالدفاتر التاريخية'
      };
      localStorage.setItem(jvKey, JSON.stringify([newJv, ...jvsList]));

      // 4. Directly Returned Items logic
      if (formDirectReturn) {
        const returnedItems = formItems.filter(i => i.rejectedQty > 0);
        if (returnedItems.length > 0) {
          alert(lang === 'ar' ? `تم ترحيل سند مرتجع مشتريات فوري للمورد برقم PRT-${formId} بالكميات التالفة والمرفوضة!` : `Direct vendor return PRT-${formId} generated for rejected items!`);
        }
      }
    }

    if (editingId) {
      setReceipts(prev => prev.map(r => r.id === editingId ? newReceipt : r));
    } else {
      setReceipts(prev => [newReceipt, ...prev]);
    }

    setView('list');
  };

  const handleDelete = (id: string) => {
    const rec = receipts.find(r => r.id === id);
    if (rec?.status === 'approved') {
      alert(lang === 'ar' ? 'لا يمكن حذف المستندات المعتمدة والمرحلة مالياً لحفظ التوازن المخزني والمالي!' : 'Approved receipts cannot be deleted.');
      return;
    }
    if (confirm(lang === 'ar' ? 'هل أنت متأكد من حذف إذن الاستلام نهائياً؟' : 'Are you sure you want to delete this receipt?')) {
      setReceipts(prev => prev.filter(r => r.id !== id));
    }
  };

  const handlePrint = (rec: GoodsReceipt) => {
    setPrintReceipt(rec);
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
                to="/warehouses"
                className="flex items-center justify-center p-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition border border-slate-300 shadow-sm cursor-pointer"
                title="العودة للمستودعات"
              >
                <ChevronRight className="h-5 w-5 shrink-0" />
              </Link>
              <div>
                <h1 className="text-2xl font-bold text-slate-800">إذن وارد بضاعة (Goods Receipt)</h1>
                <p className="text-sm text-slate-400 mt-1">تسجيل وإثبات عمليات توريد البضائع والمواد من الموردين ومطابقة الجودة وتحديث الأرصدة.</p>
              </div>
            </div>
            <button 
              onClick={handleOpenAdd}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg font-bold text-xs shadow-sm cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              إعداد سند وارد بضاعة
            </button>
          </div>

          {/* Filters Bar */}
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row gap-4 justify-between items-center">
            <div className="relative w-full md:w-80">
              <Search className={cn("absolute top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400", dir === 'rtl' ? 'right-3' : 'left-3')} />
              <input 
                type="text" 
                placeholder="البحث برقم الإذن، أمر الشراء، الفاتورة..."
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
                    <th className="px-5 py-3.5 font-semibold text-slate-700">رقم الإذن</th>
                    <th className="px-5 py-3.5 font-semibold text-slate-700">التاريخ</th>
                    <th className="px-5 py-3.5 font-semibold text-slate-700">المورد</th>
                    <th className="px-5 py-3.5 font-semibold text-slate-700">أمر الشراء</th>
                    <th className="px-5 py-3.5 font-semibold text-slate-700">المستودع المستلم</th>
                    <th className="px-5 py-3.5 font-semibold text-slate-700">الصافي</th>
                    <th className="px-5 py-3.5 font-semibold text-slate-700">الحالة</th>
                    <th className="px-5 py-3.5 font-semibold text-slate-700 text-center">الإجراءات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-xs">
                  {filteredReceipts.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="px-5 py-12 text-center text-slate-400 font-medium">لا توجد أذونات استلام مسجلة تطابق البحث.</td>
                    </tr>
                  ) : (
                    filteredReceipts.map(rec => {
                      const vendorName = purchasesSuppliers.find(s => s.id === rec.vendorId)?.name || purchasesSuppliers.find(s => s.code === rec.vendorId)?.name || 'مورد غير محدد';
                      const storeName = stores.find(st => st.id === rec.storeId)?.name || 'مستودع فرعي';
                      return (
                        <tr key={rec.id} className="hover:bg-slate-50">
                          <td className="px-5 py-4 font-bold text-blue-600 font-mono">{rec.id}</td>
                          <td className="px-5 py-4 font-mono text-slate-400">{rec.date}</td>
                          <td className="px-5 py-4 font-semibold text-slate-800">{vendorName}</td>
                          <td className="px-5 py-4 font-mono font-semibold text-slate-600">{rec.poNumber === 'none' ? 'بدون أمر شراء' : rec.poNumber}</td>
                          <td className="px-5 py-4 text-slate-500 font-medium">{storeName}</td>
                          <td className="px-5 py-4 font-bold text-slate-800 font-mono">{rec.netValue.toLocaleString()} {currencySymbol}</td>
                          <td className="px-5 py-4">
                            <span className={cn(
                              "px-2 py-0.5 rounded-full font-bold text-[10px]",
                              rec.status === 'approved' ? "bg-emerald-50 text-emerald-700 border border-emerald-300" :
                              rec.status === 'received' ? "bg-blue-50 text-blue-700 border border-blue-300" :
                              rec.status === 'cancelled' ? "bg-red-50 text-red-700 border border-red-300" :
                              "bg-amber-50 text-amber-700 border border-amber-300"
                            )}>
                              {rec.status === 'approved' ? 'معتمد ومرحل' :
                               rec.status === 'received' ? 'مستلم' :
                               rec.status === 'cancelled' ? 'ملغي' : 'مسودة'}
                            </span>
                          </td>
                          <td className="px-5 py-4 text-center">
                            <div className="flex items-center justify-center gap-2">
                              <button 
                                onClick={() => handleOpenEdit(rec)}
                                className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-md cursor-pointer"
                                title="تعديل أو عرض التفاصيل"
                              >
                                <Eye className="h-4 w-4" />
                              </button>
                              <button 
                                onClick={() => handlePrint(rec)}
                                className="p-1.5 text-slate-400 hover:text-slate-800 hover:bg-slate-100 rounded-md cursor-pointer"
                                title="طباعة المستند"
                              >
                                <Printer className="h-4 w-4" />
                              </button>
                              <button 
                                onClick={() => handleDelete(rec.id)}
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
                <p className="text-[10px] text-amber-700 mt-0.5">لا يمكن تعديل البيانات أو الحذف أو الترحيل مجدداً لضمان سلامة الدفاتر المحاسبية والجرد الفعلي.</p>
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
                  {editingId ? (isAlreadyApproved ? `تفاصيل إذن الاستلام: ${editingId}` : `تعديل إذن الاستلام: ${editingId}`) : 'إعداد إذن وارد بضاعة جديد'}
                </h1>
                <p className="text-xs text-slate-400">بيانات التوريد وفحص جودة الأصناف والمخزون</p>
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
              <h3 className="font-bold text-slate-800 text-xs border-b border-slate-100 pb-2">🧾 أولاً: بيانات رأس الفاتورة (Header)</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {/* Receipt ID */}
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 mb-1">رقم إذن الاستلام</label>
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
                <label className="block text-[11px] font-bold text-slate-500 mb-1">تاريخ الاستلام</label>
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

              {/* Receiving Store */}
              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-1">المخزن المستلم</label>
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

              {/* PO Link */}
              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-1">رقم أمر الشراء (PO) - اختياري</label>
                <select 
                  value={formPoNumber}
                  onChange={(e) => setFormPoNumber(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-lg py-2.5 px-3 text-xs font-mono font-bold text-indigo-700 outline-none cursor-pointer"
                >
                  <option value="none">بدون أمر شراء (شراء مباشر)</option>
                  {mockPOs.map(po => (
                    <option key={po.code} value={po.code}>{po.code} - {po.supplierName}</option>
                  ))}
                </select>
              </div>

              {/* Vendor */}
              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-1">المورد</label>
                <select 
                  value={formVendorId}
                  onChange={(e) => setFormVendorId(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-lg py-2.5 px-3 text-xs font-semibold outline-none cursor-pointer"
                  required
                >
                  <option value="">اختر المورد...</option>
                  {suppliers.map(sup => (
                    <option key={sup.id} value={sup.id}>{sup.code} - {sup.name}</option>
                  ))}
                </select>
              </div>

              {/* Vendor Invoice */}
              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-1">رقم فاتورة المورد</label>
                <input 
                  type="text" 
                  value={formVendorInvoiceNo}
                  onChange={(e) => setFormVendorInvoiceNo(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-lg py-2 px-3 text-xs outline-none"
                  placeholder="مثال: INV-990-2"
                />
              </div>

              {/* Receipt Method */}
              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-1">طريقة الاستلام</label>
                <div className="flex gap-4 mt-2">
                  <label className="flex items-center gap-1.5 text-xs text-slate-700 cursor-pointer">
                    <input 
                      type="radio" 
                      name="receiptMethod"
                      checked={formReceiptMethod === 'full'}
                      onChange={() => setFormReceiptMethod('full')}
                      className="w-4 h-4 text-blue-600"
                    />
                    <span>كامل</span>
                  </label>
                  <label className="flex items-center gap-1.5 text-xs text-slate-700 cursor-pointer">
                    <input 
                      type="radio" 
                      name="receiptMethod"
                      checked={formReceiptMethod === 'partial'}
                      onChange={() => setFormReceiptMethod('partial')}
                      className="w-4 h-4 text-blue-600"
                    />
                    <span>جزئي</span>
                  </label>
                </div>
              </div>

              {/* Status */}
              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-1">حالة الإذن</label>
                <select 
                  value={formStatus}
                  onChange={(e) => setFormStatus(e.target.value as any)}
                  className="w-full bg-white border border-slate-300 rounded-lg py-2 px-3 text-xs font-bold outline-none cursor-pointer"
                >
                  <option value="draft">مسودة</option>
                  <option value="received">مستلم (قيد الفحص والمطابقة)</option>
                  <option value="approved">معتمد ومرحل للمخزن والمالية</option>
                  <option value="cancelled">ملغي</option>
                </select>
              </div>

              {/* Receiver Name */}
              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-1">المستلم (اسم الموظف)</label>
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
                <label className="block text-[11px] font-bold text-slate-500 mb-1">ملاحظات عامة</label>
                <input 
                  type="text" 
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-lg py-2 px-3 text-xs outline-none"
                  placeholder="ملاحظات على حالة الاستلام والشحن..."
                />
              </div>
            </div>
          </div>

          {/* Barcode scanner and Quick item add */}
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-5 rounded-xl border border-blue-100 shadow-sm flex flex-col lg:flex-row gap-4 items-center justify-between">
            <div className="flex items-center gap-2 w-full lg:w-auto">
              <Scan className="w-5 h-5 text-blue-600 animate-pulse" />
              <div>
                <h4 className="font-bold text-slate-800 text-xs">🔍 جهاز إدخال الباركود السريع</h4>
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
                    📦 دليل أصناف النظام لإدراجها السريع
                  </h3>
                  <p className="text-[10px] text-slate-400 mt-1">اضغط على بطاقة أي صنف بالأسفل لإضافته مباشرة أو زيادة كميته بجدول الاستلام أدناه</p>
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
                                  {addedItem.receivedQty}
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
                📦 ثانياً: جدول الأصناف المستلمة (Items Grid)
              </h3>
              
              <div className="text-[10px] text-slate-400 font-bold">
                (اختر الأصناف من لوحة الدليل بالأعلى للإدراج السريع)
              </div>
            </div>

            {/* Grid Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-right text-slate-500">
                <thead className="text-[10px] text-slate-500 bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="px-3 py-2 text-right">كود/اسم الصنف</th>
                    <th className="px-3 py-2 text-center">الوحدة</th>
                    <th className="px-3 py-2 text-center">الكمية المطلوبة (PO)</th>
                    <th className="px-3 py-2 text-center">الكمية المستلمة</th>
                    <th className="px-3 py-2 text-center">التوالف/الكمية المرفوضة</th>
                    <th className="px-3 py-2 text-right">سعر الشراء</th>
                    <th className="px-3 py-2 text-right">الضريبة (15%)</th>
                    <th className="px-3 py-2 text-right">الخصم</th>
                    <th className="px-3 py-2 text-right">الإجمالي</th>
                    <th className="px-3 py-2 text-center">تاريخ الصلاحية</th>
                    <th className="px-3 py-2 text-center">رقم التشغيلة</th>
                    <th className="px-3 py-2 text-center">موقع التخزين</th>
                    <th className="px-3 py-2 text-center">فحص الجودة</th>
                    <th className="px-3 py-2 text-center">حذف</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {formItems.length === 0 ? (
                    <tr>
                      <td colSpan={14} className="px-3 py-8 text-center text-slate-400 font-bold">لم يتم إدراج أي أصناف للاستلام بعد.</td>
                    </tr>
                  ) : (
                    formItems.map((itm, index) => {
                      const poItem = mockPOs.find(po => po.code === formPoNumber)?.items.find(pi => pi.itemId === itm.itemId);
                      const isPriceDifferent = poItem && poItem.price !== itm.price;
                      const isQtyExcess = poItem && itm.receivedQty > poItem.qty;

                      return (
                        <tr 
                          key={itm.itemId} 
                          className={cn(
                            "hover:bg-slate-50/50",
                            isPriceDifferent && "bg-amber-50/20",
                            isQtyExcess && "bg-red-50/20"
                          )}
                        >
                          {/* Code & Name */}
                          <td className="px-3 py-3 font-semibold text-slate-800">
                            <p>{itm.name}</p>
                            <p className="text-[10px] text-slate-400 font-mono mt-0.5">{itm.code}</p>
                            {isPriceDifferent && (
                              <span className="inline-flex items-center gap-0.5 bg-amber-100 text-amber-800 font-bold px-1 rounded text-[8px] mt-1">
                                <AlertTriangle className="w-2.5 h-2.5" />
                                اختلاف السعر عن PO
                              </span>
                            )}
                            {isQtyExcess && (
                              <span className="inline-flex items-center gap-0.5 bg-red-100 text-red-800 font-bold px-1 rounded text-[8px] mt-1">
                                <AlertTriangle className="w-2.5 h-2.5" />
                                تجاوز الكمية المطلوبة
                              </span>
                            )}
                          </td>

                          {/* Unit */}
                          <td className="px-3 py-3 text-center text-slate-400">{itm.unit}</td>

                          {/* Requested PO Qty */}
                          <td className="px-3 py-3 text-center font-bold font-mono text-indigo-700 bg-indigo-50/20">
                            {itm.requestedQty || '-'}
                          </td>

                          {/* Received Qty */}
                          <td className="px-3 py-3 text-center">
                            <input 
                              type="number"
                              value={itm.receivedQty || 0}
                              min={0}
                              onChange={(e) => {
                                const nextQty = Math.max(0, Number(e.target.value));
                                setFormItems(prev => {
                                  const copy = [...prev];
                                  const subtotal = nextQty * itm.price - itm.discount;
                                  const taxVal = subtotal * 0.15;
                                  copy[index] = {
                                    ...itm,
                                    receivedQty: nextQty,
                                    tax: Number(taxVal.toFixed(2)),
                                    total: Number((subtotal + taxVal).toFixed(2))
                                  };
                                  return copy;
                                });
                              }}
                              className="w-16 border border-slate-300 rounded px-1.5 py-1 text-center font-bold font-mono text-slate-800 outline-none"
                            />
                          </td>

                          {/* Rejected Qty */}
                          <td className="px-3 py-3 text-center">
                            <input 
                              type="number"
                              value={itm.rejectedQty || 0}
                              min={0}
                              onChange={(e) => {
                                const nextRej = Math.max(0, Number(e.target.value));
                                setFormItems(prev => {
                                  const copy = [...prev];
                                  copy[index] = {
                                    ...itm,
                                    rejectedQty: nextRej,
                                    qualityMatch: nextRej === 0,
                                    rejectReason: nextRej > 0 ? 'damage' : 'none'
                                  };
                                  return copy;
                                });
                              }}
                              className="w-16 border border-red-300 rounded px-1.5 py-1 text-center font-bold font-mono text-red-600 bg-red-50/20 outline-none"
                            />
                          </td>

                          {/* Purchase Price */}
                          <td className="px-3 py-3 text-right">
                            <input 
                              type="number"
                              value={itm.price || 0}
                              min={0}
                              onChange={(e) => {
                                const nextPrice = Math.max(0, Number(e.target.value));
                                setFormItems(prev => {
                                  const copy = [...prev];
                                  const subtotal = itm.receivedQty * nextPrice - itm.discount;
                                  const taxVal = subtotal * 0.15;
                                  copy[index] = {
                                    ...itm,
                                    price: nextPrice,
                                    tax: Number(taxVal.toFixed(2)),
                                    total: Number((subtotal + taxVal).toFixed(2))
                                  };
                                  return copy;
                                });
                              }}
                              className="w-20 border border-slate-300 rounded px-1.5 py-1 text-right font-bold font-mono text-slate-800 outline-none"
                            />
                          </td>

                          {/* Tax */}
                          <td className="px-3 py-3 text-right text-slate-400 font-mono">
                            {itm.tax.toLocaleString()}
                          </td>

                          {/* Discount */}
                          <td className="px-3 py-3 text-right">
                            <input 
                              type="number"
                              value={itm.discount || 0}
                              min={0}
                              onChange={(e) => {
                                const nextDisc = Math.max(0, Number(e.target.value));
                                setFormItems(prev => {
                                  const copy = [...prev];
                                  const subtotal = itm.receivedQty * itm.price - nextDisc;
                                  const taxVal = subtotal * 0.15;
                                  copy[index] = {
                                    ...itm,
                                    discount: nextDisc,
                                    tax: Number(taxVal.toFixed(2)),
                                    total: Number((subtotal + taxVal).toFixed(2))
                                  };
                                  return copy;
                                });
                              }}
                              className="w-16 border border-slate-300 rounded px-1.5 py-1 text-right font-bold font-mono text-slate-800 outline-none"
                            />
                          </td>

                          {/* Total */}
                          <td className="px-3 py-3 text-right font-bold font-mono text-slate-800">
                            {itm.total.toLocaleString()}
                          </td>

                          {/* Expiry Date */}
                          <td className="px-3 py-3 text-center">
                            <input 
                              type="date"
                              value={itm.expiryDate || ''}
                              onChange={(e) => {
                                const val = e.target.value;
                                setFormItems(prev => {
                                  const copy = [...prev];
                                  copy[index] = { ...itm, expiryDate: val };
                                  return copy;
                                });
                              }}
                              className="border border-slate-200 rounded px-1 py-0.5 outline-none font-mono text-[10px]"
                            />
                          </td>

                          {/* Batch/Lot */}
                          <td className="px-3 py-3 text-center">
                            <input 
                              type="text"
                              value={itm.batchNumber || ''}
                              onChange={(e) => {
                                const val = e.target.value;
                                setFormItems(prev => {
                                  const copy = [...prev];
                                  copy[index] = { ...itm, batchNumber: val };
                                  return copy;
                                });
                              }}
                              className="w-20 border border-slate-200 rounded px-1.5 py-0.5 outline-none font-mono text-center text-[10px]"
                            />
                          </td>

                          {/* Storage Location */}
                          <td className="px-3 py-3 text-center">
                            <input 
                              type="text"
                              value={itm.location || ''}
                              onChange={(e) => {
                                const val = e.target.value;
                                setFormItems(prev => {
                                  const copy = [...prev];
                                  copy[index] = { ...itm, location: val };
                                  return copy;
                                });
                              }}
                              className="w-28 border border-slate-200 rounded px-1.5 py-0.5 outline-none text-center text-[10px] font-bold text-slate-600"
                            />
                          </td>

                          {/* Quality Check Selectors */}
                          <td className="px-3 py-3 text-center">
                            {itm.rejectedQty > 0 ? (
                              <div className="flex flex-col gap-1 items-center">
                                <span className="text-[10px] font-bold text-red-600 bg-red-50 px-1 py-0.5 rounded border border-red-200 flex items-center gap-0.5">
                                  <XCircle className="w-3 h-3" /> مرفوض
                                </span>
                                <select 
                                  value={itm.rejectReason}
                                  onChange={(e) => {
                                    const val = e.target.value as any;
                                    setFormItems(prev => {
                                      const copy = [...prev];
                                      copy[index] = { ...itm, rejectReason: val };
                                      return copy;
                                    });
                                  }}
                                  className="text-[9px] bg-white border border-slate-300 rounded py-0.5 outline-none cursor-pointer"
                                >
                                  <option value="damage">تلف بالبضاعة</option>
                                  <option value="mismatch">مخالفة المواصفات</option>
                                  <option value="deficit">نقص توريد</option>
                                </select>
                              </div>
                            ) : (
                              <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-1 py-0.5 rounded border border-emerald-200 inline-flex items-center gap-0.5">
                                <CheckCircle className="w-3 h-3" /> مطابق
                              </span>
                            )}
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

          {/* Form Direct return to supplier options */}
          {formItems.some(i => i.rejectedQty > 0) && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-5 shadow-sm space-y-3">
              <h4 className="font-bold text-red-800 text-xs flex items-center gap-2">
                <AlertTriangle className="w-4.5 h-4.5 text-red-600" />
                ⚠️ رابعاً: معالجة التوالف والمرتجعات الفورية للمورد
              </h4>
              <div className="flex items-center gap-3">
                <label className="flex items-center gap-2 text-xs font-semibold text-red-700 cursor-pointer">
                  <input 
                    type="checkbox"
                    checked={formDirectReturn}
                    onChange={(e) => setFormDirectReturn(e.target.checked)}
                    className="w-4.5 h-4.5 text-red-600 rounded border-red-300"
                  />
                  <span>ترحيل كميات التالف/المرفوضة تلقائياً كمرتجع مشتريات مباشر للمورد فور اعتماد إذن الاستلام</span>
                </label>
              </div>
            </div>
          )}

          {/* Summary and Linkages */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* System linkages info */}
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4 lg:col-span-2">
              <h3 className="font-bold text-slate-800 text-xs border-b border-slate-100 pb-2 flex items-center gap-2">
                <MapPin className="w-4 h-4 text-emerald-600" />
                🔗 الربط التلقائي بالنظام (System Linkages)
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                  <span className="font-bold text-slate-800 block mb-1">1. تحديث الأرصدة</span>
                  <span className="text-[10px] text-slate-400">إضافة الكمية المستلمة إلى رصيد مستودع: {stores.find(st => st.id === formStoreId)?.name || 'المستودع المختار'}</span>
                </div>
                <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                  <span className="font-bold text-slate-800 block mb-1">2. المشتريات وأوامر الشغل</span>
                  <span className="text-[10px] text-slate-400">تقليل المتبقي للاستلام في أمر الشراء: {formPoNumber === 'none' ? 'شراء مباشر بدون مرجع' : formPoNumber}</span>
                </div>
                <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                  <span className="font-bold text-slate-800 block mb-1">3. المعالجة المحاسبية والقيود</span>
                  <span className="text-[10px] text-slate-400">إنشاء قيد محاسبي تلقائي: دائن حساب المورد ومدين حساب المخزن وضريبة المدخلات</span>
                </div>
              </div>
            </div>

            {/* Inbound totals summary */}
            <div className="bg-slate-900 text-white p-5 rounded-xl border border-slate-800 shadow-sm space-y-3">
              <h3 className="font-bold text-slate-200 text-xs border-b border-slate-800 pb-2 flex items-center gap-2">
                <FileSpreadsheet className="w-4 h-4 text-blue-400" />
                📊 سادساً: ملخص التوريد والاستلام
              </h3>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between text-slate-400">
                  <span>عدد الأصناف:</span>
                  <span className="font-bold text-slate-200">{formCalculations.itemsCount} أصناف</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>إجمالي الكميات المستلمة:</span>
                  <span className="font-bold text-slate-200">{formCalculations.totalQuantities} قطعة</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>إجمالي القيمة التأسيسية:</span>
                  <span className="font-bold text-slate-200">{formCalculations.totalValue.toLocaleString()} {currencySymbol}</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>قيمة الخصومات الإجمالية:</span>
                  <span className="font-bold text-slate-200">-{formCalculations.discountValue.toLocaleString()} {currencySymbol}</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>قيمة ضريبة القيمة المضافة (15%):</span>
                  <span className="font-bold text-slate-200">+{formCalculations.taxValue.toLocaleString()} {currencySymbol}</span>
                </div>
                <div className="border-t border-slate-800 pt-2 flex justify-between text-sm font-black text-blue-400">
                  <span>الصافي النهائي المستحق:</span>
                  <span>{formCalculations.netValue.toLocaleString()} {currencySymbol}</span>
                </div>
              </div>
            </div>

            {/* Close the grid container */}
            </div>

            {/* Close the fieldset wrapper space-y-6 div */}
            </div>
          </fieldset>
        </form>
      )}

      {/* Official printable document preview modal */}
      {isPrintOpen && printReceipt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-3xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="flex justify-between items-center p-4 border-b border-slate-200 bg-slate-50">
              <h3 className="font-bold text-sm text-slate-800 flex items-center gap-2">
                <Printer className="w-4 h-4 text-blue-600" />
                معاينة وطباعة إذن استلام بضائع رسمي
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
                  <h2 className="text-lg font-black text-blue-800">سند استلام بضائع رسمي</h2>
                  <p className="text-xs font-mono font-bold mt-1">رقم المستند: {printReceipt.id}</p>
                  <p className="text-[10px] text-slate-400 font-mono">التاريخ: {printReceipt.date}</p>
                </div>
              </div>

              {/* Partners Metadata Print */}
              <div className="grid grid-cols-2 gap-6 text-xs bg-slate-50 p-4 rounded-xl border border-slate-200">
                <div className="space-y-1">
                  <span className="font-bold text-slate-500 block mb-1">بيانات المورد (Vendor Details):</span>
                  <p className="font-bold text-slate-800">المورد: {purchasesSuppliers.find(s => s.id === printReceipt.vendorId)?.name || purchasesSuppliers.find(s => s.code === printReceipt.vendorId)?.name || 'مورد غير محدد'}</p>
                  <p className="text-slate-600">الهاتف: {purchasesSuppliers.find(s => s.id === printReceipt.vendorId)?.phone || '0112345678'}</p>
                  <p className="text-slate-600">الحد الائتماني للمورد: {purchasesSuppliers.find(s => s.id === printReceipt.vendorId)?.limit || '-'}</p>
                </div>
                <div className="space-y-1 text-left">
                  <span className="font-bold text-slate-500 block mb-1">تفاصيل الاستلام والوجهة:</span>
                  <p className="font-bold text-slate-800">مستودع الاستلام: {stores.find(st => st.id === printReceipt.storeId)?.name || 'المستودع الرئيسي'}</p>
                  <p className="text-slate-600">رقم أمر الشراء: {printReceipt.poNumber === 'none' ? 'شراء مباشر' : printReceipt.poNumber}</p>
                  <p className="text-slate-600">رقم الفاتورة: {printReceipt.vendorInvoiceNo || 'غير محدد'}</p>
                </div>
              </div>

              {/* Items Grid Print */}
              <div className="space-y-2">
                <table className="w-full text-xs text-right border-collapse border border-slate-300">
                  <thead className="bg-slate-100 font-bold text-slate-800 border-b border-slate-300">
                    <tr>
                      <th className="border border-slate-300 px-3 py-2 text-right">كود الصنف</th>
                      <th className="border border-slate-300 px-3 py-2 text-right">اسم الصنف المستلم</th>
                      <th className="border border-slate-300 px-3 py-2 text-center">الوحدة</th>
                      <th className="border border-slate-300 px-3 py-2 text-center">الكمية المستلمة</th>
                      <th className="border border-slate-300 px-3 py-2 text-right">سعر الشراء</th>
                      <th className="border border-slate-300 px-3 py-2 text-right">الضريبة (15%)</th>
                      <th className="border border-slate-300 px-3 py-2 text-right">الإجمالي الكلي</th>
                    </tr>
                  </thead>
                  <tbody>
                    {printReceipt.items.map(itm => (
                      <tr key={itm.itemId}>
                        <td className="border border-slate-300 px-3 py-2 font-mono text-slate-600">{itm.code}</td>
                        <td className="border border-slate-300 px-3 py-2 font-bold">{itm.name}</td>
                        <td className="border border-slate-300 px-3 py-2 text-center">{itm.unit}</td>
                        <td className="border border-slate-300 px-3 py-2 text-center font-bold font-mono">{itm.receivedQty}</td>
                        <td className="border border-slate-300 px-3 py-2 text-right font-mono">{itm.price.toLocaleString()} {currencySymbol}</td>
                        <td className="border border-slate-300 px-3 py-2 text-right font-mono">{itm.tax.toLocaleString()} {currencySymbol}</td>
                        <td className="border border-slate-300 px-3 py-2 text-right font-bold font-mono">{(itm.total).toLocaleString()} {currencySymbol}</td>
                      </tr>
                    ))}
                    <tr className="bg-slate-50 font-bold">
                      <td colSpan={3} className="border border-slate-300 px-3 py-2 text-right">الإجمالي الكلي للتوريد والضريبة</td>
                      <td className="border border-slate-300 px-3 py-2 text-center font-mono">{printReceipt.totalQuantities}</td>
                      <td className="border border-slate-300 px-3 py-2"></td>
                      <td className="border border-slate-300 px-3 py-2 text-right font-mono">{printReceipt.taxValue.toLocaleString()} {currencySymbol}</td>
                      <td className="border border-slate-300 px-3 py-2 text-right font-mono text-blue-700">{printReceipt.netValue.toLocaleString()} {currencySymbol}</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Footer print QR and Signatures */}
              <div className="flex justify-between items-center border-t border-slate-200 pt-6 mt-8">
                {/* QR Code Placeholder with styling */}
                <div className="flex items-center gap-3">
                  <div className="p-1.5 border border-slate-300 rounded bg-slate-50">
                    {/* Simulated QR Code */}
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
                    <p className="font-bold text-slate-600">فاتورة إلكترونية معتمدة</p>
                    <p>مرحل مخزنياً ومالياً</p>
                    <p className="font-mono">{printReceipt.id}</p>
                  </div>
                </div>

                {/* Signatures */}
                <div className="flex gap-12 text-center text-xs">
                  <div className="w-28 space-y-4">
                    <span className="font-bold text-slate-500 block">توقيع أمين المستودع</span>
                    <div className="h-6 border-b border-slate-300"></div>
                    <span className="font-semibold text-slate-700">{printReceipt.receiverName}</span>
                  </div>
                  <div className="w-28 space-y-4">
                    <span className="font-bold text-slate-500 block">اعتماد مدير المستودعات</span>
                    <div className="h-6 border-b border-slate-300"></div>
                    <span className="font-semibold text-slate-400">التوقيع والختم</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-4 border-t border-slate-200 bg-slate-50 flex justify-end gap-2">
              <button 
                onClick={() => {
                  const printContents = document.getElementById('print-area')?.innerHTML;
                  const originalContents = document.body.innerHTML;
                  const printWindow = window.open('', '_blank');
                  if (printWindow && printContents) {
                    printWindow.document.write(`
                      <html dir="rtl" lang="ar">
                        <head>
                          <title>إذن استلام - ${printReceipt.id}</title>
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
                طباعة إذن الاستلام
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
