import React, { useState } from 'react';
import { useHr, AdjustmentRecord } from '../../contexts/HrContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { 
  Award, 
  TrendingDown, 
  Check, 
  Plus, 
  X,
  Calendar,
  AlertOctagon,
  Info
} from 'lucide-react';

export function HrAdjustments() {
  const { lang, dir } = useLanguage();
  const { 
    employees, 
    adjustments, 
    currentRole,
    addAdjustment, 
    approveAdjustment 
  } = useHr();

  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form states
  const [formData, setFormData] = useState({
    employeeId: '',
    type: 'reward' as AdjustmentRecord['type'],
    amount: 100,
    date: new Date().toISOString().split('T')[0],
    reason: ''
  });

  // Permissions check
  const isEmployee = currentRole === 'employee';
  const canApprove = currentRole === 'admin' || currentRole === 'hr_manager' || currentRole === 'payroll_officer';

  // Filter list of adjustments
  // Employee can only see their own adjustments
  let filteredAdjustments = adjustments;
  if (isEmployee) {
    filteredAdjustments = adjustments.filter(a => a.employeeId === 'EMP-0002'); // Mock employee
  }

  const handleOpenAdd = () => {
    setFormData({
      employeeId: isEmployee ? 'EMP-0002' : employees[0]?.id || '',
      type: 'reward',
      amount: 250,
      date: new Date().toISOString().split('T')[0],
      reason: ''
    });
    setIsModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.employeeId) {
      alert('يرجى تحديد الموظف!');
      return;
    }

    if (formData.amount <= 0) {
      alert('المبلغ يجب أن يكون أكبر من الصفر!');
      return;
    }

    addAdjustment({
      employeeId: formData.employeeId,
      type: formData.type,
      amount: formData.amount,
      date: formData.date,
      reason: formData.reason
    });

    setIsModalOpen(false);
    alert('تم إضافة التسوية بنجاح وبانتظار اعتماد المسؤول لتطبيقها في الراتب.');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">الجزاءات والمكافآت (التسويات المالية)</h1>
          <p className="text-sm text-slate-400 mt-1">إضافة وإقرار الحوافز والمكافآت للموظفين المتميزين، أو الخصومات والجزاءات التأديبية وربطها بالرواتب.</p>
        </div>
        {!isEmployee && (
          <button 
            onClick={handleOpenAdd}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-lg font-bold text-sm cursor-pointer"
          >
            <Plus className="h-4.5 w-4.5" />
            إضافة مكافأة / خصم
          </button>
        )}
      </div>

      {/* Info details for employees */}
      {isEmployee && (
        <div className="bg-blue-50 border border-blue-200 text-blue-800 p-4 rounded-xl flex items-center gap-3">
          <Info className="h-5 w-5 text-blue-600 shrink-0" />
          <div className="text-xs">
            يمكنك الاطلاع هنا على كافة الحوافز الإضافية أو الخصومات التأديبية المعتمدة لك من قبل إدارة الموارد البشرية والحسابات.
          </div>
        </div>
      )}

      {/* Adjustments Table List */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b bg-slate-50/40">
          <h4 className="font-bold text-slate-700 text-xs">سجل الحوافز، المكافآت، الخصومات والجزاءات المقررة</h4>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-right text-slate-500">
            <thead className="text-xs text-slate-500 bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-5 py-3.5 font-semibold text-slate-600 whitespace-nowrap">الموظف</th>
                <th className="px-5 py-3.5 font-semibold text-slate-600 whitespace-nowrap">نوع الحركة</th>
                <th className="px-5 py-3.5 font-semibold text-slate-600 whitespace-nowrap">التاريخ</th>
                <th className="px-5 py-3.5 font-semibold text-slate-600 whitespace-nowrap">المبلغ</th>
                <th className="px-5 py-3.5 font-semibold text-slate-600 whitespace-nowrap">السبب والبيان</th>
                <th className="px-5 py-3.5 font-semibold text-slate-600 whitespace-nowrap">الموقف المالي</th>
                {canApprove && <th className="px-5 py-3.5 font-semibold text-slate-600 text-center whitespace-nowrap">الاعتماد</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-xs">
              {filteredAdjustments.length === 0 ? (
                <tr>
                  <td colSpan={canApprove ? 7 : 6} className="px-5 py-8 text-center text-slate-400 font-medium">لا توجد تسويات مالية مسجلة.</td>
                </tr>
              ) : (
                filteredAdjustments.map((adj) => {
                  const emp = employees.find(e => e.id === adj.employeeId);
                  const isPositive = adj.type === 'reward' || adj.type === 'incentive';

                  return (
                    <tr key={adj.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3.5 font-bold text-slate-800 whitespace-nowrap">
                        <p>{emp?.name}</p>
                        <p className="text-slate-400 text-[10px] font-mono mt-0.5">{emp?.employeeCode}</p>
                      </td>
                      <td className="px-5 py-3.5 whitespace-nowrap">
                        <span className={`px-2 py-0.5 rounded-full font-bold text-[9px] flex items-center gap-1 w-max ${
                          isPositive ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-rose-50 text-rose-700 border border-rose-100'
                        }`}>
                          {isPositive ? <Award className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                          {adj.type === 'reward' ? 'مكافأة تميز' :
                           adj.type === 'incentive' ? 'حوافز إضافية' :
                           adj.type === 'deduction' ? 'خصم مالي' : 'جزاء تأديبي'}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 whitespace-nowrap font-mono text-slate-400">
                        {adj.date}
                      </td>
                      <td className={`px-5 py-3.5 whitespace-nowrap font-black font-mono text-sm ${
                        isPositive ? 'text-emerald-600' : 'text-rose-600'
                      }`}>
                        {isPositive ? '+' : '-'}{adj.amount.toLocaleString()} ر.س
                      </td>
                      <td className="px-5 py-3.5 max-w-xs truncate text-slate-500" title={adj.reason}>
                        {adj.reason || '-'}
                      </td>
                      <td className="px-5 py-3.5 whitespace-nowrap">
                        <span className={`px-2 py-0.5 rounded-full font-bold text-[9px] ${
                          adj.status === 'applied' ? 'bg-blue-100 text-blue-800 border border-blue-200' :
                          adj.status === 'approved' ? 'bg-emerald-100 text-emerald-800 border border-emerald-200 font-bold' :
                          'bg-amber-100 text-amber-800 border border-amber-200'
                        }`}>
                          {adj.status === 'applied' ? 'صُرفت بمسير الرواتب' :
                           adj.status === 'approved' ? 'معتمدة للخصم/الإضافة' : 'بانتظار موافقة الإدارة'}
                        </span>
                      </td>
                      {canApprove && (
                        <td className="px-5 py-3.5 whitespace-nowrap text-center">
                          {adj.status === 'pending' ? (
                            <button 
                              onClick={() => { if(confirm('هل توافق على اعتماد وتطبيق هذه التسوية؟')) approveAdjustment(adj.id); }}
                              className="p-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-md border border-emerald-200 cursor-pointer"
                              title="اعتماد وتأكيد"
                            >
                              <Check className="h-4 w-4" />
                            </button>
                          ) : '-'}
                        </td>
                      )}
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Adjustment Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm" dir={dir}>
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden flex flex-col">
            <div className="flex justify-between items-center p-5 border-b border-slate-200 bg-slate-50/50">
              <h3 className="font-bold text-base text-slate-800">إضافة تسوية مالية (مكافأة / خصم)</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-5 space-y-4 text-slate-700 text-xs">
              <div>
                <label className="block font-bold text-slate-600 mb-1">الموظف المعني *</label>
                <select
                  value={formData.employeeId}
                  onChange={(e) => setFormData({...formData, employeeId: e.target.value})}
                  className="w-full bg-white border border-slate-300 rounded-lg py-2 px-3 text-xs outline-none focus:ring-2 focus:ring-blue-500/30 font-bold"
                  required
                >
                  <option value="">اختر الموظف...</option>
                  {employees.map(e => <option key={e.id} value={e.id}>{e.name} ({e.employeeCode})</option>)}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-600 mb-1">نوع العملية *</label>
                  <select
                    value={formData.type}
                    onChange={(e) => setFormData({...formData, type: e.target.value as any})}
                    className="w-full bg-white border border-slate-300 rounded-lg py-2 px-3 text-xs outline-none focus:ring-2 focus:ring-blue-500/30 font-bold"
                  >
                    <option value="reward">مكافأة تميز (+)</option>
                    <option value="incentive">حوافز إضافية (+)</option>
                    <option value="deduction">خصم مالي (-)</option>
                    <option value="penalty">جزاء تأديبي (-)</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-600 mb-1">المبلغ (ريال) *</label>
                  <input 
                    type="number"
                    required
                    min={1}
                    value={formData.amount}
                    onChange={(e) => setFormData({...formData, amount: Number(e.target.value)})}
                    className="w-full bg-white border border-slate-300 rounded-lg py-2 px-3 text-xs outline-none focus:ring-2 focus:ring-blue-500/30 font-bold font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-600 mb-1">تاريخ الاستحقاق *</label>
                <input 
                  type="date"
                  required
                  value={formData.date}
                  onChange={(e) => setFormData({...formData, date: e.target.value})}
                  className="w-full bg-white border border-slate-300 rounded-lg py-2 px-3 text-xs outline-none focus:ring-2 focus:ring-blue-500/30 font-mono"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-600 mb-1">السبب وتفاصيل المبرر *</label>
                <textarea 
                  rows={3}
                  required
                  value={formData.reason}
                  onChange={(e) => setFormData({...formData, reason: e.target.value})}
                  className="w-full bg-white border border-slate-300 rounded-lg py-2 px-3 text-xs outline-none focus:ring-2 focus:ring-blue-500/30"
                  placeholder="يرجى كتابة الشرح والتفصيل المحاسبي بالتفصيل..."
                />
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t">
                <button 
                  type="button" 
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 font-bold bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg cursor-pointer"
                >
                  إلغاء
                </button>
                <button 
                  type="submit"
                  className="px-4 py-2 font-bold bg-blue-600 hover:bg-blue-700 text-white rounded-lg cursor-pointer"
                >
                  إضافة التسوية
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
