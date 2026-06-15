import React, { useState, useMemo, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../contexts/LanguageContext';
import { useErp } from '../../contexts/ErpContext';
import { 
  FileText, Search, Plus, Trash2, Printer, CheckCircle, XCircle, 
  AlertTriangle, Scan, Package, Sliders, MapPin, FileSpreadsheet,
  ChevronRight, Eye, RefreshCcw, ArrowLeftRight
} from 'lucide-react';
import { cn } from '../../lib/utils';

interface ReceiveItem {
  itemId: string;
  code: string;
  name: string;
  unit: string;
  barcode: string;
  sentQty: number;
  receivedQty: number;
  discrepancyQty: number; // sentQty - receivedQty
  reason: 'damage' | 'mismatch' | 'lost' | 'none';
  condition: 'good' | 'damaged';
}

interface ReceiveTransfer {
  id: string;
  date: string;
  branch: string;
  originalTransferId: string; // linked transfer ID, 'none' if direct
  fromStoreId: string;
  toStoreId: string;
  status: 'draft' | 'approved' | 'cancelled';
  receiverName: string;
  notes: string;
  items: ReceiveItem[];
  itemsCount: number;
  totalSentQty: number;
  totalReceivedQty: number;
  totalDiscrepancyQty: number;
}

export function ReceiveTransferPage() {
  const { lang, dir } = useLanguage();
  const { 
    items: erpItems, 
    stores, 
    transfers, 
    postTransfer,
    setStockBalances, 
    setStockMovements,
    currencyCode,
    currencySymbol
  } = useErp();

  // Save/load Receive Transfers from localStorage
  const [receiveTransfers, setReceiveTransfers] = useState<ReceiveTransfer[]>(() => {
    const saved = localStorage.getItem('erp_receive_transfers');
    if (saved) return JSON.parse(saved);
    return [
      {
        id: 'REC-TRF-2026-001',
        date: '2026-06-12',
        branch: 'فرع الرياض الرئيسي',
        originalTransferId: '1', // Linked to TRF-001
        fromStoreId: '1',
        toStoreId: '2',
        status: 'approved',
        receiverName: 'سلمان الدوسري',
        notes: 'تم استلام الشحنة بالكامل ومطابقة جميع الأصناف بنجاح',
        items: [
          { itemId: '1', code: 'ITM-001', name: 'لابتوب ديل', unit: 'قطعة', barcode: '123456789', sentQty: 5, receivedQty: 5, discrepancyQty: 0, reason: 'none', condition: 'good' },
          { itemId: '2', code: 'ITM-002', name: 'شاشة سامسونج', unit: 'قطعة', barcode: '987654321', sentQty: 10, receivedQty: 10, discrepancyQty: 0, reason: 'none', condition: 'good' }
        ],
        itemsCount: 2,
        totalSentQty: 15,
        totalReceivedQty: 15,
        totalDiscrepancyQty: 0
      }
    ];
  });

  useEffect(() => {
    localStorage.setItem('erp_receive_transfers', JSON.stringify(receiveTransfers));
  }, [receiveTransfers]);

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
  const [formOriginalTransferId, setFormOriginalTransferId] = useState('none');
  const [formFromStoreId, setFormFromStoreId] = useState('1');
  const [formToStoreId, setFormToStoreId] = useState('2');
  const [formStatus, setFormStatus] = useState<'draft' | 'approved' | 'cancelled'>('draft');
  const [formReceiverName, setFormReceiverName] = useState('أخصائي استلام المخازن');
  const [formNotes, setFormNotes] = useState('');
  const [formItems, setFormItems] = useState<ReceiveItem[]>([]);

  // Modal State
  const [isPrintOpen, setIsPrintOpen] = useState(false);
  const [printReceipt, setPrintReceipt] = useState<ReceiveTransfer | null>(null);

  const isAlreadyApproved = useMemo(() => {
    if (!editingId) return false;
    return receiveTransfers.find(r => r.id === editingId)?.status === 'approved';
  }, [editingId, receiveTransfers]);

  // Filters
  const filteredReceiveTransfers = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return receiveTransfers.filter(r => 
      r.id.toLowerCase().includes(q) ||
      r.originalTransferId.toLowerCase().includes(q) ||
      r.receiverName.toLowerCase().includes(q)
    );
  }, [receiveTransfers, searchQuery]);

  const filteredErpItems = useMemo(() => {
    const q = itemSearchQuery.toLowerCase().trim();
    if (!q) return erpItems;
    return erpItems.filter(item => 
      item.name.toLowerCase().includes(q) ||
      item.code.toLowerCase().includes(q)
    );
  }, [erpItems, itemSearchQuery]);

  // Load Transfer Items into receipt items grid
  useEffect(() => {
    if (formOriginalTransferId !== 'none') {
      const selectedTrf = transfers.find(t => t.id === formOriginalTransferId || t.code === formOriginalTransferId);
      if (selectedTrf) {
        setFormFromStoreId(selectedTrf.fromStoreId);
        setFormToStoreId(selectedTrf.toStoreId);
        
        const mapped = selectedTrf.items.map(trfItm => {
          const erpItm = erpItems.find(e => e.id === trfItm.itemId);
          return {
            itemId: trfItm.itemId,
            code: erpItm?.code || `ITM-${trfItm.itemId}`,
            name: erpItm?.name || 'صنف غير معرف',
            unit: trfItm.unit || erpItm?.unit || 'قطعة',
            barcode: erpItm?.barcode || '',
            sentQty: trfItm.qty,
            receivedQty: trfItm.qty, // default to match sent
            discrepancyQty: 0,
            reason: 'none' as const,
            condition: 'good' as const
          };
        });
        setFormItems(mapped);
      }
    } else {
      if (editingId === null) {
        setFormItems([]);
      }
    }
  }, [formOriginalTransferId, transfers, erpItems, editingId]);

  const handleAddItemFromSystem = (item: any) => {
    const existingIdx = formItems.findIndex(i => i.itemId === item.id);
    if (existingIdx > -1) {
      setFormItems(prev => {
        const copy = [...prev];
        const itm = copy[existingIdx];
        const nextQty = itm.receivedQty + 1;
        copy[existingIdx] = {
          ...itm,
          receivedQty: nextQty,
          discrepancyQty: Math.max(0, itm.sentQty - nextQty)
        };
        return copy;
      });
    } else {
      const newItm: ReceiveItem = {
        itemId: item.id,
        code: item.code,
        name: item.name,
        unit: item.unit,
        barcode: item.barcode,
        sentQty: 0, // manually added direct item
        receivedQty: 1,
        discrepancyQty: 0,
        reason: 'none',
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
        const nextQty = itm.receivedQty + 1;
        copy[existingIdx] = {
          ...itm,
          receivedQty: nextQty,
          discrepancyQty: Math.max(0, itm.sentQty - nextQty)
        };
        return copy;
      });
      setScanMessage({ type: 'success', text: `تم زيادة الكمية المستلمة للصنف: ${foundItem.name}` });
    } else {
      const newItm: ReceiveItem = {
        itemId: foundItem.id,
        code: foundItem.code,
        name: foundItem.name,
        unit: foundItem.unit,
        barcode: foundItem.barcode,
        sentQty: 0,
        receivedQty: 1,
        discrepancyQty: 0,
        reason: 'none',
        condition: 'good'
      };
      setFormItems(prev => [...prev, newItm]);
      setScanMessage({ type: 'success', text: `تم إدراج الصنف الجديد: ${foundItem.name}` });
    }
    setTimeout(() => setScanMessage(null), 3000);
    setBarcodeScanInput('');
  };

  const formCalculations = useMemo(() => {
    let sentSum = 0;
    let receivedSum = 0;
    let discrepancySum = 0;
    
    formItems.forEach(i => {
      sentSum += i.sentQty;
      receivedSum += i.receivedQty;
      discrepancySum += i.discrepancyQty;
    });

    return {
      itemsCount: formItems.length,
      totalSentQty: sentSum,
      totalReceivedQty: receivedSum,
      totalDiscrepancyQty: discrepancySum
    };
  }, [formItems]);

  const handleOpenAdd = () => {
    setEditingId(null);
    setFormId(`REC-TRF-2026-00${receiveTransfers.length + 1}`);
    setFormDate(new Date().toISOString().split('T')[0]);
    setFormBranch('فرع الرياض الرئيسي');
    setFormOriginalTransferId('none');
    setFormFromStoreId('1');
    setFormToStoreId('2');
    setFormStatus('draft');
    setFormReceiverName('مشرف استلام الشحنات');
    setFormNotes('');
    setFormItems([]);
    setShowCatalog(false);
    setView('form');
  };

  const handleOpenEdit = (rec: ReceiveTransfer) => {
    if (rec.status === 'approved') {
      alert(lang === 'ar' ? 'تنبيه: هذا السند معتمد ومرحل بالفعل بالكامل! يمكنك استعراضه فقط، ولن يسمح بتعديل الكميات أو الترحيل مجدداً.' : 'Approved and posted receipt. You can only view it.');
    }
    setEditingId(rec.id);
    setFormId(rec.id);
    setFormDate(rec.date);
    setFormBranch(rec.branch);
    setFormOriginalTransferId(rec.originalTransferId);
    setFormFromStoreId(rec.fromStoreId);
    setFormToStoreId(rec.toStoreId);
    setFormStatus(rec.status);
    setFormReceiverName(rec.receiverName);
    setFormNotes(rec.notes);
    setFormItems(rec.items);
    setShowCatalog(false);
    setView('form');
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (formItems.length === 0) {
      alert(lang === 'ar' ? 'يرجى إدراج صنف واحد على الأقل للاستلام' : 'Please add at least one item to receive');
      return;
    }

    const newReceipt: ReceiveTransfer = {
      id: formId,
      date: formDate,
      branch: formBranch,
      originalTransferId: formOriginalTransferId,
      fromStoreId: formFromStoreId,
      toStoreId: formToStoreId,
      status: formStatus,
      receiverName: formReceiverName,
      notes: formNotes,
      items: formItems,
      ...formCalculations
    };

    const originalReceipt = editingId ? receiveTransfers.find(r => r.id === editingId) : null;
    const isNowApproved = formStatus === 'approved' && (!originalReceipt || originalReceipt.status !== 'approved');

    if (isNowApproved) {
      // Execute System Linkages

      // 1. Post original transfer if linked (deducts sentQty from fromStoreId and adds sentQty to toStoreId)
      if (formOriginalTransferId !== 'none') {
        postTransfer(formOriginalTransferId);
      }

      // 2. Adjust for any discrepancies (if receivedQty !== sentQty)
      // Since postTransfer executes executeStockTransfer which automatically transfers full sentQty to toStoreId:
      // If receivedQty is less than sentQty, we must deduct the discrepancyQty from toStoreId
      // And if it is a direct transfer (no originalTransferId), we directly deduct sentQty from fromStoreId and add receivedQty to toStoreId
      setStockBalances(prevBals => {
        const copy = [...prevBals];
        formItems.forEach(itm => {
          if (formOriginalTransferId !== 'none') {
            const discrepancy = itm.sentQty - itm.receivedQty;
            if (discrepancy > 0) {
              const toIdx = copy.findIndex(b => b.itemId === itm.itemId && b.storeId === formToStoreId);
              if (toIdx > -1) {
                copy[toIdx] = {
                  ...copy[toIdx],
                  balance: Math.max(0, copy[toIdx].balance - discrepancy),
                  available: Math.max(0, copy[toIdx].available - discrepancy)
                };
              }
            }
          } else {
            // Direct transfer: subtract from source, add to destination
            const fromIdx = copy.findIndex(b => b.itemId === itm.itemId && b.storeId === formFromStoreId);
            if (fromIdx > -1) {
              copy[fromIdx] = {
                ...copy[fromIdx],
                balance: Math.max(0, copy[fromIdx].balance - itm.receivedQty),
                available: Math.max(0, copy[fromIdx].available - itm.receivedQty)
              };
            }
            const toIdx = copy.findIndex(b => b.itemId === itm.itemId && b.storeId === formToStoreId);
            if (toIdx > -1) {
              copy[toIdx] = {
                ...copy[toIdx],
                balance: copy[toIdx].balance + itm.receivedQty,
                available: copy[toIdx].available + itm.receivedQty
              };
            } else {
              copy.push({
                itemId: itm.itemId,
                storeId: formToStoreId,
                balance: itm.receivedQty,
                reserved: 0,
                available: itm.receivedQty
              });
            }
          }
        });
        return copy;
      });

      // 3. Log stock movements for the destination warehouse receipt
      const newMovements = formItems.map((itm, idx) => ({
        id: `REC-TRF-${Date.now()}-${idx}`,
        itemId: itm.itemId,
        storeId: formToStoreId,
        type: 'IN' as const,
        qty: itm.receivedQty,
        reference: formId,
        date: formDate,
        user: formReceiverName
      }));
      setStockMovements(prev => [...newMovements, ...prev]);

      // 4. Log transit loss movement if any
      const lossItems = formItems.filter(i => i.discrepancyQty > 0);
      if (lossItems.length > 0) {
        const lossMovements = lossItems.map((itm, idx) => ({
          id: `TRF-LOSS-${Date.now()}-${idx}`,
          itemId: itm.itemId,
          storeId: formToStoreId, // log at destination store
          type: 'OUT' as const,
          qty: itm.discrepancyQty,
          reference: `${formId}-LOSS`,
          date: formDate,
          user: formReceiverName
        }));
        setStockMovements(prev => [...lossMovements, ...prev]);
        
        // Log Accounting transit loss entry
        const jvKey = 'generic_page_قيد اليومية';
        const savedJvs = localStorage.getItem(jvKey);
        let jvsList = savedJvs ? JSON.parse(savedJvs) : [];
        const fromStoreName = stores.find(s => s.id === formFromStoreId)?.name || 'مستودع المصدر';
        const toStoreName = stores.find(s => s.id === formToStoreId)?.name || 'مستودع الوجهة';
        
        const newJv = {
          id: `jv-trf-loss-${Date.now()}`,
          entry_id: `JV-${formId}-LOSS`,
          ref_no: formId,
          date: formDate,
          description: `قيد إثبات عجز/تلف بضائع أثناء النقل للتحويل المخزني ${formId} من ${fromStoreName} إلى ${toStoreName} - تم إثبات عجز لعدد ${formCalculations.totalDiscrepancyQty} قطع كخسارة تشغيلية مخزنية.`,
          value: `0 ${currencyCode}`,
          status: 'معتمد ومرحل بالدفاتر التاريخية'
        };
        localStorage.setItem(jvKey, JSON.stringify([newJv, ...jvsList]));
      }
    }

    if (editingId) {
      setReceiveTransfers(prev => prev.map(r => r.id === editingId ? newReceipt : r));
    } else {
      setReceiveTransfers(prev => [newReceipt, ...prev]);
    }

    setView('list');
  };

  const handleDelete = (id: string) => {
    const rec = receiveTransfers.find(r => r.id === id);
    if (rec?.status === 'approved') {
      alert(lang === 'ar' ? 'لا يمكن حذف السندات المعتمدة والمرحلة مخزنياً حفاظاً على توازن الأرصدة!' : 'Approved receipts cannot be deleted.');
      return;
    }
    if (confirm(lang === 'ar' ? 'هل أنت متأكد من حذف إذن الاستلام نهائياً؟' : 'Are you sure you want to delete this receipt?')) {
      setReceiveTransfers(prev => prev.filter(r => r.id !== id));
    }
  };

  const handlePrint = (rec: ReceiveTransfer) => {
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
                <h1 className="text-2xl font-bold text-slate-800">استلام تحويل بضاعة (Receive Transfer)</h1>
                <p className="text-sm text-slate-400 mt-1">إثبات استلام الشحنات المحولة من مخازن أخرى وفحص مطابقة الكميات وتأكيد تسليمها الفعلي للأرفف.</p>
              </div>
            </div>
            <button 
              onClick={handleOpenAdd}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg font-bold text-xs shadow-sm cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              إعداد مستند استلام تحويل
            </button>
          </div>

          {/* Filters Bar */}
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row gap-4 justify-between items-center">
            <div className="relative w-full md:w-80">
              <Search className={cn("absolute top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400", dir === 'rtl' ? 'right-3' : 'left-3')} />
              <input 
                type="text" 
                placeholder="البحث برقم الاستلام، كود التحويل الأصلي..."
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
                    <th className="px-5 py-3.5 font-semibold text-slate-700">رقم الاستلام</th>
                    <th className="px-5 py-3.5 font-semibold text-slate-700">التاريخ</th>
                    <th className="px-5 py-3.5 font-semibold text-slate-700">مستند التحويل الأصلي</th>
                    <th className="px-5 py-3.5 font-semibold text-slate-700">من مستودع</th>
                    <th className="px-5 py-3.5 font-semibold text-slate-700">إلى مستودع</th>
                    <th className="px-5 py-3.5 font-semibold text-slate-700 text-center">الكمية المستلمة</th>
                    <th className="px-5 py-3.5 font-semibold text-slate-700 text-center">العجز / التالف</th>
                    <th className="px-5 py-3.5 font-semibold text-slate-700 text-center">الحالة</th>
                    <th className="px-5 py-3.5 font-semibold text-slate-700 text-center">الإجراءات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-xs">
                  {filteredReceiveTransfers.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="px-5 py-12 text-center text-slate-400 font-medium">لا توجد أذونات استلام تحويل مسجلة تطابق البحث.</td>
                    </tr>
                  ) : (
                    filteredReceiveTransfers.map(rec => {
                      const fromStore = stores.find(s => s.id === rec.fromStoreId)?.name || 'مستودع فرعي';
                      const toStore = stores.find(s => s.id === rec.toStoreId)?.name || 'مستودع فرعي';
                      // Find original transfer code
                      const origTrf = transfers.find(t => t.id === rec.originalTransferId);
                      const origCode = origTrf ? origTrf.code : (rec.originalTransferId === 'none' ? 'إدخال مباشر' : rec.originalTransferId);
                      
                      return (
                        <tr key={rec.id} className="hover:bg-slate-50">
                          <td className="px-5 py-4 font-bold text-blue-600 font-mono">{rec.id}</td>
                          <td className="px-5 py-4 font-mono text-slate-400">{rec.date}</td>
                          <td className="px-5 py-4 font-semibold text-indigo-600 font-mono">{origCode}</td>
                          <td className="px-5 py-4 text-slate-500 font-medium">{fromStore}</td>
                          <td className="px-5 py-4 text-slate-800 font-semibold">{toStore}</td>
                          <td className="px-5 py-4 text-center font-bold text-slate-700 font-mono">{rec.totalReceivedQty}</td>
                          <td className="px-5 py-4 text-center font-bold text-red-600 font-mono">{rec.totalDiscrepancyQty}</td>
                          <td className="px-5 py-4 text-center">
                            <span className={cn(
                              "px-2 py-0.5 rounded-full font-bold text-[10px]",
                              rec.status === 'approved' ? "bg-emerald-50 text-emerald-700 border border-emerald-300" :
                              rec.status === 'cancelled' ? "bg-red-50 text-red-700 border border-red-300" :
                              "bg-amber-50 text-amber-700 border border-amber-300"
                            )}>
                              {rec.status === 'approved' ? 'معتمد ومستلم' :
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
                <p className="font-extrabold text-amber-900">هذا السند معتمد ومستلم بالكامل بمستودع الوجهة</p>
                <p className="text-[10px] text-amber-700 mt-0.5">تم ترحيل الكميات للأرفف وضبط أي عجز أو تلف بالفعل. المستند مغلق للقراءة فقط لسلامة أرصدة المخازن.</p>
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
                  {editingId ? (isAlreadyApproved ? `تفاصيل إذن استلام تحويل: ${editingId}` : `تعديل إذن استلام تحويل: ${editingId}`) : 'إعداد إذن استلام تحويل بضائع جديد'}
                </h1>
                <p className="text-xs text-slate-400">بيانات فحص الشحنة ومطابقتها وضمها للمستودع الجديد</p>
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
                <h3 className="font-bold text-slate-800 text-xs border-b border-slate-100 pb-2">🧾 أولاً: بيانات الاستلام والمستودعات (Header)</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {/* Receipt ID */}
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 mb-1">رقم سند الاستلام</label>
                    <input 
                      type="text" 
                      value={formId}
                      onChange={(e) => setFormId(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-300 rounded-lg py-2 px-3 text-xs font-mono font-bold text-slate-600 outline-none"
                      readOnly={!editingId}
                    />
                  </div>

                  {/* Receipt Date */}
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

                  {/* Original Transfer Link */}
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 mb-1">مستند تحويل بضائع أصلي</label>
                    <select 
                      value={formOriginalTransferId}
                      onChange={(e) => setFormOriginalTransferId(e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded-lg py-2.5 px-3 text-xs font-mono font-bold text-indigo-700 outline-none cursor-pointer"
                    >
                      <option value="none">بدون مستند (استلام تحويل مباشر)</option>
                      {transfers.filter(t => t.status !== 'Posted' || t.id === formOriginalTransferId).map(t => (
                        <option key={t.id} value={t.id}>{t.code} (من {stores.find(s=>s.id===t.fromStoreId)?.name} إلى {stores.find(s=>s.id===t.toStoreId)?.name})</option>
                      ))}
                    </select>
                  </div>

                  {/* Source Store */}
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 mb-1">من مستودع (المصدر)</label>
                    <select 
                      value={formFromStoreId}
                      onChange={(e) => setFormFromStoreId(e.target.value)}
                      disabled={formOriginalTransferId !== 'none'}
                      className="w-full bg-slate-50 border border-slate-300 rounded-lg py-2 px-3 text-xs font-semibold outline-none disabled:cursor-not-allowed text-slate-600"
                    >
                      {stores.map(st => (
                        <option key={st.id} value={st.id}>{st.name}</option>
                      ))}
                    </select>
                  </div>

                  {/* Destination Store */}
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 mb-1">إلى مستودع (الوجهة/المستلم)</label>
                    <select 
                      value={formToStoreId}
                      onChange={(e) => setFormToStoreId(e.target.value)}
                      disabled={formOriginalTransferId !== 'none'}
                      className="w-full bg-slate-50 border border-slate-300 rounded-lg py-2 px-3 text-xs font-semibold outline-none disabled:cursor-not-allowed text-slate-600"
                    >
                      {stores.map(st => (
                        <option key={st.id} value={st.id}>{st.name}</option>
                      ))}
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
                      <option value="approved">معتمد ومرحل للأرصدة</option>
                      <option value="cancelled">ملغي</option>
                    </select>
                  </div>

                  {/* Receiver Name */}
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 mb-1">المستلم الفعلي (الموظف)</label>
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
                    <label className="block text-[11px] font-bold text-slate-500 mb-1">ملاحظات الفحص والاستلام</label>
                    <input 
                      type="text" 
                      value={formNotes}
                      onChange={(e) => setFormNotes(e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded-lg py-2 px-3 text-xs outline-none"
                      placeholder="اكتب أية فروقات أو عجز أو ملاحظات على حالة الحاويات..."
                    />
                  </div>
                </div>
              </div>

              {/* Barcode scanner and Quick item add */}
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-5 rounded-xl border border-blue-100 shadow-sm flex flex-col lg:flex-row gap-4 items-center justify-between">
                <div className="flex items-center gap-2 w-full lg:w-auto">
                  <Scan className="w-5 h-5 text-blue-600 animate-pulse" />
                  <div>
                    <h4 className="font-bold text-slate-800 text-xs">🔍 جهاز إدخال الباركود السريع للشحنات</h4>
                    <p className="text-[10px] text-slate-400 mt-0.5">اكتب باركود الصنف المستلم واضغط Enter لإدراجه في الجدول تلقائياً</p>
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
                        📦 دليل أصناف النظام لإدراج استلام التحويل يدويًا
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
                    📦 ثانياً: تفاصيل فحص الشحنة المستلمة (Items Grid)
                  </h3>
                  <div className="text-[10px] text-slate-400 font-bold">
                    (تأكد من مطابقة الكميات المحولة بالكميات المستلمة فعلياً)
                  </div>
                </div>

                {/* Grid Table */}
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-right text-slate-500">
                    <thead className="text-[10px] text-slate-500 bg-slate-50 border-b border-slate-200">
                      <tr>
                        <th className="px-3 py-2 text-right">كود/اسم الصنف</th>
                        <th className="px-3 py-2 text-center">الوحدة</th>
                        <th className="px-3 py-2 text-center">الكمية المحولة (Sent Qty)</th>
                        <th className="px-3 py-2 text-center">الكمية المستلمة</th>
                        <th className="px-3 py-2 text-center">العجز / التالف</th>
                        <th className="px-3 py-2 text-center">سبب العجز</th>
                        <th className="px-3 py-2 text-center">حالة الجودة</th>
                        <th className="px-3 py-2 text-center">حذف</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {formItems.length === 0 ? (
                        <tr>
                          <td colSpan={8} className="px-3 py-8 text-center text-slate-400 font-bold">لم يتم إدراج أي أصناف للاستلام بعد.</td>
                        </tr>
                      ) : (
                        formItems.map((itm, index) => {
                          const isQtyMismatch = itm.sentQty > 0 && itm.receivedQty !== itm.sentQty;
                          return (
                            <tr key={itm.itemId} className={cn("hover:bg-slate-50/50", isQtyMismatch && "bg-amber-50/20")}>
                              {/* Code & Name */}
                              <td className="px-3 py-3 font-semibold text-slate-800">
                                <p>{itm.name}</p>
                                <p className="text-[10px] text-slate-400 font-mono mt-0.5">{itm.code}</p>
                              </td>

                              {/* Unit */}
                              <td className="px-3 py-3 text-center text-slate-400">{itm.unit}</td>

                              {/* Sent Qty */}
                              <td className="px-3 py-3 text-center font-bold font-mono text-indigo-700 bg-indigo-50/20">
                                {itm.sentQty || 'إدخال حر'}
                              </td>

                              {/* Received Qty */}
                              <td className="px-3 py-3 text-center">
                                <input 
                                  type="number"
                                  value={itm.receivedQty || 0}
                                  min={0}
                                  max={itm.sentQty > 0 ? itm.sentQty : undefined}
                                  onChange={(e) => {
                                    const nextQty = Math.max(0, Number(e.target.value));
                                    setFormItems(prev => {
                                      const copy = [...prev];
                                      const discrepancy = Math.max(0, itm.sentQty - nextQty);
                                      copy[index] = {
                                        ...itm,
                                        receivedQty: nextQty,
                                        discrepancyQty: discrepancy,
                                        reason: discrepancy === 0 ? 'none' : itm.reason === 'none' ? 'damage' : itm.reason
                                      };
                                      return copy;
                                    });
                                  }}
                                  className="w-16 border border-slate-300 rounded px-1.5 py-1 text-center font-bold font-mono text-slate-800 outline-none"
                                />
                              </td>

                              {/* Discrepancy Qty */}
                              <td className="px-3 py-3 text-center font-bold font-mono text-red-600 bg-red-50/10">
                                {itm.discrepancyQty}
                              </td>

                              {/* Discrepancy Reason */}
                              <td className="px-3 py-3 text-center">
                                <select 
                                  value={itm.reason}
                                  disabled={itm.discrepancyQty === 0}
                                  onChange={(e) => {
                                    const val = e.target.value as any;
                                    setFormItems(prev => {
                                      const copy = [...prev];
                                      copy[index] = { ...itm, reason: val };
                                      return copy;
                                    });
                                  }}
                                  className="text-[10px] bg-white border border-slate-300 rounded py-1 px-1.5 outline-none cursor-pointer disabled:bg-slate-50 disabled:cursor-not-allowed"
                                >
                                  <option value="none">لا يوجد عجز</option>
                                  <option value="damage">تلف أثناء النقل</option>
                                  <option value="mismatch">بضاعة غير مطابقة</option>
                                  <option value="lost">فقدان بالشحن</option>
                                </select>
                              </td>

                              {/* Quality Assessment */}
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
                                    itm.condition === 'good' ? "text-emerald-700 border-emerald-300" : "text-red-700 border-red-300"
                                  )}
                                >
                                  <option value="good">سليمة بالكامل</option>
                                  <option value="damaged">بها تلفيات</option>
                                </select>
                              </td>

                              {/* Delete Action */}
                              <td className="px-3 py-3 text-center">
                                <button 
                                  type="button"
                                  disabled={formOriginalTransferId !== 'none'}
                                  onClick={() => {
                                    setFormItems(prev => prev.filter(x => x.itemId !== itm.itemId));
                                  }}
                                  className="text-red-500 hover:text-red-700 hover:bg-red-50 p-1 rounded transition-colors cursor-pointer border-none bg-transparent disabled:opacity-30 disabled:cursor-not-allowed"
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
                    🔗 ربط ومزامنة الاستلام التلقائية (System Linkages)
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                    <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                      <span className="font-bold text-slate-800 block mb-1">1. اعتماد التحويل الأصلي</span>
                      <span className="text-[10px] text-slate-400">تغيير حالة إذن التحويل المرتبط إلى: مُرحل ومستلم بالكامل. خصم الكميات من مخزن المصدر.</span>
                    </div>
                    <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                      <span className="font-bold text-slate-800 block mb-1">2. إضافة رصيد الوجهة</span>
                      <span className="text-[10px] text-slate-400">شحن رصيد مستودع الوجهة بالكمية المستلمة الفعلية فقط واستبعاد العجز التالف من رصيد الأرفف.</span>
                    </div>
                    <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                      <span className="font-bold text-slate-800 block mb-1">3. إثبات خسائر النقل</span>
                      <span className="text-[10px] text-slate-400">إنشاء قيد خسارة مخزنية بالدفاتر في حال تسجيل عجز أو تلف أثناء الشحن لإثبات فروقات الجرد.</span>
                    </div>
                  </div>
                </div>

                {/* Return totals summary */}
                <div className="bg-slate-900 text-white p-5 rounded-xl border border-slate-800 shadow-sm space-y-3">
                  <h3 className="font-bold text-slate-200 text-xs border-b border-slate-800 pb-2 flex items-center gap-2">
                    <FileSpreadsheet className="w-4 h-4 text-blue-400" />
                    📊 ملخص كميات الاستلام
                  </h3>
                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between text-slate-400">
                      <span>إجمالي بنود الأصناف:</span>
                      <span className="font-bold text-slate-200">{formCalculations.itemsCount} أصناف</span>
                    </div>
                    <div className="flex justify-between text-slate-400">
                      <span>إجمالي الكمية المحولة الأصيلة:</span>
                      <span className="font-bold text-slate-200">{formCalculations.totalSentQty} قطعة</span>
                    </div>
                    <div className="flex justify-between text-slate-400">
                      <span>إجمالي الكمية المستلمة فعلياً:</span>
                      <span className="font-bold text-emerald-400">{formCalculations.totalReceivedQty} قطعة</span>
                    </div>
                    <div className="border-t border-slate-800 pt-2 flex justify-between text-xs font-bold text-red-400">
                      <span>إجمالي العجز والتالف المحتسب:</span>
                      <span>{formCalculations.totalDiscrepancyQty} قطعة</span>
                    </div>
                  </div>
                </div>
              </div>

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
                معاينة وطباعة إذن استلام تحويل بضائع رسمي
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
                  <h2 className="text-lg font-black text-blue-800">إشعار استلام تحويل مخزني رسمي</h2>
                  <p className="text-xs font-mono font-bold mt-1">رقم المستند: {printReceipt.id}</p>
                  <p className="text-[10px] text-slate-400 font-mono">التاريخ: {printReceipt.date}</p>
                </div>
              </div>

              {/* Stores Metadata Print */}
              <div className="grid grid-cols-2 gap-6 text-xs bg-slate-50 p-4 rounded-xl border border-slate-200">
                <div className="space-y-1">
                  <span className="font-bold text-slate-500 block mb-1">المستودعات الأطراف (Warehouses):</span>
                  <p className="font-bold text-slate-800">من مستودع المصدر: {stores.find(s => s.id === printReceipt.fromStoreId)?.name || 'مستودع فرعي'}</p>
                  <p className="text-slate-600">إلى مستودع الوجهة: {stores.find(s => s.id === printReceipt.toStoreId)?.name || 'مستودع فرعي'}</p>
                </div>
                <div className="space-y-1 text-left">
                  <span className="font-bold text-slate-500 block mb-1">تفاصيل المستند والشحن:</span>
                  <p className="font-bold text-slate-800">كود التحويل الأصلي: {transfers.find(t => t.id === printReceipt.originalTransferId)?.code || (printReceipt.originalTransferId === 'none' ? 'استلام مباشر' : printReceipt.originalTransferId)}</p>
                  <p className="text-slate-600">المستلم الفعلي: {printReceipt.receiverName}</p>
                  <p className="text-slate-600">الفرع: {printReceipt.branch}</p>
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
                      <th className="border border-slate-300 px-3 py-2 text-center">الكمية المرسلة</th>
                      <th className="border border-slate-300 px-3 py-2 text-center">الالكمية المستلمة فعلياً</th>
                      <th className="border border-slate-300 px-3 py-2 text-center">العجز / التالف</th>
                      <th className="border border-slate-300 px-3 py-2 text-center">سبب العجز</th>
                    </tr>
                  </thead>
                  <tbody>
                    {printReceipt.items.map(itm => (
                      <tr key={itm.itemId}>
                        <td className="border border-slate-300 px-3 py-2 font-mono text-slate-600">{itm.code}</td>
                        <td className="border border-slate-300 px-3 py-2 font-bold">{itm.name}</td>
                        <td className="border border-slate-300 px-3 py-2 text-center">{itm.unit}</td>
                        <td className="border border-slate-300 px-3 py-2 text-center font-mono">{itm.sentQty}</td>
                        <td className="border border-slate-300 px-3 py-2 text-center font-bold font-mono text-emerald-700">{itm.receivedQty}</td>
                        <td className="border border-slate-300 px-3 py-2 text-center font-bold font-mono text-red-600">{itm.discrepancyQty}</td>
                        <td className="border border-slate-300 px-3 py-2 text-center">{itm.discrepancyQty > 0 ? (itm.reason === 'damage' ? 'تلف بالشحن' : itm.reason === 'lost' ? 'فقدان' : 'غير مطابقة') : '-'}</td>
                      </tr>
                    ))}
                    <tr className="bg-slate-50 font-bold">
                      <td colSpan={3} className="border border-slate-300 px-3 py-2 text-right">الإجمالي الكلي للكميات والعجز</td>
                      <td className="border border-slate-300 px-3 py-2 text-center font-mono">{printReceipt.totalSentQty}</td>
                      <td className="border border-slate-300 px-3 py-2 text-center font-mono text-emerald-700">{printReceipt.totalReceivedQty}</td>
                      <td className="border border-slate-300 px-3 py-2 text-center font-mono text-red-600">{printReceipt.totalDiscrepancyQty}</td>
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
                    <p className="font-bold text-slate-600">إذن استلام تحويل إلكتروني</p>
                    <p>مرحل وجاهز للأرصدة الفعلية</p>
                    <p className="font-mono">{printReceipt.id}</p>
                  </div>
                </div>

                {/* Signatures */}
                <div className="flex gap-12 text-center text-xs">
                  <div className="w-28 space-y-4">
                    <span className="font-bold text-slate-500 block">توقيع المستلم الفعلي</span>
                    <div className="h-6 border-b border-slate-300"></div>
                    <span className="font-semibold text-slate-700">{printReceipt.receiverName}</span>
                  </div>
                  <div className="w-28 space-y-4">
                    <span className="font-bold text-slate-500 block">اعتماد مشرف المستودعات</span>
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
                  const printWindow = window.open('', '_blank');
                  if (printWindow && printContents) {
                    printWindow.document.write(`
                      <html dir="rtl" lang="ar">
                        <head>
                          <title>استلام تحويل - ${printReceipt.id}</title>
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
