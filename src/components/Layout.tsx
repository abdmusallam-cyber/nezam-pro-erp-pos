import React, { useState, useRef, useMemo, useEffect } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useLanguage } from '../contexts/LanguageContext';
import { useErp } from '../contexts/ErpContext';
import { 
  LayoutDashboard, 
  ShoppingCart, 
  Package, 
  Users, 
  Calculator, 
  FileText, 
  Settings,
  Menu, 
  Bell, 
  Search,
  Globe,
  Store,
  Wallet,
  X,
  ChevronDown,
  ChevronRight,
  LogOut
} from 'lucide-react';
import { cn } from '../lib/utils';
import { useAuth } from '../contexts/AuthContext';
import { warehousePagesConfig } from '../data/warehousePagesData';
import { salesPagesConfig } from '../data/salesPagesData';
import { purchasesPagesConfig } from '../data/purchasesPagesData';
import { accountingPagesConfig } from '../data/accountingPagesData';


// Generate nested structure for warehouses
const warehouseMenuGroups = [
  {
    title: '📦 بيانات أساسية',
    items: warehousePagesConfig.slice(0, 4)
  },
  {
    title: '⚙️ الضبط',
    items: warehousePagesConfig.slice(4, 10)
  },
  {
    title: '📥 أوامر الشغل (استلام)',
    items: warehousePagesConfig.slice(10, 13)
  },
  {
    title: '📤 أوامر الشغل (صرف)',
    items: warehousePagesConfig.slice(13, 17)
  },
  {
    title: '🔑 أوامر الشغل (افتتاح)',
    items: [warehousePagesConfig[17]]
  },
  {
    title: '📈 تقارير',
    items: warehousePagesConfig.slice(18, 28)
  },
  {
    title: '🔐 التصديقات',
    items: [warehousePagesConfig[28]]
  }
];

const salesMenuGroups = [
  {
    title: '📊 بيانات أساسية',
    items: salesPagesConfig.slice(0, 9)
  },
  {
    title: '⚙️ الضبط',
    items: [salesPagesConfig[9]]
  },
  {
    title: '📄 مستندات',
    items: salesPagesConfig.slice(10, 14)
  },
  {
    title: '🔐 تصديقات',
    items: salesPagesConfig.slice(14, 17)
  },
  {
    title: '📈 تقارير',
    items: salesPagesConfig.slice(17, 23)
  }
];

const purchasesMenuGroups = [
  {
    title: '📊 بيانات أساسية',
    items: purchasesPagesConfig.slice(0, 2)
  },
  {
    title: '⚙️ الضبط',
    items: [purchasesPagesConfig[2]]
  },
  {
    title: '📄 مستندات',
    items: purchasesPagesConfig.slice(3, 5)
  },
  {
    title: '🔐 تصديقات',
    items: purchasesPagesConfig.slice(5, 7)
  },
  {
    title: '📈 تقارير',
    items: purchasesPagesConfig.slice(7, 9)
  }
];

const accountingMenuGroups = [
  {
    title: '📊 بيانات أساسية وضبط',
    items: accountingPagesConfig.slice(0, 8)
  },
  {
    title: '📄 مستندات وعمليات',
    items: accountingPagesConfig.slice(8, 16)
  },
  {
    title: '📈 تقارير وقوائم مالية',
    items: accountingPagesConfig.slice(16, 25)
  }
];

const posMenuGroups = [
  {
    title: '💻 المبيعات المباشرة',
    items: [
      { path: 'terminal', title: 'شاشة البيع والكاشير المباشر' }
    ]
  },
  {
    title: '⚙️ تهيئة نقاط البيع',
    items: [
      { path: 'branches', title: 'الفروع ونقاط البيع' },
      { path: 'cashiers', title: 'إدارة الكاشيرات' }
    ]
  },
  {
    title: '📊 العمليات والرقابة',
    items: [
      { path: 'shifts', title: 'الورديات والخزائن' },
      { path: 'analytics', title: 'التقارير والتحليلات' }
    ]
  }
];

function CollapsibleMenuGroup({ group, closeSidebar, basePath = '/warehouses' }: { group: any; closeSidebar: () => void; basePath?: string; key?: any }) {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const isActive = group.items.some((i: any) => location.pathname === `${basePath}/${i.path}`);

  return (
    <div className="mb-1">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "w-full flex items-center justify-between px-3 py-2 text-sm font-medium rounded-md transition-colors",
          isActive && !isOpen ? "text-slate-800 bg-slate-200 shadow-sm" : "text-slate-600 hover:bg-slate-200 hover:text-slate-900"
        )}
      >
        <span>{group.title}</span>
        {isOpen ? <ChevronDown className="h-4 w-4 opacity-70" /> : <ChevronRight className="h-4 w-4 opacity-70" />}
      </button>
      {isOpen && (
        <div className="pl-4 pr-2 mt-1 space-y-1 border-l-2 border-slate-300 ml-4 rtl:ml-0 rtl:mr-4 rtl:border-l-0 rtl:border-r-2 font-medium">
          {group.items.map((item: any) => (
            <NavLink
              key={item.path}
              to={`${basePath}/${item.path}`}
              onClick={closeSidebar}
              className={({ isActive }) => cn(
                "block px-3 py-1.5 text-xs font-semibold rounded-md transition-colors leading-tight",
                isActive ? "bg-blue-600 text-white shadow-sm" : "text-slate-500 hover:text-slate-800 hover:bg-slate-200"
              )}
            >
              {item.title}
            </NavLink>
          ))}
        </div>
      )}
    </div>
  );
}

