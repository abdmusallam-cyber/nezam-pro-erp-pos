import React, { useState } from 'react';
import { 
  Layers, Plus, Trash2, Edit3, X, Search, Sparkles, Info, Save, 
  MapPin, Printer, Download, Warehouse, FolderKanban, AlertCircle, ChevronRight
} from 'lucide-react';
import { useErp, Category } from '../../contexts/ErpContext';
import { cn } from '../../lib/utils';
import { Link } from 'react-router-dom';

export function CategoriesPage() {
  const { 
    categories, 
    items, 
    stores, 
    addCategory, 
    editCategory, 
    deleteCategory 
  } = useErp();

  // Search filter
  const [searchQuery, setSearchQuery] = useState('');

  // Editing state
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form states
  const [formCode, setFormCode] = useState('');
  const [formName, setFormName] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [selectedStoreId, setSelectedStoreId] = useState(stores[0]?.id || '1');
  const [selectedZone, setSelectedZone] = useState('A');
  const [selectedCell, setSelectedCell] = useState<{ shelf: number; bin: number } | null>(null);

  // 2D rack coordinate definitions
  const shelves = [1, 2, 3, 4];
  const bins = [1, 2, 3, 4, 5, 6];

  // Helper: count items in category
  const getItemsCount = (categoryName: string) => {
    return items.filter(itm => itm.category === categoryName).length;
  };

  // Reset form
  const resetForm = () => {
    setEditingId(null);
    setFormCode('');
    setFormName('');
    setFormDescription('');
    setSelectedStoreId(stores[0]?.id || '1');
    setSelectedZone('A');
    setSelectedCell(null);
  };

  // Handle submit (add or edit)
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formCode || !formName) {
      alert('الرجاء تعبئة كود واسم التصنيف.');
      return;
    }

    const defaultLocation = selectedCell ? {
      storeId: selectedStoreId,
      zone: selectedZone,
      shelf: String(selectedCell.shelf),
      bin: String(selectedCell.bin)
    } : undefined;

    const catPayload = {
      code: formCode,
      name: formName,
      description: formDescription,
      defaultLocation
    };

    if (editingId) {
      editCategory(editingId, catPayload);
      alert('تم تعديل التصنيف بنجاح!');
    } else {
      // Check code duplication
      if (categories.some(c => c.code.toLowerCase() === formCode.toLowerCase())) {
        alert('كود التصنيف هذا مسجل مسبقاً. يرجى اختيار كود فريد.');
        return;
      }
      addCategory(catPayload);
      alert('تم إضافة التصنيف الجديد بنجاح!');
    }

    resetForm();
  };

  // Load category for editing
  const handleEditClick = (cat: Category) => {
    setEditingId(cat.id);
    setFormCode(cat.code);
    setFormName(cat.name);
    setFormDescription(cat.description || '');
    if (cat.defaultLocation) {
      setSelectedStoreId(cat.defaultLocation.storeId);
      setSelectedZone(cat.defaultLocation.zone);
      setSelectedCell({
        shelf: Number(cat.defaultLocation.shelf),
        bin: Number(cat.defaultLocation.bin)
      });
    } else {
      setSelectedCell(null);
    }
  };

  // Filter list
  const filteredCategories = categories.filter(cat => {
    const query = searchQuery.toLowerCase();
    return (
      cat.name.toLowerCase().includes(query) ||
      cat.code.toLowerCase().includes(query) ||
      (cat.description && cat.description.toLowerCase().includes(query))
    );
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-start gap-3">
          <Link 
            to="/warehouses"
            className="flex items-center justify-center p-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition border border-slate-300 shadow-sm cursor-pointer"
            title="العودة للمستودعات"
          >
            <ChevronRight className="h-5 w-5 shrink-0" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-3">
              <Layers className="w-7 h-7 text-[#0d6efd]" />
              تصنيفات الأصناف والمجموعات
            </h1>
            <div className="flex items-center gap-2 mt-2 text-sm text-slate-500">
              <span>المخازن</span> / <span>الضبط</span> / <span className="font-medium text-slate-700">تصنيفات الأصناف</span>
            </div>
          </div>
        </div>
      </div>

      {/* KPI stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="block text-xs font-semibold text-slate-400">إجمالي التصنيفات</span>
            <span className="text-2xl font-bold text-slate-800 mt-1">{categories.length}</span>
          </div>
          <div className="bg-blue-50 p-3 rounded-xl text-blue-600">
            <Layers className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="block text-xs font-semibold text-slate-400">الأصناف المصنفة</span>
            <span className="text-2xl font-bold text-indigo-700 mt-1">
              {items.filter(i => i.category).length} <span className="text-xs font-normal text-slate-400">أصناف</span>
            </span>
          </div>
          <div className="bg-indigo-50 p-3 rounded-xl text-indigo-600">
            <FolderKanban className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="block text-xs font-semibold text-slate-400">أصناف غير مصنفة</span>
            <span className="text-2xl font-bold text-slate-700 mt-1">
              {items.filter(i => !i.category).length}
            </span>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl text-slate-400">
            <AlertCircle className="w-6 h-6" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Right side: Categories List */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-4 border-b border-slate-200 bg-slate-50/50 flex flex-wrap justify-between items-center gap-3">
              <div className="relative w-64">
                <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="بحث باسم التصنيف أو الكود..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pr-9 pl-4 py-1.5 border border-slate-300 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 text-xs bg-white"
                />
              </div>

              <div className="flex gap-1">
                <button onClick={() => window.print()} className="text-slate-500 hover:text-blue-600 p-2 hover:bg-slate-100 rounded-lg transition" title="طباعة"><Printer className="w-4 h-4" /></button>
                <button className="text-slate-500 hover:text-blue-600 p-2 hover:bg-slate-100 rounded-lg transition" title="تصدير Excel"><Download className="w-4 h-4" /></button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-right text-sm whitespace-nowrap">
                <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
                  <tr>
                    <th className="px-5 py-3">كود المجموعة</th>
                    <th className="px-5 py-3">الاسم / التصنيف</th>
                    <th className="px-5 py-3">الوصف</th>
                    <th className="px-5 py-3 text-center">الموقع الافتراضي للتخزين</th>
                    <th className="px-5 py-3 text-center">عدد الأصناف</th>
                    <th className="px-5 py-3 text-center w-24">إجراءات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredCategories.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-5 py-8 text-center text-slate-400 text-xs">
                        لا توجد تصنيفات مطابقة للبحث.
                      </td>
                    </tr>
                  ) : (
                    filteredCategories.map(cat => {
                      const store = stores.find(s => s.id === cat.defaultLocation?.storeId);
                      const itemsCount = getItemsCount(cat.name);

                      return (
                        <tr key={cat.id} className="hover:bg-slate-50/50 transition-colors">
                          <td className="px-5 py-3 font-bold font-mono text-slate-800 text-xs">{cat.code}</td>
                          <td className="px-5 py-3 font-bold text-slate-700 text-xs">{cat.name}</td>
                          <td className="px-5 py-3 text-xs text-slate-500 max-w-xs truncate">{cat.description || '-'}</td>
                          <td className="px-5 py-3 text-center">
                            {cat.defaultLocation ? (
                              <span className="bg-blue-50 text-blue-700 border border-blue-100 px-2 py-0.5 rounded-lg text-[10px] font-bold inline-flex items-center gap-0.5">
                                <MapPin className="w-3 h-3" />
                                {store?.name} ({cat.defaultLocation.zone}-R{cat.defaultLocation.shelf}-B{cat.defaultLocation.bin})
                              </span>
                            ) : (
                              <span className="text-[10px] text-slate-400">غير محدد</span>
                            )}
                          </td>
                          <td className="px-5 py-3 text-center">
                            <span className="bg-indigo-50 text-indigo-700 font-bold px-2 py-0.5 rounded-full text-xs">
                              {itemsCount} أصناف
                            </span>
                          </td>
                          <td className="px-5 py-3 text-center">
                            <div className="flex justify-center items-center gap-1.5">
                              <button
                                onClick={() => handleEditClick(cat)}
                                className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                title="تعديل التصنيف"
                              >
                                <Edit3 className="w-4 h-4" />
                              </button>
                              
                              <button
                                onClick={() => {
                                  if (confirm(`هل أنت متأكد من حذف تصنيف "${cat.name}"؟`)) {
                                    deleteCategory(cat.id);
                                  }
                                }}
                                className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                title="حذف التصنيف"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Left side: Add / Edit form */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden sticky top-6">
          <div className="p-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
            <div className="flex items-center gap-2">
              {editingId ? <Edit3 className="w-5 h-5 text-blue-600" /> : <Plus className="w-5 h-5 text-blue-600" />}
              <h3 className="font-bold text-slate-800 text-xs">
                {editingId ? 'تعديل التصنيف الحالي' : 'إضافة تصنيف أصناف جديد'}
              </h3>
            </div>
            {editingId && (
              <button onClick={resetForm} className="p-1 hover:bg-slate-100 rounded text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <form onSubmit={handleSubmit} className="p-5 space-y-4">
            {/* Code */}
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-500">كود المجموعة/التصنيف *</label>
              <input
                type="text"
                required
                placeholder="مثال: CAT-ELC"
                value={formCode}
                onChange={(e) => setFormCode(e.target.value)}
                className="w-full border border-slate-300 rounded-xl px-3 py-1.5 text-xs outline-none focus:ring-2 focus:ring-blue-500 font-mono"
              />
            </div>

            {/* Name */}
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-500">اسم المجموعة/التصنيف *</label>
              <input
                type="text"
                required
                placeholder="مثال: إلكترونيات"
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                className="w-full border border-slate-300 rounded-xl px-3 py-1.5 text-xs outline-none focus:ring-2 focus:ring-blue-500 font-bold text-slate-700"
              />
            </div>

            {/* Description */}
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-500">الوصف</label>
              <textarea
                placeholder="تفاصيل إضافية عن نوع الأصناف في هذا التصنيف..."
                value={formDescription}
                onChange={(e) => setFormDescription(e.target.value)}
                rows={2}
                className="w-full border border-slate-300 rounded-xl px-3 py-1.5 text-xs outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="border-t border-slate-100 pt-3 space-y-3">
              <h4 className="text-[11px] font-bold text-slate-600 flex items-center gap-1">
                <Warehouse className="w-3.5 h-3.5 text-slate-400" />
                تعيين موقع تخزين افتراضي للتصنيف (اختياري)
              </h4>

              {/* Warehouse selector */}
              <div className="space-y-1">
                <label className="block text-[10px] font-semibold text-slate-400">المستودع الرئيسي الافتراضي</label>
                <select
                  value={selectedStoreId}
                  onChange={(e) => { setSelectedStoreId(e.target.value); setSelectedCell(null); }}
                  className="w-full border border-slate-300 rounded-xl px-2.5 py-1.5 text-xs outline-none focus:ring-2 focus:ring-blue-500 font-bold text-slate-700"
                >
                  {stores.map(s => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>

              {/* Zone selector */}
              <div className="space-y-1">
                <label className="block text-[10px] font-semibold text-slate-400">القطاع الافتراضي</label>
                <div className="flex bg-slate-100 p-0.5 rounded-lg border border-slate-200">
                  {['A', 'B', 'C', 'D'].map(z => (
                    <button
                      key={z}
                      type="button"
                      onClick={() => { setSelectedZone(z); setSelectedCell(null); }}
                      className={cn(
                        "flex-1 py-1 rounded text-[10px] font-bold transition-all",
                        selectedZone === z
                          ? "bg-white text-blue-700 shadow-sm"
                          : "text-slate-500 hover:text-slate-800"
                      )}
                    >
                      قطاع {z}
                    </button>
                  ))}
                </div>
              </div>

              {/* 2D grid */}
              <div className="border border-slate-200 rounded-xl overflow-hidden bg-white">
                <div className="bg-slate-50 p-2 border-b border-slate-200 text-center text-[9px] font-bold text-slate-400">
                  انقر لاختيار الرف والموقع الافتراضي
                </div>

                <div className="p-2 space-y-2">
                  {shelves.map(shelfNum => (
                    <div key={shelfNum} className="relative bg-slate-50/50 p-1.5 rounded border border-slate-100">
                      <span className="absolute top-1 right-2 text-[8px] text-slate-400 font-bold">الرف {shelfNum}</span>
                      <div className="grid grid-cols-6 gap-1 mt-3">
                        {bins.map(binNum => {
                          const isSelected = selectedCell?.shelf === shelfNum && selectedCell?.bin === binNum;

                          return (
                            <button
                              key={binNum}
                              type="button"
                              onClick={() => setSelectedCell({ shelf: shelfNum, bin: binNum })}
                              className={cn(
                                "p-1 rounded text-[9px] font-bold border transition-all text-center font-mono",
                                isSelected
                                  ? "bg-blue-50 border-blue-400 text-blue-700 shadow-sm"
                                  : "border-slate-200 bg-white hover:border-blue-200 text-slate-400"
                              )}
                            >
                              {selectedZone}-{shelfNum}-{binNum}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {selectedCell && (
                <div className="bg-blue-50 border border-blue-100 p-2 rounded-xl text-center text-[10px] font-bold text-blue-900 flex items-center justify-center gap-1">
                  <MapPin className="w-3.5 h-3.5" />
                  الموقع الافتراضي: قطاع {selectedZone} &bull; رف {selectedCell.shelf} &bull; خانة {selectedCell.bin}
                </div>
              )}
            </div>

            <button
              type="submit"
              className="w-full bg-[#0d6efd] hover:bg-blue-700 text-white py-2 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-sm"
            >
              <Save className="w-4 h-4" />
              {editingId ? 'حفظ التغييرات' : 'حفظ وإضافة التصنيف'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
