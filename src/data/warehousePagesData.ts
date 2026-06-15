import { Column } from '../components/GenericDataPage';

export interface PageConfig {
  path: string;
  title: string;
  breadcrumb: string[];
  columns: Column[];
  initialData: any[];
}

const generateInitialData = (prefix: string) => [
  { id: '1', code: `${prefix}-001`, name: 'سجل تجريبي 1', date: '2024-05-01', status: 'نشط', notes: 'ملاحظات 1' },
  { id: '2', code: `${prefix}-002`, name: 'سجل تجريبي 2', date: '2024-05-02', status: 'نشط', notes: 'ملاحظات 2' },
  { id: '3', code: `${prefix}-003`, name: 'سجل تجريبي 3', date: '2024-05-03', status: 'غير نشط', notes: 'ملاحظات 3' },
  { id: '4', code: `${prefix}-004`, name: 'سجل تجريبي 4', date: '2024-05-04', status: 'نشط', notes: 'ملاحظات 4' },
  { id: '5', code: `${prefix}-005`, name: 'سجل تجريبي 5', date: '2024-05-05', status: 'مكتمل', notes: 'ملاحظات 5' },
  { id: '6', code: `${prefix}-006`, name: 'سجل تجريبي 6', date: '2024-05-06', status: 'نشط', notes: 'ملاحظات 6' },
];

const defaultColumns: Column[] = [
  { key: 'code', label: 'الكود' },
  { key: 'name', label: 'الاسم/الوصف' },
  { key: 'date', label: 'التاريخ' },
  { key: 'status', label: 'الحالة' },
  { key: 'notes', label: 'ملاحظات' },
];

