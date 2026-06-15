import React, { useState, useMemo } from 'react';
import { 
  Save, X, Copy, Archive, Printer, Image as ImageIcon,
  Info, Box, Scale, DollarSign, Warehouse, Users, 
  MapPin, FileSpreadsheet, Hash, Paperclip, FileText,
  Upload, Plus, QrCode, Trash2, ChevronRight
} from 'lucide-react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { useErp } from '../../contexts/ErpContext';
import { cn } from '../../lib/utils';

const tabs = [
  { id: 'basic', label: 'البيانات الأساسية', icon: Info },
  { id: 'type', label: 'نوع الصنف', icon: Box },
  { id: 'units', label: 'وحدات القياس', icon: Scale },
  { id: 'pricing', label: 'بيانات التسعير', icon: DollarSign },
  { id: 'inventory', label: 'بيانات المخزون', icon: Warehouse },
  { id: 'suppliers', label: 'الموردين', icon: Users },
  { id: 'locations', label: 'مواقع التخزين', icon: MapPin },
  { id: 'accounting', label: 'البيانات المحاسبية', icon: FileSpreadsheet },
  { id: 'serial', label: 'السيريال والباتش', icon: Hash },
  { id: 'attachments', label: 'المرفقات', icon: Paperclip },
  { id: 'notes', label: 'ملاحظات', icon: FileText },
];

