import React, { useState, useMemo } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { useErp } from '../contexts/ErpContext';
import { 
  Users, 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  UserCheck, 
  AlertTriangle, 
  TrendingUp, 
  DollarSign, 
  Download, 
  Printer, 
  Briefcase,
  X 
} from 'lucide-react';
import { cn } from '../lib/utils';

interface Affiliate {
  id: string;
  code: string;
  name: string;
  companyName: string;
  phone: string;
  email: string;
  creditLimit: number;
  balance: number;
  status: 'active' | 'suspended';
  notes?: string;
}

const initialCustomers: Affiliate[] = [
  { id: '1', code: 'CUST-3001', name: 'أحمد سليمان الحربي', companyName: 'مؤسسة الرياض للتوريدات القابضة', phone: '0501234567', email: 'ahmed.harbi@riyadhco.sa', creditLimit: 50000, balance: 12400, status: 'active', notes: 'عميل ممتاز ملتزم بالسداد خلال الـ 30 يوماً' },
  { id: '2', code: 'CUST-3002', name: 'سارة عبدالرحمن الفهد', companyName: 'مجموعة المدى المتقدمة المحدودة', phone: '0559876543', email: 'sara.fahd@almada.sa', creditLimit: 100000, balance: 45000, status: 'active' },
  { id: '3', code: 'CUST-3003', name: 'فيصل السديري', companyName: 'شركة النخبة لحلول الطاقة المستدامة', phone: '0563456789', email: 'nalsudairy@elitesolutions.net', creditLimit: 200000, balance: 0, status: 'active' },
  { id: '4', code: 'CUST-3004', name: 'عبدالله العتيبي', companyName: 'مركز التكنولوجيا التفاعلية للبرمجيات', phone: '0542345678', email: 'al-otaibi@tech-center.sa', creditLimit: 20000, balance: 8500, status: 'suspended', notes: 'تم الإيقاف مؤقتاً لتجاوزه رصيد الائتمان المقبول' }
];

const initialSuppliers: Affiliate[] = [
  { id: '1', code: 'SUP-4001', name: 'المهندس عبدالرحمن الماجد', companyName: 'الشركة المتحدة للمعدات والأجهزة التقنية', phone: '0112345678', email: 'majed@unitedtech.com', creditLimit: 250000, balance: 87200, status: 'active' },
  { id: '2', code: 'SUP-4002', name: 'خالد عبدالله الرويس', companyName: 'مؤسسة حلول النظم والشبكات والكمبيوتر', phone: '0126754321', email: 'k.ruwais@networksol.com.sa', creditLimit: 150000, balance: 124000, status: 'active' },
  { id: '3', code: 'SUP-4003', name: 'أوليفيه فيراري', companyName: 'شركة التوريد المتكامل للخدمات والبرمجيات', phone: '0139876543', email: 'ferrari@globalsupply.com', creditLimit: 500000, balance: 0, status: 'active' },
  { id: '4', code: 'SUP-4004', name: 'طارق غسان اليافي', companyName: 'مستورد الشرق الإلكتروني للألعاب والبرمجيات', phone: '0551234987', email: 'y_ghassan@eastgaming.com', creditLimit: 50000, balance: 3100, status: 'suspended', notes: 'معلق حتى استلام تراخيص شهادة الجودة' }
];

