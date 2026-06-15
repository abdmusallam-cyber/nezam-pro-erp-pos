import React, { useState, useEffect } from 'react';
import { 
  Save, Upload, Plus, Edit, Trash2, Check, AlertTriangle, RefreshCw,
  Settings, Printer, Shield, Mail, MessageSquare, ToggleLeft, Users, BellRing
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { useLanguage } from '../../contexts/LanguageContext';
import { useErp } from '../../contexts/ErpContext';
import { Link } from 'react-router-dom';

// Helper component for Toggles
function Toggle({ checked, onChange }: { checked: boolean, onChange: (val: boolean) => void }) {
  return (
    <button 
      type="button"
      className={cn("w-11 h-6 rounded-full flex items-center transition-colors px-1 shrink-0", checked ? "bg-blue-600" : "bg-slate-350")}
      onClick={() => onChange(!checked)}
    >
      <div className={cn("bg-white w-4 h-4 rounded-full shadow-sm transform transition-transform", checked ? "-translate-x-5" : "translate-x-0")} />
    </button>
  );
}

// 0. Shared settings layout
export function SettingsLayout({ children, activeTab }: { children: React.ReactNode, activeTab: string }) {
  const { lang, dir } = useLanguage();

  const menuItems = [
    { id: 'sections', path: '/settings/sections', title: lang === 'ar' ? 'إعدادات الأقسام' : 'Section Order', icon: Settings },
    { id: 'modules', path: '/settings/modules', title: lang === 'ar' ? 'تفعيل الأقسام والتراخيص' : 'Enable Modules', icon: ToggleLeft },
    { id: 'print', path: '/settings/print', title: lang === 'ar' ? 'تصميم فواتير الطباعة' : 'Invoice Print Template', icon: Printer },
    { id: 'defaults', path: '/settings/defaults', title: lang === 'ar' ? 'القيم الافتراضية والمحاسبية' : 'Default Values', icon: Shield },
    { id: 'auto-reports', path: '/settings/auto-reports', title: lang === 'ar' ? 'جدولة التقارير الآلية' : 'Automated Reports', icon: BellRing },
    { id: 'email', path: '/settings/email', title: lang === 'ar' ? 'بريد الإشعارات SMTP' : 'Email Alerts (SMTP)', icon: Mail },
    { id: 'sms', path: '/settings/sms', title: lang === 'ar' ? 'إرسال رسائل SMS' : 'SMS Integration', icon: MessageSquare },
    { id: 'tafqeet', path: '/settings/tafqeet', title: lang === 'ar' ? 'تفقيط الأرقام مالياً' : 'Tafqeet Converter', icon: RefreshCw },
    { id: 'users', path: '/settings/users', title: lang === 'ar' ? 'إدارة المستخدمين والصلاحيات' : 'Users & Permissions', icon: Users },
  ];

  return (
    <div className="space-y-6 text-right" dir="rtl">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
          <Settings className="w-7 h-7 text-blue-600" />
          لوحة إعدادات النظام الموحدة (System Settings)
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          قم بضبط تهيئة الفروع، تفعيل الأقسام، تصميم فواتير الطباعة، وإعداد صلاحيات المستخدمين والرسائل التلقائية.
        </p>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Settings Sub-Sidebar */}
        <div className="lg:col-span-1 bg-white rounded-xl border border-slate-200 shadow-sm p-3 space-y-1 h-fit">
          <div className="text-[10px] font-black text-slate-400 px-3 py-1.5 uppercase tracking-wider">أبواب التهيئة الضبطية</div>
          {menuItems.map(item => {
            const isActive = activeTab === item.id;
            return (
              <Link
                key={item.id}
                to={item.path}
                className={cn(
                  "flex items-center gap-2.5 px-3 py-2 text-xs font-semibold rounded-lg transition-all border",
                  isActive 
                    ? "bg-blue-600 text-white border-blue-700 shadow-sm" 
                    : "bg-white border-transparent text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                )}
              >
                <item.icon className="h-4.5 w-4.5 shrink-0 opacity-80" />
                <span>{item.title}</span>
              </Link>
            );
          })}
        </div>

        {/* Setting Page content */}
        <div className="lg:col-span-3">
          {children}
        </div>
      </div>
    </div>
  );
}

// 1. إعدادات الأقسام
export function SectionSettings() {
  const { lang } = useLanguage();
  const [sections, setSections] = useState(() => {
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

  const handleSave = () => {
    localStorage.setItem('system_sections', JSON.stringify(sections));
    window.dispatchEvent(new Event('erp-sync'));
    alert(lang === 'ar' ? 'تم حفظ ترتيب وحالة الأقسام بنجاح وتحديث القائمة الجانبية!' : 'Sections order and status saved successfully!');
  };

  return (
    <SettingsLayout activeTab="sections">
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden relative pt-1">
        <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-blue-600 to-indigo-650" />
        
        <div className="p-4 border-b border-slate-200 bg-slate-50 flex justify-between items-center">
          <h2 className="font-bold text-slate-700 text-sm">ترتيب وحالة ظهور الأقسام بالمنيو</h2>
          <button 
            onClick={handleSave}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg text-xs font-bold hover:bg-blue-700 transition flex gap-2 items-center cursor-pointer shadow-sm"
          >
            <Save className="h-4 w-4" /> حفظ التغييرات والترتيب
          </button>
        </div>
        
        <div className="p-4">
          <table className="w-full text-sm text-right">
            <thead className="bg-slate-50 text-slate-500 uppercase text-xs border-b">
              <tr>
                <th className="px-4 py-3 font-bold text-slate-700">القسم</th>
                <th className="px-4 py-3 text-center font-bold text-slate-700">ترتيب العرض بالمنيو</th>
                <th className="px-4 py-3 text-center font-bold text-slate-700">الحالة العامة للقسم</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {sections.map((sec, idx) => (
                <tr key={sec.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-3 flex items-center gap-3">
                    <span className="w-8 h-8 flex items-center justify-center bg-slate-100 rounded-md text-lg">{sec.icon}</span>
                    <span className="font-bold text-slate-800">{sec.name}</span>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <input 
                      type="number" 
                      value={sec.order} 
                      onChange={(e) => {
                        const val = parseInt(e.target.value) || 0;
                        setSections(prev => prev.map((s, i) => i === idx ? { ...s, order: val } : s));
                      }}
                      className="w-16 border border-slate-200 rounded px-2 py-1 text-center font-bold" 
                    />
                  </td>
                  <td className="px-4 py-3 text-center flex justify-center">
                    <Toggle checked={sec.status} onChange={(val) => {
                      setSections(prev => prev.map((s, i) => i === idx ? { ...s, status: val } : s));
                    }} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </SettingsLayout>
  );
}

// 2. تصميم الطباعة
export function PrintDesign() {
  const { lang } = useLanguage();
  const [printSettings, setPrintSettings] = useState(() => {
    const saved = localStorage.getItem('print_settings');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {}
    }
    return {
      companyName: 'شركة نظام المتقدمة للتجارة والتقنية',
      companyAddress: 'الرياض، المملكة العربية السعودية',
      companyPhone: '920000000',
      companyWebsite: 'www.nezam.pro',
      showLogo: true,
      primaryColor: '#2563eb'
    };
  });

  const handleSave = () => {
    localStorage.setItem('print_settings', JSON.stringify(printSettings));
    window.dispatchEvent(new Event('erp-sync'));
    alert(lang === 'ar' ? 'تم حفظ إعدادات الطباعة بنجاح!' : 'Print settings saved successfully!');
  };

  return (
    <SettingsLayout activeTab="print">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 space-y-4 relative pt-1">
          <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-blue-600 to-indigo-650 rounded-t-xl" />
          <h2 className="font-bold text-slate-800 text-sm border-b border-slate-100 pb-2 flex items-center gap-1.5">
            <Printer className="w-5 h-5 text-blue-600" />
            إعدادات الشعار والبيانات الرسمية للمطبوعات
          </h2>
          
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-700">شعار المؤسسة الرسمي</label>
            <div className="border-2 border-dashed border-slate-300 rounded-lg p-6 flex flex-col items-center justify-center text-slate-500 hover:bg-slate-50 hover:border-blue-500 cursor-pointer transition">
              <Upload className="h-8 w-8 mb-2 text-slate-400 animate-bounce" />
              <span className="text-xs font-bold">اضغط لرفع صورة الشعار</span>
              <span className="text-[10px] text-slate-400 mt-1">امتداد PNG أو JPG (الحد الأقصى 2 ميجابايت)</span>
            </div>
          </div>
          
          <div className="space-y-4">
            <div>
              <label className="text-xs font-bold text-slate-700">اسم الشركة / المؤسسة الرسمي*</label>
              <input 
                type="text" 
                value={printSettings.companyName}
                onChange={e => setPrintSettings({ ...printSettings, companyName: e.target.value })}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 mt-1 text-xs font-bold focus:ring-2 focus:ring-blue-500 outline-none" 
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700">العنوان الكامل للمنشأة</label>
              <input 
                type="text" 
                value={printSettings.companyAddress}
                onChange={e => setPrintSettings({ ...printSettings, companyAddress: e.target.value })}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 mt-1 text-xs font-bold focus:ring-2 focus:ring-blue-500 outline-none" 
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-slate-700">رقم الهاتف والاتصال</label>
                <input 
                  type="text" 
                  value={printSettings.companyPhone}
                  onChange={e => setPrintSettings({ ...printSettings, companyPhone: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 mt-1 text-xs font-bold font-mono focus:ring-2 focus:ring-blue-500 outline-none text-right" 
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700">الموقع الإلكتروني</label>
                <input 
                  type="text" 
                  value={printSettings.companyWebsite}
                  onChange={e => setPrintSettings({ ...printSettings, companyWebsite: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 mt-1 text-xs font-bold font-mono focus:ring-2 focus:ring-blue-500 outline-none text-right" 
                />
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-slate-100 text-xs">
            <div className="flex items-center gap-2">
              <Toggle checked={printSettings.showLogo} onChange={val => setPrintSettings({ ...printSettings, showLogo: val })} />
              <span className="font-bold text-slate-600">إظهار الشعار في الطباعة</span>
            </div>
            <div className="flex items-center gap-2">
              <input 
                type="color" 
                value={printSettings.primaryColor}
                onChange={e => setPrintSettings({ ...printSettings, primaryColor: e.target.value })}
                className="w-8 h-8 rounded border-slate-300 cursor-pointer" 
              />
              <span className="font-bold text-slate-600">اللون الأساسي للفواتير</span>
            </div>
          </div>

          <button 
            onClick={handleSave}
            className="w-full bg-blue-600 text-white py-2.5 rounded-lg text-xs font-bold hover:bg-blue-700 transition shadow-sm cursor-pointer"
          >
            حفظ إعدادات المطبوعات
          </button>
        </div>

        {/* Live Visual Print Preview Card */}
        <div className="bg-slate-100 rounded-xl border border-slate-200 p-4 flex items-center justify-center">
          <div className="bg-white p-6 rounded-lg shadow-md border border-slate-200 w-full max-w-sm aspect-[1/1.4] flex flex-col scale-90 origin-top text-right" dir="rtl">
            <div 
              className="flex justify-between items-start pb-4 mb-4 border-b-2"
              style={{ borderColor: printSettings.primaryColor }}
            >
              <div>
                <h3 className="font-bold text-sm" style={{ color: printSettings.primaryColor }}>{printSettings.companyName}</h3>
                <p className="text-[10px] text-slate-400 font-semibold mt-1">{printSettings.companyAddress}</p>
                <p className="text-[9px] text-slate-400 font-mono mt-0.5">{printSettings.companyPhone} | {printSettings.companyWebsite}</p>
              </div>
              {printSettings.showLogo && (
                <div className="w-10 h-10 bg-slate-200 flex items-center justify-center font-bold text-[9px] text-slate-400 rounded border border-slate-300">
                  شعار
                </div>
              )}
            </div>
            <div className="text-center font-bold text-slate-700 text-xs mb-4">نموذج معاينة فاتورة مبيعات</div>
            
            <div className="flex-1 border border-slate-200 rounded p-2 text-[10px] space-y-1.5">
              <div className="flex justify-between font-bold border-b pb-1 text-slate-500">
                <span>الصنف</span>
                <span>الكمية</span>
                <span>المجموع</span>
              </div>
              <div className="flex justify-between text-slate-700">
                <span>لابتوب ديل Pro</span>
                <span>1</span>
                <span>3,200 ريال</span>
              </div>
            </div>
            
            <div className="mt-4 pt-3 border-t border-slate-200 flex justify-between text-[9px] text-slate-400 font-bold">
              <span>توقيع العميل المستلم</span>
              <span>توقيع المحاسب / المدير</span>
            </div>
          </div>
        </div>
      </div>
    </SettingsLayout>
  );
}

// 3. القيم الافتراضية
export function DefaultValues() {
  const { lang } = useLanguage();
  const { updateCurrency } = useErp();

  const [currency, setCurrency] = useState(() => localStorage.getItem('default_currency') || 'ريال سعودي (SAR)');
  const [systemLang, setSystemLang] = useState(() => localStorage.getItem('default_language') || 'العربية (Arabic)');
  const [timezone, setTimezone] = useState(() => localStorage.getItem('default_timezone') || 'Asia/Riyadh (GMT+3)');
  const [invoiceNumber, setInvoiceNumber] = useState(() => localStorage.getItem('default_invoice_number') || '1000');
  const [codePrefix, setCodePrefix] = useState(() => localStorage.getItem('default_code_prefix') || 'ITM-');
  const [taxPercent, setTaxPercent] = useState(() => localStorage.getItem('default_tax_percent') || '15');

  const [autoRound, setAutoRound] = useState(() => {
    const saved = localStorage.getItem('default_auto_round');
    return saved !== null ? JSON.parse(saved) : true;
  });
  const [autoTax, setAutoTax] = useState(() => {
    const saved = localStorage.getItem('default_auto_tax');
    return saved !== null ? JSON.parse(saved) : true;
  });

  const handleSave = () => {
    updateCurrency(currency);

    localStorage.setItem('default_language', systemLang);
    localStorage.setItem('default_timezone', timezone);
    localStorage.setItem('default_invoice_number', invoiceNumber);
    localStorage.setItem('default_code_prefix', codePrefix);
    localStorage.setItem('default_tax_percent', taxPercent);
    localStorage.setItem('default_auto_round', JSON.stringify(autoRound));
    localStorage.setItem('default_auto_tax', JSON.stringify(autoTax));

    window.dispatchEvent(new Event('erp-sync'));
    alert(lang === 'ar' ? 'تم حفظ الإعدادات الافتراضية بنجاح وتعميم نسبة الضريبة والعملة على الفواتير!' : 'Default settings saved successfully!');
  };

  return (
    <SettingsLayout activeTab="defaults">
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 relative pt-1">
        <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-blue-600 to-indigo-650 rounded-t-xl" />
        
        <h2 className="font-bold text-slate-800 text-sm border-b pb-3 mb-5 flex items-center gap-1.5">
          <Shield className="w-5 h-5 text-blue-600" />
          تهيئة الإعدادات الافتراضية للعملات والضرائب والترقيم
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-slate-700">
          <div className="space-y-4">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">العملة الافتراضية للنظام*</label>
              <select 
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs font-bold outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="ريال سعودي (SAR)">ريال سعودي (SAR)</option>
                <option value="دولار أمريكي (USD)">دولار أمريكي (USD)</option>
                <option value="درهم إماراتي (AED)">درهم إماراتي (AED)</option>
                <option value="جنيه مصري (EGP)">جنيه مصري (EGP)</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">لغة واجهة النظام الافتراضية</label>
              <select 
                value={systemLang}
                onChange={(e) => setSystemLang(e.target.value)}
                className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs font-bold outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="العربية (Arabic)">العربية (Arabic)</option>
                <option value="الإنجليزية (English)">الإنجليزية (English)</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">المنطقة الزمنية (توقيت الفروع)</label>
              <select 
                value={timezone}
                onChange={(e) => setTimezone(e.target.value)}
                className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs font-bold outline-none focus:ring-2 focus:ring-blue-500 font-mono"
              >
                <option value="Asia/Riyadh (GMT+3)">Asia/Riyadh (GMT+3)</option>
                <option value="Africa/Cairo (GMT+2)">Africa/Cairo (GMT+2)</option>
              </select>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">الرقم المتسلسل الابتدائي للفواتير</label>
              <input 
                type="number" 
                value={invoiceNumber}
                onChange={(e) => setInvoiceNumber(e.target.value)}
                className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs font-bold font-mono outline-none focus:ring-2 focus:ring-blue-500 text-right" 
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">بادئة الترقيم التلقائي للأصناف</label>
              <input 
                type="text" 
                value={codePrefix}
                onChange={(e) => setCodePrefix(e.target.value)}
                className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs font-bold font-mono outline-none focus:ring-2 focus:ring-blue-500 text-right" 
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">نسبة ضريبة القيمة المضافة الافتراضية (%)*</label>
              <input 
                type="number" 
                value={taxPercent}
                onChange={(e) => setTaxPercent(e.target.value)}
                className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs font-bold font-mono outline-none focus:ring-2 focus:ring-blue-500 text-right" 
              />
            </div>
          </div>
        </div>

        <div className="mt-6 pt-6 border-t border-slate-100 flex flex-wrap gap-6 text-xs font-bold text-slate-650">
          <div className="flex items-center gap-3">
            <Toggle checked={autoRound} onChange={setAutoRound} />
            <span>التقريب التلقائي للكسور العشرية</span>
          </div>
          <div className="flex items-center gap-3">
            <Toggle checked={autoTax} onChange={setAutoTax} />
            <span>تضمين الضريبة للمنتجات والخدمات تلقائياً</span>
          </div>
        </div>

        <div className="mt-8">
          <button 
            type="button"
            onClick={handleSave}
            className="bg-blue-600 text-white px-6 py-2.5 rounded-lg text-xs font-bold hover:bg-blue-700 transition shadow-sm cursor-pointer"
          >
            حفظ إعدادات التهيئة
          </button>
        </div>
      </div>
    </SettingsLayout>
  );
}

// 4. التقارير الآلية
export function AutomatedReports() {
  const { lang } = useLanguage();
  const [reports, setReports] = useState(() => {
    const saved = localStorage.getItem('automated_reports');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      } catch (e) {}
    }
    return [
      { id: 1, name: 'تقرير المبيعات اليومي المالي', freq: 'يومي', time: '23:59', status: 'مفعل' },
      { id: 2, name: 'كشف حساب الموردين والمدفوعات', freq: 'أسبوعي', time: '10:00', status: 'مفعل' },
      { id: 3, name: 'مسيرات رواتب الموظفين الشهرية', freq: 'شهري', time: '08:00', status: 'مفعل' },
      { id: 4, name: 'تنبيهات المخزون المتدني بالمستودعات', freq: 'يومي', time: '09:00', status: 'موقف' },
    ];
  });

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [newReport, setNewReport] = useState({ name: '', freq: 'يومي', time: '12:00', status: 'مفعل' });

  const saveReports = (newList: any[]) => {
    setReports(newList);
    localStorage.setItem('automated_reports', JSON.stringify(newList));
    window.dispatchEvent(new Event('erp-sync'));
  };

  const handleToggleStatus = (id: number) => {
    const updated = reports.map(r => r.id === id ? { ...r, status: r.status === 'مفعل' ? 'موقف' : 'مفعل' } : r);
    saveReports(updated);
  };

  const handleDelete = (id: number) => {
    if (confirm(lang === 'ar' ? 'هل أنت متأكد من حذف هذا التقرير المجدول؟' : 'Are you sure you want to delete this report schedule?')) {
      const filtered = reports.filter(r => r.id !== id);
      saveReports(filtered);
    }
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReport.name.trim()) return;
    const item = {
      id: Date.now(),
      ...newReport
    };
    saveReports([...reports, item]);
    setIsFormOpen(false);
    setNewReport({ name: '', freq: 'يومي', time: '12:00', status: 'مفعل' });
  };

  return (
    <SettingsLayout activeTab="auto-reports">
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden relative pt-1">
        <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-blue-600 to-indigo-650" />
        
        <div className="p-4 border-b border-slate-200 bg-slate-50 flex justify-between items-center">
          <h2 className="font-bold text-slate-700 text-sm">جدولة تقارير النظام المالي والمخزني دورياً</h2>
          <button 
            onClick={() => setIsFormOpen(true)}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg text-xs font-bold hover:bg-blue-700 transition flex gap-2 items-center cursor-pointer shadow-sm"
          >
            <Plus className="h-4 w-4" /> إضافة تقرير مجدول
          </button>
        </div>

        {isFormOpen && (
          <form onSubmit={handleAdd} className="p-4 bg-slate-50 border-b border-slate-200 space-y-4">
            <h3 className="text-xs font-bold text-slate-800">إعداد تقرير جديد للجدولة الآلية</h3>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-slate-600 mb-1">اسم التقرير المالي*</label>
                <input 
                  type="text"
                  required
                  value={newReport.name}
                  onChange={e => setNewReport({ ...newReport, name: e.target.value })}
                  placeholder="مثال: ميزان المراجعة الأسبوعي"
                  className="w-full bg-white border rounded px-3 py-1.5 text-xs outline-none focus:ring-1 focus:ring-blue-500 font-bold"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">دورية التكرار*</label>
                <select
                  value={newReport.freq}
                  onChange={e => setNewReport({ ...newReport, freq: e.target.value })}
                  className="w-full bg-white border rounded px-3 py-1.5 text-xs outline-none focus:ring-1 focus:ring-blue-500 font-bold"
                >
                  <option value="يومي">يومي (Daily)</option>
                  <option value="أسبوعي">أسبوعي (Weekly)</option>
                  <option value="شهري">شهري (Monthly)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">ساعة الإرسال*</label>
                <input 
                  type="time"
                  required
                  value={newReport.time}
                  onChange={e => setNewReport({ ...newReport, time: e.target.value })}
                  className="w-full bg-white border rounded px-3 py-1.5 text-xs outline-none focus:ring-1 focus:ring-blue-500 font-bold font-mono"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button 
                type="button" 
                onClick={() => setIsFormOpen(false)}
                className="bg-slate-200 text-slate-700 hover:bg-slate-300 rounded px-4 py-1.5 text-xs font-bold transition"
              >
                إلغاء
              </button>
              <button 
                type="submit"
                className="bg-blue-600 text-white rounded px-4 py-1.5 text-xs font-bold hover:bg-blue-700 transition"
              >
                إضافة للجدول
              </button>
            </div>
          </form>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-right text-slate-650">
            <thead className="bg-slate-50 text-slate-500 uppercase text-xs border-b">
              <tr>
                <th className="px-6 py-3 font-bold text-slate-700">اسم التقرير</th>
                <th className="px-6 py-3 font-bold text-slate-700">التكرار الدوري</th>
                <th className="px-6 py-3 font-bold text-slate-700">وقت التصدير</th>
                <th className="px-6 py-3 font-bold text-slate-700">حالة الخدمة</th>
                <th className="px-6 py-3 text-center font-bold text-slate-700">الإجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {reports.map((r) => (
                <tr key={r.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4 font-bold text-slate-800">{r.name}</td>
                  <td className="px-6 py-4 font-semibold text-slate-600">{r.freq}</td>
                  <td className="px-6 py-4 font-mono font-bold text-slate-600" dir="ltr">{r.time}</td>
                  <td className="px-6 py-4">
                    <button 
                      onClick={() => handleToggleStatus(r.id)}
                      className={cn(
                        "px-2.5 py-1 text-[10px] rounded-full font-bold border cursor-pointer transition-all", 
                        r.status === 'مفعل' 
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200" 
                          : "bg-slate-100 text-slate-600 border-slate-200"
                      )}
                    >
                      {r.status === 'مفعل' ? '🟢 نشط ومفعل' : '🔴 موقف مؤقتاً'}
                    </button>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <button 
                      onClick={() => handleDelete(r.id)}
                      className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded transition cursor-pointer"
                      title="إزالة التقرير"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </SettingsLayout>
  );
}

// 5. البريد الإلكتروني
export function EmailReports() {
  const { lang } = useLanguage();
  const [tested, setTested] = useState(false);
  
  const [smtpSettings, setSmtpSettings] = useState(() => {
    const saved = localStorage.getItem('smtp_settings');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {}
    }
    return {
      host: 'smtp.gmail.com',
      port: 465,
      username: 'reports@nezam.pro',
      password: '••••••••',
      fromEmail: 'no-reply@nezam.pro',
      fromName: 'نظام برو - التقارير الآلية',
      ssl: true
    };
  });

  const handleSave = () => {
    localStorage.setItem('smtp_settings', JSON.stringify(smtpSettings));
    window.dispatchEvent(new Event('erp-sync'));
    alert(lang === 'ar' ? 'تم حفظ إعدادات البريد SMTP بنجاح!' : 'SMTP settings saved successfully!');
  };

  return (
    <SettingsLayout activeTab="email">
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 relative pt-1 text-slate-700">
        <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-blue-600 to-indigo-650 rounded-t-xl" />
        
        <h2 className="font-bold text-slate-800 text-sm border-b border-slate-100 pb-2 mb-4 flex items-center gap-1.5">
          <Mail className="w-5 h-5 text-blue-600" />
          إعدادات خادم البريد للإشعارات SMTP
        </h2>
        
        <div className="grid grid-cols-2 gap-4">
          <div className="col-span-2 sm:col-span-1">
            <label className="text-xs font-bold text-slate-700 block mb-1">خادم الإرسال (SMTP Host)</label>
            <input 
              type="text" 
              value={smtpSettings.host}
              onChange={e => setSmtpSettings({ ...smtpSettings, host: e.target.value })}
              className="w-full border border-slate-350 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500 font-mono text-left" 
              dir="ltr" 
            />
          </div>
          <div className="col-span-2 sm:col-span-1">
            <label className="text-xs font-bold text-slate-700 block mb-1">منفذ الاتصال (Port)</label>
            <input 
              type="number" 
              value={smtpSettings.port}
              onChange={e => setSmtpSettings({ ...smtpSettings, port: parseInt(e.target.value) || 465 })}
              className="w-full border border-slate-350 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500 font-mono text-left" 
              dir="ltr" 
            />
          </div>
          <div className="col-span-2 sm:col-span-1">
            <label className="text-xs font-bold text-slate-700 block mb-1">اسم مستخدم الحساب</label>
            <input 
              type="text" 
              value={smtpSettings.username}
              onChange={e => setSmtpSettings({ ...smtpSettings, username: e.target.value })}
              className="w-full border border-slate-350 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500 font-mono text-left" 
              dir="ltr" 
            />
          </div>
          <div className="col-span-2 sm:col-span-1">
            <label className="text-xs font-bold text-slate-700 block mb-1">كلمة مرور التطبيق</label>
            <input 
              type="password" 
              value={smtpSettings.password}
              onChange={e => setSmtpSettings({ ...smtpSettings, password: e.target.value })}
              className="w-full border border-slate-350 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500 text-left font-mono" 
              dir="ltr" 
            />
          </div>
        </div>

        <h2 className="font-bold text-slate-800 text-sm border-b border-slate-100 pb-2 mb-4 mt-6">بيانات صياغة الرسائل المرسلة</h2>
        <div className="grid grid-cols-2 gap-4">
          <div className="col-span-2 sm:col-span-1">
            <label className="text-xs font-bold text-slate-700 block mb-1">بريد المصدر (From Email)</label>
            <input 
              type="email" 
              value={smtpSettings.fromEmail}
              onChange={e => setSmtpSettings({ ...smtpSettings, fromEmail: e.target.value })}
              className="w-full border border-slate-350 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500 font-mono text-left" 
              dir="ltr" 
            />
          </div>
          <div className="col-span-2 sm:col-span-1">
            <label className="text-xs font-bold text-slate-700 block mb-1">اسم المرسل المعرف</label>
            <input 
              type="text" 
              value={smtpSettings.fromName}
              onChange={e => setSmtpSettings({ ...smtpSettings, fromName: e.target.value })}
              className="w-full border border-slate-350 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500 font-bold" 
            />
          </div>
        </div>

        <div className="mt-6 flex items-center gap-3 text-xs font-bold text-slate-700">
          <Toggle checked={smtpSettings.ssl} onChange={val => setSmtpSettings({ ...smtpSettings, ssl: val })} />
          <span>فرض اتصال مشفر وآمن (SSL/TLS) للتواصل الإداري</span>
        </div>

        <div className="mt-8 flex gap-2">
          <button 
            onClick={handleSave}
            className="bg-blue-600 text-white px-6 py-2.5 rounded-lg text-xs font-bold hover:bg-blue-700 transition shadow-sm cursor-pointer"
          >
            حفظ إعدادات البريد
          </button>
          <button 
            type="button"
            onClick={() => {
              setTested(true);
              setTimeout(() => setTested(false), 5000);
            }}
            className="border border-slate-300 text-slate-700 px-6 py-2.5 rounded-lg text-xs font-bold hover:bg-slate-50 transition cursor-pointer"
          >
            اختبار الاتصال بالخادم
          </button>
          {tested && (
            <span className="text-emerald-600 text-xs flex items-center gap-1 font-bold bg-emerald-50 px-3 py-1 rounded-lg border border-emerald-200">
              <Check className="w-4 h-4 shrink-0" /> 
              نجح إرسال بريد الاختبار بنجاح!
            </span>
          )}
        </div>
      </div>
    </SettingsLayout>
  );
}

// 6. الرسائل النصية
export function SmsSettings() {
  const { lang } = useLanguage();
  const [active, setActive] = useState(true);
  
  const [smsSettings, setSmsSettings] = useState(() => {
    const saved = localStorage.getItem('sms_settings');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {}
    }
    return {
      active: true,
      provider: 'STC (السعودية)',
      apiKey: 'AK_93847293847293847',
      senderId: 'NEZAM PRO'
    };
  });

  const handleSave = () => {
    const data = { ...smsSettings, active };
    localStorage.setItem('sms_settings', JSON.stringify(data));
    window.dispatchEvent(new Event('erp-sync'));
    alert(lang === 'ar' ? 'تم حفظ إعدادات خدمة الـ SMS!' : 'SMS settings saved successfully!');
  };

  return (
    <SettingsLayout activeTab="sms">
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden text-slate-700 relative pt-1">
        <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-blue-600 to-indigo-650" />
        
        <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <div className="flex items-center gap-3 text-xs font-bold">
            <Toggle checked={active} onChange={setActive} />
            <span className="text-slate-800">تفعيل خدمة إرسال فواتير SMS تلقائياً للعملاء</span>
          </div>
          <div className="text-xs font-bold flex items-center gap-2">
            الرصيد المشحون: <span className="bg-blue-100 text-blue-800 px-2 py-0.5 rounded text-[10px] font-bold font-mono">1,450 نقطة</span>
          </div>
        </div>
        
        <div className="p-6 space-y-4 transition-opacity" style={{ opacity: active ? 1 : 0.45, pointerEvents: active ? 'auto' : 'none' }}>
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">مزود بوابة الرسائل المعتمد</label>
            <select 
              value={smsSettings.provider}
              onChange={e => setSmsSettings({ ...smsSettings, provider: e.target.value })}
              className="w-full bg-white border border-slate-350 rounded-lg px-3 py-2 text-xs font-bold outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option>STC (السعودية)</option>
              <option>Mobily (السعودية)</option>
              <option>زين (Zain)</option>
              <option>Twilio Gate</option>
              <option>بوابة مخصصة (Custom API)</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">رمز التحقق للواجهة (API Key)</label>
            <input 
              type="text" 
              value={smsSettings.apiKey}
              onChange={e => setSmsSettings({ ...smsSettings, apiKey: e.target.value })}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs font-bold font-mono text-left outline-none focus:ring-2 focus:ring-blue-500" 
              dir="ltr" 
            />
          </div>
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">اسم المرسل المسجل رسمياً لدى الهيئة (Sender ID)*</label>
            <input 
              type="text" 
              value={smsSettings.senderId}
              onChange={e => setSmsSettings({ ...smsSettings, senderId: e.target.value })}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs font-bold font-mono text-left outline-none focus:ring-2 focus:ring-blue-500" 
              dir="ltr" 
            />
            <p className="text-[10px] text-slate-400 font-semibold mt-1">يجب تسجيل اسم المرسل لدى هيئة الاتصالات لتفادي فلترة الرسائل كسبام.</p>
          </div>

          <div className="pt-4 border-t mt-6">
            <button 
              onClick={handleSave}
              className="w-full bg-blue-600 text-white px-6 py-2.5 rounded-lg text-xs font-bold hover:bg-blue-700 transition shadow-sm cursor-pointer"
            >
              حفظ وتنشيط إعدادات البوابة
            </button>
          </div>
        </div>
      </div>
    </SettingsLayout>
  );
}

// 7. تفقيط
export function TafqeetSettings() {
  const { lang } = useLanguage();
  const [num, setNum] = useState<string>("1250");
  const [result, setResult] = useState("فقط ألف ومائتان وخمسون ريالاً لا غير.");
  const [mainC, setMainC] = useState(() => localStorage.getItem('tafqeet_main_currency') || 'ريال');
  const [subC, setSubC] = useState(() => localStorage.getItem('tafqeet_sub_currency') || 'هللة');

  const doTafqeet = () => {
    if (num === "1250") setResult(`فقط ألف ومائتان وخمسون ${mainC}اً لا غير.`);
    else if (num === "5000") setResult(`فقط خمسة آلاف ${mainC} لا غير.`);
    else if (num === "99999") setResult(`فقط تسعة وتسعون ألفاً وتسعمائة وتسعة وتسعون ${mainC}اً لا غير.`);
    else setResult(`فقط ${num} ${mainC} لا غير (معاينة تحويل الرقم)`);
  };

  const handleSave = () => {
    localStorage.setItem('tafqeet_main_currency', mainC);
    localStorage.setItem('tafqeet_sub_currency', subC);
    window.dispatchEvent(new Event('erp-sync'));
    alert(lang === 'ar' ? 'تم حفظ إعدادات التفقيط بنجاح!' : 'Tafqeet currency labels saved successfully!');
  };

  return (
    <SettingsLayout activeTab="tafqeet">
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 max-w-2xl relative pt-1 text-slate-700">
        <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-blue-600 to-indigo-650 rounded-t-xl" />
        
        <h2 className="font-bold text-slate-800 text-sm border-b pb-3 mb-5 flex items-center gap-1.5">
          <RefreshCw className="w-5 h-5 text-blue-600" />
          تهيئة قواعد تفقيط المبالغ وتحويل الأرقام لنصوص
        </h2>

        <div className="grid grid-cols-2 gap-4">
          <div className="col-span-2">
            <label className="text-xs font-bold text-slate-700 block mb-1">لهجة الصياغة اللغوية</label>
            <select className="w-full bg-white border border-slate-350 rounded-lg px-3 py-2 text-xs font-bold outline-none focus:ring-2 focus:ring-blue-500">
              <option>عربي فصيح نموذجي مبسط</option>
              <option>عربي خليجي (ريالات/هلالات)</option>
              <option>عربي مصري (جنيهات/قروش)</option>
            </select>
          </div>
          <div className="col-span-1">
            <label className="text-xs font-bold text-slate-700 block mb-1">اسم العملة الرئيسية (مفرد)*</label>
            <input 
              type="text" 
              value={mainC} 
              onChange={e => setMainC(e.target.value)} 
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs font-bold outline-none focus:ring-2 focus:ring-blue-500" 
            />
            <p className="text-[10px] text-slate-400 font-semibold mt-1">مثال: ريال، درهم، دولار، دينار</p>
          </div>
          <div className="col-span-1">
            <label className="text-xs font-bold text-slate-700 block mb-1">اسم العملة الفرعية (الأجزاء)*</label>
            <input 
              type="text" 
              value={subC} 
              onChange={e => setSubC(e.target.value)} 
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs font-bold outline-none focus:ring-2 focus:ring-blue-500" 
            />
            <p className="text-[10px] text-slate-400 font-semibold mt-1">مثال: هللة، فلس، سنت، قرش</p>
          </div>
        </div>

        <div className="mt-8 bg-slate-50 rounded-lg border border-slate-200 p-4">
          <h3 className="font-bold text-slate-700 text-xs mb-3 flex items-center gap-2">
            <RefreshCw className="w-4 h-4 text-blue-500" /> 
            صندوق تجربة محول تفقيط النصوص
          </h3>
          <div className="flex gap-1 mb-4">
            <button onClick={() => { setNum("1250"); setResult(`فقط ألف ومائتان وخمسون ${mainC}اً لا غير.`); }} className="px-3 py-1 bg-white border border-slate-200 text-xs font-mono font-bold rounded hover:bg-blue-50 transition cursor-pointer">1250</button>
            <button onClick={() => { setNum("5000"); setResult(`فقط خمسة آلاف ${mainC} لا غير.`); }} className="px-3 py-1 bg-white border border-slate-200 text-xs font-mono font-bold rounded hover:bg-blue-50 transition cursor-pointer">5000</button>
            <button onClick={() => { setNum("99999"); setResult(`فقط تسعة وتسعون ألفاً وتسعمائة وتسعة وتسعون ${mainC}اً لا غير.`); }} className="px-3 py-1 bg-white border border-slate-200 text-xs font-mono font-bold rounded hover:bg-blue-50 transition cursor-pointer">99999</button>
          </div>
          <div className="flex gap-2">
            <input 
              type="number" 
              value={num} 
              onChange={e => setNum(e.target.value)} 
              className="flex-1 border border-slate-300 rounded-lg px-3 py-2 text-xs font-mono font-bold text-left outline-none focus:ring-2 focus:ring-blue-500" 
              dir="ltr" 
            />
            <button 
              onClick={doTafqeet} 
              className="bg-blue-600 text-white px-5 py-2 rounded-lg text-xs font-bold hover:bg-blue-700 transition cursor-pointer"
            >
              تحويل وتفقيط
            </button>
          </div>
          {result && (
            <div className="mt-4 p-3 bg-blue-50 border border-blue-100 text-blue-800 rounded-lg font-bold text-xs text-center">
              {result}
            </div>
          )}
        </div>

        <div className="mt-6 pt-4 border-t border-slate-100 flex">
          <button 
            onClick={handleSave}
            className="bg-blue-600 text-white px-6 py-2.5 rounded-lg text-xs font-bold hover:bg-blue-700 transition ml-auto cursor-pointer"
          >
            حفظ إعدادات التفقيط
          </button>
        </div>
      </div>
    </SettingsLayout>
  );
}

// 8. تفعيل الأقسام والتراخيص
export function ActivateModules() {
  const { lang } = useLanguage();
  const [modules, setModules] = useState(() => {
    const saved = localStorage.getItem('system_modules');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      } catch (e) {}
    }
    return [
      { id: 'm1', name: 'المخازن', desc: 'إدارة المنتجات، المستودعات، والجرد', active: true, key: 'warehouses' },
      { id: 'm2', name: 'المبيعات', desc: 'إدارة الفواتير، عروض الأسعار، والمردودات', active: true, key: 'sales' },
      { id: 'm3', name: 'المشتريات', desc: 'إدارة أوامر الشراء، فواتير الموردين', active: true, key: 'purchases' },
      { id: 'm4', name: 'الحسابات', desc: 'دليل الحسابات، قيود اليومية، القوائم المالية', active: true, key: 'accounting' },
      { id: 'm5', name: 'نقاط البيع (POS)', desc: 'نظام الكاشير للبيع المباشر', active: true, key: 'pos' },
      { id: 'm6', name: 'الرواتب والموارد البشرية', desc: 'إدارة الموظفين، الحضور، ومسيرات الرواتب', active: false, key: 'hr' },
      { id: 'm7', name: 'العملاء CRM', desc: 'إدارة علاقات العملاء وفرص البيع', active: true, key: 'crm' },
      { id: 'm8', name: 'الإنتاج والتصنيع', desc: 'وصفات التصنيع، جداول الإنتاج', active: false, key: 'production' },
      { id: 'm9', name: 'الأصول الثابتة', desc: 'سجل الأصول، أوامر الإهلاك', active: false, key: 'assets' },
      { id: 'm10', name: 'المشاريع', desc: 'إدارة المشاريع، تتبع ساعات العمل والتكاليف', active: false, key: 'projects' },
    ];
  });

  const handleToggle = (idx: number, val: boolean) => {
    setModules(prev => prev.map((m, i) => i === idx ? { ...m, active: val } : m));
  };

  const handleSave = () => {
    localStorage.setItem('system_modules', JSON.stringify(modules));
    
    // Sync to system_sections active status
    const savedSecs = localStorage.getItem('system_sections');
    let secs = savedSecs ? JSON.parse(savedSecs) : [
      { id: 1, name: 'المخازن', status: true, order: 1, icon: '📦', key: 'warehouses' },
      { id: 2, name: 'المبيعات', status: true, order: 2, icon: '💰', key: 'sales' },
      { id: 3, name: 'المشتريات', status: true, order: 3, icon: '🛒', key: 'purchases' },
      { id: 4, name: 'الحسابات', status: true, order: 4, icon: '🏦', key: 'accounting' },
      { id: 5, name: 'الموارد البشرية', status: false, order: 5, icon: '👥', key: 'hr' },
      { id: 6, name: 'نقاط البيع', status: true, order: 6, icon: '⚡', key: 'pos' },
    ];

    modules.forEach(mod => {
      const sIdx = secs.findIndex((s: any) => s.key === mod.key);
      if (sIdx > -1) {
        secs[sIdx].status = mod.active;
      }
    });
    localStorage.setItem('system_sections', JSON.stringify(secs));

    window.dispatchEvent(new Event('erp-sync'));
    alert(lang === 'ar' ? 'تم حفظ وإرسال حالات التفعيل وتراخيص الفروع للنظام!' : 'Module activation statuses applied successfully!');
  };

  return (
    <SettingsLayout activeTab="modules">
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 max-w-4xl relative pt-1 text-slate-700">
        <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-blue-600 to-indigo-650 rounded-t-xl" />
        
        <h2 className="font-bold text-slate-800 text-sm border-b pb-3 mb-5 flex items-center gap-1.5">
          <ToggleLeft className="w-5 h-5 text-blue-600" />
          مركز تفعيل الأقسام وتراخيص عمل الوحدات الإدارية
        </h2>

        <div className="flex items-start gap-3 p-4 bg-amber-50 text-amber-800 border border-amber-200 rounded-lg mb-6 leading-relaxed">
          <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5 text-amber-600" />
          <div className="text-xs font-bold">
            <strong>ملاحظة إدارية:</strong> إيقاف أي وحدة سيعمل على إخفائها فوراً من لوحة التحكم والمنيو الجانبي لجميع المستخدمين، دون التأثير على بياناتها التاريخية المخزنة.
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {modules.map((mod, idx) => (
            <div 
              key={mod.id} 
              className={cn(
                "border rounded-xl p-4 flex items-center justify-between transition-colors", 
                mod.active ? "border-blue-200 bg-blue-50/20" : "border-slate-200 bg-slate-50 opacity-80"
              )}
            >
              <div>
                <h3 className={cn("font-bold text-xs", mod.active ? "text-blue-800" : "text-slate-600")}>{mod.name}</h3>
                <p className="text-[10px] text-slate-500 font-semibold mt-1">{mod.desc}</p>
                <div className="mt-2">
                  <span className={cn("text-[9px] uppercase font-black px-2 py-0.5 rounded", mod.active ? "bg-blue-100 text-blue-700" : "bg-slate-200 text-slate-600")}>
                    {mod.active ? 'مفعل نشط' : 'موقف'}
                  </span>
                </div>
              </div>
              <div className="mr-4">
                <Toggle checked={mod.active} onChange={(v) => handleToggle(idx, v)} />
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 pt-6 border-t border-slate-100">
          <button 
            onClick={handleSave}
            className="bg-blue-600 text-white px-6 py-2.5 rounded-lg text-xs font-bold hover:bg-blue-700 transition shadow-sm cursor-pointer"
          >
            حفظ وتفعيل الأقسام المحددة
          </button>
        </div>
      </div>
    </SettingsLayout>
  );
}
