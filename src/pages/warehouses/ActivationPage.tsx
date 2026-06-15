import React, { useState } from 'react';
import { 
  CheckCircle, AlertTriangle, Eye, EyeOff, Search, Sparkles, Save, 
  MapPin, Printer, Download, Warehouse, RefreshCw, Layers, CheckSquare, XSquare, Square, ChevronRight
} from 'lucide-react';
import { useErp, Item } from '../../contexts/ErpContext';
import { cn } from '../../lib/utils';
import { Link } from 'react-router-dom';

export function ActivationPage() {
  const { 
    items, 
    stores, 
    stockBalances, 
    editItem,
    currencySymbol
  } = useErp();

  // Filter states
  const [selectedStoreId, setSelectedStoreId] = useState(stores[0]?.id || '1');
  const [selectedZone, setSelectedZone] = useState('A');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'suspended'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // 2D grid dimensions
  const shelves = [1, 2, 3, 4];
  const bins = [1, 2, 3, 4, 5, 6];

  // Helper: check if item is in selected store/zone
  const getItemLocationInfo = (item: Item) => {
    return item.locations?.find(loc => loc.storeId === selectedStoreId);
  };

  // Helper: get balance in selected store
  const getBalanceInStore = (itemId: string) => {
    const balObj = stockBalances.find(b => b.itemId === itemId && b.storeId === selectedStoreId);
    return balObj ? balObj.balance : 0;
  };

  // Toggle single item status
  const handleToggleStatus = (item: Item) => {
    const newStatus = item.status === 'نشط' ? 'موقوف' : 'نشط';
    editItem(item.id, { status: newStatus });
  };

  // Get items matching active filters (for list)
  const filteredItems = items.filter(itm => {
    const loc = getItemLocationInfo(itm);
    
    // Filter by store location (only show items that have coordinates in selectedStoreId or show all if none,
    // wait, to make it clean, let's show items that have coordinates in this store, or show all items if we want,
    // let's filter: if it has locations in this store, or if we filter by Zone).
    const matchesStore = itm.locations?.some(l => l.storeId === selectedStoreId) || false;
    
    // If a zone is selected, check if item has coordinates in this zone
    const matchesZone = itm.locations?.some(l => l.storeId === selectedStoreId && l.zone === selectedZone) || false;

    // Filter by Status
    const matchesStatus = 
      statusFilter === 'all' || 
      (statusFilter === 'active' && itm.status === 'نشط') ||
      (statusFilter === 'suspended' && itm.status === 'موقوف');

    // Search query
    const query = searchQuery.toLowerCase();
    const matchesSearch = 
      itm.name.toLowerCase().includes(query) || 
      itm.code.toLowerCase().includes(query) ||
      (itm.category && itm.category.toLowerCase().includes(query));

    return matchesStore && matchesZone && matchesStatus && matchesSearch;
  });

  // Helper: find item by coordinate
  const getItemAtCoordinate = (shelf: number, bin: number) => {
    return items.find(itm => 
      itm.locations?.some(loc => 
        loc.storeId === selectedStoreId && 
        loc.zone === selectedZone && 
        loc.shelf === String(shelf) && 
        loc.bin === String(bin)
      )
    );
  };

  // KPI Calculations
  const totalItems = items.length;
  const activeCount = items.filter(i => i.status === 'نشط').length;
  const suspendedCount = items.filter(i => i.status === 'موقوف').length;
  const suspendedStockValue = items
    .filter(i => i.status === 'موقوف')
    .reduce((sum, i) => sum + (i.balance * i.avgCost), 0);

  return (
    <div className="space-y-6">
      {/* Header */}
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
            <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-3">
              <CheckCircle className="w-7 h-7 text-[#0d6efd]" />
              تنشيط وتجميد الأصناف
            </h1>
            <div className="flex items-center gap-2 mt-2 text-sm text-slate-500">
              <span>المخازن</span> / <span>الضبط</span> / <span className="font-medium text-slate-700">تنشيط الأصناف</span>
            </div>
          </div>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="block text-xs font-semibold text-slate-400">إجمالي الأصناف المسجلة</span>
            <span className="text-2xl font-bold text-slate-800 mt-1">{totalItems}</span>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl text-slate-500">
            <Layers className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="block text-xs font-semibold text-slate-400">أصناف نشطة (متاحة للعمليات)</span>
            <span className="text-2xl font-bold text-emerald-700 mt-1">{activeCount}</span>
          </div>
          <div className="bg-emerald-50 p-3 rounded-xl text-emerald-600">
            <CheckSquare className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="block text-xs font-semibold text-slate-400">أصناف موقوفة (مجمدة)</span>
            <span className="text-2xl font-bold text-amber-600 mt-1">{suspendedCount}</span>
          </div>
          <div className="bg-amber-50 p-3 rounded-xl text-amber-600">
            <XSquare className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="block text-xs font-semibold text-slate-400">قيمة مخزون الأصناف المجمدة</span>
            <span className="text-2xl font-bold text-slate-700 mt-1">
              {suspendedStockValue.toLocaleString()} <span className="text-xs font-normal text-slate-400">{currencySymbol}</span>
            </span>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl text-slate-400">
            <Warehouse className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Grid panels */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Right side: Items list and status changer */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            {/* Filters Bar */}
            <div className="p-4 border-b border-slate-200 bg-slate-50/50 flex flex-wrap justify-between items-center gap-3">
              <div className="flex flex-wrap items-center gap-2">
                {/* Search */}
                <div className="relative w-48">
                  <Search className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                  <input
                    type="text"
                    placeholder="بحث سريع..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pr-8 pl-3 py-1 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 text-xs bg-white"
                  />
                </div>

                {/* Status selector */}
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as any)}
                  className="border border-slate-300 rounded-lg px-2 py-1 text-xs outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                >
                  <option value="all">كل الحالات</option>
                  <option value="active">الأصناف النشطة فقط</option>
                  <option value="suspended">الأصناف الموقوفة فقط</option>
                </select>
              </div>

              <div className="flex gap-1">
                <button onClick={() => window.print()} className="text-slate-500 hover:text-blue-600 p-2 hover:bg-slate-100 rounded-lg transition" title="طباعة"><Printer className="w-4 h-4" /></button>
                <button className="text-slate-500 hover:text-blue-600 p-2 hover:bg-slate-100 rounded-lg transition" title="تصدير Excel"><Download className="w-4 h-4" /></button>
              </div>
            </div>

            {/* List Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-right text-sm whitespace-nowrap">
                <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
                  <tr>
                    <th className="px-5 py-3">الصنف</th>
                    <th className="px-5 py-3">التصنيف</th>
                    <th className="px-5 py-3 text-center">الموقع بالمنطقة</th>
                    <th className="px-5 py-3 text-center">الرصيد بالمستودع</th>
                    <th className="px-5 py-3 text-center">حالة النشاط</th>
                    <th className="px-5 py-3 text-center w-24">إجراء</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredItems.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-5 py-8 text-center text-slate-400 text-xs">
                        لا توجد أصناف تطابق معايير الفرز.
                      </td>
                    </tr>
                  ) : (
                    filteredItems.map(itm => {
                      const balance = getBalanceInStore(itm.id);
                      const locInfo = itm.locations?.filter(l => l.storeId === selectedStoreId);

                      return (
                        <tr key={itm.id} className="hover:bg-slate-50/50 transition-colors">
                          <td className="px-5 py-3">
                            <span className="font-bold text-slate-800 block text-xs">{itm.name}</span>
                            <span className="font-mono text-[9px] text-slate-400 block mt-0.5">{itm.code}</span>
                          </td>
                          <td className="px-5 py-3 text-xs text-slate-600">{itm.category}</td>
                          <td className="px-5 py-3 text-center">
                            <div className="flex flex-wrap justify-center gap-1">
                              {locInfo && locInfo.length > 0 ? (
                                locInfo.map((l, i) => (
                                  <span key={i} className="bg-blue-50 text-blue-700 border border-blue-100 px-1.5 py-0.5 rounded text-[9px] font-bold inline-flex items-center gap-0.5">
                                    <MapPin className="w-2.5 h-2.5" />
                                    {l.zone}-{l.shelf}-{l.bin}
                                  </span>
                                ))
                              ) : (
                                <span className="text-[10px] text-slate-400">غير محدد</span>
                              )}
                            </div>
                          </td>
                          <td className="px-5 py-3 text-center font-bold text-slate-600">{balance} {itm.unit}</td>
                          <td className="px-5 py-3 text-center">
                            <span className={cn(
                              "px-2.5 py-0.5 rounded-full text-[10px] font-bold border inline-block",
                              itm.status === 'نشط' 
                                ? "bg-emerald-50 text-emerald-700 border-emerald-200" 
                                : "bg-red-50 text-red-700 border-red-200"
                            )}>
                              {itm.status === 'نشط' ? 'نشط ومتاح' : 'موقوف / مجمد'}
                            </span>
                          </td>
                          <td className="px-5 py-3 text-center">
                            <div className="flex justify-center">
                              {/* Switch Toggle */}
                              <button
                                type="button"
                                onClick={() => handleToggleStatus(itm)}
                                className={cn(
                                  "w-11 h-6 rounded-full p-0.5 transition-colors focus:outline-none relative",
                                  itm.status === 'نشط' ? "bg-emerald-500" : "bg-slate-300"
                                )}
                              >
                                <span className={cn(
                                  "w-5 h-5 rounded-full bg-white shadow block transition-transform duration-200",
                                  itm.status === 'نشط' ? "-translate-x-5" : "translate-x-0"
                                )} />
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

        {/* Left side: Visual Map representation of item status */}
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 space-y-4">
            <h3 className="font-bold text-slate-800 text-xs flex items-center gap-2 pb-2 border-b border-slate-100">
              <Warehouse className="w-4 h-4 text-blue-600" />
              تصفية المنطقة الجغرافية للرفوف
            </h3>

            {/* Warehouse select */}
            <div className="space-y-1">
              <label className="block text-[10px] font-semibold text-slate-400">المستودع الرئيسي</label>
              <select
                value={selectedStoreId}
                onChange={(e) => setSelectedStoreId(e.target.value)}
                className="w-full border border-slate-300 rounded-xl px-2.5 py-1.5 text-xs outline-none focus:ring-2 focus:ring-blue-500 font-bold text-slate-700 bg-white"
              >
                {stores.map(s => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>

            {/* Zone select */}
            <div className="space-y-1">
              <label className="block text-[10px] font-semibold text-slate-400">القطاع التخزيني</label>
              <div className="flex bg-slate-100 p-0.5 rounded-lg border border-slate-200">
                {['A', 'B', 'C', 'D'].map(z => (
                  <button
                    key={z}
                    type="button"
                    onClick={() => setSelectedZone(z)}
                    className={cn(
                      "flex-1 py-1 rounded text-[10px] font-bold transition-all",
                      selectedZone === z
                        ? "bg-white text-blue-700 shadow-sm"
                        : "text-slate-500 hover:text-slate-800"
                    )}
                  >
                    قطاع {z}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Interactive visual rack grid */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 space-y-3">
            <div className="flex justify-between items-center text-[10px] font-bold text-slate-500 border-b border-slate-100 pb-2">
              <span>خريطة تنشيط القطاع ({selectedZone})</span>
              <div className="flex gap-2">
                <span className="flex items-center gap-0.5"><span className="w-2 h-2 bg-emerald-500 rounded-full"></span> نشط</span>
                <span className="flex items-center gap-0.5"><span className="w-2 h-2 bg-red-500 rounded-full"></span> موقوف</span>
                <span className="flex items-center gap-0.5"><span className="w-2 h-2 bg-slate-100 border border-slate-200 rounded-full"></span> فارغ</span>
              </div>
            </div>

            <div className="space-y-3">
              {shelves.map(shelfNum => (
                <div key={shelfNum} className="relative bg-slate-50/50 p-2 rounded border border-slate-100">
                  <span className="absolute top-1 right-2 text-[9px] text-slate-400 font-bold">الرف {shelfNum}</span>
                  
                  <div className="grid grid-cols-6 gap-1.5 mt-3.5">
                    {bins.map(binNum => {
                      const matchedItem = getItemAtCoordinate(shelfNum, binNum);
                      const isOccupied = !!matchedItem;
                      const isActive = matchedItem?.status === 'نشط';

                      return (
                        <div
                          key={binNum}
                          className={cn(
                            "relative group p-1.5 rounded text-[10px] font-bold border transition-all text-center flex flex-col items-center justify-center min-h-[48px]",
                            !isOccupied 
                              ? "bg-white border-slate-200 text-slate-300 font-mono"
                              : isActive
                                ? "bg-emerald-50 border-emerald-300 text-emerald-700 shadow-sm hover:bg-emerald-100 cursor-pointer"
                                : "bg-red-50 border-red-300 text-red-700 shadow-sm hover:bg-red-100 cursor-pointer"
                          )}
                          onClick={() => {
                            if (matchedItem) {
                              if (confirm(`هل ترغب في تغيير حالة نشاط صنف "${matchedItem.name}" المخزن في هذا الموقع؟`)) {
                                handleToggleStatus(matchedItem);
                              }
                            }
                          }}
                          title={matchedItem ? `${matchedItem.name} (${matchedItem.status})` : 'موقع فارغ'}
                        >
                          <span className="font-mono text-[8px] opacity-75">{selectedZone}-{shelfNum}-{binNum}</span>
                          {matchedItem && (
                            <span className="text-[9px] font-bold mt-1 block truncate max-w-full">
                              {matchedItem.name.slice(0, 5)}...
                            </span>
                          )}

                          {/* Hover Tooltip card */}
                          {matchedItem && (
                            <div className="hidden group-hover:block absolute bottom-full left-1/2 -translate-x-1/2 bg-slate-800 text-white p-2 rounded-lg text-right text-[10px] font-normal w-40 z-30 shadow-xl space-y-1 mb-1 pointer-events-none">
                              <p className="font-bold text-white text-xs">{matchedItem.name}</p>
                              <p className="font-mono text-[9px] text-slate-400">{matchedItem.code}</p>
                              <p className="border-t border-slate-700 pt-1 mt-1 flex justify-between">
                                <span>الرصيد:</span>
                                <strong>{getBalanceInStore(matchedItem.id)} {matchedItem.unit}</strong>
                              </p>
                              <p className="flex justify-between">
                                <span>الحالة:</span>
                                <strong className={isActive ? "text-emerald-400" : "text-red-400"}>
                                  {matchedItem.status}
                                </strong>
                              </p>
                              <p className="text-[8px] text-slate-400 mt-1 text-center font-bold">* انقر للتبديل الفوري *</p>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
