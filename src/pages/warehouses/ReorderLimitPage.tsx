import React, { useState } from 'react';
import { 
  AlertTriangle, CheckCircle, Search, Sparkles, Save, MapPin, 
  Printer, Download, Warehouse, ArrowUpRight, ShieldAlert,
  TrendingDown, Info, ChevronRight
} from 'lucide-react';
import { useErp, Item } from '../../contexts/ErpContext';
import { cn } from '../../lib/utils';
import { Link } from 'react-router-dom';

export function ReorderLimitPage() {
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
  const [searchQuery, setSearchQuery] = useState('');
  const [onlyAlerted, setOnlyAlerted] = useState(false);

  // Inline edit state
  const [editingLimitId, setEditingLimitId] = useState<string | null>(null);
  const [editingLimitVal, setEditingLimitVal] = useState<number>(0);

  // 2D rack coordinate definitions
  const shelves = [1, 2, 3, 4];
  const bins = [1, 2, 3, 4, 5, 6];

  // Helper: get balance in selected store
  const getBalanceInStore = (itemId: string) => {
    const balObj = stockBalances.find(b => b.itemId === itemId && b.storeId === selectedStoreId);
    return balObj ? balObj.balance : 0;
  };

  // Save inline reorder limit
  const handleSaveLimit = (itemId: string) => {
    editItem(itemId, { reorderLimit: editingLimitVal });
    setEditingLimitId(null);
    alert('تم تحديث حد إعادة الطلب للصنف بنجاح!');
  };

  // Helper: check if item is below reorder limit
  const isBelowLimit = (itm: Item) => {
    const balance = getBalanceInStore(itm.id);
    const limit = itm.reorderLimit || 0;
    return balance < limit;
  };

  // Filter items
  const filteredItems = items.filter(itm => {
    const balance = getBalanceInStore(itm.id);
    const limit = itm.reorderLimit || 0;
    const isAlert = balance < limit;

    // Check store location
    const matchesStore = itm.locations?.some(l => l.storeId === selectedStoreId) || false;
    const matchesZone = itm.locations?.some(l => l.storeId === selectedStoreId && l.zone === selectedZone) || false;

    // Alert filter
    const matchesAlert = !onlyAlerted || isAlert;

    // Search query
    const query = searchQuery.toLowerCase();
    const matchesSearch = 
      itm.name.toLowerCase().includes(query) || 
      itm.code.toLowerCase().includes(query) ||
      (itm.category && itm.category.toLowerCase().includes(query));

    return matchesStore && matchesZone && matchesAlert && matchesSearch;
  });

  // Find item by coordinate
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

  // KPIs
  const storeItems = items.filter(itm => itm.locations?.some(l => l.storeId === selectedStoreId));
  const alertedItems = storeItems.filter(isBelowLimit);
  const totalReplenishmentQty = alertedItems.reduce((sum, itm) => {
    const bal = getBalanceInStore(itm.id);
    const limit = itm.reorderLimit || 0;
    return sum + (limit - bal);
  }, 0);
  const totalReplenishmentCost = alertedItems.reduce((sum, itm) => {
    const bal = getBalanceInStore(itm.id);
    const limit = itm.reorderLimit || 0;
    return sum + ((limit - bal) * itm.avgCost);
  }, 0);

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
              <AlertTriangle className="w-7 h-7 text-amber-500" />
              مراقبة حد إعادة الطلب وتنبيهات المخازن
            </h1>
            <div className="flex items-center gap-2 mt-2 text-sm text-slate-500">
              <span>المخازن</span> / <span>الضبط</span> / <span className="font-medium text-slate-700">حد إعادة الطلب</span>
            </div>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="block text-xs font-semibold text-slate-400">أصناف تحتاج لإعادة طلب</span>
            <span className="text-2xl font-bold text-red-600 mt-1">
              {alertedItems.length} <span className="text-xs font-normal text-slate-400">أصناف بالمستودع</span>
            </span>
          </div>
          <div className="bg-red-50 p-3 rounded-xl text-red-600">
            <ShieldAlert className="w-6 h-6 animate-pulse" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="block text-xs font-semibold text-slate-400">إجمالي الكميات المطلوبة للتعبئة</span>
            <span className="text-2xl font-bold text-slate-800 mt-1">
              {totalReplenishmentQty.toLocaleString()} <span className="text-xs font-normal text-slate-400">وحدة</span>
            </span>
          </div>
          <div className="bg-amber-50 p-3 rounded-xl text-amber-600">
            <TrendingDown className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="block text-xs font-semibold text-slate-400">تكلفة التعبئة التقديرية</span>
            <span className="text-2xl font-bold text-blue-700 mt-1">
              {totalReplenishmentCost.toLocaleString()} <span className="text-xs font-normal text-slate-400">{currencySymbol}</span>
            </span>
          </div>
          <div className="bg-blue-50 p-3 rounded-xl text-blue-600">
            <ArrowUpRight className="w-6 h-6" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Right side: Items and limits table */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-4 border-b border-slate-200 bg-slate-50/50 flex flex-wrap justify-between items-center gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <div className="relative w-48">
                  <Search className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                  <input
                    type="text"
                    placeholder="بحث سريع باسم الصنف..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pr-8 pl-3 py-1 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 text-xs bg-white"
                  />
                </div>

                <label className="flex items-center gap-1.5 text-xs text-slate-600 cursor-pointer select-none bg-slate-100 px-3 py-1 rounded-lg border border-slate-200">
                  <input
                    type="checkbox"
                    checked={onlyAlerted}
                    onChange={(e) => setOnlyAlerted(e.target.checked)}
                    className="rounded text-blue-600 focus:ring-blue-500"
                  />
                  <span>عرض الأصناف المُنبهة فقط ⚠️</span>
                </label>
              </div>

              <div className="flex gap-1">
                <button onClick={() => window.print()} className="text-slate-500 hover:text-blue-600 p-2 hover:bg-slate-100 rounded-lg transition" title="طباعة"><Printer className="w-4 h-4" /></button>
                <button className="text-slate-500 hover:text-blue-600 p-2 hover:bg-slate-100 rounded-lg transition" title="تصدير Excel"><Download className="w-4 h-4" /></button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-right text-sm whitespace-nowrap">
                <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
                  <tr>
                    <th className="px-5 py-3">الصنف</th>
                    <th className="px-5 py-3">الموقع</th>
                    <th className="px-5 py-3 text-center">الرصيد الحالي</th>
                    <th className="px-5 py-3 text-center">حد إعادة الطلب</th>
                    <th className="px-5 py-3 text-center">حجم العجز</th>
                    <th className="px-5 py-3 text-center">الحالة</th>
                    <th className="px-5 py-3 text-center w-24">إجراء</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredItems.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-5 py-8 text-center text-slate-400 text-xs">
                        لا توجد أصناف تحت حد الطلب حالياً.
                      </td>
                    </tr>
                  ) : (
                    filteredItems.map(itm => {
                      const balance = getBalanceInStore(itm.id);
                      const limit = itm.reorderLimit || 0;
                      const isAlert = balance < limit;
                      const deficit = isAlert ? (limit - balance) : 0;
                      const locInfo = itm.locations?.filter(l => l.storeId === selectedStoreId);

                      return (
                        <tr key={itm.id} className={cn(
                          "hover:bg-slate-50/50 transition-colors",
                          isAlert && "bg-red-50/30 hover:bg-red-50/50"
                        )}>
                          <td className="px-5 py-3">
                            <span className="font-bold text-slate-800 block text-xs">{itm.name}</span>
                            <span className="font-mono text-[9px] text-slate-400 block mt-0.5">{itm.code}</span>
                          </td>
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
                          <td className="px-5 py-3 text-center font-mono font-bold text-slate-700">{balance} {itm.unit}</td>
                          <td className="px-5 py-3 text-center">
                            {editingLimitId === itm.id ? (
                              <div className="flex items-center justify-center gap-1.5">
                                <input
                                  type="number"
                                  min="0"
                                  value={editingLimitVal}
                                  onChange={(e) => setEditingLimitVal(Number(e.target.value) || 0)}
                                  className="w-16 border border-blue-400 rounded px-1.5 py-0.5 text-xs text-center font-mono font-bold outline-none"
                                />
                                <button
                                  onClick={() => handleSaveLimit(itm.id)}
                                  className="p-1 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
                                  title="حفظ"
                                >
                                  <Save className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            ) : (
                              <div className="flex items-center justify-center gap-1.5">
                                <span className="font-mono font-bold text-slate-900">{limit} {itm.unit}</span>
                                <button
                                  onClick={() => {
                                    setEditingLimitId(itm.id);
                                    setEditingLimitVal(limit);
                                  }}
                                  className="text-[10px] text-blue-600 hover:underline"
                                >
                                  تعديل
                                </button>
                              </div>
                            )}
                          </td>
                          <td className="px-5 py-3 text-center font-mono">
                            {isAlert ? (
                              <span className="text-red-600 font-bold">
                                {deficit} {itm.unit}
                              </span>
                            ) : (
                              <span className="text-slate-400">-</span>
                            )}
                          </td>
                          <td className="px-5 py-3 text-center">
                            <span className={cn(
                              "px-2.5 py-0.5 rounded-full text-[10px] font-bold border inline-block",
                              isAlert 
                                ? "bg-red-50 text-red-700 border-red-200 animate-pulse" 
                                : "bg-emerald-50 text-emerald-700 border-emerald-200"
                            )}>
                              {isAlert ? '⚠️ ينصح بالتعبئة' : '✅ آمن ومكتمل'}
                            </span>
                          </td>
                          <td className="px-5 py-3 text-center text-xs text-slate-400">
                            {isAlert ? (
                              <span className="text-[10px] text-slate-500">
                                التكلفة: <strong className="text-slate-700">{(deficit * itm.avgCost).toFixed(2)}</strong> {currencySymbol}
                              </span>
                            ) : (
                              <span>-</span>
                            )}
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

        {/* Left side: visual map highlights alerted cells */}
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 space-y-4">
            <h3 className="font-bold text-slate-800 text-xs flex items-center gap-2 pb-2 border-b border-slate-100">
              <Warehouse className="w-4 h-4 text-blue-600" />
              تصفية المستودع والمنطقة
            </h3>

            {/* Warehouse select */}
            <div className="space-y-1">
              <label className="block text-[10px] font-semibold text-slate-400">المستودع للمراقبة</label>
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
              <label className="block text-[10px] font-semibold text-slate-400">المنطقة / القطاع</label>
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

          {/* 2D grid representation displaying alerts */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 space-y-3">
            <div className="flex justify-between items-center text-[10px] font-bold text-slate-500 border-b border-slate-100 pb-2">
              <span>خريطة تنبيهات قطاع ({selectedZone})</span>
              <div className="flex gap-2">
                <span className="flex items-center gap-0.5"><span className="w-2 h-2 bg-red-500 rounded-full animate-ping"></span> تنبيه عجز</span>
                <span className="flex items-center gap-0.5"><span className="w-2 h-2 bg-emerald-500 rounded-full"></span> مستقر</span>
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
                      const hasAlert = matchedItem ? isBelowLimit(matchedItem) : false;

                      return (
                        <div
                          key={binNum}
                          className={cn(
                            "relative group p-1.5 rounded text-[10px] font-bold border transition-all text-center flex flex-col items-center justify-center min-h-[48px]",
                            !isOccupied 
                              ? "bg-white border-slate-200 text-slate-300 font-mono"
                              : hasAlert
                                ? "bg-red-50 border-red-400 text-red-700 shadow-sm hover:bg-red-100 cursor-pointer animate-pulse-subtle"
                                : "bg-emerald-50 border-emerald-200 text-emerald-700 shadow-sm hover:bg-emerald-100 cursor-pointer"
                          )}
                          title={matchedItem ? `${matchedItem.name} (الحد: ${matchedItem.reorderLimit})` : 'موقع فارغ'}
                        >
                          <span className="font-mono text-[8px] opacity-75">{selectedZone}-{shelfNum}-{binNum}</span>
                          {matchedItem && (
                            <span className="text-[9px] font-bold mt-1 block truncate max-w-full">
                              {matchedItem.name.slice(0, 5)}...
                            </span>
                          )}

                          {/* Hover Tooltip card */}
                          {matchedItem && (
                            <div className="hidden group-hover:block absolute bottom-full left-1/2 -translate-x-1/2 bg-slate-800 text-white p-2.5 rounded-lg text-right text-[10px] font-normal w-44 z-30 shadow-xl space-y-1 mb-1 pointer-events-none">
                              <p className="font-bold text-white text-xs">{matchedItem.name}</p>
                              <p className="font-mono text-[9px] text-slate-400">{matchedItem.code}</p>
                              <p className="border-t border-slate-700 pt-1 mt-1 flex justify-between">
                                <span>الرصيد الحالي:</span>
                                <strong>{getBalanceInStore(matchedItem.id)} {matchedItem.unit}</strong>
                              </p>
                              <p className="flex justify-between">
                                <span>حد الطلب:</span>
                                <strong>{matchedItem.reorderLimit || 0} {matchedItem.unit}</strong>
                              </p>
                              {hasAlert && (
                                <p className="flex justify-between text-red-400 font-bold border-t border-dashed border-slate-700 pt-1 mt-1">
                                  <span>العجز للتغذية:</span>
                                  <span>{(matchedItem.reorderLimit || 0) - getBalanceInStore(matchedItem.id)} {matchedItem.unit}</span>
                                </p>
                              )}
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
