import React, { useState, useMemo } from 'react';
import { 
  Building2, Search, Filter, Download, Printer, Image as ImageIcon, Layers, ChevronRight
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { useSearchParams, Link } from 'react-router-dom';
import { useErp } from '../../contexts/ErpContext';

export function StoreBalances() {
  const [searchParams] = useSearchParams();
  const storeId = searchParams.get('store') || '1';

  const { stores, getStockForStore, currencyCode, currencySymbol } = useErp();

  const selectedStore = useMemo(() => {
    return stores.find(s => s.id === storeId) || stores[0];
  }, [stores, storeId]);

  const rawBalances = useMemo(() => {
    if (!selectedStore) return [];
    return getStockForStore(selectedStore.id);
  }, [selectedStore, getStockForStore]);

  const [search, setSearch] = useState('');

  const filteredBalances = useMemo(() => {
    return rawBalances.filter(item => {
      if (!search.trim() || search.trim() === '*') return true;
      const q = search.toLowerCase();
      return (
        item.name.toLowerCase().includes(q) ||
        item.code.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [rawBalances, search]);

  const stats = useMemo(() => {
    const totalItemsCount = filteredBalances.length;
    const totalQuantity = filteredBalances.reduce((acc, curr) => acc + (curr.balanceInStore || 0), 0);
    const totalValue = filteredBalances.reduce((acc, curr) => acc + ((curr.balanceInStore || 0) * (curr.avgCost || 0)), 0);
    return {
      totalItemsCount,
      totalQuantity,
      totalValue
    };
  }, [filteredBalances]);

  if (!selectedStore) {
    return (
      <div className="p-8 text-center text-slate-500 font-bold">
        خطأ: لم يتم العثور على المخزن المحدد في النظام.
      </div>
    );
  }

  return (
    <div className="space-y-6">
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
            <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
              <Building2 className="w-6 h-6 text-[#0d6efd]" />
              أرصدة المخزن: {selectedStore.name}
            </h1>
            <div className="flex items-center gap-2 mt-2 text-sm text-slate-500">
              <span>المخازن</span> / <span>المخازن</span> / <span>أرصدة المخزن ({selectedStore.code})</span>
            </div>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
           <Link to="/warehouses/transfer" className="bg-[#0d6efd] text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700 transition shadow-sm flex items-center gap-2">
             تحويل مخزني بين المخازن
           </Link>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white border text-center border-slate-200 rounded-xl p-4 shadow-sm flex flex-col items-center justify-center">
            <div className="text-slate-500 mb-1 font-medium text-sm">عدد أصناف المخزن</div>
            <div className="text-2xl font-bold text-slate-800">{stats.totalItemsCount}</div>
        </div>
        <div className="bg-white border text-center border-slate-200 rounded-xl p-4 shadow-sm flex flex-col items-center justify-center">
            <div className="text-slate-500 mb-1 font-medium text-sm">إجمالي كمية المخزون</div>
            <div className="text-2xl font-bold text-slate-800">{stats.totalQuantity}</div>
        </div>
        <div className="bg-white border text-center border-slate-200 rounded-xl p-4 shadow-sm flex flex-col items-center justify-center">
            <div className="text-slate-500 mb-1 font-medium text-sm">القيمة المالية المقدرة للمخزون</div>
            <div className="text-2xl font-bold text-blue-700">{stats.totalValue.toLocaleString()} {currencySymbol}</div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
        {/* Toolbar */}
        <div className="p-3 border-b border-slate-200 bg-slate-50 flex flex-wrap justify-between items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="relative w-64">
                <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input 
                  type="text" 
                  placeholder="بحث سريع بالاسم أو الكود..." 
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg pr-9 pl-3 py-1.5 text-sm outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                />
              </div>
              <button className="bg-white border border-slate-300 text-slate-700 px-3 py-1.5 rounded-lg text-sm font-medium hover:bg-slate-50 transition flex items-center gap-2">
                فلترة <Filter className="w-4 h-4" />
              </button>
            </div>
            <div className="flex items-center gap-2">
              <button className="text-slate-600 hover:text-[#0d6efd] hover:bg-blue-50 p-1.5 rounded transition" title="تصدير Excel"><Download className="w-4 h-4" /></button>
              <button className="text-slate-600 hover:text-[#0d6efd] hover:bg-blue-50 p-1.5 rounded transition" title="طباعة"><Printer className="w-4 h-4" /></button>
            </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-right whitespace-nowrap">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
              <tr>
                <th className="px-4 py-3">الصورة</th>
                <th className="px-4 py-3">كود الصنف</th>
                <th className="px-4 py-3">اسم الصنف</th>
                <th className="px-4 py-3 text-center">الوحدة</th>
                <th className="px-4 py-3 text-center text-blue-800 bg-blue-50/50">الرصيد في {selectedStore.name}</th>
                <th className="px-4 py-3 text-amber-600 text-center">محجوز</th>
                <th className="px-4 py-3 text-emerald-600 text-center">متاح للبيع</th>
                <th className="px-4 py-3 text-left">متوسط التكلفة</th>
                <th className="px-4 py-3 text-left font-mono">قيمة المخزون الإجمالية</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredBalances.length === 0 ? (
                <tr>
                  <td colSpan={9} className="p-8 text-center text-slate-400 font-medium">
                    لا توجد أصناف في هذا المستودع حالياً.
                  </td>
                </tr>
              ) : (
                filteredBalances.map(item => (
                   <tr key={item.id} className="hover:bg-blue-50/30 transition-colors">
                    <td className="px-4 py-3">
                      <div className="w-10 h-10 rounded bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-400">
                        <ImageIcon className="w-5 h-5" />
                      </div>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs font-bold text-slate-700">{item.code}</td>
                    <td className="px-4 py-3 font-medium text-slate-800">{item.name}</td>
                    <td className="px-4 py-3 text-center text-slate-600">{item.unit}</td>
                    <td className="px-4 py-3 text-center font-bold text-blue-900 bg-blue-50/20">{item.balanceInStore || 0}</td>
                    <td className="px-4 py-3 text-center text-amber-600 font-medium">{item.reservedInStore || 0}</td>
                    <td className="px-4 py-3 text-center text-emerald-600 font-bold bg-emerald-50/50">{item.availableInStore || 0}</td>
                    <td className="px-4 py-3 text-left font-mono text-xs" dir="ltr">{(item.avgCost || 0).toFixed(2)} {currencySymbol}</td>
                    <td className="px-4 py-3 text-left font-mono font-bold text-blue-700 text-xs" dir="ltr">{((item.balanceInStore || 0) * (item.avgCost || 0)).toFixed(2)} {currencySymbol}</td>
                   </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
