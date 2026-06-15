import React from 'react';
import { Save, X, ArrowRightLeft, Plus, Trash2, Calendar, FileText } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export function StockTransferRequestForm() {
  const navigate = useNavigate();

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">إنشاء طلب تحويل بضاعة</h1>
          <div className="flex items-center gap-2 mt-2 text-sm text-slate-500">
            <span>المخازن</span> / <span>طلب تحويل بضاعة</span> / <span>جديد</span>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => navigate('/warehouses/transfer-request')} className="bg-white border border-slate-300 text-slate-700 px-4 py-2 rounded-lg font-medium hover:bg-slate-50 transition flex items-center gap-2">
            <X className="w-4 h-4" /> إلغاء
          </button>
          <button className="bg-emerald-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-emerald-700 transition shadow-sm flex items-center gap-2">
            <Save className="w-4 h-4" /> إرسال الطلب
          </button>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-6">
        <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-2">
          <FileText className="w-5 h-5 text-[#0d6efd]" />
          بيانات الطلب
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">رقم الطلب (تلقائي)</label>
            <input type="text" defaultValue="TRQ-24-004" disabled className="w-full border border-slate-200 rounded-lg px-3 py-2 outline-none bg-slate-50 text-slate-500 font-mono" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">تاريخ الطلب <span className="text-red-500">*</span></label>
            <div className="relative">
              <Calendar className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input type="date" defaultValue="2024-06-14" className="w-full border border-slate-300 rounded-lg pr-9 pl-3 py-2 outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">المخزن الطالب <span className="text-red-500">*</span></label>
            <select className="w-full border border-slate-300 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-emerald-500 font-medium text-emerald-800 bg-emerald-50/50">
              <option>مستودع فرع الرياض</option>
              <option>المستودع الرئيسي</option>
              <option>مستودع فرع جدة</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">المخزن المورد (المطلوب منه) <span className="text-red-500">*</span></label>
            <select className="w-full border border-slate-300 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500 font-medium text-blue-800 bg-blue-50/50">
              <option>المستودع الرئيسي</option>
              <option>مستودع فرع الرياض</option>
              <option>مستودع فرع جدة</option>
            </select>
          </div>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-4">
        <div className="flex justify-between items-center border-b border-slate-100 pb-2">
          <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
            <ArrowRightLeft className="w-5 h-5 text-[#0d6efd]" />
            الأصناف المطلوبة
          </h2>
          <button className="bg-blue-50 text-[#0d6efd] font-medium px-4 py-1.5 rounded-lg text-sm hover:bg-blue-100 transition flex items-center gap-2">
            <Plus className="w-4 h-4" /> إضافة صنف
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-right whitespace-nowrap">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
              <tr>
                <th className="px-4 py-3 w-12 text-center">#</th>
                <th className="px-4 py-3 min-w-[250px]">الصنف</th>
                <th className="px-4 py-3 w-32">الوحدة</th>
                <th className="px-4 py-3 w-32">الكمية المطلوبة</th>
                <th className="px-4 py-3">ملاحظات / مبرر الطلب</th>
                <th className="px-4 py-3 w-16 text-center">إجراء</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              <tr className="hover:bg-slate-50">
                <td className="px-4 py-3 text-center text-slate-400 font-medium">1</td>
                <td className="px-4 py-3">
                  <select className="w-full border border-slate-300 rounded px-2 py-1.5 outline-none focus:ring-2 focus:ring-blue-500 font-medium">
                    <option>لابتوب ديل - ITM-001</option>
                  </select>
                </td>
                <td className="px-4 py-3">
                  <select className="w-full border border-slate-300 rounded px-2 py-1.5 outline-none focus:ring-2 focus:ring-blue-500 text-slate-600">
                    <option>قطعة</option>
                  </select>
                </td>
                <td className="px-4 py-3">
                  <input type="number" defaultValue="20" className="w-full border border-slate-300 rounded px-2 py-1.5 outline-none focus:ring-2 focus:ring-blue-500 font-bold text-center" dir="ltr" />
                </td>
                <td className="px-4 py-3">
                  <input type="text" placeholder="نقص في مخزون الفرع" className="w-full border border-slate-300 rounded px-2 py-1.5 outline-none focus:ring-2 focus:ring-blue-500" />
                </td>
                <td className="px-4 py-3 text-center">
                  <button className="p-1.5 text-slate-400 hover:text-red-500 rounded bg-white hover:bg-red-50"><Trash2 className="w-4 h-4" /></button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
