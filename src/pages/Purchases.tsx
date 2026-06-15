import React, { useMemo, useState, useEffect } from 'react';
import { 
  Building2, Layers, CheckCircle, FileText, Lock, 
  Settings, RotateCw, Search, TrendingUp, Clock, 
  ShieldCheck, Tag, Percent, ClipboardCheck, DollarSign, 
  Users, Briefcase, Sliders, Truck, CornerDownLeft, 
  ShoppingBag, ShoppingCart, UserCheck, Users2, BarChart3, Handshake
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { cn } from '../lib/utils';
import { useErp } from '../contexts/ErpContext';
import { useLanguage } from '../contexts/LanguageContext';
import { purchasesPagesConfig } from '../data/purchasesPagesData';

const purchasesCategories = [
  {
    title: '📊 البيانات الأساسية',
    gradient: 'from-blue-500/5 to-indigo-500/5 border-blue-100/70',
    iconColor: 'text-blue-600 bg-blue-50',
    icon: Users,
    items: [
      { path: 'suppliers-data', title: 'إدارة الموردين', desc: 'تعريف وتحديث بيانات الموردين والشركات والائتمان وسقوف المديونية', icon: Users2 },
      { path: 'buyers', title: 'مسؤولو المشتريات (المشترين)', desc: 'تحديد مستويات صلاحية الشراء المالي والاقسام الموكلة للموظف', icon: Briefcase }
    ]
  },
  {
    title: '⚙️ الضبط والتهيئة',
    gradient: 'from-purple-500/5 to-pink-500/5 border-purple-100/70',
    iconColor: 'text-purple-600 bg-purple-50',
    icon: Settings,
    items: [
      { path: 'supplier-settings', title: 'سياسات تهيئة الموردين', desc: 'إعدادات الأرقام الضريبية وفترات مهل التوريد وحساب القيود', icon: Settings }
    ]
  },
  {
    title: '📄 مستندات وعمليات المشتريات',
    gradient: 'from-emerald-500/5 to-teal-500/5 border-emerald-100/70',
    iconColor: 'text-emerald-600 bg-emerald-50',
    icon: ShoppingBag,
    items: [
      { path: 'purchase-orders', title: 'أوامر الشراء الرسمية (PO)', desc: 'إصدار ومتابعة أوامر الشراء للموردين وتواريخ الاستلام المتوقعة', icon: ClipboardCheck },
      { path: 'purchase-returns', title: 'مرتجع مشتريات الموردين', desc: 'تسوية وإثبات مرتجعات البضائع للموردين وتخفيض الالتزامات المالية', icon: RotateCw }
    ]
  },
  {
    title: '🔐 الاعتمادات والتصديقات',
    gradient: 'from-rose-500/5 to-red-500/5 border-rose-100/70',
    iconColor: 'text-rose-600 bg-rose-50',
    icon: Lock,
    items: [
      { path: 'purchase-approvals', title: 'تصديقات واعتمادات أوامر الشراء', desc: 'اعتمادات مراجعة المدير المالي وموافقة أصحاب الصلاحيات للمشتريات', icon: ShieldCheck },
      { path: 'return-approvals', title: 'اعتماد طلبات مرتجعات الشراء', desc: 'التصديق المالي على مرتجعات الأصناف وإثبات دائنية الحساب للشركة', icon: ClipboardCheck }
    ]
  },
  {
    title: '📈 التقارير والتحليلات للمشتريات',
    gradient: 'from-cyan-500/5 to-blue-500/5 border-cyan-100/70',
    iconColor: 'text-cyan-600 bg-cyan-50',
    icon: FileText,
    items: [
      { path: 'orders-report', title: 'تقرير حركة أوامر الشراء', desc: 'تحليل أوامر الشراء القائمة، الجاري شحنها، والمكتملة دورياً', icon: FileText },
      { path: 'purchases-report', title: 'تقرير المشتريات والإنفاق الكلي', desc: 'التحليل المالي التفصيلي للمدفوعات التراكمية وصافي المشتريات', icon: TrendingUp }
    ]
  }
];

export function Purchases() {
  const { suppliers, currencyCode, currencySymbol } = useErp();
  const { lang } = useLanguage();

  const [purchaseOrders, setPurchaseOrders] = useState<any[]>(() => {
    const saved = localStorage.getItem('generic_page_المشتريات_أمر شراء');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    const conf = purchasesPagesConfig.find(p => p.path === 'purchase-orders');
    return conf ? conf.initialData : [];
  });

  const [purchaseApprovals, setPurchaseApprovals] = useState<any[]>(() => {
    const saved = localStorage.getItem('generic_page_المشتريات_تصديقات المشتريات');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    const conf = purchasesPagesConfig.find(p => p.path === 'purchase-approvals');
    return conf ? conf.initialData : [];
  });

  useEffect(() => {
    const handleSync = () => {
      const savedOrders = localStorage.getItem('generic_page_المشتريات_أمر شراء');
      if (savedOrders) { try { setPurchaseOrders(JSON.parse(savedOrders)); } catch (e) {} }
      const savedApprovals = localStorage.getItem('generic_page_المشتريات_تصديقات المشتريات');
      if (savedApprovals) { try { setPurchaseApprovals(JSON.parse(savedApprovals)); } catch (e) {} }
    };
    window.addEventListener('erp-sync', handleSync);
    window.addEventListener('storage', handleSync);
    return () => {
      window.removeEventListener('erp-sync', handleSync);
      window.removeEventListener('storage', handleSync);
    };
  }, []);

  const totalSuppliersCount = useMemo(() => suppliers.length, [suppliers]);

  const parseAmount = (val: any) => {
    if (typeof val === 'number') return val;
    if (!val) return 0;
    const cleaned = String(val).replace(/[^\d.]/g, '');
    const parsed = parseFloat(cleaned);
    return isNaN(parsed) ? 0 : parsed;
  };

  const totalSpent = useMemo(() => purchaseOrders.reduce((sum, order) => sum + parseAmount(order.total), 0), [purchaseOrders]);

  const pendingApprovalsCount = useMemo(() => {
    return purchaseApprovals.filter(app => {
      const status = String(app.status || '');
      return status.includes('انتظار') || status.includes('معلق') || !status.includes('معتمد') || status.includes('مراجعة');
    }).length;
  }, [purchaseApprovals]);

  return (
    <div className="space-y-8 text-right" dir="rtl">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">وحدة المشتريات - لوحة التحكم</h1>
          <p className="text-slate-500 mt-1">نظرة عامة على طلبات وأوامر المشتريات وعلاقات الموردين وتتبع الميزانيات والضبط</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200/80 rounded-xl p-4 shadow-sm hover:shadow-md transition-all duration-300 relative overflow-hidden group flex flex-col items-center justify-center text-center">
          <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-blue-500 to-indigo-500" />
          <div className="p-2 bg-blue-50 text-blue-600 rounded-lg group-hover:scale-110 transition-transform duration-350 mb-2">
            <Handshake className="w-6 h-6" />
          </div>
          <div className="text-slate-500 mb-1 font-medium text-xs">إجمالي الموردين النشطين</div>
          <div className="text-2xl font-bold text-slate-800 font-mono">{totalSuppliersCount}</div>
        </div>
        <div className="bg-white border border-slate-200/80 rounded-xl p-4 shadow-sm hover:shadow-md transition-all duration-300 relative overflow-hidden group flex flex-col items-center justify-center text-center">
          <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-purple-500 to-pink-500" />
          <div className="p-2 bg-purple-50 text-purple-600 rounded-lg group-hover:scale-110 transition-transform duration-350 mb-2">
            <ShoppingBag className="w-6 h-6" />
          </div>
          <div className="text-slate-500 mb-1 font-medium text-xs">أوامر الشراء المصدرة (PO)</div>
          <div className="text-2xl font-bold text-slate-800 font-mono">{purchaseOrders.length}</div>
        </div>
        <div className="bg-white border border-slate-200/80 rounded-xl p-4 shadow-sm hover:shadow-md transition-all duration-300 relative overflow-hidden group flex flex-col items-center justify-center text-center">
          <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-amber-500 to-orange-500" />
          <div className="p-2 bg-amber-50 text-amber-600 rounded-lg group-hover:scale-110 transition-transform duration-350 mb-2">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div className="text-slate-500 mb-1 font-medium text-xs">طلبات تصديق قيد الانتظار</div>
          <div className="text-2xl font-bold text-slate-800 font-mono">{pendingApprovalsCount}</div>
        </div>
        <div className="bg-white border border-slate-200/80 rounded-xl p-4 shadow-sm hover:shadow-md transition-all duration-300 relative overflow-hidden group flex flex-col items-center justify-center text-center">
          <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-emerald-500 to-teal-500" />
          <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg group-hover:scale-110 transition-transform duration-350 mb-2">
            <DollarSign className="w-6 h-6" />
          </div>
          <div className="text-slate-500 mb-1 font-medium text-xs">إجمالي حجم النفقات التراكمي</div>
          <div className="text-xl font-bold text-slate-800 font-mono" dir="ltr">
            {totalSpent.toLocaleString()} {currencySymbol}
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-2">
          <ShoppingBag className="w-5 h-5 text-blue-600" />
          الدليل الإجرائي وأقسام وحدة المشتريات والتموين والضبط
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {purchasesCategories.map((cat, idx) => {
            const CatIcon = cat.icon;
            return (
              <div key={idx} className={`bg-gradient-to-br ${cat.gradient} border border-slate-200/50 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col`}>
                <div className="flex items-center gap-3 border-b border-slate-200/60 pb-3 mb-4">
                  <div className={`p-2 rounded-xl ${cat.iconColor}`}>
                    <CatIcon className="w-5 h-5" />
                  </div>
                  <h3 className="font-extrabold text-slate-800 text-sm">{cat.title}</h3>
                </div>
                <div className="space-y-2 flex-1">
                  {cat.items.map((item, itemIdx) => {
                    const ItemIcon = item.icon;
                    return (
                      <Link key={itemIdx} to={`/purchases/${item.path}`} className="flex items-center gap-3 p-2.5 rounded-xl bg-white/70 hover:bg-white border border-slate-200/40 hover:border-blue-200 transition-all duration-200 hover:scale-[1.01] hover:shadow-sm group text-right">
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

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-4">
        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
           <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-2 mb-4">
               <ShoppingBag className="w-5 h-5 text-blue-500 animate-pulse" />
               أحدث أوامر الشراء وحالتها (Recent Purchase Orders)
           </h2>
           <div className="space-y-3">
             {purchaseOrders.length === 0 ? (
               <div className="text-center py-8 text-xs text-slate-400 font-semibold bg-slate-50 rounded-lg">لا توجد حركات شراء معلقة حالياً.</div>
             ) : (
               purchaseOrders.slice(0, 5).map(order => (
                 <div key={order.id} className="flex justify-between items-center p-3 border border-slate-100 rounded-lg hover:bg-slate-50/70 transition shadow-sm bg-slate-50/20">
                   <div>
                     <div className="font-bold text-slate-700 font-mono">{order.code}</div>
                     <div className="text-xs text-slate-500 mt-0.5">{order.supplier} | {order.date}</div>
                   </div>
                   <div className="text-left">
                     <span className="font-bold text-indigo-700 block text-xs" dir="ltr">
                       {parseAmount(order.total).toLocaleString()} {currencySymbol}
                     </span>
                     <span className={cn(
                       "inline-block px-2 py-0.5 rounded text-[10px] font-bold border mt-1",
                       String(order.status).includes('تم') || String(order.status).includes('معتمد')
                         ? "bg-emerald-50 text-emerald-700 border-emerald-300" 
                         : "bg-amber-50 text-amber-700 border-amber-300"
                     )}>
                       {order.status}
                     </span>
                   </div>
                 </div>
               ))
             )}
           </div>
           <Link to="/purchases/purchase-orders" className="mt-4 text-xs font-bold text-blue-600 block text-left">عرض كافة أوامر الشراء &larr;</Link>
        </div>

        {/* Suppliers Highlights */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
           <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-2 mb-4">
               <Handshake className="w-5 h-5 text-emerald-500" />
               سجل الموردين المعتمدين بالشركة (Suppliers Directory)
           </h2>
           <div className="space-y-3">
             {suppliers.length === 0 ? (
               <div className="text-center py-8 text-xs text-slate-400 font-semibold bg-slate-50 rounded-lg">لا يوجد موردين مسجلين حالياً.</div>
             ) : (
               suppliers.slice(0, 5).map(sup => (
                 <div key={sup.id} className="flex justify-between items-center p-3 border border-slate-150 rounded-lg shadow-sm bg-slate-50/10">
                   <div>
                     <div className="font-bold text-slate-700">{sup.name}</div>
                     <div className="text-[10px] text-slate-400 mt-0.5">كود: <span className="font-mono">{sup.code}</span> | هاتف: {sup.phone}</div>
                   </div>
                   <span className={cn(
                     "px-2 py-0.5 rounded text-[10px] font-bold border",
                     sup.status === 'نشط' || sup.status === 'active'
                       ? "bg-emerald-50 text-emerald-700 border-emerald-300" 
                       : "bg-red-50 text-red-700 border-red-300"
                   )}>
                     {sup.status === 'نشط' || sup.status === 'active' ? 'نشط' : 'موقوف'}
                   </span>
                 </div>
               ))
             )}
           </div>
           <Link to="/purchases/suppliers-data" className="mt-4 text-xs font-bold text-blue-600 block text-left">إدارة حسابات الموردين &larr;</Link>
        </div>
      </div>
    </div>
  );
}
