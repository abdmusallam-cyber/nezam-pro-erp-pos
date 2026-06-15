import React, { useMemo } from 'react';
import { 
  Building2, PackageSearch, Layers, ArrowRightLeft, 
  AlertTriangle, CheckCircle, PackageOpen, Package,
  Settings, ArrowDownToLine, ArrowUpFromLine, FileText,
  Lock, ClipboardList, Barcode, Search, TrendingUp,
  Clock, ShieldCheck, Tag, ToggleLeft, Sliders, ClipboardCheck,
  Percent, TrendingDown, GitPullRequest, RotateCw, Play,
  RotateCcw, ArrowRight, CornerDownLeft
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { cn } from '../../lib/utils';
import { useErp } from '../../contexts/ErpContext';

const warehouseCategories = [
  {
    title: '📦 البيانات الأساسية',
    gradient: 'from-blue-500/5 to-indigo-500/5 border-blue-100/70',
    iconColor: 'text-blue-600 bg-blue-50',
    icon: Package,
    items: [
      { path: 'items', title: 'إدارة الأصناف', desc: 'تعريف وتحديث المواد والسلع والخدمات والمخزون', icon: PackageSearch },
      { path: 'stores', title: 'إدارة المخازن والفروع', desc: 'تهيئة المستودعات وتوزيع طواقم الإدارة والمسؤولين', icon: Building2 },
      { path: 'items-map', title: 'خريطة توزيع الأصناف', desc: 'أماكن تواجد السلع وتتبعها الجغرافي بالرفوف', icon: Layers },
      { path: 'units', title: 'وحدات القياس الكلية', desc: 'تعريف الكيلو، الحبة، الصندوق وغيرها من القياسات', icon: Sliders },
    ]
  },
  {
    title: '⚙️ ضبط وتهيئة المخزون',
    gradient: 'from-purple-500/5 to-pink-500/5 border-purple-100/70',
    iconColor: 'text-purple-600 bg-purple-50',
    icon: Settings,
    items: [
      { path: 'bulk-edit', title: 'تعديل مجمع للأصناف', desc: 'تحديث الأسعار والحالات لعدة بنود فوراً وبدقة', icon: Sliders },
      { path: 'opening-cost', title: 'تكلفة الوحدة الافتتاحية', desc: 'إدخال تكاليف التأسيس والتوريد المالي الأولي', icon: Percent },
      { path: 'inventory-count', title: 'الجرد المخزني الممنهج', desc: 'إجراءات الجرد الدوري والمفاجئ وتسويته بالقيود', icon: ClipboardList },
      { path: 'categories', title: 'تصنيفات ومجموعات الأصناف', desc: 'تقسيم المنتجات شجرياً وحسب الأقسام الكبرى', icon: Tag },
      { path: 'activation', title: 'تنشيط/تعطيل الأصناف', desc: 'التحكم الفوري في إتاحة المنتجات للبيع المباشر', icon: ToggleLeft },
      { path: 'reorder-limit', title: 'حد إعادة الطلب الكلي', desc: 'ضبط كميات التنبيه للمخزون الحرج وتفادي النقص', icon: TrendingDown },
    ]
  },
  {
    title: '📥 حركات الوارد والاستلام',
    gradient: 'from-emerald-500/5 to-teal-500/5 border-emerald-100/70',
    iconColor: 'text-emerald-600 bg-emerald-50',
    icon: ArrowDownToLine,
    items: [
      { path: 'receipt', title: 'سند وارد بضاعة جديد', desc: 'استلام الأصناف الواردة من الموردين وتسجيلها', icon: ArrowDownToLine },
      { path: 'sales-returns', title: 'مردودات مبيعات العملاء', desc: 'إرجاع بضائع مباعة وإعادة إدخالها إلى الأرفف', icon: RotateCcw },
      { path: 'receive-transfer', title: 'استلام تحويل بضاعة', desc: 'تأكيد وصول المنتجات من مخزن آخر للفروع', icon: ClipboardCheck },
    ]
  },
  {
    title: '📤 حركات الصرف والصادر',
    gradient: 'from-orange-500/5 to-amber-500/5 border-orange-100/70',
    iconColor: 'text-orange-600 bg-orange-50',
    icon: ArrowUpFromLine,
    items: [
      { path: 'issue', title: 'سند صرف بضاعة معتمد', desc: 'صرف مواد للمشاريع أو استهلاك داخلي للشركة', icon: ArrowUpFromLine },
      { path: 'purchase-returns', title: 'مردودات مشتريات الموردين', desc: 'إرجاع بضائع غير مطابقة وتعديل حساب المورد', icon: RotateCw },
      { path: 'transfer', title: 'أمر تحويل بضاعة داخلي', desc: 'نقل مخزون بين الفروع والمستودعات والساحات', icon: ArrowRightLeft },
      { path: 'transfer-request', title: 'طلب تحويل بضاعة للفروع', desc: 'طلب إمداد من المستودع الرئيسي للفروع المختلفة', icon: GitPullRequest },
      { path: 'opening-balance', title: 'رصيد مخزني افتتاحي', desc: 'إثبات كميات بداية المدة المالية بالأسعار', icon: Play },
    ]
  },
  {
    title: '📈 التقارير والاستعلامات',
    gradient: 'from-cyan-500/5 to-blue-500/5 border-cyan-100/70',
    iconColor: 'text-cyan-600 bg-cyan-50',
    icon: FileText,
    items: [
      { path: 'reports/balances', title: 'تقرير أرصدة المخازن', desc: 'كميات السلع المتوفرة حالياً بالكلية والتفصيل', icon: ClipboardList },
      { path: 'reports/cost', title: 'تقرير تكلفة المخزون الكلي', desc: 'التقييم المالي للمخزون الحالي بالدفاتر والأسعار', icon: FileText },
      { path: 'reports/item-card', title: 'سجل الحركات المخزنية', desc: 'تتبع كارت الصنف التفصيلي الوارد والصادر للمخازن', icon: FileText },
      { path: 'reports/detailed-item-card', title: 'بطاقة صنف المخزن مفصلة', desc: 'حركات الأصناف المقترنة بقيود اليومية والحسابات', icon: Barcode },
      { path: 'reports/work-orders', title: 'تقرير أوامر الشغل الإجمالي', desc: 'متابعة سندات التنفيذ والإنتاج بالمرور الزمني', icon: ClipboardCheck },
      { path: 'reports/available-serials', title: 'سيريلات الأصناف المتاحة', desc: 'الأرقام المسلسلة للأجهزة والمنتجات بالمخزن', icon: Barcode },
      { path: 'reports/serial-check', title: 'الكشف عن مسلسل صنف', desc: 'البحث وتتبع حركة سيريال جهاز معين وتاريخه', icon: Search },
      { path: 'reports/item-sales', title: 'تقرير مبيعات الأصناف الكلية', desc: 'تحليل السلع المباعة وتكلفة المبيعات من المستودع', icon: TrendingUp },
      { path: 'reports/consolidated-sales', title: 'تقرير مجمع مبيعات الأصناف', desc: 'تجميع إجمالي مبيعات فئات الأصناف والمجموعات', icon: Layers },
      { path: 'reports/aging', title: 'تقرير أعمار المخزون والركود', desc: 'تحليل البضائع الراكدة ومدة بقائها بالرف لتفادي الفقد', icon: Clock },
    ]
  },
  {
    title: '🔐 الاعتمادات والتصديقات',
    gradient: 'from-rose-500/5 to-red-500/5 border-rose-100/70',
    iconColor: 'text-rose-600 bg-rose-50',
    icon: Lock,
    items: [
      { path: 'approvals', title: 'تصديقات العمليات المخزنية', desc: 'اعتماد تسويات الجرد، التحويلات، وتصفير الفروقات المالية', icon: ShieldCheck }
    ]
  }
];

export function WarehouseDashboard() {
  const { 
    items, 
    stores, 
    stockBalances, 
    transfers, 
    currencyCode, 
    currencySymbol 
  } = useErp();

  // 1. Calculate store types dynamically
  const mainStoresCount = useMemo(() => {
    return stores.filter(s => s.type === 'رئيسي' || s.type.toLowerCase() === 'main' || s.type.toLowerCase() === 'central').length;
  }, [stores]);

  const subStoresCount = useMemo(() => {
    return stores.filter(s => s.type !== 'رئيسي' && s.type.toLowerCase() !== 'main' && s.type.toLowerCase() !== 'central').length;
  }, [stores]);

  // 2. Calculate total items count
  const totalItemsCount = useMemo(() => {
    return items.length;
  }, [items]);

  // 3. Calculate total inventory valuation value based on avgCost
  const totalInventoryValue = useMemo(() => {
    return stockBalances.reduce((sum, bal) => {
      const item = items.find(i => i.id === bal.itemId);
      const cost = item ? (item.avgCost || 0) : 0;
      return sum + (bal.balance * cost);
    }, 0);
  }, [stockBalances, items]);

  // 4. Filter pending transfers (limit to 5)
  const pendingTransfersList = useMemo(() => {
    return transfers
      .filter(t => t.status === 'Draft' || t.status === 'Pending')
      .slice(0, 5);
  }, [transfers]);

  // 5. Filter low stock items (balance <= reorder limit, fallback limit to 10)
  const lowStockItemsList = useMemo(() => {
    const alerts: Array<{ id: string; code: string; name: string; storeName: string; balance: number }> = [];
    stockBalances.forEach((bal, idx) => {
      const item = items.find(i => i.id === bal.itemId);
      if (item) {
        const limit = item.reorderLimit || 10;
        if (bal.balance <= limit) {
          const store = stores.find(s => s.id === bal.storeId);
          alerts.push({
            id: `${bal.itemId}-${bal.storeId}-${idx}`,
            code: item.code,
            name: item.name,
            storeName: store ? store.name : 'مستودع فرعي',
            balance: bal.balance
          });
        }
      }
    });
    return alerts.slice(0, 5);
  }, [stockBalances, items, stores]);

  return (
    <div className="space-y-8 text-right" dir="rtl">
      {/* Title */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">وحدة المخازن - لوحة التحكم</h1>
          <p className="text-slate-500 mt-1">نظرة عامة على حالة المخازن وحركات المخزون والتحكم في الأقسام</p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border text-center border-slate-200 rounded-xl p-4 shadow-sm flex flex-col items-center justify-center">
           <Building2 className="w-8 h-8 text-blue-500 mb-2" />
           <div className="text-slate-500 mb-1 font-medium text-xs">عدد المخازن الرئيسية</div>
           <div className="text-3xl font-bold text-slate-800 font-mono">{mainStoresCount}</div>
        </div>
        <div className="bg-white border text-center border-slate-200 rounded-xl p-4 shadow-sm flex flex-col items-center justify-center">
           <Layers className="w-8 h-8 text-indigo-500 mb-2" />
           <div className="text-slate-500 mb-1 font-medium text-xs">عدد المخازن الفرعية والمساندة</div>
           <div className="text-3xl font-bold text-slate-800 font-mono">{subStoresCount}</div>
        </div>
        <div className="bg-white border text-center border-slate-200 rounded-xl p-4 shadow-sm flex flex-col items-center justify-center">
           <PackageSearch className="w-8 h-8 text-emerald-500 mb-2" />
           <div className="text-slate-500 mb-1 font-medium text-xs">إجمالي الأصناف المعرفة</div>
           <div className="text-3xl font-bold text-slate-800 font-mono">{totalItemsCount}</div>
        </div>
        <div className="bg-white border text-center border-slate-200 rounded-xl p-4 shadow-sm flex flex-col items-center justify-center">
           <div className="text-2xl text-blue-700 font-black mb-2">{currencyCode}</div>
           <div className="text-slate-500 mb-1 font-medium text-xs">إجمالي قيمة تقييم المخزون</div>
           <div className="text-2xl font-bold text-blue-800 font-mono" dir="ltr">
             {totalInventoryValue.toLocaleString()} {currencySymbol}
           </div>
        </div>
      </div>

      {/* Warehouse Sections Directory */}
      <div className="space-y-4">
        <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-2">
          <Package className="w-5 h-5 text-blue-600" />
          الدليل الإجرائي وأقسام وحدة المخازن والضبط
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {warehouseCategories.map((cat, idx) => {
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
                        to={`/warehouses/${item.path}`}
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
        {/* Pending Stock Transfers */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
           <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-2 mb-4">
               <ArrowRightLeft className="w-5 h-5 text-amber-500" />
               التحويلات المعلقة (Pending Transfers)
           </h2>
           <div className="space-y-3">
             {pendingTransfersList.length === 0 ? (
               <div className="text-center py-8 text-xs text-slate-400 font-semibold bg-slate-50 rounded-lg">لا توجد حركات تحويل معلقة حالياً.</div>
             ) : (
               pendingTransfersList.map(t => {
                 const fromStore = stores.find(s => s.id === t.fromStoreId)?.name || 'المستودع الرئيسي';
                 const toStore = stores.find(s => s.id === t.toStoreId)?.name || 'مستودع فرعي';
                 return (
                   <div key={t.id} className="flex justify-between items-center p-3 border border-slate-100 rounded-lg hover:bg-slate-50/70 transition shadow-sm bg-slate-50/20">
                     <div>
                       <div className="font-bold text-slate-700 font-mono">{t.code}</div>
                       <div className="text-xs text-slate-500 mt-0.5">من {fromStore} إلى {toStore}</div>
                     </div>
                     <span className={cn(
                       "px-2 py-0.5 rounded text-[10px] font-bold border",
                       t.status === 'Draft' 
                         ? "bg-slate-100 text-slate-600 border-slate-300" 
                         : "bg-amber-50 text-amber-700 border-amber-300"
                     )}>
                       {t.status === 'Draft' ? 'مسودة' : 'معلق'}
                     </span>
                   </div>
                 );
               })
             )}
           </div>
           <Link to="/warehouses/transfer" className="mt-4 text-xs font-bold text-blue-600 block text-left">عرض كافة التحويلات &larr;</Link>
        </div>

        {/* Low Stock Alerts */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
           <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-2 mb-4">
               <AlertTriangle className="w-5 h-5 text-red-500 animate-pulse" />
               أصناف تحت حد إعادة الطلب الكلي (Critical Stock)
           </h2>
           <div className="space-y-3">
             {lowStockItemsList.length === 0 ? (
               <div className="text-center py-8 text-xs text-slate-400 font-semibold bg-slate-50 rounded-lg">جميع الأصناف لديها كميات آمنة فوق حد إعادة الطلب.</div>
             ) : (
               lowStockItemsList.map(alert => (
                 <div key={alert.id} className="flex justify-between items-center p-3 border border-red-100 bg-red-50/20 rounded-lg shadow-sm">
                   <div>
                     <div className="font-bold text-slate-700">{alert.name}</div>
                     <div className="text-[10px] text-slate-400 mt-0.5">المستودع: {alert.storeName} | الكود: <span className="font-mono">{alert.code}</span></div>
                   </div>
                   <div className="text-center bg-red-100/50 px-2.5 py-1 rounded">
                      <div className="text-[9px] text-red-800 font-bold">الرصيد</div>
                      <div className="font-bold text-red-700 font-mono text-sm leading-none mt-0.5">{alert.balance}</div>
                   </div>
                 </div>
               ))
             )}
           </div>
           <Link to="/warehouses/items" className="mt-4 text-xs font-bold text-blue-600 block text-left">إدارة الأصناف الشاملة &larr;</Link>
        </div>
      </div>
    </div>
  );
}
