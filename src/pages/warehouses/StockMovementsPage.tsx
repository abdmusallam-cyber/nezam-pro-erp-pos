import React, { useState } from 'react';
import { 
  FileText, Filter, Download, Printer, Search, Calendar, FileType, ChevronRight
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { Link } from 'react-router-dom';

const mockMovements = [
  { id: '1', docNo: 'REC-24-001', type: 'وارد (مشتريات)', item: 'لابتوب ديل', store: 'المستودع الرئيسي', qty: 50, user: 'أحمد محمد', date: '2024-06-10 10:30' },
  { id: '2', docNo: 'TRF-24-001', type: 'تحويل (صادر)', item: 'لابتوب ديل', store: 'المستودع الرئيسي', qty: -5, user: 'خالد عبدالله', date: '2024-06-11 11:00' },
  { id: '3', docNo: 'TRF-24-001', type: 'تحويل (وارد)', item: 'لابتوب ديل', store: 'مستودع فرع الرياض', qty: 5, user: 'محمد صالح', date: '2024-06-11 11:00' },
  { id: '4', docNo: 'ISS-24-010', type: 'صرف (مبيعات)', item: 'ورق A4', store: 'مستودع فرع الرياض', qty: -20, user: 'سالم فهد', date: '2024-06-12 09:15' },
];

export function StockMovementsPage() {
  const [data] = useState(mockMovements);
  const [search, setSearch] = useState('');

  const getTypeColor = (qty: number) => {
    return qty > 0 ? 'text-emerald-600 bg-emerald-50' : 'text-red-600 bg-red-50';
  };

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
            <h1 className="text-2xl font-bold text-slate-800">سجل الحركات المخزنية</h1>
            <div className="flex items-center gap-2 mt-2 text-sm text-slate-500">
              <span>المخازن</span> / <span>تقارير</span> / <span>سجل الحركات</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
         <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">المخزن</label>
            <select className="w-full border border-slate-300 rounded-lg px-3 py-2 outline-none text-sm"><option>الكل</option></select>
         </div>
         <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">الصنف</label>
            <select className="w-full border border-slate-300 rounded-lg px-3 py-2 outline-none text-sm"><option>الكل</option></select>
         </div>
         <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">نوع الحركة</label>
            <select className="w-full border border-slate-300 rounded-lg px-3 py-2 outline-none text-sm">
                <option>الكل</option>
                <option>وارد</option>
                <option>صرف</option>
                <option>تحويل</option>
            </select>
         </div>
         <div className="flex items-end">
            <button className="bg-blue-600 text-white w-full rounded-lg px-3 py-2 text-sm font-medium hover:bg-blue-700 transition">
              عرض التقرير
            </button>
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
                 placeholder="بحث..." 
                 value={search}
                 onChange={(e) => setSearch(e.target.value)}
                 className="w-full border border-slate-300 rounded-lg pr-9 pl-3 py-1.5 text-sm outline-none focus:ring-2 focus:ring-blue-500 bg-white"
               />
             </div>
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
                <th className="px-4 py-3">التاريخ والوقت</th>
                <th className="px-4 py-3">رقم المستند</th>
                <th className="px-4 py-3">نوع الحركة</th>
                <th className="px-4 py-3">الصنف</th>
                <th className="px-4 py-3">المخزن</th>
                <th className="px-4 py-3 text-center">الكمية</th>
                <th className="px-4 py-3">المستخدم</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.map(item => (
                <tr key={item.id} className="hover:bg-blue-50/30 transition-colors">
                  <td className="px-4 py-3 text-slate-600">{item.date}</td>
                  <td className="px-4 py-3 font-mono font-bold text-blue-600 cursor-pointer hover:underline">{item.docNo}</td>
                  <td className="px-4 py-3 font-medium text-slate-800">{item.type}</td>
                  <td className="px-4 py-3 font-bold text-slate-700">{item.item}</td>
                  <td className="px-4 py-3 text-slate-600">{item.store}</td>
                  <td className="px-4 py-3 text-center w-24">
                     <span className={cn("px-2 py-1 rounded font-bold block", getTypeColor(item.qty))}>
                        {item.qty > 0 ? '+' : ''}{item.qty}
                     </span>
                  </td>
                  <td className="px-4 py-3 text-slate-500">{item.user}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
