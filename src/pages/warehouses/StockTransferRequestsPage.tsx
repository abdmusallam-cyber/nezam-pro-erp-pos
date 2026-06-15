import React, { useState } from 'react';
import { 
  ArrowRightLeft, Plus, Edit, Eye, Filter, Download, 
  Printer, Search, Calendar, FileQuestion, ChevronRight
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { Link, useNavigate } from 'react-router-dom';

const mockRequests = [
  { id: '1', code: 'TRQ-24-001', date: '2024-06-12', RequestingStore: 'مستودع فرع الرياض', SupplyingStore: 'المستودع الرئيسي', status: 'Pending', itemsCount: 4 },
  { id: '2', code: 'TRQ-24-002', date: '2024-06-13', RequestingStore: 'مستودع فرع جدة', SupplyingStore: 'المستودع الرئيسي', status: 'Approved', itemsCount: 15 },
  { id: '3', code: 'TRQ-24-003', date: '2024-06-14', RequestingStore: 'مستودع فرع الرياض', SupplyingStore: 'المستودع الرئيسي', status: 'Draft', itemsCount: 2 },
];

export function StockTransferRequestsPage() {
  const [data] = useState(mockRequests);
  const [search, setSearch] = useState('');
  const navigate = useNavigate();

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Draft': return 'bg-slate-100 text-slate-700 border-slate-200';
      case 'Pending': return 'bg-amber-100 text-amber-700 border-amber-200';
      case 'Approved': return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'Converted To Transfer': return 'bg-emerald-100 text-emerald-700 border-emerald-200';
      case 'Rejected': return 'bg-red-100 text-red-700 border-red-200';
      default: return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'Draft': return 'مسودة';
      case 'Pending': return 'قيد الانتظار';
      case 'Approved': return 'معتمد';
      case 'Converted To Transfer': return 'محول إلى أمر';
      case 'Rejected': return 'مرفوض';
      default: return status;
    }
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
            <h1 className="text-2xl font-bold text-slate-800">طلبات تحويل البضاعة</h1>
            <div className="flex items-center gap-2 mt-2 text-sm text-slate-500">
              <span>المخازن</span> / <span>أوامر الشغل</span> / <span>طلب تحويل بضاعة</span>
            </div>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
           <Link to="/warehouses/transfer-request/new" className="bg-[#0d6efd] text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700 transition shadow-sm flex items-center gap-2">
             <Plus className="w-4 h-4" /> طلب جديد
           </Link>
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
                 placeholder="بحث برقم الطلب..." 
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
           </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-right whitespace-nowrap">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
              <tr>
                <th className="px-4 py-3">رقم الطلب</th>
                <th className="px-4 py-3">التاريخ</th>
                <th className="px-4 py-3">المخزن الطالب</th>
                <th className="px-4 py-3">المخزن المورد</th>
                <th className="px-4 py-3 text-center">أصناف</th>
                <th className="px-4 py-3 text-center">الحالة</th>
                <th className="px-4 py-3 text-center">إجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.map(item => (
                <tr key={item.id} className="hover:bg-blue-50/30 transition-colors">
                  <td className="px-4 py-3 font-mono font-bold text-slate-700">{item.code}</td>
                  <td className="px-4 py-3 text-slate-600 flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-slate-400" /> {item.date}
                  </td>
                  <td className="px-4 py-3 text-slate-800">{item.RequestingStore}</td>
                  <td className="px-4 py-3 text-slate-800">{item.SupplyingStore}</td>
                  <td className="px-4 py-3 text-center font-bold text-slate-700">{item.itemsCount}</td>
                  <td className="px-4 py-3 text-center">
                    <span className={cn("px-2 py-1 text-xs rounded-md font-bold border", getStatusColor(item.status))}>
                      {getStatusLabel(item.status)}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <div className="flex items-center justify-center gap-1">
                      <button title="عرض" className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded transition"><Eye className="w-4 h-4" /></button>
                      <button title="تعديل" className="p-1.5 text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded transition"><Edit className="w-4 h-4" /></button>
                      {item.status === 'Approved' && (
                         <button onClick={() => navigate('/warehouses/transfer/new')} title="تحويل إلى مستند تحويل" className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded transition flex items-center gap-1 text-xs font-bold border border-emerald-200 ml-2">
                           <ArrowRightLeft className="w-3 h-3" /> تحويل
                         </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
