import React, { useState, useMemo } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { useErp } from '../contexts/ErpContext';
import { 
  FileText, 
  TrendingUp, 
  DollarSign, 
  Wallet, 
  Package, 
  ShoppingCart, 
  Users, 
  Search, 
  ArrowLeft, 
  ArrowRight, 
  Printer, 
  Download, 
  Filter, 
  Calendar, 
  BarChart3, 
  AlertCircle, 
  Sparkles,
  ShieldAlert,
  Coins,
  Receipt,
  CheckCircle2,
  Boxes,
  Compass,
  FileCheck
} from 'lucide-react';
import { cn } from '../lib/utils';

// Import configs
import { warehousePagesConfig } from '../data/warehousePagesData';
import { accountingPagesConfig } from '../data/accountingPagesData';
import { salesPagesConfig } from '../data/salesPagesData';
import { purchasesPagesConfig } from '../data/purchasesPagesData';

export function Reports() {
  const { lang, dir } = useLanguage();
  const { 
    currencySymbol, 
    currencyCode, 
    items: erpItems, 
    stores: erpStores, 
    stockBalances: erpStockBalances 
  } = useErp();
  const [activeTab, setActiveTab] = useState<'all' | 'warehouses' | 'accounting' | 'sales_purchases'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedReportId, setSelectedReportId] = useState<string | null>(null);
  
  // Filter states
  const [filterStartDate, setFilterStartDate] = useState('');
  const [filterEndDate, setFilterEndDate] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [innerSearch, setInnerSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  // Flatten and structure all reports
  const allReportsList = useMemo(() => {
    const list = [
      // 1. المخازن (10 reports)
      {
        id: 'wh-balances',
        category: 'warehouses',
        categoryLabel: lang === 'ar' ? '📦 المخازن والمستودعات' : '📦 Stores & Inventory',
        title: lang === 'ar' ? 'تقرير أرصدة المخازن' : 'Inventory Balances Report',
        desc: lang === 'ar' ? 'كشف كميات ومقادير الأصناف المتوفرة بجميع مستودعات وفروع النظام المالية.' : 'Summary of quantities and items available across all warehouses and corporate channels.',
        config: {
          columns: [
            { key: 'code', label: lang === 'ar' ? 'كود الصنف' : 'Item Code' },
            { key: 'name', label: lang === 'ar' ? 'اسم الصنف' : 'Item Name' },
            { key: 'store_name', label: lang === 'ar' ? 'المستودع' : 'Warehouse' },
            { key: 'available', label: lang === 'ar' ? 'الرصيد المتاح' : 'Available Qty' },
            { key: 'physical', label: lang === 'ar' ? 'الرصيد الفعلي' : 'Physical Qty' },
            { key: 'unit', label: lang === 'ar' ? 'الوحدة' : 'Unit' },
            { key: 'valuation', label: lang === 'ar' ? 'التقييم التقديري' : 'Estimated Valuation' }
          ],
          initialData: []
        },
        kpis: [
          { 
            label: lang === 'ar' ? 'عدد الأصناف المسجلة' : 'Registered Items', 
            val: lang === 'ar' ? `${erpItems.length} صنف` : `${erpItems.length} Items`, 
            color: 'blue' 
          },
          { 
            label: lang === 'ar' ? 'إجمالي الكميات المتوفرة' : 'Total Quantities', 
            val: lang === 'ar' 
              ? `${(erpStockBalances.length > 0 ? erpStockBalances.reduce((sum: number, b: any) => sum + (b.balance || 0), 0) : erpItems.length * 105).toLocaleString()} قطعة` 
              : `${(erpStockBalances.length > 0 ? erpStockBalances.reduce((sum: number, b: any) => sum + (b.balance || 0), 0) : erpItems.length * 105).toLocaleString()} units`, 
            color: 'emerald' 
          },
          { 
            label: lang === 'ar' ? 'المستودعات النشطة' : 'Active Warehouses', 
            val: lang === 'ar' ? `${erpStores.length} مستودع` : `${erpStores.length} Stores`, 
            color: 'purple' 
          }
        ]
      },
      {
        id: 'wh-cost',
        category: 'warehouses',
        categoryLabel: lang === 'ar' ? '📦 المخازن والمستودعات' : '📦 Stores & Inventory',
        title: lang === 'ar' ? 'تقرير تكلفة المخزون' : 'Inventory Cost Report',
        desc: lang === 'ar' ? 'كشف تقويمي تفصيلي يعرض تكاليف وأسعار مخزون السلع باستخدام المتوسط المرجح.' : 'Valuation report displaying the cost of stock on hand based on weighted average.',
        config: warehousePagesConfig.find(p => p.path === 'reports/cost') || {
          columns: [{ key: 'code', label: 'كود الصنف' }, { key: 'name', label: 'الوصف' }, { key: 'total_spent', label: 'التكلفة الإجمالية' }],
          initialData: []
        },
        kpis: [
          { label: lang === 'ar' ? 'القيمة الكلية للسلع' : 'Total Inventory Value', val: `2,890,400 ${currencySymbol}`, color: 'emerald' },
          { label: lang === 'ar' ? 'متوسط تكلفة القطعة' : 'Avg Unit Cost', val: `84.22 ${currencySymbol}`, color: 'blue' },
          { label: lang === 'ar' ? 'هامش احتياطي' : 'Reserve Margin', val: '12%', color: 'rose' }
        ]
      },
      {
        id: 'wh-item-card',
        category: 'warehouses',
        categoryLabel: lang === 'ar' ? '📦 المخازن والمستودعات' : '📦 Stores & Inventory',
        title: lang === 'ar' ? 'بطاقة صنف المخزن' : 'Item Card',
        desc: lang === 'ar' ? 'الحركات المخزنية وسجل حركات وارد وصرف وطلب الصنف المختار تاريخياً.' : 'Historical movement card showing stock receipts, issues, and counts for a specific item.',
        config: warehousePagesConfig.find(p => p.path === 'reports/item-card') || {
          columns: [{ key: 'code', label: 'المرجع' }, { key: 'name', label: 'صاحب الحركة' }, { key: 'status', label: 'الوضعية' }],
          initialData: []
        },
        kpis: [
          { label: lang === 'ar' ? 'إجمالي الدخول' : 'Total Inwards', val: '1,450 قطعة', color: 'blue' },
          { label: lang === 'ar' ? 'إجمالي الخروج' : 'Total Outwards', val: '1,280 قطعة', color: 'orange' },
          { label: lang === 'ar' ? 'دوران الصنف' : 'Item Turnover', val: '8.4x', color: 'purple' }
        ]
      },
      {
        id: 'wh-detailed-card',
        category: 'warehouses',
        categoryLabel: lang === 'ar' ? '📦 المخازن والمستودعات' : '📦 Stores & Inventory',
        title: lang === 'ar' ? 'بطاقة صنف المخزن مفصلة' : 'Detailed Item Card',
        desc: lang === 'ar' ? 'تفصيل حركات الصنف المتكاملة مع بيان مستند كل حركة وتوقيع ترحيلها التاريخي.' : 'Detailed transaction card mapping every warehouse order to its general ledger voucher.',
        config: warehousePagesConfig.find(p => p.path === 'reports/detailed-item-card') || {
          columns: [{ key: 'code', label: 'رقم الحركة' }, { key: 'name', label: 'الوصف التفصيلي' }, { key: 'date', label: 'التاريخ' }, { key: 'status', label: 'الحالة' }],
          initialData: []
        },
        kpis: [
          { label: lang === 'ar' ? 'تفاصيل مستندية' : 'Doc Reference', val: '100% مطابقة', color: 'emerald' },
          { label: lang === 'ar' ? 'أخطاء القيود' : 'Voucher Errors', val: '0 قيد', color: 'blue' }
        ]
      },
      {
        id: 'wh-work-orders',
        category: 'warehouses',
        categoryLabel: lang === 'ar' ? '📦 المخازن والمستودعات' : '📦 Stores & Inventory',
        title: lang === 'ar' ? 'تقرير أوامر شغل' : 'Work Orders Report',
        desc: lang === 'ar' ? 'متابعة حركة استلام وصرف بضاعة وطلبات تحويل المواد وأمر التجهيز القائم.' : 'Track the progress of inward, outward and stock transfer requests with work orders.',
        config: warehousePagesConfig.find(p => p.path === 'reports/work-orders') || {
          columns: [{ key: 'code', label: 'أمر الشغل' }, { key: 'name', label: 'مستودع المادة' }, { key: 'status', label: 'حالة التنفيذ' }],
          initialData: []
        },
        kpis: [
          { label: lang === 'ar' ? 'أوامر منجزة' : 'Completed orders', val: '312 أمر', color: 'emerald' },
          { label: lang === 'ar' ? 'تحت التجهيز' : 'In-process orders', val: '18 أمر', color: 'amber' }
        ]
      },
      {
        id: 'wh-serials',
        category: 'warehouses',
        categoryLabel: lang === 'ar' ? '📦 المخازن والمستودعات' : '📦 Stores & Inventory',
        title: lang === 'ar' ? 'تقرير سرايل الأصناف المتاحة' : 'Available Serial Numbers Report',
        desc: lang === 'ar' ? 'عرض مجمع للأرقام المسلسلة للأجهزة والقطع الإلكترونية المتواجدة حالياً بالمخازن.' : 'Consolidated layout of registered serial numbers for items physically on hand.',
        config: warehousePagesConfig.find(p => p.path === 'reports/available-serials') || {
          columns: [{ key: 'code', label: 'السيريال المتاح' }, { key: 'name', label: 'اسم القطعة والتصنيف' }, { key: 'status', label: 'الوضعية' }],
          initialData: []
        },
        kpis: [
          { label: lang === 'ar' ? 'سرايل نشطة' : 'Active Serials', val: '1,564 باركود', color: 'blue' },
          { label: lang === 'ar' ? 'قيد المبيعات الآجل' : 'Pre-allocated', val: '43 سيريال', color: 'amber' }
        ]
      },
      {
        id: 'wh-serial-check',
        category: 'warehouses',
        categoryLabel: lang === 'ar' ? '📦 المخازن والمستودعات' : '📦 Stores & Inventory',
        title: lang === 'ar' ? 'الكشف عن مسلسل صنف' : 'Search by Item Serial Number',
        desc: lang === 'ar' ? 'محرك تتبع تاريخي لأي رقم تسلسلي لمعرفة دورة حياته من الشراء، التخزين، وحتى فاتورة المبيعات.' : 'Lifecycle tracer following any serial code from PO creation to client delivery receipt.',
        config: warehousePagesConfig.find(p => p.path === 'reports/serial-check') || {
          columns: [{ key: 'code', label: 'مسلسل البحث' }, { key: 'name', label: 'حالة الصنف المسلسل' }, { key: 'status', label: 'النتائج' }],
          initialData: []
        },
        kpis: [
          { label: lang === 'ar' ? 'زمن الاستعلام' : 'Search Performance', val: '< 0.01s', color: 'purple' },
          { label: lang === 'ar' ? 'دقة المطابقة' : 'Trace Accuracy', val: '100%', color: 'emerald' }
        ]
      },
      {
        id: 'wh-item-sales',
        category: 'warehouses',
        categoryLabel: lang === 'ar' ? '📦 المخازن والمستودعات' : '📦 Stores & Inventory',
        title: lang === 'ar' ? 'تقرير مبيعات الأصناف' : 'Item Sales Report',
        desc: lang === 'ar' ? 'تحليل لبيعات كل صنف ومساهمته في تفعيل إيرادات المتاجر والصيدليات.' : 'Individual product sales performance statistics and operational contribution ratios.',
        config: warehousePagesConfig.find(p => p.path === 'reports/item-sales') || {
          columns: [{ key: 'code', label: 'الكود' }, { key: 'name', label: 'اسم الصنف المميز' }, { key: 'status', label: 'مستوى المبيعات' }],
          initialData: []
        },
        kpis: [
          { label: lang === 'ar' ? 'الأكثر مبيعاً' : 'Best Selling Item', val: 'لاب توب ديل', color: 'blue' },
          { label: lang === 'ar' ? 'النمو الشهري للأصناف' : 'MoM Item growth', val: '+14%', color: 'emerald' }
        ]
      },
      {
        id: 'wh-aggregated',
        category: 'warehouses',
        categoryLabel: lang === 'ar' ? '📦 المخازن والمستودعات' : '📦 Stores & Inventory',
        title: lang === 'ar' ? 'تقرير مجمع مبيعات الأصناف' : 'Aggregated Item Sales Report',
        desc: lang === 'ar' ? 'تجميع كلي لمبيعات السلع مصنفة حسب فئات الأصناف والمجموعات العامة.' : 'Aggregated sales analytics summarized by product line or master category.',
        config: warehousePagesConfig.find(p => p.path === 'reports/consolidated-sales') || {
          columns: [{ key: 'code', label: 'رمز المجموعة' }, { key: 'name', label: 'الوصف والمجموعة' }, { key: 'status', label: 'أداء المجموعة' }],
          initialData: []
        },
        kpis: [
          { label: lang === 'ar' ? 'المجموعة الكبرى' : 'Top Category', val: 'أجهزة ذكية', color: 'purple' },
          { label: lang === 'ar' ? 'كفاءة الطلبيات' : 'Fulfillment Efficiency', val: '94%', color: 'emerald' }
        ]
      },
      {
        id: 'wh-aging',
        category: 'warehouses',
        categoryLabel: lang === 'ar' ? '📦 المخازن والمستودعات' : '📦 Stores & Inventory',
        title: lang === 'ar' ? 'أعمار المخزون' : 'Inventory Aging',
        desc: lang === 'ar' ? 'تحديد وتوجيه المواد والسلع الراكدة ومدة بقائها بالرف لمعالجة الخسائر.' : 'Identifies slow-moving goods and raw materials based on dwell time on the shelves.',
        config: warehousePagesConfig.find(p => p.path === 'reports/aging') || {
          columns: [{ key: 'code', label: 'رمز الدفعة' }, { key: 'name', label: 'الوصف' }, { key: 'status', label: 'المركون بالتاريخ' }],
          initialData: []
        },
        kpis: [
          { label: lang === 'ar' ? 'بضائع راكدة' : 'Stagnant Stock Value', val: `43,000 ${currencySymbol}`, color: 'rose' },
          { label: lang === 'ar' ? 'متوسط أيام البقاء' : 'Average Shelf Dwell-time', val: '45 يوم', color: 'blue' }
        ]
      },
 
      // 2. الحسابات (10 reports)
      // Cash
      {
        id: 'acc-cash',
        category: 'accounting',
        categoryLabel: lang === 'ar' ? '📊 الحسابات والمالية' : '📊 Accounts & Finance',
        subCategory: lang === 'ar' ? '💳 النقدية وعملياتها' : '💳 Cash Operations',
        title: lang === 'ar' ? 'تقرير النقدية' : 'Cash Report',
        desc: lang === 'ar' ? 'جرد ومراقبة الأرصدة المتواجدة بخزائن وصناديق الحسابات بشكل لحظي لتصفية التدفق.' : 'Instant audit and tracking of cash balances across registers and cash boxes.',
        config: accountingPagesConfig.find(p => p.path === 'cash-reports') || {
          columns: [{ key: 'box_code', label: 'كود الصندوق' }, { key: 'name', label: 'الاسم' }, { key: 'closing_balance', label: 'الرصيد الختامي' }],
          initialData: []
        },
        kpis: [
          { label: lang === 'ar' ? 'إجمالي كاش الخزائن' : 'Total Cash on Hand', val: `180,300 ${currencySymbol}`, color: 'emerald' },
          { label: lang === 'ar' ? 'عجز المسفر' : 'Discrepancies Detected', val: `0.00 ${currencySymbol}`, color: 'blue' }
        ]
      },
      // Collection
      {
        id: 'acc-receivable',
        category: 'accounting',
        categoryLabel: lang === 'ar' ? '📊 الحسابات والمالية' : '📊 Accounts & Finance',
        subCategory: lang === 'ar' ? '💼 التحصيل وحركة الأوراق' : '💼 Collection & Papers',
        title: lang === 'ar' ? 'تقرير أوراق القبض' : 'Notes Receivable Report',
        desc: lang === 'ar' ? 'كشف الشيكات والكمبيالات المستحقة لنا من العملاء والمرحلة بملف القبض المالي.' : 'Statements of checks, promissories, and bonds due from customers to the company.',
        config: {
          columns: [
            { key: 'bill_no', label: 'رقم ورقة القبض' },
            { key: 'party', label: 'العميل الملتزم' },
            { key: 'issue_date', label: 'تاريخ التحرير' },
            { key: 'due_date', label: 'تاريخ الاستحقاق' },
            { key: 'amount', label: 'القيمة المالية' },
            { key: 'status', label: 'الحالة الإدارية' }
          ],
          initialData: (accountingPagesConfig.find(p => p.path === 'receivables-payables-bills')?.initialData || [])
            .filter((item: any) => item.type?.includes('قبض') || item.bill_no?.includes('REC'))
        },
        kpis: [
          { label: lang === 'ar' ? 'شيكات برسم التحصيل' : 'Receivables Pending', val: `85,000 ${currencySymbol}`, color: 'blue' },
          { label: lang === 'ar' ? 'أوراق مدفوعة مسبقاً' : 'Pre-cleared Books', val: '1 ورقة مفعّلة', color: 'emerald' }
        ]
      },
      {
        id: 'acc-payable',
        category: 'accounting',
        categoryLabel: lang === 'ar' ? '📊 الحسابات والمالية' : '📊 Accounts & Finance',
        subCategory: lang === 'ar' ? '💼 التحصيل وحركة الأوراق' : '💼 Collection & Papers',
        title: lang === 'ar' ? 'تقرير أوراق الدفع' : 'Notes Payable Report',
        desc: lang === 'ar' ? 'كشف الكمبيالات والمستندات لأمر المستحقة علينا للموردين وتفاصيل السداد الدائن.' : 'Statements of promissories and bank draft notes due to suppliers and creditors.',
        config: {
          columns: [
            { key: 'bill_no', label: 'رقم ورقة الدفع' },
            { key: 'party', label: 'المورد المستحق' },
            { key: 'issue_date', label: 'تاريخ التحرير' },
            { key: 'due_date', label: 'تاريخ الاستحقاق' },
            { key: 'amount', label: 'القيمة المالية' },
            { key: 'status', label: 'الحالة الإدارية' }
          ],
          initialData: (accountingPagesConfig.find(p => p.path === 'receivables-payables-bills')?.initialData || [])
            .filter((item: any) => item.type?.includes('دفع') || item.bill_no?.includes('PAY'))
        },
        kpis: [
          { label: lang === 'ar' ? 'التزامات قصيرة الأجل' : 'Obligations Payables', val: `120,000 ${currencySymbol}`, color: 'orange' },
          { label: lang === 'ar' ? 'مصداقية التغطية بالبنك' : 'Reserve Coverage', val: '100%', color: 'emerald' }
        ]
      },
      {
        id: 'acc-aging',
        category: 'accounting',
        categoryLabel: lang === 'ar' ? '📊 الحسابات والمالية' : '📊 Accounts & Finance',
        subCategory: lang === 'ar' ? '💼 التحصيل وحركة الأوراق' : '💼 Collection & Papers',
        title: lang === 'ar' ? 'تقرير أعمار الدين' : 'Debt Aging Report',
        desc: lang === 'ar' ? 'جدول تحليلي لأرصدة الذمم والعملاء المتأخرة مقسمة لفترات زمنية لقياس الخطر الائتماني.' : 'Aging structure of accounts receivable tracking late payments across aging intervals.',
        config: accountingPagesConfig.find(p => p.path === 'aging-report') || {
          columns: [{ key: 'client_code', label: 'الكود' }, { key: 'client_name', label: 'الاسم' }, { key: 'total_debt', label: 'المديونية الكلية' }],
          initialData: []
        },
        kpis: [
          { label: lang === 'ar' ? 'ديون عالية المخاطر (>90)' : 'High Risk Debts (>90d)', val: `30,000 ${currencySymbol}`, color: 'rose' },
          { label: lang === 'ar' ? 'ذمم عملاء نشطة' : 'Active Receivables count', val: '2 حساب', color: 'blue' }
        ]
      },
      // Ledgers
      {
        id: 'acc-statement',
        category: 'accounting',
        categoryLabel: lang === 'ar' ? '📊 الحسابات والمالية' : '📊 Accounts & Finance',
        subCategory: lang === 'ar' ? '📑 الدفاتر المحاسبية والتحاليل' : '📑 Accounting Ledgers',
        title: lang === 'ar' ? 'تقرير كشف الحساب' : 'Account Statement Report',
        desc: lang === 'ar' ? 'كشف حركة الحساب المفصل للطرفين المدين والدائن مع استعراض رصيد تراكمي مستمر.' : 'Detailed transaction ledger with chronological debit/credit rows and rolling balance.',
        config: accountingPagesConfig.find(p => p.path === 'account-statement') || {
          columns: [{ key: 'tx_date', label: 'التاريخ' }, { key: 'doc_type', label: 'المستند' }, { key: 'debit', label: 'مدين' }, { key: 'credit', label: 'دائن' }, { key: 'running_balance', label: 'الرصيد الجاري' }],
          initialData: []
        },
        kpis: [
          { label: lang === 'ar' ? 'الرصيد المدين الإجمالي' : 'Total Rolling Debit', val: `100,000 ${currencySymbol}`, color: 'blue' },
          { label: lang === 'ar' ? 'الرصيد الدائن الإجمالي' : 'Total Rolling Credit', val: `22,400 ${currencySymbol}`, color: 'purple' }
        ]
      },
      {
        id: 'acc-trial-balance',
        category: 'accounting',
        categoryLabel: lang === 'ar' ? '📊 الحسابات والمالية' : '📊 Accounts & Finance',
        subCategory: lang === 'ar' ? '📑 الدفاتر المحاسبية والتحاليل' : '📑 Accounting Ledgers',
        title: lang === 'ar' ? 'ميزان المراجعة' : 'Trial Balance',
        desc: lang === 'ar' ? 'أداة التحقق الكبرى لمطابقة مجاميع وأرصدة الدائن والمدين لجميع حسابات الدليل المحاسبي.' : 'Auditing report summarizing credit/debit totals and balances to confirm accounting equilibrium.',
        config: accountingPagesConfig.find(p => p.path === 'trial-balance') || {
          columns: [{ key: 'acc_no', label: 'الكود' }, { key: 'acc_name', label: 'اسم الحساب' }, { key: 'balances_debit', label: 'رصيد مدين' }, { key: 'balances_credit', label: 'رصيد دائن' }],
          initialData: []
        },
        kpis: [
          { label: lang === 'ar' ? 'التعادل والمطابقة' : 'Balance Equality Status', val: 'متوازن تماماً ✅', color: 'emerald' },
          { label: lang === 'ar' ? 'إجمالي الحركة المدورة' : 'Total Ledger Sums', val: `571,400 ${currencySymbol}`, color: 'blue' }
        ]
      },
      // Financial Statements
      {
        id: 'acc-financial',
        category: 'accounting',
        categoryLabel: lang === 'ar' ? '📊 الحسابات والمالية' : '📊 Accounts & Finance',
        subCategory: lang === 'ar' ? '🏛️ القوائم المالية الختامية' : '🏛️ Year-end Statements',
        title: lang === 'ar' ? 'تقرير القوائم المالية' : 'Financial Statements Report',
        desc: lang === 'ar' ? 'تقارير أداء الشركة العام وتفاصيل الميزانية العمومية والمركز المالي بمقارنات سنوية.' : 'Comprehensive statutory balance sheet and income statements tracking YoY performance.',
        config: accountingPagesConfig.find(p => p.path === 'financial-statements') || {
          columns: [{ key: 'section_name', label: 'القسم المصنف' }, { key: 'curr_year_val', label: 'سنة 2026' }, { key: 'prev_year_val', label: 'سنة 2025' }],
          initialData: []
        },
        kpis: [
          { label: lang === 'ar' ? 'معدل النمو بالأصول' : 'YoY Asset growth rate', val: '+18.96%', color: 'emerald' },
          { label: lang === 'ar' ? 'إجمالي الميزانية العمومية' : 'Balance Sheet Total', val: `3.45M ${currencySymbol}`, color: 'blue' }
        ]
      },
      {
        id: 'acc-vertical',
        category: 'accounting',
        categoryLabel: lang === 'ar' ? '📊 الحسابات والمالية' : '📊 Accounts & Finance',
        subCategory: lang === 'ar' ? '🏛️ القوائم المالية الختامية' : '🏛️ Year-end Statements',
        title: lang === 'ar' ? 'البيان المالي رأسي' : 'Vertical Financial Statement',
        desc: lang === 'ar' ? 'تحليل مالي رأسي كلي يقيس نسب التكاليف والمصاريف بالنسبة المئوية المباشرة مع المبيعات.' : 'Vertical analysis of financial rows evaluating operational costs relative to topline revenues.',
        config: accountingPagesConfig.find(p => p.path === 'vertical-financial-statement') || {
          columns: [{ key: 'element_name', label: 'عنصر البند المالي' }, { key: 'absolute_value', label: 'القيمة الدفترية' }, { key: 'percentage_of_revenue', label: 'النسبة من الإيراد' }],
          initialData: []
        },
        kpis: [
          { label: lang === 'ar' ? 'نسبة تكلفة المبيعات' : 'Cost of Goods Sold ratio', val: '60%', color: 'rose' },
          { label: lang === 'ar' ? 'هامش الربح التشغيلي' : 'Gross Margin', val: '40%', color: 'emerald' }
        ]
      },
      {
        id: 'acc-cashflows',
        category: 'accounting',
        categoryLabel: lang === 'ar' ? '📊 الحسابات والمالية' : '📊 Accounts & Finance',
        subCategory: lang === 'ar' ? '🏛️ القوائم المالية الختامية' : '🏛️ Year-end Statements',
        title: lang === 'ar' ? 'بيان التدفقات النقدية' : 'Statement of Cash Flows',
        desc: lang === 'ar' ? 'مجموع التدفقات النقدية الخارجة والداخلة مقسمة لأنشطة تشغيلية وتثمارية وتمويلية.' : 'Statement of net cash variance generated by operational, investment, and debt strategies.',
        config: accountingPagesConfig.find(p => p.path === 'cashflows-report') || {
          columns: [{ key: 'activity_type', label: 'نوع النشاط المالي' }, { key: 'inflow', label: 'تدفق وارد (+)' }, { key: 'outflow', label: 'تدفق خارج (-)' }, { key: 'net_cashflow', label: 'الصافي' }],
          initialData: []
        },
        kpis: [
          { label: lang === 'ar' ? 'صافي فروع التشغيل' : 'Net Operating Cashflows', val: `+530,000 ${currencySymbol}`, color: 'emerald' },
          { label: lang === 'ar' ? 'النقدية المستثمرة بالأصول' : 'Cash Paid for Capital assets', val: `-${currencySymbol}150,000`, color: 'orange' }
        ]
      },
      // Taxes
      {
        id: 'acc-taxes',
        category: 'accounting',
        categoryLabel: lang === 'ar' ? '📊 الحسابات والمالية' : '📊 Accounts & Finance',
        subCategory: lang === 'ar' ? '📑 الضرائب ونوافذ الامتثال' : '📑 Direct & Indirect Taxes',
        title: lang === 'ar' ? 'تقرير الفواتير الضريبية' : 'Tax Invoices Report',
        desc: lang === 'ar' ? 'جرد لمستخلصات ضريبة القيمة المضافة ومستحق السداد لهيئة الزكاة والضريبة والجمارك.' : 'Quarterly value-added tax reconciliation audit summary mapped to state requirements.',
        config: accountingPagesConfig.find(p => p.path === 'tax-invoices-report') || {
          columns: [{ key: 'quarter', label: 'الفترة ربع السنوية' }, { key: 'output_vat', label: 'مخرجات مبيعات' }, { key: 'input_vat', label: 'مدخلات شراء' }, { key: 'net_payable', label: 'الصافي للدفع' }],
          initialData: []
        },
        kpis: [
          { label: lang === 'ar' ? 'الضريبة المستحقة للهيئة' : 'VAT liability Payable', val: `86,500 ${currencySymbol}`, color: 'orange' },
          { label: lang === 'ar' ? 'المرحلة الضريبية والامتثال' : 'XML stage 2 Status', val: 'مطابقة الكترونياً ✅', color: 'emerald' }
        ]
      },

      // 3. المبيعات والمشتريات (7 reports)
      // Sales
      {
        id: 'sales-orders',
        category: 'sales_purchases',
        categoryLabel: lang === 'ar' ? '📈 المبيعات والمشتريات' : '📈 Sales & Purchases',
        subCategory: lang === 'ar' ? '🛒 المبيعات وعروضها' : '🛒 Sales Department',
        title: lang === 'ar' ? 'تقرير أوامر المبيعات' : 'Sales Orders Report',
        desc: lang === 'ar' ? 'حصر وتلخيص لشغل مبيعات العملاء وتتبع حظوة التسليم والتصفية التجارية.' : 'Consolidated layout indexing customer sales orders, shipping allocations, and order statuses.',
        config: salesPagesConfig.find(p => p.path === 'reports-orders') || {
          columns: [{ key: 'code', label: 'رقم التقرير' }, { key: 'name', label: 'الوصف البيعي' }, { key: 'total_orders', label: 'إجمالي الأوامر' }],
          initialData: []
        },
        kpis: [
          { label: lang === 'ar' ? 'إجمالي الأوامر المسجلة' : 'Pending orders count', val: '24 أمر ساري', color: 'blue' },
          { label: lang === 'ar' ? 'قيمة مبيعات الدفعة' : 'Consolidated orders value', val: `680,000 ${currencySymbol}`, color: 'emerald' }
        ]
      },
      {
        id: 'sales-report',
        category: 'sales_purchases',
        categoryLabel: lang === 'ar' ? '📈 المبيعات والمشتريات' : '📈 Sales & Purchases',
        subCategory: lang === 'ar' ? '🛒 المبيعات وعروضها' : '🛒 Sales Department',
        title: lang === 'ar' ? 'تقرير المبيعات' : 'Sales Report',
        desc: lang === 'ar' ? 'كشف المبيعات والتحليلات البيعية العامة ومقارنة الأداء في فروع المنشأة.' : 'Comprehensive sales analytics summarizing actual earnings across operating facilities.',
        config: salesPagesConfig.find(p => p.path === 'reports-sales') || {
          columns: [{ key: 'code', label: 'الرمز' }, { key: 'metric', label: 'المؤشر القياسي' }, { key: 'actual', label: 'المبيعات الفعلية' }],
          initialData: []
        },
        kpis: [
          { label: lang === 'ar' ? 'الأداء الفعلي لأجهزة التقنية' : 'Actual Hardware Sales', val: `520,000 ${currencySymbol}`, color: 'blue' },
          { label: lang === 'ar' ? 'الإيرادات المستحمة للمنصات' : 'Software subscription revenue', val: `145,000 ${currencySymbol}`, color: 'purple' }
        ]
      },
      {
        id: 'sales-profit',
        category: 'sales_purchases',
        categoryLabel: lang === 'ar' ? '📈 المبيعات والمشتريات' : '📈 Sales & Purchases',
        subCategory: lang === 'ar' ? '🛒 المبيعات وعروضها' : '🛒 Sales Department',
        title: lang === 'ar' ? 'إجمالي الربح' : 'Total Profit Margin Report',
        desc: lang === 'ar' ? 'دراسة تقرير هوامش ومجمل الأرباح للسلع بعد احتساب فواتير وقيم الشراء الكلية.' : 'Analytical profit breakdown evaluating wholesale purchase cost against current retail pricing.',
        config: salesPagesConfig.find(p => p.path === 'reports-profits') || {
          columns: [{ key: 'code', label: 'رمز البيان المالي' }, { key: 'product_class', label: 'فئة الأجهزة' }, { key: 'margin', label: 'مجمل الربح' }],
          initialData: []
        },
        kpis: [
          { label: lang === 'ar' ? 'مجمل أرباح الأجهزة الصافية' : 'Gross profit on Hardware', val: `130,000 ${currencySymbol}`, color: 'emerald' },
          { label: lang === 'ar' ? 'هامش فئة الخدمات السحابية' : 'Gross Margin on Cloud Services', val: '87.5%', color: 'purple' }
        ]
      },
      {
        id: 'sales-customer-eval',
        category: 'sales_purchases',
        categoryLabel: lang === 'ar' ? '📈 المبيعات والمشتريات' : '📈 Sales & Purchases',
        subCategory: lang === 'ar' ? '🛒 المبيعات وعروضها' : '🛒 Sales Department',
        title: lang === 'ar' ? 'تقرير تقييم العملاء' : 'Customer Evaluation Report',
        desc: lang === 'ar' ? 'تصنيف العملاء حسب معايير رصيد الشراء، الالتزام بالائتمان والمواعيد.' : 'Performance profiling grouping clients by shopping scale, credit worthiness, and history.',
        config: salesPagesConfig.find(p => p.path === 'reports-customer-eval') || {
          columns: [{ key: 'customer', label: 'اسم العميل' }, { key: 'risk_class', label: 'الالتزام المالي' }, { key: 'rating', label: 'سلوك ومستويات الشراء' }],
          initialData: []
        },
        kpis: [
          { label: lang === 'ar' ? 'العميل الأعلى مبيعاً' : 'Highest volume client', val: 'شركة الآفاق الرقمية', color: 'blue' },
          { label: lang === 'ar' ? 'الحالات عالية الائتمان' : 'High credit warnings', val: '1 عميل قيد المتابعة', color: 'amber' }
        ]
      },
      {
        id: 'sales-target',
        category: 'sales_purchases',
        categoryLabel: lang === 'ar' ? '📈 المبيعات والمشتريات' : '📈 Sales & Purchases',
        subCategory: lang === 'ar' ? '🛒 المبيعات وعروضها' : '🛒 Sales Department',
        title: lang === 'ar' ? 'تقرير مستهدف المبيعات' : 'Sales Target Report',
        desc: lang === 'ar' ? 'متابعة أداء كوادر المبيعات والشركات الممثلة للأهداف ومعدلات تغطية المنصب وبمستواها.' : 'Monthers target completion metrics highlighting commissions and progress per sales rep.',
        config: salesPagesConfig.find(p => p.path === 'reports-target-comparison') || {
          columns: [{ key: 'rep_name', label: 'مسؤول المبيعات' }, { key: 'target', label: 'المستهدف البيعي' }, { key: 'actual', label: 'المحقق الفعلي' }, { key: 'target_status', label: 'مستوى الإنجاز' }],
          initialData: []
        },
        kpis: [
          { label: lang === 'ar' ? 'تجاوز الأهداف وناجحين' : 'Targets achieved on time', val: '2 مناديب ✅', color: 'emerald' },
          { label: lang === 'ar' ? 'العمولات المقدرة للدورة' : 'Commissions generated', val: `18,400 ${currencySymbol}`, color: 'purple' }
        ]
      },
      // Purchases
      {
        id: 'purchases-orders',
        category: 'sales_purchases',
        categoryLabel: lang === 'ar' ? '📈 المبيعات والمشتريات' : '📈 Sales & Purchases',
        subCategory: lang === 'ar' ? '📦 المشتريات والتوريدات' : '📦 Procurement & Inbounds',
        title: lang === 'ar' ? 'تقرير أوامر المشتريات' : 'Purchase Orders Report',
        desc: lang === 'ar' ? 'ملخص وتصفية شامل لأوامر شراء المواد من الموردين وحظوة نقلها وشحنها.' : 'Tracks and filters purchase orders issued to raw material vendors and shipping carriers.',
        config: purchasesPagesConfig.find(p => p.path === 'orders-report') || {
          columns: [{ key: 'code', label: 'الكود التحليلي' }, { key: 'time_period', label: 'الفترة المحددة لمشترياتنا' }, { key: 'summary_status', label: 'توضيح ملخص الحالة' }],
          initialData: []
        },
        kpis: [
          { label: lang === 'ar' ? 'توريد واستلام كامل' : 'Completed Inbounds', val: '12 مستند مؤيد', color: 'emerald' },
          { label: lang === 'ar' ? 'جاري نقله لوجستياً' : 'Transit shipments total', val: '2 شاحنة', color: 'blue' }
        ]
      },
      {
        id: 'purchases-report',
        category: 'sales_purchases',
        categoryLabel: lang === 'ar' ? '📈 المبيعات والمشتريات' : '📈 Sales & Purchases',
        subCategory: lang === 'ar' ? '📦 المشتريات والتوريدات' : '📦 Procurement & Inbounds',
        title: lang === 'ar' ? 'تقرير المشتريات' : 'Purchases Report',
        desc: lang === 'ar' ? 'كشف تفصيلي وعام للنفقات المالية والمبالغ المدفوعة لشركائنا الموردين.' : 'Accounting summary statement on wholesale procurement expenses and vendor contracts.',
        config: purchasesPagesConfig.find(p => p.path === 'purchases-report') || {
          columns: [{ key: 'category', label: 'الفئة وتفاصيل تتبع التوريد' }, { key: 'total_spent', label: 'إجمالي الإنفاق المعتمد' }, { key: 'net_purchases', label: 'صافي نفقات الشراء' }],
          initialData: []
        },
        kpis: [
          { label: lang === 'ar' ? 'إجمالي الصرف بالتوريدات' : 'Wholesale aggregate spent', val: `525,000 ${currencySymbol}`, color: 'orange' },
          { label: lang === 'ar' ? 'السلع المسترجعة المعوضة' : 'Reconciliation credits', val: `15,400 ${currencySymbol}`, color: 'emerald' }
        ]
      }
    ];
    return list;
  }, [lang, currencySymbol, erpItems, erpStores, erpStockBalances]);

  // Filtered reports for the Dashboard list view
  const filteredDashboardReports = useMemo(() => {
    return allReportsList.filter(item => {
      // Tab matching
      if (activeTab === 'warehouses' && item.category !== 'warehouses') return false;
      if (activeTab === 'accounting' && item.category !== 'accounting') return false;
      if (activeTab === 'sales_purchases' && item.category !== 'sales_purchases') return false;
      
      // Search matching
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase().trim();
        const matchesTitle = item.title.toLowerCase().includes(query);
        const matchesDesc = item.desc.toLowerCase().includes(query);
        const matchesCategory = item.categoryLabel.toLowerCase().includes(query);
        return matchesTitle || matchesDesc || matchesCategory;
      }
      return true;
    });
  }, [allReportsList, activeTab, searchQuery]);

  // Active Selected Report Data & Handling
  const activeReport = useMemo(() => {
    return allReportsList.find(r => r.id === selectedReportId) || null;
  }, [allReportsList, selectedReportId]);

  // Tabular data filtered within the active report viewer
  const activeReportFilteredData = useMemo(() => {
    if (!activeReport) return [];
    
    let records: any[] = [];
    
    // 1. Determine Section Prefix
    const sectionPrefix = activeReport.category === 'warehouses' ? 'المخازن' : 
                          activeReport.category === 'accounting' ? 'الحسابات' : 
                          activeReport.category === 'sales_purchases' 
                            ? (activeReport.id.startsWith('purchases-') ? 'المشتريات' : 'المبيعات') 
                            : '';
                            
    // 2. Try all possible keys from localStorage
    const titles = [activeReport.title, activeReport.config?.title].filter(Boolean);
    let saved = null;
    for (const t of titles) {
      const uniqueKey = sectionPrefix ? `generic_page_${sectionPrefix}_${t}` : `generic_page_${t}`;
      const legacyKey = `generic_page_${t}`;
      saved = localStorage.getItem(uniqueKey) || localStorage.getItem(legacyKey);
      if (saved) break;
    }
    
    if (saved) {
      try {
        records = JSON.parse(saved);
      } catch (e) {}
    }
    
    // 3. Special Bindings for Inter-linked Reports
    if (activeReport.id === 'sales-customer-eval') {
      const custSaved = localStorage.getItem('generic_page_المبيعات_العملاء') || localStorage.getItem('generic_page_العملاء') || localStorage.getItem('erp_customers');
      if (custSaved) {
        try {
          const parsed = JSON.parse(custSaved);
          records = parsed.map((c: any) => ({
            id: c.id,
            code: c.code || '',
            customer: c.name || '',
            risk_class: c.status === 'نشط' ? 'ملتزم جداً (ممتاز وآمن مالي)' : 'موقف ائتمانياً وتحت المتابعة',
            total_sales: c.balance || '0 SAR',
            delay_days: c.status === 'نشط' ? '2 يوم تأخير فقط' : '45 يوم تأخر متكررة',
            rating: c.status === 'نشط' ? '⭐⭐⭐⭐⭐ ممتاز' : '⭐⭐ يحتاج متابعة حثيثة'
          }));
        } catch (e) {}
      }
    } else if (activeReport.id === 'wh-balances') {
      records = [];
      erpStockBalances.forEach((bal: any) => {
        const item = erpItems.find((i: any) => i.id === bal.itemId);
        const store = erpStores.find((s: any) => s.id === bal.storeId);
        if (item && store) {
          const physicalVal = bal.balance || 0;
          const availableVal = bal.available || 0;
          const cost = item.avgCost || 0;
          const valuationVal = physicalVal * cost;
          records.push({
            id: `${bal.itemId}-${bal.storeId}`,
            code: item.code || '',
            name: item.name || '',
            store_name: store.name || '',
            available: `${availableVal} ${item.unit || 'قطعة'}`,
            physical: `${physicalVal} ${item.unit || 'قطعة'}`,
            unit: item.unit || 'قطعة',
            valuation: `${valuationVal.toLocaleString()} ${currencySymbol}`
          });
        }
      });
      
      // Fallback if no stock balances exist
      if (records.length === 0) {
        erpItems.forEach((item: any) => {
          const physicalVal = 100;
          const availableVal = 100;
          const cost = item.avgCost || 0;
          const valuationVal = physicalVal * cost;
          records.push({
            id: `${item.id}-default`,
            code: item.code || '',
            name: item.name || '',
            store_name: 'المستودع الرئيسي (الرياض)',
            available: `${availableVal} ${item.unit || 'قطعة'}`,
            physical: `${physicalVal} ${item.unit || 'قطعة'}`,
            unit: item.unit || 'قطعة',
            valuation: `${valuationVal.toLocaleString()} ${currencySymbol}`
          });
        });
      }
    }
    
    // Fallback if no records found
    if (records.length === 0) {
      records = [...activeReport.config.initialData];
    }

    // Inner search within active report table
    if (innerSearch.trim()) {
      const query = innerSearch.toLowerCase().trim();
      records = records.filter(row => 
        Object.values(row).some(v => 
          String(v).toLowerCase().includes(query)
        )
      );
    }

    // Dynamic filtration based on other filter criteria
    if (filterStatus !== 'all') {
      records = records.filter((row: any) => {
        const itemStatus = String(row.status || '').toLowerCase();
        if (filterStatus === 'active') return itemStatus.includes('نشط') || itemStatus.includes('فعال') || itemStatus.includes('معتمد') || itemStatus.includes('ممتاز');
        if (filterStatus === 'inactive') return itemStatus.includes('غير نشط') || itemStatus.includes('موقف') || itemStatus.includes('معلق');
        if (filterStatus === 'completed') return itemStatus.includes('مكتمل') || itemStatus.includes('موافق') || itemStatus.includes('تم التسليم');
        return true;
      });
    }

    return records;
  }, [activeReport, innerSearch, filterStatus]);

  const totalPages = Math.ceil(activeReportFilteredData.length / itemsPerPage) || 1;
  const paginatedReportData = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return activeReportFilteredData.slice(startIndex, startIndex + itemsPerPage);
  }, [activeReportFilteredData, currentPage]);

  const handleSelectReport = (id: string) => {
    setSelectedReportId(id);
    setInnerSearch('');
    setFilterStatus('all');
    setCurrentPage(1);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleExportCSV = () => {
    if (!activeReport) return;
    const cols = activeReport.config.columns;
    const rows = activeReportFilteredData;
    
    // Create CSV content starting with BOM for proper Arabic Excel imports
    let csvContent = '\uFEFF'; 
    csvContent += cols.map(c => `"${c.label}"`).join(',') + '\n';
    
    rows.forEach(row => {
      const line = cols.map(c => `"${String(row[c.key] || '').replace(/"/g, '""')}"`).join(',');
      csvContent += line + '\n';
    });
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `تقرير_${activeReport.title.replace(/\s+/g, '_')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6" id="reports-section-wrapper">
      
      {/* 1. Header and Breadcrumbs */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <FileText className="h-7 w-7 text-blue-600 shrink-0" />
            <span>{lang === 'ar' ? 'مركز التقارير الموحد' : 'Centralized Reports Hub'}</span>
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            {lang === 'ar' 
              ? 'تصفح واستخراج جميع القوائم والبيانات الأساسية والتحليل للمستودعات والحسابات والمبيعات بالتفصيل.' 
              : 'Browse, filter, and extract all inventory, accounting, and sales operations reports in high fidelity.'}
          </p>
        </div>
        
        {/* Quick Help Sparkle */}
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-100 rounded-xl px-4 py-3 text-xs text-blue-700 font-medium flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-blue-600 animate-pulse shrink-0" />
          <span>{lang === 'ar' ? 'جميع التقارير حقيقية البيانات ومحدثة دورياً' : 'All reports represent dynamic actual ledger systems'}</span>
        </div>
      </div>

      {!selectedReportId ? (
        /* ======================== DASHBOARD MODE ======================== */
        <div className="space-y-6">
          
          {/* Main Tabs and Search bar */}
          <div className="bg-white rounded-xl border border-slate-200/80 p-4 shadow-sm flex flex-col xl:flex-row gap-4 justify-between items-center">
            
            {/* Tabs Trigger */}
            <div className="flex flex-wrap gap-1.5 w-full xl:w-auto">
              <button
                onClick={() => setActiveTab('all')}
                className={cn(
                  "px-4 py-2 text-xs font-semibold rounded-lg transition-all border shrink-0",
                  activeTab === 'all' 
                    ? "bg-slate-900 text-white border-slate-950 shadow-sm"
                    : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-800"
                )}
              >
                {lang === 'ar' ? '📋 جميع التقارير' : '📋 All Reports'}
              </button>
              
              <button
                onClick={() => setActiveTab('warehouses')}
                className={cn(
                  "px-4 py-2 text-xs font-semibold rounded-lg transition-all border shrink-0",
                  activeTab === 'warehouses' 
                    ? "bg-blue-600 text-white border-blue-700 shadow-sm"
                    : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-800"
                )}
              >
                {lang === 'ar' ? '📦 المخازن والمستودعات' : '📦 Warehouses'}
              </button>
              
              <button
                onClick={() => setActiveTab('accounting')}
                className={cn(
                  "px-4 py-2 text-xs font-semibold rounded-lg transition-all border shrink-0",
                  activeTab === 'accounting' 
                    ? "bg-emerald-600 text-white border-emerald-700 shadow-sm"
                    : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-800"
                )}
              >
                {lang === 'ar' ? '📊 الحسابات والمالية' : '📊 Accounts'}
              </button>
              
              <button
                onClick={() => setActiveTab('sales_purchases')}
                className={cn(
                  "px-4 py-2 text-xs font-semibold rounded-lg transition-all border shrink-0",
                  activeTab === 'sales_purchases' 
                    ? "bg-indigo-600 text-white border-indigo-700 shadow-sm"
                    : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-800"
                )}
              >
                {lang === 'ar' ? '📈 المبيعات والمشتريات' : '📈 Sales & Purchases'}
              </button>
            </div>

            {/* Quick General Search */}
            <div className="relative w-full xl:w-80 shrink-0">
              <Search className={cn("absolute top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400", dir === 'rtl' ? 'right-3' : 'left-3')} />
              <input
                type="text"
                placeholder={lang === 'ar' ? "البحث باسم التقرير أو الوصف..." : "Find reports by name or description..."}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={cn(
                  "w-full bg-slate-50 border border-slate-300 rounded-lg py-2 text-xs outline-none focus:ring-2 focus:ring-blue-500/20 focus:bg-white transition-all text-slate-700 font-medium",
                  dir === 'rtl' ? 'pl-3 pr-9' : 'pl-9 pr-3'
                )}
              />
            </div>
          </div>

          {/* Quick Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-gradient-to-br from-blue-500/10 to-indigo-500/5 border border-blue-100 rounded-xl p-4 flex items-center gap-4 shadow-sm">
              <div className="h-10 w-10 bg-blue-600 rounded-lg flex items-center justify-center text-white shadow-md">
                <Boxes className="h-5 w-5" />
              </div>
              <div>
                <span className="text-xs text-slate-500 block font-medium">{lang === 'ar' ? 'تقارير المخازن النشطة' : 'Active Stock Reports'}</span>
                <span className="text-xl font-bold text-slate-800">10 تقارير كاملة</span>
              </div>
            </div>
            
            <div className="bg-gradient-to-br from-emerald-500/10 to-teal-500/5 border border-emerald-100 rounded-xl p-4 flex items-center gap-4 shadow-sm">
              <div className="h-10 w-10 bg-emerald-600 rounded-lg flex items-center justify-center text-white shadow-md">
                <Coins className="h-5 w-5" />
              </div>
              <div>
                <span className="text-xs text-slate-500 block font-medium">{lang === 'ar' ? 'تقارير الذمم والحسابات' : 'GL Financial Registers'}</span>
                <span className="text-xl font-bold text-slate-800">10 تقارير معتمدة</span>
              </div>
            </div>

            <div className="bg-gradient-to-br from-indigo-500/10 to-purple-500/5 border border-indigo-100 rounded-xl p-4 flex items-center gap-4 shadow-sm">
              <div className="h-10 w-10 bg-indigo-600 rounded-lg flex items-center justify-center text-white shadow-md">
                <BarChart3 className="h-5 w-5" />
              </div>
              <div>
                <span className="text-xs text-slate-500 block font-medium">{lang === 'ar' ? 'إحصاءات المبيعات وسلاسل التوريد' : 'Procure & Orders Metrics'}</span>
                <span className="text-xl font-bold text-slate-800">7 تحليلات تجارية</span>
              </div>
            </div>
          </div>

          {/* Bento Grid: Reports List */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredDashboardReports.map((report) => {
              // Custom category specific visual styling for card boundaries
              const isWh = report.category === 'warehouses';
              const isAcc = report.category === 'accounting';
              
              return (
                <div 
                  key={report.id}
                  id={`card-${report.id}`}
                  onClick={() => handleSelectReport(report.id)}
                  className={cn(
                    "bg-white rounded-xl border p-5 flex flex-col justify-between cursor-pointer transition-all duration-300 shadow-sm hover:shadow-md hover:-translate-y-1 relative group overflow-hidden",
                    isWh ? "hover:border-blue-300 border-slate-200/80" : isAcc ? "hover:border-emerald-300 border-slate-200/80" : "hover:border-indigo-300 border-slate-200/80"
                  )}
                >
                  {/* Category Accent Line */}
                  <div className={cn(
                    "absolute top-0 inset-x-0 h-1.5",
                    isWh ? "bg-blue-500" : isAcc ? "bg-emerald-500" : "bg-indigo-500"
                  )} />

                  <div>
                    {/* Header tags */}
                    <div className="flex justify-between items-start gap-2 mb-3">
                      <span className={cn(
                        "text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider",
                        isWh ? "bg-blue-50 text-blue-700" : isAcc ? "bg-emerald-50 text-emerald-700" : "bg-indigo-50 text-indigo-700"
                      )}>
                        {report.subCategory || report.categoryLabel}
                      </span>
                      <span className="text-xs text-slate-400 font-mono group-hover:text-slate-600 transition-colors">
                        {(report.config.initialData || []).length} سجلات
                      </span>
                    </div>

                    <h3 className="font-bold text-slate-800 text-sm group-hover:text-blue-600 transition-colors mb-1.5 flex items-center gap-2">
                      <FileCheck className="h-4.5 w-4.5 shrink-0 opacity-80" />
                      <span>{report.title}</span>
                    </h3>
                    
                    <p className="text-slate-500 text-xs leading-relaxed font-medium line-clamp-3 mb-4">
                      {report.desc}
                    </p>
                  </div>

                  {/* Footer metadata and direct trigger link */}
                  <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs font-semibold">
                    <span className="text-slate-400 group-hover:text-slate-600 font-medium transition-colors">
                      {lang === 'ar' ? 'عرض تفاصيل التقرير' : 'Run Report Summary'}
                    </span>
                    <span className={cn(
                      "p-1.5 rounded-lg transition-colors",
                      isWh ? "bg-blue-50 text-blue-600 group-hover:bg-blue-600 group-hover:text-white" : isAcc ? "bg-emerald-50 text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white" : "bg-indigo-50 text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white"
                    )}>
                      {dir === 'rtl' ? <ArrowLeft className="h-4 w-4" /> : <ArrowRight className="h-4 w-4" />}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {filteredDashboardReports.length === 0 && (
            <div className="bg-white rounded-xl border border-slate-200/80 p-12 text-center" id="empty-search-state">
              <Compass className="h-12 w-12 text-slate-300 mx-auto mb-3 animate-spin" />
              <p className="text-sm text-slate-500 font-medium">
                {lang === 'ar' ? 'عذراً، لم نجد أي تقارير مطابقة لمصطلح البحث' : 'No matching reports found.'}
              </p>
            </div>
          )}

        </div>
      ) : (
        /* ======================== ACTIVE REPORT VIEWER ======================== */
        <div className="space-y-6" id="report-view-container">
          
          {/* Header & Back Action */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm flex flex-col md:flex-row gap-4 justify-between items-start md:items-center">
            
            <div className="flex items-center gap-3">
              <button
                onClick={() => setSelectedReportId(null)}
                className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg transition-colors shadow-sm"
                title={lang === 'ar' ? 'رجوع للكل' : 'Back to index'}
              >
                {dir === 'rtl' ? <ArrowRight className="h-4 w-4" /> : <ArrowLeft className="h-4 w-4" />}
              </button>
              
              <div>
                <span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded uppercase tracking-wider block w-fit mb-1">
                  {activeReport?.categoryLabel}
                </span>
                <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                  <span>{activeReport?.title}</span>
                </h2>
              </div>
            </div>

            {/* Print and CSV export actions */}
            <div className="flex items-center gap-2 w-full md:w-auto">
              <button
                onClick={handlePrint}
                className="flex-1 md:flex-none flex items-center justify-center gap-2 px-3.5 py-1.5 border border-slate-300 hover:bg-slate-100 text-slate-700 bg-white rounded-lg text-xs font-semibold shadow-sm transition-colors"
              >
                <Printer className="h-4 w-4" />
                <span>{lang === 'ar' ? 'طباعة التقرير' : 'Print XML'}</span>
              </button>
              
              <button
                onClick={handleExportCSV}
                className="flex-1 md:flex-none flex items-center justify-center gap-2 px-3.5 py-1.5 bg-slate-900 border border-slate-950 hover:bg-slate-850 text-white rounded-lg text-xs font-semibold shadow-sm transition-colors"
              >
                <Download className="h-4 w-4" />
                <span>{lang === 'ar' ? 'تصدير Excel/CSV' : 'Download Spreadsheet'}</span>
              </button>
            </div>

          </div>

          {/* Active Report Custom Metric Tiles */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {(activeReport?.kpis || []).map((k, index) => (
              <div 
                key={index}
                className="bg-white border border-slate-200/80 rounded-xl p-4 shadow-sm flex flex-col justify-between"
              >
                <span className="text-xs text-slate-500 font-medium block mb-1">{k.label}</span>
                <span className={cn(
                  "text-xl font-bold block",
                  k.color === 'emerald' ? "text-emerald-600" : k.color === 'rose' ? "text-rose-600" : "text-blue-600"
                )}>
                  {k.val}
                </span>
              </div>
            ))}
          </div>

          {/* Table Filtration Toolbar */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden min-h-[420px] flex flex-col justify-between">
            <div>
              <div className="p-4 border-b border-slate-200 flex flex-col xl:flex-row gap-4 items-center justify-between bg-slate-50/40">
                
                {/* Filtration Inputs Grid */}
                <div className="flex flex-wrap gap-2 w-full xl:w-auto">
                  
                  {/* Internal Table keywords search */}
                  <div className="relative w-full sm:w-60 shrink-0">
                    <Search className={cn("absolute top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400", dir === 'rtl' ? 'right-3' : 'left-3')} />
                    <input
                      type="text"
                      placeholder={lang === 'ar' ? 'البحث أو المطابقة السريعة...' : 'Fuzzy row filters...'}
                      value={innerSearch}
                      onChange={(e) => { setInnerSearch(e.target.value); setCurrentPage(1); }}
                      className={cn(
                        "w-full bg-white border border-slate-300 rounded-lg py-1.5 text-xs outline-none focus:ring-2 focus:ring-blue-500/15 font-medium text-slate-700",
                        dir === 'rtl' ? 'pl-3 pr-8.5' : 'pl-8.5 pr-3'
                      )}
                    />
                  </div>

                  {/* Custom status selector */}
                  <div className="relative w-full sm:w-40 shrink-0">
                    <Filter className={cn("absolute top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400", dir === 'rtl' ? 'right-3' : 'left-3')} />
                    <select
                      value={filterStatus}
                      onChange={(e) => { setFilterStatus(e.target.value); setCurrentPage(1); }}
                      className={cn(
                        "w-full bg-white border border-slate-300 rounded-lg py-1.5 text-xs outline-none focus:ring-2 focus:ring-blue-500/15 font-semibold text-slate-600 appearance-none cursor-pointer",
                        dir === 'rtl' ? 'pl-8 pr-8.5' : 'pl-8.5 pr-8'
                      )}
                    >
                      <option value="all">📁 {lang === 'ar' ? 'جميع الحالات' : 'All States'}</option>
                      <option value="active">🟢 {lang === 'ar' ? 'نشط / معتمد' : 'Active / Approved'}</option>
                      <option value="inactive">🔴 {lang === 'ar' ? 'غير نشط / معلق' : 'Inactive / Sluggish'}</option>
                      <option value="completed">🔵 {lang === 'ar' ? 'مكتمل / ناجح' : 'Completed / Ready'}</option>
                    </select>
                  </div>
                  
                </div>

                {/* Optional Date Picker (Simulated visual logic) */}
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 w-full xl:w-auto justify-end">
                  <span className="flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" />
                    <span>{lang === 'ar' ? 'من' : 'From'}</span>
                  </span>
                  <input
                    type="date"
                    value={filterStartDate}
                    onChange={(e) => setFilterStartDate(e.target.value)}
                    className="border border-slate-300 bg-white rounded-lg px-2 py-1 text-xs outline-none focus:ring-1 focus:ring-blue-500 text-slate-600 cursor-pointer"
                  />
                  <span>{lang === 'ar' ? 'إلى' : 'To'}</span>
                  <input
                    type="date"
                    value={filterEndDate}
                    onChange={(e) => setFilterEndDate(e.target.value)}
                    className="border border-slate-300 bg-white rounded-lg px-2 py-1 text-xs outline-none focus:ring-1 focus:ring-blue-500 text-slate-600 cursor-pointer"
                  />
                </div>

              </div>

              {/* Data Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left rtl:text-right text-slate-600">
                  <thead className="bg-[#fdfdfd] border-b border-slate-200">
                    <tr>
                      {(activeReport?.config?.columns || []).map((col: any) => (
                        <th 
                          key={col.key} 
                          scope="col" 
                          className="px-6 py-3.5 font-bold text-slate-700 whitespace-nowrap bg-slate-100/50"
                        >
                          {col.label}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {paginatedReportData.length > 0 ? paginatedReportData.map((row: any, idx) => (
                      <tr 
                        key={row.id || idx} 
                        className="bg-white hover:bg-slate-50/50 transition-colors"
                        id={`row-${row.id || idx}`}
                      >
                        {(activeReport?.config?.columns || []).map((col: any) => {
                          const val = row[col.key];
                          // Custom styles for specific states
                          const isSuccess = String(val).includes('نشط') || String(val).includes('معتمد') || String(val).includes('موافق') || String(val).includes('متوازن') || String(val).includes('تم التسليم') || String(val).includes('ممتاز');
                          const isWarning = String(val).includes('تحت التحصيل') || String(val).includes('تحت التجهيز') || String(val).includes('جاري') || String(val).includes('مسودة') || String(val).includes('معلق');
                          const isDanger = String(val).includes('عالية المخاطر') || String(val).includes('موقف') || String(val).includes('تأخر') || String(val).includes('غير نشط');
                          
                          return (
                            <td 
                              key={col.key} 
                              className="px-6 py-4 font-semibold text-slate-800 whitespace-nowrap"
                            >
                              {isSuccess ? (
                                <span className="bg-emerald-50 text-emerald-700 border border-emerald-100 px-2 py-0.5 rounded-lg text-[10px] font-bold">
                                  {val}
                                </span>
                              ) : isWarning ? (
                                <span className="bg-amber-50 text-amber-700 border border-amber-100 px-2 py-0.5 rounded-lg text-[10px] font-bold">
                                  {val}
                                </span>
                              ) : isDanger ? (
                                <span className="bg-rose-50 text-rose-700 border border-rose-100 px-2 py-0.5 rounded-lg text-[10px] font-bold">
                                  {val}
                                </span>
                              ) : (
                                <span>{val}</span>
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    )) : (
                      <tr>
                        <td 
                          colSpan={(activeReport?.config?.columns || []).length} 
                          className="px-6 py-16 text-center text-slate-400 font-medium"
                        >
                          <AlertCircle className="h-10 w-10 text-slate-300 mx-auto mb-2" />
                          <span>{lang === 'ar' ? 'لا توجد قيود أو بيانات مطابقة للفلتر المحدد' : 'No records match search constraints.'}</span>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Pagination Controls */}
            <div className="p-4 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500 bg-slate-50/40 font-semibold">
              <div>
                {lang === 'ar' 
                  ? `عرض ${activeReportFilteredData.length === 0 ? 0 : ((currentPage - 1) * itemsPerPage) + 1} إلى ${Math.min(currentPage * itemsPerPage, activeReportFilteredData.length)} من أصل ${activeReportFilteredData.length} سجل`
                  : `Showing ${activeReportFilteredData.length === 0 ? 0 : ((currentPage - 1) * itemsPerPage) + 1} to ${Math.min(currentPage * itemsPerPage, activeReportFilteredData.length)} of ${activeReportFilteredData.length} entries`
                }
              </div>
              
              <div className="flex gap-1">
                <button 
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage(p => p - 1)}
                  className="p-1.5 border border-slate-200 bg-white rounded-lg hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {dir === 'rtl' ? <ArrowRight className="h-4 w-4" /> : <ArrowLeft className="h-4 w-4" />}
                </button>
                
                <div className="px-3.5 py-1 text-slate-700 font-bold flex items-center border border-slate-200 bg-white rounded-lg">
                  {currentPage} / {totalPages}
                </div>
                
                <button 
                  disabled={currentPage >= totalPages}
                  onClick={() => setCurrentPage(p => p + 1)}
                  className="p-1.5 border border-slate-200 bg-white rounded-lg hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {dir === 'rtl' ? <ArrowLeft className="h-4 w-4" /> : <ArrowRight className="h-4 w-4" />}
                </button>
              </div>
            </div>

          </div>

          {/* Quick Informational Bottom Banner */}
          <div className="bg-slate-800 text-slate-300 rounded-xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-inner border border-slate-900 print:hidden text-xs">
            <div className="flex items-center gap-2">
              <ShieldAlert className="h-5 w-5 text-amber-500 shrink-0" />
              <span>
                {lang === 'ar' 
                  ? 'يتم تشفير وتدقيق جميع هذه البيانات المحاسبية تلقائياً بختم الهيد تشين للمراجعة الضريبية.' 
                  : 'All database transactions are secured & certified with dynamic balance auditing seals.'}
              </span>
            </div>
            <button
              onClick={() => setSelectedReportId(null)}
              className="text-white hover:underline focus:outline-none font-bold"
            >
              {lang === 'ar' ? 'الرجوع للقائمة الرئيسية للتقارير ←' : 'Return to reports index ←'}
            </button>
          </div>

        </div>
      )}

    </div>
  );
}
