import React, { useState } from 'react';
import { 
  Warehouse, Layers, Grid, Plus, Trash2, X, Search, 
  Sparkles, Package, ShieldAlert, CheckCircle, Info, ExternalLink, ChevronRight
} from 'lucide-react';
import { useErp } from '../../contexts/ErpContext';
import { cn } from '../../lib/utils';
import { Link } from 'react-router-dom';

export function ItemsMapPage() {
  const { items, stores, stockBalances, editItem } = useErp();
  
  // States
  const [selectedStoreId, setSelectedStoreId] = useState(stores[0]?.id || '1');
  const [selectedZone, setSelectedZone] = useState('A');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Assignment Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeCell, setActiveCell] = useState<{ shelf: number; bin: number } | null>(null);
  const [selectedItemId, setSelectedItemId] = useState('');

  // Fixed rack geometry: 4 shelves, 6 bins per shelf
  const shelves = [1, 2, 3, 4];
  const bins = [1, 2, 3, 4, 5, 6];
  const zones = ['A', 'B', 'C', 'D'];

  const selectedStore = stores.find(s => s.id === selectedStoreId);

  // Find which item occupies which cell
  const getCellDetails = (shelfNum: number, binNum: number) => {
    const item = items.find(itm => 
      itm.locations?.some(loc => 
        loc.storeId === selectedStoreId && 
        loc.zone === selectedZone && 
        loc.shelf === String(shelfNum) && 
        loc.bin === String(binNum)
      )
    );

    if (!item) return null;

    const balanceObj = stockBalances.find(b => b.itemId === item.id && b.storeId === selectedStoreId);
    return {
      item,
      balance: balanceObj ? balanceObj.balance : 0
    };
  };

  // KPI Calculations
  let occupiedCount = 0;
  shelves.forEach(s => {
    bins.forEach(b => {
      if (getCellDetails(s, b)) {
        occupiedCount++;
      }
    });
  });
  const totalBins = shelves.length * bins.length;
  const emptyCount = totalBins - occupiedCount;
  const occupancyRate = Math.round((occupiedCount / totalBins) * 100);

  // Open assignment modal
  const handleCellClick = (shelfNum: number, binNum: number, isOccupied: boolean) => {
    if (isOccupied) return;
    setActiveCell({ shelf: shelfNum, bin: binNum });
    setSelectedItemId('');
    setIsModalOpen(true);
  };

  // Save location assignment
  const handleAssign = () => {
    if (!activeCell || !selectedItemId) return;
    
    const targetItem = items.find(itm => itm.id === selectedItemId);
    if (!targetItem) return;

    const newLoc = {
      storeId: selectedStoreId,
      zone: selectedZone,
      shelf: String(activeCell.shelf),
      bin: String(activeCell.bin)
    };

    const updatedLocations = [...(targetItem.locations || []), newLoc];
    editItem(targetItem.id, { locations: updatedLocations });

    setIsModalOpen(false);
    setActiveCell(null);
    setSelectedItemId('');
  };

  // Remove location assignment
  const handleUnlink = (itemId: string, shelfNum: number, binNum: number) => {
    const item = items.find(itm => itm.id === itemId);
    if (!item) return;

    if (confirm('هل أنت متأكد من إلغاء ربط هذا الصنف بهذا الموقع؟')) {
      const updatedLocations = (item.locations || []).filter(loc => 
        !(loc.storeId === selectedStoreId && 
          loc.zone === selectedZone && 
          loc.shelf === String(shelfNum) && 
          loc.bin === String(binNum))
      );
      editItem(item.id, { locations: updatedLocations });
    }
  };

  // Filter items for assignment list
  const filteredItemsForAssign = items.filter(item => {
    // Exclude items already assigned to this exact coordinates
    const alreadyHere = item.locations?.some(loc => 
      loc.storeId === selectedStoreId && 
      loc.zone === selectedZone && 
      loc.shelf === String(activeCell?.shelf) && 
      loc.bin === String(activeCell?.bin)
    );
    if (alreadyHere) return false;

    // Fast search
    const query = searchQuery.toLowerCase();
    return item.name.toLowerCase().includes(query) || item.code.toLowerCase().includes(query);
  });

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
              <Layers className="w-7 h-7 text-[#0d6efd] animate-pulse-once" />
              خريطة الأصناف ومواقع التخزين
            </h1>
            <div className="flex items-center gap-2 mt-2 text-sm text-slate-500">
              <span>المخازن</span> / <span>بيانات أساسية</span> / <span className="font-medium text-slate-700">خريطة الأصناف</span>
            </div>
          </div>
        </div>
      </div>

      {/* Filter and Settings Panel */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-4">
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-slate-500">المخزن / المستودع الحالي</label>
            <div className="relative">
              <Warehouse className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <select 
                value={selectedStoreId} 
                onChange={(e) => setSelectedStoreId(e.target.value)}
                className="pr-9 pl-4 py-2 bg-slate-50 border border-slate-300 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 text-sm font-bold text-slate-700 w-64"
              >
                {stores.map(store => (
                  <option key={store.id} value={store.id}>{store.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-semibold text-slate-500">القطاع / المنطقة</label>
            <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200">
              {zones.map(z => (
                <button
                  key={z}
                  onClick={() => setSelectedZone(z)}
                  className={cn(
                    "px-4 py-1.5 rounded-lg text-xs font-bold transition-all",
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

        <div className="flex items-center gap-2 text-xs text-slate-400 bg-slate-50 px-3 py-2 rounded-lg border border-slate-100">
          <Info className="w-4 h-4 text-[#0d6efd] shrink-0" />
          <span>القطاع يحتوي على {shelves.length} رفوف وكل رف يحتوي على {bins.length} صناديق (Bins)</span>
        </div>
      </div>

      {/* KPI Section */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="block text-xs font-semibold text-slate-400">إجمالي المواقع بالقطاع</span>
            <span className="text-2xl font-bold text-slate-800 mt-1">{totalBins}</span>
          </div>
          <div className="bg-blue-50 p-3 rounded-xl text-blue-600">
            <Grid className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="block text-xs font-semibold text-slate-400">المواقع المشغولة</span>
            <span className="text-2xl font-bold text-blue-700 mt-1">{occupiedCount}</span>
          </div>
          <div className="bg-blue-50 p-3 rounded-xl text-blue-700">
            <Package className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="block text-xs font-semibold text-slate-400">المواقع المتاحة</span>
            <span className="text-2xl font-bold text-emerald-700 mt-1">{emptyCount}</span>
          </div>
          <div className="bg-emerald-50 p-3 rounded-xl text-emerald-600">
            <CheckCircle className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="block text-xs font-semibold text-slate-400">معدل الإشغال</span>
            <span className="text-2xl font-bold text-amber-700 mt-1">{occupancyRate}%</span>
          </div>
          <div className="bg-amber-50 p-3 rounded-xl text-amber-600">
            <Sparkles className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Rack Map Visual Layout */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-600 animate-ping"></span>
            <h3 className="font-bold text-slate-800">العرض الرسومي لهيكل الرفوف: قطاع {selectedZone}</h3>
          </div>
          <div className="flex items-center gap-4 text-xs font-semibold">
            <div className="flex items-center gap-1.5">
              <span className="w-3.5 h-3.5 rounded border border-blue-200 bg-blue-50"></span>
              <span className="text-slate-500">موقع مشغول</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3.5 h-3.5 rounded border-2 border-dashed border-slate-300"></span>
              <span className="text-slate-500">موقع فارغ</span>
            </div>
          </div>
        </div>

        {/* The rack shelving unit layout */}
        <div className="space-y-6">
          {shelves.map(shelfNum => {
            return (
              <div key={shelfNum} className="relative bg-slate-50/50 p-4 rounded-xl border border-slate-200">
                {/* Shelf label */}
                <div className="absolute top-2 right-4 bg-slate-800 text-white px-2.5 py-0.5 rounded text-[11px] font-bold shadow-sm">
                  الرف {shelfNum}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mt-6">
                  {bins.map(binNum => {
                    const details = getCellDetails(shelfNum, binNum);
                    const isOccupied = !!details;
                    
                    return (
                      <div
                        key={binNum}
                        onClick={() => handleCellClick(shelfNum, binNum, isOccupied)}
                        className={cn(
                          "relative rounded-xl p-4 transition-all duration-200 flex flex-col justify-between h-[155px] cursor-pointer group",
                          isOccupied
                            ? "bg-blue-50/50 border border-blue-200 hover:border-blue-400 hover:shadow-md"
                            : "border-2 border-dashed border-slate-300 hover:border-blue-400 hover:bg-blue-50/20 text-slate-400"
                        )}
                      >
                        {/* Bin Code indicator */}
                        <div className="flex justify-between items-center text-[10px] font-bold">
                          <span className={cn(
                            "px-1.5 py-0.5 rounded font-mono",
                            isOccupied ? "bg-blue-100 text-blue-700" : "bg-slate-200 text-slate-600"
                          )}>
                            {selectedZone}-R{shelfNum}-B{binNum}
                          </span>
                          <span className="text-slate-400">موقع {binNum}</span>
                        </div>

                        {/* Content inside cell */}
                        {isOccupied ? (
                          <div className="flex-1 flex flex-col justify-center my-2 text-right">
                            <span className="text-xs font-bold text-slate-800 line-clamp-2 leading-tight">
                              {details.item.name}
                            </span>
                            <span className="text-[10px] text-slate-400 font-mono mt-0.5">
                              {details.item.code}
                            </span>
                            <div className="flex items-center justify-between mt-2 pt-1 border-t border-slate-100">
                              <span className="text-[10px] font-semibold text-slate-500">المخزون:</span>
                              <span className="text-[11px] font-bold text-blue-800">
                                {details.balance} {details.item.unit}
                              </span>
                            </div>
                          </div>
                        ) : (
                          <div className="flex-1 flex flex-col items-center justify-center my-2 text-slate-400 group-hover:text-blue-500 transition-colors">
                            <Plus className="w-6 h-6 mb-1 text-slate-300 group-hover:text-blue-400" />
                            <span className="text-[11px] font-medium">موقع فارغ</span>
                          </div>
                        )}

                        {/* Overlay hover actions for occupied cells */}
                        {isOccupied && (
                          <div className="absolute inset-0 bg-slate-900/90 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 p-2 z-10">
                            <Link 
                              to={`/warehouses/items/new?edit=${details.item.id}`} 
                              className="bg-white/10 hover:bg-white/20 text-white p-2 rounded-lg text-xs font-bold transition flex items-center gap-1"
                              title="تعديل الصنف"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                              <span>تعديل</span>
                            </Link>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleUnlink(details.item.id, shelfNum, binNum);
                              }}
                              className="bg-red-500 hover:bg-red-600 text-white p-2 rounded-lg text-xs font-bold transition flex items-center gap-1"
                              title="إلغاء الربط بالموقع"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>إلغاء الربط</span>
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Assignment Modal */}
      {isModalOpen && activeCell && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md border border-slate-100 overflow-hidden animate-in fade-in zoom-in duration-200">
            {/* Modal Header */}
            <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <div>
                <h3 className="font-bold text-slate-800">ربط صنف بموقع تخزين</h3>
                <p className="text-xs text-slate-400 font-mono mt-0.5">
                  الموقع: قطاع {selectedZone} - الرف {activeCell.shelf} - موقع {activeCell.bin}
                </p>
              </div>
              <button 
                onClick={() => setIsModalOpen(false)} 
                className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-100 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-5 space-y-4">
              {/* Search Bar */}
              <div className="relative">
                <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="ابحث عن الصنف بالاسم أو الكود..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pr-9 pl-4 py-2 border border-slate-300 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                />
              </div>

              {/* Items List */}
              <div className="space-y-1.5 max-h-52 overflow-y-auto pr-1">
                {filteredItemsForAssign.length === 0 ? (
                  <div className="text-center py-6 text-slate-400 text-xs">
                    لا توجد أصناف تطابق بحثك.
                  </div>
                ) : (
                  filteredItemsForAssign.map(item => {
                    const isSelected = selectedItemId === item.id;
                    const stock = stockBalances.find(b => b.itemId === item.id && b.storeId === selectedStoreId)?.balance || 0;
                    
                    return (
                      <div
                        key={item.id}
                        onClick={() => setSelectedItemId(item.id)}
                        className={cn(
                          "flex justify-between items-center p-2.5 rounded-xl cursor-pointer border transition-all text-right",
                          isSelected
                            ? "bg-blue-50 border-blue-300 text-blue-800"
                            : "border-slate-100 hover:bg-slate-50 text-slate-600"
                        )}
                      >
                        <div>
                          <span className="font-semibold text-xs block text-slate-800">{item.name}</span>
                          <span className="font-mono text-[10px] text-slate-400 block mt-0.5">{item.code} - {item.category}</span>
                        </div>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-600 font-mono">
                          متاح: {stock} {item.unit}
                        </span>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-slate-100 bg-slate-50 flex justify-end gap-2">
              <button 
                onClick={() => setIsModalOpen(false)} 
                className="px-4 py-2 border border-slate-300 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition"
              >
                إلغاء
              </button>
              <button
                disabled={!selectedItemId}
                onClick={handleAssign}
                className={cn(
                  "px-6 py-2 rounded-xl text-xs font-bold text-white transition flex items-center gap-1.5 shadow-sm",
                  selectedItemId
                    ? "bg-[#0d6efd] hover:bg-blue-700 cursor-pointer"
                    : "bg-slate-300 cursor-not-allowed"
                )}
              >
                <CheckCircle className="w-4 h-4" />
                ربط الموقع
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
