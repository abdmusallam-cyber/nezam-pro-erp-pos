import { Column } from '../components/GenericDataPage';

export interface SalesPageConfig {
  path: string;
  title: string;
  breadcrumb: string[];
  columns: Column[];
  initialData: any[];
}

export const salesPagesConfig: SalesPageConfig[] = [
  // 1. بيانات أساسية
  {
    path: 'customers-data',
    title: 'العملاء',
    breadcrumb: ['المبيعات', 'بيانات أساسية', 'العملاء'],
    columns: [
      { key: 'code', label: 'كود العميل' },
      { key: 'name', label: 'اسم العميل' },
      { key: 'phone', label: 'الهاتف' },
      { key: 'limit', label: 'الحد الائتماني' },
      { key: 'balance', label: 'الرصيد المستحق' },
      { key: 'status', label: 'الحالة' }
    ],
    initialData: [
      { id: '1', code: 'CUST-3001', name: 'شركة الآفاق الرقمية المحدودة', phone: '0501234567', limit: '50,000 SAR', balance: '12,400 SAR', status: 'نشط' },
      { id: '2', code: 'CUST-3002', name: 'مؤسسة الغد التجارية القابضة', phone: '0559876543', limit: '100,000 SAR', balance: '45,000 SAR', status: 'نشط' },
      { id: '3', code: 'CUST-3003', name: 'مجموعة المستثمر الخليجي للأعمال', phone: '0563456789', limit: '200,000 SAR', balance: '0 SAR', status: 'نشط' },
      { id: '4', code: 'CUST-3004', name: 'مركز التقنية المتطورة مبيعات فرعية', phone: '0542345678', limit: '20,000 SAR', balance: '8,500 SAR', status: 'موقوف' }
    ]
  },
  {
    path: 'reps',
    title: 'مسؤول بيع',
    breadcrumb: ['المبيعات', 'بيانات أساسية', 'مسؤول بيع'],
    columns: [
      { key: 'code', label: 'كود المندوب' },
      { key: 'name', label: 'اسم مسؤول البيع' },
      { key: 'phone', label: 'الهاتف' },
      { key: 'territory', label: 'المنطقة البيعية' },
      { key: 'target', label: 'المستهدف الشهري' },
      { key: 'status', label: 'الحالة' }
    ],
    initialData: [
      { id: '1', code: 'REP-01', name: 'أحمد محمود العاصي', phone: '0501112233', territory: 'المنطقة الوسطى', target: '150,000 SAR', status: 'نشط' },
      { id: '2', code: 'REP-02', name: 'سليمان عبد العزيز الفهد', phone: '0552223344', territory: 'المنطقة الغربية', target: '180,000 SAR', status: 'نشط' },
      { id: '3', code: 'REP-03', name: 'خامس محمد الحربي', phone: '0563334455', territory: 'المنطقة الشرقية', target: '120,000 SAR', status: 'نشط' }
    ]
  },
  {
    path: 'services',
    title: 'تكويد الخدمات',
    breadcrumb: ['المبيعات', 'بيانات أساسية', 'تكويد الخدمات'],
    columns: [
      { key: 'code', label: 'كود الخدمة' },
      { key: 'name', label: 'اسم الخدمة' },
      { key: 'price', label: 'سعر الخدمة' },
      { key: 'type', label: 'نوع الخدمة' },
      { key: 'duration', label: 'المدة القياسية' },
      { key: 'status', label: 'الحالة' }
    ],
    initialData: [
      { id: '1', code: 'SRV-501', name: 'خدمة التركيب والتشغيل الميداني', price: '500 SAR', type: 'فنية', duration: 'ساعتين', status: 'نشط' },
      { id: '2', code: 'SRV-502', name: 'خدمة الدعم الفني السنوي الشامل', price: '3,500 SAR', type: 'استشارية', duration: 'سنة كاملة', status: 'نشط' },
      { id: '3', code: 'SRV-503', name: 'دورة التدريب المتخصصة على النظام المالي', price: '1,200 SAR', type: 'تعليمية', duration: '4 ساعات', status: 'نشط' }
    ]
  },
  {
    path: 'offers',
    title: 'عرض مبيعات',
    breadcrumb: ['المبيعات', 'بيانات أساسية', 'عرض مبيعات'],
    columns: [
      { key: 'code', label: 'كود العرض' },
      { key: 'name', label: 'اسم عروض المبيعات الحالية' },
      { key: 'discount', label: 'نسبة/قيمة الخصم' },
      { key: 'start_date', label: 'تاريخ البدء' },
      { key: 'end_date', label: 'تاريخ الانتهاء' },
      { key: 'status', label: 'الحالة' }
    ],
    initialData: [
      { id: '1', code: 'OFF-201', name: 'حملة الصيف التقنية الكبرى', discount: '15% خصم مباشر', start_date: '2026-06-01', end_date: '2026-08-31', status: 'نشط' },
      { id: '2', code: 'OFF-202', name: 'باقة العودة للمدارس والمكتبات', discount: 'خصم مباشر 200 ريال', start_date: '2026-08-15', end_date: '2026-09-15', status: 'جديد' }
    ]
  },
  {
    path: 'branches',
    title: 'فروع المبيعات',
    breadcrumb: ['المبيعات', 'بيانات أساسية', 'فروع المبيعات'],
    columns: [
      { key: 'code', label: 'كود الفرع' },
      { key: 'name', label: 'اسم الفرع' },
      { key: 'city', label: 'المدينة' },
      { key: 'manager', label: 'مدير الفرع' },
      { key: 'phone', label: 'الهاتف' },
      { key: 'status', label: 'الحالة' }
    ],
    initialData: [
      { id: '1', code: 'BR-01', name: 'فرع الرياض الرئيسي السليمانية', city: 'الرياض', manager: 'خالد العتيبي', phone: '0114023456', status: 'نشط' },
      { id: '2', code: 'BR-02', name: 'فرع جدة - شارع فلسطين بلازا', city: 'جدة', manager: 'محمد النفيعي', phone: '0126045678', status: 'نشط' },
      { id: '3', code: 'BR-03', name: 'فرع الدمام - الكورنيش والمنطقة الشرقية', city: 'الدمام', manager: 'سعيد الزهراني', phone: '0138091234', status: 'نشط' }
    ]
  },
  {
    path: 'center-quotas',
    title: 'حصص مراكز البيع',
    breadcrumb: ['المبيعات', 'بيانات أساسية', 'حصص مراكز البيع'],
    columns: [
      { key: 'code', label: 'كود المركز' },
      { key: 'name', label: 'مركز المبيعات' },
      { key: 'quota', label: 'الحصة المخصصة' },
      { key: 'ratio', label: 'نسبة توزيع المستهدف' },
      { key: 'period', label: 'الفترة الزمنية' },
      { key: 'status', label: 'الحالة' }
    ],
    initialData: [
      { id: '1', code: 'CTR-10', name: 'معرض التخصصي الرياض والمبيعات السريعة', quota: '400,000 SAR', ratio: '40%', period: 'الربع الثاني - 2026', status: 'معتمد' },
      { id: '2', code: 'CTR-20', name: 'سوق حراء الدولي جدة - صالة المبيعات الرئيسية', quota: '350,000 SAR', ratio: '35%', period: 'الربع الثاني - 2026', status: 'معتمد' },
      { id: '3', code: 'CTR-30', name: 'مبيعات الأونلاين والتطبيق الإلكتروني الرئيسي', quota: '250,000 SAR', ratio: '25%', period: 'الربع الثاني - 2026', status: 'معتمد' }
    ]
  },
  {
    path: 'targets',
    title: 'مستهدف البيع',
    breadcrumb: ['المبيعات', 'بيانات أساسية', 'مستهدف البيع'],
    columns: [
      { key: 'code', label: 'كود الهدف' },
      { key: 'target_name', label: 'فئة الأهداف المقررة' },
      { key: 'value', label: 'القيمة المستهدفة' },
      { key: 'achieved', label: 'المحقق الحالي' },
      { key: 'pct', label: 'نسبة الإنجاز' },
      { key: 'status', label: 'الحالة' }
    ],
    initialData: [
      { id: '1', code: 'TGT-26-01', target_name: 'مبيعات الأجهزة الذكية والأجهزة الطرفية', value: '1,000,000 SAR', achieved: '680,000 SAR', pct: '68%', status: 'مستمر' },
      { id: '2', code: 'TGT-26-02', target_name: 'مبيعات اشتراكات البرمجيات والحلول السحابية', value: '500,000 SAR', achieved: '450,000 SAR', pct: '90%', status: 'قريب من الإنجاز' },
      { id: '3', code: 'TGT-26-03', target_name: 'خدمات الدعم الفني المباشر وعقود الصيانة المضافة', value: '200,000 SAR', achieved: '110,000 SAR', pct: '55%', status: 'مستمر' }
    ]
  },
  {
    path: 'incentives',
    title: 'حافز المبيعات',
    breadcrumb: ['المبيعات', 'بيانات أساسية', 'حافز المبيعات'],
    columns: [
      { key: 'code', label: 'كود اللائحة' },
      { key: 'name', label: 'شرائح حوافز وعمولات المناديب' },
      { key: 'rate', label: 'نسبة العمولة المقررة' },
      { key: 'min_sales', label: 'الحد الأدنى لتفعيل الحافز' },
      { key: 'calculated', label: 'طريقة الحساب الرياضي' },
      { key: 'status', label: 'الحالة' }
    ],
    initialData: [
      { id: '1', code: 'INC-01', name: 'الحافز الذهبي لمناديب قطاع الشركات', rate: '5.0%', min_sales: '100,000 SAR', calculated: 'تصاعدي تلقائي', status: 'مفعل' },
      { id: '2', code: 'INC-02', name: 'الحافز الفضي لمسؤولي مبيعات المعارض', rate: '3.0%', min_sales: '50,000 SAR', calculated: 'نسبة ثابتة', status: 'مفعل' },
      { id: '3', code: 'INC-03', name: 'حافز تجاوز المستهدف الكبير (Super Target)', rate: '8.0%', min_sales: '200,000 SAR', calculated: 'على الفائض القياسي', status: 'مفعل' }
    ]
  },
  {
    path: 'price-lists',
    title: 'قائمة الأسعار',
    breadcrumb: ['المبيعات', 'بيانات أساسية', 'قائمة الأسعار'],
    columns: [
      { key: 'code', label: 'كود القائمة' },
      { key: 'name', label: 'اسم قائمة الأسعار' },
      { key: 'category', label: 'فئة العملاء المستهدفة' },
      { key: 'vat', label: 'شاملة الضريبة' },
      { key: 'min_qty', label: 'الحد الأدنى للاستفادة' },
      { key: 'status', label: 'الحالة' }
    ],
    initialData: [
      { id: '1', code: 'PRC-01', name: 'قائمة أسعار البيع بالتجزئة الافتراضية', category: 'العملاء العاديين والزوار الكرام', vat: 'نعم (15%)', min_qty: '1 قطعة', status: 'مفعلة' },
      { id: '2', code: 'PRC-02', name: 'قائمة أسعار البيع بالجملة للوكلاء والشركاء', category: 'تجار الجملة المعتمدين والمؤسسات والشركاء', vat: 'لا', min_qty: '50 قطعة', status: 'مفعلة' },
      { id: '3', code: 'PRC-03', name: 'قائمة خاصة بالقطاع العام والمؤسسات الخيرية', category: 'القطاع العام والمؤسسات الحكومية والشركات الصديقة', vat: 'نعم', min_qty: '10 قطع', status: 'مفعلة' }
    ]
  },

  // 2. الضبط
  {
    path: 'customer-settings',
    title: 'بيانات العملاء (الضبط)',
    breadcrumb: ['المبيعات', 'الضبط', 'تهيئة بيانات العملاء'],
    columns: [
      { key: 'code', label: 'كود القاعدة' },
      { key: 'rule_name', label: 'السياسة البيعية / الإعداد' },
      { key: 'val', label: 'القيمة الافتراضية' },
      { key: 'dept', label: 'القسم المسؤول' },
      { key: 'notes', label: 'الوصف التفصيلي' }
    ],
    initialData: [
      { id: '1', code: 'SET-C01', rule_name: 'السماح بالبيع والعميل متجاوز الحد الائتماني المألوف', val: 'لا (ممنوع حالياً)', dept: 'المبيعات والائتمان المالي والرقابي', notes: 'يتم رفض حفظ الفاتورة تلقائياً في حالة تجاوز الحد الائتماني ويجب الرجوع لقسم الحسابات' },
      { id: '2', code: 'SET-C02', rule_name: 'عدد أيام مهلة سداد فواتير المبيعات الآجلة للشركات', val: '30 يوم مهلة كحد أقصى', dept: 'الحسابات والمالية والمستندات', notes: 'المهلة الزمنية الافتراضية لحساب وفاتورة المبيعات الآجلة قبل الإرسال الفعلي للإشعار' },
      { id: '3', code: 'SET-C03', rule_name: 'طريقة ترقيم أكواد العملاء الجدد في بطاقات التعريف', val: 'تسلسلي تلقائي (CUST-XXXX)', dept: 'تكنولوجيا المعلومات والضبط', notes: 'توليد الكود التسلسلي تلقائياً عند حفظ بطاقة عميل إلكتروني جديد في الواجهة الرئيسية للبرنامج' }
    ]
  },

  // 3. مستندات
  {
    path: 'orders',
    title: 'أمر بيع',
    breadcrumb: ['المبيعات', 'مستندات', 'أمر بيع'],
    columns: [
      { key: 'code', label: 'رقم أمر البيع' },
      { key: 'date', label: 'تاريخ الأمر' },
      { key: 'customer', label: 'اسم العميل' },
      { key: 'total', label: 'القيمة الإجمالية' },
      { key: 'approval', label: 'حالة الاعتماد' },
      { key: 'execution', label: 'حالة التسليم والفوترة' }
    ],
    initialData: [
      { id: '1', code: 'SO-2026-001', date: '2026-06-12', customer: 'شركة الآفاق الرقمية', total: '14,350 SAR', approval: 'موافق عليه والترحيل ساري', execution: 'تم التسليم بالكامل وبدون مشاكل' },
      { id: '2', code: 'SO-2026-002', date: '2026-06-14', customer: 'مؤسسة الغد التجارية القابضة', total: '29,400 SAR', approval: 'قيد الاعتماد من المدير الإداري', execution: 'قيد التجهيز في مستودع جدة الرئيسي' },
      { id: '3', code: 'SO-2026-003', date: '2026-06-14', customer: 'مركز التقنية المتطورة للتطبيقات الفنية', total: '5,100 SAR', approval: 'مسودة قيد الكتابة والإعداد', execution: 'لم يبدأ بعد' }
    ]
  },
  {
    path: 'returns',
    title: 'مرتجع مبيعات',
    breadcrumb: ['المبيعات', 'مستندات', 'مرتجع مبيعات'],
    columns: [
      { key: 'code', label: 'رقم المرتجع' },
      { key: 'orig_invoice', label: 'رقم الفاتورة الأصلية' },
      { key: 'customer', label: 'العميل' },
      { key: 'value', label: 'قيمة المرتجع المالية' },
      { key: 'date', label: 'تاريخ المرتجع' },
      { key: 'status', label: 'حالة المرتجع والترحيل للدفاتر' }
    ],
    initialData: [
      { id: '1', code: 'RET-26-001', orig_invoice: 'SINV-26-015', customer: 'شركة الآفاق الرقمية المحدودة', value: '1,200 SAR', date: '2026-06-10', status: 'مقبول ومُرحل للقياس المالي' },
      { id: '2', code: 'RET-26-002', orig_invoice: 'SINV-26-048', customer: 'مؤسسة الغد التجارية القابضة', value: '3,450 SAR', date: '2026-06-13', status: 'قيد المراجعة الفنية بالمستودع الكلي' }
    ]
  },
  {
    path: 'recurring-orders',
    title: 'أمر بيع دوري',
    breadcrumb: ['المبيعات', 'مستندات', 'أمر بيع دوري'],
    columns: [
      { key: 'code', label: 'رقم المستند' },
      { key: 'customer', label: 'اسم العميل' },
      { key: 'rate', label: 'تكرار الدورة البيعية' },
      { key: 'value', label: 'القيمة الدورية للخدمة' },
      { key: 'next_date', label: 'تاريخ الاستحقاق والتوليد القادم' },
      { key: 'status', label: 'الحالة الإدارية' }
    ],
    initialData: [
      { id: '1', code: 'REC-ORD-01', customer: 'شركة الآفاق الرقمية المتخصصة في الميكنة الآلية', rate: 'شهري (تلقائي مع الفاتورة)', value: '5,000 SAR', next_date: '2026-07-01', status: 'نشط ويعمل الكود' },
      { id: '2', code: 'REC-ORD-02', customer: 'مجموعة المستثمر الخليجي للأعمال والبرمجيات', rate: 'سنوي (لتجديد الحزمة التقنية)', value: '12,000 SAR', next_date: '2027-01-01', status: 'إعداد ومراجعة الشروط العامة' }
    ]
  },
  {
    path: 'quotes',
    title: 'عروض الأسعار',
    breadcrumb: ['المبيعات', 'مستندات', 'عروض الأسعار'],
    columns: [
      { key: 'code', label: 'رقم عرض السعر' },
      { key: 'date', label: 'تاريخ الإصدار' },
      { key: 'customer', label: 'العميل المستهدَف' },
      { key: 'total', label: 'الإجمالي التقديري الفعلي' },
      { key: 'validity', label: 'صلاحية العرض' },
      { key: 'status', label: 'حالة العرض المكتوب' }
    ],
    initialData: [
      { id: '1', code: 'QUO-4589', date: '2026-06-05', customer: 'شركة الآفاق الرقمية المتخصصة', total: '18,000 SAR', validity: '15 يوم من تاريخ الكتابة', status: 'مقبول رسمياً ومرحل لأمر بيع' },
      { id: '2', code: 'QUO-4590', date: '2026-06-12', customer: 'جمعية رعاية البر والخير الأهلية بالدمام', total: '6,200 SAR', validity: '30 يوم كاملة', status: 'قيد الدراسة من العميل والمالي' },
      { id: '3', code: 'QUO-4591', date: '2026-06-14', customer: 'مؤسسة الغد التجارية القابضة الكبيرة', total: '45,000 SAR', validity: '15 يوم من التسليم الفعلي المطبوع', status: 'أرسل للعميل بالبريد وتأكد السلم' }
    ]
  },

  // 4. تصديقات
  {
    path: 'approvals-list',
    title: 'التصديقات',
    breadcrumb: ['المبيعات', 'تصديقات', 'التصديقات العامة للمبيعات'],
    columns: [
      { key: 'code', label: 'رقم طلب التصديق' },
      { key: 'type', label: 'نوع العملية' },
      { key: 'requester', label: 'مقدم طلب التصديق' },
      { key: 'val', label: 'القيمة المالية المستهدفة' },
      { key: 'date', label: 'التاريخ الإداري' },
      { key: 'status', label: 'الحالة' }
    ],
    initialData: [
      { id: '1', code: 'APV-S01', type: 'خصم استثنائي مؤاتي بـ (20%)', requester: 'أحمد محمود العاصي (REP-01)', val: '3,500 SAR قيمة مخفضة', date: '2026-06-13', status: 'معلق بانتظار توقيع المدير الإقليمي' },
      { id: '2', code: 'APV-S02', type: 'تخطي حاجز الحد الائتماني للشركة', requester: 'سليمان عبد العزيز الفهد (REP-02)', val: '12,000 SAR القيمة الكاملة', date: '2026-06-14', status: 'تمت الموافقة الآلية من قبل المسؤول' }
    ]
  },
  {
    path: 'return-approvals',
    title: 'تصديقات المرتجعات',
    breadcrumb: ['المبيعات', 'تصديقات', 'تصديقات المرتجعات المبيعاتية'],
    columns: [
      { key: 'code', label: 'رقم طلب الإرجاع للتصديق' },
      { key: 'requester', label: 'مقدم طلب الإرجاع' },
      { key: 'customer', label: 'اسم العميل المرجِع' },
      { key: 'val', label: 'القيمة الإجمالية للمنتجات المرجعة' },
      { key: 'reason', label: 'سبب استرداد السلع' },
      { key: 'status', label: 'حالة الاعتماد' }
    ],
    initialData: [
      { id: '1', code: 'R-APV-101', requester: 'أحمد محمود العاصي', customer: 'شركة الآفاق الرقمية', val: '1,200 SAR', reason: 'خلل مصنعي طفيف في الإضاءة للشاشة واللاب', status: 'موافق عليه ومسترجع للمخازن' },
      { id: '2', code: 'R-APV-102', requester: 'خامس محمد الحربي', customer: 'مؤسسة الغد التجارية القابضة', val: '3,450 SAR', reason: 'البضاعة الموردة غير مطابقة بشكل تام للمواصفات', status: 'معلق وللتحكيم الفني بالأجهزة' }
    ]
  },
  {
    path: 'delivery-approvals',
    title: 'تصديقات التسليم',
    breadcrumb: ['المبيعات', 'تصديقات', 'تصديقات تسليم البضاعة والأوامر'],
    columns: [
      { key: 'code', label: 'رقم طلب تسليم مرخص' },
      { key: 'order_id', label: 'أمر البيع الأصلي المرتبط' },
      { key: 'customer', label: 'العميل المستلِم' },
      { key: 'store_src', label: 'من مستودع ومخزن' },
      { key: 'driver', label: 'اسم السائق / الناقل والمندوب' },
      { key: 'status', label: 'حالة التسليم والاعتماد' }
    ],
    initialData: [
      { id: '1', code: 'DELV-901', order_id: 'SO-2026-001', customer: 'شركة الآفاق الرقمية', store_src: 'مستودع المعادي والمنطقة الوسطى', driver: 'أبو فهد السريع للشحن اللوجستي', status: 'معتمد وتم التسليم والتأكيد الإلكتروني' },
      { id: '2', code: 'DELV-902', order_id: 'SO-2026-002', customer: 'مؤسسة الغد التجارية القابضة', store_src: 'المخزن الرئيسي بالرياض السليمانية', driver: 'مؤسسة زاجل للشحن والنقل السريع', status: 'معلق وبانتظار خروج الشاحنة' }
    ]
  },

  // 5. تقارير
  {
    path: 'reports-orders',
    title: 'تقرير أوامر المبيعات',
    breadcrumb: ['المبيعات', 'تقارير', 'تقرير أوامر المبيعات المفصل التراكمي'],
    columns: [
      { key: 'code', label: 'رقم التقرير' },
      { key: 'name', label: 'اسم المؤشر البيعي' },
      { key: 'total_orders', label: 'إجمالي الأوامر' },
      { key: 'total_val', label: 'القيمة المالية الإجمالية للأوامر' },
      { key: 'executed_pct', label: 'نسبة الأوامر المنفذة بسلام' },
      { key: 'period', label: 'الفترة الزمنية للقياس' }
    ],
    initialData: [
      { id: '1', code: 'REP-ORD-01', name: 'تقرير مبيعات وأوامر شغل الربع الثاني من العام', total_orders: '24 أمر بيع مؤكد', total_val: '680,000 SAR إجمالي القيمة', executed_pct: '85% من الطلبات الإجمالية والواردة', period: 'منذ أبريل 2026 وحتى تاريخه في يونيو 2026' }
    ]
  },
  {
    path: 'reports-sales',
    title: 'تقرير المبيعات',
    breadcrumb: ['المبيعات', 'تقارير', 'تقرير المبيعات والتحليلات البيعية العامة'],
    columns: [
      { key: 'code', label: 'رقم التقرير' },
      { key: 'metric', label: 'الأداء / المؤشر القياسي المقارن' },
      { key: 'target', label: 'الرقم المستهدف البيعي للتغطية' },
      { key: 'actual', label: 'المبيعات الفعلية المجمعة' },
      { key: 'variance', label: 'الانحراف الإجمالي المقاس بالبلد' },
      { key: 'pct', label: 'نسبة الإنجاز المحققة' }
    ],
    initialData: [
      { id: '1', code: 'REP-SLS-01', metric: 'مبيعات خط المنتجات (أجهزة ذكية)', target: '500,000 SAR للربع', actual: '520,000 SAR فعلية', variance: '+20,000 SAR زيادة إيجابية', pct: '104% إنجاز كامل' },
      { id: '2', code: 'REP-SLS-02', metric: 'مبيعات خط الخدمات التقنية الفنية السحابية', target: '200,000 SAR للربع', actual: '145,000 SAR فعلية', variance: '-55,000 SAR عجز طفيف', pct: '72.5% إنجاز مستمر' }
    ]
  },
  {
    path: 'reports-profits',
    title: 'إجمالي الربح',
    breadcrumb: ['المبيعات', 'تقارير', 'تقرير إجمالي الربح وهوامش الأرباح التفصيلي'],
    columns: [
      { key: 'code', label: 'رقم المستند التحليلي المالي' },
      { key: 'product_class', label: 'فئة المنتجات والخدمات والمبيعات' },
      { key: 'rev', label: 'الإيرادات المحققة (سعر البيع)' },
      { key: 'cost', label: 'التكلفة الإجمالية (المشتريات والتشغيل)' },
      { key: 'margin', label: 'مجمل الربح القياسي الصافي' },
      { key: 'margin_pct', label: 'نسبة هامش الربح المحقق' }
    ],
    initialData: [
      { id: '1', code: 'REV-PRF-01', product_class: 'إلكترونيات وأجهزة ذكية وأجهزة لوحية متكاملة', rev: '450,000 SAR بيع كلي', cost: '320,000 SAR تكلفة مادية', margin: '130,000 SAR ربح إيجابي', margin_pct: '28.8% للمبيعات العينية' },
      { id: '2', code: 'REV-PRF-02', product_class: 'خدمات برمجية واشتراكات وحزم تشغيلية متكاملة', rev: '120,000 SAR بيع كلي', cost: '15,000 SAR تكلفة مادية', margin: '105,000 SAR ربح ممتاز', margin_pct: '87.5% لهوامش الخدمة' }
    ]
  },
  {
    path: 'reports-customer-eval',
    title: 'تقرير تقييم العملاء',
    breadcrumb: ['المبيعات', 'تقارير', 'تقرير تقييم وتصنيف العملاء الماليين والشركاء'],
    columns: [
      { key: 'code', label: 'معرف التقرير' },
      { key: 'customer', label: 'اسم العميل' },
      { key: 'risk_class', label: 'تصنيف الالتزام المالي والائتمان' },
      { key: 'total_sales', label: 'إجمالي مشتريات العميل التراكمية' },
      { key: 'delay_days', label: 'متوسط تأخر السداد الدفتري' },
      { key: 'rating', label: 'التقييم وسلوك الشراء الكلي' }
    ],
    initialData: [
      { id: '1', code: 'EVAL-01', customer: 'شركة الآفاق الرقمية المحدودة', risk_class: 'ملتزم جداً (ممتاز وآمن مالي)', total_sales: '150,000 SAR', delay_days: '2 يوم تأخير فقط', rating: '⭐⭐⭐⭐⭐ ممتاز وشريك حقيقي' },
      { id: '2', code: 'EVAL-02', customer: 'مؤسسة الغد التجارية القابضة', risk_class: 'متوسط الالتزام (مقبول مالي وتحت المتابعة)', total_sales: '98,000 SAR', delay_days: '12 يوم تأخير مألوفة', rating: '⭐⭐⭐⭐ جيد ومستمر بالعمل' },
      { id: '3', code: 'EVAL-03', customer: 'مركز التقنية المتطورة للتطبيقات الفنية والبيع', risk_class: 'عالي المخاطر (مستويات تأخر لافتة)', total_sales: '42,000 SAR', delay_days: '45 يوم تأخر متكررة', rating: '⭐⭐ يحتاج متابعة حثيثة بالائتمان' }
    ]
  },
  {
    path: 'reports-target-comparison',
    title: 'تقرير مستهدف المبيعات',
    breadcrumb: ['المبيعات', 'تقارير', 'مقارنة المبيعات الفعلية بالمستهدفة للكوادر المبيعاتية'],
    columns: [
      { key: 'code', label: 'معرف التقرير' },
      { key: 'rep_name', label: 'مسؤول البيع / المندوب المتخصِّص' },
      { key: 'target', label: 'المستهدف البيعي المقرر' },
      { key: 'actual', label: 'المحقق الفعلي المبيعاتي' },
      { key: 'diff', label: 'الفرق المالي المتبقي أو الفائض' },
      { key: 'target_status', label: 'حالة المستهدف والإنجاز الكلي' }
    ],
    initialData: [
      { id: '1', code: 'TGT-REP-1', rep_name: 'أحمد محمود العاصي للشركات الكبرى', target: '150,000 SAR مستهدف شهري', actual: '162,000 SAR محقق حقيقي', diff: '+12,000 SAR زيادة وإعصار', target_status: 'تمت التغطية بالكامل وبشرف وعمولة ✅' },
      { id: '2', code: 'TGT-REP-2', rep_name: 'سليمان عبد العزيز الفهد للمنطقة الوسطى', target: '180,000 SAR مستهدف شهري', actual: '155,000 SAR محقق حقيقي', diff: '-25,000 SAR عجز للتعويض', target_status: 'مستمر وبانتظار ترحيل فواتير معلقة (86%)' },
      { id: '3', code: 'TGT-REP-3', rep_name: 'خامس محمد الحربي للمعارض المباشرة', target: '120,000 SAR مستهدف شهري', actual: '123,000 SAR محقق حقيقي', diff: '+3,000 SAR فائض ممتاز', target_status: 'تمت التغطية بالكامل للوائح والعمل ✅' }
    ]
  },
  {
    path: 'reports-periodic',
    title: 'تقرير مبيعات الفترات',
    breadcrumb: ['المبيعات', 'تقارير', 'مقارنة المبيعات على مدى فترات زمنية متعاقبة'],
    columns: [
      { key: 'code', label: 'التحليل الدوري المقارن للفترات' },
      { key: 'period_a', label: 'الفترة السابقة (A)' },
      { key: 'value_a', label: 'مبيعات الفترة السابقة A الكلية' },
      { key: 'period_b', label: 'الفترة الحالية (B) المقابلة' },
      { key: 'value_b', label: 'مبيعات الفترة الحالية B الفعلية' },
      { key: 'growth', label: 'معدل النمو البيعي المقاس / التغير المالي بـ %' }
    ],
    initialData: [
      { id: '1', code: 'PRD-CHART-01', period_a: 'مايو 2024 - يونيو 2024 التأسيسية', value_a: '420,000 SAR إيراد بيع', period_b: 'مايو 2025 - يونيو 2025 الإنتاجية الكبرى', value_b: '580,000 SAR إيراد بيع حاصل', growth: '+38.09% نمو إيجابي مبهر وشهادات نجاح' }
    ]
  }
];
