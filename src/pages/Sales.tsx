import React, { useMemo, useState, useEffect } from 'react';
import { 
  Building2, Layers, CheckCircle, FileText, Lock, 
  Settings, RotateCcw, Search, TrendingUp, Clock, 
  ShieldCheck, Tag, Percent, ClipboardCheck, DollarSign, 
  Users, Briefcase, Sliders, Truck, CornerDownLeft, 
  ShoppingBag, ShoppingCart, UserCheck, Users2
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { cn } from '../lib/utils';
import { useErp } from '../contexts/ErpContext';
import { useLanguage } from '../contexts/LanguageContext';
import { salesPagesConfig } from '../data/salesPagesData';

const salesCategories = [
  {
    title: '📊 البيانات الأساسية',
    gradient: 'from-blue-500/5 to-indigo-500/5 border-blue-100/70',
    iconColor: 'text-blue-600 bg-blue-50',
    icon: Users,
    items: [
      { path: 'customers-data', title: 'إدارة العملاء', desc: 'تعريف وتحديث بيانات العملاء والشركات والائتمان المالي', icon: Users2 },
      { path: 'reps', title: 'مسؤولو ومناديب البيع', desc: 'توزيع مناطق المناديب البيعية ومتابعة المستهدف والعمولات', icon: Briefcase },
      { path: 'services', title: 'تكويد الخدمات المضافة', desc: 'تعريف فئات الخدمة، التشغيل الميداني، وأسعار الصيانة', icon: Sliders },
      { path: 'offers', title: 'عروض المبيعات والحملات', desc: 'تنشيط حملات المبيعات الترويجية والخصومات والتاريخ', icon: Percent },
      { path: 'branches', title: 'فروع المبيعات الميدانية', desc: 'إدارة قنوات ومنافذ التوزيع الإقليمية بالمدن', icon: Building2 },
      { path: 'center-quotas', title: 'حصص مراكز البيع', desc: 'توزيع مستهدف المبيعات الكلي على المعارض والصالات', icon: Layers },
      { path: 'targets', title: 'مستهدفات البيع السنوية', desc: 'تحديد وتتبع نسب إنجاز الأرقام المستهدفة للفئات', icon: TrendingUp },
      { path: 'incentives', title: 'لوائح وعمولات الحوافز', desc: 'حساب حوافز المناديب والشرائح والنسب التصاعدية', icon: DollarSign },
      { path: 'price-lists', title: 'قوائم أسعار الأصناف', desc: 'تخصيص أسعار التجزئة والجملة وفئات العملاء والضريبة', icon: ClipboardCheck }
    ]
  },
  {
    title: '⚙️ الضبط والتهيئة البيعية',
    gradient: 'from-purple-500/5 to-pink-500/5 border-purple-100/70',
    iconColor: 'text-purple-600 bg-purple-50',
    icon: Settings,
    items: [
      { path: 'customer-settings', title: 'سياسات تهيئة العملاء', desc: 'ضبط شروط الائتمان وسقوف الديون والترقيم الآلي للعملاء', icon: Settings }
    ]
  },
  {
    title: '📄 مستندات وعمليات المبيعات',
    gradient: 'from-emerald-500/5 to-teal-500/5 border-emerald-100/70',
    iconColor: 'text-emerald-600 bg-emerald-50',
    icon: ShoppingCart,
    items: [
      { path: 'orders', title: 'أوامر البيع المعتمدة', desc: 'تجهيز مستندات أوامر الشغل تمهيداً للتسليم أو الفوترة', icon: ClipboardCheck },
      { path: 'returns', title: 'مرتجع مبيعات العملاء', desc: 'معالجة البنود المسترجعة وتأثيرها على حساب العميل والمخزون', icon: RotateCcw },
      { path: 'recurring-orders', title: 'أوامر البيع الدورية', desc: 'توليد عقود وفواتير الخدمات الشهرية والسنوية تلقائياً', icon: Clock },
      { path: 'quotes', title: 'عروض الأسعار المكتوبة', desc: 'تقديم عروض مالية للعملاء ومتابعة صلاحيتها الإدارية', icon: FileText }
    ]
  },
  {
    title: '🔐 الاعتمادات والتصديقات',
    gradient: 'from-rose-500/5 to-red-500/5 border-rose-100/70',
    iconColor: 'text-rose-600 bg-rose-50',
    icon: Lock,
    items: [
      { path: 'approvals-list', title: 'تصديقات العمليات العامة', desc: 'اعتماد الخصومات الاستثنائية وتجاوزات الحدود الائتمانية للعملاء', icon: ShieldCheck },
      { path: 'return-approvals', title: 'اعتماد طلبات مرتجع البيع', desc: 'التصديق المالي على المردودات المقترنة بالعيوب المصنعية', icon: ClipboardCheck },
      { path: 'delivery-approvals', title: 'تصديقات تسليم الأوامر', desc: 'اعتماد سندات خروج الشاحنات اللوجستية للموقع الفعلي', icon: Truck }
    ]
  },
  {
    title: '📈 التقارير والتحليلات المبيعاتية',
    gradient: 'from-cyan-500/5 to-blue-500/5 border-cyan-100/70',
    iconColor: 'text-cyan-600 bg-cyan-50',
    icon: FileText,
    items: [
      { path: 'reports-orders', title: 'تقرير أوامر المبيعات', desc: 'متابعة حركة الأوامر المحققة والمنفذة ومؤشرات الشغل', icon: FileText },
      { path: 'reports-sales', title: 'تقرير أداء المبيعات العام', desc: 'مقارنة خطوط مبيعات الأجهزة والخدمات والاشتراكات بالهدف', icon: TrendingUp },
      { path: 'reports-profits', title: 'إجمالي الربح ومجمل الهوامش', desc: 'التحليل المالي لإيرادات وتكلفة البضائع وأرباح الصنف والقطاع', icon: DollarSign },
      { path: 'reports-customer-eval', title: 'تقرير تقييم وتصنيف العملاء', desc: 'مخاطر الائتمان وسلوك الشراء وسرعة سداد المبالغ الآجلة', icon: Users },
      { path: 'reports-target-comparison', title: 'مستهدفات كوادر البيع', desc: 'مقارنة إنجاز مناديب المبيعات الفعلي بالمستهدف الشهري الفردي', icon: UserCheck },
      { path: 'reports-periodic', title: 'مقارنة مبيعات الفترات', desc: 'نسب النمو والتقدم البيعي بين الفترات الزمنية المتعاقبة', icon: Layers }
    ]
  }
];

export function Sales() {
  const { customers, salesInvoices, currencyCode, currencySymbol } = useErp();
  const { lang } = useLanguage();

  // Load Sales Orders from localStorage
  const [salesOrders, setSalesOrders] = useState<any[]>(() => {
    const saved = localStorage.getItem('generic_page_المبيعات_أمر بيع');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {}
    }
    const conf = salesPagesConfig.find(p => p.path === 'orders');
    return conf ? conf.initialData : [];
  });

  // Reactive updates on sync events
  useEffect(() => {
    const handleSync = () => {
      const saved = localStorage.getItem('generic_page_المبيعات_أمر بيع');
      if (saved) {
        try {
          setSalesOrders(JSON.parse(saved));
        } catch (e) {}
      }
    };
    window.addEventListener('erp-sync', handleSync);
    window.addEventListener('storage', handleSync);
    return () => {
      window.removeEventListener('erp-sync', handleSync);
      window.removeEventListener('storage', handleSync);
    };
  }, []);

  // Calculate totals dynamically
  const totalCustomers = useMemo(() => {
    return customers.length;
  }, [customers]);

  const totalInvoicesCount = useMemo(() => {
    return salesInvoices.length;
  }, [salesInvoices]);

  const paidInvoicesCount = useMemo(() => {
    return salesInvoices.filter(inv => inv.status === 'paid').length;
  }, [salesInvoices]);

  const totalRevenue = useMemo(() => {
    return salesInvoices.reduce((sum, inv) => sum + (inv.total || 0), 0);
  }, [salesInvoices]);

  return (
    <div className="space-y-8 text-right" dir="rtl">
      {/* Title */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">وحدة المبيعات - لوحة التحكم</h1>
          <p className="text-slate-500 mt-1">نظرة عامة على أداء المبيعات، الفواتير الصادرة، والتحكم في الأقسام والعملاء</p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        {/* Customers */}
        <div className="bg-white border border-slate-200/80 rounded-xl p-4 shadow-sm hover:shadow-md transition-all duration-300 relative overflow-hidden group flex flex-col items-center justify-center text-center">
          <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-blue-500 to-indigo-500" />
          <div className="p-2 bg-blue-50 text-blue-600 rounded-lg group-hover:scale-110 transition-transform duration-350 mb-2">
            <Users className="w-6 h-6" />
          </div>
          <div className="text-slate-500 mb-1 font-medium text-xs">إجمالي العملاء المسجلين</div>
          <div className="text-2xl font-bold text-slate-800 font-mono">{totalCustomers}</div>
        </div>

        {/* Sales Orders */}
        <div className="bg-white border border-slate-200/80 rounded-xl p-4 shadow-sm hover:shadow-md transition-all duration-300 relative overflow-hidden group flex flex-col items-center justify-center text-center">
          <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-purple-500 to-pink-500" />
          <div className="p-2 bg-purple-50 text-purple-600 rounded-lg group-hover:scale-110 transition-transform duration-350 mb-2">
            <FileText className="w-6 h-6" />
          </div>
          <div className="text-slate-500 mb-1 font-medium text-xs">أوامر البيع المعتمدة</div>
          <div className="text-2xl font-bold text-slate-800 font-mono">{salesOrders.length}</div>
        </div>

        {/* Total Invoices */}
        <div className="bg-white border border-slate-200/80 rounded-xl p-4 shadow-sm hover:shadow-md transition-all duration-300 relative overflow-hidden group flex flex-col items-center justify-center text-center">
          <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-indigo-500 to-violet-500" />
          <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg group-hover:scale-110 transition-transform duration-350 mb-2">
            <ShoppingCart className="w-6 h-6" />
          </div>
          <div className="text-slate-500 mb-1 font-medium text-xs">الفواتير الصادرة (الكلية)</div>
          <div className="text-2xl font-bold text-slate-800 font-mono">{totalInvoicesCount}</div>
        </div>

        {/* Paid Invoices */}
        <div className="bg-white border border-slate-200/80 rounded-xl p-4 shadow-sm hover:shadow-md transition-all duration-300 relative overflow-hidden group flex flex-col items-center justify-center text-center">
          <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-emerald-500 to-teal-500" />
          <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg group-hover:scale-110 transition-transform duration-350 mb-2">
            <CheckCircle className="w-6 h-6" />
          </div>
          <div className="text-slate-500 mb-1 font-medium text-xs">الفواتير المسددة بالكامل</div>
          <div className="text-2xl font-bold text-slate-800 font-mono">{paidInvoicesCount}</div>
        </div>

        {/* Total Revenue */}
        <div className="bg-white border border-slate-200/80 rounded-xl p-4 shadow-sm hover:shadow-md transition-all duration-300 relative overflow-hidden group flex flex-col items-center justify-center text-center">
          <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-amber-500 to-orange-500" />
          <div className="p-2 bg-amber-50 text-amber-600 rounded-lg group-hover:scale-110 transition-transform duration-350 mb-2">
            <DollarSign className="w-6 h-6" />
          </div>
          <div className="text-slate-500 mb-1 font-medium text-xs">إجمالي حجم المبيعات الصادرة</div>
          <div className="text-xl font-bold text-slate-800 font-mono" dir="ltr">
            {totalRevenue.toLocaleString()} {currencySymbol}
          </div>
        </div>
      </div>

      {/* Sales Sections Directory */}
      <div className="space-y-4">
        <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-2">
          <ShoppingCart className="w-5 h-5 text-blue-600" />
          الدليل الإجرائي وأقسام وحدة المبيعات والضبط
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {salesCategories.map((cat, idx) => {
            const CatIcon = cat.icon;
            return (
              <div key={idx} className={`bg-gradient-to-br ${cat.gradient} border border-slate-200/50 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col`}>
                {/* Category Header */}
                <div className="flex items-center gap-3 border-b border-slate-200/60 pb-3 mb-4">
                  <div className={`p-2 rounded-xl ${cat.iconColor}`}>
                    <CatIcon className="w-5 h-5" />
                  </div>
                  <h3 className="font-extrabold text-slate-800 text-sm">{cat.title}</h3>
                </div>

                {/* Sub Pages List */}
                <div className="space-y-2 flex-1">
                  {cat.items.map((item, itemIdx) => {
                    const ItemIcon = item.icon;
                    return (
                      <Link 
                        key={itemIdx} 
                        to={`/sales/${item.path}`}
                        className="flex items-center gap-3 p-2.5 rounded-xl bg-white/70 hover:bg-white border border-slate-200/40 hover:border-blue-200 transition-all duration-200 hover:scale-[1.01] hover:shadow-sm group text-right"
                      >
                        <div className="p-1.5 rounded-lg bg-slate-50 text-slate-500 group-hover:bg-blue-50 group-hover:text-blue-600 transition-colors">
                          <ItemIcon className="w-4 h-4" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="font-bold text-xs text-slate-700 group-hover:text-blue-700 transition-colors">{item.title}</div>
                          <div className="text-[10px] text-slate-400 mt-0.5 truncate">{item.desc}</div>
                        </div>
                        <CornerDownLeft className="w-3.5 h-3.5 text-slate-300 group-hover:text-blue-500 transition-colors transform group-hover:-translate-x-1" />
                      </Link>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Operational Highlights */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-4">
        {/* Recent Invoices */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
           <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-2 mb-4">
               <ShoppingCart className="w-5 h-5 text-blue-500 animate-pulse" />
               أحدث فواتير المبيعات الصادرة (Recent Invoices)
           </h2>
           <div className="space-y-3">
             {salesInvoices.length === 0 ? (
               <div className="text-center py-8 text-xs text-slate-400 font-semibold bg-slate-50 rounded-lg">لا توجد فواتير مبيعات صادرة حالياً.</div>
             ) : (
               salesInvoices.slice(0, 5).map(inv => (
                 <div key={inv.id} className="flex justify-between items-center p-3 border border-slate-100 rounded-lg hover:bg-slate-50/70 transition shadow-sm bg-slate-50/20">
                   <div>
                     <div className="font-bold text-slate-700 font-mono">{inv.number}</div>
                     <div className="text-xs text-slate-500 mt-0.5">{inv.customerName} | {new Date(inv.date).toLocaleDateString(lang === 'ar' ? 'ar-SA' : 'en-US')}</div>
                   </div>
                   <div className="text-left">
                     <span className="font-bold text-indigo-700 block text-xs" dir="ltr">{inv.total.toLocaleString()} {currencySymbol}</span>
                     <span className={cn(
                       "inline-block px-2 py-0.5 rounded text-[10px] font-bold border mt-1",
                       inv.status === 'paid' 
                         ? "bg-emerald-50 text-emerald-700 border-emerald-300" 
                         : "bg-amber-50 text-amber-700 border-amber-300"
                     )}>
                       {inv.status === 'paid' ? 'مدفوعة' : 'مسودة / آجلة'}
                     </span>
                   </div>
                 </div>
               ))
             )}
           </div>
           <Link to="/sales/orders" className="mt-4 text-xs font-bold text-blue-600 block text-left">عرض كافة المستندات &larr;</Link>
        </div>

        {/* Active Customers List */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
           <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-2 mb-4">
               <Users className="w-5 h-5 text-emerald-500" />
               قائمة العملاء المعتمدين والمستحقات (Customers Registry)
           </h2>
           <div className="space-y-3">
             {customers.length === 0 ? (
               <div className="text-center py-8 text-xs text-slate-400 font-semibold bg-slate-50 rounded-lg">لا يوجد عملاء مسجلين حالياً.</div>
             ) : (
               customers.slice(0, 5).map(cust => (
                 <div key={cust.id} className="flex justify-between items-center p-3 border border-slate-150 rounded-lg shadow-sm bg-slate-50/10">
                   <div>
                     <div className="font-bold text-slate-700">{cust.name}</div>
                     <div className="text-[10px] text-slate-400 mt-0.5">كود: <span className="font-mono">{cust.code}</span> | هاتف: {cust.phone}</div>
                   </div>
                   <span className={cn(
                     "px-2 py-0.5 rounded text-[10px] font-bold border",
                     cust.status === 'نشط' || cust.status === 'active'
                       ? "bg-emerald-50 text-emerald-700 border-emerald-300" 
                       : "bg-red-50 text-red-700 border-red-300"
                   )}>
                     {cust.status === 'نشط' || cust.status === 'active' ? 'نشط' : 'موقوف'}
                   </span>
                 </div>
               ))
             )}
           </div>
           <Link to="/sales/customers-data" className="mt-4 text-xs font-bold text-blue-600 block text-left">إدارة حسابات العملاء &larr;</Link>
        </div>
      </div>
    </div>
  );
}
