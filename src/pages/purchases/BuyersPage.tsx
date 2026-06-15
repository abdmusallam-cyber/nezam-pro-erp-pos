import React, { useState, useMemo, useEffect } from 'react';
import { useLanguage } from '../../contexts/LanguageContext';
import { useErp, Buyer } from '../../contexts/ErpContext';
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
  Briefcase,
  X,
  FileText,
  Eye,
  CheckCircle,
  Clock,
  ShieldCheck,
  Tag
} from 'lucide-react';
import { cn } from '../../lib/utils';

export default function BuyersPage() {
  const { lang, dir } = useLanguage();
  const { 
    buyers, 
    addBuyer, 
    editBuyer, 
    deleteBuyer, 
    currencySymbol, 
    currencyCode 
  } = useErp();

  const [search, setSearch] = useState('');
  const [selectedLevel, setSelectedLevel] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');

  // Modals status
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Buyer | null>(null);
  
  // Drawer/Profile status
  const [viewingBuyer, setViewingBuyer] = useState<Buyer | null>(null);

  const [formData, setFormData] = useState<Partial<Buyer>>({
    name: '',
    code: '',
    phone: '',
    email: '',
    level: 'حتى 100,000 SAR',
    assignedCats: '',
    status: 'نشط',
    notes: ''
  });

  // Load POs and approvals to calculate stats
  const [purchaseOrders, setPurchaseOrders] = useState<any[]>([]);
  const [purchaseApprovals, setPurchaseApprovals] = useState<any[]>([]);

  const loadPurchaseData = () => {
    try {
      const savedOrders = localStorage.getItem('generic_page_المشتريات_أمر شراء');
      if (savedOrders) setPurchaseOrders(JSON.parse(savedOrders));

      const savedApprovals = localStorage.getItem('generic_page_المشتريات_تصديقات المشتريات');
      if (savedApprovals) setPurchaseApprovals(JSON.parse(savedApprovals));
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    loadPurchaseData();
    const handleSync = () => {
      loadPurchaseData();
    };
    window.addEventListener('erp-sync', handleSync);
    window.addEventListener('storage', handleSync);
    return () => {
      window.removeEventListener('erp-sync', handleSync);
      window.removeEventListener('storage', handleSync);
    };
  }, []);

  const activeViewingBuyer = useMemo(() => {
    if (!viewingBuyer) return null;
    return buyers.find(b => b.id === viewingBuyer.id) || viewingBuyer;
  }, [buyers, viewingBuyer]);

  const purchaseLevels = useMemo(() => {
    const list = new Set(buyers.map(b => b.level));
    return ['all', ...Array.from(list)];
  }, [buyers]);

  const filteredBuyers = useMemo(() => {
    return buyers.filter(item => {
      const q = search.trim().toLowerCase();
      const matchSearch = !q || q === '*' ||
        item.name.toLowerCase().includes(q) ||
        item.code.toLowerCase().includes(q) ||
        item.phone.includes(q) ||
        (item.assignedCats && item.assignedCats.toLowerCase().includes(q)) ||
        (item.email && item.email.toLowerCase().includes(q));

      const matchLevel = selectedLevel === 'all' || item.level === selectedLevel;
      const matchStatus = selectedStatus === 'all' || 
        (selectedStatus === 'active' && item.status === 'نشط') || 
        (selectedStatus === 'suspended' && item.status !== 'نشط');

      return matchSearch && matchLevel && matchStatus;
    });
  }, [buyers, search, selectedLevel, selectedStatus]);

  // Statistics
  const activeCount = useMemo(() => {
    return buyers.filter(b => b.status === 'نشط').length;
  }, [buyers]);

  const suspendedCount = useMemo(() => {
    return buyers.filter(b => b.status !== 'نشط').length;
  }, [buyers]);

  // Orders and Approvals for the selected Buyer
  const buyerPOs = useMemo(() => {
    if (!activeViewingBuyer) return [];
    return purchaseOrders.filter(po => {
      // In Nezam Pro, purchaseOrders may have buyer name or we match by approximation
      // Since buyer isn't stored directly inside standard orders table column sometimes, 
      // let's check approvals for the PO codes requested by this buyer.
      const requestedPoCodes = new Set(
        purchaseApprovals
          .filter(app => String(app.buyer || '').toLowerCase().includes(activeViewingBuyer.name.toLowerCase()))
          .map(app => app.po_code)
      );
      
      const matchApprovals = requestedPoCodes.has(po.code);
      const matchBuyerField = po.buyer && String(po.buyer).toLowerCase().includes(activeViewingBuyer.name.toLowerCase());
      return matchApprovals || matchBuyerField;
    });
  }, [activeViewingBuyer, purchaseOrders, purchaseApprovals]);

  const buyerApprovals = useMemo(() => {
    if (!activeViewingBuyer) return [];
    return purchaseApprovals.filter(app => 
      String(app.buyer || '').toLowerCase().includes(activeViewingBuyer.name.toLowerCase())
    );
  }, [activeViewingBuyer, purchaseApprovals]);

  const buyerTotalSpent = useMemo(() => {
    return buyerPOs.reduce((sum, po) => {
      const cleanVal = parseFloat(String(po.total || '').replace(/[^\d.]/g, '')) || 0;
      return sum + cleanVal;
    }, 0);
  }, [buyerPOs]);

  const handleOpenAdd = () => {
    setEditingItem(null);
    setFormData({
      name: '',
      code: `BUY-${(buyers.length + 1).toString().padStart(2, '0')}`,
      phone: '',
      email: '',
      level: 'حتى 100,000 SAR',
      assignedCats: '',
      status: 'نشط',
      notes: ''
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item: Buyer, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingItem(item);
    setFormData({ ...item });
    setIsModalOpen(true);
  };

  const handleDeleteBuyer = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const target = buyers.find(b => b.id === id);
    if (!target) return;

    // Verify if this buyer has pending orders
    const hasPendingApprovals = purchaseApprovals.some(app => 
      String(app.buyer || '').toLowerCase().includes(target.name.toLowerCase()) &&
      (String(app.status).includes('انتظار') || String(app.status).includes('معلق'))
    );

    if (hasPendingApprovals) {
      alert(lang === 'ar'
        ? `لا يمكن حذف مسؤول الشراء ${target.name} لوجود طلبات اعتماد معلقة مسجلة باسمه في النظام.`
        : `Cannot delete buyer ${target.name} due to pending approval requests registered under their name.`
      );
      return;
    }

    if (confirm(lang === 'ar' ? 'هل أنت متأكد من حذف مسؤول الشراء هذا؟' : 'Are you sure you want to delete this buyer?')) {
      deleteBuyer(id);
      if (viewingBuyer?.id === id) {
        setViewingSupplier(null);
      }
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.code || !formData.phone) {
      alert(lang === 'ar' ? 'من فضلك املأ الحقول الأساسية' : 'Please fill all basic fields');
      return;
    }

    if (editingItem) {
      editBuyer(editingItem.id, formData);
    } else {
      addBuyer(formData as Omit<Buyer, 'id'>);
    }
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6 text-right" dir="rtl">
      {/* Title & Actions */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-800">
            {lang === 'ar' ? 'إدارة مسؤولي المشتريات (المشترين)' : 'Buyers Directory & Limits'}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            {lang === 'ar' ? 'إعداد مسؤولي الشراء، تحديد سقوف صلاحية الصرف المالي، وتعيين فئات الأصناف والأقسام الموكلة' : 'Configure purchase officers, assign limits, categories, and review PO audits'}
          </p>
        </div>
        
        <div className="flex gap-2">
          <button 
            type="button"
            onClick={handleOpenAdd}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg font-bold text-sm transition shadow-sm active:scale-95 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>{lang === 'ar' ? 'إضافة مسؤول شراء' : 'New Purchase Officer'}</span>
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-sm flex items-center justify-between relative overflow-hidden group">
          <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-blue-500 to-indigo-500" />
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">إجمالي مسؤولي الشراء</p>
            <h3 className="text-2xl font-black text-slate-800">{buyers.length}</h3>
          </div>
          <div className="p-3 rounded-full bg-blue-50 text-blue-600">
            <Users className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-sm flex items-center justify-between relative overflow-hidden group">
          <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-emerald-500 to-teal-500" />
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">المسؤولين النشطين</p>
            <h3 className="text-2xl font-black text-emerald-700">{activeCount}</h3>
          </div>
          <div className="p-3 rounded-full bg-emerald-50 text-emerald-600">
            <UserCheck className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-sm flex items-center justify-between relative overflow-hidden group">
          <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-amber-500 to-orange-500" />
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">طلبات الاعتماد الكلية</p>
            <h3 className="text-2xl font-black text-slate-800">{purchaseApprovals.length}</h3>
          </div>
          <div className="p-3 rounded-full bg-amber-50 text-amber-600">
            <Clock className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-sm flex items-center justify-between relative overflow-hidden group">
          <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-rose-500 to-red-500" />
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">غير نشط / معلق</p>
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
            placeholder="البحث بالاسم، الكود، القسم، الهاتف..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-white border border-slate-300 rounded-lg py-2.5 pl-3 pr-10 text-sm outline-none focus:ring-2 focus:ring-blue-500 transition-shadow text-slate-800 font-medium"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto justify-end">
          <div>
            <select 
              value={selectedLevel} 
              onChange={(e) => setSelectedLevel(e.target.value)}
              className="bg-white border border-slate-300 rounded-lg py-2 px-3 text-sm outline-none focus:ring-2 focus:ring-blue-500 text-slate-700 font-bold"
            >
              <option value="all">كل سقوف الشراء</option>
              {purchaseLevels.filter(l => l !== 'all').map(lvl => (
                <option key={lvl} value={lvl}>{lvl}</option>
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
              <option value="active">نشط</option>
              <option value="suspended">غير نشط</option>
            </select>
          </div>

          <button 
            onClick={() => {
              let csvContent = '\uFEFF'; 
              const headers = ['الكود', 'الاسم', 'الهاتف', 'البريد الإلكتروني', 'صلاحية الشراء المالي', 'الأقسام الموكلة', 'الحالة'];
              csvContent += headers.map(h => `"${h}"`).join(',') + '\n';
              
              filteredBuyers.forEach(item => {
                const row = [
                  item.code,
                  item.name,
                  item.phone,
                  item.email || '',
                  item.level,
                  item.assignedCats,
                  item.status
                ].map(val => `"${String(val).replace(/"/g, '""')}"`);
                
                csvContent += row.join(',') + '\n';
              });
              
              const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
              const url = URL.createObjectURL(blob);
              const link = document.createElement('a');
              link.href = url;
              link.setAttribute('download', `مسؤولي_المشتريات_${new Date().toISOString().split('T')[0]}.csv`);
              document.body.appendChild(link);
              link.click();
              document.body.removeChild(link);
            }}
            className="p-2.5 border border-slate-200 hover:border-slate-300 rounded-lg text-slate-600 bg-white hover:bg-slate-50 transition cursor-pointer"
            title="تصدير Excel"
          >
            <Download className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Grid View */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        
        {/* Buyers List Table */}
        <div className="xl:col-span-2 bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col justify-between">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-right text-slate-600">
              <thead className="text-xs text-slate-500 uppercase bg-slate-50 border-b border-slate-200">
                <tr>
                  <th scope="col" className="px-5 py-4 font-bold text-slate-700">مسؤول الشراء</th>
                  <th scope="col" className="px-5 py-4 font-bold text-slate-700">صلاحية الشراء المالي</th>
                  <th scope="col" className="px-5 py-4 font-bold text-slate-700">الأقسام والأصناف الموكلة</th>
                  <th scope="col" className="px-5 py-4 font-bold text-slate-700 text-center">الحالة</th>
                  <th scope="col" className="px-5 py-4 font-bold text-slate-700 text-center">الإجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredBuyers.length > 0 ? (
                  filteredBuyers.map(item => (
                    <tr 
                      key={item.id} 
                      onClick={() => setViewingBuyer(item)}
                      className={cn(
                        "hover:bg-slate-50/70 transition-colors cursor-pointer",
                        viewingBuyer?.id === item.id ? "bg-blue-50/40 border-r-4 border-r-blue-600" : "bg-white"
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
                      <td className="px-5 py-4 whitespace-nowrap font-bold text-slate-700">
                        <span className="bg-slate-150 text-slate-700 px-2.5 py-1 rounded-lg text-xs font-bold border border-slate-200">
                          {item.level}
                        </span>
                      </td>
                      <td className="px-5 py-4 font-semibold text-slate-500 max-w-xs truncate">
                        {item.assignedCats || '—'}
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
                            onClick={() => setViewingBuyer(item)} 
                            className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-md transition"
                            title="عرض تفاصيل الأداء"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <button 
                            onClick={(e) => handleOpenEdit(item, e)} 
                            className="p-1.5 text-slate-400 hover:text-indigo-650 hover:bg-indigo-50 rounded-md transition"
                            title="تعديل"
                          >
                            <Edit className="h-4 w-4" />
                          </button>
                          <button 
                            onClick={(e) => handleDeleteBuyer(item.id, e)} 
                            className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md transition"
                            title="حذف"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="px-5 py-16 text-center text-slate-400 font-bold">
                      لا يوجد مسؤولو شراء يتطابقون مع خيارات البحث والتصفية
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="p-4 border-t border-slate-200 bg-slate-50/50 text-xs text-slate-400 font-semibold">
            عدد مسؤولي الشراء المعروضين: {filteredBuyers.length} من أصل {buyers.length}
          </div>
        </div>

        {/* Selected Buyer Audit / Details */}
        <div className="xl:col-span-1">
          {activeViewingBuyer ? (
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col pt-1 relative">
              <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-blue-600 to-indigo-600" />
              
              {/* Header Profile Info */}
              <div className="p-5 border-b border-slate-200 bg-slate-50/30 flex justify-between items-start">
                <div>
                  <h3 className="font-black text-slate-800 text-lg">{activeViewingBuyer.name}</h3>
                  <div className="text-xs font-mono text-slate-400 mt-1 flex items-center gap-1.5">
                    <span className="bg-slate-200/80 text-slate-700 px-2 py-0.5 rounded font-sans font-bold">{activeViewingBuyer.code}</span>
                    <span>•</span>
                    <span>{activeViewingBuyer.email || 'بدون بريد إلكتروني'}</span>
                  </div>
                </div>
                <button 
                  onClick={() => setViewingBuyer(null)}
                  className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Stats Counters */}
              <div className="p-5 border-b border-slate-200 grid grid-cols-2 gap-4 bg-slate-50/10">
                <div className="bg-blue-50/40 border border-blue-100 p-3 rounded-xl">
                  <div className="text-[10px] font-bold text-slate-400 uppercase">أوامر الشراء المنجزة</div>
                  <div className="text-lg font-black text-blue-700 mt-1 font-mono">
                    {buyerPOs.length} <span className="text-xs font-sans">أمر</span>
                  </div>
                </div>
                <div className="bg-indigo-50/40 border border-indigo-100 p-3 rounded-xl">
                  <div className="text-[10px] font-bold text-slate-400 uppercase">إجمالي الإنفاق الكلي</div>
                  <div className="text-lg font-black text-indigo-700 mt-1 font-mono">
                    {buyerTotalSpent.toLocaleString()} <span className="text-xs font-sans">{currencySymbol}</span>
                  </div>
                </div>
              </div>

              {/* Detailed Level & Categories */}
              <div className="p-5 border-b border-slate-200 space-y-3.5">
                <div>
                  <span className="text-[10px] font-bold text-slate-400 block mb-1">صلاحية التوقيع والصرف المالي:</span>
                  <div className="flex items-center gap-1.5 text-xs text-slate-800 font-bold">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    <span>{activeViewingBuyer.level}</span>
                  </div>
                </div>

                <div>
                  <span className="text-[10px] font-bold text-slate-400 block mb-1">الأقسام والفئات الموكلة للمسؤول:</span>
                  <div className="flex items-start gap-1.5 text-xs text-slate-600 font-semibold">
                    <Tag className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                    <span>{activeViewingBuyer.assignedCats || 'لم يتم تعيين فئات محددة'}</span>
                  </div>
                </div>

                {activeViewingBuyer.notes && (
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 block mb-1">ملاحظات إدارية:</span>
                    <p className="text-xs text-slate-500 bg-slate-50 p-2.5 rounded-lg border border-slate-100 font-semibold">{activeViewingBuyer.notes}</p>
                  </div>
                )}
              </div>

              {/* Recent Orders List for Buyer */}
              <div className="p-5 space-y-4">
                <h4 className="font-bold text-slate-800 text-xs flex items-center gap-1.5">
                  <FileText className="w-4 h-4 text-slate-500" />
                  أوامر المشتريات المسجلة باسم المسؤول ({buyerPOs.length})
                </h4>

                <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                  {buyerPOs.length > 0 ? (
                    buyerPOs.map(po => (
                      <div key={po.id || po.code} className="p-2.5 rounded-lg border border-slate-200 text-xs bg-slate-50/40">
                        <div className="flex justify-between font-mono font-bold text-[10px] text-slate-400">
                          <span>{po.date}</span>
                          <span className={cn(
                            "px-1.5 py-0.5 rounded text-[9px] font-bold border",
                            po.status?.includes('كامل') ? "bg-emerald-50 text-emerald-700 border-emerald-100" :
                            po.status?.includes('شحن') ? "bg-amber-50 text-amber-700 border-amber-100" : "bg-slate-50 text-slate-700 border-slate-100"
                          )}>{po.status}</span>
                        </div>
                        <p className="font-bold text-slate-700 mt-1">{po.supplier}</p>
                        <div className="flex justify-between font-bold text-slate-800 mt-1.5 pt-1 border-t border-slate-100">
                          <span className="font-mono text-slate-400">{po.code}</span>
                          <span className="font-mono text-slate-900">{po.total}</span>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center text-slate-400 text-xs py-4">
                      لا توجد أوامر شراء منجزة أو مسجلة باسم هذا المسؤول بعد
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
              <p className="text-sm">اختر مسؤول شراء من الجدول لعرض كشف الحركات والاعتمادات وسقوف الصرف الموكلة إليه</p>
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
                  ? `تعديل ملف المسؤول: ${editingItem.name}`
                  : `تسجيل مسؤول شراء جديد`
                }
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-100">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 overflow-y-auto space-y-4 flex-1">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">اسم الموظف المسؤول*</label>
                  <input 
                    type="text" 
                    required
                    placeholder="مثال: يوسف بن عبد الله"
                    className="w-full bg-white border border-slate-300 rounded-lg py-2.5 px-3 text-sm focus:ring-2 focus:ring-blue-500 text-slate-800 outline-none font-semibold"
                    value={formData.name || ''}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">كود المسؤول*</label>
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
                  <label className="block text-xs font-bold text-slate-600 mb-1">رقم الجوال*</label>
                  <input 
                    type="text" 
                    required
                    placeholder="05xxxxxxxx"
                    className="w-full bg-white border border-slate-300 rounded-lg py-2.5 px-3 text-sm focus:ring-2 focus:ring-blue-500 text-slate-800 outline-none font-mono"
                    value={formData.phone || ''}
                    onChange={(e) => setFormData({...formData, phone: e.target.value})}
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">البريد الإلكتروني</label>
                  <input 
                    type="email" 
                    placeholder="buyer@company.com"
                    className="w-full bg-white border border-slate-300 rounded-lg py-2.5 px-3 text-sm focus:ring-2 focus:ring-blue-500 text-slate-800 outline-none font-mono"
                    value={formData.email || ''}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">صلاحية الشراء المالي</label>
                  <select 
                    value={formData.level || 'مفتوح (شراء كلي)'}
                    onChange={(e) => setFormData({...formData, level: e.target.value})}
                    className="w-full bg-white border border-slate-300 rounded-lg py-2.5 px-3 text-sm focus:ring-2 focus:ring-blue-500 text-slate-700 font-bold outline-none"
                  >
                    <option value="حتى 10,000 SAR">حتى 10,000 SAR</option>
                    <option value="حتى 30,000 SAR">حتى 30,000 SAR</option>
                    <option value="حتى 100,000 SAR">حتى 100,000 SAR</option>
                    <option value="مفتوح (شراء كلي)">مفتوح (شراء كلي)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">الحالة الإدارية</label>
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
                        onChange={() => setFormData({...formData, status: 'غير نشط'})}
                        className="w-4 h-4 text-red-600"
                      />
                      <span className="font-bold text-xs">غير نشط</span>
                    </label>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">الأقسام والفئات الموكلة إليه (مفصولة بفواصل)</label>
                <input 
                  type="text" 
                  placeholder="مثال: أجهزة كمبيوتر، طابعات، شبكات"
                  className="w-full bg-white border border-slate-300 rounded-lg py-2.5 px-3 text-xs focus:ring-2 focus:ring-blue-500 text-slate-800 outline-none"
                  value={formData.assignedCats || ''}
                  onChange={(e) => setFormData({...formData, assignedCats: e.target.value})}
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">ملاحظات إضافية</label>
                <textarea 
                  placeholder="ملاحظات حول صلاحيات الموظف أو نطاق عمله..."
                  className="w-full bg-white border border-slate-300 rounded-lg py-2.5 px-3 text-xs focus:ring-2 focus:ring-blue-500 text-slate-800 outline-none h-20 resize-none"
                  value={formData.notes || ''}
                  onChange={(e) => setFormData({...formData, notes: e.target.value})}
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
