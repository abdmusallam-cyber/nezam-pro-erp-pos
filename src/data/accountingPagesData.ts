import { Column } from '../components/GenericDataPage';

export interface AccountingPageConfig {
  path: string;
  title: string;
  breadcrumb: string[];
  columns: Column[];
  initialData: any[];
}

export const accountingPagesConfig: AccountingPageConfig[] = [
  // 1. بيانات أساسية وضبط -> بيانات أساسية
  {
    path: 'coa',
    title: 'دليل الحسابات',
    breadcrumb: ['الحسابات', 'بيانات أساسية', 'دليل الحسابات'],
    columns: [
      { key: 'account_code', label: 'كود الحساب' },
      { key: 'account_name', label: 'اسم الحساب في الدليل' },
      { key: 'type', label: 'نوع الحساب' },
      { key: 'nature', label: 'طبيعة الحساب' },
      { key: 'balance', label: 'الرصيد المالي الحالي' },
      { key: 'status', label: 'الحالة الإدارية' }
    ],
    initialData: [
      { id: '1', account_code: '1101001', account_name: 'الصندوق الرئيسي للمركز الرئيسي', type: 'أصول متداولة', nature: 'مدين', balance: '124,500 SAR', status: 'نشط' },
      { id: '2', account_code: '1102001', account_name: 'حساب مصرف الراجحي الجاري - 9876', type: 'أصول متداولة', nature: 'مدين', balance: '1,560,000 SAR', status: 'نشط' },
      { id: '3', account_code: '2101001', account_name: 'الموردين - ذمم دائنة تجارية عامة', type: 'خصوم متداولة', nature: 'دائن', balance: '340,000 SAR', status: 'نشط' },
      { id: '4', account_code: '1103001', account_name: 'العملاء - ذمم مدينة تجارية عامة', type: 'أصول متداولة', nature: 'مدين', balance: '482,000 SAR', status: 'نشط' },
      { id: '5', account_code: '3101001', account_name: 'رأس المال المدفوع والمصرح به', type: 'حقوق ملكية', nature: 'دائن', balance: '2,000,000 SAR', status: 'نشط' }
    ]
  },
  {
    path: 'cost-centers',
    title: 'مراكز التكلفة',
    breadcrumb: ['الحسابات', 'بيانات أساسية', 'مراكز التكلفة'],
    columns: [
      { key: 'code', label: 'كود المركز' },
      { key: 'name', label: 'اسم مركز التكلفة' },
      { key: 'manager', label: 'المدير المسؤول الفني' },
      { key: 'belonging', label: 'الفرع/القسم التابع له' },
      { key: 'budget', label: 'الميزانية التقديرية الحالية' },
      { key: 'status', label: 'الحالة' }
    ],
    initialData: [
      { id: '1', code: 'CC-001', name: 'قسم المبيعات والتسويق الرقمي المباشر', manager: 'صالح فهد السديري', belonging: 'فرع الرياض الرئيسي', budget: '150,050 SAR', status: 'نشط' },
      { id: '2', code: 'CC-002', name: 'قسم الدعم الفني والصيانة والتشغيل والشبكات', manager: 'سامي بن عبد العزيز الهديب', belonging: 'فرع المنطقة الغربية - جدة', budget: '80,000 SAR', status: 'نشط' },
      { id: '3', code: 'CC-003', name: 'المكتب التنفيذي الإداري للتطوير والبحث', manager: 'منى محمد المطلق', belonging: 'الإدارة العامة والمقر الرئيسي', budget: '200,000 SAR', status: 'نشط' }
    ]
  },
  {
    path: 'currencies',
    title: 'العملات',
    breadcrumb: ['الحسابات', 'بيانات أساسية', 'العملات وصرف العملة الافتراضية'],
    columns: [
      { key: 'code', label: 'الرمز' },
      { key: 'name', label: 'اسم العملة' },
      { key: 'exchange_rate', label: 'سعر الصرف لـ SAR' },
      { key: 'is_base', label: 'العملة الأساسية للنظام' },
      { key: 'symbol', label: 'العلامة الرمزية' }
    ],
    initialData: [
      { id: '1', code: 'SAR', name: 'الريال السعودي', exchange_rate: '1.0000', is_base: 'نعم (الأساسية)', symbol: 'ر.س' },
      { id: '2', code: 'USD', name: 'الدولار الأمريكي', exchange_rate: '3.7500', is_base: 'لا', symbol: '$' },
      { id: '3', code: 'EUR', name: 'اليورو الأوروبي', exchange_rate: '4.0200', is_base: 'لا', symbol: '€' },
      { id: '4', code: 'AED', name: 'الدرهم الإماراتي', exchange_rate: '1.0210', is_base: 'لا', symbol: 'د.إ' }
    ]
  },
  {
    path: 'check-stages-taxes',
    title: 'مراحل الشيكات والضرائب',
    breadcrumb: ['الحسابات', 'بيانات أساسية', 'جدولة مراحل الشيكات ونسب الضرائب ومصادرها'],
    columns: [
      { key: 'code', label: 'كود المؤشر' },
      { key: 'name', label: 'الضريبة / مرحلة الشيك' },
      { key: 'type', label: 'التصنيف الإداري المالي' },
      { key: 'value_percentage', label: 'النسبة والتعريفة / المتطلبات الإلزامية' },
      { key: 'accounts_assigned', label: 'الحساب الوسيط المقترن' }
    ],
    initialData: [
      { id: '1', code: 'TAX-VAT15', name: 'ضريبة القيمة المضافة لسلع التجزئة والخدمات العامة', type: 'ضريبة مخرجات ومدخلات', value_percentage: '15%', accounts_assigned: '2204001 - حساب الامتثال الضريبي المستحق' },
      { id: '2', code: 'CHK-STG01', name: 'شيكات برسم التحصيل المصرفي', type: 'مرحلة شيك وارد', value_percentage: 'خطوة تلي الاستلام وقبل الإيداع الفعلي', accounts_assigned: '1105001 - حساب شيكات برسم التحصيل' },
      { id: '3', code: 'CHK-STG02', name: 'شيكات مرتجعة لعدم كفاية الرصيد', type: 'مرحلة شيك مرفوض والعودة للدائنية', value_percentage: 'خطوة التسوية وإعادتها لحساب كشف العميل', accounts_assigned: '1103001 - العميل المعني للتسوية مباشرة' }
    ]
  },

  // 1. بيانات أساسية وضبط -> الضبط (الإعدادات)
  {
    path: 'activate-accounts',
    title: 'تنشيط الحسابات',
    breadcrumb: ['الحسابات', 'الضبط', 'أداة تنشيط وتجميد الحسابات الفرعية والمؤقتة'],
    columns: [
      { key: 'code', label: 'كود الحساب' },
      { key: 'name', label: 'الحساب الرئيسي/الفرعي المعزز' },
      { key: 'activation_status', label: 'حالة التنشيط الفعالة' },
      { key: 'last_used', label: 'تاريخ آخر تعامل حقيقي' },
      { key: 'authorizer', label: 'معتمد قفل الحساب وتنشيطه' }
    ],
    initialData: [
      { id: '1', code: '1101002', name: 'صندوق فرع المنطقة الجنوبية بخميس مشيط', activation_status: 'مفعل لاستقبال سندات القبض والصرف', last_used: '2026-06-13', authorizer: 'أحمد غانم الرويلي' },
      { id: '2', code: '1101009', name: 'عهدة الموظف رائد علي البقمي الطارئة', activation_status: 'موقوف مؤقتاً لتخطي العهدة المحدودة', last_used: '2026-05-30', authorizer: 'سليمان خالد المحاسب' },
      { id: '3', code: '1102008', name: 'حساب بنك الإنماء للأعمال الاستثمارية والمحافظ', activation_status: 'غير مفعل (في مرحلة الفتح والتفويض الرسمي)', last_used: 'بلا حركات سابقة', authorizer: 'المدير المالي والامتثال' }
    ]
  },
  {
    path: 'modify-chart',
    title: 'تعديل الدليل',
    breadcrumb: ['الحسابات', 'الضبط', 'أدوات هيكلة وتحديث دليل الحسابات الشامل'],
    columns: [
      { key: 'action_code', label: 'رمز التعديل والتوجيه' },
      { key: 'account_target', label: 'الحساب المستهدف بالتصحيح' },
      { key: 'modification_type', label: 'نوع الإجراء الهيكلي' },
      { key: 'old_parent', label: 'التبعية المصنفة القديمة' },
      { key: 'new_parent', label: 'التبعية المصنفة الجديدة المستهدفة' }
    ],
    initialData: [
      { id: '1', action_code: 'MOD-CH01', account_target: 'حساب مجمع استهلاك سيارات الإدارة والمندوبين', modification_type: 'نقل تبعية الحساب إلى فئة مجمعات استهلاك الأصول', old_parent: 'أصول ثابتة مباشرة', new_parent: 'أصول غير متداولة مقابلة ومخصومة' },
      { id: '2', action_code: 'MOD-CH02', account_target: 'حساب مصروفات اشتراكات البرمجيات والمبيعات Cloud', modification_type: 'إعادة تسمية وتصنيف لملائمة التقويم الجديد', old_parent: 'مصروفات متنوعة', new_parent: 'مصاريف التسويق وتشغيل المواقع والاتصالات' }
    ]
  },
  {
    path: 'opening-entry',
    title: 'القيد الافتتاحي',
    breadcrumb: ['الحسابات', 'الضبط', 'تسجيل القيد الافتتاحي وبدء الدورة المالية'],
    columns: [
      { key: 'entry_no', label: 'رقم القيد الافتتاحي' },
      { key: 'date', label: 'تاريخ بداية السنة المالية' },
      { key: 'debit_total', label: 'إجمالي الطرف المدين المقروء' },
      { key: 'credit_total', label: 'إجمالي الطرف الدائن المقروء' },
      { key: 'difference', label: 'فرق التوازن الكلي' },
      { key: 'status', label: 'حالة تثبيت القيد' }
    ],
    initialData: [
      { id: '1', entry_no: 'OPN-2026-01', date: '2026-01-01', debit_total: '5,000,000 SAR', credit_total: '5,000,000 SAR', difference: '0.00 SAR (متوازن تماماً)', status: 'مرحل ومقفل في بداية الفترة' }
    ]
  },
  {
    path: 'cashflow-statement-settings',
    title: 'إعدادات التدفق النقدي والقوائم المالي',
    breadcrumb: ['الحسابات', 'الضبط', 'تحديث قنوات التدفقات النقدية وقوائم المركز المالي للشركات'],
    columns: [
      { key: 'config_id', label: 'رقم الضبط والتهيئة' },
      { key: 'report_section', label: 'القسم المستهدف في بيان القوائم' },
      { key: 'line_item', label: 'البند الموجه أو الصدر' },
      { key: 'mapping_rules', label: 'قواعد التوجيه من الدليل مباشرة' },
      { key: 'multiplier_sign', label: 'معامل الحساب الرياضي' }
    ],
    initialData: [
      { id: '1', config_id: 'CFG-CF01', report_section: 'تدفقات نقدية من الأنشطة التشغيلية', line_item: 'الصافي من النقد المحصل من العملاء والموردين', mapping_rules: 'حساب الصناديق والبنوك + حركة حسابات ذمم العملاء', multiplier_sign: '(+) زيادة طردية' },
      { id: '2', config_id: 'CFG-CF02', report_section: 'تدفقات نقدية من الأنشطة الاستثمارية', line_item: 'شراء قطع ومباني وسيرفرات وتطوير ملموس', mapping_rules: 'حركات الأصول الثابتة الإضافية خلال العام بأكمله', multiplier_sign: '(-) خصم وطرح مالي' },
      { id: '3', config_id: 'CFG-CF03', report_section: 'قائمة الدخل ونتائج أعمال السنة', line_item: 'صافي أرباح الاستغلال والبيع والسلع المتاحة للبيع', mapping_rules: 'حسابات الإيرادات المباشرة مطروحاً منها تكلفة المبيعات', multiplier_sign: '(+) توازن الأرباح' }
    ]
  },

  // 2. مستندات وعمليات -> النقدية والتحصيل
  {
    path: 'cash-receipts-payments',
    title: 'استلام وصرف النقدية والدفع',
    breadcrumb: ['الحسابات', 'مستندات وعمليات', 'سندات استلام وصرف المبالغ النقدية الفورية والتحصيل'],
    columns: [
      { key: 'voucher_no', label: 'رقم السند/المستند' },
      { key: 'type', label: 'نوع السند المالي' },
      { key: 'recipient', label: 'المقبوض منه / المستلم المالي' },
      { key: 'date', label: 'تاريخ استلام/صرف السند' },
      { key: 'amount', label: 'المبلغ المستحق' },
      { key: 'payment_method', label: 'طريقة الدفع الحقيقية' },
      { key: 'status', label: 'حالة السند والتحصيل' }
    ],
    initialData: [
      { id: '1', voucher_no: 'VCH-RP-1001', type: 'سند قبض واستلام نقدية', recipient: 'مؤسسة الرياض للتوريد والتعقيد الرقمي', date: '2026-06-12', amount: '22,400 SAR', payment_method: 'تحويل مصرفية سريع لبنك الراجحي', status: 'معتمد ومرحل بالكامل' },
      { id: '2', voucher_no: 'VCH-RP-1002', type: 'سند صرف نقدي', recipient: 'صيانة مكيفات الإدارة والمبنى وقطع غيار شائعة', date: '2026-06-14', amount: '3,500 SAR', payment_method: 'نقد من صندوق فرع الرياض', status: 'معتمد ومرحل بالكامل' },
      { id: '3', voucher_no: 'VCH-RP-1003', type: 'سند قبض نقدي', recipient: 'محصل المبيعات العميل فواز يوسف الحربي', date: '2026-06-14', amount: '12,000 SAR', payment_method: 'شيك مصرفي آجل', status: 'بانتظار التحصيل والصرف وبمراحله' }
    ]
  },
  {
    path: 'receivables-payables-bills',
    title: 'أوراق القبض والدفع',
    breadcrumb: ['الحسابات', 'مستندات وعمليات', 'إدارة وتسجيل أوراق القبض وأوراق الدفع (الكمبيالات والسندات للأمر)'],
    columns: [
      { key: 'bill_no', label: 'رقم ورقة القبض/الدفع' },
      { key: 'type', label: 'التوجيه المالي' },
      { key: 'party', label: 'الطرف الثاني المالي الملتزم' },
      { key: 'issue_date', label: 'تاريخ تحرير السند' },
      { key: 'due_date', label: 'تاريخ الاستحقاق الملزم' },
      { key: 'amount', label: 'القيمة المالية المسجلة' },
      { key: 'status', label: 'الحالة الإدارية' }
    ],
    initialData: [
      { id: '1', bill_no: 'BILL-REC-201', type: 'ورقة قبض (مستحقة لنا)', party: 'مكتب الوفاق للخدمات الاستشارية والتقنية', issue_date: '2026-06-01', due_date: '2026-09-01', amount: '85,000 SAR', status: 'فعالة ومخزنة بخزينة الأوراق' },
      { id: '2', bill_no: 'BILL-PAY-301', type: 'ورقة دفع (مستحقة علينا)', party: 'المورد التقني المتحدة للحاسب الشامل', issue_date: '2026-06-10', due_date: '2026-08-10', amount: '120,000 SAR', status: 'مقترنة بالاعتماد المالي المباشر' }
    ]
  },
  {
    path: 'print-pass-checks',
    title: 'تمرير أو طباعة الشيكات',
    breadcrumb: ['الحسابات', 'مستندات وعمليات', 'حركات تمرير الشيكات للبنوك وتجهيز طباعتها الدقيقة'],
    columns: [
      { key: 'check_no', label: 'رقم الشيك المصرفي' },
      { key: 'bank_name', label: 'البنك المسحوب عليه ومصدر الشيك' },
      { key: 'beneficiary', label: 'المستفيد الأول (الاسم المطبوع)' },
      { key: 'amount', label: 'قيمة الشيك الحقيقية' },
      { key: 'release_date', label: 'تاريخ الإصدار وتجهيزه' },
      { key: 'action', label: 'الإجراء المالي المطبق' }
    ],
    initialData: [
      { id: '1', check_no: 'CHQ-991201', bank_name: 'البنك السعودي الفرنسي (BSF)', beneficiary: 'شركة التنمية المعززة للمقاولات المحدودة', amount: '56,000 SAR', release_date: '2026-06-12', action: 'تمت طباعة الشيك بالماكينة وجاهز للتوقيع' },
      { id: '2', check_no: 'CHQ-552304', bank_name: 'مصرف الراجحي للأعمال', beneficiary: 'الهيئة العامة للزكاة والضريبة والجمارك', amount: '34,220 SAR', release_date: '2026-06-14', action: 'تم تمرير الشيك للمقاصة وبالمرحلة 2' }
    ]
  },

  // 2. مستندات وعمليات -> القيود
  {
    path: 'journal-vouchers',
    title: 'قيد اليومية',
    breadcrumb: ['الحسابات', 'مستندات وعمليات', 'قيود اليومية العامة (JV) والتسويات المادية'],
    columns: [
      { key: 'entry_id', label: 'رقم قيد اليومية' },
      { key: 'ref_no', label: 'المرجع التابع أو المقارن' },
      { key: 'date', label: 'تاريخ القيد المالي' },
      { key: 'description', label: 'شرح وتفصيل القيد اليومي' },
      { key: 'value', label: 'القيمة المالية الكلية المتوازنة' },
      { key: 'status', label: 'الحالة المحاسبية للقيد' }
    ],
    initialData: [
      { id: '1', entry_id: 'JV-2026-0089', ref_no: 'REF-8877', date: '2026-06-10', description: 'إثبات مصروف الإيجار السنوي الدوري لفرع جدة لشهر يونيو واستحقاقه للمستلِم المالي', value: '18,000 SAR', status: 'معتمد ومرحل بالدفاتر التاريخية' },
      { id: '2', entry_id: 'JV-2026-0090', ref_no: 'REF-8890', date: '2026-06-14', description: 'تسوية فروقات توريد الفواتير وإجراء تعديل موازنة العملة لصالح المورد الرئيسي', value: '1,250 SAR', status: 'مسودة قيد المراجعة والتحقق' }
    ]
  },
  {
    path: 'recurring-journals',
    title: 'قيد اليومية المتكرر',
    breadcrumb: ['الحسابات', 'مستندات وعمليات', 'هيكلة وإصدار قيود اليومية المتكررة المؤتمتة بالتنفيذ'],
    columns: [
      { key: 'template_id', label: 'كود القالب التكراري' },
      { key: 'name', label: 'اسم القيد ومبرر تكراريته' },
      { key: 'frequency', label: 'دورية تكرار القيد المحاسبي' },
      { key: 'value', label: 'المبلغ المحدد الموحد' },
      { key: 'next_run', label: 'موعد التنفيذ المحاسبي القادم' },
      { key: 'status', label: 'حالة القالب المحتسب' }
    ],
    initialData: [
      { id: '1', template_id: 'REC-JV-01', name: 'قيد استهلاك الأصول الثابتة السلكية واللاسلكية والأثاث', frequency: 'شهرياً (نهاية كل شهر ميلادي وبانتظام)', value: '6,400 SAR', next_run: '2026-06-30', status: 'نشط ومنقذ بنهاية الفترة تلقائياً' },
      { id: '2', template_id: 'REC-JV-02', name: 'قيد توزيع وتخصيص بيمة التأمين الطبي الشامل للموظفين والمصانع', frequency: 'كل ربع سنة بوضوح مجمل بصفة كاملة', value: '45,000 SAR', next_run: '2026-06-30', status: 'نشط ويعمل بمهام الخلفية المحوسبة' }
    ]
  },

  // 2. مستندات وعمليات -> الفواتير الضريبية
  {
    path: 'tax-invoices',
    title: 'الفواتير الضريبية',
    breadcrumb: ['الحسابات', 'مستندات وعمليات', 'تتبع ومطابقة فواتير المبيعات الشاملة للمستودعات مع المرتجعات'],
    columns: [
      { key: 'invoice_no', label: 'رقم الفاتورة الضريبية وقبولها' },
      { key: 'type', label: 'نوع الفاتورة والعملية' },
      { key: 'client_name', label: 'اسم العميل / المورد' },
      { key: 'date', label: 'تاريخ صدور الفاتورة' },
      { key: 'net_before_vat', label: 'المبلغ غير شامل القيمة المضافة' },
      { key: 'vat_amount', label: 'مبلغ الضريبة المقررة (15%)' },
      { key: 'total_vat', label: 'الإجمالي الكافي للدفعة' }
    ],
    initialData: [
      { id: '1', invoice_no: 'TX-INV-80012', type: 'فاتورة مبيعات ضريبية مبسطة', client_name: 'شركة نجد للتوزيع والاستيراد المحدود', date: '2026-06-11', net_before_vat: '100,000 SAR', vat_amount: '15,000 SAR', total_vat: '115,000 SAR' },
      { id: '2', invoice_no: 'TX-INV-95040', type: 'فاتورة مشتريات ضريبية متكاملة', client_name: 'مؤسسة الرياض للتوريد والتعقيد الرقمي', date: '2026-06-13', net_before_vat: '40,000 SAR', vat_amount: '6,000 SAR', total_vat: '46,000 SAR' },
      { id: '3', invoice_no: 'TX-RET-5001', type: 'مرتجع مبيعات ضريبية مسجل', client_name: 'شركة نجد للتوزيع والاستيراد المحدود', date: '2026-06-14', net_before_vat: '10,000 SAR', vat_amount: '1,500 SAR', total_vat: '11,500 SAR' }
    ]
  },

  // 2. مستندات وعمليات -> عمليات
  {
    path: 'posting',
    title: 'الترحيل',
    breadcrumb: ['الحسابات', 'مستندات وعمليات', 'خطوة ترحيل سندات القبض والصرف والمستندات لدفتر الأستاذ العام المتكامل'],
    columns: [
      { key: 'post_no', label: 'رمز الترحيل الدوري' },
      { key: 'source_doc', label: 'المستند المصدر ونوعه' },
      { key: 'date_range', label: 'فترة الحساب المالي المختار' },
      { key: 'items_count', label: 'عدد القيود المكتشفة للتسوية' },
      { key: 'posted_by', label: 'مسؤول الترحيل والامتثال' },
      { key: 'status', label: 'حالة الترحيل والاعتماد بالدفتر' }
    ],
    initialData: [
      { id: '1', post_no: 'PST-1102', source_doc: 'فواتير وسندات تحصيل مبيعات التجزئة والآجل', date_range: 'الفترة من 2026-06-01 حتى 2026-06-10', items_count: '42 فاتورة وسند قبض مالي', posted_by: 'عبد الرحمن الشثري المحاسب المدير', status: 'تم الترحيل بالكامل وإغلاق الفترة بنجاح' },
      { id: '2', post_no: 'PST-1103', source_doc: 'فواتير وسندات صرف مشتريات للماتيريال الأساسي', date_range: 'الفترة من 2026-06-10 حتى 2026-06-14', items_count: '15 سند صرف ومشتريات', posted_by: 'عبد الرحمن الشثري المحاسب المدير', status: 'قيد الفحص والمطابقة والتحقق المادي المالي' }
    ]
  },
  {
    path: 'check-management',
    title: 'إدارة الشيكات',
    breadcrumb: ['الحسابات', 'مستندات وعمليات', 'أداة تعقب وإدارة الشيكات الصادرة والواردة وتفاصيل استحقاقها'],
    columns: [
      { key: 'check_id', label: 'كود حركة الشيك' },
      { key: 'direction', label: 'نوع حركة الشيك المقدرة' },
      { key: 'check_no', label: 'رقم الشيك الدائري' },
      { key: 'issuer', label: 'مصدر ومحرر الشيك' },
      { key: 'target_bank', label: 'البنك المسحوب إليه' },
      { key: 'amount', label: 'قيمة الشيك المكتوب' },
      { key: 'state', label: 'وضع الشيك الفعلي' }
    ],
    initialData: [
      { id: '1', check_id: 'CHQ-M-01', direction: 'شيكات واردة (من عملاء)', check_no: 'CHQ-991201', issuer: 'شركة نجد للتوزيع والاستيراد المحدود', target_bank: 'مصرف الراجحي الشامل للأفراد والشركات', amount: '115,000 SAR', state: 'مُودع لدى البنك وبانتظار الموافقة السريعة' },
      { id: '2', check_id: 'CHQ-M-02', direction: 'شيكات صادرة (إلى موردين)', check_no: 'CHQ-552304', issuer: 'نهج المؤسسة للبرمجة والمعدات والحلول', target_bank: 'البنك السعودي البريطاني (ساب SAIB)', amount: '46,000 SAR', state: 'تم تسليمه للمورد وصرف بقيمته الفعلية المقرة' }
    ]
  },

  // 3. تقارير -> النقدية والتحصيل
  {
    path: 'cash-reports',
    title: 'تقارير النقدية',
    breadcrumb: ['الحسابات', 'تقارير', 'تقارير النقدية المفصلة وجرد الصناديق'],
    columns: [
      { key: 'box_code', label: 'كود الصندوق / الحساب الجاري' },
      { key: 'name', label: 'اسم الصندوق المصرفي' },
      { key: 'opening_balance', label: 'رصيد أول المدة المحسوب' },
      { key: 'total_received', label: 'إجمالي المقبوضات النقدية' },
      { key: 'total_spent', label: 'إجمالي المصروفات النقدية والتحويلات' },
      { key: 'closing_balance', label: 'رصيد النقدية الختامي الحقيقي' }
    ],
    initialData: [
      { id: '1', box_code: 'BOX-MAIN', name: 'الصندوق الحديدي الرئيسي بالإدارة العامة', opening_balance: '50,000 SAR', total_received: '85,400 SAR', total_spent: '12,500 SAR', closing_balance: '122,900 SAR' },
      { id: '2', box_code: 'BOX-JED', name: 'صندوق كاش مبيعات فرع المنطقة الغربية بجدة', opening_balance: '15,000 SAR', total_received: '45,300 SAR', total_spent: '2,900 SAR', closing_balance: '57,400 SAR' }
    ]
  },
  {
    path: 'receivable-payable-reports',
    title: 'تقارير أوراق القبض والدفع',
    breadcrumb: ['الحسابات', 'تقارير', 'تقرير ومتابعة أوراق القبض (الشيكات والكمبيالات) الدائنة والمدينة بالتفصيل'],
    columns: [
      { key: 'report_code', label: 'معرف التقرير' },
      { key: 'type', label: 'نوع البند والورقة' },
      { key: 'number_of_docs', label: 'عدد السندات الصالحة' },
      { key: 'total_value', label: 'مجموع المبالغ المقيدة' },
      { key: 'collected_amount', label: 'المبالغ المحصلة والمسواة بالفعل' },
      { key: 'unpaid_balance', label: 'مستحقات معلقة للدورة المحاسبية' }
    ],
    initialData: [
      { id: '1', report_code: 'RPT-REC-01', type: 'أوراق قبض (Note Receivables)', number_of_docs: '3 أوراق قبض معتمدة', total_value: '220,000 SAR', collected_amount: '115,000 SAR', unpaid_balance: '105,000 SAR تحت التحصيل' },
      { id: '2', report_code: 'RPT-PAY-01', type: 'أوراق دفع وملفات كمبيالة دائنة', number_of_docs: '2 ورقة دفع للموردين', total_value: '166,000 SAR', collected_amount: '46,000 SAR مدفوعة', unpaid_balance: '120,000 SAR مستحق الدفع مستقبلاً' }
    ]
  },
  {
    path: 'aging-report',
    title: 'أعمار الديون',
    breadcrumb: ['الحسابات', 'تقارير', 'جدول وكشف تحليل أعمار الديون والمستحقات للعملاء والموردين'],
    columns: [
      { key: 'client_code', label: 'كود العميل والمستحِق' },
      { key: 'client_name', label: 'اسم العميل المالي' },
      { key: 'total_debt', label: 'إجمالي المديونية' },
      { key: 'aging_1_30', label: 'من 1 إلى 30 يوماً' },
      { key: 'aging_31_60', label: 'من 31 إلى 60 يوماً' },
      { key: 'aging_61_90', label: 'من 61 إلى 90 يوماً' },
      { key: 'aging_over_90', label: 'أكثر من 90 يوماً (عالية المخاطر)' }
    ],
    initialData: [
      { id: '1', client_code: 'CUST-3001', client_name: 'مجموعة التمويل العربي للتطوير والتشغيل', total_debt: '150,000 SAR', aging_1_30: '90,000 SAR', aging_31_60: '50,000 SAR', aging_61_90: '10,000 SAR', aging_over_90: '0.00 SAR' },
      { id: '2', client_code: 'CUST-3002', client_name: 'مؤسسة عائض الحربي للتجارة والتصدير اللوجستي', total_debt: '120,000 SAR', aging_1_30: '20,000 SAR', aging_31_60: '40,000 SAR', aging_61_90: '30,000 SAR', aging_over_90: '30,000 SAR' }
    ]
  },

  // 3. تقارير -> الدفاتر والقوائم
  {
    path: 'account-statement',
    title: 'تقرير كشف الحساب',
    breadcrumb: ['الحسابات', 'تقارير', 'تقرير كشف حساب تفصيلي وتاريخ الحركات المالية المستلمة'],
    columns: [
      { key: 'tx_date', label: 'تاريخ الحركة' },
      { key: 'doc_type', label: 'نوع المستند والرمز' },
      { key: 'narration', label: 'تفاصيل وشرح القيد بالبيان' },
      { key: 'debit', label: 'طرف مدين (+)' },
      { key: 'credit', label: 'طرف دائن (-)' },
      { key: 'running_balance', label: 'الرصيد التراكمي المتحرك' }
    ],
    initialData: [
      { id: '1', tx_date: '2026-06-01', doc_type: 'قيد افتتاحي OPN-01', narration: 'إثبات رصيد أول المدة لعميل الوفاق بمقتضى العقود', debit: '100,000 SAR', credit: '0.00 SAR', running_balance: '100,000 SAR (مدين)' },
      { id: '2', tx_date: '2026-06-12', doc_type: 'سند قبض VCH-RP-1001', narration: 'تحصيل جزء من الدائنية والحساب بشكل سريع ومفاجئ', debit: '0.00 SAR', credit: '22,400 SAR', running_balance: '77,600 SAR (مدين)' }
    ]
  },
  {
    path: 'trial-balance',
    title: 'ميزان المراجعة',
    breadcrumb: ['الحسابات', 'تقارير', 'ميزان المراجعة بالمجاميع والأرصدة للشركة'],
    columns: [
      { key: 'acc_no', label: 'رمز الحساب' },
      { key: 'acc_name', label: 'اسم الحساب المحاسبي الرئيسي' },
      { key: 'totals_debit', label: 'مجاميع مدينة' },
      { key: 'totals_credit', label: 'مجاميع دائنة' },
      { key: 'balances_debit', label: 'أرصدة مدينة' },
      { key: 'balances_credit', label: 'أرصدة دائنة' }
    ],
    initialData: [
      { id: '1', acc_no: '1101001', acc_name: 'الصندوق التجاري الرئيسي بالشركة الأب', totals_debit: '185,400 SAR', totals_credit: '62,500 SAR', balances_debit: '122,900 SAR', balances_credit: '0.00 SAR' },
      { id: '2', acc_no: '2101001', acc_name: 'ذمم دائنة والتوريدات والمشتريات والسلع', totals_debit: '46,000 SAR', totals_credit: '386,000 SAR', balances_debit: '0.00 SAR', balances_credit: '340,000 SAR' }
    ]
  },
  {
    path: 'financial-statements',
    title: 'تقرير القوائم المالية',
    breadcrumb: ['الحسابات', 'تقارير', 'تقرير القوائم المالية والميزانية العمومية والمركز والأداء للمنشأة'],
    columns: [
      { key: 'section_name', label: 'البند المالي المصنف المجمع' },
      { key: 'curr_year_val', label: 'قيمة السنة الحالية (2026)' },
      { key: 'prev_year_val', label: 'قيمة السنة المقارنة السابقة (2025)' },
      { key: 'growth_rate', label: 'معدل التغير والمقارنة الفعالة %' },
      { key: 'notes_disclosure', label: 'رقم الإيضاح الملحق بالقوائم' }
    ],
    initialData: [
      { id: '1', section_name: 'صافي أصول متداولة وسيولة سريعة ومقاصة ومكثفة', curr_year_val: '3,450,000 SAR', prev_year_val: '2,900,000 SAR', growth_rate: '+18.96% زيادة ملحوظة', notes_disclosure: 'إيضاح رقم (3) للنقود' },
      { id: '2', section_name: 'صافي إيرادات المبيعات والمنتجات والتشغيل السنوي', curr_year_val: '12,400,000 SAR', prev_year_val: '10,120,000 SAR', growth_rate: '+22.52% نمو مستقر', notes_disclosure: 'إيضاح رقم (14) للمبيعات' }
    ]
  },
  {
    path: 'vertical-financial-statement',
    title: 'البيان المالي الرأسي',
    breadcrumb: ['الحسابات', 'تقارير', 'التحليل المالي الرأسي الشامل لقائمة الدخل والأداء المالي'],
    columns: [
      { key: 'element_name', label: 'عناصر القائمة المالية الراسية' },
      { key: 'absolute_value', label: 'القيمة المطلقة المقيدة بالدفتر' },
      { key: 'percentage_of_revenue', label: 'النسبة المئوية المحتسبة من الإيرادات الكلية' },
      { key: 'trend_indicator', label: 'مؤشر الحركة والاعتدال' }
    ],
    initialData: [
      { id: '1', element_name: 'إجمالي إيرادات المبيعات والخدمات الرقمية للمؤسسة', absolute_value: '2,000,000 SAR', percentage_of_revenue: '100.00% (القاعدة المرجعية)', trend_indicator: 'مستقر' },
      { id: '2', element_name: 'تكلفة الإيرادات والبضاعة المبيعة والناقل اللوجستي', absolute_value: '1,200,000 SAR', percentage_of_revenue: '60.00%', trend_indicator: 'طبيعي ومتحكم به بشكل ممتاز' },
      { id: '3', element_name: 'قيمة مجمل الربح المحسوب للشركة', absolute_value: '800,000 SAR', percentage_of_revenue: '40.00%', trend_indicator: 'مرتفع بمقدار 2% عن الربع السابق' }
    ]
  },
  {
    path: 'cashflows-report',
    title: 'بيان التدفقات النقدية',
    breadcrumb: ['الحسابات', 'تقارير', 'تقرير تدفقات النقدية التاريخية والمدفوعة من الأنشطة المتعددة'],
    columns: [
      { key: 'activity_type', label: 'نوع الأنشطة النقدية الفاعلة' },
      { key: 'inflow', label: 'النقد الوارد التدفق (+)' },
      { key: 'outflow', label: 'النقد الصادر التناقص (-)' },
      { key: 'net_cashflow', label: 'صافي تدفق النقد وحصيلته الدائرية' }
    ],
    initialData: [
      { id: '1', activity_type: 'أنشطة تشغيلية (تحصيل مبيعات وسداد مورد رواتب ومعدات)', inflow: '1,450,000 SAR', outflow: '920,000 SAR', net_cashflow: '+530,000 SAR (فائض نقدي مريح)' },
      { id: '2', activity_type: 'أنشطة استثمارية (شراء مباني إدارية وتوقيع عقارات وأجهزة لابتوب دقيقة)', inflow: '0.00 SAR', outflow: '150,000 SAR', net_cashflow: '-150,000 SAR (إنفاق على الأصول)' },
      { id: '3', activity_type: 'أنشطة تمويلية (سداد حصص أرباح وتعديل ودائع بنكية دورية)', inflow: '300,000 SAR', outflow: '100,000 SAR', net_cashflow: '+200,000 SAR (تمويل خارجي نشط)' }
    ]
  },

  // 3. تقارير -> الضرائب
  {
    path: 'tax-invoices-report',
    title: 'تقرير الفواتير الضريبية',
    breadcrumb: ['الحسابات', 'تقارير', 'الضرائب والجمارك والامتثال الضريبي المتناغم للقيمة المضافة'],
    columns: [
      { key: 'quarter', label: 'الربع الضريبي الحالي' },
      { key: 'output_vat', label: 'ضريبة المخرجات (مبيعات محصلة)' },
      { key: 'input_vat', label: 'ضريبة المدخلات (مشتريات خاضعة للخصم)' },
      { key: 'net_payable', label: 'صافي الضريبة الواجبة السداد للهيئة' },
      { key: 'declaration_status', label: 'وضع الإقرار والتقديم للهيئة بالتطبيقات' }
    ],
    initialData: [
      { id: '1', quarter: 'الربع الثاني (من أبريل 2026 وحتى نهاية يونيو 2026)', output_vat: '165,000 SAR', input_vat: '78,500 SAR', net_payable: '86,500 SAR واجبة الدفع', declaration_status: 'مسودة جاهزة للمراجعة وتوليد ملف XML الخاص بالربط والفوترة الإلكترونية مرحلة 2' }
    ]
  }
];