function WarehouseMenu({ closeSidebar }: { closeSidebar: () => void; key?: React.Key }) {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const isWarehousesActive = location.pathname.startsWith('/warehouses');

  const handleClick = () => {
    setIsOpen(!isOpen);
    navigate('/warehouses');
  };

  return (
    <div className="mb-1">
      <button 
        onClick={handleClick}
        className={cn(
          "w-full flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-md transition-colors mb-1",
          isWarehousesActive && !isOpen ? "bg-blue-600 text-white shadow-sm" : "text-slate-600 hover:bg-slate-200 hover:text-slate-900",
          isOpen && "bg-slate-200/80 text-slate-900"
        )}
      >
        <Package className="h-5 w-5 shrink-0 opacity-80" />
        <span className="flex-1 text-right">المخازن</span>
        {isOpen ? <ChevronDown className="h-4 w-4 shrink-0 opacity-70" /> : <ChevronRight className="h-4 w-4 shrink-0 opacity-70" />}
      </button>
      
      {isOpen && (
        <div className="space-y-1 bg-slate-50 border border-slate-200 p-2 rounded-lg mb-2 shadow-inner">
          <NavLink
            to="/warehouses"
            end
            onClick={closeSidebar}
            className={({ isActive }) => cn(
              "block px-3 py-1.5 text-xs font-medium rounded-md transition-colors leading-tight mb-2 border-b border-slate-200 pb-2",
              isActive ? "bg-blue-600 text-white shadow-sm" : "text-slate-700 hover:text-slate-900 font-bold"
            )}
          >
            لوحة تحكم المخازن
          </NavLink>
          {warehouseMenuGroups.map((group, idx) => (
            <CollapsibleMenuGroup key={idx} group={group} closeSidebar={closeSidebar} />
          ))}
        </div>
      )}
    </div>
  );
}

function SalesMenu({ closeSidebar }: { closeSidebar: () => void; key?: React.Key }) {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const isSalesActive = location.pathname.startsWith('/sales');

  const handleClick = () => {
    setIsOpen(!isOpen);
    navigate('/sales');
  };

  return (
    <div className="mb-1">
      <button 
        onClick={handleClick}
        className={cn(
          "w-full flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-md transition-colors mb-1",
          isSalesActive && !isOpen ? "bg-blue-600 text-white shadow-sm" : "text-slate-600 hover:bg-slate-200 hover:text-slate-900",
          isOpen && "bg-slate-200/80 text-slate-900"
        )}
      >
        <ShoppingCart className="h-5 w-5 shrink-0 opacity-80" />
        <span className="flex-1 text-right">المبيعات</span>
        {isOpen ? <ChevronDown className="h-4 w-4 shrink-0 opacity-70" /> : <ChevronRight className="h-4 w-4 shrink-0 opacity-70" />}
      </button>
      
      {isOpen && (
        <div className="space-y-1 bg-slate-50 border border-slate-200 p-2 rounded-lg mb-2 shadow-inner">
          <NavLink
            to="/sales"
            end
            onClick={closeSidebar}
            className={({ isActive }) => cn(
              "block px-3 py-1.5 text-xs font-medium rounded-md transition-colors leading-tight mb-2 border-b border-slate-200 pb-2",
              isActive ? "bg-blue-600 text-white shadow-sm" : "text-slate-700 hover:text-slate-900 font-bold"
            )}
          >
            لوحة تحكم وفواتير المبيعات
          </NavLink>
          {salesMenuGroups.map((group, idx) => (
            <CollapsibleMenuGroup key={idx} group={group} closeSidebar={closeSidebar} basePath="/sales" />
          ))}
        </div>
      )}
    </div>
  );
}

