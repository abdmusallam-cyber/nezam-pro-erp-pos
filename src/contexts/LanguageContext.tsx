import React, { createContext, useContext, useState, useEffect } from 'react';

type Language = 'ar' | 'en';

interface Translations {
  [key: string]: { ar: string; en: string };
}

const translations: Translations = {
  // Navigation
  dashboard: { ar: 'لوحة التحكم', en: 'Dashboard' },
  sales: { ar: 'المبيعات', en: 'Sales' },
  purchases: { ar: 'المشتريات', en: 'Purchases' },
  inventory: { ar: 'المخزون', en: 'Inventory' },
  pos: { ar: 'نقاط البيع', en: 'POS Systems' },
  customers: { ar: 'العملاء', en: 'Customers' },
  suppliers: { ar: 'الموردين', en: 'Suppliers' },
  accounting: { ar: 'الحسابات', en: 'Accounting' },
  reports: { ar: 'التقارير', en: 'Reports' },
  settings: { ar: 'الإعدادات', en: 'Settings' },
  logout: { ar: 'تسجيل الخروج', en: 'Logout' },

  // Dashboard
  totalRevenue: { ar: 'إجمالي الإيرادات', en: 'Total Revenue' },
  totalExpenses: { ar: 'إجمالي المصروفات', en: 'Total Expenses' },
  netProfit: { ar: 'صافي الربح', en: 'Net Profit' },
  invoicesToday: { ar: 'فواتير اليوم', en: 'Invoices Today' },
  revenueVsExpenses: { ar: 'الإيرادات مقابل المصروفات', en: 'Revenue vs Expenses' },
  topProducts: { ar: 'أكثر المنتجات مبيعاً', en: 'Top Products' },
  recentTransactions: { ar: 'أحدث المعاملات', en: 'Recent Transactions' },
  quickActions: { ar: 'إجراءات سريعة', en: 'Quick Actions' },
  newInvoice: { ar: 'فاتورة جديدة', en: 'New Invoice' },
  newPurchase: { ar: 'مشتريات جديدة', en: 'New Purchase' },
  newCustomer: { ar: 'عميل جديد', en: 'New Customer' },
  newProduct: { ar: 'منتج جديد', en: 'New Product' },
  
  // General
  search: { ar: 'بحث...', en: 'Search...' },
  save: { ar: 'حفظ', en: 'Save' },
  cancel: { ar: 'إلغاء', en: 'Cancel' },
  print: { ar: 'طباعة', en: 'Print' },
  date: { ar: 'التاريخ', en: 'Date' },
  amount: { ar: 'المبلغ', en: 'Amount' },
  status: { ar: 'الحالة', en: 'Status' },
  reference: { ar: 'المرجع', en: 'Reference' },
  
  // Roles / Users
  admin: { ar: 'مدير النظام', en: 'Admin' },
  accountant: { ar: 'محاسب', en: 'Accountant' },
  cashier: { ar: 'كاشير', en: 'Cashier' },
};

interface LanguageContextType {
  lang: Language;
  toggleLang: () => void;
  t: (key: string) => string;
  dir: 'rtl' | 'ltr';
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLang] = useState<Language>('ar');

  useEffect(() => {
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
  }, [lang]);

  const toggleLang = () => setLang((prev) => (prev === 'ar' ? 'en' : 'ar'));

  const t = (key: string) => {
    return translations[key]?.[lang] || key;
  };

  return (
    <LanguageContext.Provider value={{ lang, toggleLang, t, dir: lang === 'ar' ? 'rtl' : 'ltr' }}>
      {children}
    </LanguageContext.Provider>
  );
}

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) throw new Error('useLanguage must be used within LanguageProvider');
  return context;
};
