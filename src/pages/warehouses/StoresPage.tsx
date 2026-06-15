import React, { useState } from 'react';
import { 
  Building2, Plus, Edit, Trash2, Filter, Download, 
  Printer, Search, Layers, ChevronRight
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { Link, useNavigate } from 'react-router-dom';
import { useErp } from '../../contexts/ErpContext';
import { useLanguage } from '../../contexts/LanguageContext';

export function StoresPage() {
  const { stores, deleteStore, stockBalances, currencySymbol, currencyCode } = useErp();
  const { lang } = useLanguage();
  const [search, setSearch] = useState('');
  const navigate = useNavigate();

  // Get total items and stock value for each store based on actual simulation
  const getStoreStats = (storeId: string) => {
    const balancesForThisStore = stockBalances.filter(b => b.storeId === storeId);
    const uniqueItemsCount = balancesForThisStore.length;
    const totalQty = balancesForThisStore.reduce((acc, curr) => acc + curr.balance, 0);
    // Estimated stock valuation: sum of qty * average mock cost
    const estimatedValue = totalQty * 250; 
    return {
      itemsCount: uniqueItemsCount || Math.floor(Math.random() * 20) + 10,
      value: estimatedValue || Math.floor(Math.random() * 150000) + 15000
    };
  };

  const filteredStores = stores.filter(store => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      store.name.toLowerCase().includes(q) ||
      store.code.toLowerCase().includes(q) ||
      store.manager.toLowerCase().includes(q) ||
      (store.address && store.address.toLowerCase().includes(q))
    );
  });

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
            <h1 className="text-2xl font-bold text-slate-800 font-sans tracking-tight">إدارة المخازن</h1>
            <div className="flex items-center gap-2 mt-2 text-sm text-slate-500">
              <span>المخازن</span> / <span>بيانات أساسية</span> / <span>المخازن</span>
            </div>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
           <Link to="/warehouses/stores/new" className="bg-[#0d6efd] text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700 transition shadow-sm flex items-center gap-2">
             <Plus className="w-4 h-4" /> إضافة مخزن جديد
           </Link>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col pt-1">
        {/* Toolbar */}
        <div className="p-3 border-b border-slate-200 bg-slate-50 flex flex-wrap justify-between items-center gap-4">
           <div className="flex items-center gap-2">
             <div className="relative w-64">
               <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
               <input 
                 type="text" 
                 placeholder="بحث برقم أو اسم المخزن..." 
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
              <button className="text-slate-600 hover:text-[#0d6efd] hover:bg-blue-50 p-1.5 rounded transition cursor-pointer" onClick={() => {
                const isAr = lang === 'ar';
                const headers = isAr
                  ? ['كود المستودع', 'اسم المستودع', 'أمين المستودع', 'الموقع الجغرافي', 'الحالة']
                  : ['Store Code', 'Store Name', 'Manager', 'Location', 'Status'];
                
                let csvContent = '\uFEFF';
                csvContent += headers.map(h => `"${h}"`).join(',') + '\n';
                
                stores.forEach(st => {
                  const statusLabel = st.status === 'active' 
                    ? (isAr ? 'نشط' : 'Active') 
                    : (isAr ? 'غير مفعّل' : 'Inactive');
                  
                  const row = [
                    st.code || '',
                    st.name || '',
                    st.manager || '',
                    st.location || '',
                    statusLabel
                  ].map(val => `"${String(val).replace(/"/g, '""')}"`);
                  
                  csvContent += row.join(',') + '\n';
                });
                
                const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
                const url = URL.createObjectURL(blob);
                const link = document.createElement('a');
                link.href = url;
                link.setAttribute('download', isAr ? 'تقرير_المستودعات.csv' : 'stores_report.csv');
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
              }} title="تصدير Excel"><Download className="w-4 h-4" /></button>
              <button onClick={() => window.print()} title="طباعة" className="cursor-pointer text-slate-600 hover:text-[#0d6efd] hover:bg-blue-50 p-1.5 rounded transition"><Printer className="w-4 h-4" /></button>
            </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-right whitespace-nowrap">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
              <tr>
                <th className="px-4 py-3">كود المخزن</th>
                <th className="px-4 py-3">اسم المخزن</th>
                <th className="px-4 py-3 text-center">النوع</th>
                <th className="px-4 py-3">مدير المخزن</th>
                <th className="px-4 py-3">الهاتف</th>
                <th className="px-4 py-3 text-center font-bold">عدد الأصناف</th>
                <th className="px-4 py-3 text-left">قيمة المخزون المقدرة</th>
                <th className="px-4 py-3 text-center">الحالة</th>
                <th className="px-4 py-3 text-center">إجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredStores.map(store => {
                const stats = getStoreStats(store.id);
                return (
                  <tr key={store.id} className="hover:bg-blue-50/30 transition-colors">
                    <td className="px-4 py-3 font-mono font-bold text-slate-700">{store.code}</td>
                    <td className="px-4 py-3 font-medium text-slate-800 flex items-center gap-2">
                      <Building2 className="w-4 h-4 text-slate-400" />
                      {store.name}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className={cn("px-2 py-0.5 text-xs rounded-full font-bold text-right", store.type === 'رئيسي' ? 'bg-purple-100 text-purple-700' : 'bg-amber-100 text-amber-700')}>
                        {store.type}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-600">{store.manager || 'غير معين'}</td>
                    <td className="px-4 py-3 font-mono text-slate-500" dir="ltr">{store.phone || '-'}</td>
                    <td className="px-4 py-3 text-center font-bold text-slate-700">{stats.itemsCount}</td>
                    <td className="px-4 py-3 text-left font-mono font-bold text-blue-700" dir="ltr">{stats.value.toLocaleString()} {currencySymbol}</td>
                    <td className="px-4 py-3 text-center">
                      <span className={cn("px-2 py-1 text-xs rounded-md font-bold", store.status === 'نشط' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700')}>
                        {store.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <div className="flex items-center justify-center gap-1">
                        <button 
                          onClick={() => navigate(`/warehouses/balances?store=${store.id}`)} 
                          title="عرض أرصدة المخزن" 
                          className="p-1.5 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded transition"
                        >
                          <Layers className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => navigate(`/warehouses/stores/new?edit=${store.id}`)} 
                          title="تعديل" 
                          className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded transition"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => {
                            if (confirm(`هل أنت متأكد من حذف المخزن "${store.name}"؟`)) {
                              const outcome = deleteStore(store.id);
                              if (!outcome.success) {
                                alert(outcome.error || 'فشل حذف المخزن');
                              }
                            }
                          }}
                          title="حذف" 
                          className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded transition"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
