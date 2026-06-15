import React, { useState, useMemo, useEffect } from 'react';
import { Search, Plus, Edit, Trash2, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { cn } from '../lib/utils';
import { useLanguage } from '../contexts/LanguageContext';

export interface Column {
  key: string;
  label: string;
}

export interface GenericDataPageProps {
  title: string;
  breadcrumb: string[];
  columns: Column[];
  initialData: any[];
}

function syncGenericDataToSystem(title: string, list: any[]) {
  if (title === 'العملاء') {
    const erpCustomers = list.map(item => ({
      id: item.id || Date.now().toString(),
      code: item.code || '',
      name: item.name || '',
      phone: item.phone || '',
      email: item.email || '',
      category: item.category || 'عميل عام',
      status: item.status || 'نشط'
    }));
    localStorage.setItem('erp_customers', JSON.stringify(erpCustomers));
  } else if (title === 'الموردين') {
    const erpSuppliers = list.map(item => ({
      id: item.id || Date.now().toString(),
      code: item.code || '',
      name: item.name || '',
      phone: item.phone || '',
      email: item.email || '',
      category: item.category || 'مورد عام',
      status: item.status || 'نشط'
    }));
    localStorage.setItem('erp_suppliers', JSON.stringify(erpSuppliers));
  }
  window.dispatchEvent(new Event('erp-sync'));
}

export function GenericDataPage({ title, breadcrumb, columns, initialData }: GenericDataPageProps) {
  const { dir } = useLanguage();
  
  const storageKey = useMemo(() => {
    if (breadcrumb && breadcrumb.length > 0) {
      const key = `generic_page_${breadcrumb[0]}_${title}`;
      const oldKey = `generic_page_${title}`;
      const oldData = localStorage.getItem(oldKey);
      if (oldData && !localStorage.getItem(key)) {
        localStorage.setItem(key, oldData);
      }
      return key;
    }
    return `generic_page_${title}`;
  }, [title, breadcrumb]);

  const [data, setData] = useState<any[]>(() => {
    const saved = localStorage.getItem(storageKey);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return initialData;
      }
    }
    return initialData;
  });

  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify(data));
  }, [data, storageKey]);

  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editItem, setEditItem] = useState<any>(null);
  const [formData, setFormData] = useState<any>({});

  const filteredData = useMemo(() => {
    if (search === '*') return data;
    if (!search) return data;
    return data.filter(item => 
      Object.values(item).some(val => 
        String(val).toLowerCase().includes(search.toLowerCase())
      )
    );
  }, [data, search]);

  const totalPages = Math.ceil(filteredData.length / itemsPerPage);
  const paginatedData = filteredData.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const handleOpenModal = (item?: any) => {
    setEditItem(item || null);
    setFormData(item || {});
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditItem(null);
    setFormData({});
  };

  const handleSave = () => {
    let nextData;
    if (editItem) {
      nextData = data.map(d => d.id === editItem.id ? { ...formData, id: editItem.id } : d);
    } else {
      nextData = [{ ...formData, id: Date.now().toString() }, ...data];
    }
    setData(nextData);
    syncGenericDataToSystem(title, nextData);
    handleCloseModal();
  };

  const handleDelete = (id: string) => {
    if(confirm('هل أنت متأكد من الحذف؟')) {
      const nextData = data.filter(d => d.id !== id);
      setData(nextData);
      syncGenericDataToSystem(title, nextData);
    }
  };

  const moduleHomeInfo = useMemo(() => {
    if (!breadcrumb || breadcrumb.length === 0) return null;
    const firstCrumb = breadcrumb[0];
    if (firstCrumb === 'المخازن') {
      return { path: '/warehouses', label: 'العودة للوحة تحكم المخازن' };
    } else if (firstCrumb === 'المبيعات') {
      return { path: '/sales', label: 'العودة لقسم المبيعات' };
    } else if (firstCrumb === 'المشتريات') {
      return { path: '/purchases', label: 'العودة لقسم المشتريات' };
    } else if (firstCrumb === 'الحسابات') {
      return { path: '/accounting', label: 'العودة لقسم الحسابات' };
    }
    return null;
  }, [breadcrumb]);

  return (
    <div className="space-y-6">
      {/* Header & Breadcrumb */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">{title}</h1>
          <div className="flex items-center gap-2 mt-2 text-sm text-slate-500">
            {breadcrumb.map((crumb, idx) => (
              <React.Fragment key={`${crumb}-${idx}`}>
                <span>{crumb}</span>
                {idx < breadcrumb.length - 1 && <span>/</span>}
              </React.Fragment>
            ))}
          </div>
        </div>

        {moduleHomeInfo && (
          <Link 
            to={moduleHomeInfo.path}
            className="flex items-center gap-1.5 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 hover:text-slate-900 rounded-lg text-xs font-bold transition border border-slate-300 shadow-sm cursor-pointer"
          >
            <ChevronRight className="h-4 w-4 shrink-0" />
            {moduleHomeInfo.label}
          </Link>
        )}
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden relative pt-1">
        <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-blue-600 to-indigo-650" />
        {/* Toolbar */}
        <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row gap-4 justify-between items-center bg-slate-50/50">
          <div className="relative w-full sm:w-80">
            <Search className={cn("absolute top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400", dir === 'rtl' ? 'right-3' : 'left-3')} />
            <input 
              type="text" 
              placeholder="البحث (استخدم * لعرض الكل)..." 
              value={search}
              onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
              className={cn(
                "w-full bg-white border border-slate-300 rounded-lg py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500 transition-shadow",
                dir === 'rtl' ? 'pl-3 pr-9' : 'pl-9 pr-3'
              )}
            />
          </div>
          <button 
            onClick={() => handleOpenModal()}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium text-sm transition-colors shadow-sm w-full sm:w-auto justify-center"
          >
            <Plus className="h-4 w-4" />
            إضافة جديد
          </button>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left rtl:text-right text-slate-600">
            <thead className="text-xs text-slate-500 uppercase bg-slate-50 border-b border-slate-200">
              <tr>
                {columns.map(col => (
                  <th key={col.key} scope="col" className="px-6 py-4 font-semibold text-slate-700 whitespace-nowrap">{col.label}</th>
                ))}
                <th scope="col" className="px-6 py-4 font-semibold text-slate-700 text-center whitespace-nowrap">الإجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {paginatedData.length > 0 ? paginatedData.map((row) => (
                <tr key={row.id} className="bg-white hover:bg-slate-50/80 transition-colors">
                  {columns.map(col => (
                    <td key={col.key} className="px-6 py-4 font-semibold text-slate-800 whitespace-nowrap">
                      {col.key === 'status' || col.key === 'approval' || col.key === 'execution' ? (
                        (() => {
                          const val = String(row[col.key] || '');
                          const isSuccess = ['نشط', 'فعال', 'معتمد', 'مكتمل', 'موافق', 'مقبول', 'تم', 'مفعل', 'مفعلة', 'نجاح', 'موافق عليه'].some(s => val.includes(s));
                          const isDanger = ['موقف', 'موقوف', 'غير نشط', 'معلق', 'ملغى', 'تالف', 'مرفوض', 'ممنوع'].some(s => val.includes(s));
                          const isWarning = ['جديد', 'مسودة', 'قيد', 'جاري', 'تحت'].some(s => val.includes(s));
                          
                          return (
                            <span className={cn(
                              "px-2.5 py-1 rounded-lg text-[10px] font-bold border block w-fit",
                              isSuccess ? "bg-emerald-50 text-emerald-700 border-emerald-100" :
                              isDanger ? "bg-rose-50 text-rose-700 border-rose-100" :
                              isWarning ? "bg-amber-50 text-amber-700 border-amber-100" :
                              "bg-slate-50 text-slate-700 border-slate-100"
                            )}>
                              {val}
                            </span>
                          );
                        })()
                      ) : (
                        row[col.key]
                      )}
                    </td>
                  ))}
                  <td className="px-6 py-4 text-center">
                    <div className="flex items-center justify-center gap-2">
                      <button onClick={() => handleOpenModal(row)} className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-colors">
                        <Edit className="h-4 w-4" />
                      </button>
                      <button onClick={() => handleDelete(row.id)} className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={columns.length + 1} className="px-6 py-8 text-center text-slate-500">
                    لا توجد بيانات
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="p-4 border-t border-slate-200 flex items-center justify-between text-sm text-slate-500 bg-slate-50/50">
          <div>عرض {filteredData.length === 0 ? 0 : ((currentPage - 1) * itemsPerPage) + 1} إلى {Math.min(currentPage * itemsPerPage, filteredData.length)} من {filteredData.length}</div>
          <div className="flex gap-1">
            <button 
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(p => p - 1)}
              className="p-1.5 border border-slate-200 rounded hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <div className="px-3 py-1 flex items-center font-medium">
              {currentPage} / {totalPages || 1}
            </div>
            <button 
              disabled={currentPage >= totalPages}
              onClick={() => setCurrentPage(p => p + 1)}
              className="p-1.5 border border-slate-200 rounded hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm" dir={dir}>
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden flex flex-col max-h-full">
            <div className="flex justify-between items-center p-4 border-b border-slate-200">
              <h3 className="font-bold text-lg text-slate-800">{editItem ? 'تعديل السجل' : 'إضافة سجل جديد'}</h3>
              <button onClick={handleCloseModal} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="p-4 overflow-y-auto space-y-4">
              {columns.map(col => (
                <div key={col.key}>
                  <label className="block text-sm font-medium text-slate-700 mb-1">{col.label}</label>
                  <input 
                    type="text" 
                    className="w-full bg-white border border-slate-300 rounded-lg py-2 px-3 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                    value={formData[col.key] || ''}
                    onChange={(e) => setFormData({...formData, [col.key]: e.target.value})}
                  />
                </div>
              ))}
            </div>
            <div className="p-4 border-t border-slate-200 flex justify-end gap-2 bg-slate-50">
              <button 
                onClick={handleCloseModal}
                className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-200 bg-slate-100 rounded-lg transition-colors"
              >
                إلغاء
              </button>
              <button 
                onClick={handleSave}
                className="px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 bg-blue-600 rounded-lg transition-colors shadow-sm"
              >
                حفظ
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
