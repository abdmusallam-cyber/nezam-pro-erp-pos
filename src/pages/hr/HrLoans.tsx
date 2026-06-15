import React, { useState } from 'react';
import { useHr, LoanRequest } from '../../contexts/HrContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { 
  DollarSign, 
  Check, 
  X, 
  Plus, 
  Info,
  Calendar,
  Percent,
  Layers
} from 'lucide-react';

export function HrLoans() {
  const { lang, dir } = useLanguage();
  const { 
    employees, 
    loans, 
    currentRole,
    applyLoan, 
    approveLoan, 
    rejectLoan 
  } = useHr();

  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form states
  const [formData, setFormData] = useState({
    employeeId: '',
    amount: 1000,
    installments: 3,
    startDate: new Date().toISOString().split('T')[0]
  });

  // Permissions check
  const isEmployee = currentRole === 'employee';
  const canApprove = currentRole === 'admin' || currentRole === 'payroll_officer' || currentRole === 'hr_manager';

  // Filter list of loans
  // Employee can only see their own loans
  let filteredLoans = loans;
  if (isEmployee) {
    filteredLoans = loans.filter(l => l.employeeId === 'EMP-0002'); // Mock employee
  }

  const handleOpenAdd = () => {
    setFormData({
      employeeId: isEmployee ? 'EMP-0002' : employees[0]?.id || '',
      amount: 3000,
      installments: 3,
      startDate: new Date().toISOString().split('T')[0]
    });
    setIsModalOpen(true);
  };

  const handleApply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.employeeId) {
      alert('يرجى اختيار الموظف المعني!');
      return;
    }

    if (formData.amount <= 0 || formData.installments <= 0) {
      alert('القيم المدخلة يجب أن تكون أكبر من الصفر!');
      return;
    }

    // Monthly deduction calculation
    const monthlyDeduction = Number((formData.amount / formData.installments).toFixed(2));
    
    // Set due date to start date + installments months
    const start = new Date(formData.startDate);
    const due = new Date(start.setMonth(start.getMonth() + formData.installments));
    const dueDate = due.toISOString().split('T')[0];

    applyLoan({
      employeeId: formData.employeeId,
      amount: formData.amount,
      installments: formData.installments,
      monthlyDeduction,
      startDate: formData.startDate,
      dueDate
    });

    setIsModalOpen(false);
    alert('تم تقديم طلب السلفة بنجاح وهو بانتظار الاعتماد المالي.');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">إدارة السلف والقروض المالية</h1>
          <p className="text-sm text-slate-400 mt-1">تلقي طلبات السلف المالية الممنوحة للموظفين، وتحديد قيمة الأقساط الشهرية المقتطعة تلقائياً.</p>
        </div>
        <button 
          onClick={handleOpenAdd}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-lg font-bold text-sm cursor-pointer"
        >
          <Plus className="h-4.5 w-4.5" />
          طلب سلفة جديدة
        </button>
      </div>

      {/* Info banner for Employees */}
      {isEmployee && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-4 rounded-xl flex items-center gap-3">
          <Info className="h-5 w-5 text-emerald-600 shrink-0" />
          <div className="text-xs">
            <span className="font-bold">مجموع السلف الجارية المتبقية عليك: </span>
            <span className="font-black text-sm text-emerald-700 font-mono">
              {loans
                .filter(l => l.employeeId === 'EMP-0002' && l.status === 'active')
                .reduce((sum, l) => sum + (l.amount - l.paidAmount), 0)
                .toLocaleString()} ر.س
            </span>
          </div>
        </div>
      )}

      {/* Loans Request List */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b bg-slate-50/40">
          <h4 className="font-bold text-slate-700 text-xs">سجل حركة القروض ومتابعة السداد التلقائي</h4>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-right text-slate-500">
            <thead className="text-xs text-slate-500 bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-5 py-3.5 font-semibold text-slate-600 whitespace-nowrap">الموظف</th>
                <th className="px-5 py-3.5 font-semibold text-slate-600 whitespace-nowrap">قيمة السلفة</th>
                <th className="px-5 py-3.5 font-semibold text-slate-600 whitespace-nowrap">الأقساط الشهرية</th>
                <th className="px-5 py-3.5 font-semibold text-slate-600 whitespace-nowrap">تاريخ البداية والاستحقاق</th>
                <th className="px-5 py-3.5 font-semibold text-slate-600 whitespace-nowrap">موقف السداد</th>
                <th className="px-5 py-3.5 font-semibold text-slate-600 whitespace-nowrap">الحالة</th>
                {canApprove && <th className="px-5 py-3.5 font-semibold text-slate-600 text-center whitespace-nowrap">الاعتماد</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-xs">
              {filteredLoans.length === 0 ? (
                <tr>
                  <td colSpan={canApprove ? 7 : 6} className="px-5 py-8 text-center text-slate-400 font-medium">لا توجد سلف مسجلة حالياً.</td>
                </tr>
              ) : (
                filteredLoans.map((loan) => {
                  const emp = employees.find(e => e.id === loan.employeeId);
                  const progressPercent = Math.min(100, Math.round((loan.paidAmount / loan.amount) * 100));

                  return (
                    <tr key={loan.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3.5 font-bold text-slate-800 whitespace-nowrap">
                        <p>{emp?.name}</p>
                        <p className="text-slate-400 text-[10px] font-mono mt-0.5">{emp?.employeeCode}</p>
                      </td>
                      <td className="px-5 py-3.5 whitespace-nowrap font-bold text-slate-800 font-mono">
                        {loan.amount.toLocaleString()} ر.س
                      </td>
                      <td className="px-5 py-3.5 whitespace-nowrap font-bold text-slate-500 font-mono">
                        {loan.monthlyDeduction.toLocaleString()} ر.س / {loan.installments} شهور
                      </td>
                      <td className="px-5 py-3.5 whitespace-nowrap font-mono text-slate-400">
                        <p>تبدأ: {loan.startDate}</p>
                        <p className="mt-0.5">تستحق: {loan.dueDate}</p>
                      </td>
                      <td className="px-5 py-3.5 whitespace-nowrap font-semibold">
                        <div className="w-32">
                          <div className="flex justify-between text-[10px] mb-1 font-bold">
                            <span>{loan.paidAmount.toLocaleString()} ر.س</span>
                            <span>{progressPercent}%</span>
                          </div>
                          <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden border">
                            <div className="bg-emerald-500 h-1.5 rounded-full" style={{ width: `${progressPercent}%` }}></div>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 whitespace-nowrap">
                        <span className={`px-2 py-0.5 rounded-full font-bold text-[9px] ${
                          loan.status === 'active' ? 'bg-blue-50 text-blue-700 border border-blue-200' :
                          loan.status === 'paid' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 font-black' :
                          loan.status === 'rejected' ? 'bg-red-50 text-red-700 border border-red-200' :
                          'bg-amber-50 text-amber-700 border border-amber-200'
                        }`}>
                          {loan.status === 'active' ? 'جارية الخصم' :
                           loan.status === 'paid' ? 'مسددة بالكامل' :
                           loan.status === 'rejected' ? 'مرفوضة مالياً' : 'بانتظار الاعتماد'}
                        </span>
                      </td>
                      {canApprove && (
                        <td className="px-5 py-3.5 whitespace-nowrap text-center">
                          {loan.status === 'pending' ? (
                            <div className="flex justify-center gap-1.5">
                              <button 
                                onClick={() => { if(confirm('هل توافق على اعتماد صرف هذه السلفة للموظف؟')) approveLoan(loan.id); }}
                                className="p-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-md border border-emerald-200 cursor-pointer"
                                title="موافقة وصرف"
                              >
                                <Check className="h-4 w-4" />
                              </button>
                              <button 
                                onClick={() => { if(confirm('هل تريد رفض طلب السلفة؟')) rejectLoan(loan.id); }}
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

      {/* Apply Loan Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm" dir={dir}>
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden flex flex-col">
            <div className="flex justify-between items-center p-5 border-b border-slate-200 bg-slate-50/50">
              <h3 className="font-bold text-base text-slate-800">تقديم طلب سلفة مالية للموظف</h3>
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
                    <option value="">اختر الموظف...</option>
                    {employees.map(e => <option key={e.id} value={e.id}>{e.name} ({e.employeeCode})</option>)}
                  </select>
                </div>
              ) : null}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-600 mb-1">قيمة السلفة (ريال) *</label>
                  <input 
                    type="number"
                    required
                    min={100}
                    value={formData.amount}
                    onChange={(e) => setFormData({...formData, amount: Number(e.target.value)})}
                    className="w-full bg-white border border-slate-300 rounded-lg py-2 px-3 text-xs outline-none focus:ring-2 focus:ring-blue-500/30 font-bold font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-600 mb-1">عدد الأقساط (شهور) *</label>
                  <input 
                    type="number"
                    required
                    min={1}
                    max={24}
                    value={formData.installments}
                    onChange={(e) => setFormData({...formData, installments: Number(e.target.value)})}
                    className="w-full bg-white border border-slate-300 rounded-lg py-2 px-3 text-xs outline-none focus:ring-2 focus:ring-blue-500/30 font-bold font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-600 mb-1">تاريخ البدء وصرف القرض *</label>
                <input 
                  type="date"
                  required
                  value={formData.startDate}
                  onChange={(e) => setFormData({...formData, startDate: e.target.value})}
                  className="w-full bg-white border border-slate-300 rounded-lg py-2 px-3 text-xs outline-none focus:ring-2 focus:ring-blue-500/30 font-mono"
                />
              </div>

              {/* Installment preview */}
              {formData.amount > 0 && formData.installments > 0 && (
                <div className="bg-slate-50 border p-3 rounded-lg flex justify-between items-center text-[10px]">
                  <span className="font-bold text-slate-500">القسط الشهري المستقطع تلقائياً:</span>
                  <span className="font-black text-xs text-blue-600 font-mono">
                    {(formData.amount / formData.installments).toFixed(2)} ر.س / شهرياً
                  </span>
                </div>
              )}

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
                  تقديم طلب القرض
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
