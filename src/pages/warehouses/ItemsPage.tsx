import React, { useState } from 'react';
import { 
  Search, Plus, Edit, Trash2, Filter, Download, 
  Printer, Settings, Upload, FileText, Image as ImageIcon, 
  ChevronRight, ChevronLeft, CheckSquare, Layers, MapPin, 
  Grid, DollarSign, Package, AlertTriangle, List, LayoutGrid,
  X, Barcode, Eye, ArrowUpRight, ArrowDownLeft, Check, AlertCircle, RefreshCw
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { Link, useNavigate } from 'react-router-dom';
import { useErp } from '../../contexts/ErpContext';
import { useLanguage } from '../../contexts/LanguageContext';

export function ItemsPage() {
  const { items, deleteItem, stockBalances, stores, stockMovements, categories, editItem, currencySymbol } = useErp();
  const { lang } = useLanguage();
  const navigate = useNavigate();

  // Layout & General States
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');
  const [search, setSearch] = useState('');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  
  // Advanced Filter States
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [stockStatus, setStockStatus] = useState<string>('all'); // 'all' | 'instock' | 'lowstock' | 'out'
  const [itemStatus, setItemStatus] = useState<string>('all'); // 'all' | 'active' | 'suspended'
  
  // Dynamic Column Visibility States
  const [visibleColumns, setVisibleColumns] = useState<string[]>([
    'image', 'code', 'name', 'category', 'itemType', 'unit', 'balance', 'reserved', 'available', 'locations', 'cost', 'price', 'status', 'actions'
  ]);
  
  // Selection States
  const [selectedItemIds, setSelectedItemIds] = useState<string[]>([]);
  
  // Product Drawer State
  const [drawerItemId, setDrawerItemId] = useState<string | null>(null);

  // Column definitions for settings
  const ALL_COLUMNS = [
    { id: 'image', label: 'الصورة' },
    { id: 'code', label: 'كود الصنف' },
    { id: 'name', label: 'اسم الصنف' },
    { id: 'category', label: 'التصنيف' },
    { id: 'itemType', label: 'نوع الصنف' },
    { id: 'unit', label: 'الوحدة' },
    { id: 'balance', label: 'الرصيد الكلي' },
    { id: 'reserved', label: 'محجوز' },
    { id: 'available', label: 'متاح للبيع' },
    { id: 'locations', label: 'مواقع التخزين' },
    { id: 'cost', label: `التكلفة (${currencySymbol})` },
    { id: 'price', label: `السعر (${currencySymbol})` },
    { id: 'status', label: 'الحالة' },
    { id: 'actions', label: 'إجراءات' },
  ];

  // Filtering Logic
  const filteredItems = items.filter(item => {
    // 1. Search query
    const matchesSearch = (() => {
      if (!search.trim() || search.trim() === '*') return true;
      const q = search.toLowerCase();
      return (
        item.name.toLowerCase().includes(q) ||
        item.code.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        (item.barcode && item.barcode.toLowerCase().includes(q))
      );
    })();
    
    // 2. Category filter
    const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
    
    // 3. Stock Level status
    const matchesStockStatus = (() => {
      if (stockStatus === 'all') return true;
      const balance = item.balance || 0;
      const reorder = item.reorderLimit || 10;
      if (stockStatus === 'instock') return balance > reorder;
      if (stockStatus === 'lowstock') return balance > 0 && balance <= reorder;
      if (stockStatus === 'out') return balance === 0;
      return true;
    })();
    
    // 4. Activity status
    const matchesStatus = (() => {
      if (itemStatus === 'all') return true;
      if (itemStatus === 'active') return item.status === 'نشط';
      if (itemStatus === 'suspended') return item.status === 'موقوف';
      return true;
    })();
    
    return matchesSearch && matchesCategory && matchesStockStatus && matchesStatus;
  });

  // KPI calculations
  const totalUniqueItems = items.length;
  const totalStockQty = items.reduce((sum, item) => sum + (item.balance || 0), 0);
  const totalStockValue = items.reduce((sum, item) => sum + ((item.balance || 0) * (item.avgCost || 0)), 0);
  const lowStockCount = items.filter(item => (item.balance || 0) <= (item.reorderLimit || 10)).length;

  // Selection toggles
  const allFilteredChecked = filteredItems.length > 0 && filteredItems.every(item => selectedItemIds.includes(item.id));
  
  const toggleAllFiltered = () => {
    if (allFilteredChecked) {
      setSelectedItemIds(prev => prev.filter(id => !filteredItems.some(item => item.id === id)));
    } else {
      const newIds = filteredItems.map(item => item.id);
      setSelectedItemIds(prev => {
        const set = new Set([...prev, ...newIds]);
        return Array.from(set);
      });
    }
  };

  const toggleItemSelection = (id: string, e: React.MouseEvent) => {
    e.stopPropagation(); // prevent opening drawer when selecting checkbox
    setSelectedItemIds(prev => 
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  // Bulk Actions
  const handleBulkDelete = () => {
    if (confirm(`هل أنت متأكد من حذف ${selectedItemIds.length} من الأصناف المحددة؟`)) {
      let failCount = 0;
      selectedItemIds.forEach(id => {
        const success = deleteItem(id);
        if (!success) failCount++;
      });
      
      if (failCount > 0) {
        alert(`تم حذف بعض الأصناف، وتعذر حذف ${failCount} أصناف لوجود رصيد أو حركات مخزنية مرتبطة بها.`);
      } else {
        alert('تم حذف جميع الأصناف المحددة بنجاح.');
      }
      setSelectedItemIds([]);
    }
  };

  const handleBulkStatusChange = (status: 'نشط' | 'موقوف') => {
    selectedItemIds.forEach(id => {
      editItem(id, { status });
    });
    alert(`تم تغيير حالة ${selectedItemIds.length} صنف إلى (${status}) بنجاح.`);
    setSelectedItemIds([]);
  };

  const handleBulkExport = () => {
    const isAr = lang === 'ar';
    const headers = isAr
      ? ['كود الصنف', 'اسم الصنف', 'التصنيف', 'الوحدة', 'الرصيد', 'التكلفة', 'السعر', 'الحالة']
      : ['Code', 'Name', 'Category', 'Unit', 'Balance', 'Cost', 'Price', 'Status'];
    let csvContent = '\uFEFF';
    csvContent += headers.map(h => `"${h}"`).join(',') + '\n';
    
    items.filter(item => selectedItemIds.includes(item.id)).forEach(item => {
      const row = [
        item.code,
        item.name,
        item.category,
        item.unit,
        item.balance,
        item.avgCost || 0,
        item.sellPrice || 0,
        item.status
      ].map(val => `"${String(val).replace(/"/g, '""')}"`);
      csvContent += row.join(',') + '\n';
    });
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', isAr ? 'تقرير_الاصناف_المحددة.csv' : 'selected_items.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setSelectedItemIds([]);
  };

  const handleBulkPrintLabels = () => {
    alert(`جاري تجهيز طباعة الباركود لـ ${selectedItemIds.length} صنف...`);
    setSelectedItemIds([]);
  };

  const resetFilters = () => {
    setSelectedCategory('all');
    setStockStatus('all');
    setItemStatus('all');
    setSearch('');
  };

  // Selected item detail for side drawer
  const selectedItemForDrawer = items.find(itm => itm.id === drawerItemId);

  // Helper for simulated barcode rendering
  const simulatedBarcodeLines = [1, 2, 1, 3, 1, 2, 4, 1, 2, 1, 3, 2, 1, 2, 1, 3, 1, 2, 4, 1, 2, 1, 3, 2, 1, 2];

  return (
    <div className="space-y-6 relative pb-10">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-start gap-3">
          <Link 
            to="/warehouses"
            className="flex items-center justify-center p-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition border border-slate-300 shadow-sm cursor-pointer"
            title="العودة للمستودعات"
          >
            <ChevronRight className="h-5 w-5 shrink-0" />
          </Link>
          <div>
            <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight font-arabic">الأصناف والمخزون</h1>
            <div className="flex items-center gap-2 mt-2 text-xs font-semibold text-slate-400">
              <span>المخازن</span> 
              <span>/</span> 
              <span>بيانات أساسية</span> 
              <span>/</span> 
              <span className="text-blue-600 font-bold">الأصناف والمخزون</span>
            </div>
          </div>
        </div>
        <div className="flex flex-wrap gap-2.5">
           <Link 
             to="/warehouses/items-map" 
             className="bg-white border border-slate-200 text-slate-700 px-4 py-2.5 rounded-xl font-bold hover:bg-slate-50 hover:border-slate-300 transition shadow-sm flex items-center gap-2 text-xs"
           >
             <Grid className="w-4 h-4 text-blue-600" />
             عرض خريطة الأصناف
           </Link>
           <Link 
             to="/warehouses/items/new" 
             className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl font-bold transition shadow-md shadow-blue-500/20 hover:shadow-blue-500/35 flex items-center gap-2 text-xs active:scale-[0.98]"
           >
             <Plus className="w-4 h-4" /> 
             إضافة صنف جديد
           </Link>
        </div>
      </div>

      {/* Modern KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* KPI 1 */}
        <div className="bg-gradient-to-br from-white to-slate-50/50 p-6 rounded-2xl border border-slate-200/60 shadow-sm hover:shadow-md transition-all duration-300 group flex items-center justify-between hover:-translate-y-0.5">
          <div>
            <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider">إجمالي الأصناف المسجلة</span>
            <span className="text-3xl font-black text-slate-800 mt-2 block tracking-tight">{totalUniqueItems}</span>
            <span className="text-[10px] text-blue-600 font-bold mt-1 block">صنف نشط وغير نشط</span>
          </div>
          <div className="bg-blue-50 text-blue-600 p-4 rounded-2xl group-hover:scale-110 transition-transform duration-300 group-hover:bg-blue-600 group-hover:text-white group-hover:shadow-lg group-hover:shadow-blue-500/20">
            <Package className="w-6 h-6" />
          </div>
        </div>

        {/* KPI 2 */}
        <div className="bg-gradient-to-br from-white to-slate-50/50 p-6 rounded-2xl border border-slate-200/60 shadow-sm hover:shadow-md transition-all duration-300 group flex items-center justify-between hover:-translate-y-0.5">
          <div>
            <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider">إجمالي كمية المخزون</span>
            <span className="text-3xl font-black text-slate-800 mt-2 block tracking-tight">
              {totalStockQty} <span className="text-xs font-semibold text-slate-400">وحدة</span>
            </span>
            <span className="text-[10px] text-indigo-600 font-bold mt-1 block">متوزعة في كافة المستودعات</span>
          </div>
          <div className="bg-indigo-50 text-indigo-600 p-4 rounded-2xl group-hover:scale-110 transition-transform duration-300 group-hover:bg-indigo-600 group-hover:text-white group-hover:shadow-lg group-hover:shadow-indigo-500/20">
            <Layers className="w-6 h-6" />
          </div>
        </div>

        {/* KPI 3 */}
        <div className="bg-gradient-to-br from-white to-slate-50/50 p-6 rounded-2xl border border-slate-200/60 shadow-sm hover:shadow-md transition-all duration-300 group flex items-center justify-between hover:-translate-y-0.5">
          <div>
            <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider">القيمة التقديرية للمخزون</span>
            <span className="text-2xl font-black text-blue-600 mt-2.5 block tracking-tight">
              {totalStockValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} <span className="text-xs font-semibold text-slate-400">{currencySymbol}</span>
            </span>
            <span className="text-[10px] text-emerald-600 font-bold mt-1 block">بحسب متوسط التكلفة الحالية</span>
          </div>
          <div className="bg-emerald-50 text-emerald-600 p-4 rounded-2xl group-hover:scale-110 transition-transform duration-300 group-hover:bg-emerald-600 group-hover:text-white group-hover:shadow-lg group-hover:shadow-emerald-500/20">
            <DollarSign className="w-6 h-6" />
          </div>
        </div>

        {/* KPI 4 */}
        <div className="bg-gradient-to-br from-white to-slate-50/50 p-6 rounded-2xl border border-slate-200/60 shadow-sm hover:shadow-md transition-all duration-300 group flex items-center justify-between hover:-translate-y-0.5">
          <div>
            <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider">أصناف قاربت على النفاد</span>
            <span className={cn("text-3xl font-black mt-2 block tracking-tight", lowStockCount > 0 ? "text-rose-600" : "text-slate-800")}>
              {lowStockCount}
            </span>
            <span className="text-[10px] text-rose-500 font-bold mt-1 block">تحت حد إعادة الطلب المحدد</span>
          </div>
          <div className={cn(
            "p-4 rounded-2xl group-hover:scale-110 transition-transform duration-300",
            lowStockCount > 0 
              ? "bg-rose-50 text-rose-600 animate-pulse group-hover:bg-rose-600 group-hover:text-white group-hover:shadow-lg group-hover:shadow-rose-500/20 group-hover:animate-none" 
              : "bg-slate-50 text-slate-400 group-hover:bg-slate-500 group-hover:text-white"
          )}>
            <AlertTriangle className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Main Content Card */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden flex flex-col">
        
        {/* Dynamic Toolbar */}
        <div className="p-4 border-b border-slate-100 bg-slate-50/40 flex flex-wrap justify-between items-center gap-4">
          <div className="flex items-center gap-2 flex-1 min-w-[280px]">
            {/* Search Input */}
            <div className="relative flex-1 max-w-md">
              <Search className="absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input 
                type="text" 
                placeholder="بحث سريع باسم الصنف، الكود أو الباركود..." 
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full border border-slate-200 rounded-xl pr-10 pl-4 py-2 text-xs font-medium outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 bg-white transition"
              />
              
              {/* Dropdown triggered by wildcard * */}
              {search.trim() === '*' && (
                <div className="absolute right-0 top-full mt-2 w-80 bg-white border border-slate-200 rounded-2xl shadow-xl z-50 max-h-72 overflow-y-auto p-2 space-y-1">
                  <div className="text-[10px] font-bold text-blue-600 bg-blue-50/60 px-3 py-2 rounded-xl flex justify-between items-center mb-1">
                    <span>جميع أصناف النظام ({items.length})</span>
                    <button onClick={() => setSearch('')} className="text-slate-400 hover:text-slate-600 font-bold p-1">✕</button>
                  </div>
                  {items.length === 0 ? (
                    <div className="p-4 text-center text-xs text-slate-400">لا توجد أصناف مسجلة</div>
                  ) : (
                    items.map(item => (
                      <div
                        key={item.id}
                        onClick={() => {
                          setSearch(item.name);
                          setDrawerItemId(item.id);
                        }}
                        className="flex justify-between items-center p-2 rounded-xl hover:bg-slate-50 cursor-pointer text-[11px] transition border border-transparent hover:border-slate-100"
                      >
                        <div className="text-right">
                          <span className="font-bold text-slate-800 block">{item.name}</span>
                          <span className="text-slate-400 font-mono text-[9px] mt-0.5 block">{item.code}</span>
                        </div>
                        <div className="text-left flex flex-col items-end gap-1">
                          <span className="bg-slate-100 text-slate-700 font-bold px-1.5 py-0.5 rounded-lg text-[9px]">
                            {item.balance} {item.unit}
                          </span>
                          <span className="text-[9px] font-bold text-blue-600 font-mono">{(item.sellPrice || 0).toFixed(2)} {currencySymbol}</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>

            {/* Filter Toggle */}
            <button 
              onClick={() => setFiltersOpen(!filtersOpen)}
              className={cn(
                "border px-3 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer active:scale-95",
                filtersOpen 
                  ? "bg-blue-50 border-blue-200 text-blue-600" 
                  : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-slate-300"
              )}
            >
              <Filter className="w-3.5 h-3.5" />
              <span>فلترة متقدمة</span>
            </button>

            {/* Column Selector Toggle */}
            <div className="relative">
              <button 
                onClick={() => setSettingsOpen(!settingsOpen)}
                className={cn(
                  "border p-2 rounded-xl text-xs font-bold transition flex items-center justify-center cursor-pointer active:scale-95 w-9 h-9",
                  settingsOpen 
                    ? "bg-slate-100 border-slate-300 text-slate-800" 
                    : "bg-white border-slate-200 text-slate-500 hover:bg-slate-50"
                )}
                title="تخصيص الأعمدة المعروضة"
              >
                <Settings className="w-4 h-4" />
              </button>
              
              {settingsOpen && (
                <div className="absolute right-0 lg:left-0 lg:right-auto mt-2 w-56 bg-white border border-slate-200 rounded-2xl shadow-xl z-50 p-3 text-right animate-in fade-in slide-in-from-top-2 duration-200">
                  <div className="text-xs font-bold text-slate-500 mb-2 border-b border-slate-100 pb-2 flex justify-between items-center">
                    <span>تحديد الأعمدة المعروضة</span>
                    <button className="text-slate-400 hover:text-slate-600 font-bold text-xs" onClick={() => setSettingsOpen(false)}>✕</button>
                  </div>
                  <div className="space-y-1 max-h-60 overflow-y-auto pr-1">
                    {ALL_COLUMNS.map(col => {
                      const isVisible = visibleColumns.includes(col.id);
                      return (
                        <label key={col.id} className="flex items-center justify-between p-1.5 rounded-lg hover:bg-slate-50 cursor-pointer text-xs transition">
                          <span className="text-slate-700 font-semibold">{col.label}</span>
                          <input
                            type="checkbox"
                            checked={isVisible}
                            onChange={() => {
                              if (isVisible) {
                                if (visibleColumns.length > 1) {
                                  setVisibleColumns(prev => prev.filter(c => c !== col.id));
                                }
                              } else {
                                setVisibleColumns(prev => [...prev, col.id]);
                              }
                            }}
                            className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 w-3.5 h-3.5"
                          />
                        </label>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* View Mode Switcher */}
            <div className="bg-slate-100 p-0.5 rounded-xl flex items-center border border-slate-200/50">
              <button 
                onClick={() => setViewMode('list')}
                className={cn(
                  "p-1.5 rounded-lg transition-all",
                  viewMode === 'list' 
                    ? "bg-white text-blue-600 shadow-sm" 
                    : "text-slate-400 hover:text-slate-600"
                )}
                title="عرض القائمة"
              >
                <List className="w-4 h-4" />
              </button>
              <button 
                onClick={() => setViewMode('grid')}
                className={cn(
                  "p-1.5 rounded-lg transition-all",
                  viewMode === 'grid' 
                    ? "bg-white text-blue-600 shadow-sm" 
                    : "text-slate-400 hover:text-slate-600"
                )}
                title="عرض بطاقات الأصناف"
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
            </div>

            <span className="w-px h-6 bg-slate-200 mx-1"></span>

            {/* Utility exports buttons */}
            <div className="flex items-center gap-1">
              <button 
                onClick={() => {
                  const fileInput = document.createElement('input');
                  fileInput.type = 'file';
                  fileInput.accept = '.csv,.xlsx,.xls';
                  fileInput.onchange = (e: any) => {
                    const file = e.target?.files?.[0];
                    if (file) {
                      alert(`جاري استيراد أصناف من الملف: ${file.name}...`);
                    }
                  };
                  fileInput.click();
                }} 
                className="text-slate-500 hover:text-blue-600 hover:bg-blue-50 p-2 rounded-xl transition cursor-pointer" 
                title="استيراد أصناف من ملف Excel"
              >
                <Upload className="w-4 h-4" />
              </button>
              
              <button 
                onClick={() => {
                  const isAr = lang === 'ar';
                  const headers = isAr
                    ? ['كود الصنف', 'اسم الصنف', 'التصنيف', 'الوحدة', 'الرصيد', 'متوسط التكلفة', 'سعر البيع', 'الباركود', 'الحالة']
                    : ['Code', 'Name', 'Category', 'Unit', 'Balance', 'Avg Cost', 'Sell Price', 'Barcode', 'Status'];
                  let csvContent = '\uFEFF';
                  csvContent += headers.map(h => `"${h}"`).join(',') + '\n';
                  filteredItems.forEach(item => {
                    const row = [
                      item.code,
                      item.name,
                      item.category,
                      item.unit,
                      item.balance,
                      item.avgCost || 0,
                      item.sellPrice || 0,
                      item.barcode || '',
                      item.status
                    ].map(val => `"${String(val).replace(/"/g, '""')}"`);
                    csvContent += row.join(',') + '\n';
                  });
                  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
                  const url = URL.createObjectURL(blob);
                  const link = document.createElement('a');
                  link.href = url;
                  link.setAttribute('download', isAr ? 'تقرير_الاصناف_الكامل.csv' : 'all_items.csv');
                  document.body.appendChild(link);
                  link.click();
                  document.body.removeChild(link);
                }} 
                className="text-slate-500 hover:text-blue-600 hover:bg-blue-50 p-2 rounded-xl transition cursor-pointer" 
                title="تصدير ملف Excel الكامل"
              >
                <FileText className="w-4 h-4" />
              </button>

              <button onClick={() => window.print()} className="text-slate-500 hover:text-blue-600 hover:bg-blue-50 p-2 rounded-xl transition cursor-pointer" title="تصدير كملف PDF للطباعة"><Download className="w-4 h-4" /></button>
              <button onClick={() => window.print()} className="text-slate-500 hover:text-blue-600 hover:bg-blue-50 p-2 rounded-xl transition cursor-pointer" title="طباعة الصفحة"><Printer className="w-4 h-4" /></button>
            </div>
          </div>
        </div>

        {/* Collapsible Advanced Filters Section */}
        {filtersOpen && (
          <div className="p-4 bg-slate-50 border-b border-slate-100 grid grid-cols-1 sm:grid-cols-3 gap-4 animate-in slide-in-from-top-2 duration-300">
            {/* Category Filter */}
            <div className="space-y-1.5 text-right">
              <label className="text-xs font-bold text-slate-500">التصنيف الرئيسي</label>
              <select 
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-100 bg-white"
              >
                <option value="all">كل التصنيفات</option>
                {categories.map(cat => (
                  <option key={cat.id} value={cat.name}>{cat.name}</option>
                ))}
              </select>
            </div>

            {/* Stock Level Filter */}
            <div className="space-y-1.5 text-right">
              <label className="text-xs font-bold text-slate-500">حالة المخزون</label>
              <select 
                value={stockStatus}
                onChange={(e) => setStockStatus(e.target.value)}
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-100 bg-white"
              >
                <option value="all">الكل (الأرصدة)</option>
                <option value="instock">متوفر بكثرة (أعلى من حد الطلب)</option>
                <option value="lowstock">مخزون حرج (مساوٍ أو أقل من حد الطلب)</option>
                <option value="out">نفذ المخزون (رصيد صفري)</option>
              </select>
            </div>

            {/* Activity Status Filter */}
            <div className="space-y-1.5 text-right">
              <label className="text-xs font-bold text-slate-500">حالة الصنف</label>
              <select 
                value={itemStatus}
                onChange={(e) => setItemStatus(e.target.value)}
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-100 bg-white"
              >
                <option value="all">كل الحالات</option>
                <option value="active">الأصناف النشطة</option>
                <option value="suspended">الأصناف الموقوفة</option>
              </select>
            </div>
            
            {/* Reset Button */}
            <div className="sm:col-span-3 flex justify-end">
              <button 
                onClick={resetFilters}
                className="text-[11px] font-bold text-red-500 hover:text-red-700 hover:underline flex items-center gap-1 cursor-pointer"
              >
                <RefreshCw className="w-3 h-3" />
                إعادة ضبط عوامل التصفية
              </button>
            </div>
          </div>
        )}

        {/* View Layout Switch Rendering */}
        {filteredItems.length === 0 ? (
          /* Empty State */
          <div className="p-16 text-center flex flex-col items-center justify-center">
            <div className="w-16 h-16 rounded-full bg-slate-50 flex items-center justify-center border border-slate-100 mb-4 text-slate-400">
              <Package className="w-8 h-8 opacity-60" />
            </div>
            <h3 className="text-sm font-bold text-slate-700">لم نجد أي أصناف مطابقة</h3>
            <p className="text-xs text-slate-400 mt-1 max-w-sm">لم يعثر البحث أو الفلاتر المحددة على نتائج. يرجى تعديل البحث أو الضغط على زر إعادة التعيين.</p>
            <div className="mt-4 flex gap-2">
              <button onClick={resetFilters} className="bg-slate-100 text-slate-700 px-4 py-2 rounded-xl text-xs font-bold hover:bg-slate-200 transition">إلغاء التصفية</button>
              <Link to="/warehouses/items/new" className="bg-blue-600 text-white px-4 py-2 rounded-xl text-xs font-bold hover:bg-blue-700 transition">إضافة صنف جديد</Link>
            </div>
          </div>
        ) : viewMode === 'list' ? (
          /* High Fidelity List/Table View */
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-right whitespace-nowrap">
              <thead className="bg-slate-50/70 border-b border-slate-200/60 text-slate-500 font-bold uppercase tracking-wider">
                <tr>
                  <th className="px-4 py-3.5 w-10 text-center select-none">
                    <input 
                      type="checkbox" 
                      checked={allFilteredChecked}
                      onChange={toggleAllFiltered}
                      className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 w-3.5 h-3.5 cursor-pointer" 
                    />
                  </th>
                  {visibleColumns.includes('image') && <th className="px-4 py-3.5">الصورة</th>}
                  {visibleColumns.includes('code') && <th className="px-4 py-3.5">كود الصنف</th>}
                  {visibleColumns.includes('name') && <th className="px-4 py-3.5">اسم الصنف</th>}
                  {visibleColumns.includes('category') && <th className="px-4 py-3.5">التصنيف</th>}
                  {visibleColumns.includes('itemType') && <th className="px-4 py-3.5 text-center">نوع الصنف</th>}
                  {visibleColumns.includes('unit') && <th className="px-4 py-3.5 text-center">الوحدة</th>}
                  {visibleColumns.includes('balance') && <th className="px-4 py-3.5 text-center">الرصيد الكلي</th>}
                  {visibleColumns.includes('reserved') && <th className="px-4 py-3.5 text-center text-amber-600">محجوز</th>}
                  {visibleColumns.includes('available') && <th className="px-4 py-3.5 text-center text-emerald-600">متاح للبيع</th>}
                  {visibleColumns.includes('locations') && <th className="px-4 py-3.5 text-center">مواقع التخزين</th>}
                  {visibleColumns.includes('cost') && <th className="px-4 py-3.5 text-left">التكلفة ({currencySymbol})</th>}
                  {visibleColumns.includes('price') && <th className="px-4 py-3.5 text-left">سعر البيع ({currencySymbol})</th>}
                  {visibleColumns.includes('status') && <th className="px-4 py-3.5 text-center">الحالة</th>}
                  {visibleColumns.includes('actions') && <th className="px-4 py-3.5 text-center">إجراءات</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredItems.map(item => {
                  const isChecked = selectedItemIds.includes(item.id);
                  const isCriticalStock = (item.balance || 0) <= (item.reorderLimit || 10);
                  
                  return (
                    <tr 
                      key={item.id} 
                      onClick={() => setDrawerItemId(item.id)}
                      className={cn(
                        "hover:bg-blue-50/20 transition-colors cursor-pointer group",
                        isChecked ? "bg-blue-50/10" : ""
                      )}
                    >
                      <td className="px-4 py-3.5 text-center" onClick={(e) => e.stopPropagation()}>
                        <input 
                          type="checkbox" 
                          checked={isChecked}
                          onChange={(e) => toggleItemSelection(item.id, e as any)}
                          className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 w-3.5 h-3.5 cursor-pointer" 
                        />
                      </td>
                      
                      {visibleColumns.includes('image') && (
                        <td className="px-4 py-3">
                          <div className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-200/60 flex items-center justify-center text-slate-400 group-hover:bg-white transition-all shadow-inner overflow-hidden">
                            {item.image ? (
                              <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                            ) : (
                              <ImageIcon className="w-4.5 h-4.5 opacity-60" />
                            )}
                          </div>
                        </td>
                      )}
                      
                      {visibleColumns.includes('code') && (
                        <td className="px-4 py-3 font-mono text-xs font-bold text-slate-700">
                          {item.code}
                        </td>
                      )}
                      
                      {visibleColumns.includes('name') && (
                        <td className="px-4 py-3 font-bold text-slate-800 hover:text-blue-600 transition">
                          {item.name}
                        </td>
                      )}
                      
                      {visibleColumns.includes('category') && (
                        <td className="px-4 py-3">
                          <span className="bg-slate-100 text-slate-600 font-bold px-2 py-0.5 rounded-lg text-[10px]">
                            {item.category}
                          </span>
                        </td>
                      )}
                      
                      {visibleColumns.includes('itemType') && (
                        <td className="px-4 py-3 text-center">
                          <span className="bg-blue-50 text-blue-800 border border-blue-100/50 px-2 py-0.5 rounded-lg text-[10px] font-bold">
                            {item.itemType || 'منتج'}
                          </span>
                        </td>
                      )}
                      
                      {visibleColumns.includes('unit') && (
                        <td className="px-4 py-3 text-center text-slate-600 font-medium">{item.unit}</td>
                      )}
                      
                      {visibleColumns.includes('balance') && (
                        <td className="px-4 py-3 text-center">
                          <span className={cn(
                            "font-bold text-sm",
                            isCriticalStock ? "text-rose-600" : "text-slate-800"
                          )}>
                            {item.balance}
                          </span>
                        </td>
                      )}
                      
                      {visibleColumns.includes('reserved') && (
                        <td className="px-4 py-3 text-center text-amber-600 font-bold">
                          {item.reserved || 0}
                        </td>
                      )}
                      
                      {visibleColumns.includes('available') && (
                        <td className={cn(
                          "px-4 py-3 text-center font-extrabold bg-slate-50/30",
                          item.available > 0 ? "text-emerald-600" : "text-rose-500"
                        )}>
                          {item.available}
                        </td>
                      )}
                      
                      {visibleColumns.includes('locations') && (
                        <td className="px-4 py-3 text-center" onClick={(e) => e.stopPropagation()}>
                          {item.locations && item.locations.length > 0 ? (
                            <div className="flex flex-wrap gap-1 justify-center max-w-[170px] mx-auto">
                              {item.locations.map((loc, idx) => (
                                <Link 
                                  key={idx}
                                  to={`/warehouses/items-map?storeId=${loc.storeId}&zone=${loc.zone}`}
                                  className="bg-blue-50/50 text-blue-700 border border-blue-100/40 hover:border-blue-300 hover:bg-blue-100/80 px-2 py-0.5 rounded-lg text-[9px] font-bold transition flex items-center gap-0.5"
                                  title="عرض على خريطة التخزين"
                                >
                                  <MapPin className="w-2.5 h-2.5 text-blue-600" />
                                  <span>{loc.zone}-R{loc.shelf}-B{loc.bin}</span>
                                </Link>
                              ))}
                            </div>
                          ) : (
                            <span className="text-slate-400 text-[10px] font-semibold">بلا موقع</span>
                          )}
                        </td>
                      )}
                      
                      {visibleColumns.includes('cost') && (
                        <td className="px-4 py-3 text-left font-mono font-medium text-slate-500" dir="ltr">
                          {(item.avgCost || 0).toFixed(2)}
                        </td>
                      )}
                      
                      {visibleColumns.includes('price') && (
                        <td className="px-4 py-3 text-left font-mono font-bold text-blue-600" dir="ltr">
                          {(item.sellPrice || 0).toFixed(2)}
                        </td>
                      )}
                      
                      {visibleColumns.includes('status') && (
                        <td className="px-4 py-3 text-center">
                          <span className={cn(
                            "px-2 py-0.5 text-[10px] rounded-lg font-bold border", 
                            item.status === 'نشط' 
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-100' 
                              : 'bg-rose-50 text-rose-700 border-rose-100'
                          )}>
                            {item.status}
                          </span>
                        </td>
                      )}
                      
                      {visibleColumns.includes('actions') && (
                        <td className="px-4 py-3 text-center" onClick={(e) => e.stopPropagation()}>
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              onClick={() => setDrawerItemId(item.id)}
                              className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition"
                              title="عرض التفاصيل"
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </button>
                            <Link 
                              to={`/warehouses/items/new?edit=${item.id}`} 
                              className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition" 
                              title="تعديل صنف"
                            >
                              <Edit className="w-3.5 h-3.5" />
                            </Link>
                            <button 
                              onClick={() => {
                                if (confirm('هل أنت متأكد من حذف هذا الصنف؟')) {
                                  const success = deleteItem(item.id);
                                  if (!success) {
                                    alert('لا يمكن حذف الصنف لوجود رصيد أو حركات مخزنية مرتبطة به.');
                                  }
                                }
                              }}
                              className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition" 
                              title="حذف"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          /* Grid View - Product Cards */
          <div className="p-5 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {filteredItems.map(item => {
              const isChecked = selectedItemIds.includes(item.id);
              const isCriticalStock = (item.balance || 0) <= (item.reorderLimit || 10);
              
              // Calculate percent of available stock
              const total = item.balance || 0;
              const avail = item.available || 0;
              const progressWidth = total > 0 ? Math.max(0, Math.min(100, (avail / total) * 100)) : 0;
              
              return (
                <div
                  key={item.id}
                  onClick={() => setDrawerItemId(item.id)}
                  className={cn(
                    "border rounded-2xl p-5 hover:shadow-lg transition-all duration-300 cursor-pointer flex flex-col justify-between relative group hover:border-blue-400/50 bg-white",
                    isChecked ? "border-blue-500 bg-blue-50/5 ring-2 ring-blue-100" : "border-slate-200/80"
                  )}
                >
                  {/* Row Checkbox Overlay */}
                  <div 
                    className="absolute top-4 right-4 z-10"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <input 
                      type="checkbox" 
                      checked={isChecked}
                      onChange={(e) => toggleItemSelection(item.id, e as any)}
                      className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 w-3.5 h-3.5 cursor-pointer shadow-sm"
                    />
                  </div>

                  <div>
                    {/* Visual Thumbnail */}
                    <div className="w-full h-32 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center mb-4 text-slate-400 shadow-inner group-hover:bg-slate-100/50 transition-colors overflow-hidden">
                      {item.image ? (
                        <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                      ) : (
                        <div className="flex flex-col items-center justify-center gap-2">
                          <ImageIcon className="w-7 h-7 opacity-50 text-slate-400" />
                          <span className="text-[10px] font-bold text-slate-400 tracking-wider font-mono">{item.code}</span>
                        </div>
                      )}
                    </div>

                    {/* Metadata tags */}
                    <div className="flex items-center gap-1.5 mb-2 flex-wrap">
                      <span className="bg-slate-100 text-slate-600 font-bold px-2 py-0.5 rounded-lg text-[9px]">
                        {item.category}
                      </span>
                      <span className="bg-blue-50 text-blue-700 font-bold px-2 py-0.5 rounded-lg text-[9px]">
                        {item.unit}
                      </span>
                    </div>

                    {/* Name */}
                    <h3 className="font-bold text-slate-800 text-sm group-hover:text-blue-600 transition leading-tight mb-2">
                      {item.name}
                    </h3>
                  </div>

                  <div className="mt-4 space-y-3">
                    {/* Stock level indicators */}
                    <div className="space-y-1.5">
                      <div className="flex justify-between items-center text-[10px]">
                        <span className="text-slate-400 font-bold">الرصيد المتاح للبيع:</span>
                        <span className={cn(
                          "font-black text-xs",
                          avail === 0 ? "text-rose-500" : isCriticalStock ? "text-rose-500" : "text-slate-700"
                        )}>
                          {avail} / {total}
                        </span>
                      </div>
                      
                      {/* Mini progress bar */}
                      <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                        <div 
                          className={cn(
                            "h-full rounded-full transition-all duration-500",
                            avail === 0 
                              ? "bg-rose-500" 
                              : isCriticalStock 
                                ? "bg-rose-500" 
                                : "bg-emerald-500"
                          )}
                          style={{ width: `${progressWidth}%` }}
                        />
                      </div>
                    </div>

                    {/* Pricing */}
                    <div className="flex justify-between items-end border-t border-slate-100 pt-3">
                      <div>
                        <span className="block text-[9px] font-bold text-slate-400">التكلفة المتوسطة</span>
                        <span className="font-mono text-[11px] font-bold text-slate-500">{(item.avgCost || 0).toFixed(2)} {currencySymbol}</span>
                      </div>
                      <div className="text-left">
                        <span className="block text-[9px] font-bold text-slate-400">سعر البيع النهائي</span>
                        <span className="font-mono text-sm font-black text-blue-600">{(item.sellPrice || 0).toFixed(2)} {currencySymbol}</span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Footer Pagination */}
        <div className="p-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400 bg-slate-50/40 font-semibold">
          <div>عرض {filteredItems.length} من أصل {items.length} أصناف مسجلة</div>
          <div className="flex gap-1.5 select-none">
            <button className="px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-slate-400 hover:bg-slate-100 transition"><ChevronRight className="w-3.5 h-3.5" /></button>
            <button className="px-3 py-1.5 bg-blue-600 text-white border border-blue-600 rounded-lg font-bold text-[10px] shadow-sm">1</button>
            <button className="px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-slate-400 hover:bg-slate-100 transition"><ChevronLeft className="w-3.5 h-3.5" /></button>
          </div>
        </div>
      </div>

      {/* Floating Bulk Actions Bar */}
      {selectedItemIds.length > 0 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-slate-900/95 backdrop-blur text-white shadow-2xl rounded-2xl px-5 py-3.5 flex items-center gap-5 border border-slate-800 animate-in fade-in slide-in-from-bottom-5 duration-300">
          <div className="flex items-center gap-2 border-l border-slate-800 pl-4 rtl:border-l-0 rtl:border-r rtl:border-slate-800 rtl:pl-0 rtl:pr-4">
            <span className="w-5 h-5 rounded-full bg-blue-600 text-[10px] font-bold flex items-center justify-center text-white">{selectedItemIds.length}</span>
            <span className="text-xs font-bold text-slate-300">صنفاً محدداً</span>
          </div>

          <div className="flex items-center gap-2">
            <button 
              onClick={handleBulkExport}
              className="bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white px-3 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5 text-blue-400" />
              <span>تصدير Excel</span>
            </button>
            
            <button 
              onClick={handleBulkPrintLabels}
              className="bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white px-3 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5 text-indigo-400" />
              <span>طباعة ملصقات</span>
            </button>

            <button 
              onClick={() => handleBulkStatusChange('نشط')}
              className="bg-slate-800 hover:bg-emerald-900/50 hover:text-emerald-400 text-slate-200 px-3 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
            >
              <Check className="w-3.5 h-3.5 text-emerald-400" />
              <span>تنشيط</span>
            </button>

            <button 
              onClick={() => handleBulkStatusChange('موقوف')}
              className="bg-slate-800 hover:bg-rose-950/60 hover:text-rose-400 text-slate-200 px-3 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
            >
              <X className="w-3.5 h-3.5 text-rose-400" />
              <span>إيقاف</span>
            </button>

            <button 
              onClick={handleBulkDelete}
              className="bg-rose-600 hover:bg-rose-700 text-white px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-lg shadow-rose-500/20"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>حذف مجمع</span>
            </button>
          </div>

          <button 
            onClick={() => setSelectedItemIds([])}
            className="text-slate-400 hover:text-white transition p-1.5 font-bold border-r border-slate-800 pr-3 rtl:border-r-0 rtl:border-l rtl:pl-3"
            title="إلغاء التحديد"
          >
            ✕
          </button>
        </div>
      )}

      {/* Side Slide-Over Drawer for Item Details */}
      {drawerItemId && selectedItemForDrawer && (
        <>
          {/* Backdrop overlay */}
          <div 
            onClick={() => setDrawerItemId(null)}
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-40 transition-opacity duration-300 animate-in fade-in"
          />

          {/* Drawer Panel - slides from Left to match RTL layout side */}
          <div className="fixed inset-y-0 left-0 w-full sm:w-[480px] bg-white shadow-2xl z-50 flex flex-col border-r border-slate-100 animate-in slide-in-from-left duration-300 text-right">
            
            {/* Drawer Header */}
            <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <div>
                <span className={cn(
                  "px-2 py-0.5 text-[9px] rounded-lg font-bold border block w-fit mb-1.5",
                  selectedItemForDrawer.status === 'نشط' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'bg-rose-50 text-rose-700 border-rose-100'
                )}>
                  {selectedItemForDrawer.status}
                </span>
                <h2 className="text-lg font-bold text-slate-800">{selectedItemForDrawer.name}</h2>
                <span className="text-[10px] font-bold text-slate-400 font-mono tracking-wide mt-0.5 block">{selectedItemForDrawer.code}</span>
              </div>
              <button 
                onClick={() => setDrawerItemId(null)}
                className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Drawer Body - Scrollable */}
            <div className="flex-1 overflow-y-auto p-5 space-y-6">
              
              {/* Image & Barcode Section */}
              <div className="grid grid-cols-2 gap-4">
                <div className="h-32 border border-slate-200/70 rounded-2xl flex items-center justify-center text-slate-400 bg-slate-50 overflow-hidden shadow-inner">
                  {selectedItemForDrawer.image ? (
                    <img src={selectedItemForDrawer.image} alt={selectedItemForDrawer.name} className="w-full h-full object-cover" />
                  ) : (
                    <ImageIcon className="w-7 h-7 opacity-50" />
                  )}
                </div>
                {/* Simulated Barcode */}
                <div className="h-32 border border-slate-200/70 rounded-2xl bg-white p-3 flex flex-col justify-between shadow-sm">
                  <span className="text-[9px] font-bold text-slate-400 block border-b border-slate-50 pb-1">الرمز الشريطي (Barcode)</span>
                  <div className="flex flex-col items-center">
                    <div className="flex items-end justify-center h-10 w-full overflow-hidden gap-[1.5px]">
                      {simulatedBarcodeLines.map((thickness, index) => (
                        <div
                          key={index}
                          className="bg-slate-800 rounded-sm"
                          style={{
                            width: `${thickness}px`,
                            height: index % 4 === 0 ? '100%' : '80%'
                          }}
                        />
                      ))}
                    </div>
                    <span className="text-[10px] font-bold font-mono text-slate-500 mt-1">{selectedItemForDrawer.barcode || 'لا يوجد'}</span>
                  </div>
                </div>
              </div>

              {/* General Metadata Card */}
              <div className="bg-slate-50/50 border border-slate-200/60 rounded-2xl p-4 space-y-3">
                <h3 className="text-xs font-extrabold text-slate-500 border-b border-slate-100 pb-2">تفاصيل الصنف الأساسية</h3>
                
                <div className="grid grid-cols-2 gap-y-3 gap-x-2 text-xs">
                  <div>
                    <span className="block text-[10px] text-slate-400 font-bold">التصنيف</span>
                    <span className="font-bold text-slate-700">{selectedItemForDrawer.category}</span>
                  </div>
                  <div>
                    <span className="block text-[10px] text-slate-400 font-bold">الوحدة</span>
                    <span className="font-bold text-slate-700">{selectedItemForDrawer.unit}</span>
                  </div>
                  <div>
                    <span className="block text-[10px] text-slate-400 font-bold">العلامة التجارية</span>
                    <span className="font-bold text-slate-700">{selectedItemForDrawer.brand || 'غير محددة'}</span>
                  </div>
                  <div>
                    <span className="block text-[10px] text-slate-400 font-bold">نوع الصنف</span>
                    <span className="font-bold text-slate-700">{selectedItemForDrawer.itemType || 'منتج'}</span>
                  </div>
                  <div>
                    <span className="block text-[10px] text-slate-400 font-bold">التكلفة (متوسط)</span>
                    <span className="font-mono font-bold text-slate-700">{(selectedItemForDrawer.avgCost || 0).toFixed(2)} {currencySymbol}</span>
                  </div>
                  <div>
                    <span className="block text-[10px] text-slate-400 font-bold">سعر البيع النهائي</span>
                    <span className="font-mono font-bold text-blue-600">{(selectedItemForDrawer.sellPrice || 0).toFixed(2)} {currencySymbol}</span>
                  </div>
                  {selectedItemForDrawer.reorderLimit !== undefined && (
                    <div className="col-span-2 border-t border-slate-100 pt-2.5 mt-1">
                      <span className="block text-[10px] text-slate-400 font-bold">حد إعادة الطلب المخزني</span>
                      <span className="font-bold text-slate-700">{selectedItemForDrawer.reorderLimit} وحدة</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Warehouse Stock distribution */}
              <div className="space-y-3">
                <h3 className="text-xs font-extrabold text-slate-500 border-b border-slate-100 pb-2">توزيع الكميات في المخازن</h3>
                
                <div className="space-y-3">
                  {stores.map(store => {
                    const balanceEntry = stockBalances.find(b => b.itemId === selectedItemForDrawer.id && b.storeId === store.id);
                    const bal = balanceEntry ? balanceEntry.balance : 0;
                    const res = balanceEntry ? balanceEntry.reserved : 0;
                    const avail = bal - res;

                    // Calculate available percentage width for progress
                    const pct = bal > 0 ? Math.max(0, Math.min(100, (avail / bal) * 100)) : 0;

                    return (
                      <div key={store.id} className="border border-slate-100 rounded-xl p-3 bg-white space-y-2">
                        <div className="flex justify-between items-center text-xs">
                          <span className="font-bold text-slate-700">{store.name}</span>
                          <span className="font-mono font-bold text-slate-500">
                            الرصيد: <span className="text-slate-800 font-black">{bal}</span> | متاح: <span className="text-emerald-600 font-black">{avail}</span>
                          </span>
                        </div>
                        
                        {bal > 0 ? (
                          <div className="space-y-1">
                            <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden flex">
                              <div 
                                className="bg-emerald-500 h-full rounded-r-full"
                                style={{ width: `${pct}%` }}
                                title="متاح"
                              />
                              <div 
                                className="bg-amber-500 h-full rounded-l-full"
                                style={{ width: `${100 - pct}%` }}
                                title="محجوز"
                              />
                            </div>
                            {res > 0 && (
                              <div className="text-[9px] text-amber-600 font-semibold text-left">
                                يوجد {res} وحدة محجوزة لمعاملات معلقة
                              </div>
                            )}
                          </div>
                        ) : (
                          <div className="text-[10px] text-slate-400 font-medium">رصيد مخزني صفري في هذا المخزن</div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Chronological Stock movements */}
              <div className="space-y-3">
                <h3 className="text-xs font-extrabold text-slate-500 border-b border-slate-100 pb-2">آخر 5 حركات مخزنية</h3>
                
                {stockMovements.filter(m => m.itemId === selectedItemForDrawer.id).length === 0 ? (
                  <div className="text-center p-6 bg-slate-50 border border-slate-100 rounded-2xl text-[11px] text-slate-400">
                    لا توجد أي حركات مخزنية مسجلة لهذا الصنف حتى الآن.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {stockMovements
                      .filter(m => m.itemId === selectedItemForDrawer.id)
                      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                      .slice(0, 5)
                      .map(mov => {
                        const isAdd = mov.type === 'IN' || mov.type === 'TRANSFER_IN';
                        
                        // Translate type
                        const getTypeText = () => {
                          if (mov.type === 'IN') return 'وارد مخزني (+)';
                          if (mov.type === 'OUT') return 'صرف بضاعة (-)';
                          if (mov.type === 'TRANSFER_IN') return 'تحويل وارد (+)';
                          if (mov.type === 'TRANSFER_OUT') return 'تحويل صادر (-)';
                          return mov.type;
                        };

                        const matchingStore = stores.find(s => s.id === mov.storeId);

                        return (
                          <div key={mov.id} className="border-r-2 border-slate-200 hover:border-blue-500 pr-3 py-1.5 transition flex justify-between items-start text-[11px] bg-slate-50/30 rounded-l-lg hover:bg-slate-50/80">
                            <div>
                              <div className="flex items-center gap-1.5">
                                {isAdd ? (
                                  <ArrowUpRight className="w-3 h-3 text-emerald-500" />
                                ) : (
                                  <ArrowDownLeft className="w-3 h-3 text-rose-500" />
                                )}
                                <span className={cn("font-bold", isAdd ? "text-emerald-700" : "text-rose-700")}>
                                  {getTypeText()}
                                </span>
                                <span className="text-slate-400 font-mono text-[9px]">({mov.reference})</span>
                              </div>
                              <div className="text-slate-500 mt-0.5">
                                المستودع: {matchingStore ? matchingStore.name : 'غير معروف'}
                              </div>
                              <div className="text-slate-400 text-[9px] mt-0.5">
                                {mov.date} {mov.user && `| بواسطة ${mov.user}`}
                              </div>
                            </div>
                            <span className={cn(
                              "font-mono font-bold text-xs px-2 py-0.5 rounded-lg",
                              isAdd ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"
                            )}>
                              {isAdd ? '+' : '-'}{mov.qty}
                            </span>
                          </div>
                        );
                      })
                    }
                  </div>
                )}
              </div>

            </div>

            {/* Drawer Footer Actions */}
            <div className="p-4 border-t border-slate-100 bg-slate-50/50 flex gap-2 justify-end">
              <button 
                onClick={() => setDrawerItemId(null)}
                className="bg-white border border-slate-200 text-slate-700 px-4 py-2 rounded-xl text-xs font-bold hover:bg-slate-100 transition cursor-pointer"
              >
                إغلاق
              </button>
              
              <Link 
                to={`/warehouses/items/new?edit=${selectedItemForDrawer.id}`}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1 cursor-pointer"
              >
                <Edit className="w-3.5 h-3.5" />
                تعديل بيانات الصنف
              </Link>
            </div>

          </div>
        </>
      )}
    </div>
  );
}