export const warehousePagesConfig: PageConfig[] = [
  // 1. بيانات أساسية
  { path: 'items', title: 'الأصناف', breadcrumb: ['المخازن', 'بيانات أساسية', 'الأصناف'], columns: defaultColumns, initialData: generateInitialData('ITM') },
  { path: 'stores', title: 'المخازن', breadcrumb: ['المخازن', 'بيانات أساسية', 'المخازن'], columns: defaultColumns, initialData: generateInitialData('STR') },
  { path: 'items-map', title: 'خريطة الأصناف', breadcrumb: ['المخازن', 'بيانات أساسية', 'خريطة الأصناف'], columns: defaultColumns, initialData: generateInitialData('MAP') },
  { path: 'units', title: 'وحدات القياس', breadcrumb: ['المخازن', 'بيانات أساسية', 'وحدات القياس'], columns: defaultColumns, initialData: generateInitialData('UNT') },

  // 2. الضبط
  { path: 'bulk-edit', title: 'تعديل مجمع للأصناف', breadcrumb: ['المخازن', 'الضبط', 'تعديل مجمع للأصناف'], columns: defaultColumns, initialData: generateInitialData('BLK') },
  { path: 'opening-cost', title: 'تكلفة الوحدة الافتتاحية', breadcrumb: ['المخازن', 'الضبط', 'تكلفة الوحدة الافتتاحية'], columns: defaultColumns, initialData: generateInitialData('COST') },
  { path: 'inventory-count', title: 'الجرد المخزني', breadcrumb: ['المخازن', 'الضبط', 'الجرد المخزني'], columns: defaultColumns, initialData: generateInitialData('INV') },
  { path: 'categories', title: 'تصنيفات الأصناف', breadcrumb: ['المخازن', 'الضبط', 'تصنيفات الأصناف'], columns: defaultColumns, initialData: generateInitialData('CAT') },
  { path: 'activation', title: 'تنشيط الأصناف', breadcrumb: ['المخازن', 'الضبط', 'تنشيط الأصناف'], columns: defaultColumns, initialData: generateInitialData('ACT') },
  { path: 'reorder-limit', title: 'حد إعادة الطلب', breadcrumb: ['المخازن', 'الضبط', 'حد إعادة الطلب'], columns: defaultColumns, initialData: generateInitialData('LMT') },

  // 3. أوامر الشغل
  { path: 'receipt', title: 'وارد بضاعة', breadcrumb: ['المخازن', 'أوامر الشغل', 'استلام', 'وارد بضاعة'], columns: defaultColumns, initialData: generateInitialData('REC') },
  { path: 'sales-returns', title: 'مردودات مبيعات', breadcrumb: ['المخازن', 'أوامر الشغل', 'استلام', 'مردودات مبيعات'], columns: defaultColumns, initialData: generateInitialData('SRT') },
  { path: 'receive-transfer', title: 'استلام تحويل بضاعة', breadcrumb: ['المخازن', 'أوامر الشغل', 'استلام', 'استلام تحويل بضاعة'], columns: defaultColumns, initialData: generateInitialData('RTF') },
  { path: 'issue', title: 'صرف بضاعة', breadcrumb: ['المخازن', 'أوامر الشغل', 'صرف', 'صرف بضاعة'], columns: defaultColumns, initialData: generateInitialData('ISS') },
  { path: 'purchase-returns', title: 'مردودات مشتريات', breadcrumb: ['المخازن', 'أوامر الشغل', 'صرف', 'مردودات مشتريات'], columns: defaultColumns, initialData: generateInitialData('PRT') },
  { path: 'transfer', title: 'تحويل بضاعة', breadcrumb: ['المخازن', 'أوامر الشغل', 'صرف', 'تحويل بضاعة'], columns: defaultColumns, initialData: generateInitialData('TRF') },
  { path: 'transfer-request', title: 'طلب تحويل بضاعة', breadcrumb: ['المخازن', 'أوامر الشغل', 'صرف', 'طلب تحويل بضاعة'], columns: defaultColumns, initialData: generateInitialData('TRQ') },
  { path: 'opening-balance', title: 'رصيد افتتاحي', breadcrumb: ['المخازن', 'أوامر الشغل', 'افتتاح', 'رصيد افتتاحي'], columns: defaultColumns, initialData: generateInitialData('OPN') },

  // 4. تقارير
  { path: 'reports/balances', title: 'تقرير أرصدة المخازن', breadcrumb: ['المخازن', 'تقارير', 'تقرير أرصدة المخازن'], columns: defaultColumns, initialData: generateInitialData('RPT-BAL') },
  { path: 'reports/cost', title: 'تقرير تكلفة المخزون', breadcrumb: ['المخازن', 'تقارير', 'تقرير تكلفة المخزون'], columns: defaultColumns, initialData: generateInitialData('RPT-CST') },
  { path: 'reports/item-card', title: 'سجل الحركات المخزنية', breadcrumb: ['المخازن', 'تقارير', 'سجل الحركات المخزنية'], columns: defaultColumns, initialData: generateInitialData('RPT-CRD') },
  { path: 'reports/detailed-item-card', title: 'بطاقة صنف المخزن مفصلة', breadcrumb: ['المخازن', 'تقارير', 'بطاقة صنف المخزن مفصلة'], columns: defaultColumns, initialData: generateInitialData('RPT-DTL') },
  { path: 'reports/work-orders', title: 'تقرير أوامر شغل', breadcrumb: ['المخازن', 'تقارير', 'تقرير أوامر شغل'], columns: defaultColumns, initialData: generateInitialData('RPT-WO') },
  { path: 'reports/available-serials', title: 'تقرير سرايل الأصناف المتاحة', breadcrumb: ['المخازن', 'تقارير', 'تقرير سرايل الأصناف المتاحة'], columns: defaultColumns, initialData: generateInitialData('RPT-SRL') },
  { path: 'reports/serial-check', title: 'الكشف عن مسلسل صنف', breadcrumb: ['المخازن', 'تقارير', 'الكشف عن مسلسل صنف'], columns: defaultColumns, initialData: generateInitialData('RPT-CHK') },
  { path: 'reports/item-sales', title: 'تقرير مبيعات الأصناف', breadcrumb: ['المخازن', 'تقارير', 'تقرير مبيعات الأصناف'], columns: defaultColumns, initialData: generateInitialData('RPT-SLS') },
  { path: 'reports/consolidated-sales', title: 'تقرير مجمع مبيعات الأصناف', breadcrumb: ['المخازن', 'تقارير', 'تقرير مجمع مبيعات الأصناف'], columns: defaultColumns, initialData: generateInitialData('RPT-CSL') },
  { path: 'reports/aging', title: 'أعمار المخزون', breadcrumb: ['المخازن', 'تقارير', 'أعمار المخزون'], columns: defaultColumns, initialData: generateInitialData('RPT-AGE') },

  // 5. التصديقات
  { path: 'approvals', title: 'تصديقات', breadcrumb: ['المخازن', 'التصديقات', 'تصديقات'], columns: defaultColumns, initialData: generateInitialData('APV') },
];