export function Customers() {
  const { lang, dir } = useLanguage();
  const { currencySymbol, currencyCode } = useErp();
  const [activeTab, setActiveTab] = useState<'customers' | 'suppliers'>('customers');
  const [customers, setCustomers] = useState<Affiliate[]>(initialCustomers);
  const [suppliers, setSuppliers] = useState<Affiliate[]>(initialSuppliers);
  const [search, setSearch] = useState('');

  // Modals status
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Affiliate | null>(null);
  const [formData, setFormData] = useState<Partial<Affiliate>>({
    name: '',
    companyName: '',
    phone: '',
    email: '',
    creditLimit: 20000,
    balance: 0,
    status: 'active',
    notes: ''
  });

  const activeList = activeTab === 'customers' ? customers : suppliers;
  const setList = activeTab === 'customers' ? setCustomers : setSuppliers;

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q || q === '*') return activeList;
    return activeList.filter(item => 
      item.name.toLowerCase().includes(q) ||
      item.companyName.toLowerCase().includes(q) ||
      item.code.toLowerCase().includes(q) ||
      item.phone.includes(q) ||
      (item.email && item.email.toLowerCase().includes(q))
    );
  }, [activeList, search]);

  // Statistics
  const totalBalance = useMemo(() => {
    return activeList.reduce((sum, item) => sum + item.balance, 0);
  }, [activeList]);

  const activeCount = useMemo(() => {
    return activeList.filter(item => item.status === 'active').length;
  }, [activeList]);

  const suspendedCount = useMemo(() => {
    return activeList.filter(item => item.status === 'suspended').length;
  }, [activeList]);

  const handleOpenAdd = () => {
    setEditingItem(null);
    setFormData({
      name: '',
      companyName: '',
      phone: '',
      email: '',
      creditLimit: 50000,
      balance: 0,
      status: 'active',
      notes: ''
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item: Affiliate) => {
    setEditingItem(item);
    setFormData({ ...item });
    setIsModalOpen(true);
  };

  const handleDelete = (id: string) => {
    if (confirm(lang === 'ar' ? 'هل أنت متأكد من رغبتك في حذف هذا السجل بشكل نهائي؟' : 'Are you sure you want to delete this record permanently?')) {
      setList(prev => prev.filter(item => item.id !== id));
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.companyName || !formData.phone) {
      alert(lang === 'ar' ? 'من فضلك املأ الحقول الإلزامية الأساسية' : 'Please fill all mandatory fields');
      return;
    }

    if (editingItem) {
      // Edit mode
      setList(prev => prev.map(item => item.id === editingItem.id ? { ...item, ...formData } as Affiliate : item));
    } else {
      // Add mode
      const newCode = activeTab === 'customers' 
        ? `CUST-${3000 + customers.length + 1}` 
        : `SUP-${4000 + suppliers.length + 1}`;
      const newItem: Affiliate = {
        id: Date.now().toString(),
        code: newCode,
        name: formData.name || '',
        companyName: formData.companyName || '',
        phone: formData.phone || '',
        email: formData.email || '',
        creditLimit: Number(formData.creditLimit) || 0,
        balance: Number(formData.balance) || 0,
        status: formData.status || 'active',
        notes: formData.notes || ''
      };
      setList(prev => [newItem, ...prev]);
    }
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Title & Actions */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            {lang === 'ar' ? 'إدارة العملاء والموردين الموحدة' : 'Unified Partners Hub'}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            {lang === 'ar' ? 'تعديل، إدارة، ومتابعة جميع شركاء الأعمال والمستحقات والديون' : 'Configure, manage, and monitor business partners, ledgers, and metrics'}
          </p>
        </div>
        
        <div className="flex gap-2">
          <button 
            type="button"
            onClick={handleOpenAdd}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg font-bold text-sm transition shadow-sm active:scale-95 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>
              {activeTab === 'customers' 
                ? (lang === 'ar' ? 'إضافة عميل جديد' : 'New Customer') 
                : (lang === 'ar' ? 'إضافة مورد بضاعة' : 'New Supplier')}
            </span>
          </button>
        </div>
      </div>

      {/* Main Tabs Selection */}
      <div className="flex border-b border-slate-200">
        <button
          onClick={() => { setActiveTab('customers'); setSearch(''); }}
          className={cn(
            "px-6 py-3 font-bold text-sm border-b-2 transition-all flex items-center gap-2 cursor-pointer",
            activeTab === 'customers' 
              ? "border-blue-600 text-blue-600 bg-blue-50/50" 
              : "border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-100"
          )}
        >
          <Users className="w-4 h-4" />
          <span>{lang === 'ar' ? 'العملاء المستحقين' : 'Customers Directory'}</span>
          <span className="bg-blue-100 text-blue-800 text-xs px-2 py-0.5 rounded-full font-bold">
            {customers.length}
          </span>
        </button>

        <button
          onClick={() => { setActiveTab('suppliers'); setSearch(''); }}
          className={cn(
            "px-6 py-3 font-bold text-sm border-b-2 transition-all flex items-center gap-2 cursor-pointer",
            activeTab === 'suppliers' 
              ? "border-blue-600 text-blue-600 bg-blue-50/50" 
              : "border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-100"
          )}
        >
          <Briefcase className="w-4 h-4" />
          <span>{lang === 'ar' ? 'الموردين المعتمدين' : 'Suppliers Directory'}</span>
          <span className="bg-slate-200 text-slate-800 text-xs px-2 py-0.5 rounded-full font-bold">
            {suppliers.length}
          </span>
        </button>
      </div>

      {/* Dynamic KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
              {activeTab === 'customers' ? (lang === 'ar' ? 'إجمالي العملاء' : 'Total Customers') : (lang === 'ar' ? 'إجمالي الموردين' : 'Total Suppliers')}
            </p>
            <h3 className="text-2xl font-black text-slate-800">{activeList.length}</h3>
          </div>
          <div className="p-3 rounded-full bg-blue-50 text-blue-600">
            <Users className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
              {activeTab === 'customers' ? (lang === 'ar' ? 'الرصيد المستحق لهم' : 'Outstanding Credit') : (lang === 'ar' ? 'الرصيد الدائن لنا' : 'Outstanding Debt')}
            </p>
            <h3 className="text-2xl font-black text-slate-800">{totalBalance.toLocaleString()} {currencySymbol}</h3>
          </div>
          <div className="p-3 rounded-full bg-emerald-50 text-emerald-600">
            <DollarSign className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
              {lang === 'ar' ? 'حسابات نشطة' : 'Active Account Handles'}
            </p>
            <h3 className="text-2xl font-black text-slate-800">{activeCount}</h3>
          </div>
          <div className="p-3 rounded-full bg-indigo-50 text-indigo-600">
            <UserCheck className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
              {lang === 'ar' ? 'حسابات معطلة' : 'Suspended Handles'}
            </p>
            <h3 className="text-2xl font-black text-red-600">{suspendedCount}</h3>
          </div>
          <div className="p-3 rounded-full bg-red-50 text-red-600">
            <AlertTriangle className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Actions and Grid Data Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex flex-col md:flex-row gap-4 justify-between items-center bg-slate-50/50">
          {/* Quick Search */}
          <div className="relative w-full md:w-96">
            <Search className={cn("absolute top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400", dir === 'rtl' ? 'right-3' : 'left-3')} />
            <input 
              type="text" 
              placeholder={lang === 'ar' ? 'البحث بالاسم، الشركة، الكود، أو الجوال...' : 'Search by name, company, code...'} 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className={cn(
                "w-full bg-white border border-slate-300 rounded-lg py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-500 transition-shadow text-slate-800 font-medium",
                dir === 'rtl' ? 'pl-3 pr-10' : 'pl-10 pr-3'
              )}
            />
          </div>

          {/* Quick Controls */}
          <div className="flex items-center gap-2 w-full md:w-auto justify-end">
            <button 
              onClick={() => {
                const isAr = lang === 'ar';
                const headers = isAr 
                  ? ['الكود', 'الاسم', 'الشركة/العنوان', 'رقم الهاتف', 'البريد الإلكتروني', 'الرصيد الدفتري', 'الحالة']
                  : ['Code', 'Name', 'Company/Address', 'Phone', 'Email', 'Ledger Balance', 'Status'];
                
                let csvContent = '\uFEFF'; 
                csvContent += headers.map(h => `"${h}"`).join(',') + '\n';
                
                filteredItems.forEach(item => {
                  const statusLabel = item.status === 'active' 
                    ? (isAr ? 'نشط' : 'Active') 
                    : (isAr ? 'موقف' : 'Suspended');
                  
                  const row = [
                    item.code,
                    item.name,
                    item.company || '',
                    item.phone,
                    item.email || '',
                    item.balance,
                    statusLabel
                  ].map(val => `"${String(val).replace(/"/g, '""')}"`);
                  
                  csvContent += row.join(',') + '\n';
                });
                
                const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
                const url = URL.createObjectURL(blob);
                const link = document.createElement('a');
                link.href = url;
                const fileName = isAr 
                  ? `كشف_الشركاء_${activeTab === 'customers' ? 'العملاء' : 'الموردين'}.csv`
                  : `partners_report_${activeTab}.csv`;
                link.setAttribute('download', fileName);
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
              }}
              className="p-2 border border-slate-200 hover:border-slate-300 rounded-lg text-slate-600 bg-white hover:bg-slate-50 transition cursor-pointer"
              title={lang === 'ar' ? 'تصدير Excel' : 'Export to Excel'}
            >
              <Download className="w-4 h-4" />
            </button>
            <button 
              onClick={() => {
                window.print();
              }}
              className="p-2 border border-slate-200 hover:border-slate-300 rounded-lg text-slate-600 bg-white hover:bg-slate-50 transition cursor-pointer"
              title={lang === 'ar' ? 'طباعة التقرير' : 'Print Report'}
            >
              <Printer className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Data Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left rtl:text-right text-slate-600">
            <thead className="text-xs text-slate-500 uppercase bg-slate-50 border-b border-slate-200">
              <tr>
                <th scope="col" className="px-6 py-4 font-bold text-slate-700">{lang === 'ar' ? 'الكود' : 'Code'}</th>
                <th scope="col" className="px-6 py-4 font-bold text-slate-700">{lang === 'ar' ? 'الاسم' : 'Name'}</th>
                <th scope="col" className="px-6 py-4 font-bold text-slate-700">{lang === 'ar' ? 'الشركة والمؤسسة' : 'Company'}</th>
                <th scope="col" className="px-6 py-4 font-bold text-slate-700">{lang === 'ar' ? 'رقم الهاتف' : 'Phone'}</th>
                <th scope="col" className="px-6 py-4 font-bold text-slate-700">{lang === 'ar' ? 'الحد الافتراضي' : 'Credit Limit'}</th>
                <th scope="col" className="px-6 py-4 font-bold text-slate-700">{lang === 'ar' ? 'الرصيد الدفاتري' : 'Ledger Balance'}</th>
                <th scope="col" className="px-6 py-4 font-bold text-slate-700 text-center">{lang === 'ar' ? 'الحالة' : 'Status'}</th>
                <th scope="col" className="px-6 py-4 font-bold text-slate-700 text-center">{lang === 'ar' ? 'الإجراءات والتحكم' : 'Actions'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredItems.length > 0 ? (
                filteredItems.map(item => (
                  <tr key={item.id} className="bg-white hover:bg-slate-50/70 transition-colors">
                    <td className="px-6 py-4 font-mono font-bold text-blue-600 whitespace-nowrap">{item.code}</td>
                    <td className="px-6 py-4 font-bold text-slate-800 whitespace-nowrap">
                      <div>
                        <div>{item.name}</div>
                        {item.email && <div className="text-[10px] text-slate-400 font-mono font-normal">{item.email}</div>}
                      </div>
                    </td>
                    <td className="px-6 py-4 font-semibold text-slate-600 whitespace-nowrap">{item.companyName}</td>
                    <td className="px-6 py-4 font-mono text-slate-500 whitespace-nowrap">{item.phone}</td>
                    <td className="px-6 py-4 text-slate-700 font-bold whitespace-nowrap">{item.creditLimit.toLocaleString()} {currencySymbol}</td>
                    <td className="px-6 py-4 font-bold whitespace-nowrap text-slate-800">
                      <span className={cn(
                        item.balance > 0 ? "text-amber-700" : "text-slate-500"
                      )}>
                        {item.balance.toLocaleString()} {currencySymbol}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center whitespace-nowrap">
                      <span className={cn(
                        "text-[11px] font-extrabold px-2.5 py-1 rounded-full",
                        item.status === 'active' 
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-300" 
                          : "bg-red-50 text-red-700 border border-red-300"
                      )}>
                        {item.status === 'active' ? (lang === 'ar' ? 'نشط ومفعل' : 'Active') : (lang === 'ar' ? 'موقوف مؤقتاً' : 'Suspended')}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center whitespace-nowrap">
                      <div className="flex items-center justify-center gap-2">
                        <button 
                          onClick={() => handleOpenEdit(item)} 
                          className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-md transition"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button 
                          onClick={() => handleDelete(item.id)} 
                          className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md transition"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={8} className="px-6 py-12 text-center text-slate-400 font-bold">
                    {lang === 'ar' ? 'لا توجد تطابقات لشركاء الأعمال المطلوبين' : 'No matching partners found'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Dialog Form Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm" dir={dir}>
          <div className="bg-white rounded-xl shadow-xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]">
            <div className="flex justify-between items-center p-4 border-b border-slate-200 bg-slate-50">
              <h3 className="font-bold text-lg text-slate-800">
                {editingItem 
                  ? (lang === 'ar' ? `تعديل ملف: ${editingItem.name}` : `Edit Partner: ${editingItem.name}`)
                  : (activeTab === 'customers' ? (lang === 'ar' ? 'تسجيل عميل جديد' : 'Register Customer') : (lang === 'ar' ? 'تسجيل مورد جديد' : 'Register Supplier'))
                }
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600 p-1 rounded-lg">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 overflow-y-auto space-y-4 flex-1">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">{lang === 'ar' ? 'اسم الشريك الثلاثي*' : 'Full Name*'}</label>
                  <input 
                    type="text" 
                    required
                    className="w-full bg-white border border-slate-300 rounded-lg py-2 px-3 text-sm focus:ring-2 focus:ring-blue-500 text-slate-800 outline-none"
                    value={formData.name || ''}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">{lang === 'ar' ? 'اسم الشركة التجارية*' : 'Company Name*'}</label>
                  <input 
                    type="text" 
                    required
                    className="w-full bg-white border border-slate-300 rounded-lg py-2 px-3 text-sm focus:ring-2 focus:ring-blue-500 text-slate-800 outline-none"
                    value={formData.companyName || ''}
                    onChange={(e) => setFormData({...formData, companyName: e.target.value})}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">{lang === 'ar' ? 'رقم الهاتف/الجوال*' : 'Phone Number*'}</label>
                  <input 
                    type="text" 
                    required
                    className="w-full bg-white border border-slate-300 rounded-lg py-2 px-3 text-sm focus:ring-2 focus:ring-blue-500 text-slate-800 outline-none font-mono"
                    value={formData.phone || ''}
                    onChange={(e) => setFormData({...formData, phone: e.target.value})}
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">{lang === 'ar' ? 'البريد الإلكتروني' : 'Email Address'}</label>
                  <input 
                    type="email" 
                    className="w-full bg-white border border-slate-300 rounded-lg py-2 px-3 text-sm focus:ring-2 focus:ring-blue-500 text-slate-800 outline-none font-mono"
                    value={formData.email || ''}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">{lang === 'ar' ? 'الحد الائتماني المسموح به' : `Credit limit (${currencyCode})`}</label>
                  <input 
                    type="number" 
                    className="w-full bg-white border border-slate-300 rounded-lg py-2 px-3 text-sm focus:ring-2 focus:ring-blue-500 text-slate-800 outline-none"
                    value={formData.creditLimit || ''}
                    onChange={(e) => setFormData({...formData, creditLimit: Number(e.target.value)})}
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">{lang === 'ar' ? 'الرصيد الافتتاحي المستحق' : `Incurred Balance (${currencyCode})`}</label>
                  <input 
                    type="number" 
                    className="w-full bg-white border border-slate-300 rounded-lg py-2 px-3 text-sm focus:ring-2 focus:ring-blue-500 text-slate-800 outline-none"
                    value={formData.balance || ''}
                    onChange={(e) => setFormData({...formData, balance: Number(e.target.value)})}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">{lang === 'ar' ? 'حالة الحساب والتعاملات' : 'Account Status'}</label>
                <div className="flex gap-4 mt-1">
                  <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                    <input 
                      type="radio" 
                      name="status"
                      checked={formData.status === 'active'}
                      onChange={() => setFormData({...formData, status: 'active'})}
                      className="w-4 h-4 text-blue-600"
                    />
                    <span>{lang === 'ar' ? 'نشط ومفعل' : 'Active handle'}</span>
                  </label>
                  <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                    <input 
                      type="radio" 
                      name="status"
                      checked={formData.status === 'suspended'}
                      onChange={() => setFormData({...formData, status: 'suspended'})}
                      className="w-4 h-4 text-red-600"
                    />
                    <span>{lang === 'ar' ? 'موقوف مؤقتاً' : 'Suspended limit'}</span>
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">{lang === 'ar' ? 'ملاحظات إضافية' : 'Internal Notes'}</label>
                <textarea 
                  className="w-full bg-white border border-slate-300 rounded-lg py-2 px-3 text-sm focus:ring-2 focus:ring-blue-500 text-slate-800 outline-none h-20 resize-none"
                  value={formData.notes || ''}
                  onChange={(e) => setFormData({...formData, notes: e.target.value})}
                />
              </div>

              <div className="pt-4 border-t border-slate-200 flex justify-end gap-2">
                <button 
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-sm font-bold text-slate-600 hover:bg-slate-200 bg-slate-100 rounded-lg transition"
                >
                  {lang === 'ar' ? 'إلغاء' : 'Cancel'}
                </button>
                <button 
                  type="submit"
                  className="px-4 py-2 text-sm font-bold text-white hover:bg-blue-700 bg-blue-600 rounded-lg transition shadow-sm"
                >
                  {lang === 'ar' ? 'رصد وحفظ البيانات' : 'Save Details'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
