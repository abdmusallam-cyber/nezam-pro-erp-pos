import React, { useState } from 'react';
import { 
  CheckSquare, Square, Search, RefreshCw, MapPin, 
  Warehouse, Grid, Layers, Info, Save, Trash2, ShieldAlert, ChevronRight
} from 'lucide-react';
import { useErp } from '../../contexts/ErpContext';
import { cn } from '../../lib/utils';
import { Link } from 'react-router-dom';

export function BulkEditPage() {
  const { items, editItem, stores, currencySymbol } = useErp();
  
  // Selection states
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'fields' | 'locations'>('fields');

  // Bulk Field Overwrite states
  const [updateCategory, setUpdateCategory] = useState(false);
  const [categoryVal, setCategoryVal] = useState('إلكترونيات');

  const [updateUnit, setUpdateUnit] = useState(false);
  const [unitVal, setUnitVal] = useState('قطعة');

  const [updateCost, setUpdateCost] = useState(false);
  const [costVal, setCostVal] = useState(0);

  const [updatePrice, setUpdatePrice] = useState(false);
  const [priceVal, setPriceVal] = useState(0);

  const [updateStatus, setUpdateStatus] = useState(false);
  const [statusVal, setStatusVal] = useState('نشط');

  // Bulk Location states
  const [selectedStoreId, setSelectedStoreId] = useState(stores[0]?.id || '1');
  const [selectedZone, setSelectedZone] = useState('A');
  const [selectedCell, setSelectedCell] = useState<{ shelf: number; bin: number } | null>(null);

  // Constants
  const shelves = [1, 2, 3, 4];
  const bins = [1, 2, 3, 4, 5, 6];

  // Toggle single item selection
  const handleToggleSelect = (id: string) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  // Toggle select all visible items
  const filteredItems = items.filter(item => {
    const query = searchQuery.toLowerCase();
    return item.name.toLowerCase().includes(query) || item.code.toLowerCase().includes(query) || item.category.toLowerCase().includes(query);
  });

  const handleToggleSelectAll = () => {
    const visibleIds = filteredItems.map(item => item.id);
    const allSelected = visibleIds.every(id => selectedIds.includes(id));

    if (allSelected) {
      // Unselect all visible
      setSelectedIds(prev => prev.filter(id => !visibleIds.includes(id)));
    } else {
      // Select all visible
      setSelectedIds(prev => Array.from(new Set([...prev, ...visibleIds])));
    }
  };

  // Apply bulk fields updates
  const handleApplyFields = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedIds.length === 0) return;

    if (!updateCategory && !updateUnit && !updateCost && !updatePrice && !updateStatus) {
      alert('الرجاء تحديد حقل واحد على الأقل لتحديثه مجمعاً.');
      return;
    }

    if (confirm(`هل أنت متأكد من تحديث البيانات لـ ${selectedIds.length} أصناف محددة؟`)) {
      selectedIds.forEach(id => {
        const fieldsToUpdate: any = {};
        if (updateCategory) fieldsToUpdate.category = categoryVal;
        if (updateUnit) fieldsToUpdate.unit = unitVal;
        if (updateCost) fieldsToUpdate.avgCost = Number(costVal) || 0;
        if (updatePrice) fieldsToUpdate.sellPrice = Number(priceVal) || 0;
        if (updateStatus) fieldsToUpdate.status = statusVal;

        editItem(id, fieldsToUpdate);
      });

      alert('تم تحديث الأصناف بنجاح!');
      // Reset checkboxes
      setUpdateCategory(false);
      setUpdateUnit(false);
      setUpdateCost(false);
      setUpdatePrice(false);
      setUpdateStatus(false);
    }
  };

  // Apply bulk locations assignment
  const handleApplyLocations = (clearExisting: boolean) => {
    if (selectedIds.length === 0 || !selectedCell) return;

    const actionText = clearExisting 
      ? 'استبدال كافة مواقع التخزين السابقة وإسناد هذا الموقع الجديد' 
      : 'إضافة هذا الموقع الجديد إلى قائمة مواقع الأصناف المحددة';

    if (confirm(`هل أنت متأكد من تطبيق ${actionText} لـ ${selectedIds.length} أصناف محددة؟`)) {
      selectedIds.forEach(id => {
        const item = items.find(itm => itm.id === id);
        if (!item) return;

        const newLoc = {
          storeId: selectedStoreId,
          zone: selectedZone,
          shelf: String(selectedCell.shelf),
          bin: String(selectedCell.bin)
        };

        const updatedLocations = clearExisting 
          ? [newLoc] 
          : [...(item.locations || []).filter(l => 
              !(l.storeId === selectedStoreId && l.zone === selectedZone && l.shelf === String(selectedCell.shelf) && l.bin === String(selectedCell.bin))
            ), newLoc];

        editItem(id, { locations: updatedLocations });
      });

      alert('تم إسناد المواقع مجمعاً بنجاح!');
      setSelectedCell(null);
    }
  };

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
              <CheckSquare className="w-7 h-7 text-[#0d6efd]" />
              التعديل المجمع للأصناف والمواقع
            </h1>
            <div className="flex items-center gap-2 mt-2 text-sm text-slate-500">
              <span>المخازن</span> / <span>الضبط</span> / <span className="font-medium text-slate-700">تعديل مجمع للأصناف</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Right Panel: Items Selection Table */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-4 border-b border-slate-200 bg-slate-50/50 flex flex-wrap justify-between items-center gap-3">
              <div className="relative w-64">
                <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="بحث سريع بالاسم أو الكود..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pr-9 pl-4 py-1.5 border border-slate-300 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 text-xs bg-white"
                />
              </div>
              <span className="text-xs font-bold text-slate-500">
                تم تحديد ({selectedIds.length}) من أصل ({items.length}) أصناف
              </span>
            </div>

            <div className="overflow-x-auto max-h-[550px] overflow-y-auto">
              <table className="w-full text-right text-sm">
                <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200 sticky top-0 z-10">
                  <tr>
                    <th className="px-4 py-3 w-10 text-center">
                      <button 
                        type="button"
                        onClick={handleToggleSelectAll}
                        className="text-slate-500 hover:text-blue-600 focus:outline-none"
                      >
                        {filteredItems.length > 0 && filteredItems.every(itm => selectedIds.includes(itm.id)) ? (
                          <CheckSquare className="w-5 h-5 text-blue-600" />
                        ) : (
                          <Square className="w-5 h-5 text-slate-400" />
                        )}
                      </button>
                    </th>
                    <th className="px-4 py-3">كود الصنف</th>
                    <th className="px-4 py-3">اسم الصنف</th>
                    <th className="px-4 py-3">التصنيف</th>
                    <th className="px-4 py-3 text-center">الرصيد</th>
                    <th className="px-4 py-3 text-center">مواقع التخزين</th>
                    <th className="px-4 py-3 text-left">التكلفة</th>
                    <th className="px-4 py-3 text-left">السعر</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredItems.map(item => {
                    const isSelected = selectedIds.includes(item.id);
                    return (
                      <tr 
                        key={item.id}
                        onClick={() => handleToggleSelect(item.id)}
                        className={cn(
                          "cursor-pointer transition-colors",
                          isSelected ? "bg-blue-50/35 hover:bg-blue-50/50" : "hover:bg-slate-50"
                        )}
                      >
                        <td className="px-4 py-3 text-center" onClick={(e) => e.stopPropagation()}>
                          <button type="button" onClick={() => handleToggleSelect(item.id)}>
                            {isSelected ? (
                              <CheckSquare className="w-5 h-5 text-blue-600" />
                            ) : (
                              <Square className="w-5 h-5 text-slate-400" />
                            )}
                          </button>
                        </td>
                        <td className="px-4 py-3 font-mono text-xs font-bold text-slate-700">{item.code}</td>
                        <td className="px-4 py-3 font-medium text-slate-800">{item.name}</td>
                        <td className="px-4 py-3 text-slate-500 text-xs">{item.category}</td>
                        <td className="px-4 py-3 text-center font-bold text-slate-700">{item.balance}</td>
                        <td className="px-4 py-3 text-center">
                          {item.locations && item.locations.length > 0 ? (
                            <div className="flex flex-wrap gap-1 justify-center max-w-[120px] mx-auto">
                              {item.locations.map((loc, idx) => (
                                <span key={idx} className="bg-slate-100 text-slate-600 px-1 py-0.5 rounded text-[9px] font-bold border border-slate-200">
                                  {loc.zone}-{loc.shelf}-{loc.bin}
                                </span>
                              ))}
                            </div>
                          ) : (
                            <span className="text-slate-400 text-xs">بلا موقع</span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-left font-mono text-xs" dir="ltr">{(item.avgCost || 0).toFixed(2)}</td>
                        <td className="px-4 py-3 text-left font-mono text-xs font-bold text-blue-700" dir="ltr">{(item.sellPrice || 0).toFixed(2)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Left Panel: Bulk Actions Panel */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden sticky top-6">
          <div className="bg-slate-50 p-2 border-b border-slate-200 flex">
            <button
              onClick={() => setActiveTab('fields')}
              className={cn(
                "flex-1 py-2 text-center text-xs font-bold rounded-lg transition-all",
                activeTab === 'fields' 
                  ? "bg-white text-blue-700 shadow-sm" 
                  : "text-slate-500 hover:text-slate-800"
              )}
            >
              تعديل الحقول مجمعاً
            </button>
            <button
              onClick={() => setActiveTab('locations')}
              className={cn(
                "flex-1 py-2 text-center text-xs font-bold rounded-lg transition-all",
                activeTab === 'locations' 
                  ? "bg-white text-blue-700 shadow-sm" 
                  : "text-slate-500 hover:text-slate-800"
              )}
            >
              ربط المواقع مجمعاً
            </button>
          </div>

          {selectedIds.length === 0 ? (
            <div className="p-8 text-center text-slate-400 text-xs flex flex-col items-center justify-center min-h-[300px]">
              <Info className="w-10 h-10 text-slate-300 mb-3" />
              <span>الرجاء تحديد صنف واحد أو أكثر من الجدول للبدء في تطبيق الإجراءات المجمعة.</span>
            </div>
          ) : (
            <div className="p-5 space-y-5">
              <div className="bg-blue-50/50 border border-blue-100 p-3 rounded-xl flex items-center gap-2.5 text-xs text-blue-900">
                <RefreshCw className="w-4 h-4 text-[#0d6efd] animate-spin-slow shrink-0" />
                <span>الإجراءات المحددة ستطبق على **{selectedIds.length}** أصناف مختارة.</span>
              </div>

              {/* TAB 1: Fields Update */}
              {activeTab === 'fields' && (
                <form onSubmit={handleApplyFields} className="space-y-4 text-right">
                  {/* Category Field */}
                  <div className="border border-slate-100 p-3 rounded-xl space-y-2 bg-slate-50/50">
                    <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-slate-700">
                      <input
                        type="checkbox"
                        checked={updateCategory}
                        onChange={(e) => setUpdateCategory(e.target.checked)}
                        className="rounded text-[#0d6efd] focus:ring-blue-500 w-4 h-4"
                      />
                      <span>تحديث التصنيف الرئيسي</span>
                    </label>
                    <select
                      disabled={!updateCategory}
                      value={categoryVal}
                      onChange={(e) => setCategoryVal(e.target.value)}
                      className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-slate-100 disabled:text-slate-400"
                    >
                      <option value="إلكترونيات">إلكترونيات</option>
                      <option value="قرطاسية">قرطاسية</option>
                      <option value="مواد غذائية">مواد غذائية</option>
                      <option value="قطع غيار">قطع غيار</option>
                    </select>
                  </div>

                  {/* Unit Field */}
                  <div className="border border-slate-100 p-3 rounded-xl space-y-2 bg-slate-50/50">
                    <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-slate-700">
                      <input
                        type="checkbox"
                        checked={updateUnit}
                        onChange={(e) => setUpdateUnit(e.target.checked)}
                        className="rounded text-[#0d6efd] focus:ring-blue-500 w-4 h-4"
                      />
                      <span>تحديث وحدة القياس</span>
                    </label>
                    <select
                      disabled={!updateUnit}
                      value={unitVal}
                      onChange={(e) => setUnitVal(e.target.value)}
                      className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-slate-100 disabled:text-slate-400"
                    >
                      <option value="قطعة">قطعة/حبة</option>
                      <option value="كرتونة">كرتونة</option>
                      <option value="علبة">علبة</option>
                      <option value="كيلو جرام">كيلو جرام</option>
                      <option value="متر">متر</option>
                    </select>
                  </div>

                  {/* Cost Field */}
                  <div className="border border-slate-100 p-3 rounded-xl space-y-2 bg-slate-50/50">
                    <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-slate-700">
                      <input
                        type="checkbox"
                        checked={updateCost}
                        onChange={(e) => setUpdateCost(e.target.checked)}
                        className="rounded text-[#0d6efd] focus:ring-blue-500 w-4 h-4"
                      />
                      <span>تحديث متوسط التكلفة ({currencySymbol})</span>
                    </label>
                    <input
                      type="number"
                      disabled={!updateCost}
                      value={costVal}
                      onChange={(e) => setCostVal(Number(e.target.value) || 0)}
                      className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-slate-100 disabled:text-slate-400 font-mono"
                      placeholder="0.00"
                      dir="ltr"
                    />
                  </div>

                  {/* Price Field */}
                  <div className="border border-slate-100 p-3 rounded-xl space-y-2 bg-slate-50/50">
                    <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-slate-700">
                      <input
                        type="checkbox"
                        checked={updatePrice}
                        onChange={(e) => setUpdatePrice(e.target.checked)}
                        className="rounded text-[#0d6efd] focus:ring-blue-500 w-4 h-4"
                      />
                      <span>تحديث سعر البيع ({currencySymbol})</span>
                    </label>
                    <input
                      type="number"
                      disabled={!updatePrice}
                      value={priceVal}
                      onChange={(e) => setPriceVal(Number(e.target.value) || 0)}
                      className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-slate-100 disabled:text-slate-400 font-mono"
                      placeholder="0.00"
                      dir="ltr"
                    />
                  </div>

                  {/* Status Field */}
                  <div className="border border-slate-100 p-3 rounded-xl space-y-2 bg-slate-50/50">
                    <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-slate-700">
                      <input
                        type="checkbox"
                        checked={updateStatus}
                        onChange={(e) => setUpdateStatus(e.target.checked)}
                        className="rounded text-[#0d6efd] focus:ring-blue-500 w-4 h-4"
                      />
                      <span>تحديث حالة الأصناف</span>
                    </label>
                    <select
                      disabled={!updateStatus}
                      value={statusVal}
                      onChange={(e) => setStatusVal(e.target.value)}
                      className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-slate-100 disabled:text-slate-400 font-bold"
                    >
                      <option value="نشط">نشط</option>
                      <option value="موقوف">موقوف</option>
                    </select>
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-[#0d6efd] hover:bg-blue-700 text-white py-2 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 shadow-sm"
                  >
                    <Save className="w-4 h-4" />
                    حفظ وتحديث الحقول المحددة
                  </button>
                </form>
              )}

              {/* TAB 2: Locations Assignment */}
              {activeTab === 'locations' && (
                <div className="space-y-4">
                  {/* Select warehouse */}
                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-slate-500">مستودع الإسناد</label>
                    <select
                      value={selectedStoreId}
                      onChange={(e) => setSelectedStoreId(e.target.value)}
                      className="w-full border border-slate-300 rounded-xl px-2.5 py-1.5 text-xs outline-none focus:ring-2 focus:ring-blue-500 font-bold text-slate-700"
                    >
                      {stores.map(s => (
                        <option key={s.id} value={s.id}>{s.name}</option>
                      ))}
                    </select>
                  </div>

                  {/* Select zone */}
                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-slate-500">القطاع / المنطقة</label>
                    <div className="flex bg-slate-100 p-0.5 rounded-lg border border-slate-200">
                      {['A', 'B', 'C', 'D'].map(z => (
                        <button
                          key={z}
                          type="button"
                          onClick={() => { setSelectedZone(z); setSelectedCell(null); }}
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

                  {/* Interactive Visual Map Card */}
                  <div className="border border-slate-200 rounded-xl overflow-hidden bg-white">
                    <div className="bg-slate-50 p-2 border-b border-slate-200 text-center text-[10px] font-bold text-slate-500">
                      مخطط الرفوف: انقر لتحديد موقع الإسناد
                    </div>

                    <div className="p-3 space-y-3">
                      {shelves.map(shelfNum => (
                        <div key={shelfNum} className="relative bg-slate-50/50 p-2 rounded border border-slate-100">
                          <span className="absolute top-1 right-2 text-[9px] text-slate-400 font-bold">الرف {shelfNum}</span>
                          <div className="grid grid-cols-6 gap-1.5 mt-3.5">
                            {bins.map(binNum => {
                              const isSelected = selectedCell?.shelf === shelfNum && selectedCell?.bin === binNum;
                              
                              return (
                                <button
                                  key={binNum}
                                  type="button"
                                  onClick={() => setSelectedCell({ shelf: shelfNum, bin: binNum })}
                                  className={cn(
                                    "p-1.5 rounded text-[10px] font-bold border transition-all text-center",
                                    isSelected
                                      ? "bg-blue-50 border-blue-400 text-blue-700 font-mono shadow-sm"
                                      : "border-slate-200 bg-white hover:border-blue-200 text-slate-500 font-mono"
                                  )}
                                >
                                  {selectedZone}-{shelfNum}-{binNum}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {selectedCell && (
                    <div className="bg-blue-50 border border-blue-100 p-3 rounded-xl text-center space-y-3">
                      <span className="text-[11px] font-bold text-blue-900 block">
                        الموقع المحدد: قطاع {selectedZone} &bull; رف {selectedCell.shelf} &bull; موقع {selectedCell.bin}
                      </span>

                      <div className="grid grid-cols-1 gap-2">
                        <button
                          type="button"
                          onClick={() => handleApplyLocations(false)}
                          className="bg-[#0d6efd] hover:bg-blue-700 text-white py-1.5 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-sm"
                        >
                          <MapPin className="w-3.5 h-3.5" />
                          إسناد هذا الموقع مجمعاً
                        </button>
                        <button
                          type="button"
                          onClick={() => handleApplyLocations(true)}
                          className="bg-red-500 hover:bg-red-600 text-white py-1.5 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-sm"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          مسح المواقع السابقة والإسناد
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
