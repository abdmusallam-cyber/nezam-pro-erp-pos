import { Column } from '../components/GenericDataPage';

export interface PurchasesPageConfig {
  path: string;
  title: string;
  breadcrumb: string[];
  columns: Column[];
  initialData: any[];
}

export const purchasesPagesConfig: PurchasesPageConfig[] = [
  // 1. البيانات الأساسية
  {
    path: 'suppliers-data',
    title: 'الموردين',
    breadcrumb: ['المشتريات', 'بيانات أساسية', 'الموردين'],
    columns: [
      { key: 'code', label: 'كود المورد' },
      { key: 'name', label: 'اسم المورد' },
      { key: 'phone', label: 'الهاتف الرئيسي' },
      { key: 'limit', label: 'سقف المديونية المسموح' },
      { key: 'balance', label: 'الرصيد الدائن الحالي' },
      { key: 'status', label: 'حالة التعامل' }
    ],
    initialData: [
      { id: '1', code: 'SUP-4001', name: 'الشركة المتحدة للمعدات والأجهزة التقنية', phone: '0112345678', limit: '250,000 SAR', balance: '87,200 SAR', status: 'نشط' },
      { id: '2', code: 'SUP-4002', name: 'مؤسسة حلول النظم والشبكات والكمبيوتر', phone: '0126754321', limit: '150,000 SAR', balance: '124,000 SAR', status: 'نشط' },
      { id: '3', code: 'SUP-4003', name: 'شركة التوريد المتكامل للخدمات والبرمجيات', phone: '0139876543', limit: '500,000 SAR', balance: '0 SAR', status: 'نشط' },
      { id: '4', code: 'SUP-4004', name: 'مستورد الشرق الإلكتروني للألعاب والقطع التالفة', phone: '0551234987', limit: '50,000 SAR', balance: '3,100 SAR', status: 'موقوف مؤقتاً' }
    ]
  },
  {
    path: 'buyers',
    title: 'مسؤول شراء',
    breadcrumb: ['المشتريات', 'بيانات أساسية', 'مسؤول شراء'],
    columns: [
      { key: 'code', label: 'كود المسؤول' },
      { key: 'name', label: 'اسم الموظف المسؤول' },
      { key: 'phone', label: 'رقم الجوال' },
      { key: 'level', label: 'صلاحية الشراء المالي' },
      { key: 'assigned_cats', label: 'الأقسام الموكلة إليه' },
      { key: 'status', label: 'الحالة الإدارية' }
    ],
    initialData: [
      { id: '1', code: 'BUY-01', name: 'عبد الرحمن صالح القرني', phone: '0504443322', level: 'حتى 100,000 SAR', assigned_cats: 'أجهزة كمبيوتر ولابتوبات وشاشات', status: 'نشط' },
      { id: '2', code: 'BUY-02', name: 'يوسف بن عبد الله الشمري', phone: '0547778899', level: 'مفتوح (شراء كلي)', assigned_cats: 'سيرفرات وحزم حلول سحابية متكاملة', status: 'نشط' },
      { id: '3', code: 'BUY-03', name: 'فهد سيف السهلي', phone: '0568881122', level: 'حتى 30,000 SAR', assigned_cats: 'أكسسوارات وقطع ملحقة وقطع غيار', status: 'نشط' }
    ]
  },

  // 2. الضبط
  {
    path: 'supplier-settings',
    title: 'بيانات المورد (الضبط)',
    breadcrumb: ['المشتريات', 'الضبط', 'تهيئة بيانات الموردين وبطبيعتها'],
    columns: [
      { key: 'code', label: 'كود الإجراء' },
      { key: 'setting_name', label: 'اسم إعداد الضبط والمشتريات' },
      { key: 'val', label: 'القيمة الحالية المفعلة' },
      { key: 'group_responsible', label: 'المجموعة الموجه إليها الإعداد' },
      { key: 'notes', label: 'شرح الغرض التفصيلي للضبط' }
    ],
    initialData: [
      { id: '1', code: 'SET-S01', setting_name: 'إلزامية إدخال الرقم الضريبي للطلب والشراء للمورد', val: 'نعم (إلزامي دماً)', group_responsible: 'المشتريات والحسابات والتدقيق والمستندات', notes: 'يمنع تسجيل وحفظ أي مورد بدون رقم ضريبي رسمي يتألف من 15 خانة ليتلائم مع متطلبات هيئة الزكاة والضريبة والجمارك' },
      { id: '2', code: 'SET-S02', setting_name: 'الفترة الزمنية الافتراضية للتحذير من توريد متأخر', val: '5 أيام من تاريخ الشحن المتفق', group_responsible: 'التحكم بالمواد والناقل اللوجستي والمستودع', notes: 'يرسل النظام إشعارات تلقائية عبر البريد لمسؤول الشراء لمعالجة التأخير بشكل فوري مع المورد المعني' },
      { id: '3', code: 'SET-S03', setting_name: 'السماح بتجاوز سقف مديونية المورد في إصدار الأوامر', val: 'يتطلب موافقة المدير المالي', group_responsible: 'المدير المالي التنفيذي العام', notes: 'طريقة المعالجة عندما تتعدى الفاتورة المستندة الحد الائتماني المألوف والمسجل ببيانات المورد الأساسية' }
    ]
  },

  // 3. مستندات
  {
    path: 'purchase-orders',
    title: 'أمر شراء',
    breadcrumb: ['المشتريات', 'مستندات', 'أمر شراء (PO)'],
    columns: [
      { key: 'code', label: 'رقم أمر الشراء' },
      { key: 'supplier', label: 'اسم المورد المستهدَف' },
      { key: 'date', label: 'تاريخ طلب الأمر' },
      { key: 'delivery_date', label: 'تاريخ الاستلام المتوقع' },
      { key: 'total', label: 'إجمالي القيمة المالية' },
      { key: 'status', label: 'حالة الأمر الإدارية' }
    ],
    initialData: [
      { id: '1', code: 'PO-2026-001', supplier: 'الشركة المتحدة للمعدات والأجهزة التقنية', date: '2026-06-01', delivery_date: '2026-06-10', total: '45,200 SAR', status: 'تم التوريد والاستلام بالكامل' },
      { id: '2', code: 'PO-2026-002', supplier: 'مؤسسة حلول النظم والشبكات والكمبيوتر', date: '2026-06-12', delivery_date: '2026-06-20', total: '98,000 SAR', status: 'جاري الشحن والنقل اللوجستي' },
      { id: '3', code: 'PO-2026-003', supplier: 'شركة التوريد المتكامل للخدمات والبرمجيات', date: '2026-06-14', delivery_date: '2026-06-25', total: '15,500 SAR', status: 'قيد الاعتماد من المشتري والمحاسب' }
    ]
  },
  {
    path: 'purchase-returns',
    title: 'مرتجع مشتريات',
    breadcrumb: ['المشتريات', 'مستندات', 'مرتجع مشتريات للموردين'],
    columns: [
      { key: 'code', label: 'رقم سند المرتجع' },
      { key: 'po_code', label: 'أمر الشراء المرتبط الأصلي' },
      { key: 'supplier', label: 'اسم المورد' },
      { key: 'date', label: 'تاريخ السند' },
      { key: 'total', label: 'القيمة المرتجعة المستردة' },
      { key: 'status', label: 'حالة الاعتماد والرد للدائنية' }
    ],
    initialData: [
      { id: '1', code: 'PRT-26-001', po_code: 'PO-2026-001', supplier: 'الشركة المتحدة للمعدات والأجهزة التقنية', date: '2026-06-05', total: '2,400 SAR', status: 'معتمد ومُستلم إشعار دائن بالفعل' },
      { id: '2', code: 'PRT-26-002', po_code: 'PO-2026-002', supplier: 'مؤسسة حلول النظم والشبكات والكمبيوتر', date: '2026-06-14', total: '5,500 SAR', status: 'قيد المراجعة الفنية بالتصديقات' }
    ]
  },

  // 4. تصديقات
  {
    path: 'purchase-approvals',
    title: 'تصديقات المشتريات',
    breadcrumb: ['المشتريات', 'تصديقات', 'تصديقات واعتماد طلبات المشتريات والـ PO'],
    columns: [
      { key: 'code', label: 'رقم طلب التصديق' },
      { key: 'po_code', label: 'أمر الشراء المقترن' },
      { key: 'buyer', label: 'مسؤول الشراء مقدم الطلب' },
      { key: 'supplier', label: 'المورد المعين للشراء' },
      { key: 'val', label: 'المبلغ الإجمالي المالي الكلي' },
      { key: 'status', label: 'حالة الاعتماد الحالية' }
    ],
    initialData: [
      { id: '1', code: 'APP-PO-01', po_code: 'PO-2026-002', buyer: 'عبد الرحمن صالح القرني', supplier: 'مؤسسة حلول النظم والشبكات والكمبيوتر', val: '98,000 SAR', status: 'تمت الموافقة من المدير المباشر وبانتظار التوقيع' },
      { id: '2', code: 'APP-PO-02', po_code: 'PO-2026-003', buyer: 'فهد سيف السهلي', supplier: 'شركة التوريد المتكامل للخدمات والبرمجيات', val: '15,500 SAR', status: 'معتمد بانتظام وصالح للاستلام والمكاتبة' }
    ]
  },
  {
    path: 'return-approvals',
    title: 'تصديقات المرتجعات',
    breadcrumb: ['المشتريات', 'تصديقات', 'تصديقات واعتماد مرتجعات السلع للموردين'],
    columns: [
      { key: 'code', label: 'رقم طلب التصديق' },
      { key: 'return_code', label: 'رقم سند المرتجع المرتبط' },
      { key: 'buyer', label: 'مقدم طلب المرتجع الفني' },
      { key: 'supplier', label: 'المورد المستعِد للاسترجاع' },
      { key: 'val', label: 'القيمة المالية المسترجعة المقدرة' },
      { key: 'status', label: 'الحالة الحالية والتنفيذ' }
    ],
    initialData: [
      { id: '1', code: 'APP-RET-01', return_code: 'PRT-26-001', buyer: 'عبد الرحمن صالح القرني', supplier: 'الشركة المتحدة للمعدات والأجهزة التقنية', val: '2,400 SAR', status: 'موافق عليه ومثبت دائنية الحساب' },
      { id: '2', code: 'APP-RET-02', return_code: 'PRT-26-002', buyer: 'فهد سيف السهلي', supplier: 'مؤسسة حلول النظم والشبكات والكمبيوتر', val: '5,500 SAR', status: 'معلق للدراسة وحزم الإرسال والتحقق' }
    ]
  },

  // 5. تقارير
  {
    path: 'orders-report',
    title: 'تقرير أوامر المشتريات',
    breadcrumb: ['المشتريات', 'تقارير', 'تقرير أوامر المشتريات وحالتها الدورية العميقة'],
    columns: [
      { key: 'code', label: 'المرجع التحليلي' },
      { key: 'time_period', label: 'فترة قياس الأوامر' },
      { key: 'total_orders', label: 'أوامر معلقة' },
      { key: 'shipped_orders', label: 'أوامر جاري شحنها' },
      { key: 'completed_orders', label: 'أوامر مكتملة وموردة' },
      { key: 'summary_status', label: 'ملخص الحصيلة الإدارية' }
    ],
    initialData: [
      { id: '1', code: 'PO-STAT-01', time_period: 'من تاريخ 2026-06-01 وحتى 2026-06-14', total_orders: '4 أوامر معلقة', shipped_orders: '2 شحن لوجستي', completed_orders: '12 مستلم بالكامل ومورد', summary_status: 'الحركة تحت السيطرة وتسريحات الموانئ والجمارك نشطة بنسبة 100%' }
    ]
  },
  {
    path: 'purchases-report',
    title: 'تقرير المشتريات',
    breadcrumb: ['المشتريات', 'تقارير', 'تقرير المشتريات والمبالغ المصروفة التراكمية والتفصيلية'],
    columns: [
      { key: 'code', label: 'معرف التقرير' },
      { key: 'category', label: 'فئة التوريد والإنتاج والتصنيف' },
      { key: 'total_spent', label: 'إجمالي المشتريات النقدية والآجلة' },
      { key: 'return_deductions', label: 'خصم مرتجع المشتريات والسلع التالفة' },
      { key: 'net_purchases', label: 'صافي قيمة المشتريات الحقيقية والتكاليف' },
      { key: 'top_vendor', label: 'المورد الرئيسي الأكثر تعاملاً' }
    ],
    initialData: [
      { id: '1', code: 'RPT-PUR-101', category: 'أجهزة الكمبيوتر واللابتوبات والقطع الطرفية وسيرفرات المؤسسة', total_spent: '450,000 SAR', return_deductions: '12,000 SAR مرتجعات', net_purchases: '438,000 SAR صافية', top_vendor: 'شركة التوريد المتكامل للخدمات البرمجية والحلول' },
      { id: '2', code: 'RPT-PUR-102', category: 'أكسسوارات إلكترونية ومقابس فنية وأسلاك تكميلية للتركيب', total_spent: '75,000 SAR', return_deductions: '3,400 SAR مرتجعات', net_purchases: '71,600 SAR صافية', top_vendor: 'الشركة المتحدة للمعدات والأجهزة التقنية المعززة' }
    ]
  }
];
