import React, { useState } from 'react';
import { useHr, PayrollSheet, PayrollItem } from '../../contexts/HrContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { useErp } from '../../contexts/ErpContext';
import { 
  Wallet, 
  Check, 
  DollarSign, 
  Printer, 
  FileText, 
  Trash2, 
  X,
  RefreshCw,
  Plus,
  Info
} from 'lucide-react';

export function HrPayroll() {
  const { lang, dir } = useLanguage();
  const { currencySymbol } = useErp();
  const { 
    payrollSheets, 
    currentRole,
    generatePayroll, 
    approvePayroll, 
    payPayroll, 
    deletePayroll 
  } = useHr();

  const [selectedMonth, setSelectedMonth] = useState('2026-06');
  const [selectedSheet, setSelectedSheet] = useState<PayrollSheet | null>(null);
  const [isPaySlipOpen, setIsPaySlipOpen] = useState(false);
  const [activeItem, setActiveItem] = useState<PayrollItem | null>(null);
  const [payoutSource, setPayoutSource] = useState('الصندوق الرئيسي للمركز الرئيسي');

  // Permissions check
  const isEmployee = currentRole === 'employee';
  const canRun = currentRole === 'admin' || currentRole === 'payroll_officer';
  const canApprove = currentRole === 'admin' || currentRole === 'hr_manager';

  // Load active sheet for selected month
  const activeSheet = payrollSheets.find(p => p.month === selectedMonth);

  // Filter if employee
  let displayItems = activeSheet?.items || [];
  if (isEmployee) {
    displayItems = displayItems.filter(i => i.employeeId === 'EMP-0002');
  }

  const handleGenerate = () => {
    generatePayroll(selectedMonth);
    alert('تم توليد مسير الرواتب بنظام الاحتساب التلقائي لهذا الشهر بنجاح.');
  };

  const handlePay = (sheetId: string) => {
    if (confirm('هل أنت متأكد من صرف الرواتب للموظفين وإصدار القيود الحسابية وسندات الصرف المالي؟')) {
      payPayroll(sheetId, payoutSource);
    }
  };

  const handleExportExcel = () => {
    alert('تم محاكاة تصدير الملف بصيغة Excel بنجاح.');
  };

  const handlePrintSheet = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow || !activeSheet) return;

    printWindow.document.write(`
      <html dir="rtl" lang="ar">
      <head>
        <title>مسير رواتب شهر - ${activeSheet.month}</title>
        <style>
          body { font-family: 'Cairo', Tahoma, Arial, sans-serif; padding: 20px; color: #333; }
          .header { text-align: center; border-bottom: 2px solid #000; padding-bottom: 10px; margin-bottom: 20px; }
          .title { font-size: 20px; font-weight: bold; margin: 0; }
          table { width: 100%; border-collapse: collapse; margin-top: 15px; }
          th, td { border: 1px solid #999; padding: 8px; text-align: right; font-size: 11px; }
          th { background-color: #f2f2f2; }
          .font-bold { font-weight: bold; }
          .footer { text-align: center; font-size: 10px; color: #999; margin-top: 40px; border-top: 1px solid #ddd; padding-top: 10px; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1 class="title">كشف مسير رواتب الموظفين لشهر: ${activeSheet.month}</h1>
          <div>حالة الكشف: ${activeSheet.status === 'paid' ? 'تم الصرف والترحيل' : 'تحت المراجعة والاعتماد'}</div>
        </div>
        <table>
          <thead>
            <tr>
              <th>كود الموظف</th>
              <th>الاسم</th>
              <th>الإدارة</th>
              <th>الراتب الأساسي</th>
              <th>إضافي وحوافز</th>
              <th>التأمينات والضرائب</th>
              <th>السلف والخصومات</th>
              <th>صافي المرتب</th>
            </tr>
          </thead>
          <tbody>
            ${activeSheet.items.map(i => `
              <tr>
                <td>${i.employeeCode}</td>
                <td>${i.name}</td>
                <td>${i.department}</td>
                <td>${i.basicSalary.toLocaleString()} ${currencySymbol}</td>
                <td>${(i.overtime + i.rewards).toLocaleString()} ${currencySymbol}</td>
                <td>${(i.insurance + i.taxes).toLocaleString()} ${currencySymbol}</td>
                <td>${(i.loans + i.penalties).toLocaleString()} ${currencySymbol}</td>
                <td class="font-bold">${i.netSalary.toLocaleString()} ${currencySymbol}</td>
              </tr>
            `).join('')}
            <tr class="font-bold">
              <td colspan="3">الإجمالي الكلي للمسير</td>
              <td>${activeSheet.items.reduce((s, i) => s + i.basicSalary, 0).toLocaleString()} ${currencySymbol}</td>
              <td>${activeSheet.items.reduce((s, i) => s + (i.overtime + i.rewards), 0).toLocaleString()} ${currencySymbol}</td>
              <td>${activeSheet.items.reduce((s, i) => s + (i.insurance + i.taxes), 0).toLocaleString()} ${currencySymbol}</td>
              <td>${activeSheet.items.reduce((s, i) => s + (i.loans + i.penalties), 0).toLocaleString()} ${currencySymbol}</td>
              <td>${activeSheet.items.reduce((s, i) => s + i.netSalary, 0).toLocaleString()} ${currencySymbol}</td>
            </tr>
          </tbody>
        </table>
        <div class="footer">
          نظام نِظام ERP للمؤسسات والأعمال التجارية والشريك التقني المعتمد.
        </div>
        <script>window.print();</script>
      </body>
      </html>
    `);
    printWindow.document.close();
  };

  const handlePrintSlip = (item: PayrollItem) => {
    const printWindow = window.open('', '_blank');
    if (!printWindow || !activeSheet) return;

    printWindow.document.write(`
      <html dir="rtl" lang="ar">
      <head>
        <title>قسيمة راتب - ${item.name}</title>
        <style>
          body { font-family: 'Cairo', Tahoma, Arial, sans-serif; padding: 30px; color: #333; }
          .slip-box { border: 2px solid #1e3a8a; padding: 20px; border-radius: 8px; max-width: 500px; margin: 0 auto; }
          .header { text-align: center; border-bottom: 2px solid #1e3a8a; padding-bottom: 10px; margin-bottom: 15px; }
          .title { font-size: 18px; font-weight: bold; margin: 0; color: #1e3a8a; }
          .grid { display: grid; grid-template-cols: 1fr 1fr; gap: 10px; margin-bottom: 15px; font-size: 12px; }
          .section-title { font-weight: bold; background: #f1f5f9; padding: 4px 8px; margin: 10px 0; font-size: 13px; color: #1e3a8a; }
          .row { display: flex; justify-content: space-between; padding: 4px 8px; font-size: 12px; }
          .total-row { display: flex; justify-content: space-between; padding: 8px; background: #e2e8f0; font-weight: bold; font-size: 14px; margin-top: 15px; border-radius: 4px; }
          .footer { text-align: center; font-size: 10px; color: #999; margin-top: 20px; border-top: 1px solid #ddd; padding-top: 10px; }
        </style>
      </head>
      <body>
        <div class="slip-box">
          <div class="header">
            <h1 class="title">قسيمة تفصيل الراتب الشهري</h1>
            <div>شهر: ${activeSheet.month}</div>
          </div>
          <div class="grid">
            <div><strong>اسم الموظف:</strong> ${item.name}</div>
            <div><strong>كود الموظف:</strong> ${item.employeeCode}</div>
            <div><strong>الوظيفة:</strong> ${item.position}</div>
            <div><strong>الإدارة:</strong> ${item.department}</div>
          </div>
          
          <div class="section-title">المستحقات المكتسبة (+)</div>
          <div class="row"><span>الراتب الأساسي:</span> <span>${item.basicSalary.toLocaleString()} ${currencySymbol}</span></div>
          <div class="row"><span>البدلات الثابتة:</span> <span>${item.allowances.toLocaleString()} ${currencySymbol}</span></div>
          <div class="row"><span>الحوافز والمكافآت:</span> <span>${(item.incentives + item.rewards).toLocaleString()} ${currencySymbol}</span></div>
          <div class="row"><span>ساعات الدوام الإضافي:</span> <span>${item.overtime.toLocaleString()} ${currencySymbol}</span></div>
          
          <div class="section-title">الاستقطاعات والخصومات (-)</div>
          <div class="row"><span>التأمينات الاجتماعية:</span> <span>${item.insurance.toLocaleString()} ${currencySymbol}</span></div>
          <div class="row"><span>ضريبة كسب العمل والنسب:</span> <span>${item.taxes.toLocaleString()} ${currencySymbol}</span></div>
          <div class="row"><span>أقساط السلف الجارية:</span> <span>${item.loans.toLocaleString()} ${currencySymbol}</span></div>
          <div class="row"><span>التأخير والغيابات والجزاءات:</span> <span>${(item.deductions + item.penalties).toLocaleString()} ${currencySymbol}</span></div>
          
          <div class="total-row">
            <span>صافي الراتب المستحق:</span>
            <span>${item.netSalary.toLocaleString()} ${currencySymbol}</span>
          </div>
          <div class="footer">
            نظام نِظام ERP للمؤسسات والأعمال التجارية والشريك التقني المعتمد.
          </div>
        </div>
        <script>window.print();</script>
      </body>
      </html>
    `);
    printWindow.document.close();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">مسير الرواتب والأجور الشهرية</h1>
          <p className="text-sm text-slate-400 mt-1">توليد وصرف كشوفات الرواتب بنظام احتساب المعادلات المترابطة بالغياب والسلف والخصومات.</p>
        </div>
      </div>

      {/* Month Selection Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row gap-4 justify-between items-center bg-slate-50/20">
        <div className="flex items-center gap-3">
          <label className="font-bold text-slate-700 text-xs">اختر الشهر المالي:</label>
          <select 
            value={selectedMonth} 
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="bg-white border border-slate-300 rounded-lg px-3 py-1.5 text-xs font-bold text-slate-600 focus:ring-2 focus:ring-blue-500/30 outline-none cursor-pointer"
          >
            <option value="2026-05">مايو 2026</option>
            <option value="2026-06">يونيو 2026</option>
            <option value="2026-07">يوليو 2026</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {canRun && (!activeSheet || activeSheet.status === 'draft') && (
            <button 
              onClick={handleGenerate}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-bold text-xs cursor-pointer shadow-sm"
            >
              <RefreshCw className="h-4 w-4" />
              {activeSheet ? 'إعادة احتساب وتوليد المسير' : 'توليد مسير جديد للشهر'}
            </button>
          )}

          {activeSheet && (
            <>
              <button 
                onClick={handlePrintSheet}
                className="flex items-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-2 rounded-lg font-bold text-xs cursor-pointer border border-slate-300"
              >
                <Printer className="h-4 w-4" />
                طباعة الكشف
              </button>
              <button 
                onClick={handleExportExcel}
                className="flex items-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-2 rounded-lg font-bold text-xs cursor-pointer border border-slate-300"
              >
                <FileText className="h-4 w-4" />
                تصدير Excel
              </button>
            </>
          )}
        </div>
      </div>

      {/* Sheet view */}
      {!activeSheet ? (
        <div className="bg-white rounded-xl border border-slate-200 p-12 text-center text-slate-400 space-y-3">
          <Wallet className="h-12 w-12 mx-auto text-slate-300" />
          <h4 className="font-bold text-slate-700 text-sm">لم يتم توليد مسير رواتب لهذا الشهر بعد</h4>
          <p className="text-xs max-w-sm mx-auto text-slate-400">
            يمكن لمسؤول الرواتب أو مدير النظام توليد المسير واحتساب مستحقات واستقطاعات الموظفين تلقائياً.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Status Alert Banner */}
          <div className={`p-4 rounded-xl border flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 ${
            activeSheet.status === 'paid' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' :
            activeSheet.status === 'approved' ? 'bg-blue-50 border-blue-200 text-blue-800' :
            'bg-amber-50 border-amber-200 text-amber-800'
          }`}>
            <div className="text-xs">
              <span className="font-bold">حالة الكشف: </span>
              <strong className="text-sm">
                {activeSheet.status === 'paid' ? 'تم صرف مسير رواتب الموظفين وترحيل القيود المالية' :
                 activeSheet.status === 'approved' ? 'معتمد ومصدق من الإدارة وجاهز للصرف' :
                 'مسودة قيد المراجعة والتدقيق'}
              </strong>
              <p className="text-[10px] text-slate-400 mt-1">
                تاريخ الإنشاء: {activeSheet.createdDate} 
                {activeSheet.approvedDate && ` | تاريخ الاعتماد: ${activeSheet.approvedDate}`}
                {activeSheet.paidDate && ` | تاريخ الصرف: ${activeSheet.paidDate}`}
              </p>
            </div>

            <div className="flex gap-2">
              {canApprove && activeSheet.status === 'draft' && (
                <button 
                  onClick={() => { if(confirm('هل توافق على اعتماد وتصديق المسير؟')) approvePayroll(activeSheet.id); }}
                  className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg font-bold text-xs cursor-pointer shadow-sm"
                >
                  <Check className="h-4 w-4" />
                  اعتماد كشف الرواتب
                </button>
              )}

              {canRun && activeSheet.status === 'approved' && (
                <div className="flex items-center gap-2">
                  <select 
                    value={payoutSource} 
                    onChange={(e) => setPayoutSource(e.target.value)}
                    className="bg-white border border-slate-300 text-slate-700 rounded-lg px-2 py-1.5 text-xs font-bold focus:ring-2 focus:ring-blue-500/30 outline-none cursor-pointer"
                  >
                    <option value="الصندوق الرئيسي للمركز الرئيسي">الصندوق الرئيسي</option>
                    <option value="حساب مصرف الراجحي الجاري - 9876">مصرف الراجحي</option>
                  </select>
                  <button 
                    onClick={() => handlePay(activeSheet.id)}
                    className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-bold text-xs cursor-pointer shadow-sm"
                  >
                    <DollarSign className="h-4 w-4" />
                    صرف الرواتب وقيدها
                  </button>
                </div>
              )}

              {canRun && activeSheet.status === 'draft' && (
                <button 
                  onClick={() => { if(confirm('هل تريد حذف المسير نهائياً؟')) deletePayroll(activeSheet.id); }}
                  className="flex items-center gap-1 bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 px-3 py-2 rounded-lg font-bold text-xs cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                  حذف الكشف
                </button>
              )}
            </div>
          </div>

          {/* Table register */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-right text-slate-500">
                <thead className="text-[10px] text-slate-500 bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="px-4 py-3.5 font-semibold text-slate-700 text-right whitespace-nowrap">كود واسم الموظف</th>
                    <th className="px-4 py-3.5 font-semibold text-slate-700 text-right whitespace-nowrap">الأساسي (+)</th>
                    <th className="px-4 py-3.5 font-semibold text-slate-700 text-right whitespace-nowrap">البدلات والحوافز (+)</th>
                    <th className="px-4 py-3.5 font-semibold text-slate-700 text-right whitespace-nowrap">الإضافي والمكافآت (+)</th>
                    <th className="px-4 py-3.5 font-semibold text-slate-700 text-right whitespace-nowrap">التأمينات والضرائب (-)</th>
                    <th className="px-4 py-3.5 font-semibold text-slate-700 text-right whitespace-nowrap">الغياب والتأخير (-)</th>
                    <th className="px-4 py-3.5 font-semibold text-slate-700 text-right whitespace-nowrap">أقساط السلف (-)</th>
                    <th className="px-4 py-3.5 font-semibold text-slate-700 text-right whitespace-nowrap">الجزاءات (-)</th>
                    <th className="px-4 py-3.5 font-semibold text-slate-700 text-right whitespace-nowrap">صافي الراتب</th>
                    <th className="px-4 py-3.5 font-semibold text-slate-700 text-center whitespace-nowrap">قسيمة الراتب</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-[11px]">
                  {displayItems.map((item) => (
                    <tr key={item.employeeId} className="hover:bg-slate-50/70 font-mono">
                      <td className="px-4 py-3.5 font-bold text-slate-800 whitespace-nowrap" style={{ fontFamily: 'sans-serif' }}>
                        <p>{item.name}</p>
                        <p className="text-slate-400 text-[10px] font-mono mt-0.5">{item.employeeCode} - {item.position}</p>
                      </td>
                      <td className="px-4 py-3.5 text-slate-800 font-bold whitespace-nowrap">
                        {item.basicSalary.toLocaleString()} {currencySymbol}
                      </td>
                      <td className="px-4 py-3.5 text-slate-600 whitespace-nowrap">
                        {(item.allowances + item.incentives).toLocaleString()} {currencySymbol}
                      </td>
                      <td className="px-4 py-3.5 text-emerald-700 font-bold whitespace-nowrap">
                        +{(item.overtime + item.rewards).toLocaleString()} {currencySymbol}
                      </td>
                      <td className="px-4 py-3.5 text-rose-600 whitespace-nowrap">
                        -{(item.insurance + item.taxes).toLocaleString()} {currencySymbol}
                      </td>
                      <td className="px-4 py-3.5 text-rose-600 whitespace-nowrap">
                        -{item.deductions.toLocaleString()} {currencySymbol}
                      </td>
                      <td className="px-4 py-3.5 text-purple-600 font-bold whitespace-nowrap">
                        -{item.loans.toLocaleString()} {currencySymbol}
                      </td>
                      <td className="px-4 py-3.5 text-rose-700 whitespace-nowrap">
                        -{item.penalties.toLocaleString()} {currencySymbol}
                      </td>
                      <td className="px-4 py-3.5 text-slate-900 font-black text-xs whitespace-nowrap">
                        {item.netSalary.toLocaleString()} {currencySymbol}
                      </td>
                      <td className="px-4 py-3.5 text-center whitespace-nowrap">
                        <button 
                          onClick={() => { setActiveItem(item); setIsPaySlipOpen(true); }}
                          className="p-1 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-md cursor-pointer border-none bg-transparent"
                          title="عرض وطباعة قسيمة الراتب"
                        >
                          <Printer className="h-4.5 w-4.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                  
                  {/* Totals Row */}
                  <tr className="bg-slate-50 font-bold border-t-2 border-slate-300 text-slate-800">
                    <td className="px-4 py-4 font-bold text-right" style={{ fontFamily: 'sans-serif' }}>الإجمالي الكلي للتكلفة</td>
                    <td className="px-4 py-4 whitespace-nowrap">{displayItems.reduce((s, i) => s + i.basicSalary, 0).toLocaleString()} {currencySymbol}</td>
                    <td className="px-4 py-4 whitespace-nowrap">{displayItems.reduce((s, i) => s + (i.allowances + i.incentives), 0).toLocaleString()} {currencySymbol}</td>
                    <td className="px-4 py-4 whitespace-nowrap text-emerald-700">{displayItems.reduce((s, i) => s + (i.overtime + i.rewards), 0).toLocaleString()} {currencySymbol}</td>
                    <td className="px-4 py-4 whitespace-nowrap text-rose-600">-{displayItems.reduce((s, i) => s + (i.insurance + i.taxes), 0).toLocaleString()} {currencySymbol}</td>
                    <td className="px-4 py-4 whitespace-nowrap text-rose-600">-{displayItems.reduce((s, i) => s + i.deductions, 0).toLocaleString()} {currencySymbol}</td>
                    <td className="px-4 py-4 whitespace-nowrap text-purple-600">-{displayItems.reduce((s, i) => s + i.loans, 0).toLocaleString()} {currencySymbol}</td>
                    <td className="px-4 py-4 whitespace-nowrap text-rose-700">-{displayItems.reduce((s, i) => s + i.penalties, 0).toLocaleString()} {currencySymbol}</td>
                    <td className="px-4 py-4 whitespace-nowrap text-slate-900 font-black text-xs">{displayItems.reduce((s, i) => s + i.netSalary, 0).toLocaleString()} {currencySymbol}</td>
                    <td className="px-4 py-4"></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Pay Slip Modal */}
      {isPaySlipOpen && activeItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm" dir={dir}>
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden flex flex-col">
            <div className="flex justify-between items-center p-5 border-b border-slate-200 bg-slate-50/50">
              <h3 className="font-bold text-base text-slate-800">قسيمة الراتب للموظف ({activeItem.name})</h3>
              <button onClick={() => setIsPaySlipOpen(false)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-slate-700 text-xs">
              <div className="bg-slate-50 border p-3 rounded-lg flex justify-between items-center">
                <div>
                  <h4 className="font-bold text-slate-800 text-xs">{activeItem.name}</h4>
                  <p className="text-slate-400 text-[10px] mt-0.5">{activeItem.position} | {activeItem.department}</p>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-slate-400 block">كود الموظف</span>
                  <span className="font-bold font-mono text-slate-700">{activeItem.employeeCode}</span>
                </div>
              </div>

              <div className="border border-slate-200 rounded-lg overflow-hidden divide-y divide-slate-100">
                <div className="p-3 bg-slate-50/50 flex justify-between font-bold text-slate-800">
                  <span>المستحقات المكتسبة (+)</span>
                  <span>المبلغ</span>
                </div>
                <div className="p-3 flex justify-between">
                  <span>الراتب الأساسي:</span>
                  <span className="font-bold font-mono">{activeItem.basicSalary.toLocaleString()} {currencySymbol}</span>
                </div>
                <div className="p-3 flex justify-between">
                  <span>البدلات الثابتة:</span>
                  <span className="font-bold font-mono">{activeItem.allowances.toLocaleString()} {currencySymbol}</span>
                </div>
                <div className="p-3 flex justify-between">
                  <span>حوافز ومكافآت شهرية:</span>
                  <span className="font-bold font-mono">{(activeItem.incentives + activeItem.rewards).toLocaleString()} {currencySymbol}</span>
                </div>
                <div className="p-3 flex justify-between">
                  <span>ساعات الدوام الإضافي:</span>
                  <span className="font-bold font-mono">{activeItem.overtime.toLocaleString()} {currencySymbol}</span>
                </div>

                <div className="p-3 bg-slate-50/50 flex justify-between font-bold text-slate-800">
                  <span>الاستقطاعات والخصومات (-)</span>
                  <span>المبلغ</span>
                </div>
                <div className="p-3 flex justify-between text-rose-600">
                  <span>التأمينات الاجتماعية:</span>
                  <span className="font-bold font-mono">-{activeItem.insurance.toLocaleString()} {currencySymbol}</span>
                </div>
                <div className="p-3 flex justify-between text-rose-600">
                  <span>ضريبة كسب العمل والنسب:</span>
                  <span className="font-bold font-mono">-{activeItem.taxes.toLocaleString()} {currencySymbol}</span>
                </div>
                <div className="p-3 flex justify-between text-purple-600">
                  <span>أقساط السلف الجارية:</span>
                  <span className="font-bold font-mono">-{activeItem.loans.toLocaleString()} {currencySymbol}</span>
                </div>
                <div className="p-3 flex justify-between text-rose-700">
                  <span>الغياب والتأخير والجزاءات:</span>
                  <span className="font-bold font-mono">-{ (activeItem.deductions + activeItem.penalties).toLocaleString() } {currencySymbol}</span>
                </div>

                <div className="p-3.5 bg-blue-600 text-white flex justify-between font-black text-sm">
                  <span>صافي الراتب المستحق:</span>
                  <span className="font-mono">{activeItem.netSalary.toLocaleString()} {currencySymbol}</span>
                </div>
              </div>
            </div>

            <div className="p-4 border-t border-slate-200 flex justify-end gap-2 bg-slate-50">
              <button 
                onClick={() => handlePrintSlip(activeItem)}
                className="px-4 py-2 font-bold bg-blue-600 hover:bg-blue-700 text-white rounded-lg flex items-center gap-1 cursor-pointer"
              >
                <Printer className="h-4 w-4" />
                طباعة القسيمة
              </button>
              <button 
                onClick={() => setIsPaySlipOpen(false)}
                className="px-4 py-2 font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg cursor-pointer"
              >
                إغلاق
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