function PurchasesMenu({ closeSidebar }: { closeSidebar: () => void; key?: React.Key }) {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const isPurchasesActive = location.pathname.startsWith('/purchases');

  const handleClick = () => {
    setIsOpen(!isOpen);
    navigate('/purchases');
  };

  return (
    <div className="mb-1">
      <button 
        onClick={handleClick}
        className={cn(
          "w-full flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-md transition-colors mb-1",
          isPurchasesActive && !isOpen ? "bg-blue-600 text-white shadow-sm" : "text-slate-600 hover:bg-slate-200 hover:text-slate-900",
          isOpen && "bg-slate-200/80 text-slate-900"
        )}
      >
        <Store className="h-5 w-5 shrink-0 opacity-80" />
        <span className="flex-1 text-right">المشتريات</span>
        {isOpen ? <ChevronDown className="h-4 w-4 shrink-0 opacity-70" /> : <ChevronRight className="h-4 w-4 shrink-0 opacity-70" />}
      </button>
      
      {isOpen && (
        <div className="space-y-1 bg-slate-50 border border-slate-200 p-2 rounded-lg mb-2 shadow-inner">
          <NavLink
            to="/purchases"
            end
            onClick={closeSidebar}
            className={({ isActive }) => cn(
              "block px-3 py-1.5 text-xs font-medium rounded-md transition-colors leading-tight mb-2 border-b border-slate-200 pb-2",
              isActive ? "bg-blue-600 text-white shadow-sm" : "text-slate-700 hover:text-slate-900 font-bold"
            )}
          >
            لوحة تحكم وقسم المشتريات
          </NavLink>
          {purchasesMenuGroups.map((group, idx) => (
            <CollapsibleMenuGroup key={idx} group={group} closeSidebar={closeSidebar} basePath="/purchases" />
          ))}
        </div>
      )}
    </div>
  );
}

function AccountingMenu({ closeSidebar }: { closeSidebar: () => void; key?: React.Key }) {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const isAccountingActive = location.pathname.startsWith('/accounting');

  const handleClick = () => {
    setIsOpen(!isOpen);
    navigate('/accounting');
  };

  return (
    <div className="mb-1">
      <button 
        onClick={handleClick}
        className={cn(
          "w-full flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-md transition-colors mb-1",
          isAccountingActive && !isOpen ? "bg-blue-600 text-white shadow-sm" : "text-slate-600 hover:bg-slate-200 hover:text-slate-900",
          isOpen && "bg-slate-200/80 text-slate-900"
        )}
      >
        <Wallet className="h-5 w-5 shrink-0 opacity-80" />
        <span className="flex-1 text-right">الحسابات والمالية</span>
        {isOpen ? <ChevronDown className="h-4 w-4 shrink-0 opacity-70" /> : <ChevronRight className="h-4 w-4 shrink-0 opacity-70" />}
      </button>
      
      {isOpen && (
        <div className="space-y-1 bg-slate-50 border border-slate-200 p-2 rounded-lg mb-2 shadow-inner">
          <NavLink
            to="/accounting"
            end
            onClick={closeSidebar}
            className={({ isActive }) => cn(
              "block px-3 py-1.5 text-xs font-semibold rounded-md transition-colors leading-tight mb-2 border-b border-slate-200 pb-2",
              isActive ? "bg-blue-600 text-white shadow-sm" : "text-slate-700 hover:text-slate-900 font-bold"
            )}
          >
            لوحة تحكم الحسابات العامة
          </NavLink>
          {accountingMenuGroups.map((group, idx) => (
            <CollapsibleMenuGroup key={idx} group={group} closeSidebar={closeSidebar} basePath="/accounting" />
          ))}
        </div>
      )}
    </div>
  );
}

const hrMenuGroups = [
  {
    title: '📊 بيانات أساسية وضبط',
    items: [
      { path: '', title: 'لوحة تحكم HR' },
      { path: 'employees', title: 'إدارة الموظفين' },
      { path: 'structure', title: 'الهيكل التنظيمي' }
    ]
  },
  {
    title: '⏰ الدوام والعمليات',
    items: [
      { path: 'attendance', title: 'الحضور والانصراف' },
      { path: 'leaves', title: 'إدارة الإجازات' },
      { path: 'loans', title: 'السلف والقروض' },
      { path: 'adjustments', title: 'الجزاءات والمكافآت' }
    ]
  },
  {
    title: '💰 مسير الرواتب والمالية',
    items: [
      { path: 'payroll', title: 'مسير الرواتب' },
      { path: 'reports', title: 'تقارير الموارد البشرية' }
    ]
  }
];

