import React, { useState, useMemo, useEffect } from 'react';
import { useLanguage } from '../../contexts/LanguageContext';
import { useErp, Supplier } from '../../contexts/ErpContext';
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
  X,
  CreditCard,
  FileText,
  MapPin,
  FileSpreadsheet,
  Calendar,
  CheckCircle,
  Eye
} from 'lucide-react';
import { cn } from '../../lib/utils';

export default function SuppliersPage() {
  const { lang, dir } = useLanguage();
  const { 
    suppliers, 
    addSupplier, 
    editSupplier, 
    deleteSupplier, 
    currencySymbol, 
    currencyCode 
  } = useErp();

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');

  // Modals status
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Supplier | null>(null);
  
  // Drawer/Profile status
  const [viewingSupplier, setViewingSupplier] = useState<Supplier | null>(null);
  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('نقدي من الصندوق الرئيسي');
  const [paymentNotes, setPaymentNotes] = useState('');

  const [formData, setFormData] = useState<Partial<Supplier>>({
    name: '',
    code: '',
    phone: '',
    email: '',
    taxNumber: '',
    address: '',
    category: 'مورد عام',
    creditLimit: 100000,
    status: 'نشط'
  });

  // Load purchase orders for transaction history
  const [purchaseOrders, setPurchaseOrders] = useState<any[]>([]);
  const [journalVouchers, setJournalVouchers] = useState<any[]>([]);
  const [cashVouchers, setCashVouchers] = useState<any[]>([]);

  const loadLogsAndHistory = () => {
    try {
      const savedOrders = localStorage.getItem('generic_page_المشتريات_أمر شراء');
      if (savedOrders) setPurchaseOrders(JSON.parse(savedOrders));

      const savedJvs = localStorage.getItem('generic_page_قيد اليومية');
      if (savedJvs) setJournalVouchers(JSON.parse(savedJvs));

      const savedVouchers = localStorage.getItem('generic_page_استلام وصرف النقدية والدفع');
      if (savedVouchers) setCashVouchers(JSON.parse(savedVouchers));
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    loadLogsAndHistory();
    const handleSync = () => {
      loadLogsAndHistory();
    };
    window.addEventListener('erp-sync', handleSync);
    window.addEventListener('storage', handleSync);
    return () => {
      window.removeEventListener('erp-sync', handleSync);
      window.removeEventListener('storage', handleSync);
    };
  }, []);

  // Sync details if the viewing supplier is updated in context
  const activeViewingSupplier = useMemo(() => {
    if (!viewingSupplier) return null;
    return suppliers.find(s => s.id === viewingSupplier.id) || viewingSupplier;
  }, [suppliers, viewingSupplier]);

  const categoriesList = useMemo(() => {
    const list = new Set(suppliers.map(s => s.category));
    return ['all', ...Array.from(list)];
  }, [suppliers]);

  const filteredSuppliers = useMemo(() => {
    return suppliers.filter(item => {
      const q = search.trim().toLowerCase();
      const matchSearch = !q || q === '*' ||
        item.name.toLowerCase().includes(q) ||
        item.code.toLowerCase().includes(q) ||
        item.phone.includes(q) ||
        (item.taxNumber && item.taxNumber.includes(q)) ||
        (item.email && item.email.toLowerCase().includes(q));

      const matchCat = selectedCategory === 'all' || item.category === selectedCategory;
      const matchStatus = selectedStatus === 'all' || 
        (selectedStatus === 'active' && item.status === 'نشط') || 
        (selectedStatus === 'suspended' && item.status !== 'نشط');

      return matchSearch && matchCat && matchStatus;
    });
  }, [suppliers, search, selectedCategory, selectedStatus]);

  // Statistics
  const totalBalance = useMemo(() => {
    return suppliers.reduce((sum, item) => sum + (item.balance || 0), 0);
  }, [suppliers]);

  const activeCount = useMemo(() => {
    return suppliers.filter(item => item.status === 'نشط').length;
  }, [suppliers]);

  const suspendedCount = useMemo(() => {
    return suppliers.filter(item => item.status !== 'نشط').length;
  }, [suppliers]);

  const averageLimit = useMemo(() => {
    if (suppliers.length === 0) return 0;
    return suppliers.reduce((sum, item) => sum + (item.creditLimit || 0), 0) / suppliers.length;
  }, [suppliers]);

  const handleOpenAdd = () => {
    setEditingItem(null);
    setFormData({
      name: '',
      code: `SUP-${4000 + suppliers.length + 1}`,
      phone: '',
      email: '',
      taxNumber: '',
      address: '',
      category: 'مورد عام',
      creditLimit: 100000,
      status: 'نشط'
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item: Supplier, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingItem(item);
    setFormData({ ...item });
    setIsModalOpen(true);
  };

  const handleDeleteSupplier = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const target = suppliers.find(s => s.id === id);
    if (!target) return;
    if (target.balance && target.balance > 0) {
      alert(lang === 'ar' 
        ? `لا يمكن حذف المورد ${target.name} لوجود رصيد دائن مستحق بذمة المؤسسة قدره ${target.balance.toLocaleString()} ${currencySymbol}.`
        : `Cannot delete supplier ${target.name} because of an outstanding credit balance of ${target.balance.toLocaleString()} ${currencySymbol}.`
      );
      return;
    }
    if (confirm(lang === 'ar' ? 'هل أنت متأكد من رغبتك في حذف هذا المورد بشكل نهائي؟' : 'Are you sure you want to delete this supplier permanently?')) {
      deleteSupplier(id);
      if (viewingSupplier?.id === id) {
        setViewingSupplier(null);
      }
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.code || !formData.phone) {
      alert(lang === 'ar' ? 'من فضلك املأ الحقول الإلزامية الأساسية' : 'Please fill all mandatory fields');
      return;
    }

    if (editingItem) {
      editSupplier(editingItem.id, formData);
    } else {
      addSupplier(formData as Omit<Supplier, 'id' | 'balance'>);
    }
    setIsModalOpen(false);
  };

  // Record a payment to supplier
  const handlePayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeViewingSupplier) return;
    const amount = parseFloat(paymentAmount);
    if (isNaN(amount) || amount <= 0) {
      alert(lang === 'ar' ? 'يرجى إدخال مبلغ دفع صالح وأكبر من الصفر' : 'Please enter a valid payment amount');
      return;
    }

    const currentBal = activeViewingSupplier.balance || 0;
    const newBal = currentBal - amount;

    // 1. Update Supplier Balance in Context
    editSupplier(activeViewingSupplier.id, { balance: newBal });

    // 2. Post Journal Entry (JV) to localstorage accounting list
    const jvKey = 'generic_page_قيد اليومية';
    const savedJvs = localStorage.getItem(jvKey);
    let jvsList = savedJvs ? JSON.parse(savedJvs) : [];

    const jvId = `JV-SUP-PAY-${Date.now().toString().slice(-4)}`;
    const newJv = {
      id: `jv-${Date.now()}`,
      entry_id: jvId,
      ref_no: `PAY-${activeViewingSupplier.code}`,
      date: new Date().toISOString().split('T')[0],
      description: `سداد جزء من حساب المورد: ${activeViewingSupplier.name}، دفعة بموجب سند صرف. طريقة الدفع: ${paymentMethod}. ملاحظات: ${paymentNotes || 'لا يوجد'}`,
      value: `${amount.toLocaleString()} ${currencyCode}`,
      status: 'معتمد ومرحل بالدفاتر التاريخية'
    };
    jvsList = [newJv, ...jvsList];
    localStorage.setItem(jvKey, JSON.stringify(jvsList));

    // 3. Post Cash Voucher to localstorage cash list
    const cashKey = 'generic_page_استلام وصرف النقدية والدفع';
    const savedVouchers = localStorage.getItem(cashKey);
    let vouchersList = savedVouchers ? JSON.parse(savedVouchers) : [];

    const vchNo = `VCH-SUP-${Date.now().toString().slice(-4)}`;
    const newVch = {
      id: `vch-${Date.now()}`,
      voucher_no: vchNo,
      type: 'سند صرف نقدي',
      recipient: `المورد: ${activeViewingSupplier.name}`,
      date: new Date().toISOString().split('T')[0],
      amount: `${amount.toLocaleString()} ${currencyCode}`,
      payment_method: paymentMethod,
      status: 'معتمد ومرحل بالكامل'
    };
    vouchersList = [newVch, ...vouchersList];
    localStorage.setItem(cashKey, JSON.stringify(vouchersList));

    // Notify components
    window.dispatchEvent(new Event('erp-sync'));

    // Reset inputs
    setPaymentAmount('');
    setPaymentNotes('');
    alert(lang === 'ar' ? 'تم تسجيل وتوثيق عملية السداد وتوليد السند المحاسبي بنجاح' : 'Payment registered and accounting document generated successfully');
  };

  // Filter Purchase Orders for selected supplier
  const supplierPurchaseOrders = useMemo(() => {
    if (!activeViewingSupplier) return [];
    return purchaseOrders.filter(po => {
      const nameMatch = String(po.supplier || '').toLowerCase().includes(activeViewingSupplier.name.toLowerCase());
      const codeMatch = String(po.supplier || '').toLowerCase().includes(activeViewingSupplier.code.toLowerCase());
      return nameMatch || codeMatch;
    });
  }, [activeViewingSupplier, purchaseOrders]);

  // Compute Ledger Movements for selected supplier
  const supplierLedger = useMemo(() => {
    if (!activeViewingSupplier) return [];
    const ledger: Array<{
      id: string;
      date: string;
      reference: string;
      type: 'JV' | 'PO' | 'PAY';
      desc: string;
      debit: number;
      credit: number;
    }> = [];

    // 1. Initial State (starting balance approximation if we don't have all logs)
    let cumulative = 0;

    // 2. Add PO transactions
    supplierPurchaseOrders.forEach(po => {
      const cleanTotal = parseFloat(String(po.total || '').replace(/[^\d.]/g, '')) || 0;
      ledger.push({
        id: po.id || `po-${po.code}`,
        date: po.date || '2026-06-01',
        reference: po.code,
        type: 'PO',
        desc: `فاتورة شراء / أمر توريد برقم ${po.code} - حالة: ${po.status || 'مكتمل'}`,
        debit: 0,
        credit: cleanTotal
      });
    });

    // 3. Add Payments from cash vouchers
    cashVouchers.forEach(v => {
      if (v.recipient && (v.recipient.includes(activeViewingSupplier.name) || v.recipient.includes(activeViewingSupplier.code)) && v.type === 'سند صرف نقدي') {
        const cleanAmount = parseFloat(String(v.amount || '').replace(/[^\d.]/g, '')) || 0;
        ledger.push({
          id: v.id,
          date: v.date || '2026-06-01',
          reference: v.voucher_no,
          type: 'PAY',
          desc: `سند صرف نقدي برقم ${v.voucher_no} سداد للمورد. طريقة الدفع: ${v.payment_method || 'نقدي'}`,
          debit: cleanAmount,
          credit: 0
        });
      }
    });

    // Sort ledger by date ascending
    return ledger.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }, [activeViewingSupplier, supplierPurchaseOrders, cashVouchers]);

  return (
    <div className="space-y-6 text-right" dir="rtl">
      {/* Title & Actions */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-800">
            {lang === 'ar' ? 'إدارة حسابات وبيانات الموردين' : 'Supplier Accounts Management'}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            {lang === 'ar' ? 'تسجيل بيانات الموردين، متابعة مديونيات الشراء، وتوثيق سندات الدفع وقيد اليومية المحاسبي' : 'Manage supplier details, balances, PO history, and print statements'}
          </p>
        </div>
        
        <div className="flex gap-2">
          <button 
            type="button"
            onClick={handleOpenAdd}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg font-bold text-sm transition shadow-sm active:scale-95 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>{lang === 'ar' ? 'إضافة مورد جديد' : 'New Supplier'}</span>
          </button>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-sm flex items-center justify-between relative overflow-hidden group">
          <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-blue-500 to-indigo-500" />
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">إجمالي الموردين</p>
            <h3 className="text-2xl font-black text-slate-800">{suppliers.length}</h3>
          </div>
          <div className="p-3 rounded-full bg-blue-50 text-blue-600">
            <Users className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-sm flex items-center justify-between relative overflow-hidden group">
          <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-amber-500 to-orange-500" />
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">المديونية الكلية للموردين</p>
            <h3 className="text-2xl font-black text-amber-700">{totalBalance.toLocaleString()} {currencySymbol}</h3>
          </div>
          <div className="p-3 rounded-full bg-amber-50 text-amber-600">
            <DollarSign className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-sm flex items-center justify-between relative overflow-hidden group">
          <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-emerald-500 to-teal-500" />
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">متوسط سقف الائتمان</p>
            <h3 className="text-2xl font-black text-slate-800">{averageLimit.toLocaleString()} {currencySymbol}</h3>
          </div>
          <div className="p-3 rounded-full bg-emerald-50 text-emerald-600">
            <TrendingUp className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-sm flex items-center justify-between relative overflow-hidden group">
          <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-rose-500 to-red-500" />
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">حسابات موقوفة</p>
            <h3 className="text-2xl font-black text-red-600">{suspendedCount}</h3>
          </div>
          <div className="p-3 rounded-full bg-red-50 text-red-600">
            <AlertTriangle className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 flex flex-col md:flex-row gap-4 items-center justify-between bg-slate-50/50">
        <div className="relative w-full md:w-96">
          <Search className="absolute top-1/2 -translate-y-1/2 right-3 h-4 w-4 text-slate-400" />
          <input 
            type="text" 
            placeholder="البحث بالاسم، الكود، الرقم الضريبي، الهاتف..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-white border border-slate-300 rounded-lg py-2.5 pl-3 pr-10 text-sm outline-none focus:ring-2 focus:ring-blue-500 transition-shadow text-slate-800 font-medium"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto justify-end">
          <div>
            <select 
              value={selectedCategory} 
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="bg-white border border-slate-300 rounded-lg py-2 px-3 text-sm outline-none focus:ring-2 focus:ring-blue-500 text-slate-700 font-bold"
            >
              <option value="all">كل الفئات</option>
              {categoriesList.filter(c => c !== 'all').map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          <div>
            <select 
              value={selectedStatus} 
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="bg-white border border-slate-300 rounded-lg py-2 px-3 text-sm outline-none focus:ring-2 focus:ring-blue-500 text-slate-700 font-bold"
            >
              <option value="all">كل الحالات</option>
              <option value="active">نشط ومفعل</option>
              <option value="suspended">موقوف مؤقتاً</option>
            </select>
          </div>

          <button 
            onClick={() => {
              let csvContent = '\uFEFF'; 
              const headers = ['الكود', 'الاسم', 'الرقم الضريبي', 'الفئة', 'العنوان', 'الهاتف', 'سقف المديونية', 'الرصيد الدائن', 'الحالة'];
              csvContent += headers.map(h => `"${h}"`).join(',') + '\n';
              
              filteredSuppliers.forEach(item => {
                const row = [
                  item.code,
                  item.name,
                  item.taxNumber || '',
                  item.category,
                  item.address || '',
                  item.phone,
                  item.creditLimit || 0,
                  item.balance || 0,
                  item.status
                ].map(val => `"${String(val).replace(/"/g, '""')}"`);
                
                csvContent += row.join(',') + '\n';
              });
              
              const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
              const url = URL.createObjectURL(blob);
              const link = document.createElement('a');
              link.href = url;
              link.setAttribute('download', `بيانات_الموردين_${new Date().toISOString().split('T')[0]}.csv`);
              document.body.appendChild(link);
              link.click();
              document.body.removeChild(link);
            }}
            className="p-2.5 border border-slate-200 hover:border-slate-300 rounded-lg text-slate-600 bg-white hover:bg-slate-50 transition cursor-pointer"
            title="تصدير كجدول Excel"
          >
            <Download className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Grid View */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        
        {/* Suppliers List Table */}
        <div className="xl:col-span-2 bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col justify-between">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-right text-slate-600">
              <thead className="text-xs text-slate-500 uppercase bg-slate-50 border-b border-slate-200">
                <tr>
                  <th scope="col" className="px-5 py-4 font-bold text-slate-700">المورد</th>
                  <th scope="col" className="px-5 py-4 font-bold text-slate-700">الفئة</th>
                  <th scope="col" className="px-5 py-4 font-bold text-slate-700">الرقم الضريبي</th>
                  <th scope="col" className="px-5 py-4 font-bold text-slate-700">سقف الائتمان</th>
                  <th scope="col" className="px-5 py-4 font-bold text-slate-700">الرصيد المستحق</th>
                  <th scope="col" className="px-5 py-4 font-bold text-slate-700 text-center">الحالة</th>
                  <th scope="col" className="px-5 py-4 font-bold text-slate-700 text-center">الإجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredSuppliers.length > 0 ? (
                  filteredSuppliers.map(item => (
                    <tr 
                      key={item.id} 
                      onClick={() => setViewingSupplier(item)}
                      className={cn(
                        "hover:bg-slate-50/70 transition-colors cursor-pointer",
                        viewingSupplier?.id === item.id ? "bg-blue-50/40 border-r-4 border-r-blue-600" : "bg-white"
                      )}
                    >
                      <td className="px-5 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          <div className="p-2 rounded-lg bg-slate-100 text-slate-600">
                            <Briefcase className="w-4 h-4" />
                          </div>
                          <div>
                            <div className="font-bold text-slate-800">{item.name}</div>
                            <div className="text-xs font-mono text-slate-400 mt-0.5">{item.code} | {item.phone}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap font-semibold text-slate-600">
                        {item.category}
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap font-mono text-slate-500">
                        {item.taxNumber || '—'}
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap font-bold text-slate-700">
                        {(item.creditLimit || 0).toLocaleString()} {currencySymbol}
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap font-bold">
                        <span className={cn(
                          (item.balance || 0) > 0 ? "text-amber-600" : "text-slate-500"
                        )}>
                          {(item.balance || 0).toLocaleString()} {currencySymbol}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-center whitespace-nowrap">
                        <span className={cn(
                          "text-[10px] font-black px-2.5 py-1 rounded-lg border",
                          item.status === 'نشط' 
                            ? "bg-emerald-50 text-emerald-700 border-emerald-100" 
                            : "bg-red-50 text-red-700 border-red-100"
                        )}>
                          {item.status}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-center whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-center gap-1.5">
                          <button 
                            onClick={() => setViewingSupplier(item)} 
                            className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-md transition"
                            title="عرض الحساب والملف"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <button 
                            onClick={(e) => handleOpenEdit(item, e)} 
                            className="p-1.5 text-slate-400 hover:text-indigo-650 hover:bg-indigo-50 rounded-md transition"
                            title="تعديل البيانات"
                          >
                            <Edit className="h-4 w-4" />
                          </button>
                          <button 
                            onClick={(e) => handleDeleteSupplier(item.id, e)} 
                            className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md transition"
                            title="حذف المورد"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={7} className="px-5 py-16 text-center text-slate-400 font-bold">
                      لا يوجد موردين يتطابقون مع خيارات البحث والتصفية
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="p-4 border-t border-slate-200 bg-slate-50/50 text-xs text-slate-400 font-semibold">
            عدد الموردين المعروضين: {filteredSuppliers.length} من أصل {suppliers.length}
          </div>
        </div>

        {/* Selected Supplier Detail Card / Drawer */}
        <div className="xl:col-span-1">
          {activeViewingSupplier ? (
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col pt-1 relative">
              <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-blue-600 to-indigo-600" />
              
              {/* Header Profile Info */}
              <div className="p-5 border-b border-slate-200 bg-slate-50/30 flex justify-between items-start">
                <div>
                  <h3 className="font-black text-slate-800 text-lg">{activeViewingSupplier.name}</h3>
                  <div className="text-xs font-mono text-slate-400 mt-1 flex items-center gap-1.5">
                    <span className="bg-slate-200/80 text-slate-700 px-2 py-0.5 rounded font-sans font-bold">{activeViewingSupplier.code}</span>
                    <span>•</span>
                    <span>رقم ضريبي: {activeViewingSupplier.taxNumber || 'غير متوفر'}</span>
                  </div>
                </div>
                <button 
                  onClick={() => setViewingSupplier(null)}
                  className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Quick Balances Info */}
              <div className="p-5 border-b border-slate-200 grid grid-cols-2 gap-4 bg-slate-50/10">
                <div className="bg-amber-50/40 border border-amber-100 p-3 rounded-xl">
                  <div className="text-[10px] font-bold text-slate-400 uppercase">الرصيد الدائن الحالي</div>
                  <div className="text-lg font-black text-amber-700 mt-1 font-mono">
                    {(activeViewingSupplier.balance || 0).toLocaleString()} <span className="text-xs font-sans">{currencySymbol}</span>
                  </div>
                </div>
                <div className="bg-slate-50 border border-slate-200/60 p-3 rounded-xl">
                  <div className="text-[10px] font-bold text-slate-400 uppercase">سقف الائتمان</div>
                  <div className="text-lg font-black text-slate-800 mt-1 font-mono">
                    {(activeViewingSupplier.creditLimit || 0).toLocaleString()} <span className="text-xs font-sans">{currencySymbol}</span>
                  </div>
                </div>
              </div>

              {/* Address and Contact info */}
              <div className="p-5 border-b border-slate-200 space-y-3 text-xs text-slate-600">
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-slate-400" />
                  <span>العنوان: {activeViewingSupplier.address || 'غير محدد'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Briefcase className="w-4 h-4 text-slate-400" />
                  <span>فئة التوريد: {activeViewingSupplier.category}</span>
                </div>
                {activeViewingSupplier.email && (
                  <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-slate-400" />
                    <span>البريد الإلكتروني: {activeViewingSupplier.email}</span>
                  </div>
                )}
              </div>

              {/* Progress Gauge */}
              <div className="p-5 border-b border-slate-200 space-y-2">
                <div className="flex justify-between text-xs font-bold">
                  <span className="text-slate-500">نسبة استهلاك سقف الائتمان</span>
                  <span className={cn(
                    ((activeViewingSupplier.balance || 0) / (activeViewingSupplier.creditLimit || 100000)) >= 0.9 ? "text-rose-600 font-extrabold animate-pulse" : "text-slate-700"
                  )}>
                    {(((activeViewingSupplier.balance || 0) / (activeViewingSupplier.creditLimit || 1)) * 100).toFixed(0)}%
                  </span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                  <div 
                    className={cn(
                      "h-full rounded-full transition-all duration-500",
                      ((activeViewingSupplier.balance || 0) / (activeViewingSupplier.creditLimit || 100000)) >= 0.9 ? "bg-rose-500" :
                      ((activeViewingSupplier.balance || 0) / (activeViewingSupplier.creditLimit || 100000)) >= 0.6 ? "bg-amber-500" : "bg-blue-600"
                    )}
                    style={{ width: `${Math.min((((activeViewingSupplier.balance || 0) / (activeViewingSupplier.creditLimit || 1)) * 100), 100)}%` }}
                  />
                </div>
                {((activeViewingSupplier.balance || 0) / (activeViewingSupplier.creditLimit || 100000)) >= 0.9 && (
                  <div className="text-[10px] text-rose-600 font-bold flex items-center gap-1 mt-1">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                    <span>تنبيه: مديونية المورد تجاوزت أو شارفت على تجاوز الحد الائتماني المسموح به!</span>
                  </div>
                )}
              </div>

              {/* Quick Payment Form */}
              <div className="p-5 border-b border-slate-200 bg-slate-50/50">
                <h4 className="font-bold text-slate-800 text-xs mb-3 flex items-center gap-1.5">
                  <CreditCard className="w-4 h-4 text-blue-600" />
                  تسجيل سداد دفعة للمورد (سند صرف)
                </h4>
                
                <form onSubmit={handlePayment} className="space-y-3.5">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 mb-1">قيمة الدفعة المسددة*</label>
                    <div className="relative">
                      <input 
                        type="number" 
                        required
                        placeholder="0.00"
                        value={paymentAmount}
                        onChange={(e) => setPaymentAmount(e.target.value)}
                        className="w-full bg-white border border-slate-300 rounded-lg py-2 pl-12 pr-3 text-sm focus:ring-2 focus:ring-blue-500 text-slate-800 outline-none font-mono font-bold"
                      />
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">{currencyCode}</span>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 mb-1">طريقة الدفع والحساب*</label>
                    <select 
                      value={paymentMethod}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded-lg py-2 px-3 text-sm focus:ring-2 focus:ring-blue-500 text-slate-700 font-bold outline-none"
                    >
                      <option value="نقدي من الصندوق الرئيسي">نقدي من الصندوق الرئيسي</option>
                      <option value="حساب البنك الأهلي السعودي">حساب البنك الأهلي السعودي</option>
                      <option value="حساب بنك الراجحي - مؤسسة">حساب بنك الراجحي - مؤسسة</option>
                      <option value="بطاقة مدى - عهدة مشتريات">بطاقة مدى - عهدة مشتريات</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 mb-1">بيان السند وملاحظات</label>
                    <input 
                      type="text" 
                      placeholder="بيان سند الصرف وقيد اليومية..."
                      value={paymentNotes}
                      onChange={(e) => setPaymentNotes(e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded-lg py-2 px-3 text-xs focus:ring-2 focus:ring-blue-500 text-slate-800 outline-none"
                    />
                  </div>

                  <button 
                    type="submit"
                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs py-2 px-4 rounded-lg shadow-sm transition active:scale-95 cursor-pointer"
                  >
                    اعتماد السداد وترحيل القيد
                  </button>
                </form>
              </div>

              {/* Transactions Ledger Summary */}
              <div className="p-5 space-y-4">
                <div className="flex justify-between items-center">
                  <h4 className="font-bold text-slate-800 text-xs flex items-center gap-1.5">
                    <FileSpreadsheet className="w-4 h-4 text-slate-500" />
                    كشف حساب حركة المورد (الأخير)
                  </h4>
                  <button 
                    onClick={() => {
                      const isAr = lang === 'ar';
                      let statementHTML = `
                        <html>
                          <head>
                            <title>كشف حساب المورد: ${activeViewingSupplier.name}</title>
                            <style>
                              body { font-family: Arial, sans-serif; direction: rtl; text-align: right; padding: 20px; color: #333; }
                              .header { border-bottom: 2px solid #333; padding-bottom: 15px; margin-bottom: 20px; }
                              .details { margin-bottom: 20px; font-size: 14px; }
                              table { width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 12px; }
                              th, td { border: 1px solid #ddd; padding: 10px; text-align: right; }
                              th { bg-color: #f5f5f5; font-weight: bold; }
                              .summary { margin-top: 20px; font-weight: bold; font-size: 14px; }
                            </style>
                          </head>
                          <body>
                            <div class="header">
                              <h2>كشف حساب مساعد المورد: ${activeViewingSupplier.name}</h2>
                              <p>تاريخ استخراج الكشف: ${new Date().toLocaleDateString('ar-SA')}</p>
                            </div>
                            <div class="details">
                              <p>كود المورد: ${activeViewingSupplier.code}</p>
                              <p>الرقم الضريبي للمورد: ${activeViewingSupplier.taxNumber || 'غير محدد'}</p>
                              <p>سقف الائتمان المسموح: ${activeViewingSupplier.creditLimit?.toLocaleString()} ${currencySymbol}</p>
                            </div>
                            <table>
                              <thead>
                                <tr>
                                  <th>التاريخ</th>
                                  <th>المرجع</th>
                                  <th>البيان والتفاصيل</th>
                                  <th>مدين (سداد لنا)</th>
                                  <th>دائن (توريد شراء)</th>
                                </tr>
                              </thead>
                              <tbody>
                                ${supplierLedger.map(item => `
                                  <tr>
                                    <td>${item.date}</td>
                                    <td style="font-family: monospace;">${item.reference}</td>
                                    <td>${item.desc}</td>
                                    <td>${item.debit > 0 ? item.debit.toLocaleString() : '0'}</td>
                                    <td>${item.credit > 0 ? item.credit.toLocaleString() : '0'}</td>
                                  </tr>
                                `).join('')}
                              </tbody>
                            </table>
                            <div class="summary">
                              <p>صافي رصيد المورد المستحق (دائن): ${activeViewingSupplier.balance?.toLocaleString()} ${currencySymbol}</p>
                            </div>
                          </body>
                        </html>
                      `;
                      const win = window.open('', '_blank');
                      if (win) {
                        win.document.write(statementHTML);
                        win.document.close();
                        win.print();
                      }
                    }}
                    className="text-[10px] text-blue-600 hover:text-blue-700 font-bold flex items-center gap-1 hover:underline cursor-pointer"
                  >
                    <Printer className="w-3 h-3" />
                    طباعة كشف الحساب
                  </button>
                </div>

                <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                  {supplierLedger.length > 0 ? (
                    supplierLedger.slice().reverse().map(log => (
                      <div key={log.id} className="p-2.5 rounded-lg border border-slate-200 text-xs bg-slate-50/40">
                        <div className="flex justify-between font-mono font-bold text-[10px] text-slate-400">
                          <span className={cn(
                            log.type === 'PO' ? "text-amber-600" : "text-emerald-600"
                          )}>{log.type === 'PO' ? 'توريد أمر شراء' : 'سند صرف سداد'}</span>
                          <span>{log.date}</span>
                        </div>
                        <p className="font-semibold text-slate-700 mt-1">{log.desc}</p>
                        <div className="flex justify-between font-bold text-slate-800 mt-1.5 pt-1 border-t border-slate-100">
                          <span className="font-mono text-slate-400">{log.reference}</span>
                          <span className="font-mono text-slate-900">
                            {log.type === 'PO' ? `+ ${log.credit.toLocaleString()} ${currencySymbol}` : `- ${log.debit.toLocaleString()} ${currencySymbol}`}
                          </span>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center text-slate-400 text-xs py-4">
                      لا توجد حركات تجارية أو دفعات مسجلة لهذا المورد
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-slate-200 border-dashed p-12 text-center text-slate-400 font-bold flex flex-col items-center justify-center gap-3">
              <div className="p-4 rounded-full bg-slate-50 text-slate-400 border border-slate-200">
                <Briefcase className="w-8 h-8" />
              </div>
              <p className="text-sm">اختر موردًا من الجدول لعرض كشف حسابه التفصيلي، وسجل الفواتير والدفعات، وإجراء سداد مباشر</p>
            </div>
          )}
        </div>

      </div>

      {/* Dialog Form Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]">
            <div className="flex justify-between items-center p-4 border-b border-slate-200 bg-slate-50">
              <h3 className="font-black text-lg text-slate-800">
                {editingItem 
                  ? `تعديل ملف المورد: ${editingItem.name}`
                  : `تسجيل مورد جديد`
                }
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-100">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 overflow-y-auto space-y-4 flex-1">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">اسم المورد / الشركة*</label>
                  <input 
                    type="text" 
                    required
                    placeholder="مثال: شركة التوريدات السعودية"
                    className="w-full bg-white border border-slate-300 rounded-lg py-2.5 px-3 text-sm focus:ring-2 focus:ring-blue-500 text-slate-800 outline-none font-semibold"
                    value={formData.name || ''}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">كود المورد*</label>
                  <input 
                    type="text" 
                    required
                    className="w-full bg-white border border-slate-300 rounded-lg py-2.5 px-3 text-sm focus:ring-2 focus:ring-blue-500 text-slate-800 outline-none font-mono font-bold"
                    value={formData.code || ''}
                    onChange={(e) => setFormData({...formData, code: e.target.value})}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">الرقم الضريبي للمورد (15 خانة)</label>
                  <input 
                    type="text" 
                    maxLength={15}
                    placeholder="310xxxxxxxxxxx3"
                    className="w-full bg-white border border-slate-300 rounded-lg py-2.5 px-3 text-sm focus:ring-2 focus:ring-blue-500 text-slate-800 outline-none font-mono"
                    value={formData.taxNumber || ''}
                    onChange={(e) => setFormData({...formData, taxNumber: e.target.value})}
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">رقم الهاتف/الجوال*</label>
                  <input 
                    type="text" 
                    required
                    placeholder="05xxxxxxxx"
                    className="w-full bg-white border border-slate-300 rounded-lg py-2.5 px-3 text-sm focus:ring-2 focus:ring-blue-500 text-slate-800 outline-none font-mono"
                    value={formData.phone || ''}
                    onChange={(e) => setFormData({...formData, phone: e.target.value})}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">فئة المورد</label>
                  <select 
                    value={formData.category || 'مورد عام'}
                    onChange={(e) => setFormData({...formData, category: e.target.value})}
                    className="w-full bg-white border border-slate-300 rounded-lg py-2.5 px-3 text-sm focus:ring-2 focus:ring-blue-500 text-slate-700 font-bold outline-none"
                  >
                    <option value="مورد رئيسي">مورد رئيسي</option>
                    <option value="مورد محلي">مورد محلي</option>
                    <option value="مورد خارجي">مورد خارجي</option>
                    <option value="مورد عام">مورد عام</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">البريد الإلكتروني</label>
                  <input 
                    type="email" 
                    placeholder="vendor@company.com"
                    className="w-full bg-white border border-slate-300 rounded-lg py-2.5 px-3 text-sm focus:ring-2 focus:ring-blue-500 text-slate-800 outline-none font-mono"
                    value={formData.email || ''}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">سقف الائتمان المسموح به</label>
                  <input 
                    type="number" 
                    className="w-full bg-white border border-slate-300 rounded-lg py-2.5 px-3 text-sm focus:ring-2 focus:ring-blue-500 text-slate-800 outline-none font-mono font-bold"
                    value={formData.creditLimit || ''}
                    onChange={(e) => setFormData({...formData, creditLimit: Number(e.target.value)})}
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">حالة الحساب</label>
                  <div className="flex gap-4 mt-2">
                    <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                      <input 
                        type="radio" 
                        name="status"
                        checked={formData.status === 'نشط'}
                        onChange={() => setFormData({...formData, status: 'نشط'})}
                        className="w-4 h-4 text-blue-600"
                      />
                      <span className="font-bold text-xs">نشط ومفعل</span>
                    </label>
                    <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                      <input 
                        type="radio" 
                        name="status"
                        checked={formData.status !== 'نشط'}
                        onChange={() => setFormData({...formData, status: 'موقوف مؤقتاً'})}
                        className="w-4 h-4 text-red-600"
                      />
                      <span className="font-bold text-xs">موقوف مؤقتاً</span>
                    </label>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">عنوان المقر أو الشركة</label>
                <input 
                  type="text" 
                  placeholder="مثال: الرياض - طريق الملك فهد"
                  className="w-full bg-white border border-slate-300 rounded-lg py-2.5 px-3 text-xs focus:ring-2 focus:ring-blue-500 text-slate-800 outline-none"
                  value={formData.address || ''}
                  onChange={(e) => setFormData({...formData, address: e.target.value})}
                />
              </div>

              <div className="pt-4 border-t border-slate-200 flex justify-end gap-2 bg-slate-50 -mx-6 -mb-6 p-4">
                <button 
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-200 bg-slate-100 rounded-lg transition"
                >
                  إلغاء
                </button>
                <button 
                  type="submit"
                  className="px-5 py-2.5 text-xs font-bold text-white hover:bg-blue-700 bg-blue-600 rounded-lg transition shadow-sm"
                >
                  حفظ البيانات
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
