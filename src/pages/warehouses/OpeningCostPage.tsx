import React, { useState } from 'react';
import { 
  DollarSign, Package, Warehouse, Grid, Plus, Trash2, X, Search, 
  Sparkles, Info, Save, Layers, AlertTriangle, Calendar, FileText, Printer, Download,
  MapPin, ChevronRight
} from 'lucide-react';
import { useErp } from '../../contexts/ErpContext';
import { cn } from '../../lib/utils';
import { Link } from 'react-router-dom';

export function OpeningCostPage() {
  const { items, stores, stockBalances, openingCosts, addOpeningCost, deleteOpeningCost, currencyCode, currencySymbol } = useErp();
  
  // Form States
  const [selectedItemId, setSelectedItemId] = useState('');
  const [openingCost, setOpeningCost] = useState<number>(0);
  const [openingQty, setOpeningQty] = useState<number>(0);
  const [selectedStoreId, setSelectedStoreId] = useState(stores[0]?.id || '1');
  const [selectedZone, setSelectedZone] = useState('A');
  const [selectedCell, setSelectedCell] = useState<{ shelf: number; bin: number } | null>(null);

  // Search filter
  const [searchQuery, setSearchQuery] = useState('');

  // Fixed Rack coordinates
  const shelves = [1, 2, 3, 4];
  const bins = [1, 2, 3, 4, 5, 6];

  // Calculations
  const totalOpeningValue = openingCosts.reduce((sum, entry) => sum + (entry.openingCost * entry.openingQty), 0);
  const totalOpeningQty = openingCosts.reduce((sum, entry) => sum + entry.openingQty, 0);
  const uniqueItemsCount = Array.from(new Set(openingCosts.map(e => e.itemId))).length;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItemId) {
      alert('الرجاء اختيار الصنف أولاً.');
      return;
    }
    if (openingCost <= 0 || openingQty <= 0) {
      alert('الرجاء إدخال تكلفة وكمية أكبر من الصفر.');
      return;
    }
    if (!selectedCell) {
      alert('الرجاء النقر وتحديد موقع تخزين بصري (الرف والخانة) من المخطط الجغرافي.');
      return;
    }

    addOpeningCost({
      itemId: selectedItemId,
      storeId: selectedStoreId,
      zone: selectedZone,
      shelf: String(selectedCell.shelf),
      bin: String(selectedCell.bin),
      openingCost,
      openingQty
    });

    // Reset Form
    setSelectedItemId('');
    setOpeningCost(0);
    setOpeningQty(0);
    setSelectedCell(null);
    alert('تم إسناد وحفظ رصيد التكلفة الافتتاحية بنجاح!');
  };

  // Filter opening costs for table
  const filteredEntries = openingCosts.filter(entry => {
    const item = items.find(itm => itm.id === entry.itemId);
    if (!item) return false;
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
              <DollarSign className="w-7 h-7 text-[#0d6efd]" />
              تكلفة الوحدة الافتتاحية ورصيد البداية
            </h1>
            <div className="flex items-center gap-2 mt-2 text-sm text-slate-500">
              <span>المخازن</span> / <span>الضبط</span> / <span className="font-medium text-slate-700">تكلفة الوحدة الافتتاحية</span>
            </div>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="block text-xs font-semibold text-slate-400">إجمالي القيمة الافتتاحية</span>
            <span className="text-2xl font-bold text-blue-700 mt-1">
              {totalOpeningValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} <span className="text-xs font-normal text-slate-400">{currencySymbol}</span>
            </span>
          </div>
          <div className="bg-blue-50 p-3 rounded-xl text-blue-600">
            <DollarSign className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="block text-xs font-semibold text-slate-400">إجمالي الكميات الافتتاحية</span>
            <span className="text-2xl font-bold text-slate-800 mt-1">
              {totalOpeningQty.toLocaleString()} <span className="text-xs font-normal text-slate-400">وحدة</span>
            </span>
          </div>
          <div className="bg-indigo-50 p-3 rounded-xl text-indigo-600">
            <Layers className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="block text-xs font-semibold text-slate-400">أصناف تم تأسيس رصيدها</span>
            <span className="text-2xl font-bold text-emerald-700 mt-1">{uniqueItemsCount}</span>
          </div>
          <div className="bg-emerald-50 p-3 rounded-xl text-emerald-600">
            <Package className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="block text-xs font-semibold text-slate-400">حالة الربط بالمستودعات</span>
            <span className="text-base font-bold text-slate-800 mt-2 flex items-center gap-1">
              <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full inline-block"></span>
              مربوطة بالكامل
            </span>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl text-slate-400">
            <Warehouse className="w-6 h-6" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Right Panel: List of Configured Opening Costs */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-4 border-b border-slate-200 bg-slate-50/50 flex flex-wrap justify-between items-center gap-3">
              <div className="relative w-64">
                <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="بحث سريع باسم الصنف..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pr-9 pl-4 py-1.5 border border-slate-300 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 text-xs bg-white"
                />
              </div>

              {/* Action shortcuts */}
              <div className="flex gap-1">
                <button onClick={() => window.print()} className="text-slate-500 hover:text-blue-600 p-2 hover:bg-slate-100 rounded-lg transition" title="طباعة"><Printer className="w-4 h-4" /></button>
                <button onClick={() => window.print()} className="text-slate-500 hover:text-blue-600 p-2 hover:bg-slate-100 rounded-lg transition" title="تصدير PDF"><Download className="w-4 h-4" /></button>
                <button className="text-slate-500 hover:text-blue-600 p-2 hover:bg-slate-100 rounded-lg transition" title="تصدير Excel"><FileText className="w-4 h-4" /></button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-right text-sm whitespace-nowrap">
                <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
                  <tr>
                    <th className="px-4 py-3">الصنف</th>
                    <th className="px-4 py-3 text-center">المستودع</th>
                    <th className="px-4 py-3 text-center">الموقع الجغرافي</th>
                    <th className="px-4 py-3 text-left">التكلفة الافتتاحية</th>
                    <th className="px-4 py-3 text-center">الكمية الافتتاحية</th>
                    <th className="px-4 py-3 text-left">إجمالي القيمة التأسيسية</th>
                    <th className="px-4 py-3 text-center">التاريخ</th>
                    <th className="px-4 py-3 text-center w-16">إجراءات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredEntries.map(entry => {
                    const item = items.find(itm => itm.id === entry.itemId);
                    const store = stores.find(s => s.id === entry.storeId);
                    if (!item) return null;

                    return (
                      <tr key={entry.id} className="hover:bg-slate-50 transition-colors">
                        <td className="px-4 py-3">
                          <span className="font-bold text-slate-800 block text-xs">{item.name}</span>
                          <span className="font-mono text-[10px] text-slate-400 block mt-0.5">{item.code}</span>
                        </td>
                        <td className="px-4 py-3 text-center text-xs text-slate-600">{store?.name || 'مستودع غير معروف'}</td>
                        <td className="px-4 py-3 text-center">
                          <span className="bg-blue-50 text-blue-700 border border-blue-100 px-2 py-0.5 rounded-lg text-[10px] font-bold inline-flex items-center gap-0.5">
                            <MapPin className="w-3 h-3" />
                            {entry.zone}-R{entry.shelf}-B{entry.bin}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-left font-mono text-xs" dir="ltr">{entry.openingCost.toFixed(2)} {currencySymbol}</td>
                        <td className="px-4 py-3 text-center font-bold text-slate-700">{entry.openingQty} {item.unit}</td>
                        <td className="px-4 py-3 text-left font-mono font-bold text-blue-700" dir="ltr">{(entry.openingCost * entry.openingQty).toFixed(2)} {currencySymbol}</td>
                        <td className="px-4 py-3 text-center text-slate-400 font-mono text-[10px]">{entry.date}</td>
                        <td className="px-4 py-3 text-center">
                          <button
                            onClick={() => {
                              if (confirm('هل أنت متأكد من حذف هذا السجل وإعادة تعيين رصيد الصنف الافتتاحي بالمستودع؟')) {
                                deleteOpeningCost(entry.id);
                              }
                            }}
                            className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                            title="حذف السجل"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Left Panel: Add Opening Cost visual form */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden sticky top-6">
          <div className="p-4 border-b border-slate-200 bg-slate-50 flex items-center gap-2">
            <Plus className="w-5 h-5 text-blue-600" />
            <h3 className="font-bold text-slate-800 text-sm">تسجيل رصيد بداية وتكلفة صنف</h3>
          </div>

          <form onSubmit={handleSave} className="p-5 space-y-4">
            {/* Select Item */}
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-500">اختر الصنف *</label>
              <select
                required
                value={selectedItemId}
                onChange={(e) => setSelectedItemId(e.target.value)}
                className="w-full border border-slate-300 rounded-xl px-2.5 py-1.5 text-xs outline-none focus:ring-2 focus:ring-blue-500 font-bold text-slate-700"
              >
                <option value="">-- اختر صنفاً --</option>
                {items.map(item => (
                  <option key={item.id} value={item.id}>{item.name} ({item.code})</option>
                ))}
              </select>
            </div>

            {/* Cost and Qty Inputs */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-500">التكلفة الافتتاحية *</label>
                <div className="relative">
                  <input
                    type="number"
                    required
                    min="0.01"
                    step="any"
                    value={openingCost || ''}
                    onChange={(e) => setOpeningCost(Number(e.target.value) || 0)}
                    className="w-full border border-slate-300 rounded-xl pl-8 pr-3 py-1.5 text-xs outline-none focus:ring-2 focus:ring-blue-500 font-mono text-left"
                    placeholder="0.00"
                    dir="ltr"
                  />
                  <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[10px] text-slate-400">{currencyCode}</span>
                </div>
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-500">الكمية الافتتاحية *</label>
                <input
                  type="number"
                  required
                  min="1"
                  value={openingQty || ''}
                  onChange={(e) => setOpeningQty(Number(e.target.value) || 0)}
                  className="w-full border border-slate-300 rounded-xl px-3 py-1.5 text-xs outline-none focus:ring-2 focus:ring-blue-500 text-center font-bold"
                  placeholder="0"
                />
              </div>
            </div>

            {/* Warehouse destination selector */}
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-500">المستودع المستهدف</label>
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

            {/* Zone Selector */}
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

            {/* Visual 2D Rack Map Selector */}
            <div className="border border-slate-200 rounded-xl overflow-hidden bg-white">
              <div className="bg-slate-50 p-2 border-b border-slate-200 text-center text-[10px] font-bold text-slate-500">
                مخطط المواقع: انقر لتحديد موقع الصنف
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
              <div className="bg-blue-50 border border-blue-100 p-2.5 rounded-xl text-center text-[11px] font-bold text-blue-900">
                الموقع المختار: قطاع {selectedZone} &bull; رف {selectedCell.shelf} &bull; موقع {selectedCell.bin}
              </div>
            )}

            <button
              type="submit"
              className="w-full bg-[#0d6efd] hover:bg-blue-700 text-white py-2 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-sm"
            >
              <Save className="w-4 h-4" />
              حفظ وإسناد التكلفة ورصيد البداية
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
