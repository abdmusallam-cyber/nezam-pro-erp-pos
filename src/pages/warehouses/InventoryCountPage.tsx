import React, { useState, useEffect, useRef } from 'react';
import { 
  ClipboardList, Warehouse, Plus, Trash2, X, Search, Sparkles, 
  Info, Save, AlertTriangle, Calendar, FileText, Printer, 
  Download, MapPin, CheckCircle, Eye, ArrowRight, Layers, 
  TrendingUp, TrendingDown, RefreshCw, AlertCircle, PlusCircle,
  Clock, Shield, User, Users, FileCheck, Check, Settings, ShieldAlert, BarChart3, Scan, Music, Play, HelpCircle, ChevronRight
} from 'lucide-react';
import { 
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, 
  CartesianGrid, Tooltip, BarChart, Bar, Legend 
} from 'recharts';
import { useErp, InventoryCountItem, InventoryCount, Item } from '../../contexts/ErpContext';
import { cn } from '../../lib/utils';
import { Link } from 'react-router-dom';

export function InventoryCountPage() {
  const { 
    items, 
    stores, 
    stockBalances, 
    inventoryCounts, 
    suppliers,
    salesInvoices,
    stockMovements,
    categories,
    adjustmentReasons,
    addInventoryCount, 
    editInventoryCount, 
    adjustInventoryCount, 
    deleteInventoryCount,
    addAdjustmentReason,
    deleteAdjustmentReason,
    currencyCode,
    currencySymbol
  } = useErp();

  // Navigation states
  const [activeTab, setActiveTab] = useState<'dashboard' | 'list' | 'reasons' | 'reports'>('list');
  const [mode, setMode] = useState<'list' | 'form'>('list');
  const [selectedCountId, setSelectedCountId] = useState<string | null>(null);

  // Active Role Simulator State
  const [activeRole, setActiveRole] = useState<'Admin' | 'Supervisor' | 'Storekeeper' | 'Cashier'>('Admin');

  // Role permissions definitions
  const permissions = {
    Admin: { canCreate: true, canEdit: true, canDelete: true, canApprove: true, canCancel: true, canViewCost: true, canExport: true, label: 'المدير العام (Admin)' },
    Supervisor: { canCreate: true, canEdit: true, canDelete: false, canApprove: true, canCancel: false, canViewCost: true, canExport: true, label: 'مشرف الجرد (Supervisor)' },
    Storekeeper: { canCreate: true, canEdit: true, canDelete: false, canApprove: false, canCancel: false, canViewCost: false, canExport: false, label: 'أمين المستودع (Storekeeper)' },
    Cashier: { canCreate: false, canEdit: false, canDelete: false, canApprove: false, canCancel: false, canViewCost: false, canExport: false, label: 'الكاشير (Cashier)' }
  };

  const currentPerm = permissions[activeRole];

  // Form states
  const [formStoreId, setFormStoreId] = useState('');
  const [formNotes, setFormNotes] = useState('');
  const [formItems, setFormItems] = useState<InventoryCountItem[]>([]);
  const [formStatus, setFormStatus] = useState<string>('Draft');
  const [formBranch, setFormBranch] = useState('فرع الرياض الرئيسي');
  const [formResponsible, setFormResponsible] = useState('');
  const [formCommittee, setFormCommittee] = useState<string[]>([]);
  const [formCountType, setFormCountType] = useState<'periodic' | 'sudden'>('periodic');
  const [formStartTime, setFormStartTime] = useState('08:00');
  const [formEndTime, setFormEndTime] = useState('15:00');

  // Multi-level filtering state for loading items
  const [filterCategory, setFilterCategory] = useState('');
  const [filterBrand, setFilterBrand] = useState('');
  const [filterSupplier, setFilterSupplier] = useState('');
  const [filterItem, setFilterItem] = useState('');
  const [filterZone, setFilterZone] = useState('');

  // Barcode scanner states
  const [barcodeInput, setBarcodeInput] = useState('');
  const [scannedProduct, setScannedProduct] = useState<Item | null>(null);
  const [showScannerToast, setShowScannerToast] = useState(false);

  // Single item addition states
  const [curItemId, setCurItemId] = useState('');
  const [curZone, setCurZone] = useState('A');
  const [curCell, setCurCell] = useState<{ shelf: number; bin: number } | null>(null);
  const [curCountedQty, setCurCountedQty] = useState<number>(0);
  const [curAvgCost, setCurAvgCost] = useState<number>(0);
  const [curItemReason, setCurItemReason] = useState('أخرى');

  // Settings & modal states
  const [newReason, setNewReason] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedAuditLogs, setSelectedAuditLogs] = useState<any[] | null>(null);
  const [selectedJvEntry, setSelectedJvEntry] = useState<any | null>(null);
  const [reportType, setReportType] = useState<'detailed' | 'deficit' | 'surplus' | 'value_diff' | 'store' | 'branch'>('detailed');
  const [reportStoreId, setReportStoreId] = useState('');
  const [reportBranchName, setReportBranchName] = useState('فرع الرياض الرئيسي');

  // 2D rack coordinates
  const shelves = [1, 2, 3, 4];
  const bins = [1, 2, 3, 4, 5, 6];

  // Audio synthesizer beep sound
  const playSuccessBeep = () => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1000, ctx.currentTime);
      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      osc.start();
      osc.stop(ctx.currentTime + 0.12);
    } catch (e) {
      console.warn('AudioContext is blocked or not supported on this browser.', e);
    }
  };

  // Helper: get item info
  const getItemInfo = (id: string) => items.find(itm => itm.id === id);

  // Helper: get expected quantity of an item in a store
  const getExpectedQty = (itemId: string, storeId: string) => {
    const bal = stockBalances.find(b => b.itemId === itemId && b.storeId === storeId);
    return bal ? bal.balance : 0;
  };

  // Helper: extract unique brands from items
  const uniqueBrands = Array.from(new Set(items.map(i => i.brand).filter(Boolean))) as string[];

  // Helper: extract unique branches from count sheets
  const uniqueBranches = Array.from(new Set(inventoryCounts.map(c => c.branch).filter(Boolean))) as string[];

  // Get last movement of an item from stockMovements
  const getLastMovement = (itemId: string) => {
    const movements = stockMovements.filter(m => m.itemId === itemId);
    if (movements.length === 0) return 'لا يوجد حركات سابقة';
    const last = movements[0];
    const typeAr = last.type === 'IN' ? 'إضافة' : last.type === 'OUT' ? 'صرف' : last.type === 'TRANSFER_IN' ? 'تحويل وارد' : 'تحويل صادر';
    return `${last.date} (${typeAr})`;
  };

  // Switch to Form mode (New Count)
  const handleNewCount = () => {
    if (!currentPerm.canCreate) {
      alert('لا تملك صلاحية إنشاء محاضر الجرد!');
      return;
    }
    const defaultStore = stores[0]?.id || '1';
    setFormStoreId(defaultStore);
    setFormNotes('');
    setFormItems([]);
    setFormStatus('Draft');
    setSelectedCountId(null);
    setFormResponsible(activeRole === 'Admin' ? 'أحمد محمود' : 'محمد الحربi');
    setFormCommittee(['أحمد محمود']);
    setFormCountType('periodic');
    setFormBranch('فرع الرياض الرئيسي');
    setFormStartTime('08:00');
    setFormEndTime(new Date().toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit', hour12: false }));
    
    // Reset single item states
    setCurItemId('');
    setCurZone('A');
    setCurCell(null);
    setCurCountedQty(0);
    setCurAvgCost(0);
    setCurItemReason('أخرى');

    setMode('form');
  };

  // Open existing sheet (View or Edit)
  const handleOpenSheet = (sheet: InventoryCount) => {
    setSelectedCountId(sheet.id);
    setFormStoreId(sheet.storeId);
    setFormNotes(sheet.notes || '');
    setFormItems(sheet.items);
    setFormStatus(sheet.status);
    setFormBranch(sheet.branch || 'فرع الرياض الرئيسي');
    setFormResponsible(sheet.responsible || 'مسؤول الجرد');
    setFormCommittee(sheet.committee || []);
    setFormCountType(sheet.countType || 'periodic');
    setFormStartTime(sheet.startTime || '08:00');
    setFormEndTime(sheet.endTime || '15:00');
    
    // Reset single item states
    setCurItemId('');
    setCurZone('A');
    setCurCell(null);
    setCurCountedQty(0);
    setCurAvgCost(0);
    setCurItemReason('أخرى');

    setMode('form');
  };

  // Handle item selection in Form
  const handleItemSelect = (itemId: string) => {
    setCurItemId(itemId);
    if (!itemId) {
      setCurAvgCost(0);
      setCurCountedQty(0);
      return;
    }
    const itm = getItemInfo(itemId);
    setCurAvgCost(itm ? itm.avgCost : 0);
    
    // Auto-populate expected quantity based on selected store
    const expected = getExpectedQty(itemId, formStoreId);
    setCurCountedQty(expected);
  };

  // Pre-load items mجمعة based on filter criteria
  const handleLoadFilteredItems = () => {
    if (formStatus !== 'Draft' && formStatus !== 'InProgress') {
      alert('يمكن فقط تحميل البنود للمحاضر المسودة أو جارية الجرد.');
      return;
    }

    let itemsToLoad = [...items];

    // Filter by Category
    if (filterCategory) {
      itemsToLoad = itemsToLoad.filter(i => i.category === filterCategory);
    }
    // Filter by Brand
    if (filterBrand) {
      itemsToLoad = itemsToLoad.filter(i => i.brand === filterBrand);
    }
    // Filter by Supplier
    if (filterSupplier) {
      itemsToLoad = itemsToLoad.filter(i => i.supplierId === filterSupplier);
    }
    // Filter by specific Item
    if (filterItem) {
      itemsToLoad = itemsToLoad.filter(i => i.id === filterItem);
    }
    // Filter by Storage Location Zone
    if (filterZone) {
      itemsToLoad = itemsToLoad.filter(i => i.locations?.some(loc => loc.storeId === formStoreId && loc.zone === filterZone));
    }

    if (itemsToLoad.length === 0) {
      alert('لا توجد أصناف تطابق معايير الفلترة المحددة!');
      return;
    }

    const newFormItems = [...formItems];
    let loadedCount = 0;

    itemsToLoad.forEach(itm => {
      // Find location details for the item in this store (default or first coordinates)
      const loc = itm.locations?.find(l => l.storeId === formStoreId) || { zone: 'A', shelf: '1', bin: '1' };
      
      const exists = newFormItems.some(f => 
        f.itemId === itm.id && 
        f.zone === loc.zone && 
        f.shelf === loc.shelf && 
        f.bin === loc.bin
      );

      if (!exists) {
        const expected = getExpectedQty(itm.id, formStoreId);
        newFormItems.push({
          itemId: itm.id,
          zone: loc.zone,
          shelf: loc.shelf,
          bin: loc.bin,
          expectedQty: expected,
          countedQty: expected, // Default counted is expected
          avgCost: itm.avgCost,
          reasonId: 'زيادة جرد' // Default reason
        });
        loadedCount++;
      }
    });

    setFormItems(newFormItems);
    alert(`تم تحميل ${loadedCount} صنف بنجاح إلى جدول الجرد بالكميات الدفترية ومواقعها الافتراضية.`);
  };

  // Add single item row to form
  const handleAddItemToForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!curItemId) {
      alert('الرجاء اختيار الصنف أولاً.');
      return;
    }
    if (curCountedQty < 0) {
      alert('الكمية المجرودة لا يمكن أن تكون أقل من الصفر.');
      return;
    }
    if (!curCell) {
      alert('الرجاء تحديد موقع الرف والخانة بصرياً من المخطط ثنائي الأبعاد.');
      return;
    }

    // Check if item already added at this exact location
    const duplicate = formItems.some(i => 
      i.itemId === curItemId && 
      i.zone === curZone && 
      i.shelf === String(curCell.shelf) && 
      i.bin === String(curCell.bin)
    );

    if (duplicate) {
      alert('تم إضافة هذا الصنف في هذا الموقع مسبقاً في الجدول.');
      return;
    }

    const expected = getExpectedQty(curItemId, formStoreId);

    const newItem: InventoryCountItem = {
      itemId: curItemId,
      zone: curZone,
      shelf: String(curCell.shelf),
      bin: String(curCell.bin),
      expectedQty: expected,
      countedQty: curCountedQty,
      avgCost: curAvgCost,
      reasonId: curItemReason
    };

    setFormItems(prev => [...prev, newItem]);
    
    // Reset item states for next add
    setCurItemId('');
    setCurCell(null);
    setCurCountedQty(0);
    setCurAvgCost(0);
  };

  // Barcode Scanning Simulation Handler
  const handleBarcodeScanSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!barcodeInput.trim()) return;

    const matchedItem = items.find(i => i.barcode === barcodeInput.trim() || i.code === barcodeInput.trim());
    if (!matchedItem) {
      alert(`عفواً، لا يوجد صنف بالباركود أو الكود المدخل: ${barcodeInput}`);
      setBarcodeInput('');
      return;
    }

    // Play Beep!
    playSuccessBeep();
    setScannedProduct(matchedItem);
    setShowScannerToast(true);

    // Find default location
    const loc = matchedItem.locations?.find(l => l.storeId === formStoreId) || { zone: 'A', shelf: '1', bin: '1' };

    setFormItems(prev => {
      const idx = prev.findIndex(i => 
        i.itemId === matchedItem.id && 
        i.zone === loc.zone && 
        i.shelf === String(loc.shelf) && 
        i.bin === String(loc.bin)
      );

      if (idx > -1) {
        // Increment quantity
        const copy = [...prev];
        copy[idx] = {
          ...copy[idx],
          countedQty: copy[idx].countedQty + 1
        };
        return copy;
      } else {
        // Add new row
        const expected = getExpectedQty(matchedItem.id, formStoreId);
        return [...prev, {
          itemId: matchedItem.id,
          zone: loc.zone,
          shelf: String(loc.shelf),
          bin: String(loc.bin),
          expectedQty: expected,
          countedQty: 1, // Start with 1
          avgCost: matchedItem.avgCost,
          reasonId: 'زيادة جرد'
        }];
      }
    });

    setBarcodeInput('');
    // Auto close scanned product toast in 3 seconds
    setTimeout(() => {
      setShowScannerToast(false);
    }, 4000);
  };

  // Delete item row from form
  const handleRemoveItemFromForm = (index: number) => {
    setFormItems(prev => prev.filter((_, i) => i !== index));
  };

  // Save current sheet as Draft / InProgress / PendingApproval
  const handleSaveDraft = (statusStr: string = 'Draft') => {
    if (formItems.length === 0) {
      alert('لا يمكن حفظ محضر جرد فارغ. يرجى إضافة أصناف أولاً.');
      return;
    }

    if (selectedCountId) {
      // Edit existing count metadata and logs
      editInventoryCount(selectedCountId, {
        storeId: formStoreId,
        notes: formNotes,
        items: formItems,
        status: statusStr,
        branch: formBranch,
        responsible: formResponsible,
        committee: formCommittee,
        countType: formCountType,
        startTime: formStartTime,
        endTime: formEndTime
      });
    } else {
      // Create new count
      addInventoryCount({
        storeId: formStoreId,
        notes: formNotes,
        items: formItems,
        status: statusStr,
        branch: formBranch,
        responsible: formResponsible,
        committee: formCommittee,
        countType: formCountType,
        startTime: formStartTime,
        endTime: formEndTime
      });
    }

    alert(`تم حفظ مستند الجرد وتحديث حالته إلى (${statusStr === 'Draft' ? 'مسودة' : statusStr === 'InProgress' ? 'جاري الجرد' : 'بانتظار الاعتماد'}) بنجاح!`);
    setMode('list');
  };

  // Approve and post double entry immediately
  const handleApproveAndAdjust = () => {
    if (!currentPerm.canApprove) {
      alert('لا تملك صلاحية اعتماد محاضر الجرد وتعديل الحسابات!');
      return;
    }
    if (formItems.length === 0) {
      alert('لا يمكن اعتماد محضر جرد فارغ.');
      return;
    }

    const msg = `تحذير هام: اعتماد المحضر سيقوم بالتالي:
1. تحديث كميات الأرصدة الفعلية في المخازن فوراً.
2. ترحيل حركات الإضافة والعجز في سجل حركات المخازن.
3. إنشاء قيد تسوية محاسبي مزدوج ومتوازن (مصروف فروقات جرد / أرباح جرد) في دفتر اليومية العامة.
هل أنت متأكد من ترحيل واعتماد هذا المستند؟`;

    if (!confirm(msg)) {
      return;
    }

    // Save/Update count details first
    let targetId = selectedCountId;

    if (!targetId) {
      // Create new count and flag for auto-approve in effect
      setPendingAdjustLatest(true);
      addInventoryCount({
        storeId: formStoreId,
        notes: formNotes,
        items: formItems,
        status: 'Draft', // starts as draft then auto-approved
        branch: formBranch,
        responsible: formResponsible,
        committee: formCommittee,
        countType: formCountType,
        startTime: formStartTime,
        endTime: formEndTime
      });
    } else {
      // Edit it then adjust
      editInventoryCount(targetId, {
        storeId: formStoreId,
        notes: formNotes,
        items: formItems,
        branch: formBranch,
        responsible: formResponsible,
        committee: formCommittee,
        countType: formCountType,
        startTime: formStartTime,
        endTime: formEndTime
      });
      adjustInventoryCount(targetId, activeRole === 'Admin' ? 'المدير العام (Admin)' : 'مشرف الجرد (Supervisor)', formNotes || 'تسوية فروقات جرد معتمد');
      alert('تم اعتماد محضر الجرد بنجاح! تم توليد قيد اليومية وتعديل أرصدة بضاعة المستودعات بنجاح.');
      setMode('list');
    }
  };

  // Auto-adjust newly created count sheet if saving directly
  const [pendingAdjustLatest, setPendingAdjustLatest] = useState(false);

  useEffect(() => {
    if (pendingAdjustLatest && inventoryCounts.length > 0) {
      const latest = inventoryCounts[0];
      if (latest.status === 'Draft') {
        adjustInventoryCount(latest.id, activeRole === 'Admin' ? 'المدير العام (Admin)' : 'مشرف الجرد (Supervisor)', formNotes || 'تسوية فروقات جرد معتمد تلقائياً');
      }
      setPendingAdjustLatest(false);
      alert('تم حفظ واعتماد محضر الجرد وتحديث أرصدة البضاعة وتوليد قيد اليومية بنجاح!');
      setMode('list');
    }
  }, [inventoryCounts, pendingAdjustLatest]);

  // Cancel count sheet
  const handleCancelSheet = (sheetId: string) => {
    if (!currentPerm.canCancel) {
      alert('لا تملك صلاحية إلغاء أو حذف المحاضر المعتمدة!');
      return;
    }
    if (confirm('هل أنت متأكد من إلغاء هذا المحضر؟ سيتم تغيير الحالة إلى "ملغي" ولن يؤثر على الأرصدة.')) {
      editInventoryCount(sheetId, { status: 'Cancelled' });
      alert('تم إلغاء المحضر بنجاح.');
    }
  };

  // Search filter for lists
  const filteredCounts = inventoryCounts.filter(sheet => {
    const store = stores.find(s => s.id === sheet.storeId);
    const storeName = store ? store.name.toLowerCase() : '';
    const query = searchQuery.toLowerCase();
    return (
      sheet.code.toLowerCase().includes(query) ||
      storeName.includes(query) ||
      (sheet.responsible && sheet.responsible.toLowerCase().includes(query)) ||
      (sheet.notes && sheet.notes.toLowerCase().includes(query))
    );
  });

  // Calculate stats for a sheet (total expected, total counted, qty diff, net value diff, absolute value diff)
  const getSheetStats = (sheet: InventoryCount) => {
    let expectedTotal = 0;
    let countedTotal = 0;
    let valueDiff = 0;
    let itemsCount = sheet.items.length;
    let matchedCount = 0;
    let deficitCount = 0;
    let surplusCount = 0;
    let deficitValue = 0;
    let surplusValue = 0;

    sheet.items.forEach(itm => {
      expectedTotal += itm.expectedQty;
      countedTotal += itm.countedQty;
      const diff = itm.countedQty - itm.expectedQty;
      const diffVal = diff * itm.avgCost;
      valueDiff += diffVal;

      if (diff === 0) matchedCount++;
      else if (diff < 0) {
        deficitCount++;
        deficitValue += Math.abs(diffVal);
      } else {
        surplusCount++;
        surplusValue += diffVal;
      }
    });

    return {
      expectedTotal,
      countedTotal,
      qtyDiff: countedTotal - expectedTotal,
      valueDiff,
      itemsCount,
      matchedCount,
      deficitCount,
      surplusCount,
      deficitValue,
      surplusValue
    };
  };

  // View GL journal entry details dynamically
  const handleViewJvDetails = (sheetCode: string) => {
    const jvKey = 'generic_page_قيد اليومية';
    const savedJvs = localStorage.getItem(jvKey);
    const jvsList = savedJvs ? JSON.parse(savedJvs) : [];
    const foundJv = jvsList.find((j: any) => j.ref_no === sheetCode || j.entry_id.includes(sheetCode));
    
    if (foundJv) {
      setSelectedJvEntry(foundJv);
    } else {
      alert('لم يتم العثور على القيد المحاسبي المرتبط بهذا المحضر. قد يكون المحضر مسودة أو لم يتم ترحيله بعد.');
    }
  };

  // --- Dashboard Data Calculations ---
  const approvedCounts = inventoryCounts.filter(c => c.status === 'Approved' || c.status === 'Approved'); // wait, the DB status is Approved
  const totalBookValue = items.reduce((sum, item) => sum + (item.balance * item.avgCost), 0);
  
  // Overall statistics from approved sheets
  let totalDiscrepanciesAbs = 0;
  let totalDeficitVal = 0;
  let totalSurplusVal = 0;
  let countedItemsSet = new Set<string>();

  approvedCounts.forEach(sheet => {
    sheet.items.forEach(itm => {
      countedItemsSet.add(itm.itemId);
      const diff = itm.countedQty - itm.expectedQty;
      const diffVal = diff * itm.avgCost;
      totalDiscrepanciesAbs += Math.abs(diffVal);
      if (diff < 0) totalDeficitVal += Math.abs(diffVal);
      if (diff > 0) totalSurplusVal += diffVal;
    });
  });

  const accuracyRate = totalBookValue > 0 
    ? Math.max(0, Math.min(100, 100 - (totalDiscrepanciesAbs / totalBookValue * 100)))
    : 100;

  // Chart 1: Accuracy rate of approved counts
  const accuracyChartData = approvedCounts.map(sheet => {
    const stats = getSheetStats(sheet);
    const sheetValue = sheet.items.reduce((s, i) => s + (i.expectedQty * i.avgCost), 0);
    const absDiff = sheet.items.reduce((s, i) => s + Math.abs((i.countedQty - i.expectedQty) * i.avgCost), 0);
    const accuracy = sheetValue > 0 ? Math.max(0, 100 - (absDiff / sheetValue * 100)) : 100;
    return {
      name: sheet.code,
      'نسبة الدقة': Number(accuracy.toFixed(1)),
      'قيمة الجرد': sheetValue
    };
  }).reverse();

  // Chart 2: Top 10 items with absolute discrepancies
  const itemDiscrepanciesMap: { [key: string]: { name: string, absDiff: number, diffQty: number } } = {};
  inventoryCounts.forEach(sheet => {
    sheet.items.forEach(itm => {
      const info = getItemInfo(itm.itemId);
      const name = info ? info.name : itm.itemId;
      const diff = itm.countedQty - itm.expectedQty;
      const absDiffVal = Math.abs(diff * itm.avgCost);
      if (itemDiscrepanciesMap[itm.itemId]) {
        itemDiscrepanciesMap[itm.itemId].absDiff += absDiffVal;
        itemDiscrepanciesMap[itm.itemId].diffQty += diff;
      } else {
        itemDiscrepanciesMap[itm.itemId] = { name, absDiff: absDiffVal, diffQty: diff };
      }
    });
  });

  const top10DiscrepanciesData = Object.values(itemDiscrepanciesMap)
    .sort((a, b) => b.absDiff - a.absDiff)
    .slice(0, 10)
    .map(itm => ({
      name: itm.name,
      [`قيمة الفروقات (${currencyCode})`]: itm.absDiff,
      'فارق الكمية': itm.diffQty
    }));

  // --- Reasons settings CRUD helpers ---
  const handleAddReasonSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReason.trim()) return;
    addAdjustmentReason(newReason.trim());
    setNewReason('');
    alert('تم إضافة سبب تسوية جديد بنجاح!');
  };

  // --- Reports calculations ---
  const getReportsItems = () => {
    // Flatten all items from counts matching store/branch
    let results: Array<{
      sheetCode: string,
      sheetDate: string,
      itemName: string,
      itemCode: string,
      barcode: string,
      unit: string,
      expected: number,
      counted: number,
      diff: number,
      cost: number,
      diffVal: number,
      location: string,
      reason: string
    }> = [];

    const countsToInclude = inventoryCounts.filter(c => {
      let match = true;
      if (reportStoreId && c.storeId !== reportStoreId) match = false;
      if (reportBranchName && c.branch !== reportBranchName) match = false;
      return match;
    });

    countsToInclude.forEach(c => {
      c.items.forEach(itm => {
        const info = getItemInfo(itm.itemId);
        const diff = itm.countedQty - itm.expectedQty;
        const diffVal = diff * itm.avgCost;
        
        results.push({
          sheetCode: c.code,
          sheetDate: c.date,
          itemName: info ? info.name : 'صنف غير معروف',
          itemCode: info ? info.code : itm.itemId,
          barcode: info ? info.barcode : '-',
          unit: info ? info.unit : 'قطعة',
          expected: itm.expectedQty,
          counted: itm.countedQty,
          diff: diff,
          cost: itm.avgCost,
          diffVal: diffVal,
          location: `${itm.zone}-R${itm.shelf}-B${itm.bin}`,
          reason: itm.reasonId || '-'
        });
      });
    });

    // Apply specific filters
    if (reportType === 'deficit') {
      return results.filter(r => r.diff < 0);
    }
    if (reportType === 'surplus') {
      return results.filter(r => r.diff > 0);
    }
    if (reportType === 'value_diff') {
      return results.filter(r => r.diff !== 0);
    }
    return results;
  };

  const reportItems = getReportsItems();

  return (
    <div className="space-y-6 text-slate-800" dir="rtl">
      {/* Top Banner & Header */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex items-start gap-3">
          <Link 
            to="/warehouses"
            className="flex items-center justify-center p-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition border border-slate-300 shadow-sm cursor-pointer animate-none"
            title="العودة للمستودعات"
          >
            <ChevronRight className="h-5 w-5 shrink-0" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-3">
              <ClipboardList className="w-8 h-8 text-[#0d6efd] animate-pulse" />
              تحديث الجرد المخزني وتسوية الكميات
            </h1>
            <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
              منظومة جرد متكاملة ومترابطة محاسبياً وتدعم الجرد الدوري والمفاجئ وقارئ الباركود مع محاكاة كاملة للصلاحيات والأدوار الفعالة.
            </p>
          </div>
        </div>

        {/* Role Simulator Widget */}
        <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 px-4 py-2.5 rounded-xl w-full lg:w-auto">
          <Shield className="w-5 h-5 text-blue-600" />
          <div className="text-right">
            <span className="block text-[10px] text-slate-400 font-bold">صلاحيات المستخدم المحاكي</span>
            <select
              value={activeRole}
              onChange={(e) => setActiveRole(e.target.value as any)}
              className="bg-transparent font-bold text-xs text-slate-700 outline-none cursor-pointer focus:ring-0"
            >
              <option value="Admin">المدير العام (Admin)</option>
              <option value="Supervisor">مشرف الجرد (Supervisor)</option>
              <option value="Storekeeper">أمين المستودع (Storekeeper)</option>
              <option value="Cashier">الكاشير (Cashier)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main Tab Switcher */}
      {mode === 'list' && (
        <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200 max-w-2xl">
          <button
            onClick={() => setActiveTab('list')}
            className={cn(
              "flex-1 py-2 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5",
              activeTab === 'list' ? "bg-white text-blue-700 shadow-sm" : "text-slate-500 hover:text-slate-800"
            )}
          >
            <Layers className="w-4 h-4" />
            محاضر الجرد والتسوية
          </button>
          <button
            onClick={() => setActiveTab('dashboard')}
            className={cn(
              "flex-1 py-2 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5",
              activeTab === 'dashboard' ? "bg-white text-blue-700 shadow-sm" : "text-slate-500 hover:text-slate-800"
            )}
          >
            <BarChart3 className="w-4 h-4" />
            لوحة مؤشرات الجرد
          </button>
          <button
            onClick={() => setActiveTab('reasons')}
            className={cn(
              "flex-1 py-2 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5",
              activeTab === 'reasons' ? "bg-white text-blue-700 shadow-sm" : "text-slate-500 hover:text-slate-800"
            )}
          >
            <Settings className="w-4 h-4" />
            أسباب التسوية
          </button>
          <button
            onClick={() => setActiveTab('reports')}
            className={cn(
              "flex-1 py-2 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5",
              activeTab === 'reports' ? "bg-white text-blue-700 shadow-sm" : "text-slate-500 hover:text-slate-800"
            )}
          >
            <FileText className="w-4 h-4" />
            التقارير المتقدمة
          </button>
        </div>
      )}

      {/* Tab Contents */}
      {mode === 'list' ? (
        <>
          {/* TAB 1: DASHBOARD */}
          {activeTab === 'dashboard' && (
            <div className="space-y-6">
              {/* KPIs Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
                  <div>
                    <span className="block text-[10px] font-bold text-slate-400">إجمالي قيمة المخزون الدفتري</span>
                    <span className="text-xl font-bold text-slate-800 mt-1 block">
                      {totalBookValue.toLocaleString()} <span className="text-[10px] font-normal text-slate-400">{currencySymbol}</span>
                    </span>
                  </div>
                  <div className="bg-blue-50 p-2.5 rounded-xl text-blue-600">
                    <Warehouse className="w-5 h-5" />
                  </div>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
                  <div>
                    <span className="block text-[10px] font-bold text-slate-400">نسبة دقة الجرد</span>
                    <span className="text-xl font-bold text-slate-800 mt-1 block">
                      {accuracyRate.toFixed(1)}%
                    </span>
                  </div>
                  <div className={cn(
                    "p-2.5 rounded-xl",
                    accuracyRate >= 95 ? "bg-emerald-50 text-emerald-600" : accuracyRate >= 85 ? "bg-amber-50 text-amber-600" : "bg-red-50 text-red-600"
                  )}>
                    <CheckCircle className="w-5 h-5" />
                  </div>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
                  <div>
                    <span className="block text-[10px] font-bold text-slate-400">أصناف تم جردها</span>
                    <span className="text-xl font-bold text-slate-800 mt-1 block">
                      {countedItemsSet.size} <span className="text-[10px] font-normal text-slate-400">أصناف</span>
                    </span>
                  </div>
                  <div className="bg-purple-50 p-2.5 rounded-xl text-purple-600">
                    <Layers className="w-5 h-5" />
                  </div>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
                  <div>
                    <span className="block text-[10px] font-bold text-slate-400">إجمالي قيمة العجز</span>
                    <span className="text-xl font-bold text-red-600 mt-1 block">
                      {totalDeficitVal.toLocaleString()} <span className="text-[10px] font-normal text-red-400 font-mono">{currencySymbol}</span>
                    </span>
                  </div>
                  <div className="bg-red-50 p-2.5 rounded-xl text-red-600">
                    <TrendingDown className="w-5 h-5" />
                  </div>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
                  <div>
                    <span className="block text-[10px] font-bold text-slate-400">إجمالي قيمة الزيادة</span>
                    <span className="text-xl font-bold text-emerald-600 mt-1 block">
                      {totalSurplusVal.toLocaleString()} <span className="text-[10px] font-normal text-emerald-400 font-mono">{currencySymbol}</span>
                    </span>
                  </div>
                  <div className="bg-emerald-50 p-2.5 rounded-xl text-emerald-600">
                    <TrendingUp className="w-5 h-5" />
                  </div>
                </div>
              </div>

              {/* Graphical Charts Section */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                  <h3 className="font-bold text-sm text-slate-800 mb-4 flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-blue-600" />
                    معدل دقة الجرد للمحاضر المعتمدة
                  </h3>
                  {accuracyChartData.length > 0 ? (
                    <div className="h-72">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={accuracyChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                          <defs>
                            <linearGradient id="colorAccuracy" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#0d6efd" stopOpacity={0.3}/>
                              <stop offset="95%" stopColor="#0d6efd" stopOpacity={0}/>
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                          <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} />
                          <YAxis domain={[50, 100]} stroke="#94a3b8" fontSize={10} />
                          <Tooltip formatter={(value) => [`${value}%`, 'الدقة']} labelFormatter={(label) => `محضر رقم ${label}`} />
                          <Area type="monotone" dataKey="نسبة الدقة" stroke="#0d6efd" strokeWidth={2} fillOpacity={1} fill="url(#colorAccuracy)" />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  ) : (
                    <div className="h-72 flex items-center justify-center text-slate-400 text-xs">
                      لا تتوفر حركات معتمدة كافية لعرض رسم بياني لمعدل الدقة.
                    </div>
                  )}
                </div>

                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                  <h3 className="font-bold text-sm text-slate-800 mb-4 flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-500" />
                    أكبر 10 أصناف بها فروقات مالية في المخزون
                  </h3>
                  {top10DiscrepanciesData.length > 0 ? (
                    <div className="h-72">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={top10DiscrepanciesData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                          <XAxis dataKey="name" stroke="#94a3b8" fontSize={9} interval={0} tickFormatter={(value) => value.length > 10 ? `${value.substring(0, 10)}...` : value} />
                          <YAxis stroke="#94a3b8" fontSize={10} />
                          <Tooltip formatter={(value) => [`${value.toLocaleString()} ${currencySymbol}`, 'قيمة الفروقات']} />
                          <Bar dataKey={`قيمة الفروقات (${currencyCode})`} fill="#f43f5e" radius={[4, 4, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  ) : (
                    <div className="h-72 flex items-center justify-center text-slate-400 text-xs">
                      لا يوجد فروقات في الأصناف المجرودة حالياً.
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: LIST VIEW OF COUNT SHEETS */}
          {activeTab === 'list' && (
            <div className="space-y-4">
              {/* Top stats brief */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                <div className="text-right">
                  <span className="text-[10px] text-slate-400 font-bold block">إجمالي محاضر الجرد</span>
                  <span className="text-lg font-bold text-slate-700 font-mono">{filteredCounts.length} محاضر</span>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-slate-400 font-bold block">المسودات قيد المراجعة</span>
                  <span className="text-lg font-bold text-amber-600 font-mono">{inventoryCounts.filter(c => c.status === 'Draft' || c.status === 'InProgress').length} مسودات</span>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-slate-400 font-bold block">معتمد ومرحل بالكامل</span>
                  <span className="text-lg font-bold text-emerald-600 font-mono">{inventoryCounts.filter(c => c.status === 'Approved').length} معتمدة</span>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-slate-400 font-bold block">صافي تسويات الجرد المعتمد</span>
                  {(() => {
                    const sum = inventoryCounts.filter(c => c.status === 'Approved').reduce((s, c) => s + getSheetStats(c).valueDiff, 0);
                    return (
                      <span className={cn("text-lg font-bold font-mono", sum >= 0 ? "text-emerald-700" : "text-red-700")}>
                        {sum.toLocaleString()} {currencySymbol}
                      </span>
                    );
                  })()}
                </div>
              </div>

              {/* Table Toolbar */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="p-4 border-b border-slate-200 bg-slate-50/50 flex flex-wrap justify-between items-center gap-3">
                  <div className="relative w-72">
                    <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type="text"
                      placeholder="بحث بكود المحضر، المستودع، أو المسؤول..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pr-9 pl-4 py-2 border border-slate-300 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 text-xs bg-white"
                    />
                  </div>

                  <div className="flex gap-2">
                    {currentPerm.canCreate && (
                      <button
                        onClick={handleNewCount}
                        className="bg-[#0d6efd] hover:bg-blue-700 text-white px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 shadow-sm"
                      >
                        <Plus className="w-4 h-4" />
                        بدء جرد مخزني جديد
                      </button>
                    )}
                  </div>
                </div>

                {/* Table Content */}
                <div className="overflow-x-auto">
                  <table className="w-full text-right text-xs whitespace-nowrap">
                    <thead className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200">
                      <tr>
                        <th className="px-5 py-3.5">رقم المحضر</th>
                        <th className="px-5 py-3.5">الفرع / المستودع</th>
                        <th className="px-5 py-3.5 text-center">نوع الجرد</th>
                        <th className="px-5 py-3.5 text-center">التاريخ والوقت</th>
                        <th className="px-5 py-3.5 text-center">المسؤول ولجنة الجرد</th>
                        <th className="px-5 py-3.5 text-center">حالة الجرد</th>
                        <th className="px-5 py-3.5 text-center">البنود</th>
                        {currentPerm.canViewCost && (
                          <>
                            <th className="px-5 py-3.5 text-center">عجز الجرد</th>
                            <th className="px-5 py-3.5 text-center">زيادة الجرد</th>
                            <th className="px-5 py-3.5 text-left">صافي الفروقات</th>
                          </>
                        )}
                        <th className="px-5 py-3.5 text-center w-24">إجراءات التحكم</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredCounts.length === 0 ? (
                        <tr>
                          <td colSpan={currentPerm.canViewCost ? 11 : 8} className="px-5 py-10 text-center text-slate-400 text-xs">
                            لا يوجد محاضر جرد مسجلة تتطابق مع البحث.
                          </td>
                        </tr>
                      ) : (
                        filteredCounts.map(sheet => {
                          const store = stores.find(s => s.id === sheet.storeId);
                          const stats = getSheetStats(sheet);

                          return (
                            <tr key={sheet.id} className="hover:bg-slate-50/50 transition-colors">
                              <td className="px-5 py-4 font-bold text-slate-800 font-mono text-xs">{sheet.code}</td>
                              <td className="px-5 py-4 text-xs">
                                <span className="block font-bold text-slate-700">{sheet.branch || 'الفرع الرئيسي'}</span>
                                <span className="block text-[10px] text-slate-400 mt-0.5">{store?.name || 'مستودع غير معروف'}</span>
                              </td>
                              <td className="px-5 py-4 text-center">
                                <span className={cn(
                                  "px-2.5 py-0.5 rounded-full text-[9px] font-bold border",
                                  sheet.countType === 'sudden' ? "bg-amber-50 text-amber-700 border-amber-200" : "bg-blue-50 text-blue-700 border-blue-200"
                                )}>
                                  {sheet.countType === 'sudden' ? 'جرد مفاجئ' : 'جرد دوري'}
                                </span>
                              </td>
                              <td className="px-5 py-4 text-center font-mono">
                                <span className="block text-slate-500">{sheet.date}</span>
                                <span className="block text-[9px] text-slate-400 mt-0.5">{sheet.startTime} - {sheet.endTime}</span>
                              </td>
                              <td className="px-5 py-4 text-center text-xs">
                                <span className="block font-medium text-slate-700">{sheet.responsible || '-'}</span>
                                {sheet.committee && sheet.committee.length > 0 && (
                                  <span className="block text-[9px] text-slate-400 mt-0.5">لجنة: {sheet.committee.join(', ')}</span>
                                )}
                              </td>
                              <td className="px-5 py-4 text-center">
                                <span className={cn(
                                  "px-2.5 py-0.5 rounded-full text-[9px] font-bold border inline-block",
                                  sheet.status === 'Approved' 
                                    ? "bg-emerald-50 text-emerald-700 border-emerald-200" 
                                    : sheet.status === 'InProgress'
                                    ? "bg-blue-50 text-blue-700 border-blue-200"
                                    : sheet.status === 'PendingApproval'
                                    ? "bg-amber-50 text-amber-700 border-amber-200"
                                    : sheet.status === 'Cancelled'
                                    ? "bg-red-50 text-red-700 border-red-200"
                                    : "bg-slate-50 text-slate-700 border-slate-200"
                                )}>
                                  {sheet.status === 'Approved' ? 'معتمد ومرحل' : 
                                   sheet.status === 'InProgress' ? 'جاري الجرد' : 
                                   sheet.status === 'PendingApproval' ? 'بانتظار الاعتماد' : 
                                   sheet.status === 'Cancelled' ? 'ملغي' : 'مسودة قيد المراجعة'}
                                </span>
                              </td>
                              <td className="px-5 py-4 text-center font-bold text-slate-700">{stats.itemsCount} أصناف</td>
                              
                              {currentPerm.canViewCost && (
                                <>
                                  <td className="px-5 py-4 text-center font-mono font-bold text-red-600">
                                    {stats.deficitValue > 0 ? `-${stats.deficitValue.toLocaleString()}` : '0'} {currencySymbol}
                                  </td>
                                  <td className="px-5 py-4 text-center font-mono font-bold text-emerald-600">
                                    {stats.surplusValue > 0 ? `+${stats.surplusValue.toLocaleString()}` : '0'} {currencySymbol}
                                  </td>
                                  <td className="px-5 py-4 text-left font-mono font-bold text-xs" dir="ltr">
                                    <span className={cn(
                                      stats.valueDiff > 0 ? "text-emerald-700" : stats.valueDiff < 0 ? "text-red-700" : "text-slate-600"
                                    )}>
                                      {stats.valueDiff.toFixed(2)} {currencySymbol}
                                    </span>
                                  </td>
                                </>
                              )}

                              <td className="px-5 py-4 text-center">
                                <div className="flex justify-center items-center gap-1">
                                  <button
                                    onClick={() => handleOpenSheet(sheet)}
                                    className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition"
                                    title={sheet.status === 'Approved' ? 'عرض تفاصيل المستند' : 'مراجعة وتعديل محتوى الجرد'}
                                  >
                                    {sheet.status === 'Approved' ? <Eye className="w-4 h-4" /> : <PlusCircle className="w-4 h-4" />}
                                  </button>

                                  {sheet.status === 'Approved' && (
                                    <>
                                      <button
                                        onClick={() => handleViewJvDetails(sheet.code)}
                                        className="p-1.5 text-purple-600 hover:bg-purple-50 rounded-lg transition"
                                        title="عرض القيد المحاسبي المولد"
                                      >
                                        <FileCheck className="w-4 h-4" />
                                      </button>
                                      {currentPerm.canCancel && (
                                        <button
                                          onClick={() => handleCancelSheet(sheet.id)}
                                          className="p-1.5 text-amber-500 hover:bg-amber-50 rounded-lg transition"
                                          title="إلغاء المحضر"
                                        >
                                          <AlertCircle className="w-4 h-4" />
                                        </button>
                                      )}
                                    </>
                                  )}

                                  <button
                                    onClick={() => setSelectedAuditLogs(sheet.auditLogs || [])}
                                    className="p-1.5 text-slate-500 hover:bg-slate-100 rounded-lg transition"
                                    title="سجل المراجعة (Audit Log)"
                                  >
                                    <Clock className="w-4 h-4" />
                                  </button>
                                  
                                  {sheet.status !== 'Approved' && sheet.status !== 'Cancelled' && currentPerm.canDelete && (
                                    <button
                                      onClick={() => {
                                        if (confirm(`هل أنت متأكد من حذف محضر الجرد المسودة ${sheet.code} نهائياً؟`)) {
                                          deleteInventoryCount(sheet.id);
                                        }
                                      }}
                                      className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                                      title="حذف المسودة"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </button>
                                  )}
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
          )}

          {/* TAB 3: ADJUSTMENT REASONS CONFIG */}
          {activeTab === 'reasons' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
              <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="p-4 border-b border-slate-200 bg-slate-50/50">
                  <h3 className="font-bold text-slate-800 text-xs">قائمة أسباب تسوية الفروقات المخزنية المعتمدة</h3>
                </div>
                <div className="p-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                    {adjustmentReasons.map((reason, index) => (
                      <div key={index} className="flex justify-between items-center bg-slate-50 border border-slate-200 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-slate-700">
                        <span>{reason}</span>
                        {/* Protect core reasons */}
                        {!['تلف', 'زيادة جرد', 'أخرى', 'فقد', 'سرقة'].includes(reason) && (
                          <button
                            onClick={() => deleteAdjustmentReason(reason)}
                            className="text-slate-400 hover:text-red-600 p-0.5 rounded transition"
                            title="حذف السبب"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="lg:col-span-1 bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
                <h4 className="font-bold text-slate-800 text-xs flex items-center gap-1.5 pb-2 border-b border-slate-100">
                  <Plus className="w-4 h-4 text-blue-600" />
                  إضافة سبب تسوية جديد
                </h4>
                <form onSubmit={handleAddReasonSubmit} className="space-y-3">
                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold text-slate-500">اسم سبب التسوية باللغة العربية *</label>
                    <input
                      type="text"
                      required
                      placeholder="مثال: تلف أثناء الشحن، عيب مصنعي..."
                      value={newReason}
                      onChange={(e) => setNewReason(e.target.value)}
                      className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5"
                  >
                    <Check className="w-4 h-4" />
                    تحديث القائمة
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* TAB 4: REPORTS VIEW */}
          {activeTab === 'reports' && (
            <div className="space-y-6">
              {/* Report Controls Panel */}
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                <div className="space-y-1.5">
                  <label className="block text-[10px] font-bold text-slate-500">نوع التقرير المستهدف</label>
                  <select
                    value={reportType}
                    onChange={(e) => setReportType(e.target.value as any)}
                    className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs outline-none focus:ring-2 focus:ring-blue-500 font-bold bg-white text-slate-700"
                  >
                    <option value="detailed">تقرير الجرد التفصيلي</option>
                    <option value="deficit">تقرير أصناف العجز فقط</option>
                    <option value="surplus">تقرير أصناف الزيادة فقط</option>
                    <option value="value_diff">تقرير فروقات القيمة الكلية</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-[10px] font-bold text-slate-500">حسب مستودع محدد</label>
                  <select
                    value={reportStoreId}
                    onChange={(e) => setReportStoreId(e.target.value)}
                    className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs outline-none focus:ring-2 focus:ring-blue-500 bg-white text-slate-700"
                  >
                    <option value="">-- جميع المستودعات --</option>
                    {stores.map(s => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-[10px] font-bold text-slate-500">حسب فرع محدد</label>
                  <select
                    value={reportBranchName}
                    onChange={(e) => setReportBranchName(e.target.value)}
                    className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs outline-none focus:ring-2 focus:ring-blue-500 bg-white text-slate-700"
                  >
                    <option value="">-- جميع الفروع --</option>
                    {uniqueBranches.map((br, index) => (
                      <option key={index} value={br}>{br}</option>
                    ))}
                  </select>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => window.print()}
                    className="flex-1 bg-slate-800 hover:bg-slate-900 text-white py-2 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5"
                  >
                    <Printer className="w-4 h-4" />
                    طباعة التقرير
                  </button>
                  <button
                    onClick={() => alert('تمت محاكاة تصدير التقرير لملف Excel بنجاح!')}
                    className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white py-2 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5"
                  >
                    <Download className="w-4 h-4" />
                    تصدير Excel
                  </button>
                </div>
              </div>

              {/* Printable Report Display */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4 print:p-0 print:border-none">
                <div className="text-center pb-4 border-b border-slate-200">
                  <h2 className="text-lg font-bold text-slate-800">
                    {reportType === 'detailed' ? 'تقرير الجرد والمطابقة التفصيلي' :
                     reportType === 'deficit' ? 'تقرير أصناف العجز المالي والكمي' :
                     reportType === 'surplus' ? 'تقرير أصناف الزيادة والمكاسب المخزنية' : 'تقرير فروقات القيمة في المخازن'}
                  </h2>
                  <p className="text-[10px] text-slate-400 mt-1.5">
                    تاريخ استخراج التقرير: {new Date().toLocaleDateString('ar-SA')} | الفرع: {reportBranchName || 'جميع الفروع'} | المستودع: {reportStoreId ? stores.find(s => s.id === reportStoreId)?.name : 'جميع المستودعات'}
                  </p>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-right text-xs whitespace-nowrap">
                    <thead className="bg-slate-50 text-slate-700 font-bold border-b border-slate-200">
                      <tr>
                        <th className="px-4 py-3">كود الجرد</th>
                        <th className="px-4 py-3">كود الصنف</th>
                        <th className="px-4 py-3">اسم الصنف</th>
                        <th className="px-4 py-3 text-center">الموقع</th>
                        <th className="px-4 py-3 text-center">الدفترية</th>
                        <th className="px-4 py-3 text-center">الفعلية</th>
                        <th className="px-4 py-3 text-center">الفارق</th>
                        <th className="px-4 py-3 text-left">التكلفة</th>
                        <th className="px-4 py-3 text-left">قيمة الفارق</th>
                        <th className="px-4 py-3">سبب التسوية</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {reportItems.length === 0 ? (
                        <tr>
                          <td colSpan={10} className="px-4 py-8 text-center text-slate-400">
                            لا يوجد بيانات للمطابقة بناءً على الفلاتر المدخلة.
                          </td>
                        </tr>
                      ) : (
                        reportItems.map((r, idx) => (
                          <tr key={idx} className="hover:bg-slate-50/50">
                            <td className="px-4 py-3 font-mono font-bold text-slate-600">{r.sheetCode}</td>
                            <td className="px-4 py-3 font-mono text-slate-500">{r.itemCode}</td>
                            <td className="px-4 py-3 font-bold text-slate-700">{r.itemName}</td>
                            <td className="px-4 py-3 text-center">
                              <span className="bg-slate-100 border border-slate-200 px-1.5 py-0.5 rounded text-[9px] font-mono text-slate-600">
                                {r.location}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-center font-mono font-semibold text-slate-500">{r.expected} {r.unit}</td>
                            <td className="px-4 py-3 text-center font-mono font-bold text-slate-800">{r.counted} {r.unit}</td>
                            <td className="px-4 py-3 text-center font-mono font-bold">
                              <span className={cn(
                                r.diff > 0 ? "text-blue-600" : r.diff < 0 ? "text-red-600" : "text-slate-500"
                              )}>
                                {r.diff > 0 ? `+${r.diff}` : r.diff}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-left font-mono" dir="ltr">{r.cost.toFixed(2)} {currencySymbol}</td>
                            <td className="px-4 py-3 text-left font-mono font-bold" dir="ltr">
                              <span className={r.diffVal > 0 ? "text-blue-700" : r.diffVal < 0 ? "text-red-700" : "text-slate-600"}>
                                {r.diffVal.toFixed(2)} {currencySymbol}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-slate-600 font-medium">{r.reason}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>

                {reportItems.length > 0 && (
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                    <div className="text-right">
                      <span className="text-slate-400 block font-bold">إجمالي كمية الفروقات</span>
                      <span className="text-sm font-bold text-slate-700 font-mono">
                        {reportItems.reduce((s, r) => s + r.diff, 0)} وحدة
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="text-slate-400 block font-bold">إجمالي القيمة المطلقة للفروقات</span>
                      <span className="text-sm font-bold text-slate-700 font-mono">
                        {reportItems.reduce((s, r) => s + Math.abs(r.diffVal), 0).toLocaleString()} {currencySymbol}
                      </span>
                    </div>
                    <div className="text-left">
                      <span className="text-slate-400 block font-bold">صافي قيمة تسوية الفروقات</span>
                      {(() => {
                        const net = reportItems.reduce((s, r) => s + r.diffVal, 0);
                        return (
                          <span className={cn("text-sm font-bold font-mono", net >= 0 ? "text-emerald-700" : "text-red-700")} dir="ltr">
                            {net.toFixed(2)} {currencySymbol}
                          </span>
                        );
                      })()}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </>
      ) : (
        /* FORM / SHEET EDITOR VIEW */
        <div className="space-y-6">
          {/* Header Controls for Form */}
          <div className="flex justify-between items-center bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setMode('list')}
                className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition"
              >
                <ArrowRight className="w-5 h-5" />
              </button>
              <div>
                <h3 className="font-bold text-slate-800 text-sm">
                  {selectedCountId ? `محضر الجرد رقم ${inventoryCounts.find(c => c.id === selectedCountId)?.code || ''}` : 'محضر جرد وتسوية مخزنية جديد'}
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  {formStatus === 'Approved' ? 'عرض تفاصيل محضر الجرد المعتمد والمرحل محاسبياً' : 'تعبئة الأصناف ومطابقة الأرصدة المتوقعة بالكميات المجرودة'}
                </p>
              </div>
            </div>
            
            <span className={cn(
              "px-3 py-1 rounded-full text-xs font-bold border",
              formStatus === 'Approved' 
                ? "bg-emerald-50 text-emerald-700 border-emerald-200" 
                : "bg-amber-50 text-amber-700 border-amber-200"
            )}>
              {formStatus === 'Approved' ? 'مستند معتمد ومرحل بالدفاتر' : 'مسودة جرد قيد الإنشاء'}
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
            {/* Right Form: Document Information & Items Added List */}
            <div className="lg:col-span-2 space-y-4">
              
              {/* Document metadata block */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
                <h4 className="font-bold text-slate-800 text-xs flex items-center gap-1.5 pb-2 border-b border-slate-100">
                  <FileText className="w-4 h-4 text-blue-600" />
                  بيانات محضر الجرد الأساسية
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold text-slate-500">الفرع المجرود *</label>
                    <select
                      value={formBranch}
                      onChange={(e) => setFormBranch(e.target.value)}
                      disabled={formStatus === 'Approved'}
                      className="w-full border border-slate-300 rounded-xl px-2.5 py-1.5 text-xs outline-none focus:ring-2 focus:ring-blue-500 font-bold text-slate-700 bg-white"
                    >
                      <option value="فرع الرياض الرئيسي">فرع الرياض الرئيسي</option>
                      <option value="فرع المنطقة الغربية - جدة">فرع المنطقة الغربية - جدة</option>
                      <option value="فرع المنطقة الشرقية - الدمام">فرع المنطقة الشرقية - الدمام</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold text-slate-500">المستودع المجرود *</label>
                    <select
                      value={formStoreId}
                      onChange={(e) => {
                        setFormStoreId(e.target.value);
                        setFormItems([]); // Reset items because expected quantities would change
                      }}
                      disabled={formStatus === 'Approved' || formItems.length > 0}
                      className="w-full border border-slate-300 rounded-xl px-2.5 py-1.5 text-xs outline-none focus:ring-2 focus:ring-blue-500 font-bold text-slate-700 bg-white disabled:bg-slate-50"
                    >
                      {stores.map(s => (
                        <option key={s.id} value={s.id}>{s.name}</option>
                      ))}
                    </select>
                    {formItems.length > 0 && (
                      <span className="text-[9px] text-slate-400 block mt-0.5">
                        * تم قفل المستودع لوجود بنود. قم بتفريغ البنود لتغيير المستودع.
                      </span>
                    )}
                  </div>

                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold text-slate-500">نوع عملية الجرد *</label>
                    <div className="flex bg-slate-100 p-0.5 rounded-lg border border-slate-200">
                      <button
                        type="button"
                        onClick={() => formStatus !== 'Approved' && setFormCountType('periodic')}
                        className={cn(
                          "flex-1 py-1 rounded text-[10px] font-bold transition-all",
                          formCountType === 'periodic'
                            ? "bg-white text-blue-700 shadow-sm"
                            : "text-slate-500"
                        )}
                        disabled={formStatus === 'Approved'}
                      >
                        جرد دوري
                      </button>
                      <button
                        type="button"
                        onClick={() => formStatus !== 'Approved' && setFormCountType('sudden')}
                        className={cn(
                          "flex-1 py-1 rounded text-[10px] font-bold transition-all",
                          formCountType === 'sudden'
                            ? "bg-white text-blue-700 shadow-sm"
                            : "text-slate-500"
                        )}
                        disabled={formStatus === 'Approved'}
                      >
                        جرد مفاجئ
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold text-slate-500">المسؤول عن الجرد *</label>
                    <input
                      type="text"
                      required
                      placeholder="أدخل اسم المسؤول..."
                      value={formResponsible}
                      onChange={(e) => setFormResponsible(e.target.value)}
                      disabled={formStatus === 'Approved'}
                      className="w-full border border-slate-300 rounded-xl px-2.5 py-1.5 text-xs outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-slate-50"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold text-slate-500">لجنة الجرد المشاركة</label>
                    <div className="flex flex-wrap gap-1.5 py-1">
                      {['أحمد محمود', 'خالد الصعيدي', 'محمد الحربي', 'سارة الشمري'].map(user => {
                        const isChecked = formCommittee.includes(user);
                        return (
                          <label key={user} className="flex items-center gap-1 text-[10px] bg-slate-50 border border-slate-200 px-1.5 py-0.5 rounded cursor-pointer hover:bg-slate-100">
                            <input
                              type="checkbox"
                              checked={isChecked}
                              disabled={formStatus === 'Approved'}
                              onChange={() => {
                                if (isChecked) {
                                  setFormCommittee(prev => prev.filter(u => u !== user));
                                } else {
                                  setFormCommittee(prev => [...prev, user]);
                                }
                              }}
                              className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                            />
                            {user}
                          </label>
                        );
                      })}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold text-slate-500">ملاحظات المستند</label>
                    <input
                      type="text"
                      placeholder="ملاحظات تفصيلية للجرد..."
                      value={formNotes}
                      onChange={(e) => setFormNotes(e.target.value)}
                      disabled={formStatus === 'Approved'}
                      className="w-full border border-slate-300 rounded-xl px-2.5 py-1.5 text-xs outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-slate-50"
                    />
                  </div>
                </div>

                {/* Timing configuration block */}
                <div className="grid grid-cols-2 gap-4 pt-2 border-t border-slate-100">
                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold text-slate-500">وقت البدء الفعلي</label>
                    <input
                      type="time"
                      value={formStartTime}
                      onChange={(e) => setFormStartTime(e.target.value)}
                      disabled={formStatus === 'Approved'}
                      className="w-full border border-slate-300 rounded-xl px-2.5 py-1 text-xs outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold text-slate-500">وقت الانتهاء المتوقع</label>
                    <input
                      type="time"
                      value={formEndTime}
                      onChange={(e) => setFormEndTime(e.target.value)}
                      disabled={formStatus === 'Approved'}
                      className="w-full border border-slate-300 rounded-xl px-2.5 py-1 text-xs outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
              </div>

              {/* Advanced filter block for loading items mجمعة */}
              {formStatus !== 'Approved' && (
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
                  <h4 className="font-bold text-slate-800 text-xs flex items-center gap-1.5 pb-2 border-b border-slate-100">
                    <Sparkles className="w-4 h-4 text-blue-600" />
                    فلترة وتحميل مجمع للأصناف بالجدول (جرد دوري/مفاجئ مخصص)
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
                    <div className="space-y-1">
                      <label className="block text-[9px] font-bold text-slate-400">حسب القسم/التصنيف</label>
                      <select
                        value={filterCategory}
                        onChange={(e) => setFilterCategory(e.target.value)}
                        className="w-full border border-slate-300 rounded-xl px-2 py-1 text-[10px] bg-white text-slate-700 outline-none"
                      >
                        <option value="">-- جميع الأقسام --</option>
                        {categories.map(c => (
                          <option key={c.id} value={c.name}>{c.name}</option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="block text-[9px] font-bold text-slate-400">حسب الماركة التجارية</label>
                      <select
                        value={filterBrand}
                        onChange={(e) => setFilterBrand(e.target.value)}
                        className="w-full border border-slate-300 rounded-xl px-2 py-1 text-[10px] bg-white text-slate-700 outline-none"
                      >
                        <option value="">-- جميع الماركات --</option>
                        {uniqueBrands.map((brand, idx) => (
                          <option key={idx} value={brand}>{brand}</option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="block text-[9px] font-bold text-slate-400">حسب المورد الرئيسي</label>
                      <select
                        value={filterSupplier}
                        onChange={(e) => setFilterSupplier(e.target.value)}
                        className="w-full border border-slate-300 rounded-xl px-2 py-1 text-[10px] bg-white text-slate-700 outline-none"
                      >
                        <option value="">-- جميع الموردين --</option>
                        {suppliers.map(s => (
                          <option key={s.id} value={s.id}>{s.name}</option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="block text-[9px] font-bold text-slate-400">حسب موقع الرف (المنطقة)</label>
                      <select
                        value={filterZone}
                        onChange={(e) => setFilterZone(e.target.value)}
                        className="w-full border border-slate-300 rounded-xl px-2 py-1 text-[10px] bg-white text-slate-700 outline-none"
                      >
                        <option value="">-- جميع المناطق --</option>
                        <option value="A">المنطقة A</option>
                        <option value="B">المنطقة B</option>
                        <option value="C">المنطقة C</option>
                        <option value="D">المنطقة D</option>
                      </select>
                    </div>
                  </div>
                  
                  <div className="flex justify-between items-center gap-2 pt-2 border-t border-slate-50">
                    <div className="space-y-1 flex-1">
                      <select
                        value={filterItem}
                        onChange={(e) => setFilterItem(e.target.value)}
                        className="w-full border border-slate-300 rounded-xl px-2.5 py-1 text-[10px] bg-white text-slate-700 outline-none"
                      >
                        <option value="">-- صنف محدد بالاسم --</option>
                        {items.map(itm => (
                          <option key={itm.id} value={itm.id}>{itm.name} ({itm.code})</option>
                        ))}
                      </select>
                    </div>
                    
                    <button
                      type="button"
                      onClick={handleLoadFilteredItems}
                      className="bg-slate-800 hover:bg-slate-900 text-white px-4 py-1.5 rounded-xl text-[10px] font-bold transition flex items-center gap-1.5"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      تحميل الأصناف المحددة للجدول
                    </button>
                  </div>
                </div>
              )}

              {/* Barcode scanner simulator tool */}
              {formStatus !== 'Approved' && (
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 relative overflow-hidden">
                  <div className="absolute right-0 top-0 bottom-0 w-1 bg-blue-600"></div>
                  <form onSubmit={handleBarcodeScanSubmit} className="flex items-center gap-3">
                    <Scan className="w-5 h-5 text-blue-600 animate-pulse flex-shrink-0" />
                    <div className="text-right flex-shrink-0">
                      <span className="block text-[10px] font-bold text-slate-500">محاكي مسح الباركود السريع</span>
                    </div>
                    
                    <div className="relative flex-1">
                      <input
                        type="text"
                        placeholder="أدخل باركود الصنف أو كوده واضغط Enter للمطابقة وصوت Beep..."
                        value={barcodeInput}
                        onChange={(e) => setBarcodeInput(e.target.value)}
                        className="w-full border border-slate-300 rounded-xl px-3 py-1.5 text-xs outline-none focus:ring-2 focus:ring-blue-500 font-mono"
                      />
                      <button
                        type="submit"
                        className="absolute left-1.5 top-1/2 -translate-y-1/2 bg-blue-600 hover:bg-blue-700 text-white px-3 py-0.5 rounded-lg text-[10px] font-bold transition"
                      >
                        مسح
                      </button>
                    </div>
                  </form>
                  
                  {/* Scanned product animation toast */}
                  {showScannerToast && scannedProduct && (
                    <div className="mt-3 p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center justify-between animate-fadeIn text-xs">
                      <div className="flex items-center gap-2.5">
                        <div className="w-10 h-10 bg-white border border-emerald-100 rounded-lg flex items-center justify-center text-emerald-600 flex-shrink-0 font-bold text-xs">
                          {scannedProduct.image ? (
                            <img src={scannedProduct.image} alt={scannedProduct.name} className="w-8 h-8 object-contain" />
                          ) : (
                            scannedProduct.name.charAt(0)
                          )}
                        </div>
                        <div>
                          <span className="font-bold text-emerald-800 block">{scannedProduct.name}</span>
                          <span className="text-[9px] text-slate-400 block font-mono mt-0.5">باركود: {scannedProduct.barcode} | الكود: {scannedProduct.code}</span>
                        </div>
                      </div>
                      <div className="text-left font-bold text-emerald-700 flex items-center gap-1">
                        <Check className="w-4 h-4" />
                        تمت مطابقة الصنف وزيادة الكمية الفعلية!
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Items List Table */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="p-4 border-b border-slate-200 bg-slate-50/50 flex justify-between items-center">
                  <h4 className="font-bold text-slate-800 text-xs flex items-center gap-1.5">
                    <Layers className="w-4 h-4 text-blue-600" />
                    جدول مطابقة ومطالعة بنود الجرد ({formItems.length})
                  </h4>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-right text-xs whitespace-nowrap">
                    <thead className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200">
                      <tr>
                        <th className="px-4 py-3">الصنف المعني</th>
                        <th className="px-4 py-3 text-center">موقع الرف</th>
                        <th className="px-4 py-3 text-center">الكمية الدفترية</th>
                        <th className="px-4 py-3 text-center">الكمية الفعلية</th>
                        <th className="px-4 py-3 text-center">الفارق المخزني</th>
                        {currentPerm.canViewCost && (
                          <>
                            <th className="px-4 py-3 text-left">تكلفة الوحدة</th>
                            <th className="px-4 py-3 text-left">قيمة الفروقات</th>
                          </>
                        )}
                        <th className="px-4 py-3">آخر حركة مخزنية</th>
                        <th className="px-4 py-3">سبب التسوية</th>
                        {formStatus !== 'Approved' && <th className="px-4 py-3 text-center w-12">حذف</th>}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {formItems.length === 0 ? (
                        <tr>
                          <td colSpan={formStatus === 'Approved' ? 8 : 9} className="px-4 py-8 text-center text-slate-400 text-[11px]">
                            لا يوجد بنود مضافة لمستند الجرد بعد. يرجى إدراج البنود أو تحميلها بشكل مجمع.
                          </td>
                        </tr>
                      ) : (
                        formItems.map((item, idx) => {
                          const info = getItemInfo(item.itemId);
                          const diffQty = item.countedQty - item.expectedQty;
                          const diffValue = diffQty * item.avgCost;

                          return (
                            <tr key={idx} className="hover:bg-slate-50/50 transition-colors">
                              <td className="px-4 py-3">
                                <span className="font-bold text-slate-800 block">{info?.name || 'صنف غير معروف'}</span>
                                <span className="font-mono text-[9px] text-slate-400 block mt-0.5">{info?.code || '-'} | باركود: {info?.barcode || '-'}</span>
                              </td>
                              <td className="px-4 py-3 text-center">
                                <span className="bg-slate-100 text-slate-700 border border-slate-200 px-2 py-0.5 rounded-lg text-[9px] font-bold inline-flex items-center gap-0.5">
                                  <MapPin className="w-2.5 h-2.5 text-slate-400" />
                                  {item.zone}-R{item.shelf}-B{item.bin}
                                </span>
                              </td>
                              <td className="px-4 py-3 text-center font-mono font-bold text-slate-500">
                                {item.expectedQty} {info?.unit}
                              </td>
                              <td className="px-4 py-3 text-center">
                                {formStatus === 'Approved' ? (
                                  <span className="font-mono font-bold text-slate-900">{item.countedQty} {info?.unit}</span>
                                ) : (
                                  <div className="inline-flex items-center gap-1">
                                    <input
                                      type="number"
                                      min="0"
                                      value={item.countedQty}
                                      onChange={(e) => {
                                        const val = Number(e.target.value) || 0;
                                        setFormItems(prev => {
                                          const copy = [...prev];
                                          copy[idx] = { ...copy[idx], countedQty: val };
                                          return copy;
                                        });
                                      }}
                                      className="w-16 border border-slate-300 rounded px-1.5 py-0.5 text-center font-bold font-mono text-xs focus:ring-1 focus:ring-blue-500"
                                    />
                                    <span className="text-[10px] text-slate-400">{info?.unit}</span>
                                  </div>
                                )}
                              </td>
                              <td className="px-4 py-3 text-center font-mono">
                                <span className={cn(
                                  "font-bold text-[10px] px-1.5 py-0.5 rounded-full inline-block border",
                                  diffQty === 0 
                                    ? "bg-emerald-50 text-emerald-700 border-emerald-200" 
                                    : diffQty < 0 
                                    ? "bg-red-50 text-red-700 border-red-200" 
                                    : "bg-blue-50 text-blue-700 border-blue-200"
                                )}>
                                  {diffQty === 0 ? 'مطابق' : diffQty > 0 ? `+${diffQty} (زيادة)` : `${diffQty} (عجز)`}
                                </span>
                              </td>
                              
                              {currentPerm.canViewCost && (
                                <>
                                  <td className="px-4 py-3 text-left font-mono text-[11px]" dir="ltr">{item.avgCost.toFixed(2)} {currencySymbol}</td>
                                  <td className="px-4 py-3 text-left font-mono font-bold text-[11px]" dir="ltr">
                                    <span className={diffValue > 0 ? "text-blue-700" : diffValue < 0 ? "text-red-700" : "text-slate-600"}>
                                      {diffValue.toFixed(2)} {currencySymbol}
                                    </span>
                                  </td>
                                </>
                              )}

                              <td className="px-4 py-3 text-slate-500 text-[10px] truncate max-w-xs">{getLastMovement(item.itemId)}</td>
                              
                              <td className="px-4 py-3">
                                {formStatus === 'Approved' ? (
                                  <span className="font-semibold text-slate-600">{item.reasonId || 'لا يوجد'}</span>
                                ) : (
                                  <select
                                    value={item.reasonId || 'أخرى'}
                                    onChange={(e) => {
                                      const val = e.target.value;
                                      setFormItems(prev => {
                                        const copy = [...prev];
                                        copy[idx] = { ...copy[idx], reasonId: val };
                                        return copy;
                                      });
                                    }}
                                    className="border border-slate-300 rounded px-1.5 py-0.5 text-[10px] bg-white text-slate-700"
                                  >
                                    {adjustmentReasons.map((r, i) => (
                                      <option key={i} value={r}>{r}</option>
                                    ))}
                                  </select>
                                )}
                              </td>

                              {formStatus !== 'Approved' && (
                                <td className="px-4 py-3 text-center">
                                  <button
                                    onClick={() => handleRemoveItemFromForm(idx)}
                                    className="p-1 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded"
                                    title="حذف البند من الجدول"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </td>
                              )}
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Calculation statistics block in form */}
                {formItems.length > 0 && (
                  <div className="bg-slate-50 p-5 border-t border-slate-200 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 text-xs">
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                      <div className="bg-white px-3 py-2 rounded-xl border border-slate-200">
                        <span className="text-slate-400 block text-[9px] font-bold">إجمالي البنود</span>
                        <strong className="text-slate-700 font-mono text-sm">{formItems.length} صنف</strong>
                      </div>
                      <div className="bg-emerald-50 px-3 py-2 rounded-xl border border-emerald-100 text-emerald-800">
                        <span className="text-emerald-600 block text-[9px] font-bold">مطابق</span>
                        <strong className="font-mono text-sm">{formItems.filter(i => i.countedQty === i.expectedQty).length} بنود</strong>
                      </div>
                      <div className="bg-red-50 px-3 py-2 rounded-xl border border-red-100 text-red-800">
                        <span className="text-red-600 block text-[9px] font-bold">عجز</span>
                        <strong className="font-mono text-sm">{formItems.filter(i => i.countedQty < i.expectedQty).length} بنود</strong>
                      </div>
                      <div className="bg-blue-50 px-3 py-2 rounded-xl border border-blue-100 text-blue-800">
                        <span className="text-blue-600 block text-[9px] font-bold">زيادة</span>
                        <strong className="font-mono text-sm">{formItems.filter(i => i.countedQty > i.expectedQty).length} بنود</strong>
                      </div>
                    </div>

                    {currentPerm.canViewCost && (
                      <div className="text-left">
                        <span className="text-slate-400 block text-[10px] font-bold">صافي فروقات التسوية المالية</span>
                        <span className={cn(
                          "text-base font-bold font-mono",
                          formItems.reduce((s, i) => s + (i.countedQty - i.expectedQty) * i.avgCost, 0) >= 0 ? "text-emerald-700" : "text-red-700"
                        )} dir="ltr">
                          {formItems.reduce((s, i) => s + (i.countedQty - i.expectedQty) * i.avgCost, 0).toFixed(2)} {currencySymbol}
                        </span>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap justify-between items-center gap-3">
                <button
                  onClick={() => setMode('list')}
                  className="px-4 py-2 border border-slate-300 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-50 transition"
                >
                  إلغاء والعودة
                </button>

                {formStatus !== 'Approved' && (
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleSaveDraft('Draft')}
                      className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-sm"
                    >
                      <Save className="w-4 h-4" />
                      حفظ كمسودة
                    </button>

                    <button
                      onClick={() => handleSaveDraft('InProgress')}
                      className="px-4 py-2 bg-blue-50 text-blue-700 hover:bg-blue-100 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-sm"
                    >
                      <Clock className="w-4 h-4" />
                      تعيين كجاري الجرد
                    </button>

                    <button
                      onClick={() => handleSaveDraft('PendingApproval')}
                      className="px-4 py-2 bg-amber-50 text-amber-700 hover:bg-amber-100 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-sm"
                    >
                      <HelpCircle className="w-4 h-4" />
                      إرسال للاعتماد
                    </button>

                    {currentPerm.canApprove && (
                      <button
                        onClick={handleApproveAndAdjust}
                        className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-sm"
                      >
                        <CheckCircle className="w-4 h-4" />
                        ترحيل واعتماد الجرد
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Left Form: Visual rack editor to add single item manually */}
            <div className="lg:col-span-1 space-y-4">
              {formStatus !== 'Approved' ? (
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden sticky top-6">
                  <div className="p-4 border-b border-slate-200 bg-slate-50 flex items-center gap-2">
                    <Plus className="w-5 h-5 text-blue-600" />
                    <h3 className="font-bold text-slate-800 text-xs">إضافة صنف مفرد بالرف والموقع</h3>
                  </div>

                  <form onSubmit={handleAddItemToForm} className="p-5 space-y-4">
                    {/* Select Item */}
                    <div className="space-y-1">
                      <label className="block text-[10px] font-bold text-slate-500">اختر الصنف المراد جرده *</label>
                      <select
                        required
                        value={curItemId}
                        onChange={(e) => handleItemSelect(e.target.value)}
                        className="w-full border border-slate-300 rounded-xl px-2.5 py-1.5 text-xs outline-none focus:ring-2 focus:ring-blue-500 font-bold text-slate-700 bg-white"
                      >
                        <option value="">-- اختر صنفاً --</option>
                        {items.map(item => (
                          <option key={item.id} value={item.id}>
                            {item.name} ({item.code})
                          </option>
                        ))}
                      </select>
                    </div>

                    {curItemId && (
                      <div className="bg-slate-50 border border-slate-200 p-2.5 rounded-xl text-xs space-y-1 text-slate-600">
                        <div className="flex justify-between">
                          <span>الرصيد الدفتري الحالي:</span>
                          <span className="font-bold text-slate-800 font-mono">
                            {getExpectedQty(curItemId, formStoreId)} {getItemInfo(curItemId)?.unit}
                          </span>
                        </div>
                        {currentPerm.canViewCost && (
                          <div className="flex justify-between">
                            <span>سعر التكلفة المتوسط:</span>
                            <span className="font-bold text-slate-800 font-mono">
                              {curAvgCost.toFixed(2)} {currencySymbol}
                            </span>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Inputs */}
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="block text-[10px] font-bold text-slate-500">الكمية الفعلية *</label>
                        <input
                          type="number"
                          required
                          min="0"
                          value={curCountedQty || 0}
                          onChange={(e) => setCurCountedQty(Number(e.target.value) || 0)}
                          className="w-full border border-slate-300 rounded-xl px-3 py-1.5 text-xs outline-none focus:ring-2 focus:ring-blue-500 text-center font-bold font-mono"
                          placeholder="0"
                        />
                      </div>

                      {currentPerm.canViewCost ? (
                        <div className="space-y-1">
                          <label className="block text-[10px] font-bold text-slate-500">التكلفة المتوسطة *</label>
                          <div className="relative">
                            <input
                              type="number"
                              required
                              min="0"
                              step="any"
                              value={curAvgCost || ''}
                              onChange={(e) => setCurAvgCost(Number(e.target.value) || 0)}
                              className="w-full border border-slate-300 rounded-xl pl-8 pr-3 py-1.5 text-xs outline-none focus:ring-2 focus:ring-blue-500 font-mono text-left"
                              placeholder="0.00"
                              dir="ltr"
                            />
                            <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[9px] text-slate-400">{currencyCode}</span>
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-1 bg-slate-50 border border-slate-200 rounded-xl p-2 text-center text-slate-400 text-[10px] font-bold flex items-center justify-center">
                          التكلفة مخفية
                        </div>
                      )}
                    </div>

                    <div className="space-y-1">
                      <label className="block text-[10px] font-bold text-slate-500">سبب التسوية للبند *</label>
                      <select
                        value={curItemReason}
                        onChange={(e) => setCurItemReason(e.target.value)}
                        className="w-full border border-slate-300 rounded-xl px-2.5 py-1.5 text-xs outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                      >
                        {adjustmentReasons.map((r, i) => (
                          <option key={i} value={r}>{r}</option>
                        ))}
                      </select>
                    </div>

                    {curItemId && (
                      <div className="bg-slate-50 border border-slate-200 p-2.5 rounded-xl text-center text-xs">
                        {curCountedQty - getExpectedQty(curItemId, formStoreId) > 0 ? (
                          <span className="text-blue-700 font-bold flex items-center justify-center gap-1">
                            <TrendingUp className="w-4 h-4 animate-bounce" />
                            زيادة بمقدار: {curCountedQty - getExpectedQty(curItemId, formStoreId)} {getItemInfo(curItemId)?.unit}
                          </span>
                        ) : curCountedQty - getExpectedQty(curItemId, formStoreId) < 0 ? (
                          <span className="text-red-700 font-bold flex items-center justify-center gap-1">
                            <TrendingDown className="w-4 h-4 animate-bounce" />
                            عجز بمقدار: {Math.abs(curCountedQty - getExpectedQty(curItemId, formStoreId))} {getItemInfo(curItemId)?.unit}
                          </span>
                        ) : (
                          <span className="text-emerald-700 font-bold flex items-center justify-center gap-1">
                            <CheckCircle className="w-4 h-4" />
                            الكمية مطابقة تماماً للمخزون
                          </span>
                        )}
                      </div>
                    )}

                    {/* Zone Selector */}
                    <div className="space-y-1">
                      <label className="block text-[10px] font-bold text-slate-500">القطاع / المنطقة للعد الجغرافي</label>
                      <div className="flex bg-slate-100 p-0.5 rounded-lg border border-slate-200">
                        {['A', 'B', 'C', 'D'].map(z => (
                          <button
                            key={z}
                            type="button"
                            onClick={() => { setCurZone(z); setCurCell(null); }}
                            className={cn(
                              "flex-1 py-1 rounded text-[10px] font-bold transition-all",
                              curZone === z
                                ? "bg-white text-blue-700 shadow-sm"
                                : "text-slate-500 hover:text-slate-800"
                            )}
                          >
                            قطاع {z}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Visual 2D Grid */}
                    <div className="border border-slate-200 rounded-xl overflow-hidden bg-white">
                      <div className="bg-slate-50 p-2 border-b border-slate-200 text-center text-[10px] font-bold text-slate-500">
                        مخطط الرفوف: انقر لتحديد الموقع
                      </div>

                      <div className="p-2 space-y-2">
                        {shelves.map(shelfNum => (
                          <div key={shelfNum} className="relative bg-slate-50/50 p-1.5 rounded border border-slate-100">
                            <span className="absolute top-1 right-2 text-[8px] text-slate-400 font-bold">الرف {shelfNum}</span>
                            <div className="grid grid-cols-6 gap-1 mt-3">
                              {bins.map(binNum => {
                                const isSelected = curCell?.shelf === shelfNum && curCell?.bin === binNum;

                                return (
                                  <button
                                    key={binNum}
                                    type="button"
                                    onClick={() => setCurCell({ shelf: shelfNum, bin: binNum })}
                                    className={cn(
                                      "p-1 rounded text-[9px] font-bold border transition-all text-center font-mono",
                                      isSelected
                                        ? "bg-blue-50 border-blue-500 text-blue-700 shadow-sm"
                                        : "border-slate-200 bg-white hover:border-blue-200 text-slate-500"
                                    )}
                                  >
                                    {shelfNum}-{binNum}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {curCell && (
                      <div className="bg-blue-50 border border-blue-100 p-2 rounded-xl text-center text-[9px] font-bold text-blue-900">
                        الموقع المختار: قطاع {curZone} &bull; رف {curCell.shelf} &bull; خانة {curCell.bin}
                      </div>
                    )}

                    <button
                      type="submit"
                      className="w-full bg-[#0d6efd] hover:bg-blue-700 text-white py-2 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-sm"
                    >
                      <Plus className="w-4 h-4" />
                      إدراج البند والموقع للجدول
                    </button>
                  </form>
                </div>
              ) : (
                /* Information block when viewing adjusted */
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4 sticky top-6">
                  <div className="flex items-center gap-2 text-emerald-700 border-b border-slate-100 pb-3">
                    <CheckCircle className="w-5 h-5" />
                    <h4 className="font-bold text-slate-800 text-xs">محضر معتمد ومرحل بالكامل</h4>
                  </div>
                  
                  <p className="text-xs text-slate-500 leading-relaxed">
                    تم اعتماد هذا المحضر مخزنياً وترحيله محاسبياً. تم قفل المستند بالكامل لمنع التلاعب المالي أو تغيير القيم. يمكنك مراجعة القيد المولد بالنقر على أيقونة القيد.
                  </p>

                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 space-y-2 text-xs">
                    <div className="flex justify-between">
                      <span className="text-slate-400">تاريخ الاعتماد:</span>
                      <span className="font-bold text-slate-700 font-mono">
                        {inventoryCounts.find(c => c.id === selectedCountId)?.approvedDate || '-'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">المرجع في الحسابات:</span>
                      <span className="font-bold text-slate-700 font-mono">
                        {inventoryCounts.find(c => c.id === selectedCountId)?.code}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">المعتمد:</span>
                      <span className="font-bold text-slate-700">
                        {inventoryCounts.find(c => c.id === selectedCountId)?.approvedBy || '-'}
                      </span>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => handleViewJvDetails(inventoryCounts.find(c => c.id === selectedCountId)?.code || '')}
                      className="flex-1 bg-purple-50 text-purple-700 border border-purple-200 hover:bg-purple-100 py-2 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5"
                    >
                      <FileCheck className="w-4 h-4" />
                      عرض القيد المحاسبي
                    </button>
                    <button
                      onClick={() => setMode('list')}
                      className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 py-2 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 border border-slate-200"
                    >
                      <ArrowRight className="w-4 h-4" />
                      قائمة المحاضر
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* MODAL 1: AUDIT LOGS MODAL */}
      {selectedAuditLogs && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden flex flex-col max-h-[85vh]">
            <div className="flex justify-between items-center p-4 border-b border-slate-200 bg-slate-50">
              <h3 className="font-bold text-xs text-slate-800 flex items-center gap-2">
                <Clock className="w-4 h-4 text-blue-600" />
                سجل المراجعة والتدقيق للمستند (Audit Log)
              </h3>
              <button onClick={() => setSelectedAuditLogs(null)} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>
            
            <div className="p-5 overflow-y-auto space-y-4 flex-1">
              {selectedAuditLogs.length === 0 ? (
                <p className="text-center text-slate-400 text-xs">لا يوجد أي عمليات مسجلة في سجل التدقيق لهذا المستند.</p>
              ) : (
                <div className="relative border-r-2 border-slate-200 pr-4 mr-2 space-y-5">
                  {selectedAuditLogs.map((log, idx) => (
                    <div key={idx} className="relative">
                      <div className="absolute top-1.5 -right-[21px] w-2.5 h-2.5 bg-blue-600 rounded-full border-2 border-white"></div>
                      <div className="bg-slate-50 border border-slate-150 p-3 rounded-xl space-y-1">
                        <div className="flex justify-between items-center text-[10px] text-slate-400 font-bold">
                          <span className="flex items-center gap-1">
                            <User className="w-3 h-3" />
                            {log.user}
                          </span>
                          <span>{log.date} | {log.time}</span>
                        </div>
                        <p className="text-xs text-slate-700 font-medium">{log.action}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="p-4 border-t border-slate-200 flex justify-end bg-slate-50">
              <button
                onClick={() => setSelectedAuditLogs(null)}
                className="px-4 py-1.5 bg-slate-200 hover:bg-slate-350 text-slate-700 rounded-xl text-xs font-bold transition"
              >
                إغلاق النافذة
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: JOURNAL ENTRY DETAILS MODAL */}
      {selectedJvEntry && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[85vh]">
            <div className="flex justify-between items-center p-4 border-b border-slate-200 bg-purple-50">
              <h3 className="font-bold text-xs text-purple-800 flex items-center gap-2">
                <FileCheck className="w-4 h-4" />
                تفاصيل قيد اليومية المالي المزدوج والمرحل بالكامل
              </h3>
              <button onClick={() => setSelectedJvEntry(null)} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>
            
            <div className="p-5 overflow-y-auto space-y-4 flex-1">
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 grid grid-cols-2 gap-4 text-xs">
                <div>
                  <span className="text-slate-400 block font-bold">رقم قيد التسوية:</span>
                  <strong className="text-slate-800 font-mono text-xs">{selectedJvEntry.entry_id}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block font-bold">المرجع التابع (كود الجرد):</span>
                  <strong className="text-slate-800 font-mono text-xs">{selectedJvEntry.ref_no}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block font-bold">تاريخ إنشاء وتوثيق القيد:</span>
                  <strong className="text-slate-800 font-mono text-xs">{selectedJvEntry.date}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block font-bold">الوضعية الحالية:</span>
                  <span className="inline-block bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded text-[10px] font-bold">
                    {selectedJvEntry.status}
                  </span>
                </div>
              </div>

              {/* Accounting details display */}
              <div className="space-y-2">
                <h4 className="font-bold text-slate-700 text-xs">تفاصيل التوجيه والتسوية لدفتر الأستاذ:</h4>
                <div className="border border-slate-200 rounded-xl overflow-hidden">
                  <table className="w-full text-right text-xs">
                    <thead className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200">
                      <tr>
                        <th className="px-4 py-2">رقم الحساب</th>
                        <th className="px-4 py-2">اسم الحساب بالدليل</th>
                        <th className="px-4 py-2 text-left">مدين (Debit)</th>
                        <th className="px-4 py-2 text-left">دائن (Credit)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {selectedJvEntry.description.includes('عجز') ? (
                        <>
                          <tr>
                            <td className="px-4 py-2.5 font-mono text-slate-500">3204008</td>
                            <td className="px-4 py-2.5 font-semibold text-slate-700">حساب مصروف فروقات الجرد (عجز)</td>
                            <td className="px-4 py-2.5 text-left font-mono font-bold text-emerald-700">{selectedJvEntry.value}</td>
                            <td className="px-4 py-2.5 text-left font-mono text-slate-400">0.00 {currencyCode}</td>
                          </tr>
                          <tr>
                            <td className="px-4 py-2.5 font-mono text-slate-500">1104001</td>
                            <td className="px-4 py-2.5 font-semibold text-slate-700">حساب مخزون بضاعة المستودع</td>
                            <td className="px-4 py-2.5 text-left font-mono text-slate-400">0.00 {currencyCode}</td>
                            <td className="px-4 py-2.5 text-left font-mono font-bold text-red-700">{selectedJvEntry.value}</td>
                          </tr>
                        </>
                      ) : (
                        <>
                          <tr>
                            <td className="px-4 py-2.5 font-mono text-slate-500">1104001</td>
                            <td className="px-4 py-2.5 font-semibold text-slate-700">حساب مخزون بضاعة المستودع</td>
                            <td className="px-4 py-2.5 text-left font-mono font-bold text-emerald-700">{selectedJvEntry.value}</td>
                            <td className="px-4 py-2.5 text-left font-mono text-slate-400">0.00 {currencyCode}</td>
                          </tr>
                          <tr>
                            <td className="px-4 py-2.5 font-mono text-slate-500">4102009</td>
                            <td className="px-4 py-2.5 font-semibold text-slate-700">حساب أرباح وفروقات الجرد (زيادة)</td>
                            <td className="px-4 py-2.5 text-left font-mono text-slate-400">0.00 {currencyCode}</td>
                            <td className="px-4 py-2.5 text-left font-mono font-bold text-red-700">{selectedJvEntry.value}</td>
                          </tr>
                        </>
                      )}
                    </tbody>
                    <tfoot className="bg-slate-50 border-t border-slate-200 font-bold">
                      <tr>
                        <td colSpan={2} className="px-4 py-2.5 text-slate-700">المجموع الكلي المتوازن</td>
                        <td className="px-4 py-2.5 text-left font-mono text-emerald-700">{selectedJvEntry.value}</td>
                        <td className="px-4 py-2.5 text-left font-mono text-emerald-700">{selectedJvEntry.value}</td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>

              <div className="space-y-1 bg-slate-50 border border-slate-200 p-3 rounded-xl text-xs text-slate-600">
                <span className="block font-bold text-slate-500">البيان والشرح الكامل:</span>
                <p className="leading-relaxed mt-0.5">{selectedJvEntry.description}</p>
              </div>
            </div>

            <div className="p-4 border-t border-slate-200 flex justify-end bg-slate-50">
              <button
                onClick={() => setSelectedJvEntry(null)}
                className="px-4 py-1.5 bg-slate-200 hover:bg-slate-350 text-slate-700 rounded-xl text-xs font-bold transition"
              >
                إغلاق التفاصيل
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
