import React, { useState } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { useErp } from '../contexts/ErpContext';
import { 
  FileText, 
  TrendingUp, 
  Wallet, 
  Scale, 
  Layers, 
  Coins, 
  CheckSquare, 
  ClipboardCheck, 
  BookOpen, 
  Receipt, 
  ArrowRightLeft, 
  ShieldCheck, 
  BarChart3, 
  Search, 
  Filter
} from 'lucide-react';
import { cn } from '../lib/utils';
import { Link } from 'react-router-dom';

export function Accounting() {
  const { lang, dir } = useLanguage();
  const { currencyCode } = useErp();
  const [search, setSearch] = useState('');

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat(lang === 'ar' ? (currencyCode === 'EGP' ? 'ar-EG' : 'ar-SA') : 'en-US', {
      style: 'currency',
      currency: currencyCode,
    }).format(amount);
  };

  const recentEntries = [
    { id: '1', docNo: 'JV-2026-0089', type: 'قيد يومية', date: '2026-06-14', amount: 18000, desc: 'إثبات مصروف الإيجار السنوي الدوري لفرع جدة لشهر يونيو' },
    { id: '2', docNo: 'VCH-RP-1002', type: 'سند صرف نقدي', date: '2026-06-14', amount: 3500, desc: 'صيانة مكيفات الإدارة والمبنى وقطع غيار شائعة' },
    { id: '3', docNo: 'TX-RET-5001', type: 'مرتجع مبيعات', date: '2026-06-14', amount: 11500, desc: 'مرتجع مبيعات ضريبية مسجل لشركة نجد للتوزيع' },
    { id: '4', docNo: 'VCH-RP-1001', type: 'سند قبض واستلام', date: '2026-06-12', amount: 22400, desc: 'تحويل مصرفي سريع لبنك الراجحي من مؤسسة الرياض' },
    { id: '5', docNo: 'OPN-2026-01', type: 'قيد افتتاحي', date: '2026-01-01', amount: 5000000, desc: 'تسجيل القيد الافتتاحي وبدء الدورة المالية لعام 2026' }
  ].filter(entry => 
    entry.docNo.toLowerCase().includes(search.toLowerCase()) || 
    entry.desc.toLowerCase().includes(search.toLowerCase()) ||
    entry.type.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-8 pb-10">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-800">الحسابات والمالية الشاملة</h1>
        <p className="text-sm text-slate-400 mt-1">
          متابعة وتخصيص الدليل المحاسبي ومراكز التكلفة، وتسجيل وتدقيق اليومية العامه، وسندات الصرف والقبض، والتقارير المالية والضريبية بدقة متناهية.
        </p>
      </div>

      {/* Grid of Financial Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-blue-50 text-blue-600 rounded-lg">
            <Scale className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400 font-medium">ميزان المراجعة</p>
            <p className="text-[15px] font-bold text-slate-800 mt-1">متوازن تماماً</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-lg">
            <Wallet className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400 font-medium font-semibold">إجمالي السيولة في الخزائن والنوادي</p>
            <p className="text-lg font-bold text-slate-800 mt-1">{formatCurrency(1684500)}</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-amber-50 text-amber-600 rounded-lg">
            <TrendingUp className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400 font-medium">صافي ضريبة القيمة المضافة المستحقة</p>
            <p className="text-lg font-bold text-slate-800 mt-1">{formatCurrency(86500)}</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-purple-50 text-purple-600 rounded-lg">
            <Layers className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400 font-medium">عدد مراكز التكلفة المفعلة</p>
            <p className="text-lg font-bold text-slate-800 mt-1">3 مراكز فاعلة</p>
          </div>
        </div>
      </div>

      {/* Main Modules Layout Split by User Request */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Right / First Column: البيانات الأساسية والضبط */}
        <div className="space-y-6">
          <h2 className="text-sm font-bold text-slate-500 uppercase tracking-wider pb-2 border-b border-slate-200">
            📊 1. البيانات الأساسية والضبط
          </h2>

          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-4">
            <div className="font-semibold text-xs text-slate-400 px-1">البيانات الثابتة الأساسية</div>
            <div className="grid grid-cols-1 gap-2">
              <Link to="/accounting/coa" className="flex items-center justify-between p-3 rounded-lg hover:bg-slate-50 border border-slate-100 transition-colors">
                <div className="flex items-center gap-3">
                  <span className="p-2 bg-blue-50 text-blue-600 rounded-md"><Layers className="h-4 w-4" /></span>
                  <span className="text-sm font-medium text-slate-800">دليل الحسابات</span>
                </div>
                <span className="text-xs text-slate-400">5 حسابات</span>
              </Link>

              <Link to="/accounting/cost-centers" className="flex items-center justify-between p-3 rounded-lg hover:bg-slate-50 border border-slate-100 transition-colors">
                <div className="flex items-center gap-3">
                  <span className="p-2 bg-indigo-50 text-indigo-600 rounded-md"><Scale className="h-4 w-4" /></span>
                  <span className="text-sm font-medium text-slate-800">مراكز التكلفة</span>
                </div>
                <span className="text-xs text-slate-400">3 مراكز</span>
              </Link>

              <Link to="/accounting/currencies" className="flex items-center justify-between p-3 rounded-lg hover:bg-slate-50 border border-slate-100 transition-colors">
                <div className="flex items-center gap-3">
                  <span className="p-2 bg-amber-50 text-amber-600 rounded-md"><Coins className="h-4 w-4" /></span>
                  <span className="text-sm font-medium text-slate-800">العملات وصعر الصرف</span>
                </div>
                <span className="text-xs text-slate-400">4 عملات</span>
              </Link>

              <Link to="/accounting/check-stages-taxes" className="flex items-center justify-between p-3 rounded-lg hover:bg-slate-50 border border-slate-100 transition-colors">
                <div className="flex items-center gap-3">
                  <span className="p-2 bg-teal-50 text-teal-600 rounded-md"><ClipboardCheck className="h-4 w-4" /></span>
                  <span className="text-sm font-medium text-slate-800">مراحل الشيكات والضرائب</span>
                </div>
                <span className="text-xs text-slate-400">المطابقة والتتبع</span>
              </Link>
            </div>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-4">
            <div className="font-semibold text-xs text-slate-400 px-1">تهيئة وضبط الدفاتر</div>
            <div className="grid grid-cols-1 gap-2">
              <Link to="/accounting/activate-accounts" className="flex items-center justify-between p-3 rounded-lg hover:bg-slate-50 border border-slate-100 transition-colors">
                <div className="flex items-center gap-3">
                  <span className="p-2 bg-violet-50 text-violet-600 rounded-md"><CheckSquare className="h-4 w-4" /></span>
                  <span className="text-sm font-medium text-slate-800">تنشيط وتجميد الحسابات</span>
                </div>
              </Link>

              <Link to="/accounting/modify-chart" className="flex items-center justify-between p-3 rounded-lg hover:bg-slate-50 border border-slate-100 transition-colors">
                <div className="flex items-center gap-3">
                  <span className="p-2 bg-rose-50 text-rose-600 rounded-md"><Layers className="h-4 w-4" /></span>
                  <span className="text-sm font-medium text-slate-800">تعديل وهيكلة الدليل</span>
                </div>
              </Link>

              <Link to="/accounting/opening-entry" className="flex items-center justify-between p-3 rounded-lg hover:bg-slate-50 border border-slate-100 transition-colors">
                <div className="flex items-center gap-3">
                  <span className="p-2 bg-emerald-50 text-emerald-600 rounded-md"><BookOpen className="h-4 w-4" /></span>
                  <span className="text-sm font-medium text-slate-800">القيد الافتتاحي</span>
                </div>
              </Link>

              <Link to="/accounting/cashflow-statement-settings" className="flex items-center justify-between p-3 rounded-lg hover:bg-slate-50 border border-slate-100 transition-colors">
                <div className="flex items-center gap-3">
                  <span className="p-2 bg-sky-50 text-sky-600 rounded-md"><TrendingUp className="h-4 w-4" /></span>
                  <span className="text-sm font-medium text-slate-800">إعداد القوائم والتدفق النقدي</span>
                </div>
              </Link>
            </div>
          </div>
        </div>

        {/* Middle Column: المستندات والعمليات الفورية */}
        <div className="space-y-6">
          <h2 className="text-sm font-bold text-slate-500 uppercase tracking-wider pb-2 border-b border-slate-200">
            📄 2. المستندات والعمليات المحاسبية
          </h2>

          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-4">
            <div className="font-semibold text-xs text-slate-400 px-1">سندات النقدية والتحصيل والدفع</div>
            <div className="grid grid-cols-1 gap-2">
              <Link to="/accounting/cash-receipts-payments" className="flex items-center justify-between p-3 rounded-lg hover:bg-slate-50 border border-slate-100 transition-colors">
                <div className="flex items-center gap-3">
                  <span className="p-2 bg-teal-50 text-teal-600 rounded-md"><Wallet className="h-4 w-4" /></span>
                  <span className="text-sm font-medium text-slate-800">استلام وصرف النقدية والدفع</span>
                </div>
              </Link>

              <Link to="/accounting/receivables-payables-bills" className="flex items-center justify-between p-3 rounded-lg hover:bg-slate-50 border border-slate-100 transition-colors">
                <div className="flex items-center gap-3">
                  <span className="p-2 bg-indigo-50 text-indigo-600 rounded-md"><FileText className="h-4 w-4" /></span>
                  <span className="text-sm font-medium text-slate-800">أوراق القبض والدفع</span>
                </div>
              </Link>

              <Link to="/accounting/print-pass-checks" className="flex items-center justify-between p-3 rounded-lg hover:bg-slate-50 border border-slate-100 transition-colors">
                <div className="flex items-center gap-3">
                  <span className="p-2 bg-amber-50 text-amber-600 rounded-md"><ClipboardCheck className="h-4 w-4" /></span>
                  <span className="text-sm font-medium text-slate-800">تمرير وطباعة الشيكات</span>
                </div>
              </Link>
            </div>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-4">
            <div className="font-semibold text-xs text-slate-400 px-1">حركات القيود والفواتير الجارية</div>
            <div className="grid grid-cols-1 gap-2">
              <Link to="/accounting/journal-vouchers" className="flex items-center justify-between p-3 rounded-lg hover:bg-slate-50 border border-slate-100 transition-colors">
                <div className="flex items-center gap-3">
                  <span className="p-2 bg-blue-50 text-blue-600 rounded-md"><BookOpen className="h-4 w-4" /></span>
                  <span className="text-sm font-medium text-slate-800">قيد اليومية العام (JV)</span>
                </div>
              </Link>

              <Link to="/accounting/recurring-journals" className="flex items-center justify-between p-3 rounded-lg hover:bg-slate-50 border border-slate-100 transition-colors">
                <div className="flex items-center gap-3">
                  <span className="p-2 bg-purple-50 text-purple-600 rounded-md"><ArrowRightLeft className="h-4 w-4" /></span>
                  <span className="text-sm font-medium text-slate-800">قيد اليومية المتكرر المحوسب</span>
                </div>
              </Link>

              <Link to="/accounting/tax-invoices" className="flex items-center justify-between p-3 rounded-lg hover:bg-slate-50 border border-slate-100 transition-colors">
                <div className="flex items-center gap-3">
                  <span className="p-2 bg-emerald-50 text-emerald-600 rounded-md"><Receipt className="h-4 w-4" /></span>
                  <span className="text-sm font-medium text-slate-800">فواتير وتعديلات الضريبة مبسطة</span>
                </div>
              </Link>

              <Link to="/accounting/posting" className="flex items-center justify-between p-3 rounded-lg hover:bg-slate-50 border border-slate-100 transition-colors">
                <div className="flex items-center gap-3">
                  <span className="p-2 bg-violet-50 text-violet-600 rounded-md"><ShieldCheck className="h-4 w-4" /></span>
                  <span className="text-sm font-medium text-slate-800">ترحيل السندات للدفاتر</span>
                </div>
              </Link>

              <Link to="/accounting/check-management" className="flex items-center justify-between p-3 rounded-lg hover:bg-slate-50 border border-slate-100 transition-colors">
                <div className="flex items-center gap-3">
                  <span className="p-2 bg-orange-50 text-orange-600 rounded-md"><ClipboardCheck className="h-4 w-4" /></span>
                  <span className="text-sm font-medium text-slate-800">إدارة ومطابقة الشيكات البنكية</span>
                </div>
              </Link>
            </div>
          </div>
        </div>

        {/* Left Column: تقارير وحالة المدفوعات */}
        <div className="space-y-6">
          <h2 className="text-sm font-bold text-slate-500 uppercase tracking-wider pb-2 border-b border-slate-200">
            📈 3. التقارير المالية والضريبية
          </h2>

          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-4">
            <div className="font-semibold text-xs text-slate-400 px-1">تقارير الخزن والسياسة المالية</div>
            <div className="grid grid-cols-1 gap-2">
              <Link to="/accounting/cash-reports" className="flex items-center justify-between p-3 rounded-lg hover:bg-slate-50 border border-slate-100 transition-colors">
                <div className="flex items-center gap-3">
                  <span className="p-2 bg-teal-50 text-teal-600 rounded-md"><Wallet className="h-4 w-4" /></span>
                  <span className="text-sm font-medium text-slate-800">تقارير الخزنة والنقدية</span>
                </div>
              </Link>

              <Link to="/accounting/receivable-payable-reports" className="flex items-center justify-between p-3 rounded-lg hover:bg-slate-50 border border-slate-100 transition-colors">
                <div className="flex items-center gap-3">
                  <span className="p-2 bg-indigo-50 text-indigo-600 rounded-md"><FileText className="h-4 w-4" /></span>
                  <span className="text-sm font-medium text-slate-800">أوراق القبض والدفع</span>
                </div>
              </Link>

              <Link to="/accounting/aging-report" className="flex items-center justify-between p-3 rounded-lg hover:bg-slate-50 border border-slate-100 transition-colors">
                <div className="flex items-center gap-3">
                  <span className="p-2 bg-rose-50 text-rose-600 rounded-md"><BarChart3 className="h-4 w-4" /></span>
                  <span className="text-sm font-medium text-slate-800">تقرير أعمار الديون والمستحقات</span>
                </div>
              </Link>
            </div>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-4">
            <div className="font-semibold text-xs text-slate-400 px-1">تقارير الدفاتر والموازنة والقوانين المالية</div>
            <div className="grid grid-cols-1 gap-2">
              <Link to="/accounting/account-statement" className="flex items-center justify-between p-3 rounded-lg hover:bg-slate-50 border border-slate-100 transition-colors">
                <div className="flex items-center gap-3">
                  <span className="p-2 bg-blue-50 text-blue-600 rounded-md"><BookOpen className="h-4 w-4" /></span>
                  <span className="text-sm font-medium text-slate-800">تقرير كشف الحساب التفصيلي</span>
                </div>
              </Link>

              <Link to="/accounting/trial-balance" className="flex items-center justify-between p-3 rounded-lg hover:bg-slate-50 border border-slate-100 transition-colors">
                <div className="flex items-center gap-3">
                  <span className="p-2 bg-violet-50 text-violet-600 rounded-md"><Scale className="h-4 w-4" /></span>
                  <span className="text-sm font-medium text-slate-800">ميزان المراجعة بالمجاميع</span>
                </div>
              </Link>

              <Link to="/accounting/financial-statements" className="flex items-center justify-between p-3 rounded-lg hover:bg-slate-50 border border-slate-100 transition-colors">
                <div className="flex items-center gap-3">
                  <span className="p-2 bg-indigo-50 text-indigo-600 rounded-md"><BarChart3 className="h-4 w-4" /></span>
                  <span className="text-sm font-medium text-slate-800">تقرير القوائم والميزانية العامة</span>
                </div>
              </Link>

              <Link to="/accounting/vertical-financial-statement" className="flex items-center justify-between p-3 rounded-lg hover:bg-slate-50 border border-slate-100 transition-colors">
                <div className="flex items-center gap-3">
                  <span className="p-2 bg-emerald-50 text-emerald-600 rounded-md"><TrendingUp className="h-4 w-4" /></span>
                  <span className="text-sm font-medium text-slate-800">البيان المالي الرأسي والتوجيه</span>
                </div>
              </Link>

              <Link to="/accounting/cashflows-report" className="flex items-center justify-between p-3 rounded-lg hover:bg-slate-50 border border-slate-100 transition-colors">
                <div className="flex items-center gap-3">
                  <span className="p-2 bg-sky-50 text-sky-600 rounded-md"><FileText className="h-4 w-4" /></span>
                  <span className="text-sm font-medium text-slate-800">بيان التدفقات النقدية السنوية</span>
                </div>
              </Link>

              <Link to="/accounting/tax-invoices-report" className="flex items-center justify-between p-3 rounded-lg hover:bg-slate-50 border border-slate-100 transition-colors">
                <div className="flex items-center gap-3">
                  <span className="p-2 bg-amber-50 text-amber-600 rounded-md"><Receipt className="h-4 w-4" /></span>
                  <span className="text-sm font-medium text-slate-800">تقرير الفواتير الضريبية (الضرائب)</span>
                </div>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Entries Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-200 flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center bg-slate-50/30">
          <div>
            <h3 className="font-bold text-slate-700">القيود والمستندات المالية الأخيرة</h3>
            <p className="text-xs text-slate-400 mt-0.5">تسجيل الدليل التاريخي المالي اليومي للعمليات بانتظام</p>
          </div>
          <div className="relative w-full sm:w-72">
            <Search className="absolute top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 right-3" />
            <input 
              type="text" 
              placeholder="البحث برقم الحركة، البيان..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-white border border-slate-300 rounded-lg py-2 pl-3 pr-9 text-xs outline-none focus:ring-2 focus:ring-blue-600/30 transition-shadow"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-right text-slate-500">
            <thead className="text-xs text-slate-400 uppercase bg-slate-50/50 border-b border-slate-200">
              <tr>
                <th className="px-6 py-4 font-semibold text-slate-600 text-right">رقم الحركة/القيد</th>
                <th className="px-6 py-4 font-semibold text-slate-600 text-right">نوع الحركة</th>
                <th className="px-6 py-4 font-semibold text-slate-600 text-right">الشرح والبيان</th>
                <th className="px-6 py-4 font-semibold text-slate-600 text-right">التاريخ</th>
                <th className="px-6 py-4 font-semibold text-slate-600 text-right">المبلغ الكلي</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-xs">
              {recentEntries.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-slate-400 font-medium">
                    لا حركات مالية مسجلة مطابقة للبحث
                  </td>
                </tr>
              ) : (
                recentEntries.map((entry) => (
                  <tr key={entry.id} className="bg-white hover:bg-slate-50/80 transition-colors">
                    <td className="px-6 py-4 font-bold text-blue-600">{entry.docNo}</td>
                    <td className="px-6 py-4 text-slate-800 font-medium">{entry.type}</td>
                    <td className="px-6 py-4 text-slate-500 max-w-sm truncate" title={entry.desc}>{entry.desc}</td>
                    <td className="px-6 py-4 text-slate-400">{entry.date}</td>
                    <td className="px-6 py-4 font-bold text-slate-800">{formatCurrency(entry.amount)}</td>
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