function HrMenu({ closeSidebar }: { closeSidebar: () => void; key?: React.Key }) {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const isHrActive = location.pathname.startsWith('/hr');

  return (
    <div className="mb-1">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "w-full flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-md transition-colors mb-1",
          isHrActive && !isOpen ? "bg-blue-600 text-white shadow-sm" : "text-slate-600 hover:bg-slate-200 hover:text-slate-900",
          isOpen && "bg-slate-200/80 text-slate-900"
        )}
      >
        <Users className="h-5 w-5 shrink-0 opacity-80" />
        <span className="flex-1 text-right">الموارد البشرية والرواتب</span>
        {isOpen ? <ChevronDown className="h-4 w-4 shrink-0 opacity-70" /> : <ChevronRight className="h-4 w-4 shrink-0 opacity-70" />}
      </button>
      
      {isOpen && (
        <div className="space-y-1 bg-slate-50 border border-slate-200 p-2 rounded-lg mb-2 shadow-inner">
          {hrMenuGroups.map((group, idx) => (
            <CollapsibleMenuGroup key={idx} group={group} closeSidebar={closeSidebar} basePath="/hr" />
          ))}
        </div>
      )}
    </div>
  );
}

function PosMenu({ closeSidebar }: { closeSidebar: () => void; key?: React.Key }) {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const isPosActive = location.pathname.startsWith('/pos');

  const handleClick = () => {
    setIsOpen(!isOpen);
    navigate('/pos/terminal');
  };

  return (
    <div className="mb-1">
      <button 
        onClick={handleClick}
        className={cn(
          "w-full flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-md transition-colors mb-1",
          isPosActive && !isOpen ? "bg-blue-600 text-white shadow-sm" : "text-slate-600 hover:bg-slate-200 hover:text-slate-900",
          isOpen && "bg-slate-200/80 text-slate-900"
        )}
      >
        <Calculator className="h-5 w-5 shrink-0 opacity-80" />
        <span className="flex-1 text-right">نقاط البيع</span>
        {isOpen ? <ChevronDown className="h-4 w-4 shrink-0 opacity-70" /> : <ChevronRight className="h-4 w-4 shrink-0 opacity-70" />}
      </button>
      
      {isOpen && (
        <div className="space-y-1 bg-slate-50 border border-slate-200 p-2 rounded-lg mb-2 shadow-inner">
          <NavLink
            to="/pos/terminal"
            end
            onClick={closeSidebar}
            className={({ isActive }) => cn(
              "block px-3 py-1.5 text-xs font-semibold rounded-md transition-colors leading-tight mb-2 border-b border-slate-200 pb-2",
              isActive ? "bg-blue-600 text-white shadow-sm" : "text-slate-700 hover:text-slate-900 font-bold"
            )}
          >
            لوحة تحكم شاشة البيع
          </NavLink>
          {posMenuGroups.map((group, idx) => (
            <CollapsibleMenuGroup key={idx} group={group} closeSidebar={closeSidebar} basePath="/pos" />
          ))}
        </div>
      )}
    </div>
  );
}

const settingsMenuLinks = [
  { path: '/settings/sections', title: 'إعدادات الأقسام' },
  { path: '/settings/print', title: 'تصميم الطباعة' },
  { path: '/settings/defaults', title: 'القيم الافتراضية' },
  { path: '/settings/auto-reports', title: 'التقارير الآلية' },
  { path: '/settings/email', title: 'البريد للإشعارات' },
  { path: '/settings/sms', title: 'الرسائل النصية' },
  { path: '/settings/tafqeet', title: 'تفقيط' },
  { path: '/settings/modules', title: 'تفعيل الاقسام' },
  { path: '/settings/users', title: 'إدارة المستخدمين وضبط الحسابات' }
];

function SettingsMenu({ closeSidebar }: { closeSidebar: () => void }) {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const isSettingsActive = location.pathname.startsWith('/settings');

  return (
    <div className="mt-6 mb-1">
      <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 px-2 mt-4">إعدادات النظام</div>
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "w-full flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-md transition-colors mb-1",
          isSettingsActive && !isOpen ? "bg-blue-600 text-white shadow-sm" : "text-slate-600 hover:bg-slate-200 hover:text-slate-900",
          isOpen && "bg-slate-200/80 text-slate-900"
        )}
      >
        <Settings className="h-5 w-5 shrink-0 opacity-80" />
        <span className="flex-1 text-right">الإعدادات</span>
        {isOpen ? <ChevronDown className="h-4 w-4 shrink-0 opacity-70" /> : <ChevronRight className="h-4 w-4 shrink-0 opacity-70" />}
      </button>
      
      {isOpen && (
        <div className="space-y-1 bg-slate-50 border border-slate-200 p-2 rounded-lg mb-2 shadow-inner">
          {settingsMenuLinks.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={closeSidebar}
              className={({ isActive }) => cn(
                "block px-3 py-2 text-xs font-medium rounded-md transition-colors leading-tight",
                isActive ? "bg-blue-600 text-white shadow-sm" : "text-slate-600 hover:text-slate-900 hover:bg-slate-200"
              )}
            >
              {item.title}
            </NavLink>
          ))}
        </div>
      )}
    </div>
  );
}

