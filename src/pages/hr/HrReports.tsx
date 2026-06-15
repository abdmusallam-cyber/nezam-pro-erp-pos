import React, { useState } from 'react';
import { useHr } from '../../contexts/HrContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { useErp } from '../../contexts/ErpContext';
import { 
  BarChart3, 
  Printer, 
  FileText, 
  Calendar, 
  Users, 
  Clock, 
  DollarSign, 
  Sliders 
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

type ReportType = 'cost_branch' | 'cost_dept' | 'attendance' | 'loans' | 'leaves';

export function HrReports() {
  const { lang, dir } = useLanguage();
  const { currencySymbol } = useErp();
  const { 
    employees, 
    branches, 
    departments, 
    attendance, 
    loans, 
    leaves,
    currentRole 
  } = useHr();

  const [activeReport, setActiveReport] = useState<ReportType>('cost_branch');
  const [startDate, setStartDate] = useState('2026-06-01');
  const [endDate, setEndDate] = useState('2026-06-30');

  // Permissions check
  const isEmployee = currentRole === 'employee';

  // 1. Gather Report Data
  // A. Labor Cost by Branch
  const branchCosts = branches.map(b => {
    const branchEmps = employees.filter(e => e.branchId === b.id && e.status !== 'resigned');
    const totalCost = branchEmps.reduce((sum, e) => sum + e.basicSalary + e.allowances + e.incentives, 0);
    return {
      name: b.name,
      code: b.code,
      employeesCount: branchEmps.length,
      totalCost
    };
  });

  // B. Labor Cost by Department
  const deptCosts = departments.map(d => {
    const deptEmps = employees.filter(e => e.departmentId === d.id && e.status !== 'resigned');
    const totalCost = deptEmps.reduce((sum, e) => sum + e.basicSalary + e.allowances + e.incentives, 0);
    return {
      name: d.name,
      employeesCount: deptEmps.length,
      totalCost
    };
  });

  // C. Attendance Logs
  let attendanceLogs = attendance.filter(a => a.date >= startDate && a.date <= endDate);
  if (isEmployee) {
    attendanceLogs = attendanceLogs.filter(a => a.employeeId === 'EMP-0002');
  }

  // D. Loans Summary
  let activeLoans = loans.filter(l => l.status === 'active' || l.status === 'paid');
  if (isEmployee) {
    activeLoans = activeLoans.filter(l => l.employeeId === 'EMP-0002');
  }

  // E. Leaves Summary
  let leavesHistory = leaves.filter(l => l.startDate >= startDate && l.startDate <= endDate);
  if (isEmployee) {
    leavesHistory = leavesHistory.filter(l => l.employeeId === 'EMP-0002');
  }

  const handlePrint = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    let tableHtml = '';
    let reportTitle = '';

    if (activeReport === 'cost_branch') {
      reportTitle = 'تقرير تكلفة العمالة حسب الفروع';
      tableHtml = `
        <table>
          <thead>
            <tr>
              <th>كود الفرع</th>
              <th>الفرع</th>
              <th>عدد الموظفين</th>
              <th>التكلفة الشهرية الإجمالية</th>
            </tr>
          </thead>
          <tbody>
            ${branchCosts.map(b => `
              <tr>
                <td>${b.code}</td>
                <td>${b.name}</td>
                <td>${b.employeesCount}</td>
                <td>${b.totalCost.toLocaleString()} ${currencySymbol}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      `;
    } else if (activeReport === 'cost_dept') {
      reportTitle = 'تقرير تكلفة العمالة حسب الإدارات';
      tableHtml = `
        <table>
          <thead>
            <tr>
              <th>الإدارة</th>
              <th>عدد الموظفين</th>
              <th>التكلفة الشهرية الإجمالية</th>
            </tr>
          </thead>
          <tbody>
            ${deptCosts.map(d => `
              <tr>
                <td>${d.name}</td>
                <td>${d.employeesCount}</td>
                <td>${d.totalCost.toLocaleString()} ${currencySymbol}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      `;
    } else if (activeReport === 'attendance') {
      reportTitle = 'تقرير حركات الحضور والانصراف';
      tableHtml = `
        <table>
          <thead>
            <tr>
              <th>كود الموظف</th>
              <th>الموظف</th>
              <th>التاريخ</th>
              <th>حضور</th>
              <th>انصراف</th>
              <th>تأخير</th>
              <th>إضافي</th>
              <th>ساعات العمل</th>
              <th>الحالة</th>
            </tr>
          </thead>
          <tbody>
            ${attendanceLogs.map(log => {
              const emp = employees.find(e => e.id === log.employeeId);
              return `
                <tr>
                  <td>${emp?.employeeCode}</td>
                  <td>${emp?.name}</td>
                  <td>${log.date}</td>
                  <td>${log.checkIn || '-'}</td>
                  <td>${log.checkOut || '-'}</td>
                  <td>${log.delayHours} س</td>
                  <td>${log.overtimeHours} س</td>
                  <td>${log.workHours} س</td>
                  <td>${log.status === 'present' ? 'حاضر' : log.status === 'absent' ? 'غائب' : 'إجازة'}</td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      `;
    } else if (activeReport === 'loans') {
      reportTitle = 'تقرير كشوفات السلف والقروض الجارية';
      tableHtml = `
        <table>
          <thead>
            <tr>
              <th>الموظف</th>
              <th>إجمالي القرض</th>
              <th>القسط الشهري</th>
              <th>المدفوع سلفاً</th>
              <th>المتبقي</th>
              <th>الحالة</th>
            </tr>
          </thead>
          <tbody>
            ${activeLoans.map(loan => {
              const emp = employees.find(e => e.id === loan.employeeId);
              return `
                <tr>
                  <td>${emp?.name}</td>
                  <td>${loan.amount.toLocaleString()} ${currencySymbol}</td>
                  <td>${loan.monthlyDeduction.toLocaleString()} ${currencySymbol}</td>
                  <td>${loan.paidAmount.toLocaleString()} ${currencySymbol}</td>
                  <td>${(loan.amount - loan.paidAmount).toLocaleString()} ${currencySymbol}</td>
                  <td>${loan.status === 'active' ? 'جارية' : 'مسددة'}</td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      `;
    } else if (activeReport === 'leaves') {
      reportTitle = 'تقرير كشوفات الإجازات المعتمدة';
      tableHtml = `
        <table>
          <thead>
            <tr>
              <th>الموظف</th>
              <th>نوع الإجازة</th>
              <th>تاريخ البدء</th>
              <th>تاريخ الانتهاء</th>
              <th>الأيام</th>
              <th>السبب</th>
              <th>الحالة</th>
            </tr>
          </thead>
          <tbody>
            ${leavesHistory.map(l => {
              const emp = employees.find(e => e.id === l.employeeId);
              return `
                <tr>
                  <td>${emp?.name}</td>
                  <td>${l.leaveType === 'annual' ? 'سنوية' : 'مرضية'}</td>
                  <td>${l.startDate}</td>
                  <td>${l.endDate}</td>
                  <td>${l.days} يوم</td>
                  <td>${l.reason || '-'}</td>
                  <td>${l.status}</td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      `;
    }

    printWindow.document.write(`
      <html dir="rtl" lang="ar">
      <head>
        <title>${reportTitle}</title>
        <style>
          body { font-family: 'Cairo', Tahoma, Arial, sans-serif; padding: 20px; color: #333; }
          .header { text-align: center; border-bottom: 2px solid #333; padding-bottom: 10px; margin-bottom: 20px; }
          .title { font-size: 20px; font-weight: bold; margin: 0; color: #1e3a8a; }
          .meta { font-size: 12px; color: #666; margin-top: 5px; }
          table { width: 100%; border-collapse: collapse; margin-top: 20px; }
          th, td { border: 1px solid #cbd5e1; padding: 8px 12px; text-align: right; font-size: 11px; }
          th { background-color: #f1f5f9; font-weight: bold; }
          .footer { text-align: center; font-size: 9px; color: #999; margin-top: 50px; border-top: 1px solid #ddd; padding-top: 10px; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1 class="title">${reportTitle}</h1>
          <div class="meta">الفترة من ${startDate} إلى ${endDate} | تاريخ الطباعة: ${new Date().toLocaleDateString('ar-SA')}</div>
        </div>
        ${tableHtml}
        <div class="footer">
          نظام نِظام ERP للمؤسسات والأعمال التجارية والشريك التقني المعتمد.
        </div>
        <script>window.print();</script>
      </body>
      </html>
    `);
    printWindow.document.close();
  };

  const handleExportExcel = () => {
    alert('تم محاكاة تصدير التقرير الحالي بنجاح بصيغة Excel.');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">تقارير الموارد البشرية والرواتب</h1>
          <p className="text-sm text-slate-400 mt-1">توليد تقارير أداء الموظفين وتكلفة القوى العاملة، وتحليل الحضور والإنصراف.</p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={handlePrint}
            className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-lg font-bold text-xs cursor-pointer shadow-sm"
          >
            <Printer className="h-4 w-4" />
            طباعة التقرير
          </button>
          <button 
            onClick={handleExportExcel}
            className="flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 px-4 py-2.5 rounded-lg font-bold text-xs cursor-pointer"
          >
            <FileText className="h-4 w-4" />
            تصدير Excel
          </button>
        </div>
      </div>

      {/* Selector & Date Filters */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row gap-4 justify-between items-center bg-slate-50/20 text-xs text-slate-600">
        <div className="flex items-center gap-3 w-full md:w-auto">
          <span className="font-bold text-slate-700">نوع التقرير:</span>
          <select 
            value={activeReport} 
            onChange={(e) => setActiveReport(e.target.value as ReportType)}
            className="bg-white border border-slate-300 rounded-lg px-3 py-1.5 text-xs font-bold focus:ring-2 focus:ring-blue-500/30 outline-none cursor-pointer"
          >
            {!isEmployee && <option value="cost_branch">تكلفة العمالة حسب الفروع</option>}
            {!isEmployee && <option value="cost_dept">تكلفة العمالة حسب الإدارات</option>}
            <option value="attendance">حركات الحضور والانصراف</option>
            <option value="loans">كشف السلف والقروض</option>
            <option value="leaves">سجل الإجازات المعتمدة</option>
          </select>
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          <span className="font-bold text-slate-700">الفترة من:</span>
          <input 
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="border border-slate-300 rounded-lg px-2.5 py-1.5 font-mono outline-none focus:ring-2 focus:ring-blue-500/30"
          />
          <span className="font-bold text-slate-700">إلى:</span>
          <input 
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="border border-slate-300 rounded-lg px-2.5 py-1.5 font-mono outline-none focus:ring-2 focus:ring-blue-500/30"
          />
        </div>
      </div>

      {/* Visual Chart Section (For cost reports) */}
      {!isEmployee && (activeReport === 'cost_branch' || activeReport === 'cost_dept') && (
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <h3 className="font-bold text-slate-700 mb-4 text-xs">الرسم التوضيحي للنسب والتكلفة الكلية</h3>
          <div className="h-60 w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={activeReport === 'cost_branch' ? branchCosts : deptCosts}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <Tooltip cursor={{ fill: '#f8fafc' }} />
                <Bar dataKey="totalCost" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Tabular Output */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          {activeReport === 'cost_branch' && (
            <table className="w-full text-sm text-right text-slate-500">
              <thead className="text-xs text-slate-500 bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-5 py-3.5 font-semibold text-slate-700">كود الفرع</th>
                  <th className="px-5 py-3.5 font-semibold text-slate-700">اسم الفرع</th>
                  <th className="px-5 py-3.5 font-semibold text-slate-700">عدد الموظفين النشطين</th>
                  <th className="px-5 py-3.5 font-semibold text-slate-700">التكلفة المالية الإجمالية</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-xs">
                {branchCosts.map(b => (
                  <tr key={b.name} className="hover:bg-slate-50">
                    <td className="px-5 py-3.5 font-bold text-blue-600 font-mono">{b.code}</td>
                    <td className="px-5 py-3.5 font-semibold text-slate-800">{b.name}</td>
                    <td className="px-5 py-3.5 text-slate-600">{b.employeesCount} موظف</td>
                    <td className="px-5 py-3.5 font-bold text-slate-900 font-mono text-sm">{b.totalCost.toLocaleString()} {currencySymbol}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {activeReport === 'cost_dept' && (
            <table className="w-full text-sm text-right text-slate-500">
              <thead className="text-xs text-slate-500 bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-5 py-3.5 font-semibold text-slate-700">الإدارة</th>
                  <th className="px-5 py-3.5 font-semibold text-slate-700">عدد الموظفين</th>
                  <th className="px-5 py-3.5 font-semibold text-slate-700">التكلفة المالية الإجمالية</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-xs">
                {deptCosts.map(d => (
                  <tr key={d.name} className="hover:bg-slate-50">
                    <td className="px-5 py-3.5 font-semibold text-slate-800">{d.name}</td>
                    <td className="px-5 py-3.5 text-slate-600">{d.employeesCount} موظف</td>
                    <td className="px-5 py-3.5 font-bold text-slate-900 font-mono text-sm">{d.totalCost.toLocaleString()} {currencySymbol}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {activeReport === 'attendance' && (
            <table className="w-full text-sm text-right text-slate-500">
              <thead className="text-xs text-slate-500 bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-5 py-3.5 font-semibold text-slate-700">كود الموظف</th>
                  <th className="px-5 py-3.5 font-semibold text-slate-700">اسم الموظف</th>
                  <th className="px-5 py-3.5 font-semibold text-slate-700">التاريخ</th>
                  <th className="px-5 py-3.5 font-semibold text-slate-700">الدخول</th>
                  <th className="px-5 py-3.5 font-semibold text-slate-700">الخروج</th>
                  <th className="px-5 py-3.5 font-semibold text-slate-700">ساعات الدوام</th>
                  <th className="px-5 py-3.5 font-semibold text-slate-700">التأخير</th>
                  <th className="px-5 py-3.5 font-semibold text-slate-700">الحالة</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-xs">
                {attendanceLogs.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-5 py-8 text-center text-slate-400 font-medium">لا توجد سجلات مطابقة للفترة المحددة.</td>
                  </tr>
                ) : (
                  attendanceLogs.map(log => {
                    const emp = employees.find(e => e.id === log.employeeId);
                    return (
                      <tr key={log.id} className="hover:bg-slate-50/70 font-mono text-[11px]">
                        <td className="px-5 py-3.5 font-bold text-blue-600">{emp?.employeeCode}</td>
                        <td className="px-5 py-3.5 font-semibold text-slate-800" style={{ fontFamily: 'sans-serif' }}>{emp?.name}</td>
                        <td className="px-5 py-3.5 text-slate-400">{log.date}</td>
                        <td className="px-5 py-3.5 text-slate-800">{log.checkIn || '-'}</td>
                        <td className="px-5 py-3.5 text-slate-800">{log.checkOut || '-'}</td>
                        <td className="px-5 py-3.5 text-slate-600">{log.workHours} س</td>
                        <td className="px-5 py-3.5 text-red-600 font-bold">{log.delayHours} س</td>
                        <td className="px-5 py-3.5" style={{ fontFamily: 'sans-serif' }}>
                          <span className={`px-2 py-0.5 rounded-full font-bold text-[9px] ${
                            log.status === 'present' ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/20' : 'bg-red-50 text-red-700 ring-1 ring-red-600/20'
                          }`}>
                            {log.status === 'present' ? 'حاضر' : 'غائب'}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          )}

          {activeReport === 'loans' && (
            <table className="w-full text-sm text-right text-slate-500">
              <thead className="text-xs text-slate-500 bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-5 py-3.5 font-semibold text-slate-700">الموظف</th>
                  <th className="px-5 py-3.5 font-semibold text-slate-700">إجمالي القرض</th>
                  <th className="px-5 py-3.5 font-semibold text-slate-700">القسط الشهري</th>
                  <th className="px-5 py-3.5 font-semibold text-slate-700">المسدد بالفعل</th>
                  <th className="px-5 py-3.5 font-semibold text-slate-700">المتبقي المطلوب سداده</th>
                  <th className="px-5 py-3.5 font-semibold text-slate-700">الحالة</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-xs">
                {activeLoans.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-5 py-8 text-center text-slate-400 font-medium">لا توجد سلف وقروض مسجلة.</td>
                  </tr>
                ) : (
                  activeLoans.map(loan => {
                    const emp = employees.find(e => e.id === loan.employeeId);
                    return (
                      <tr key={loan.id} className="hover:bg-slate-50/70 font-mono">
                        <td className="px-5 py-3.5 font-bold text-slate-800" style={{ fontFamily: 'sans-serif' }}>{emp?.name}</td>
                        <td className="px-5 py-3.5 text-slate-800 font-bold">{loan.amount.toLocaleString()} {currencySymbol}</td>
                        <td className="px-5 py-3.5 text-slate-500">{loan.monthlyDeduction.toLocaleString()} {currencySymbol}</td>
                        <td className="px-5 py-3.5 text-emerald-600 font-bold">{loan.paidAmount.toLocaleString()} {currencySymbol}</td>
                        <td className="px-5 py-3.5 text-rose-600 font-bold">{(loan.amount - loan.paidAmount).toLocaleString()} {currencySymbol}</td>
                        <td className="px-5 py-3.5" style={{ fontFamily: 'sans-serif' }}>
                          <span className={`px-2 py-0.5 rounded-full font-bold text-[9px] ${
                            loan.status === 'paid' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-blue-50 text-blue-700 border border-blue-200'
                          }`}>
                            {loan.status === 'paid' ? 'مسددة بالكامل' : 'جارية الاقتطاع'}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          )}

          {activeReport === 'leaves' && (
            <table className="w-full text-sm text-right text-slate-500">
              <thead className="text-xs text-slate-500 bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-5 py-3.5 font-semibold text-slate-700">الموظف</th>
                  <th className="px-5 py-3.5 font-semibold text-slate-700">نوع الإجازة</th>
                  <th className="px-5 py-3.5 font-semibold text-slate-700">تاريخ البدء</th>
                  <th className="px-5 py-3.5 font-semibold text-slate-700">تاريخ الانتهاء</th>
                  <th className="px-5 py-3.5 font-semibold text-slate-700">عدد الأيام</th>
                  <th className="px-5 py-3.5 font-semibold text-slate-700">السبب</th>
                  <th className="px-5 py-3.5 font-semibold text-slate-700">الحالة</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-xs">
                {leavesHistory.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-5 py-8 text-center text-slate-400 font-medium">لا توجد حركات إجازة في الفترة المحددة.</td>
                  </tr>
                ) : (
                  leavesHistory.map(l => {
                    const emp = employees.find(e => e.id === l.employeeId);
                    return (
                      <tr key={l.id} className="hover:bg-slate-50/70">
                        <td className="px-5 py-3.5 font-bold text-slate-800">{emp?.name}</td>
                        <td className="px-5 py-3.5 font-semibold text-slate-600">
                          {l.leaveType === 'annual' ? 'سنوية' : 'مرضية'}
                        </td>
                        <td className="px-5 py-3.5 font-mono text-slate-500">{l.startDate}</td>
                        <td className="px-5 py-3.5 font-mono text-slate-500">{l.endDate}</td>
                        <td className="px-5 py-3.5 font-bold font-mono text-slate-700">{l.days} أيام</td>
                        <td className="px-5 py-3.5 text-slate-400 max-w-xs truncate">{l.reason || '-'}</td>
                        <td className="px-5 py-3.5">
                          <span className={`px-2 py-0.5 rounded-full font-bold text-[9px] ${
                            l.status === 'approved' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                          }`}>
                            {l.status === 'approved' ? 'معتمدة' : 'معلقة'}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
