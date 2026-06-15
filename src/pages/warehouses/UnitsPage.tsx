import React, { useState } from 'react';
import { 
  Scale, Plus, Edit, Trash2, X, Check, Link2, 
  Warehouse, Grid, Layers, Info, Save, ShieldCheck, ChevronRight
} from 'lucide-react';
import { useErp, Unit } from '../../contexts/ErpContext';
import { cn } from '../../lib/utils';
import { Link } from 'react-router-dom';

export function UnitsPage() {
  const { units, addUnit, editUnit, deleteUnit, stores } = useErp();
  
  // Selection state
  const [selectedUnitId, setSelectedUnitId] = useState<string>(units[0]?.id || '');
  const selectedUnit = units.find(u => u.id === selectedUnitId);

  // Form states
  const [isEditing, setIsEditing] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [formName, setFormName] = useState('');
  const [formCode, setFormCode] = useState('');
  const [formCategory, setFormCategory] = useState<'quantity' | 'weight' | 'length' | 'volume'>('quantity');
  const [formIsBase, setFormIsBase] = useState(true);
  const [formConversionRate, setFormConversionRate] = useState(1);
  const [formDescription, setFormDescription] = useState('');

  // Fixed zones for stores
  const zones = ['A', 'B', 'C', 'D'];

  const categoryLabels = {
    quantity: 'كمية / أعداد',
    weight: 'أوزان / كتل',
    length: 'أطوال / مسافات',
    volume: 'أحجام / سوائل'
  };

  // Open Edit Form
  const startEdit = (unit: Unit) => {
    setFormName(unit.name);
    setFormCode(unit.code);
    setFormCategory(unit.category);
    setFormIsBase(unit.isBase);
    setFormConversionRate(unit.conversionRate);
    setFormDescription(unit.description || '');
    setIsEditing(true);
    setIsAdding(false);
  };

  // Open Add Form
  const startAdd = () => {
    setFormName('');
    setFormCode('');
    setFormCategory('quantity');
    setFormIsBase(true);
    setFormConversionRate(1);
    setFormDescription('');
    setIsAdding(true);
    setIsEditing(false);
  };

  // Save Form (Add or Edit)
  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !formCode.trim()) {
      alert('الرجاء تعبئة الاسم والكود');
      return;
    }

    const payload = {
      name: formName,
      code: formCode,
      category: formCategory,
      isBase: formIsBase,
      conversionRate: formIsBase ? 1 : Number(formConversionRate) || 1,
      description: formDescription,
    };

    if (isEditing && selectedUnitId) {
      editUnit(selectedUnitId, payload);
      setIsEditing(false);
    } else if (isAdding) {
      addUnit(payload);
      setIsAdding(false);
    }
  };

  // Toggle Location Linkage
  const handleToggleLocation = (storeId: string, zone: string) => {
    if (!selectedUnit) return;

    const currentLinks = selectedUnit.linkedLocations || [];
    const exists = currentLinks.some(loc => loc.storeId === storeId && loc.zone === zone);

    let updatedLinks;
    if (exists) {
      // Remove link
      updatedLinks = currentLinks.filter(loc => !(loc.storeId === storeId && loc.zone === zone));
    } else {
      // Add link
      updatedLinks = [...currentLinks, { storeId, zone }];
    }

    editUnit(selectedUnit.id, { linkedLocations: updatedLinks });
  };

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
              <Scale className="w-7 h-7 text-[#0d6efd]" />
              وحدات القياس ومعاملات التحويل
            </h1>
            <div className="flex items-center gap-2 mt-2 text-sm text-slate-500">
              <span>المخازن</span> / <span>بيانات أساسية</span> / <span className="font-medium text-slate-700">وحدات القياس</span>
            </div>
          </div>
        </div>
        <button
          onClick={startAdd}
          className="bg-[#0d6efd] text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700 transition shadow-sm flex items-center gap-2 text-sm"
        >
          <Plus className="w-4 h-4" /> إضافة وحدة قياس
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Left / Middle: Units list and Add/Edit form */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Add/Edit Card Form */}
          {(isAdding || isEditing) && (
            <form onSubmit={handleSave} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-md animate-in slide-in-from-top duration-200">
              <div className="flex justify-between items-center border-b border-slate-100 pb-3 mb-4">
                <h3 className="font-bold text-slate-800 text-sm">
                  {isAdding ? 'إضافة وحدة قياس جديدة' : `تعديل وحدة القياس: ${formName}`}
                </h3>
                <button 
                  type="button" 
                  onClick={() => { setIsAdding(false); setIsEditing(false); }}
                  className="text-slate-400 hover:text-slate-600 p-1 hover:bg-slate-100 rounded-lg"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">اسم الوحدة عربي *</label>
                  <input
                    type="text"
                    required
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    className="w-full border border-slate-300 rounded-xl px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                    placeholder="مثال: كرتونة، قطعة، كيلو"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">رمز/كود الوحدة *</label>
                  <input
                    type="text"
                    required
                    value={formCode}
                    onChange={(e) => setFormCode(e.target.value)}
                    className="w-full border border-slate-300 rounded-xl px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500 text-sm text-left font-mono"
                    placeholder="مثال: CTN, PCS, KG"
                    dir="ltr"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">نوع الوحدة / الفئة</label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value as any)}
                    className="w-full border border-slate-300 rounded-xl px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                  >
                    <option value="quantity">أعداد وحبات (Quantity)</option>
                    <option value="weight">أوزان وكتل (Weight)</option>
                    <option value="length">أطوال ومسافات (Length)</option>
                    <option value="volume">أحجام وسوائل (Volume)</option>
                  </select>
                </div>
                <div className="flex items-center gap-3 mt-5">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formIsBase}
                      onChange={(e) => setFormIsBase(e.target.checked)}
                      className="w-4 h-4 rounded border-slate-300 text-[#0d6efd] focus:ring-blue-500"
                    />
                    <span className="text-xs font-bold text-slate-700">وحدة قياس أساسية (صغرى)</span>
                  </label>
                </div>

                {!formIsBase && (
                  <div className="md:col-span-2 bg-blue-50/50 border border-blue-100 p-4 rounded-xl space-y-2">
                    <label className="block text-xs font-bold text-blue-900">معامل التحويل (قيمة التحويل للوحدة الصغرى)</label>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-slate-500">كل 1 ({formName || 'وحدة'}) =</span>
                      <input
                        type="number"
                        min="0.001"
                        step="any"
                        value={formConversionRate}
                        onChange={(e) => setFormConversionRate(Number(e.target.value) || 1)}
                        className="w-24 border border-slate-300 rounded-lg px-2.5 py-1 text-center font-mono text-sm outline-none focus:ring-2 focus:ring-blue-500"
                      />
                      <span className="text-xs text-blue-800 font-bold">من الوحدة الأساسية لذات الفئة</span>
                    </div>
                  </div>
                )}

                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-slate-500 mb-1">الوصف</label>
                  <input
                    type="text"
                    value={formDescription}
                    onChange={(e) => setFormDescription(e.target.value)}
                    className="w-full border border-slate-300 rounded-xl px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                    placeholder="ملاحظات توضيحية حول الوحدة"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 mt-4 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => { setIsAdding(false); setIsEditing(false); }}
                  className="px-4 py-2 border border-slate-300 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-50 transition"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="bg-[#0d6efd] hover:bg-blue-700 text-white px-5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-sm"
                >
                  <Save className="w-4 h-4" />
                  حفظ الوحدة
                </button>
              </div>
            </form>
          )}

          {/* Units list container */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-4 border-b border-slate-200 bg-slate-50/50 flex justify-between items-center">
              <h3 className="font-bold text-slate-800 text-sm">قائمة وحدات القياس المتاحة</h3>
              <span className="text-xs text-slate-400 font-bold">{units.length} وحدات مسجلة</span>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full text-right text-sm">
                <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
                  <tr>
                    <th className="px-4 py-3">الرمز</th>
                    <th className="px-4 py-3">اسم الوحدة</th>
                    <th className="px-4 py-3">الفئة</th>
                    <th className="px-4 py-3 text-center">نوع الوحدة</th>
                    <th className="px-4 py-3 text-center">معامل التحويل</th>
                    <th className="px-4 py-3 text-center">المواقع المرتبطة</th>
                    <th className="px-4 py-3 text-center w-24">إجراءات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {units.map(unit => {
                    const isSelected = selectedUnitId === unit.id;
                    const linksCount = unit.linkedLocations?.length || 0;
                    
                    return (
                      <tr 
                        key={unit.id}
                        onClick={() => setSelectedUnitId(unit.id)}
                        className={cn(
                          "cursor-pointer transition-colors",
                          isSelected
                            ? "bg-blue-50/40 hover:bg-blue-50/60"
                            : "hover:bg-slate-50"
                        )}
                      >
                        <td className="px-4 py-3 font-mono text-xs font-bold text-slate-700">{unit.code}</td>
                        <td className="px-4 py-3 font-bold text-slate-800">{unit.name}</td>
                        <td className="px-4 py-3 text-slate-500 text-xs">{categoryLabels[unit.category]}</td>
                        <td className="px-4 py-3 text-center">
                          <span className={cn(
                            "px-2 py-0.5 rounded text-[10px] font-bold border",
                            unit.isBase 
                              ? "bg-emerald-50 text-emerald-700 border-emerald-100" 
                              : "bg-blue-50 text-blue-700 border-blue-100"
                          )}>
                            {unit.isBase ? 'أساسية (صغرى)' : 'تحويلية (كبرى)'}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-center font-mono text-xs font-bold text-slate-700">
                          {unit.isBase ? '1.00' : unit.conversionRate}
                        </td>
                        <td className="px-4 py-3 text-center">
                          <span className={cn(
                            "px-2 py-0.5 rounded-full text-[10px] font-bold",
                            linksCount > 0 
                              ? "bg-indigo-50 text-indigo-700 border border-indigo-100" 
                              : "bg-slate-100 text-slate-400"
                          )}>
                            {linksCount} مواقع
                          </span>
                        </td>
                        <td className="px-4 py-3 text-center" onClick={(e) => e.stopPropagation()}>
                          <div className="flex items-center justify-center gap-1">
                            <button
                              onClick={() => startEdit(unit)}
                              className="p-1 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded"
                              title="تعديل"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => {
                                if (confirm('هل أنت متأكد من حذف وحدة القياس هذه؟')) {
                                  deleteUnit(unit.id);
                                  if (selectedUnitId === unit.id) setSelectedUnitId('');
                                }
                              }}
                              className="p-1 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded"
                              title="حذف"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right Panel: Storage Location Designation Mapping */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden sticky top-6">
          <div className="p-4 border-b border-slate-200 bg-slate-50 flex items-center gap-2">
            <Link2 className="w-5 h-5 text-indigo-600" />
            <h3 className="font-bold text-slate-800 text-sm">ربط المواقع المستهدفة بالتخزين</h3>
          </div>

          {selectedUnit ? (
            <div className="p-5 space-y-6">
              <div className="bg-indigo-50/50 border border-indigo-100 p-4 rounded-xl">
                <span className="block text-[11px] font-bold text-indigo-900">تخصيص جغرافي للوحدة:</span>
                <span className="text-base font-bold text-indigo-700 block mt-1">{selectedUnit.name} ({selectedUnit.code})</span>
                <p className="text-[11px] text-slate-500 mt-1 leading-normal">
                  حدد أدناه القطاعات (Zones) داخل كل مستودع المخصصة أو المعتمدة لتخزين الأصناف بهذه الوحدة تحديداً.
                </p>
              </div>

              <div className="space-y-4">
                {stores.map(store => {
                  return (
                    <div key={store.id} className="border border-slate-100 rounded-xl p-3 bg-slate-50/50 space-y-3">
                      <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
                        <Warehouse className="w-4 h-4 text-slate-500" />
                        <span className="text-xs font-bold text-slate-800">{store.name}</span>
                      </div>

                      {/* Zones Selection Grid */}
                      <div className="grid grid-cols-2 gap-2">
                        {zones.map(z => {
                          const isLinked = selectedUnit.linkedLocations?.some(
                            loc => loc.storeId === store.id && loc.zone === z
                          ) || false;
                          
                          return (
                            <button
                              key={z}
                              type="button"
                              onClick={() => handleToggleLocation(store.id, z)}
                              className={cn(
                                "flex items-center justify-between p-2 rounded-lg border text-xs transition-all",
                                isLinked
                                  ? "bg-indigo-50 border-indigo-300 text-indigo-800 font-bold"
                                  : "border-slate-200 bg-white hover:border-indigo-200 text-slate-500"
                              )}
                            >
                              <div className="flex items-center gap-1.5">
                                <Grid className="w-3.5 h-3.5" />
                                <span>قطاع {z}</span>
                              </div>
                              {isLinked && (
                                <ShieldCheck className="w-4 h-4 text-indigo-600" />
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="p-8 text-center text-slate-400 text-xs flex flex-col items-center justify-center">
              <Info className="w-8 h-8 text-slate-300 mb-2" />
              <span>الرجاء تحديد وحدة قياس من الجدول لعرض وتعديل ربطها الجغرافي بالمستودعات.</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