export function ItemForm() {
  const [activeTab, setActiveTab] = useState('basic');
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const editId = searchParams.get('edit');
  const { addItem, editItem, items, stores, categories, currencyCode, currencySymbol } = useErp();

  // Load existing if editId exists
  const existingItem = useMemo(() => {
    if (!editId) return null;
    return items.find(item => item.id === editId || item.code === editId);
  }, [editId, items]);

  const [nameAr, setNameAr] = useState(existingItem ? existingItem.name : '');
  const [code, setCode] = useState(existingItem ? existingItem.code : 'ITM-' + Math.floor(10000 + Math.random() * 90000));
  const [barcode, setBarcode] = useState(existingItem ? existingItem.barcode : '');
  const [category, setCategory] = useState(existingItem ? existingItem.category : 'إلكترونيات');
  const [unit, setUnit] = useState(existingItem ? existingItem.unit : 'قطعة');
  const [avgCost, setAvgCost] = useState(existingItem ? existingItem.avgCost : 0);
  const [sellPrice, setSellPrice] = useState(existingItem ? existingItem.sellPrice : 0);
  const [status, setStatus] = useState(existingItem ? existingItem.status : 'نشط');
  const [notes, setNotes] = useState(existingItem ? existingItem.notes : '');
  const [image, setImage] = useState(existingItem ? existingItem.image : '');
  const [reorderLimit, setReorderLimit] = useState(existingItem ? (existingItem.reorderLimit || 10) : 10);
  const [itemType, setItemType] = useState(existingItem ? (existingItem.itemType || 'منتج') : 'منتج');
  const [itemOptions, setItemOptions] = useState<string[]>(existingItem?.itemOptions || ['يخضع للمخزون', 'يسمح بالبيع', 'يسمح بالشراء']);
  
  const [locations, setLocations] = useState<Array<{ storeId: string; zone: string; shelf: string; bin: string }>>(
    existingItem?.locations || []
  );
  const [activeStoreId, setActiveStoreId] = useState(existingItem?.locations?.[0]?.storeId || (stores[0] && stores[0].id) || '1');
  const [activeZone, setActiveZone] = useState(existingItem?.locations?.[0]?.zone || 'A');

  const handleSave = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!nameAr.trim()) {
      alert('الرجاء إدخال اسم الصنف');
      return;
    }

    const payload = {
      code,
      name: nameAr,
      category,
      unit,
      avgCost: Number(avgCost) || 0,
      sellPrice: Number(sellPrice) || 0,
      status,
      barcode,
      notes,
      image,
      itemType,
      itemOptions,
      locations,
      reorderLimit: Number(reorderLimit) || 0,
    };

    if (existingItem) {
      editItem(existingItem.id, payload);
    } else {
      addItem(payload);
    }

    navigate('/warehouses/items');
  };

  return (
    <div className="space-y-6">
      {/* Header Actions */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            {existingItem ? `تعديل الصنف: ${existingItem.name}` : 'إضافة صنف جديد'}
          </h1>
          <div className="flex items-center gap-2 mt-2 text-sm text-slate-500">
            <span>المخازن</span> / <span>الأصناف</span> / <span>{existingItem ? 'تعديل' : 'إضافة جديد'}</span>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => navigate('/warehouses/items')} className="bg-white border border-slate-300 text-slate-700 px-4 py-2 rounded-lg font-medium hover:bg-slate-50 transition flex items-center gap-2">
            <X className="w-4 h-4" /> إلغاء
          </button>
          <button className="bg-slate-100 border border-slate-300 text-slate-700 px-4 py-2 rounded-lg font-medium hover:bg-slate-200 transition flex items-center gap-2">
            <Printer className="w-4 h-4" /> طباعة البطاقة
          </button>
          <button className="bg-slate-100 border border-slate-300 text-slate-700 px-4 py-2 rounded-lg font-medium hover:bg-slate-200 transition flex items-center gap-2">
            <Archive className="w-4 h-4" /> أرشفة
          </button>
          <button className="bg-slate-100 border border-slate-300 text-slate-700 px-4 py-2 rounded-lg font-medium hover:bg-slate-200 transition flex items-center gap-2">
            <Copy className="w-4 h-4" /> نسخ
          </button>
          <button 
            type="button" 
            onClick={() => handleSave()} 
            className="bg-[#0d6efd] text-white px-6 py-2 rounded-lg font-medium hover:bg-blue-700 transition shadow-sm flex items-center gap-2"
          >
            <Save className="w-4 h-4" /> حفظ
          </button>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-6 items-start relative">
        {/* Navigation Sidebar */}
        <div className="w-full lg:w-64 bg-white border border-slate-200 rounded-xl overflow-hidden shrink-0 sticky top-6">
          <div className="p-4 border-b border-slate-200 font-bold text-slate-800 bg-slate-50/50">
            أقسام بيانات الصنف
          </div>
          <div className="p-2 space-y-1 max-h-[calc(100vh-16rem)] overflow-y-auto scrollbar-thin scrollbar-thumb-slate-200">
            {tabs.map(tab => {
              const active = activeTab === tab.id;
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors text-right",
                    active 
                      ? "bg-blue-50 text-blue-700" 
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  )}
                >
                  <Icon className={cn("w-5 h-5 shrink-0", active ? "text-blue-600" : "text-slate-400")} />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 bg-white border border-slate-200 rounded-xl shadow-sm min-h-[500px] w-full relative">
          <div className="p-6 border-b border-slate-100 flex items-center gap-3 bg-slate-50/30 rounded-t-xl">
            {(() => {
              const tab = tabs.find(t => t.id === activeTab);
              const Icon = tab?.icon || Info;
              return (
                <>
                  <Icon className="w-6 h-6 text-[#0d6efd]" />
                  <h2 className="text-xl font-bold text-slate-800">{tab?.label}</h2>
                </>
              );
            })()}
          </div>
          
          <div className="p-6">
            {activeTab === 'basic' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-5">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">كود الصنف (يولد تلقائياً)</label>
                      <input 
                        type="text" 
                        value={code} 
                        onChange={(e) => setCode(e.target.value)} 
                        className="w-full border border-slate-300 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500 bg-slate-50" 
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">الباركود</label>
                      <input 
                        type="text" 
                        placeholder="امسح أو أدخل الباركود" 
                        value={barcode} 
                        onChange={(e) => setBarcode(e.target.value)} 
                        className="w-full border border-slate-300 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500" 
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">اسم الصنف عربي <span className="text-red-500">*</span></label>
                      <input 
                        type="text" 
                        required 
                        value={nameAr} 
                        onChange={(e) => setNameAr(e.target.value)} 
                        className="w-full border border-slate-300 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500 animate-pulse-once" 
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">اسم الصنف إنجليزي</label>
                      <input 
                        type="text" 
                        placeholder="English Name" 
                        className="w-full border border-slate-300 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500 text-left" 
                        dir="ltr" 
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">التصنيف الرئيسي</label>
                      <select 
                        value={category} 
                        onChange={(e) => setCategory(e.target.value)} 
                        className="w-full border border-slate-300 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        {categories.map(cat => (
                          <option key={cat.id} value={cat.name}>{cat.name}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">التصنيف الفرعي</label>
                      <select className="w-full border border-slate-300 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500">
                        <option>افتراضي</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">العلامة التجارية</label>
                      <select className="w-full border border-slate-300 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500">
                        <option>افتراضي</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">وصف الصنف</label>
                    <textarea 
                      rows={4} 
                      value={notes} 
                      onChange={(e) => setNotes(e.target.value)} 
                      className="w-full border border-slate-300 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                    ></textarea>
                  </div>
                </div>
                
                <div className="space-y-5">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">صورة الصنف</label>
                    <div className="border-2 border-dashed border-slate-300 rounded-xl p-8 flex flex-col items-center justify-center text-slate-500 bg-slate-50 hover:bg-slate-100 hover:border-blue-400 cursor-pointer transition-colors group">
                      <ImageIcon className="h-12 w-12 mb-3 text-slate-300 group-hover:text-blue-500 transition-colors" />
                      <span className="text-sm font-medium">اسحب الصورة هنا أو اضغط للرفع</span>
                      <span className="text-xs text-slate-400 mt-1">PNG, JPG حتى 5MB</span>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">QR Code</label>
                    <div className="border border-slate-200 rounded-xl p-4 flex flex-col items-center justify-center bg-white shadow-sm h-32 relative overflow-hidden">
                      <QrCode className="h-20 w-20 text-slate-200" />
                      <div className="absolute inset-0 flex items-center justify-center bg-white/60 backdrop-blur-[1px]">
                        <span className="text-xs font-bold text-slate-600 bg-white px-2 py-1 rounded shadow-sm">سيتم التوليد التلقائي بعد الحفظ</span>
                      </div>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">حالة الصنف</label>
                    <select 
                      value={status} 
                      onChange={(e) => setStatus(e.target.value)} 
                      className="w-full border border-slate-300 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-emerald-500 font-bold text-emerald-700 bg-emerald-50"
                    >
                      <option value="نشط">نشط</option>
                      <option value="موقوف" className="text-red-600 font-bold">موقوف</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'type' && (
              <div className="space-y-8 max-w-3xl">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">نوع الصنف الأساسي</label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
                    {['منتج', 'خامة', 'خدمة', 'أصل ثابت', 'نصف مصنع'].map((t) => {
                      const isSelected = itemType === t;
                      return (
                        <label 
                          key={t} 
                          onClick={() => setItemType(t)}
                          className={cn(
                            "border rounded-lg p-3 text-center cursor-pointer transition-all block", 
                            isSelected 
                              ? "border-[#0d6efd] bg-blue-50 text-blue-700 ring-1 ring-blue-500 font-bold" 
                              : "border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-600"
                          )}
                        >
                          <input 
                            type="radio" 
                            name="itemType" 
                            className="sr-only" 
                            checked={isSelected}
                            onChange={() => setItemType(t)}
                          />
                          <span className="font-medium">{t}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <h3 className="font-bold text-slate-800 mb-4 border-b border-slate-100 pb-2">خصائص وخيارات الصنف</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                    {['يخضع للمخزون', 'يسمح بالبيع', 'يسمح بالشراء', 'يتتبع سيريال نمبر', 'يتتبع باتش نمبر', 'له تاريخ صلاحية', 'منتج مركب BOM'].map((opt) => {
                      const isChecked = itemOptions.includes(opt);
                      return (
                        <label 
                          key={opt} 
                          className={cn(
                            "flex items-center gap-3 p-3 border rounded-lg cursor-pointer transition-colors",
                            isChecked 
                              ? "border-blue-200 bg-blue-50/50 hover:bg-blue-50" 
                              : "border-slate-200 bg-slate-50 hover:bg-slate-100"
                          )}
                        >
                          <input 
                            type="checkbox" 
                            className="w-4 h-4 text-[#0d6efd] rounded border-slate-300 focus:ring-blue-500" 
                            checked={isChecked} 
                            onChange={() => {
                              if (isChecked) {
                                setItemOptions(itemOptions.filter(x => x !== opt));
                              } else {
                                setItemOptions([...itemOptions, opt]);
                              }
                            }}
                          />
                          <span className="text-sm font-medium text-slate-700">{opt}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'units' && (
              <div className="max-w-3xl space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">الوحدة الأساسية/الصغرى</label>
                    <select className="w-full border border-slate-300 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500">
                      <option>قطعة</option>
                      <option>متر</option>
                      <option>كجم</option>
                      <option>لتر</option>
                    </select>
                    <p className="text-xs text-slate-400 mt-1">لا يمكن تغييرها لاحقاً إذا تمت عليها حركات</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">وحدة الشراء الافتراضية</label>
                    <select className="w-full border border-slate-300 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500">
                      <option>كرتونة</option>
                      <option>قطعة</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">وحدة البيع الافتراضية</label>
                    <select className="w-full border border-slate-300 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500">
                      <option>قطعة</option>
                      <option>كرتونة</option>
                    </select>
                  </div>
                </div>

                <div className="border border-slate-200 rounded-xl overflow-hidden mt-6">
                  <div className="bg-slate-50 p-3 border-b border-slate-200 flex justify-between items-center">
                    <h3 className="font-bold text-slate-700">معاملات التحويل (الوحدات الكبرى)</h3>
                  </div>
                  <div className="p-4 space-y-4">
                    <div className="flex items-center gap-4 bg-blue-50 p-3 rounded-lg border border-blue-100">
                      <span className="font-bold text-blue-800 w-24">مثال توضيحي:</span>
                      <span className="text-blue-700 text-sm">1 [كرتونة] = 12 [قطعة]</span>
                    </div>
                    
                    <div className="flex items-center gap-3">
                       <span className="font-medium text-slate-600">1</span>
                       <select className="border border-slate-300 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500 w-40">
                         <option>كرتونة</option>
                       </select>
                       <span className="font-medium text-slate-600">=</span>
                       <input type="number" defaultValue="12" className="border border-slate-300 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500 w-24 text-center" />
                       <span className="font-medium text-slate-600">قطعة (الوحدة الأساسية)</span>
                       <button className="mr-auto p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"><Trash2 className="w-4 h-4" /></button>
                    </div>

                    <button className="flex items-center gap-2 text-[#0d6efd] font-medium text-sm hover:bg-blue-50 px-3 py-2 rounded-lg transition-colors">
                      <Plus className="w-4 h-4" /> إضافة وحدة تحويل أخرى
                    </button>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'pricing' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl">
                <div className="space-y-5">
                  <h3 className="font-bold text-slate-800 border-b border-slate-100 pb-2">التكلفة</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">تكلفة الشراء (آخر تكلفة)</label>
                      <div className="relative">
                        <input type="number" className="w-full border border-slate-300 rounded-lg pl-3 pr-8 py-2 outline-none focus:ring-2 focus:ring-blue-500" dir="ltr" />
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">{currencyCode}</span>
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">متوسط التكلفة</label>
                      <div className="relative">
                        <input type="number" disabled className="w-full border border-slate-200 rounded-lg pl-3 pr-8 py-2 bg-slate-50 text-slate-500 outline-none" dir="ltr" defaultValue="0" />
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">{currencyCode}</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="pt-4">
                    <label className="block text-sm font-medium text-slate-700 mb-1">نسبة الربح المستهدفة (%)</label>
                    <input type="number" className="w-full border border-slate-300 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500" dir="ltr" placeholder="مثال: 20" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">الضريبة المطبقة</label>
                    <select className="w-full border border-slate-300 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500">
                      <option>ضريبة القيمة المضافة - 15%</option>
                      <option>معفى (صفر)</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-5">
                  <h3 className="font-bold text-slate-800 border-b border-slate-100 pb-2">أسعار البيع <span className="text-xs font-normal text-slate-400 mr-2">(شاملة الضريبة أينما انطبق)</span></h3>
                  
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <label className="w-24 text-sm font-medium text-slate-700">سعر البيع 1</label>
                      <input type="number" className="flex-1 border border-slate-300 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500" dir="ltr" />
                    </div>
                    <div className="flex items-center gap-3">
                      <label className="w-24 text-sm font-medium text-slate-700">سعر البيع 2</label>
                      <input type="number" className="flex-1 border border-slate-300 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500" dir="ltr" />
                    </div>
                    <div className="flex items-center gap-3">
                      <label className="w-24 text-sm font-medium text-slate-700">سعر البيع 3</label>
                      <input type="number" className="flex-1 border border-slate-300 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500" dir="ltr" />
                    </div>
                    <div className="flex items-center gap-3 pt-3 border-t border-slate-100">
                      <label className="w-24 text-sm font-bold text-red-600">أقل سعر بيع</label>
                      <input type="number" className="flex-1 border border-red-300 bg-red-50 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-red-500" placeholder="الحد الأدنى للسعر" dir="ltr" />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'inventory' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl">
                 <div className="space-y-5">
                  <h3 className="font-bold text-slate-800 border-b border-slate-100 pb-2">ضوابط التخزين والطلب</h3>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">الحد الأدنى للمخزون</label>
                    <input type="number" className="w-full border border-slate-300 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">الحد الأقصى للمخزون</label>
                    <input type="number" className="w-full border border-slate-300 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">حد إعادة الطلب</label>
                    <input 
                      type="number" 
                      value={reorderLimit}
                      onChange={(e) => setReorderLimit(Number(e.target.value) || 0)}
                      className="w-full border border-slate-300 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-amber-500 bg-amber-50" 
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">مدة التوريد المتوقعة (بالأيام)</label>
                    <input type="number" className="w-full border border-slate-300 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500" />
                  </div>
                 </div>

                 <div className="space-y-5">
                  <h3 className="font-bold text-slate-800 border-b border-slate-100 pb-2">الأبعاد والوزن الشحني</h3>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">الوزن الكلي</label>
                    <div className="flex gap-2">
                      <input type="number" className="flex-1 border border-slate-300 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500" />
                      <select className="w-24 border border-slate-300 rounded-lg px-2 outline-none bg-slate-50"><option>كجم</option><option>جرام</option></select>
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">الطول (سم)</label>
                      <input type="number" className="w-full border border-slate-300 rounded-lg px-3 py-2 outline-none" />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">العرض (سم)</label>
                      <input type="number" className="w-full border border-slate-300 rounded-lg px-3 py-2 outline-none" />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">الارتفاع (سم)</label>
                      <input type="number" className="w-full border border-slate-300 rounded-lg px-3 py-2 outline-none" />
                    </div>
                  </div>
                 </div>
              </div>
            )}

            {activeTab === 'suppliers' && (
              <div className="max-w-4xl space-y-6">
                <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                  <h3 className="font-bold text-slate-800">قائمة الموردين المعتمدين</h3>
                  <button className="text-sm bg-blue-50 text-[#0d6efd] font-medium px-3 py-1.5 rounded-lg hover:bg-blue-100 transition flex items-center gap-2">
                    <Plus className="w-4 h-4" /> إضافة مورد
                  </button>
                </div>
                <div className="border border-slate-200 rounded-xl overflow-hidden">
                  <table className="w-full text-sm text-right">
                    <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
                      <tr>
                        <th className="px-4 py-3">المورد</th>
                        <th className="px-4 py-3">كود المورد للصنف</th>
                        <th className="px-4 py-3">آخر سعر شراء</th>
                        <th className="px-4 py-3 w-16 text-center">إجراءات</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      <tr className="hover:bg-slate-50">
                        <td className="px-4 py-3">
                          <select className="w-full border border-slate-300 rounded px-2 py-1 outline-none text-sm"><option>الشركة العربية للتجارة</option></select>
                        </td>
                        <td className="px-4 py-3">
                          <input type="text" defaultValue="SUP-991" className="w-full border border-slate-300 rounded px-2 py-1 outline-none text-sm" />
                        </td>
                        <td className="px-4 py-3">
                          <input type="number" defaultValue="2500" className="w-full border border-slate-300 rounded px-2 py-1 outline-none text-sm" dir="ltr" />
                        </td>
                        <td className="px-4 py-3 text-center">
                          <button className="p-1.5 text-slate-400 hover:text-red-500 rounded"><Trash2 className="w-4 h-4" /></button>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeTab === 'locations' && (
              <div className="max-w-4xl space-y-6">
                <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                  <h3 className="font-bold text-slate-800">مواقع تخزين هذا الصنف</h3>
                </div>

                {/* List of currently assigned locations */}
                {locations.length === 0 ? (
                  <div className="text-center py-8 bg-slate-50 border border-dashed border-slate-200 rounded-xl text-slate-400 text-sm">
                    لا توجد مواقع تخزين مرتبطة بهذا الصنف حالياً. يرجى استخدام الشبكة الرسومية أدناه لربطه بموقع.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {locations.map((loc, idx) => {
                      const storeName = stores.find(s => s.id === loc.storeId)?.name || 'مستودع غير معروف';
                      return (
                        <div key={idx} className="flex items-center justify-between p-3 border border-blue-100 bg-blue-50/30 rounded-xl">
                          <div className="text-right">
                            <span className="font-bold text-xs text-blue-900 block">{storeName}</span>
                            <span className="text-[11px] font-medium text-blue-700 block mt-0.5">
                              قطاع {loc.zone} &bull; الرف {loc.shelf} &bull; موقع {loc.bin}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setLocations(prev => prev.filter((_, i) => i !== idx));
                            }}
                            className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                            title="إلغاء الربط"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Interactive Visual Map Section */}
                <div className="border border-slate-200 rounded-xl overflow-hidden mt-6 bg-white shadow-sm">
                  <div className="bg-slate-50 p-4 border-b border-slate-200 flex flex-col sm:flex-row justify-between sm:items-center gap-3">
                    <div>
                      <h4 className="font-bold text-slate-800 text-sm">مخطط تحديد المواقع الرسومي</h4>
                      <p className="text-xs text-slate-400">اختر المستودع والمنطقة، ثم انقر على الصناديق الفارغة لربطها بالصنف</p>
                    </div>
                    
                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        value={activeStoreId}
                        onChange={(e) => setActiveStoreId(e.target.value)}
                        className="px-3 py-1.5 bg-white border border-slate-300 rounded-lg outline-none text-xs font-bold text-slate-700"
                      >
                        {stores.map(s => (
                          <option key={s.id} value={s.id}>{s.name}</option>
                        ))}
                      </select>

                      <div className="flex bg-slate-200 p-0.5 rounded-lg border border-slate-300">
                        {['A', 'B', 'C', 'D'].map(z => (
                          <button
                            key={z}
                            type="button"
                            onClick={() => setActiveZone(z)}
                            className={cn(
                              "px-2.5 py-1 rounded text-[10px] font-bold transition-all",
                              activeZone === z
                                ? "bg-white text-blue-700 shadow-sm"
                                : "text-slate-500 hover:text-slate-800"
                            )}
                          >
                            قطاع {z}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="p-4 space-y-4">
                    {/* Color indicators */}
                    <div className="flex flex-wrap gap-4 text-xs font-medium border-b border-slate-100 pb-3">
                      <div className="flex items-center gap-1.5">
                        <span className="w-3.5 h-3.5 rounded border border-blue-300 bg-blue-50"></span>
                        <span className="text-slate-600">هذا الصنف (محدد)</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="w-3.5 h-3.5 rounded border border-slate-200 bg-slate-100"></span>
                        <span className="text-slate-400">صنف آخر (غير متاح)</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="w-3.5 h-3.5 rounded border-2 border-dashed border-slate-300"></span>
                        <span className="text-slate-500">موقع فارغ (متاح للربط)</span>
                      </div>
                    </div>

                    {/* Shelf units */}
                    <div className="space-y-4">
                      {[1, 2, 3, 4].map(shelfNum => (
                        <div key={shelfNum} className="relative bg-slate-50/30 p-3 rounded-lg border border-slate-100">
                          <span className="absolute top-1.5 right-3 text-[10px] font-bold text-slate-500">الرف {shelfNum}</span>
                          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3 mt-5">
                            {[1, 2, 3, 4, 5, 6].map(binNum => {
                              // Is linked to this item?
                              const isLinkedToThis = locations.some(loc =>
                                loc.storeId === activeStoreId &&
                                loc.zone === activeZone &&
                                loc.shelf === String(shelfNum) &&
                                loc.bin === String(binNum)
                              );

                              // Is occupied by another item?
                              const otherItem = items.find(itm =>
                                itm.id !== editId &&
                                itm.locations?.some(loc =>
                                  loc.storeId === activeStoreId &&
                                  loc.zone === activeZone &&
                                  loc.shelf === String(shelfNum) &&
                                  loc.bin === String(binNum)
                                )
                              );

                              return (
                                <button
                                  key={binNum}
                                  type="button"
                                  disabled={!!otherItem}
                                  onClick={() => {
                                    if (isLinkedToThis) {
                                      setLocations(prev => prev.filter(loc =>
                                        !(loc.storeId === activeStoreId &&
                                          loc.zone === activeZone &&
                                          loc.shelf === String(shelfNum) &&
                                          loc.bin === String(binNum))
                                      ));
                                    } else {
                                      setLocations(prev => [...prev, {
                                        storeId: activeStoreId,
                                        zone: activeZone,
                                        shelf: String(shelfNum),
                                        bin: String(binNum)
                                      }]);
                                    }
                                  }}
                                  className={cn(
                                    "p-2.5 rounded-lg border transition-all flex flex-col justify-between items-center text-center h-20 text-xs",
                                    isLinkedToThis
                                      ? "bg-blue-50 border-blue-400 text-blue-700 font-bold"
                                      : otherItem
                                        ? "bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed"
                                        : "border-2 border-dashed border-slate-300 hover:border-blue-400 hover:bg-blue-50/20 text-slate-500"
                                  )}
                                >
                                  <span className="text-[10px] text-slate-400 font-mono">{activeZone}-R{shelfNum}-B{binNum}</span>
                                  {isLinkedToThis ? (
                                    <span className="text-[10px] text-blue-800 mt-1">محدد للربط</span>
                                  ) : otherItem ? (
                                    <span className="text-[9px] text-slate-400 line-clamp-1 mt-1 font-semibold" title={otherItem.name}>
                                      {otherItem.name}
                                    </span>
                                  ) : (
                                    <span className="text-[9px] text-slate-400 mt-1">اضغط للربط</span>
                                  )}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'accounting' && (
              <div className="max-w-3xl space-y-5">
                <h3 className="font-bold text-slate-800 border-b border-slate-100 pb-2">ربط الحسابات</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">حساب المخزون</label>
                    <select className="w-full border border-slate-300 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500 font-medium">
                      <option>114001 - مخزون البضاعة الجاهزة</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">حساب المبيعات</label>
                    <select className="w-full border border-slate-300 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500 font-medium">
                      <option>411001 - مبيعات البضاعة الجاهزة</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">حساب تكلفة البضاعة المباعة (COGS)</label>
                    <select className="w-full border border-slate-300 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500 font-medium">
                      <option>511001 - تكلفة مبيعات البضاعة</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">حساب المشتريات / الموردين</label>
                    <select className="w-full border border-slate-300 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500 font-medium">
                      <option>211001 - دائنون تجاريون</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'serial' && (
              <div className="max-w-3xl space-y-6">
                 <div className="bg-blue-50/50 border border-blue-100 p-4 rounded-xl mb-6">
                   <h3 className="font-bold text-blue-800 mb-1">تتبع السيريال والباتش</h3>
                   <p className="text-sm text-blue-600">لتفعيل هذه الخيارات، يرجى التأكد من تحديدها في قسم "نوع الصنف" أولاً.</p>
                 </div>
                 
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                   <div className="space-y-4">
                     <h4 className="font-semibold text-slate-700 border-b border-slate-100 pb-2">إعدادات السيريال نمبر</h4>
                     <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">نظام توليد السيريال</label>
                      <select className="w-full border border-slate-300 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500">
                        <option>يدوي (عند الاستلام)</option>
                        <option>تلقائي (تسلسلي)</option>
                      </select>
                     </div>
                     <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">بادئة السيريال التلقائي</label>
                      <input type="text" placeholder="مثال: SN-" className="w-full border border-slate-300 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500" dir="ltr" />
                     </div>
                   </div>

                   <div className="space-y-4">
                     <h4 className="font-semibold text-slate-700 border-b border-slate-100 pb-2">إعدادات تواريخ الصلاحية (Batch)</h4>
                     <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">مدة الصلاحية الافتراضية (بالأيام)</label>
                      <input type="number" className="w-full border border-slate-300 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500" />
                     </div>
                     <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">تنبيه قبل الانتهاء بـ (أيام)</label>
                      <input type="number" defaultValue="30" className="w-full border border-slate-300 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-amber-500" />
                     </div>
                   </div>
                 </div>
              </div>
            )}

            {activeTab === 'attachments' && (
              <div className="max-w-3xl space-y-6">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">إضافة مرفقات (صور، PDF، كتالوجات)</label>
                  <div className="border-2 border-dashed border-slate-300 rounded-xl p-12 flex flex-col items-center justify-center text-slate-500 bg-slate-50 hover:bg-slate-100 hover:border-blue-400 cursor-pointer transition-colors group">
                    <Upload className="h-12 w-12 mb-3 text-slate-300 group-hover:text-blue-500 transition-colors" />
                    <span className="text-base font-medium">اسحب الملفات هنا أو اضغط للاستعراض</span>
                    <span className="text-sm text-slate-400 mt-1">يُسمح برفع ملفات PDF, JPG, PNG حتى 10 ميجابايت للملف الواحد</span>
                  </div>
                </div>

                {/* Simulated file list */}
                <div className="space-y-2">
                  <div className="p-3 border border-slate-200 rounded-lg flex justify-between items-center bg-white shadow-sm">
                    <div className="flex items-center gap-3">
                      <FileText className="w-5 h-5 text-red-500" />
                      <div>
                        <p className="text-sm font-medium text-slate-700">دليل_المستخدم.pdf</p>
                        <p className="text-xs text-slate-400">2.4 MB</p>
                      </div>
                    </div>
                    <button className="text-slate-400 hover:text-red-500 p-1"><Trash2 className="w-4 h-4" /></button>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'notes' && (
              <div className="max-w-4xl space-y-4">
                <label className="block text-sm font-medium text-slate-700 mb-1">ملاحظات إضافية على الصنف (للاستخدام الداخلي)</label>
                <textarea rows={10} placeholder="اكتب أية ملاحظات تفصيلية أو تعليمات خاصة بهذا الصنف..." className="w-full border border-slate-300 rounded-xl p-4 outline-none focus:ring-2 focus:ring-blue-500 resize-y min-h-[200px]"></textarea>
              </div>
            )}

          </div>
        </div>
      </div>
    </div>
  );
}

function IconForTab({ tab, className }: { tab: string, className?: string }) {
  const Icon = tabs.find(t => t.id === tab)?.icon || Box;
  return <Icon className={className} />;
}
