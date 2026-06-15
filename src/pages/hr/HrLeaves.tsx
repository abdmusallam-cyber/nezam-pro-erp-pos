import React, { useState } from 'react';
import { useHr, LeaveRequest } from '../../contexts/HrContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { 
  Calendar, 
  Check, 
  X, 
  AlertTriangle, 
  User, 
  Briefcase, 
  Plus, 
  Info,
  Clock
} from 'lucide-react';

export function HrLeaves() {
  const { lang, dir } = useLanguage();
  const { 
    employees, 
    leaves, 
    currentRole,
    applyLeave, 
    approveLeave, 
    rejectLeave 
  } = useHr();

  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form states
  const [formData, setFormData] = useState({
    employeeId: '',
    leaveType: 'annual' as LeaveRequest['leaveType'],
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0],
    reason: ''
  });

  // Permissions check
  const isEmployee = currentRole === 'employee';
  const canApprove = currentRole === 'admin' || currentRole === 'hr_manager';

  // Filter list of leaves
  // Employee can only see their own requests
  let filteredLeaves = leaves;
  if (isEmployee) {
    filteredLeaves = leaves.filter(l => l.employeeId === 'EMP-0002'); // Mock employee
  }

  const handleOpenAdd = () => {
    setFormData({
      employeeId: isEmployee ? 'EMP-0002' : employees[0]?.id || '',
      leaveType: 'annual',
      startDate: new Date().toISOString().split('T')[0],
      endDate: new Date().toISOString().split('T')[0],
      reason: ''
    });
    setIsModalOpen(true);
  };

  const handleApply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.employeeId) {
      alert('يرجى اختيار الموظف!');
      return;
    }

    // Calculate days
    const start = new Date(formData.startDate);
    const end = new Date(formData.endDate);
    if (end < start) {
      alert('تاريخ النهاية لا يمكن أن يكون قبل تاريخ البداية!');
      return;
    }

    const diffTime = Math.abs(end.getTime() - start.getTime());
    const days = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1; // inclusive

    // Check balance if annual leave
    const emp = employees.find(e => e.id === formData.employeeId);
    if (formData.leaveType === 'annual' && emp && emp.leaveBalance < days) {
      alert(`عذراً! رصيد الموظف المتبقي (${emp.leaveBalance} يوم) لا يكفي لطلب هذه الإجازة (${days} يوم)!`);
      return;
    }

    applyLeave({
      employeeId: formData.employeeId,
      leaveType: formData.leaveType,
      startDate: formData.startDate,
      endDate: formData.endDate,
      days,
      reason: formData.reason
    });

    setIsModalOpen(false);
    alert('تم تقديم طلب الإجازة بنجاح وهو بانتظار الاعتماد المباشر.');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">إدارة الإجازات والمأموريات</h1>
          <p className="text-sm text-slate-400 mt-1">تقديم ومتابعة طلبات الإجازات السنوية والمرضية وبدون راتب للموظفين والمصادقة عليها.</p>
        </div>
        <button 
          onClick={handleOpenAdd}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-lg font-bold text-sm cursor-pointer"
        >
          <Plus className="h-4.5 w-4.5" />
          طلب إجازة جديدة
        </button>
      </div>

      {/* Info banner for Employees */}
      {isEmployee && (
        <div className="bg-blue-50 border border-blue-200 text-blue-800 p-4 rounded-xl flex items-center gap-3">
          <Info className="h-5 w-5 text-blue-600 shrink-0" />
          <div className="text-xs">
            <span className="font-bold">رصيدك الحالي للإجازات السنوية: </span>
            <span className="font-black text-sm text-blue-700">
              {employees.find(e => e.id === 'EMP-0002')?.leaveBalance || 0} يوم عمل
            </span>
          </div>
        </div>
      )}

      {/* Leaves Request List */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b bg-slate-50/40">
          <h4 className="font-bold text-slate-700 text-xs">سجل طلبات وحركات الإجازات والمأموريات</h4>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-right text-slate-500">
            <thead className="text-xs text-slate-500 bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-5 py-3.5 font-semibold text-slate-600 whitespace-nowrap">الموظف</th>
                <th className="px-5 py-3.5 font-semibold text-slate-600 whitespace-nowrap">نوع الإجازة</th>
                <th className="px-5 py-3.5 font-semibold text-slate-600 whitespace-nowrap">الفترة الزمنية</th>
                <th className="px-5 py-3.5 font-semibold text-slate-600 whitespace-nowrap">عدد الأيام</th>
                <th className="px-5 py-3.5 font-semibold text-slate-600 whitespace-nowrap">السبب والبيان</th>
                <th className="px-5 py-3.5 font-semibold text-slate-600 whitespace-nowrap">الحالة</th>
                {canApprove && <th className="px-5 py-3.5 font-semibold text-slate-600 text-center whitespace-nowrap">الاعتماد</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-xs">
              {filteredLeaves.length === 0 ? (
                <tr>
                  <td colSpan={canApprove ? 7 : 6} className="px-5 py-8 text-center text-slate-400 font-medium">لا توجد طلبات إجازة مسجلة.</td>
                </tr>
              ) : (
                filteredLeaves.map((req) => {
                  const emp = employees.find(e => e.id === req.employeeId);
                  return (
                    <tr key={req.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3.5 font-bold text-slate-800 whitespace-nowrap">
                        <p>{emp?.name}</p>
                        <p className="text-slate-400 text-[10px] font-mono mt-0.5">{emp?.employeeCode}</p>
                      </td>
                      <td className="px-5 py-3.5 whitespace-nowrap">
                        <span className="font-semibold text-slate-800">
                          {req.leaveType === 'annual' ? 'إجازة سنوية' :
                           req.leaveType === 'sick' ? 'إجازة مرضية' :
                           req.leaveType === 'unpaid' ? 'بدون راتب' : 'مأمورية عمل رسمية'}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 whitespace-nowrap font-mono text-slate-500">
                        من {req.startDate} إلى {req.endDate}
                      </td>
                      <td className="px-5 py-3.5 whitespace-nowrap font-bold text-slate-800 font-mono">
                        {req.days} يوم
                      </td>
                      <td className="px-5 py-3.5 max-w-xs truncate text-slate-500" title={req.reason}>
                        {req.reason || '-'}
                      </td>
                      <td className="px-5 py-3.5 whitespace-nowrap">
                        <span className={`px-2 py-0.5 rounded-full font-bold text-[9px] ${
                          req.status === 'approved' ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' :
                          req.status === 'rejected' ? 'bg-red-100 text-red-800 border border-red-200' :
                          'bg-amber-100 text-amber-800 border border-amber-200'
                        }`}>
                          {req.status === 'approved' ? `معتمدة (${req.approvedBy || 'المسؤول'})` :
                           req.status === 'rejected' ? 'مرفوضة' : 'بانتظار الموافقة'}
                        </span>
                      </td>
                      {canApprove && (
                        <td className="px-5 py-3.5 whitespace-nowrap text-center">
                          {req.status === 'pending' ? (
                            <div className="flex justify-center gap-1.5">
                              <button 
                                onClick={() => { if(confirm('هل توافق على اعتماد الإجازة؟')) approveLeave(req.id, 'مدير الموارد البشرية'); }}
                                className="p-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-md border border-emerald-200 cursor-pointer"
                                title="موافقة واعتماد"
                              >
                                <Check className="h-4 w-4" />
                              </button>
                              <button 
                                onClick={() => { if(confirm('هل تريد رفض طلب الإجازة؟')) rejectLeave(req.id); }}
                                className="p-1 bg-red-50 hover:bg-red-100 text-red-700 rounded-md border border-red-200 cursor-pointer"
                                title="رفض الطلب"
                              >
                                <X className="h-4 w-4" />
                              </button>
                            </div>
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

      {/* Apply Leave Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm" dir={dir}>
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden flex flex-col">
            <div className="flex justify-between items-center p-5 border-b border-slate-200 bg-slate-50/50">
              <h3 className="font-bold text-base text-slate-800">تقديم طلب إجازة أو مأمورية عمل</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleApply} className="p-5 space-y-4 text-slate-700 text-xs">
              {!isEmployee ? (
                <div>
                  <label className="block font-bold text-slate-600 mb-1">اختر الموظف *</label>
                  <select
                    value={formData.employeeId}
                    onChange={(e) => setFormData({...formData, employeeId: e.target.value})}
                    className="w-full bg-white border border-slate-300 rounded-lg py-2 px-3 text-xs outline-none focus:ring-2 focus:ring-blue-500/30 font-bold"
                    required
                  >
                    <option value="">اختر الموظف المعني...</option>
                    {employees.map(e => <option key={e.id} value={e.id}>{e.name} ({e.employeeCode})</option>)}
                  </select>
                </div>
              ) : null}

              <div>
                <label className="block font-bold text-slate-600 mb-1">نوع الإجازة المطلوبة *</label>
                <select
                  value={formData.leaveType}
                  onChange={(e) => setFormData({...formData, leaveType: e.target.value as any})}
                  className="w-full bg-white border border-slate-300 rounded-lg py-2 px-3 text-xs outline-none focus:ring-2 focus:ring-blue-500/30 font-bold"
                >
                  <option value="annual">إجازة سنوية (تخصم من الرصيد)</option>
                  <option value="sick">إجازة مرضية (تقرير طبي معتمد)</option>
                  <option value="unpaid">إجازة بدون راتب (استثنائية)</option>
                  <option value="mission">مأمورية عمل خارجية (مدفوعة الدوام)</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-600 mb-1">تاريخ البداية *</label>
                  <input 
                    type="date"
                    required
                    value={formData.startDate}
                    onChange={(e) => setFormData({...formData, startDate: e.target.value})}
                    className="w-full bg-white border border-slate-300 rounded-lg py-2 px-3 text-xs outline-none focus:ring-2 focus:ring-blue-500/30 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-600 mb-1">تاريخ النهاية *</label>
                  <input 
                    type="date"
                    required
                    value={formData.endDate}
                    onChange={(e) => setFormData({...formData, endDate: e.target.value})}
                    className="w-full bg-white border border-slate-300 rounded-lg py-2 px-3 text-xs outline-none focus:ring-2 focus:ring-blue-500/30 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-600 mb-1">السبب والشرح والبيان</label>
                <textarea 
                  rows={3}
                  value={formData.reason}
                  onChange={(e) => setFormData({...formData, reason: e.target.value})}
                  className="w-full bg-white border border-slate-300 rounded-lg py-2 px-3 text-xs outline-none focus:ring-2 focus:ring-blue-500/30"
                  placeholder="يرجى توضيح سبب الإجازة أو المأمورية والمكلف بالعهدة..."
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
                  إرسال الطلب
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
