import React, { useState, useMemo, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../contexts/LanguageContext';
import { useErp } from '../../contexts/ErpContext';
import { 
  FileText, Search, Plus, Trash2, Printer, CheckCircle, XCircle, 
  AlertTriangle, Scan, Package, Sliders, MapPin, FileSpreadsheet,
  ChevronRight, Eye, RefreshCcw, ArrowLeftRight, ClipboardList
} from 'lucide-react';
import { cn } from '../../lib/utils';

interface IssueItem {
  itemId: string;
  code: string;
  name: string;
  unit: string;
  barcode: string;
  availableQty: number; // Available quantity in the selected store
  issuedQty: number;
  unitCost: number; // Cost price (avgCost)
  totalCost: number; // issuedQty * unitCost
  notes: string;
}

interface GoodsIssue {
  id: string;
  date: string;
  branch: string;
  storeId: string;
  issueType: 'internal_use' | 'scrap' | 'samples' | 'maintenance' | 'other';
  receiverName: string;
  receiverDept: string;
  status: 'draft' | 'approved' | 'cancelled';
  notes: string;
  items: IssueItem[];
  itemsCount: number;
  totalQuantities: number;
  totalCostValue: number;
}

export function GoodsIssuePage() {
  const { lang, dir } = useLanguage();
  const { 
    items: erpItems, 
    stores, 
    stockBalances, 
    currencySymbol, 
    currencyCode, 
    setStockBalances, 
    setStockMovements 
  } = useErp();

  // Save/load Goods Issues from localStorage
  const [issues, setIssues] = useState<GoodsIssue[]>(() => {
    const saved = localStorage.getItem('erp_goods_issues');
    if (saved) return JSON.parse(saved);
    return [
      {
        id: 'ISS-2026-001',
        date: '2026-06-11',
        branch: 'فرع الرياض الرئيسي',
        storeId: '1',
        issueType: 'internal_use',
        receiverName: 'عادل السليمي',
        receiverDept: 'تكنولوجيا المعلومات',
        status: 'approved',
        notes: 'صرف لابتوب برو عهدة مكتبية للموظف الجديد بقسم الدعم الفني',
        items: [
          { itemId: '1', code: 'ITM-001', name: 'لابتوب ديل', unit: 'قطعة', barcode: '123456789', availableQty: 10, issuedQty: 1, unitCost: 2000, totalCost: 2000, notes: 'سيريال رقم: DELL-88902' }
        ],
        itemsCount: 1,
        totalQuantities: 1,
        totalCostValue: 2000
      }
    ];
  });

  useEffect(() => {
    localStorage.setItem('erp_goods_issues', JSON.stringify(issues));
  }, [issues]);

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
  const [formIssueType, setFormIssueType] = useState<'internal_use' | 'scrap' | 'samples' | 'maintenance' | 'other'>('internal_use');
  const [formReceiverName, setFormReceiverName] = useState('');
  const [formReceiverDept, setFormReceiverDept] = useState('إدارة العمليات');
  const [formStatus, setFormStatus] = useState<'draft' | 'approved' | 'cancelled'>('draft');
  const [formNotes, setFormNotes] = useState('');
  const [formItems, setFormItems] = useState<IssueItem[]>([]);

  // Modal Print State
  const [isPrintOpen, setIsPrintOpen] = useState(false);
  const [printIssue, setPrintIssue] = useState<GoodsIssue | null>(null);

  const isAlreadyApproved = useMemo(() => {
    if (!editingId) return false;
    return issues.find(i => i.id === editingId)?.status === 'approved';
  }, [editingId, issues]);

  // Filters
  const filteredIssues = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return issues.filter(i => 
      i.id.toLowerCase().includes(q) ||
      i.receiverName.toLowerCase().includes(q) ||
      i.receiverDept.toLowerCase().includes(q)
    );
  }, [issues, searchQuery]);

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

  const handleAddItemFromSystem = (item: any) => {
    const existingIdx = formItems.findIndex(i => i.itemId === item.id);
    const available = getItemStockForStore(item.id, formStoreId);
    
    if (existingIdx > -1) {
      setFormItems(prev => {
        const copy = [...prev];
        const itm = copy[existingIdx];
        const nextQty = itm.issuedQty + 1;
        
        if (nextQty > available) {
          alert(lang === 'ar' 
            ? `عذراً، الرصيد المتاح من (${item.name}) في هذا المستودع هو ${available} فقط!` 
            : `Sorry, available stock for (${item.name}) is only ${available}!`);
          return prev;
        }

        copy[existingIdx] = {
          ...itm,
          issuedQty: nextQty,
          totalCost: Number((nextQty * itm.unitCost).toFixed(2))
        };
        return copy;
      });
    } else {
      if (available <= 0) {
        alert(lang === 'ar' 
          ? `عذراً، لا يوجد رصيد متاح من (${item.name}) في هذا المستودع للصرف!` 
          : `Sorry, no available stock for (${item.name}) in this warehouse!`);
        return;
      }
      
      const newItm: IssueItem = {
        itemId: item.id,
        code: item.code,
        name: item.name,
        unit: item.unit,
        barcode: item.barcode,
        availableQty: available,
        issuedQty: 1,
        unitCost: item.avgCost || item.sellPrice * 0.7, // fallback to cost estimation
        totalCost: item.avgCost || item.sellPrice * 0.7,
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
        const nextQty = itm.issuedQty + 1;
        
        if (nextQty > available) {
          setScanMessage({ type: 'error', text: lang === 'ar' ? 'الكمية تتجاوز الرصيد المتاح!' : 'Exceeds available stock!' });
          setTimeout(() => setScanMessage(null), 3000);
          return prev;
        }

        copy[existingIdx] = {
          ...itm,
          issuedQty: nextQty,
          totalCost: nextQty * itm.unitCost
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
      
      const newItm: IssueItem = {
        itemId: foundItem.id,
        code: foundItem.code,
        name: foundItem.name,
        unit: foundItem.unit,
        barcode: foundItem.barcode,
        availableQty: available,
        issuedQty: 1,
        unitCost: foundItem.avgCost || foundItem.sellPrice * 0.7,
        totalCost: foundItem.avgCost || foundItem.sellPrice * 0.7,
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
    let totalCostVal = 0;
    
    formItems.forEach(i => {
      totalQty += i.issuedQty;
      totalCostVal += i.issuedQty * i.unitCost;
    });

    return {
      itemsCount: formItems.length,
      totalQuantities: totalQty,
      totalCostValue: Number(totalCostVal.toFixed(2))
    };
  }, [formItems]);

  const handleOpenAdd = () => {
    setEditingId(null);
    setFormId(`ISS-2026-00${issues.length + 1}`);
    setFormDate(new Date().toISOString().split('T')[0]);
    setFormBranch('فرع الرياض الرئيسي');
    setFormStoreId('1');
    setFormIssueType('internal_use');
    setFormReceiverName('');
    setFormReceiverDept('إدارة العمليات');
    setFormStatus('draft');
    setFormNotes('');
    setFormItems([]);
    setShowCatalog(false);
    setView('form');
  };

  const handleOpenEdit = (issue: GoodsIssue) => {
    if (issue.status === 'approved') {
      alert(lang === 'ar' ? 'تنبيه: هذا السند معتمد ومرحل بالفعل بالكامل! يمكنك استعراضه فقط، ولن يسمح بتعديل الكميات أو الترحيل مجدداً.' : 'Approved and posted receipt. You can only view it.');
    }
    setEditingId(issue.id);
    setFormId(issue.id);
    setFormDate(issue.date);
    setFormBranch(issue.branch);
    setFormStoreId(issue.storeId);
    setFormIssueType(issue.issueType);
    setFormReceiverName(issue.receiverName);
    setFormReceiverDept(issue.receiverDept);
    setFormStatus(issue.status);
    setFormNotes(issue.notes);
    setFormItems(issue.items.map(itm => ({
      ...itm,
      availableQty: getItemStockForStore(itm.itemId, issue.storeId)
    })));
    setShowCatalog(false);
    setView('form');
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (formItems.length === 0) {
      alert(lang === 'ar' ? 'يرجى إضافة صنف واحد على الأقل لصرف البضاعة' : 'Please add at least one item to issue');
      return;
    }

    // Double check stock availability for all items before final save/approve
    if (formStatus === 'approved') {
      let overdrawn = false;
      formItems.forEach(itm => {
        const currentAvail = getItemStockForStore(itm.itemId, formStoreId);
        if (itm.issuedQty > currentAvail) {
          alert(lang === 'ar' 
            ? `خطأ: الكمية المطلوبة لصنف (${itm.name}) تتجاوز المتوفر حالياً (${currentAvail})!` 
            : `Error: Quantity for (${itm.name}) exceeds available stock (${currentAvail})!`);
          overdrawn = true;
        }
      });
      if (overdrawn) return;
    }

    const newIssue: GoodsIssue = {
      id: formId,
      date: formDate,
      branch: formBranch,
      storeId: formStoreId,
      issueType: formIssueType,
      receiverName: formReceiverName,
      receiverDept: formReceiverDept,
      status: formStatus,
      notes: formNotes,
      items: formItems,
      ...formCalculations
    };

    const originalIssue = editingId ? issues.find(i => i.id === editingId) : null;
    const isNowApproved = formStatus === 'approved' && (!originalIssue || originalIssue.status !== 'approved');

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
              balance: Math.max(0, copy[idx].balance - itm.issuedQty),
              available: Math.max(0, copy[idx].available - itm.issuedQty)
            };
          }
        });
        return copy;
      });

      // 2. Logging Movements
      const newMovements = formItems.map((itm, idx) => ({
        id: `ISS-OUT-${Date.now()}-${idx}`,
        itemId: itm.itemId,
        storeId: formStoreId,
        type: 'OUT' as const,
        qty: itm.issuedQty,
        reference: formId,
        date: formDate,
        user: formReceiverName
      }));
      setStockMovements(prev => [...newMovements, ...prev]);

      // 3. Accounting Entries simulation
      const jvKey = 'generic_page_قيد اليومية';
      const savedJvs = localStorage.getItem(jvKey);
      let jvsList = savedJvs ? JSON.parse(savedJvs) : [];
      const storeName = stores.find(s => s.id === formStoreId)?.name || 'مستودع فرعي';
      
      let debitAccountName = 'حساب مصروفات تشغيلية وإدارية';
      if (formIssueType === 'scrap') {
        debitAccountName = 'حساب خسائر بضاعة تالفة ومستهلكة';
      } else if (formIssueType === 'samples') {
        debitAccountName = 'حساب مصروفات دعاية وتسويق (عينات)';
      } else if (formIssueType === 'maintenance') {
        debitAccountName = 'حساب مصروفات صيانة وقطع غيار وأجهزة';
      }

      const newJv = {
        id: `jv-iss-${Date.now()}`,
        entry_id: `JV-${formId}`,
        ref_no: formId,
        date: formDate,
        description: `قيد إثبات صرف مواد مخزنية داخلياً لسند الصرف ${formId} للمستلم ${formReceiverName} (${formReceiverDept}) - نوع الصرف: ${formIssueType === 'internal_use' ? 'استخدام داخلي' : formIssueType === 'scrap' ? 'تالف وإهلاك خردة' : formIssueType === 'samples' ? 'عينات تسويقية' : 'صيانة داخلية'}، إجمالي تكلفة السلع: ${formCalculations.totalCostValue.toLocaleString()} ${currencySymbol} - القيد: مدين ${debitAccountName}، دائن حساب المخازن والسلع بمستودع: ${storeName}`,
        value: `${formCalculations.totalCostValue.toLocaleString()} ${currencyCode}`,
        status: 'معتمد ومرحل بالدفاتر التاريخية'
      };
      localStorage.setItem(jvKey, JSON.stringify([newJv, ...jvsList]));
    }

    if (editingId) {
      setIssues(prev => prev.map(i => i.id === editingId ? newIssue : i));
    } else {
      setIssues(prev => [newIssue, ...prev]);
    }

    setView('list');
  };

  const handleDelete = (id: string) => {
    const rec = issues.find(i => i.id === id);
    if (rec?.status === 'approved') {
      alert(lang === 'ar' ? 'لا يمكن حذف مستندات الصرف المعتمدة والمرحلة محاسبياً لحفظ أرصدة المخازن!' : 'Approved issues cannot be deleted.');
      return;
    }
    if (confirm(lang === 'ar' ? 'هل أنت متأكد من حذف سند صرف البضاعة نهائياً؟' : 'Are you sure you want to delete this issue?')) {
      setIssues(prev => prev.filter(i => i.id !== id));
    }
  };

  const handlePrint = (rec: GoodsIssue) => {
    setPrintIssue(rec);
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
                <h1 className="text-2xl font-bold text-slate-800">صرف بضاعة ومواد (Goods Issue)</h1>
                <p className="text-sm text-slate-400 mt-1">صرف المواد والأجهزة للاستخدام الداخلي، الهدايا والعينات، الصيانة، أو إهلاك التالف وتحديث جرد المخزن.</p>
              </div>
            </div>
            <button 
              onClick={handleOpenAdd}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg font-bold text-xs shadow-sm cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              إعداد سند صرف مخزني
            </button>
          </div>

          {/* Filters Bar */}
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row gap-4 justify-between items-center">
            <div className="relative w-full md:w-80">
              <Search className={cn("absolute top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400", dir === 'rtl' ? 'right-3' : 'left-3')} />
              <input 
                type="text" 
                placeholder="البحث برقم السند، الموظف، القسم المستلم..."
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
                    <th className="px-5 py-3.5 font-semibold text-slate-700">نوع الصرف</th>
                    <th className="px-5 py-3.5 font-semibold text-slate-700">المخزن المنصرف منه</th>
                    <th className="px-5 py-3.5 font-semibold text-slate-700">المستلم / المستفيد</th>
                    <th className="px-5 py-3.5 font-semibold text-slate-700">القسم المستلم</th>
                    <th className="px-5 py-3.5 font-semibold text-slate-700">قيمة تكلفة المواد</th>
                    <th className="px-5 py-3.5 font-semibold text-slate-700">الحالة</th>
                    <th className="px-5 py-3.5 font-semibold text-slate-700 text-center">الإجراءات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-xs">
                  {filteredIssues.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="px-5 py-12 text-center text-slate-400 font-medium">لا توجد سندات صرف بضاعة مسجلة تطابق البحث.</td>
                    </tr>
                  ) : (
                    filteredIssues.map(iss => {
                      const storeName = stores.find(st => st.id === iss.storeId)?.name || 'مستودع فرعي';
                      return (
                        <tr key={iss.id} className="hover:bg-slate-50">
                          <td className="px-5 py-4 font-bold text-blue-600 font-mono">{iss.id}</td>
                          <td className="px-5 py-4 font-mono text-slate-400">{iss.date}</td>
                          <td className="px-5 py-4 font-semibold text-slate-800">
                            {iss.issueType === 'internal_use' ? 'استخدام داخلي عهدة' :
                             iss.issueType === 'scrap' ? 'تالف وإهلاك مخزني' :
                             iss.issueType === 'samples' ? 'عينات تسويقية' :
                             iss.issueType === 'maintenance' ? 'قطع غيار صيانة' : 'صرف آخر'}
                          </td>
                          <td className="px-5 py-4 text-slate-500 font-medium">{storeName}</td>
                          <td className="px-5 py-4 text-slate-800 font-semibold">{iss.receiverName || 'إهلاك مباشر'}</td>
                          <td className="px-5 py-4 text-slate-500 font-medium">{iss.receiverDept}</td>
                          <td className="px-5 py-4 font-bold text-slate-700 font-mono">{iss.totalCostValue.toLocaleString()} {currencySymbol}</td>
                          <td className="px-5 py-4">
                            <span className={cn(
                              "px-2 py-0.5 rounded-full font-bold text-[10px]",
                              iss.status === 'approved' ? "bg-emerald-50 text-emerald-700 border border-emerald-300" :
                              iss.status === 'cancelled' ? "bg-red-50 text-red-700 border border-red-300" :
                              "bg-amber-50 text-amber-700 border border-amber-300"
                            )}>
                              {iss.status === 'approved' ? 'معتمد ومرحل' :
                               iss.status === 'cancelled' ? 'ملغي' : 'مسودة'}
                            </span>
                          </td>
                          <td className="px-5 py-4 text-center">
                            <div className="flex items-center justify-center gap-2">
                              <button 
                                onClick={() => handleOpenEdit(iss)}
                                className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-md cursor-pointer"
                                title="تعديل أو عرض التفاصيل"
                              >
                                <Eye className="h-4 w-4" />
                              </button>
                              <button 
                                onClick={() => handlePrint(iss)}
                                className="p-1.5 text-slate-400 hover:text-slate-800 hover:bg-slate-100 rounded-md cursor-pointer"
                                title="طباعة المستند"
                              >
                                <Printer className="h-4 w-4" />
                              </button>
                              <button 
                                onClick={() => handleDelete(iss.id)}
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
                <p className="font-extrabold text-amber-900">هذا السند معتمد ومرحل بالكامل مخزنياً ومالياً</p>
                <p className="text-[10px] text-amber-700 mt-0.5">تم ترحيل خصم المواد من المخزن وتسجيل القيود المحاسبية. السند للقراءة فقط لحفظ التوازن.</p>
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
                  {editingId ? (isAlreadyApproved ? `تفاصيل سند الصرف: ${editingId}` : `تعديل سند الصرف: ${editingId}`) : 'إعداد سند صرف بضاعة جديد'}
                </h1>
                <p className="text-xs text-slate-400">بيانات صرف المواد والمستودعات والتأثير المالي القياسي</p>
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
                <h3 className="font-bold text-slate-800 text-xs border-b border-slate-100 pb-2">🧾 أولاً: بيانات الصرف الإدارية (Header)</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {/* Receipt ID */}
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 mb-1">رقم سند الصرف</label>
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
                    <label className="block text-[11px] font-bold text-slate-500 mb-1">تاريخ الصرف</label>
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

                  {/* Dispatch Store */}
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 mb-1">من مستودع (الصرف)</label>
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

                  {/* Issue Type */}
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 mb-1">نوع الصرف ومبرره</label>
                    <select 
                      value={formIssueType}
                      onChange={(e) => setFormIssueType(e.target.value as any)}
                      className="w-full bg-white border border-slate-300 rounded-lg py-2.5 px-3 text-xs font-bold outline-none cursor-pointer text-indigo-700"
                    >
                      <option value="internal_use">استخدام داخلي وعُهَد موظفين</option>
                      <option value="scrap">إهلاك مواد تالفة خردة (Scrap)</option>
                      <option value="samples">عينات مجانية لتجربة العملاء</option>
                      <option value="maintenance">صيانة داخلية للأصول والآلات</option>
                      <option value="other">صرف آخر غير اعتيادي</option>
                    </select>
                  </div>

                  {/* Receiver Name */}
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 mb-1">المستلم الفعلي / الجهة المستفيدة</label>
                    <input 
                      type="text" 
                      value={formReceiverName}
                      onChange={(e) => setFormReceiverName(e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded-lg py-2 px-3 text-xs outline-none"
                      placeholder="مثال: م. أحمد عبد الله"
                      required
                    />
                  </div>

                  {/* Department */}
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 mb-1">القسم المستلم للمواد</label>
                    <select 
                      value={formReceiverDept}
                      onChange={(e) => setFormReceiverDept(e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded-lg py-2 px-3 text-xs font-semibold outline-none cursor-pointer"
                    >
                      <option value="إدارة العمليات">إدارة العمليات</option>
                      <option value="تكنولوجيا المعلومات">تكنولوجيا المعلومات</option>
                      <option value="التسويق والمبيعات">التسويق والمبيعات</option>
                      <option value="الشؤون الإدارية والخدمات">الشؤون الإدارية والخدمات</option>
                      <option value="الصيانة وتشغيل الأصول">الصيانة وتشغيل الأصول</option>
                    </select>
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
                      <option value="approved">معتمد ومرحل مخزنياً ومالياً</option>
                      <option value="cancelled">ملغي</option>
                    </select>
                  </div>

                  {/* Notes */}
                  <div className="md:col-span-2">
                    <label className="block text-[11px] font-bold text-slate-500 mb-1">ملاحظات الصرف والبيان المالي</label>
                    <input 
                      type="text" 
                      value={formNotes}
                      onChange={(e) => setFormNotes(e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded-lg py-2 px-3 text-xs outline-none"
                      placeholder="أية تفاصيل إضافية لشرح مبرر صرف البضاعة من المخازن..."
                    />
                  </div>
                </div>
              </div>

              {/* Barcode scanner and Quick item add */}
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-5 rounded-xl border border-blue-100 shadow-sm flex flex-col lg:flex-row gap-4 items-center justify-between">
                <div className="flex items-center gap-2 w-full lg:w-auto">
                  <Scan className="w-5 h-5 text-blue-600 animate-pulse" />
                  <div>
                    <h4 className="font-bold text-slate-800 text-xs">🔍 جهاز إدخال الباركود السريع لصرف المواد</h4>
                    <p className="text-[10px] text-slate-400 mt-0.5">اكتب باركود الصنف المنصرف واضغط Enter لإدراجه في الجدول تلقائياً</p>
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
                        📦 دليل أصناف النظام لإدراج الصرف
                      </h3>
                      <p className="text-[10px] text-slate-400 mt-1">اضغط على بطاقة أي صنف بالأسفل لإضافته مباشرة أو زيادة كميته المستلمة</p>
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
                                      {addedItem.issuedQty}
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
                    📦 ثانياً: جدول تفاصيل الأصناف المخرجة وصرف المواد (Items Grid)
                  </h3>
                  <div className="text-[10px] text-slate-400 font-bold">
                    (تأكد من توافق الكمية المخرجة مع الرصيد المتاح بالمستودع)
                  </div>
                </div>

                {/* Grid Table */}
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-right text-slate-500">
                    <thead className="text-[10px] text-slate-500 bg-slate-50 border-b border-slate-200">
                      <tr>
                        <th className="px-3 py-2 text-right">كود/اسم الصنف</th>
                        <th className="px-3 py-2 text-center">الوحدة</th>
                        <th className="px-3 py-2 text-center">الرصيد المتاح بالمستودع</th>
                        <th className="px-3 py-2 text-center">الكمية المنصرفة</th>
                        <th className="px-3 py-2 text-right">تكلفة الوحدة (المقدرة)</th>
                        <th className="px-3 py-2 text-right">إجمالي تكلفة المخرج</th>
                        <th className="px-3 py-2 text-left">ملاحظات السلعة المحددة</th>
                        <th className="px-3 py-2 text-center">حذف</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {formItems.length === 0 ? (
                        <tr>
                          <td colSpan={8} className="px-3 py-8 text-center text-slate-400 font-bold">لم يتم إدراج أي أصناف للصرف بعد.</td>
                        </tr>
                      ) : (
                        formItems.map((itm, index) => {
                          const isQtyExcess = itm.issuedQty > itm.availableQty;
                          return (
                            <tr key={itm.itemId} className={cn("hover:bg-slate-50/50", isQtyExcess && "bg-red-50/20")}>
                              {/* Code & Name */}
                              <td className="px-3 py-3 font-semibold text-slate-800">
                                <p>{itm.name}</p>
                                <p className="text-[10px] text-slate-400 font-mono mt-0.5">{itm.code}</p>
                                {isQtyExcess && (
                                  <span className="inline-flex items-center gap-0.5 bg-red-100 text-red-800 font-bold px-1 rounded text-[8px] mt-1">
                                    <AlertTriangle className="w-2.5 h-2.5" />
                                    تجاوز الحد المتاح!
                                  </span>
                                )}
                              </td>

                              {/* Unit */}
                              <td className="px-3 py-3 text-center text-slate-400">{itm.unit}</td>

                              {/* Available Qty */}
                              <td className="px-3 py-3 text-center font-bold font-mono text-indigo-700 bg-indigo-50/20">
                                {itm.availableQty}
                              </td>

                              {/* Issued Qty */}
                              <td className="px-3 py-3 text-center">
                                <input 
                                  type="number"
                                  value={itm.issuedQty || 0}
                                  min={1}
                                  max={itm.availableQty}
                                  onChange={(e) => {
                                    const nextQty = Math.max(1, Number(e.target.value));
                                    if (nextQty > itm.availableQty) {
                                      alert(lang === 'ar' ? 'الكمية تتجاوز الرصيد المتاح!' : 'Exceeds available stock!');
                                      return;
                                    }
                                    setFormItems(prev => {
                                      const copy = [...prev];
                                      copy[index] = {
                                        ...itm,
                                        issuedQty: nextQty,
                                        totalCost: Number((nextQty * itm.unitCost).toFixed(2))
                                      };
                                      return copy;
                                    });
                                  }}
                                  className="w-16 border border-slate-300 rounded px-1.5 py-1 text-center font-bold font-mono text-slate-800 outline-none"
                                />
                              </td>

                              {/* Cost Price */}
                              <td className="px-3 py-3 text-right font-mono text-slate-500">
                                {itm.unitCost.toLocaleString()} {currencySymbol}
                              </td>

                              {/* Total Cost */}
                              <td className="px-3 py-3 text-right font-bold font-mono text-slate-800">
                                {itm.totalCost.toLocaleString()} {currencySymbol}
                              </td>

                              {/* Item notes */}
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
                                  placeholder="سيريال أو رقم العهدة..."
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
                    🔗 ربط ومزامنة صرف السلع التلقائية (System Linkages)
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                    <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                      <span className="font-bold text-slate-800 block mb-1">1. خصم رصيد المخزن</span>
                      <span className="text-[10px] text-slate-400">سحب فوري للمواد المنصرفة وتخفيض أرصدة مستودع الصرف: {stores.find(st => st.id === formStoreId)?.name || 'المستودع المختار'}</span>
                    </div>
                    <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                      <span className="font-bold text-slate-800 block mb-1">2. سجل الحركات</span>
                      <span className="text-[10px] text-slate-400">إدراج حركة صرف مخزن كحركة صادرة (OUT) وتوثيق اسم المسؤول المستفيد والعهد المرتبطة به.</span>
                    </div>
                    <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                      <span className="font-bold text-slate-800 block mb-1">3. المعالجة المحاسبية</span>
                      <span className="text-[10px] text-slate-400">ترحيل قيد تكلفة استهلاك المواد كعبء إداري وتشغيلي أو تالف حسب الغرض، ودائن حساب المخزن.</span>
                    </div>
                  </div>
                </div>

                {/* Return totals summary */}
                <div className="bg-slate-900 text-white p-5 rounded-xl border border-slate-800 shadow-sm space-y-3">
                  <h3 className="font-bold text-slate-200 text-xs border-b border-slate-800 pb-2 flex items-center gap-2">
                    <FileSpreadsheet className="w-4 h-4 text-blue-400" />
                    📊 ملخص التكلفة والكميات المنصرفة
                  </h3>
                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between text-slate-400">
                      <span>إجمالي البنود:</span>
                      <span className="font-bold text-slate-200">{formCalculations.itemsCount} أصناف</span>
                    </div>
                    <div className="flex justify-between text-slate-400">
                      <span>إجمالي الكميات المنصرفة:</span>
                      <span className="font-bold text-slate-200">{formCalculations.totalQuantities} قطعة</span>
                    </div>
                    <div className="border-t border-slate-800 pt-2 flex justify-between text-sm font-black text-blue-400">
                      <span>إجمالي تكلفة الصرف الصافية:</span>
                      <span>{formCalculations.totalCostValue.toLocaleString()} {currencySymbol}</span>
                    </div>
                  </div>
                </div>
              </div>

            </div>
          </fieldset>
        </form>
      )}

      {/* Official printable document preview modal */}
      {isPrintOpen && printIssue && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-3xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="flex justify-between items-center p-4 border-b border-slate-200 bg-slate-50">
              <h3 className="font-bold text-sm text-slate-800 flex items-center gap-2">
                <Printer className="w-4 h-4 text-blue-600" />
                معاينة وطباعة سند صرف مخزني رسمي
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
                  <p className="text-[10px] text-slate-400">الرقم الضريبي: 300098765400003</p>
                </div>
                <div className="text-left">
                  <h2 className="text-lg font-black text-red-600">سند صرف مواد وبضائع داخلي</h2>
                  <p className="text-xs font-mono font-bold mt-1">رقم السند: {printIssue.id}</p>
                  <p className="text-[10px] text-slate-400 font-mono">التاريخ: {printIssue.date}</p>
                </div>
              </div>

              {/* Metadata Print */}
              <div className="grid grid-cols-2 gap-6 text-xs bg-slate-50 p-4 rounded-xl border border-slate-200">
                <div className="space-y-1">
                  <span className="font-bold text-slate-500 block mb-1">تفاصيل الجهة المستلمة والمستفيدة:</span>
                  <p className="font-bold text-slate-800">الموظف المستلم: {printIssue.receiverName}</p>
                  <p className="text-slate-600">القسم / الإدارة: {printIssue.receiverDept}</p>
                  <p className="text-slate-600">نوع الصرف ومبرره: 
                    {printIssue.issueType === 'internal_use' ? ' استخدام داخلي عهدة' :
                     printIssue.issueType === 'scrap' ? ' إهلاك تالف خردة' :
                     printIssue.issueType === 'samples' ? ' عينات وهدايا تسويقية' :
                     printIssue.issueType === 'maintenance' ? ' صيانة وتأهيل أصول' : ' صرف خارجي آخر'}
                  </p>
                </div>
                <div className="space-y-1 text-left">
                  <span className="font-bold text-slate-500 block mb-1">تفاصيل المستودع والمنشأ:</span>
                  <p className="font-bold text-slate-800">مستودع الصرف: {stores.find(st => st.id === printIssue.storeId)?.name || 'المستودع الرئيسي'}</p>
                  <p className="text-slate-600">الفرع المسؤول: {printIssue.branch}</p>
                  <p className="text-slate-600">حالة الترحيل: معتمد ومرحل بالكامل</p>
                </div>
              </div>

              {/* Items Grid Print */}
              <div className="space-y-2">
                <table className="w-full text-xs text-right border-collapse border border-slate-300">
                  <thead className="bg-slate-100 font-bold text-slate-800 border-b border-slate-300">
                    <tr>
                      <th className="border border-slate-300 px-3 py-2 text-right">كود الصنف</th>
                      <th className="border border-slate-300 px-3 py-2 text-right">اسم المادة / الصنف المنصرف</th>
                      <th className="border border-slate-300 px-3 py-2 text-center">الوحدة</th>
                      <th className="border border-slate-300 px-3 py-2 text-center">الكمية المنصرفة</th>
                      <th className="border border-slate-300 px-3 py-2 text-right">تكلفة الوحدة</th>
                      <th className="border border-slate-300 px-3 py-2 text-right">إجمالي التكلفة</th>
                      <th className="border border-slate-300 px-3 py-2 text-left">ملاحظات وعهدة الصنف</th>
                    </tr>
                  </thead>
                  <tbody>
                    {printIssue.items.map(itm => (
                      <tr key={itm.itemId}>
                        <td className="border border-slate-300 px-3 py-2 font-mono text-slate-600">{itm.code}</td>
                        <td className="border border-slate-300 px-3 py-2 font-bold">{itm.name}</td>
                        <td className="border border-slate-300 px-3 py-2 text-center">{itm.unit}</td>
                        <td className="border border-slate-300 px-3 py-2 text-center font-bold font-mono">{itm.issuedQty}</td>
                        <td className="border border-slate-300 px-3 py-2 text-right font-mono">{itm.unitCost.toLocaleString()} {currencySymbol}</td>
                        <td className="border border-slate-300 px-3 py-2 text-right font-bold font-mono">{(itm.totalCost).toLocaleString()} {currencySymbol}</td>
                        <td className="border border-slate-300 px-3 py-2 text-left text-slate-500 font-medium">{itm.notes || '-'}</td>
                      </tr>
                    ))}
                    <tr className="bg-slate-50 font-bold">
                      <td colSpan={3} className="border border-slate-300 px-3 py-2 text-right">الإجمالي الكلي لكميات وتكلفة الصرف</td>
                      <td className="border border-slate-300 px-3 py-2 text-center font-mono">{printIssue.totalQuantities}</td>
                      <td className="border border-slate-300 px-3 py-2"></td>
                      <td className="border border-slate-300 px-3 py-2 text-right font-mono text-blue-700">{printIssue.totalCostValue.toLocaleString()} {currencySymbol}</td>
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
                    <p className="font-bold text-slate-600">سند صرف مخزني معتمد</p>
                    <p>مرحل مخزنياً وقيد اليومية منشأ</p>
                    <p className="font-mono">{printIssue.id}</p>
                  </div>
                </div>

                {/* Signatures */}
                <div className="flex gap-12 text-center text-xs">
                  <div className="w-28 space-y-4">
                    <span className="font-bold text-slate-500 block">توقيع الموظف المستلم</span>
                    <div className="h-6 border-b border-slate-300"></div>
                    <span className="font-semibold text-slate-700">{printIssue.receiverName || 'التوقيع'}</span>
                  </div>
                  <div className="w-28 space-y-4">
                    <span className="font-bold text-slate-500 block">اعتماد أمين المستودع</span>
                    <div className="h-6 border-b border-slate-300"></div>
                    <span className="font-semibold text-slate-400">الختم والتوقيع</span>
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
                          <title>سند صرف - ${printIssue.id}</title>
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
                طباعة سند الصرف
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
