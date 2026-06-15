import React, { useState, useMemo } from 'react';
import { Save, X, Building2, MapPin, Users, Mail, Phone, Info, ChevronRight } from 'lucide-react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { useErp } from '../../contexts/ErpContext';

export function StoreForm() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const editId = searchParams.get('edit');
  const { addStore, editStore, stores } = useErp();

  // Load existing if editing
  const existingStore = useMemo(() => {
    if (!editId) return null;
    return stores.find(s => s.id === editId || s.code === editId);
  }, [editId, stores]);

  const [storeType, setStoreType] = useState(existingStore ? existingStore.type : 'رئيسي');
  const [name, setName] = useState(existingStore ? existingStore.name : '');
  const [code] = useState(existingStore ? existingStore.code : 'STR-00' + (stores.length + 15));
  const [status, setStatus] = useState(existingStore ? existingStore.status : 'نشط');
  const [manager, setManager] = useState(existingStore ? existingStore.manager : '');
  const [phone, setPhone] = useState(existingStore ? existingStore.phone : '');
  const [email, setEmail] = useState(existingStore ? existingStore.email : '');
  const [address, setAddress] = useState(existingStore ? existingStore.address : '');

  const handleSave = () => {
    if (!name.trim()) {
      alert('الرجاء إدخال اسم المخزن');
      return;
    }

    const payload = {
      code,
      name,
      type: storeType,
      manager,
      phone,
      email,
      address,
      status,
      notes: '',
    };

    if (existingStore) {
      editStore(existingStore.id, payload);
    } else {
      addStore(payload);
    }

    navigate('/warehouses/stores');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            {existingStore ? `تعديل مخزن: ${existingStore.name}` : 'إضافة مخزن جديد'}
          </h1>
          <div className="flex items-center gap-2 mt-2 text-sm text-slate-500">
            <span>المخازن</span> / <span>المخازن</span> / <span>{existingStore ? 'تعديل' : 'إضافة جديد'}</span>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => navigate('/warehouses/stores')} className="bg-white border border-slate-300 text-slate-700 px-4 py-2 rounded-lg font-medium hover:bg-slate-50 transition flex items-center gap-2">
            <X className="w-4 h-4" /> إلغاء
          </button>
          <button 
            onClick={handleSave} 
            className="bg-[#0d6efd] text-white px-6 py-2 rounded-lg font-medium hover:bg-blue-700 transition shadow-sm flex items-center gap-2"
          >
            <Save className="w-4 h-4" /> حفظ المخزن
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2 border-b border-slate-100 pb-2">
              <Info className="w-5 h-5 text-[#0d6efd]" />
              البيانات الأساسية
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">كود المخزن (يولد تلقائياً)</label>
                <input type="text" value={code} disabled className="w-full border border-slate-200 rounded-lg px-3 py-2 outline-none bg-slate-50 text-slate-500 font-mono" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">اسم المخزن <span className="text-red-500">*</span></label>
                <input 
                  type="text" 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500" 
                  placeholder="مثال: مستودع المعادي"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">حالة المخزن</label>
                <select 
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-emerald-500 bg-emerald-50 font-bold text-emerald-700"
                >
                  <option value="نشط">نشط</option>
                  <option value="موقوف" className="text-red-600 font-bold">موقوف</option>
                </select>
              </div>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2 border-b border-slate-100 pb-2">
              <Building2 className="w-5 h-5 text-[#0d6efd]" />
              نوع وارتباط المخزن
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">نوع المخزن</label>
                <div className="flex gap-4">
                  <label className="flex items-center gap-2">
                    <input type="radio" name="storeType" value="رئيسي" checked={storeType === 'رئيسي'} onChange={(e) => setStoreType(e.target.value)} className="w-4 h-4 text-blue-600 focus:ring-blue-500 border-gray-300" />
                    <span className="font-medium text-slate-700">الرئيسي</span>
                  </label>
                  <label className="flex items-center gap-2">
                    <input type="radio" name="storeType" value="فرعي" checked={storeType === 'فرعي'} onChange={(e) => setStoreType(e.target.value)} className="w-4 h-4 text-blue-600 focus:ring-blue-500 border-gray-300" />
                    <span className="font-medium text-slate-700">فرعي</span>
                  </label>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2 border-b border-slate-100 pb-2">
              <Users className="w-5 h-5 text-[#0d6efd]" />
              بيانات التواصل
            </h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">مدير/مسؤول المخزن</label>
                <div className="relative">
                  <Users className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <input 
                    type="text" 
                    value={manager}
                    onChange={(e) => setManager(e.target.value)}
                    className="w-full border border-slate-300 rounded-lg pr-9 pl-3 py-2 outline-none focus:ring-2 focus:ring-blue-500" 
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">رقم الهاتف</label>
                <div className="relative">
                  <Phone className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <input 
                    type="text" 
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full border border-slate-300 rounded-lg pr-9 pl-3 py-2 outline-none focus:ring-2 focus:ring-blue-500 text-right" 
                    dir="ltr" 
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">البريد الإلكتروني</label>
                <div className="relative">
                  <Mail className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <input 
                    type="email" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full border border-slate-300 rounded-lg pr-9 pl-3 py-2 outline-none focus:ring-2 focus:ring-blue-500 text-right" 
                    dir="ltr" 
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">العنوان التفصيلي</label>
                <div className="relative">
                  <MapPin className="absolute right-3 top-3 h-4 w-4 text-slate-400" />
                  <textarea 
                    rows={3} 
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full border border-slate-300 rounded-lg pr-9 pl-3 py-2 outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                  ></textarea>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
