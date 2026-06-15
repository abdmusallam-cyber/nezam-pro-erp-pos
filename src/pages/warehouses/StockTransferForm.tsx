import React, { useState, useMemo } from 'react';
import { Save, X, ArrowRightLeft, Plus, Trash2, Calendar, FileText, ChevronRight } from 'lucide-react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { useErp } from '../../contexts/ErpContext';

export function StockTransferForm() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const editId = searchParams.get('edit');
  
  const { 
    transfers, 
    stores, 
    items: itemsList, 
    addTransfer, 
    editTransfer,
    getStockForStore
  } = useErp();

  // Load existing if editing
  const existingTransfer = useMemo(() => {
    if (!editId) return null;
    return transfers.find(t => t.id === editId || t.code === editId);
  }, [editId, transfers]);

  const [code] = useState(existingTransfer ? existingTransfer.code : 'TRF-24-0' + (transfers.length + 15));
  const [date, setDate] = useState(existingTransfer ? existingTransfer.date : new Date().toISOString().split('T')[0]);
  const [fromStoreId, setFromStoreId] = useState(existingTransfer ? existingTransfer.fromStoreId : stores[0]?.id || '1');
  const [toStoreId, setToStoreId] = useState(existingTransfer ? existingTransfer.toStoreId : stores[1]?.id || '2');
  const [transferItems, setTransferItems] = useState<Array<{ itemId: string; qty: number; unit: string; notes: string }>>(() => {
    if (existingTransfer && existingTransfer.items) {
      return existingTransfer.items.map(it => ({
        itemId: it.itemId,
        qty: it.qty,
        unit: it.unit,
        notes: it.notes || ''
      }));
    }
    // Default to one row
    return [
      { itemId: itemsList[0]?.id || '1', qty: 5, unit: itemsList[0]?.unit || 'قطعة', notes: '' }
    ];
  });
  const [notes, setNotes] = useState(existingTransfer?.notes || '');

  // Get available stock in fromStore for any selected item
  const getAvailableStock = (itemId: string) => {
    const balances = getStockForStore(fromStoreId);
    const match = balances.find(b => b.id === itemId);
    return match ? match.availableInStore : 0;
  };

  const handleAddItem = () => {
    if (itemsList.length === 0) return;
    setTransferItems([
      ...transferItems,
      { itemId: itemsList[0].id, qty: 1, unit: itemsList[0].unit, notes: '' }
    ]);
  };

  const handleRemoveItem = (index: number) => {
    if (transferItems.length <= 1) {
      alert('يجب أن يحتوي أمر التحويل على صنف واحد على الأقل.');
      return;
    }
    setTransferItems(transferItems.filter((_, i) => i !== index));
  };

  const handleUpdateItem = (index: number, key: string, value: any) => {
    setTransferItems(transferItems.map((item, i) => {
      if (i === index) {
        const update = { ...item, [key]: value };
        // If itemId changed, update the unit automatically too
        if (key === 'itemId') {
          const match = itemsList.find(it => it.id === value);
          if (match) {
            update.unit = match.unit;
          }
        }
        return update;
      }
      return item;
    }));
  };

  const handleSave = (status: 'Draft' | 'Posted') => {
    if (fromStoreId === toStoreId) {
      alert('خطأ: لا يمكن تحويل البضاعة إلى نفس مخزن المصدر.');
      return;
    }

    if (transferItems.some(it => Number(it.qty) <= 0)) {
      alert('الرجاء التأكد من إدخال كمية صحيحة أكبر من صفر لجميع الأصناف.');
      return;
    }

    // Check inventory availability if being posted
    if (status === 'Posted') {
      for (const it of transferItems) {
        const available = getAvailableStock(it.itemId);
        if (available < it.qty) {
          const matchedItem = itemsList.find(x => x.id === it.itemId);
          alert(`لا يوجد رصيد كافي للصنف "${matchedItem?.name || ''}". الكمية المتاحة هي ${available} والكمية المطلوبة للتحويل هي ${it.qty}`);
          return;
        }
      }
    }

    const payload = {
      code,
      date,
      fromStoreId,
      toStoreId,
      status,
      items: transferItems,
      notes,
    };

    if (existingTransfer) {
      editTransfer(existingTransfer.id, payload);
    } else {
      addTransfer(payload);
    }

    navigate('/warehouses/transfer');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            {existingTransfer ? `تعديل تحويل مخزني: ${existingTransfer.code}` : 'إنشاء تحويل بضاعة'}
          </h1>
          <div className="flex items-center gap-2 mt-2 text-sm text-slate-500">
            <span>المخازن</span> / <span>تحويل بضاعة</span> / <span>{existingTransfer ? 'تعديل وثيقة' : 'وثيقة جديدة'}</span>
          </div>
        </div>
        <div className="flex flex-wrap gap-2 text-right">
          <button onClick={() => navigate('/warehouses/transfer')} className="bg-white border border-slate-300 text-slate-700 px-4 py-2 rounded-lg font-medium hover:bg-slate-50 transition flex items-center gap-2">
            <X className="w-4 h-4" /> إلغاء
          </button>
          <button 
            onClick={() => handleSave('Draft')} 
            className="bg-slate-800 text-white px-4 py-2 rounded-lg font-medium hover:bg-slate-700 transition shadow-sm"
          >
            حفظ كمسودة
          </button>
          <button 
            onClick={() => handleSave('Posted')} 
            className="bg-emerald-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-emerald-700 transition shadow-sm flex items-center gap-2"
          >
            <Save className="w-4 h-4" /> اعتماد وترحيل (Post)
          </button>
        </div>
      </div>

      {/* Main Metadata */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-6 animate-fade-in">
        <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-2">
          <FileText className="w-5 h-5 text-[#0d6efd]" />
          بيانات مستند التحويل
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">رقم التحويل (تلقائي)</label>
            <input type="text" value={code} disabled className="w-full border border-slate-200 rounded-lg px-3 py-2 outline-none bg-slate-50 text-slate-500 font-mono" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">تاريخ التحويل <span className="text-red-500">*</span></label>
            <div className="relative">
              <Calendar className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input 
                type="date" 
                value={date} 
                onChange={(e) => setDate(e.target.value)}
                className="w-full border border-slate-300 rounded-lg pr-9 pl-3 py-2 outline-none focus:ring-2 focus:ring-blue-500" 
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">من مخزن (المصدر) <span className="text-red-500">*</span></label>
            <select 
              value={fromStoreId}
              onChange={(e) => setFromStoreId(e.target.value)}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500 font-medium text-blue-800 bg-blue-50/50"
            >
              {stores.map(store => (
                <option key={store.id} value={store.id}>{store.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">إلى مخزن (المستلم) <span className="text-red-500">*</span></label>
            <select 
              value={toStoreId}
              onChange={(e) => setToStoreId(e.target.value)}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-emerald-500 font-medium text-emerald-800 bg-emerald-50/50"
            >
              {stores.map(store => (
                <option key={store.id} value={store.id}>{store.name}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Items Section */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-4">
        <div className="flex justify-between items-center border-b border-slate-100 pb-2">
          <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
            <ArrowRightLeft className="w-5 h-5 text-[#0d6efd]" />
            الأصناف المقررة للتحويل
          </h2>
          <button 
            onClick={handleAddItem}
            className="bg-blue-50 text-[#0d6efd] font-semibold px-4 py-1.5 rounded-lg text-sm hover:bg-blue-100 transition flex items-center gap-2"
          >
            <Plus className="w-4 h-4" /> إضافة صنف
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-right whitespace-nowrap">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
              <tr>
                <th className="px-4 py-3 w-12 text-center">#</th>
                <th className="px-4 py-3 min-w-[250px]">الصنف</th>
                <th className="px-4 py-3 w-32">الوحدة الدفترية</th>
                <th className="px-4 py-3 w-32 text-center text-emerald-600 bg-emerald-50/20">رصيد المصدر المتاح</th>
                <th className="px-4 py-3 w-32">الكمية المراد نقلها</th>
                <th className="px-4 py-3">سبب التحويل / ملاحظات</th>
                <th className="px-4 py-3 w-16 text-center">إجراء</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {transferItems.map((item, index) => {
                const availableStock = getAvailableStock(item.itemId);
                return (
                  <tr key={index} className="hover:bg-slate-50">
                    <td className="px-4 py-3 text-center text-slate-400 font-medium">{index + 1}</td>
                    <td className="px-4 py-3">
                      <select 
                        value={item.itemId}
                        onChange={(e) => handleUpdateItem(index, 'itemId', e.target.value)}
                        className="w-full border border-slate-300 rounded px-2 py-1.5 outline-none focus:ring-2 focus:ring-blue-500 font-medium"
                      >
                        {itemsList.map(it => (
                          <option key={it.id} value={it.id}>{it.name} ({it.code})</option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3 text-slate-600 font-medium">
                      {item.unit}
                    </td>
                    <td className="px-4 py-3 text-center font-bold text-emerald-700 bg-emerald-50/40">
                      {availableStock}
                    </td>
                    <td className="px-4 py-3">
                      <input 
                        type="number" 
                        value={item.qty} 
                        onChange={(e) => handleUpdateItem(index, 'qty', Number(e.target.value))}
                        className="w-full border border-slate-300 rounded px-2 py-1.5 outline-none focus:ring-2 focus:ring-blue-500 font-bold text-center" 
                        dir="ltr" 
                      />
                    </td>
                    <td className="px-4 py-3">
                      <input 
                        type="text" 
                        placeholder="أدخل ملاحظات النقل..." 
                        value={item.notes}
                        onChange={(e) => handleUpdateItem(index, 'notes', e.target.value)}
                        className="w-full border border-slate-300 rounded px-2 py-1.5 outline-none focus:ring-2 focus:ring-blue-500" 
                      />
                    </td>
                    <td className="px-4 py-3 text-center">
                      <button 
                        onClick={() => handleRemoveItem(index)}
                        className="p-1.5 text-slate-400 hover:text-red-500 rounded bg-white hover:bg-red-50"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* General summary note */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
        <label className="block text-sm font-medium text-slate-700 mb-2">ملاحظات عامة على وثيقة التحويل</label>
        <textarea 
          rows={3} 
          value={notes} 
          onChange={(e) => setNotes(e.target.value)} 
          className="w-full border border-slate-300 rounded-lg p-3 outline-none focus:ring-2 focus:ring-blue-500" 
          placeholder="ملاحظات توضيحية أو إشارة إلى مستندات خارجية..."
        ></textarea>
      </div>
    </div>
  );
}