export function Layout() {
  const { t, lang, toggleLang, dir } = useLanguage();
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();
  const { items, customers, suppliers, stores, salesInvoices, transfers, currencySymbol, currencyCode } = useErp();
  const [globalQuery, setGlobalQuery] = useState('');
  const [showResults, setShowResults] = useState(false);
  const resultsRef = useRef<HTMLDivElement>(null);

  const [sectionsList, setSectionsList] = useState(() => {
    const saved = localStorage.getItem('system_sections');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      } catch (e) {}
    }
    return [
      { id: 1, name: 'المخازن', status: true, order: 1, icon: '📦', key: 'warehouses' },
      { id: 2, name: 'المبيعات', status: true, order: 2, icon: '💰', key: 'sales' },
      { id: 3, name: 'المشتريات', status: true, order: 3, icon: '🛒', key: 'purchases' },
      { id: 4, name: 'الحسابات', status: true, order: 4, icon: '🏦', key: 'accounting' },
      { id: 5, name: 'الموارد البشرية', status: false, order: 5, icon: '👥', key: 'hr' },
      { id: 6, name: 'نقاط البيع', status: true, order: 6, icon: '⚡', key: 'pos' },
    ];
  });

  useEffect(() => {
    const handleSync = () => {
      const saved = localStorage.getItem('system_sections');
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed)) setSectionsList(parsed);
        } catch (e) {}
      }
    };
    window.addEventListener('erp-sync', handleSync);
    return () => window.removeEventListener('erp-sync', handleSync);
  }, []);

  const isCrmActive = useMemo(() => {
    const saved = localStorage.getItem('system_modules');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        const crmMod = parsed.find((m: any) => m.key === 'crm');
        if (crmMod) return crmMod.active;
      } catch (e) {}
    }
    return true;
  }, [sectionsList]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (resultsRef.current && !resultsRef.current.contains(event.target as Node)) {
        setShowResults(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const searchResults = useMemo(() => {
    if (!globalQuery.trim()) return null;
    const q = globalQuery.toLowerCase().trim();
    const isWildcard = q === '*';

    const match = (str: string) => {
      if (isWildcard) return true;
      if (!str) return false;
      return str.toLowerCase().includes(q);
    };

    return {
      items: items.filter(i => match(i.code) || match(i.name) || match(i.category) || match(i.barcode)),
      customers: customers.filter(c => match(c.code) || match(c.name) || match(c.phone) || match(c.email)),
      suppliers: suppliers.filter(s => match(s.code) || match(s.name) || match(s.phone) || match(s.email)),
      warehouses: stores.filter(w => match(w.code) || match(w.name) || match(w.manager)),
      sales: salesInvoices.filter(s => match(s.number) || match(s.customerName)),
      transfers: transfers.filter(t => match(t.code) || match(t.notes || ''))
    };
  }, [globalQuery, items, customers, suppliers, stores, salesInvoices, transfers]);

  const hasAnyResults = useMemo(() => {
    if (!searchResults) return false;
    return (
      searchResults.items.length > 0 ||
      searchResults.customers.length > 0 ||
      searchResults.suppliers.length > 0 ||
      searchResults.warehouses.length > 0 ||
      searchResults.sales.length > 0 ||
      searchResults.transfers.length > 0
    );
  }, [searchResults]);

  const navItems = [
    { icon: LayoutDashboard, label: t('dashboard'), path: '/' },
    { icon: Calculator, label: t('pos'), path: '/pos' },
    { icon: ShoppingCart, label: t('sales'), path: '/sales' },
    { icon: Store, label: t('purchases'), path: '/purchases' },
    { icon: Users, label: t('customers'), path: '/customers' },
    { icon: Wallet, label: t('accounting'), path: '/accounting' },
    { icon: FileText, label: t('reports'), path: '/reports' },
    { icon: Settings, label: t('settings'), path: '/settings' },
  ];

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden text-slate-800" dir={dir}>
      {/* Sidebar Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 z-20 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside 
        className={cn(
          "fixed inset-y-0 z-30 flex w-64 flex-col bg-[#f8f9fa] border-x border-slate-200 text-slate-800 transition-transform duration-300 ease-in-out lg:static lg:translate-x-0 print:hidden",
          sidebarOpen ? "translate-x-0" : dir === 'rtl' ? "translate-x-full" : "-translate-x-full",
          dir === 'rtl' ? "right-0" : "left-0"
        )}
      >
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-slate-200 px-6 bg-[#f8f9fa]">
          <h1 className="text-2xl font-bold tracking-tight text-slate-800 flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded bg-blue-600 text-white shadow-sm">
               N
            </span>
            <span className="text-blue-500">NEZAM</span> <span className="text-slate-600">Pro</span>
          </h1>
          <button 
            className="lg:hidden text-slate-400 hover:text-slate-600"
            onClick={() => setSidebarOpen(false)}
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-4 py-6 scrollbar-thin scrollbar-thumb-slate-300">
          {user?.role === 'cashier' ? (
            <>
              <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-4 px-2">شاشة الكاشير المعتمدة</div>
              
              <NavLink
                to="/pos"
                className={({ isActive }) => cn(
                  "flex items-center gap-3 rounded-md px-3 py-3 text-sm font-semibold transition-all duration-200 mb-2 bg-indigo-50 border border-indigo-200/60 text-indigo-700 shadow-sm"
                )}
                onClick={() => setSidebarOpen(false)}
              >
                <Calculator className="h-5 w-5 shrink-0 text-indigo-600" />
                <span>نقاط البيع والمبيعات المباشرة</span>
              </NavLink>
            </>
          ) : (
            <>
              <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-4 px-2">الرئيسية</div>
              
              <NavLink
                to="/"
                className={({ isActive }) => cn(
                  "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-all duration-200 mb-1",
                  isActive ? "bg-blue-600 text-white shadow-sm" : "text-slate-600 hover:bg-slate-200 hover:text-slate-900"
                )}
                onClick={() => setSidebarOpen(false)}
              >
                <LayoutDashboard className={cn("h-5 w-5 shrink-0 transition-colors", "opacity-80")} />
                {t('dashboard')}
              </NavLink>

              {[...sectionsList]
                .filter(s => s.status)
                .sort((a, b) => (a.order || 0) - (b.order || 0))
                .map(sec => {
                  if (sec.key === 'warehouses') return <WarehouseMenu key={sec.key} closeSidebar={() => setSidebarOpen(false)} />;
                  if (sec.key === 'sales') return <SalesMenu key={sec.key} closeSidebar={() => setSidebarOpen(false)} />;
                  if (sec.key === 'purchases') return <PurchasesMenu key={sec.key} closeSidebar={() => setSidebarOpen(false)} />;
                  if (sec.key === 'accounting') return <AccountingMenu key={sec.key} closeSidebar={() => setSidebarOpen(false)} />;
                  if (sec.key === 'hr') return <HrMenu key={sec.key} closeSidebar={() => setSidebarOpen(false)} />;
                  if (sec.key === 'pos') return <PosMenu key={sec.key} closeSidebar={() => setSidebarOpen(false)} />;
                  return null;
                })}

              {navItems.slice(4, 7)
                .filter(item => item.path !== '/accounting')
                .filter(item => item.path !== '/customers' || isCrmActive)
                .map((item) => (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    className={({ isActive }) => cn(
                      "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-all duration-200 mb-1",
                      isActive 
                        ? "bg-blue-600 text-white shadow-sm" 
                        : "text-slate-600 hover:bg-slate-200 hover:text-slate-900"
                    )}
                    onClick={() => setSidebarOpen(false)}
                  >
                    <item.icon className={cn("h-5 w-5 shrink-0 transition-colors", "opacity-80")} />
                    {item.label}
                  </NavLink>
                ))}
              
              <SettingsMenu closeSidebar={() => setSidebarOpen(false)} />
            </>
          )}
        </nav>

        <div className="border-t border-slate-200 p-4 bg-slate-50 space-y-3">
          <div className="flex items-center gap-3 p-2">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-600 font-extrabold text-white shadow-inner uppercase">
              {user?.username.slice(0, 2) || 'AD'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-slate-800 truncate">{user?.name || t('admin')}</p>
              <p className="text-xs text-slate-500 truncate font-mono">{user?.email || 'admin@demo.com'}</p>
            </div>
          </div>
          <button
            onClick={() => {
              logout();
              navigate('/login');
            }}
            className="w-full bg-slate-200 hover:bg-slate-300 active:scale-95 text-slate-700 rounded-lg py-2 text-xs font-bold transition flex justify-center items-center gap-1.5 border border-slate-300 cursor-pointer"
          >
            <LogOut className="h-4 w-4 text-slate-600 shrink-0" />
            <span>{lang === 'ar' ? 'تسجيل الخروج الموحد' : 'Logout Security'}</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex flex-1 flex-col overflow-hidden relative z-10 w-full">
        {/* Header */}
        <header className="flex h-16 shrink-0 items-center justify-between shadow-sm px-8 z-10 print:hidden" style={{ backgroundColor: '#1a3a5c' }}>
          <div className="flex items-center gap-4">
            <button 
              className="lg:hidden p-2 -ml-2 text-slate-300 hover:bg-white/10 rounded-md transition-colors"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu className="h-6 w-6" />
            </button>
            {user?.role !== 'cashier' && (
              <div className="hidden lg:flex relative" ref={resultsRef}>
                <input 
                  type="text" 
                  placeholder={lang === 'ar' ? 'البحث الشامل في النظام... (مثال: 1001 أو لابتوب)' : 'Global search... (e.g. 1001 or Laptop)'}
                  value={globalQuery}
                  onChange={(e) => {
                    setGlobalQuery(e.target.value);
                    setShowResults(true);
                  }}
                  onFocus={() => setShowResults(true)}
                  className={cn(
                    "w-96 bg-white/10 border-none rounded-lg text-sm px-4 py-2 focus:ring-2 focus:ring-blue-400 focus:bg-white focus:text-slate-900 text-white placeholder-slate-300 transition-all outline-none",
                    dir === 'rtl' ? "pr-10 text-right" : "pl-10 text-left"
                  )}
                />
                <Search className={cn("absolute top-1/2 -translate-y-1/2 h-4 w-4 text-slate-300 pointer-events-none", dir === 'rtl' ? "right-3" : "left-3")} />
                
                {/* Dropdown Results */}
                {showResults && globalQuery && (
                  <div className={cn(
                    "absolute top-full mt-2 w-[480px] bg-white border border-slate-200 rounded-xl shadow-xl z-50 max-h-[400px] overflow-y-auto text-slate-700 p-2 space-y-3",
                    dir === 'rtl' ? "right-0 text-right" : "left-0 text-left"
                  )}>
                    {!hasAnyResults ? (
                      <div className="p-4 text-center text-sm text-slate-400 font-medium">
                        {lang === 'ar' ? 'لا توجد نتائج مطابقة لمصطلح البحث' : 'No matching results found.'}
                      </div>
                    ) : (
                      <>
                        {/* Items */}
                        {searchResults && searchResults.items.length > 0 && (
                          <div>
                            <p className="text-[10px] font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded uppercase tracking-wider mb-1">
                              {lang === 'ar' ? 'الأصناف والمخزون' : 'Items & Stock'}
                            </p>
                            <div className="space-y-1">
                              {(globalQuery.trim() === '*' ? searchResults.items : searchResults.items.slice(0, 3)).map(i => (
                                <div
                                  key={i.id}
                                  onClick={() => {
                                    navigate('/warehouses/items');
                                    setGlobalQuery('');
                                    setShowResults(false);
                                  }}
                                  className="flex justify-between items-center p-2 rounded-lg hover:bg-slate-50 cursor-pointer text-xs"
                                >
                                  <div>
                                    <span className="font-semibold text-slate-800">{i.name}</span>
                                    <span className="text-slate-400 font-mono block text-[10px]">{i.code}</span>
                                  </div>
                                  <span className="bg-blue-100 text-blue-800 font-bold px-1.5 py-0.5 rounded text-[10px]">
                                    {i.balance}
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Customers */}
                        {searchResults && searchResults.customers.length > 0 && (
                          <div>
                            <p className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded uppercase tracking-wider mb-1">
                              {lang === 'ar' ? 'العملاء' : 'Customers'}
                            </p>
                            <div className="space-y-1">
                              {(globalQuery.trim() === '*' ? searchResults.customers : searchResults.customers.slice(0, 3)).map(c => (
                                <div
                                  key={c.id}
                                  onClick={() => {
                                    navigate('/customers');
                                    setGlobalQuery('');
                                    setShowResults(false);
                                  }}
                                  className="p-2 rounded-lg hover:bg-slate-50 cursor-pointer text-xs flex justify-between items-center bg-transparent border-none w-full"
                                >
                                  <div>
                                    <span className="font-semibold text-slate-800">{c.name}</span>
                                    <span className="text-slate-400 text-[10px] font-mono block">{c.code}</span>
                                  </div>
                                  <span className="text-[10px] text-slate-500">{c.phone}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Suppliers */}
                        {searchResults && searchResults.suppliers.length > 0 && (
                          <div>
                            <p className="text-[10px] font-bold text-purple-600 bg-purple-50 px-2 py-1 rounded uppercase tracking-wider mb-1">
                              {lang === 'ar' ? 'الموردين' : 'Suppliers'}
                            </p>
                            <div className="space-y-1">
                              {(globalQuery.trim() === '*' ? searchResults.suppliers : searchResults.suppliers.slice(0, 3)).map(s => (
                                <div
                                  key={s.id}
                                  onClick={() => {
                                    navigate('/suppliers');
                                    setGlobalQuery('');
                                    setShowResults(false);
                                  }}
                                  className="p-2 rounded-lg hover:bg-slate-50 cursor-pointer text-xs flex justify-between items-center bg-transparent border-none w-full"
                                >
                                  <div>
                                    <span className="font-semibold text-slate-800">{s.name}</span>
                                    <span className="text-slate-400 text-[10px] font-mono block">{s.code}</span>
                                  </div>
                                  <span className="text-[10px] text-slate-500">{s.phone}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Warehouses */}
                        {searchResults && searchResults.warehouses.length > 0 && (
                          <div>
                            <p className="text-[10px] font-bold text-orange-600 bg-orange-50 px-2 py-1 rounded uppercase tracking-wider mb-1">
                              {lang === 'ar' ? 'المخازن' : 'Warehouses'}
                            </p>
                            <div className="space-y-1">
                              {(globalQuery.trim() === '*' ? searchResults.warehouses : searchResults.warehouses.slice(0, 3)).map(w => (
                                <div
                                  key={w.id}
                                  onClick={() => {
                                    navigate(`/warehouses/stores/${w.id}`);
                                    setGlobalQuery('');
                                    setShowResults(false);
                                  }}
                                  className="p-2 rounded-lg hover:bg-slate-50 cursor-pointer text-xs flex justify-between items-center bg-transparent border-none w-full"
                                >
                                  <div>
                                    <span className="font-semibold text-slate-800">{w.name}</span>
                                    <span className="text-slate-400 text-[10px] font-mono block">{w.code}</span>
                                  </div>
                                  <span className="text-[10px] text-slate-500">{w.manager}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Sales Invoices */}
                        {searchResults && searchResults.sales.length > 0 && (
                          <div>
                            <p className="text-[10px] font-bold text-amber-600 bg-amber-50 px-2 py-1 rounded uppercase tracking-wider mb-1">
                              {lang === 'ar' ? 'فواتير المبيعات' : 'Sales Invoices'}
                            </p>
                            <div className="space-y-1">
                              {(globalQuery.trim() === '*' ? searchResults.sales : searchResults.sales.slice(0, 3)).map(s => (
                                <div
                                  key={s.id}
                                  onClick={() => {
                                    navigate('/sales');
                                    setGlobalQuery('');
                                    setShowResults(false);
                                  }}
                                  className="p-2 rounded-lg hover:bg-slate-50 cursor-pointer text-xs flex justify-between items-center bg-transparent border-none w-full"
                                >
                                  <div>
                                    <span className="font-semibold text-slate-800">{s.number}</span>
                                    <span className="text-slate-400 text-[10px] block">{s.customerName}</span>
                                  </div>
                                  <span className="text-[10px] font-bold text-blue-600">{s.total} {currencySymbol}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Transfers */}
                        {searchResults && searchResults.transfers.length > 0 && (
                          <div>
                            <p className="text-[10px] font-bold text-rose-600 bg-rose-50 px-2 py-1 rounded uppercase tracking-wider mb-1">
                              {lang === 'ar' ? 'أوامر تحويل المخزون' : 'Stock Transfers'}
                            </p>
                            <div className="space-y-1">
                              {(globalQuery.trim() === '*' ? searchResults.transfers : searchResults.transfers.slice(0, 3)).map(t => (
                                <div
                                  key={t.id}
                                  onClick={() => {
                                    navigate('/warehouses/transfer');
                                    setGlobalQuery('');
                                    setShowResults(false);
                                  }}
                                  className="p-2 rounded-lg hover:bg-slate-50 cursor-pointer text-xs flex justify-between items-center bg-transparent border-none w-full"
                                >
                                  <div>
                                    <span className="font-semibold text-slate-800">{t.code}</span>
                                    <span className="text-slate-400 text-[10px] block truncate max-w-[200px]">{t.notes}</span>
                                  </div>
                                  <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${t.status === 'Posted' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                                    {t.status}
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="flex items-center gap-4">
            <button 
              onClick={toggleLang}
              className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-bold text-white hover:bg-white/10 transition-colors border border-white/20"
            >
              <span className="hidden sm:inline">{lang === 'ar' ? 'EN' : 'AR'}</span>
            </button>
            <button className="relative p-2 text-slate-300 hover:bg-white/10 rounded-full transition-colors">
              <Bell className="h-5 w-5 text-white" />
              <span className="absolute top-2 right-2 h-2.5 w-2.5 rounded-full bg-red-500 border-2 border-[#1a3a5c]"></span>
            </button>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto overflow-hidden p-8">
          <div className="mx-auto max-w-7xl h-full">
            <Outlet />
          </div>
        </main>

        {/* Status Bar */}
        <footer className="h-8 bg-white border-t border-slate-200 flex items-center justify-between px-8 text-[10px] text-slate-400 shrink-0 uppercase tracking-tighter font-bold z-10 relative print:hidden">
          <div className="flex gap-4">
            <div className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-green-500"></span> {lang === 'ar' ? 'الخادم متصل' : 'Server Connected'}</div>
            <div>{lang === 'ar' ? 'قاعدة البيانات: محلي' : 'Database: Local'}</div>
            <div>{lang === 'ar' ? 'الإصدار: 2.1.0-PRO' : 'Version: 2.1.0-PRO'}</div>
          </div>
          <div className="flex gap-4">
            <div>{lang === 'ar' ? 'الدعم الفني: 92000XXXX' : 'Support: 92000XXXX'}</div>
          </div>
        </footer>
      </div>
    </div>
  );
}
