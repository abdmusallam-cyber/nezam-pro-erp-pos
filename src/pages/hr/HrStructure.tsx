import React, { useState } from 'react';
import { useHr } from '../../contexts/HrContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { 
  Building, 
  GitPullRequest, 
  Grid, 
  Briefcase, 
  Plus, 
  Edit2, 
  Users, 
  User, 
  X 
} from 'lucide-react';

export function HrStructure() {
  const { lang, dir } = useLanguage();
  const { 
    employees, 
    branches, 
    departments, 
    sections, 
    positions,
    currentRole,
    addBranch, 
    editBranch, 
    addDepartment, 
    editDepartment, 
    addSection, 
    editSection, 
    addPosition, 
    editPosition 
  } = useHr();

  const [activeTab, setActiveTab] = useState<'branches' | 'departments' | 'sections' | 'positions'>('branches');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalType, setModalType] = useState<'branch' | 'department' | 'section' | 'position'>('branch');
  const [isEditMode, setIsEditMode] = useState(false);
  const [editId, setEditId] = useState('');

  // Form states
  const [branchForm, setBranchForm] = useState({ name: '', code: '', status: 'active' as 'active' | 'inactive' });
  const [deptForm, setDeptForm] = useState({ name: '', branchId: 'BR-1', managerId: '', status: 'active' as 'active' | 'inactive' });
  const [secForm, setSecForm] = useState({ name: '', departmentId: 'DEPT-1', managerId: '', status: 'active' as 'active' | 'inactive' });
  const [posForm, setPosForm] = useState({ title: '', basicSalaryRange: '3500 - 6000', status: 'active' as 'active' | 'inactive' });

  // Permissions check
  const isAuthorized = currentRole === 'admin' || currentRole === 'hr_manager';

  // Helper counters
  const getEmpCountForBranch = (bId: string) => employees.filter(e => e.branchId === bId).length;
  const getEmpCountForDept = (dId: string) => employees.filter(e => e.departmentId === dId).length;
  const getEmpCountForSec = (sId: string) => employees.filter(e => e.sectionId === sId).length;
  const getEmpCountForPos = (pId: string) => employees.filter(e => e.positionId === pId).length;

  const handleOpenAdd = () => {
    setIsEditMode(false);
    if (activeTab === 'branches') {
      setBranchForm({ name: '', code: '', status: 'active' });
      setModalType('branch');
    } else if (activeTab === 'departments') {
      setDeptForm({ name: '', branchId: branches[0]?.id || '', managerId: '', status: 'active' });
      setModalType('department');
    } else if (activeTab === 'sections') {
      setSecForm({ name: '', departmentId: departments[0]?.id || '', managerId: '', status: 'active' });
      setModalType('section');
    } else if (activeTab === 'positions') {
      setPosForm({ title: '', basicSalaryRange: '4000 - 8000', status: 'active' });
      setModalType('position');
    }
    setIsModalOpen(true);
  };

  const handleOpenEdit = (type: typeof modalType, item: any) => {
    setIsEditMode(true);
    setEditId(item.id);
    setModalType(type);
    
    if (type === 'branch') {
      setBranchForm({ name: item.name, code: item.code, status: item.status });
    } else if (type === 'department') {
      setDeptForm({ name: item.name, branchId: item.branchId, managerId: item.managerId, status: item.status });
    } else if (type === 'section') {
      setSecForm({ name: item.name, departmentId: item.departmentId, managerId: item.managerId, status: item.status });
    } else if (type === 'position') {
      setPosForm({ title: item.title, basicSalaryRange: item.basicSalaryRange, status: item.status });
    }
    setIsModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (modalType === 'branch') {
      if (isEditMode) editBranch(editId, branchForm);
      else addBranch(branchForm);
    } else if (modalType === 'department') {
      if (isEditMode) editDepartment(editId, deptForm);
      else addDepartment(deptForm);
    } else if (modalType === 'section') {
      if (isEditMode) editSection(editId, secForm);
      else addSection(secForm);
    } else if (modalType === 'position') {
      if (isEditMode) editPosition(editId, posForm);
      else addPosition(posForm);
    }
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">الهيكل التنظيمي للمنشأة</h1>
          <p className="text-sm text-slate-400 mt-1">تحديد الفروع، الإدارات، الأقسام، والمسميات الوظيفية وتعيين الهياكل القيادية.</p>
        </div>
        {isAuthorized && (
          <button 
            onClick={handleOpenAdd}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-lg font-bold text-sm transition-colors shadow-sm cursor-pointer"
          >
            <Plus className="h-4.5 w-4.5" />
            إضافة سجل جديد
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="border-b border-slate-200 flex gap-2">
        <TabButton active={activeTab === 'branches'} onClick={() => setActiveTab('branches')} icon={Building} label="الفروع" />
        <TabButton active={activeTab === 'departments'} onClick={() => setActiveTab('departments')} icon={GitPullRequest} label="الإدارات" />
        <TabButton active={activeTab === 'sections'} onClick={() => setActiveTab('sections')} icon={Grid} label="الأقسام الفرعية" />
        <TabButton active={activeTab === 'positions'} onClick={() => setActiveTab('positions')} icon={Briefcase} label="الوظائف والمسميات" />
      </div>

      {/* Tab Contents */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        {activeTab === 'branches' && (
          <table className="w-full text-sm text-right text-slate-500">
            <thead className="text-xs text-slate-500 uppercase bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-6 py-4 font-semibold text-slate-700">كود الفرع</th>
                <th className="px-6 py-4 font-semibold text-slate-700">اسم الفرع</th>
                <th className="px-6 py-4 font-semibold text-slate-700">عدد الموظفين</th>
                <th className="px-6 py-4 font-semibold text-slate-700">الحالة</th>
                {isAuthorized && <th className="px-6 py-4 font-semibold text-slate-700 text-center">تعديل</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-xs">
              {branches.map(b => (
                <tr key={b.id} className="hover:bg-slate-50">
                  <td className="px-6 py-4 font-bold text-blue-600">{b.code}</td>
                  <td className="px-6 py-4 font-semibold text-slate-800">{b.name}</td>
                  <td className="px-6 py-4 font-bold text-slate-600 flex items-center gap-1.5"><Users className="h-4 w-4 text-slate-400" /> {getEmpCountForBranch(b.id)} موظف</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-0.5 rounded-full font-bold text-[9px] ${b.status === 'active' ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'}`}>{b.status === 'active' ? 'نشط' : 'غير نشط'}</span>
                  </td>
                  {isAuthorized && (
                    <td className="px-6 py-4 text-center">
                      <button onClick={() => handleOpenEdit('branch', b)} className="p-1 text-slate-400 hover:text-blue-600"><Edit2 className="h-4 w-4" /></button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {activeTab === 'departments' && (
          <table className="w-full text-sm text-right text-slate-500">
            <thead className="text-xs text-slate-500 uppercase bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-6 py-4 font-semibold text-slate-700">الفرع</th>
                <th className="px-6 py-4 font-semibold text-slate-700">اسم الإدارة</th>
                <th className="px-6 py-4 font-semibold text-slate-700">المدير المسؤول</th>
                <th className="px-6 py-4 font-semibold text-slate-700">عدد الموظفين</th>
                <th className="px-6 py-4 font-semibold text-slate-700">الحالة</th>
                {isAuthorized && <th className="px-6 py-4 font-semibold text-slate-700 text-center">تعديل</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-xs">
              {departments.map(d => {
                const bName = branches.find(b => b.id === d.branchId)?.name || 'غير محدد';
                const mName = employees.find(e => e.id === d.managerId)?.name || 'لا يوجد مدير معين';
                return (
                  <tr key={d.id} className="hover:bg-slate-50">
                    <td className="px-6 py-4 text-slate-500 font-semibold">{bName}</td>
                    <td className="px-6 py-4 font-semibold text-slate-800">{d.name}</td>
                    <td className="px-6 py-4 text-slate-700 flex items-center gap-1.5"><User className="h-4 w-4 text-slate-400" /> {mName}</td>
                    <td className="px-6 py-4 font-bold text-slate-600"><Users className="h-4 w-4 text-slate-400 inline mr-1" /> {getEmpCountForDept(d.id)} موظف</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-0.5 rounded-full font-bold text-[9px] ${d.status === 'active' ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'}`}>{d.status === 'active' ? 'نشط' : 'غير نشط'}</span>
                    </td>
                    {isAuthorized && (
                      <td className="px-6 py-4 text-center">
                        <button onClick={() => handleOpenEdit('department', d)} className="p-1 text-slate-400 hover:text-blue-600"><Edit2 className="h-4 w-4" /></button>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}

        {activeTab === 'sections' && (
          <table className="w-full text-sm text-right text-slate-500">
            <thead className="text-xs text-slate-500 uppercase bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-6 py-4 font-semibold text-slate-700">الإدارة الرئيسية</th>
                <th className="px-6 py-4 font-semibold text-slate-700">اسم القسم</th>
                <th className="px-6 py-4 font-semibold text-slate-700">رئيس القسم</th>
                <th className="px-6 py-4 font-semibold text-slate-700">عدد الموظفين</th>
                <th className="px-6 py-4 font-semibold text-slate-700">الحالة</th>
                {isAuthorized && <th className="px-6 py-4 font-semibold text-slate-700 text-center">تعديل</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-xs">
              {sections.map(s => {
                const dName = departments.find(d => d.id === s.departmentId)?.name || 'غير محدد';
                const mName = employees.find(e => e.id === s.managerId)?.name || 'لا يوجد رئيس معين';
                return (
                  <tr key={s.id} className="hover:bg-slate-50">
                    <td className="px-6 py-4 text-slate-500 font-semibold">{dName}</td>
                    <td className="px-6 py-4 font-semibold text-slate-800">{s.name}</td>
                    <td className="px-6 py-4 text-slate-700 flex items-center gap-1.5"><User className="h-4 w-4 text-slate-400" /> {mName}</td>
                    <td className="px-6 py-4 font-bold text-slate-600"><Users className="h-4 w-4 text-slate-400 inline mr-1" /> {getEmpCountForSec(s.id)} موظف</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-0.5 rounded-full font-bold text-[9px] ${s.status === 'active' ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'}`}>{s.status === 'active' ? 'نشط' : 'غير نشط'}</span>
                    </td>
                    {isAuthorized && (
                      <td className="px-6 py-4 text-center">
                        <button onClick={() => handleOpenEdit('section', s)} className="p-1 text-slate-400 hover:text-blue-600"><Edit2 className="h-4 w-4" /></button>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}

        {activeTab === 'positions' && (
          <table className="w-full text-sm text-right text-slate-500">
            <thead className="text-xs text-slate-500 uppercase bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-6 py-4 font-semibold text-slate-700">المسمى الوظيفي</th>
                <th className="px-6 py-4 font-semibold text-slate-700">نطاق الراتب الأساسي</th>
                <th className="px-6 py-4 font-semibold text-slate-700">إجمالي شاغلي الوظيفة</th>
                <th className="px-6 py-4 font-semibold text-slate-700">الحالة</th>
                {isAuthorized && <th className="px-6 py-4 font-semibold text-slate-700 text-center">تعديل</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-xs">
              {positions.map(p => (
                <tr key={p.id} className="hover:bg-slate-50">
                  <td className="px-6 py-4 font-semibold text-slate-800">{p.title}</td>
                  <td className="px-6 py-4 font-mono font-semibold text-slate-500">{p.basicSalaryRange} ريال</td>
                  <td className="px-6 py-4 font-bold text-slate-600"><Users className="h-4 w-4 text-slate-400 inline mr-1" /> {getEmpCountForPos(p.id)} موظف</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-0.5 rounded-full font-bold text-[9px] ${p.status === 'active' ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'}`}>{p.status === 'active' ? 'نشط' : 'غير نشط'}</span>
                  </td>
                  {isAuthorized && (
                    <td className="px-6 py-4 text-center">
                      <button onClick={() => handleOpenEdit('position', p)} className="p-1 text-slate-400 hover:text-blue-600"><Edit2 className="h-4 w-4" /></button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Add / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm" dir={dir}>
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden flex flex-col">
            <div className="flex justify-between items-center p-5 border-b border-slate-200 bg-slate-50/50">
              <h3 className="font-bold text-base text-slate-800">
                {isEditMode ? 'تعديل السجل الحالي' : 'إضافة سجل هيكلي جديد'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-5 space-y-4 text-slate-700 text-xs">
              {modalType === 'branch' && (
                <>
                  <div>
                    <label className="block font-bold text-slate-600 mb-1">اسم الفرع *</label>
                    <input 
                      type="text" 
                      required
                      value={branchForm.name}
                      onChange={(e) => setBranchForm({...branchForm, name: e.target.value})}
                      className="w-full bg-white border border-slate-300 rounded-lg py-2 px-3 text-xs outline-none focus:ring-2 focus:ring-blue-500/30"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-600 mb-1">رمز الفرع (الكود) *</label>
                    <input 
                      type="text" 
                      required
                      value={branchForm.code}
                      onChange={(e) => setBranchForm({...branchForm, code: e.target.value})}
                      className="w-full bg-white border border-slate-300 rounded-lg py-2 px-3 text-xs outline-none focus:ring-2 focus:ring-blue-500/30 font-mono"
                      placeholder="BR-XXX"
                    />
                  </div>
                </>
              )}

              {modalType === 'department' && (
                <>
                  <div>
                    <label className="block font-bold text-slate-600 mb-1">اسم الإدارة *</label>
                    <input 
                      type="text" 
                      required
                      value={deptForm.name}
                      onChange={(e) => setDeptForm({...deptForm, name: e.target.value})}
                      className="w-full bg-white border border-slate-300 rounded-lg py-2 px-3 text-xs outline-none focus:ring-2 focus:ring-blue-500/30"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-600 mb-1">الفرع التابع له</label>
                    <select 
                      value={deptForm.branchId}
                      onChange={(e) => setDeptForm({...deptForm, branchId: e.target.value})}
                      className="w-full bg-white border border-slate-300 rounded-lg py-2 px-3 text-xs outline-none focus:ring-2 focus:ring-blue-500/30 font-bold"
                    >
                      {branches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold text-slate-600 mb-1">المدير المسؤول</label>
                    <select 
                      value={deptForm.managerId}
                      onChange={(e) => setDeptForm({...deptForm, managerId: e.target.value})}
                      className="w-full bg-white border border-slate-300 rounded-lg py-2 px-3 text-xs outline-none focus:ring-2 focus:ring-blue-500/30 font-bold"
                    >
                      <option value="">اختر مديراً للمكتب</option>
                      {employees.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
                    </select>
                  </div>
                </>
              )}

              {modalType === 'section' && (
                <>
                  <div>
                    <label className="block font-bold text-slate-600 mb-1">اسم القسم الفرعي *</label>
                    <input 
                      type="text" 
                      required
                      value={secForm.name}
                      onChange={(e) => setSecForm({...secForm, name: e.target.value})}
                      className="w-full bg-white border border-slate-300 rounded-lg py-2 px-3 text-xs outline-none focus:ring-2 focus:ring-blue-500/30"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-600 mb-1">الإدارة الرئيسية</label>
                    <select 
                      value={secForm.departmentId}
                      onChange={(e) => setSecForm({...secForm, departmentId: e.target.value})}
                      className="w-full bg-white border border-slate-300 rounded-lg py-2 px-3 text-xs outline-none focus:ring-2 focus:ring-blue-500/30 font-bold"
                    >
                      {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold text-slate-600 mb-1">رئيس القسم</label>
                    <select 
                      value={secForm.managerId}
                      onChange={(e) => setSecForm({...secForm, managerId: e.target.value})}
                      className="w-full bg-white border border-slate-300 rounded-lg py-2 px-3 text-xs outline-none focus:ring-2 focus:ring-blue-500/30 font-bold"
                    >
                      <option value="">اختر رئيساً للقسم</option>
                      {employees.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
                    </select>
                  </div>
                </>
              )}

              {modalType === 'position' && (
                <>
                  <div>
                    <label className="block font-bold text-slate-600 mb-1">المسمى الوظيفي *</label>
                    <input 
                      type="text" 
                      required
                      value={posForm.title}
                      onChange={(e) => setPosForm({...posForm, title: e.target.value})}
                      className="w-full bg-white border border-slate-300 rounded-lg py-2 px-3 text-xs outline-none focus:ring-2 focus:ring-blue-500/30"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-600 mb-1">نطاق الراتب الأساسي (نصي)</label>
                    <input 
                      type="text" 
                      required
                      value={posForm.basicSalaryRange}
                      onChange={(e) => setPosForm({...posForm, basicSalaryRange: e.target.value})}
                      className="w-full bg-white border border-slate-300 rounded-lg py-2 px-3 text-xs outline-none focus:ring-2 focus:ring-blue-500/30 font-mono"
                      placeholder="3500 - 6000"
                    />
                  </div>
                </>
              )}

              <div>
                <label className="block font-bold text-slate-600 mb-1">الحالة</label>
                <select 
                  value={
                    modalType === 'branch' ? branchForm.status :
                    modalType === 'department' ? deptForm.status :
                    modalType === 'section' ? secForm.status : posForm.status
                  }
                  onChange={(e) => {
                    const statusVal = e.target.value as 'active' | 'inactive';
                    if (modalType === 'branch') setBranchForm({...branchForm, status: statusVal});
                    else if (modalType === 'department') setDeptForm({...deptForm, status: statusVal});
                    else if (modalType === 'section') setSecForm({...secForm, status: statusVal});
                    else if (modalType === 'position') setPosForm({...posForm, status: statusVal});
                  }}
                  className="w-full bg-white border border-slate-300 rounded-lg py-2 px-3 text-xs outline-none focus:ring-2 focus:ring-blue-500/30 font-bold"
                >
                  <option value="active">نشط بالدوام</option>
                  <option value="inactive">غير نشط</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t">
                <button 
                  type="button" 
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 font-bold bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg cursor-pointer"
                >
                  إلغاء
                </button>
                <button 
                  type="submit"
                  className="px-4 py-2 font-bold bg-blue-600 hover:bg-blue-700 text-white rounded-lg cursor-pointer"
                >
                  حفظ
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function TabButton({ active, onClick, icon: Icon, label }: any) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-2 px-4 py-3.5 text-xs font-bold transition-all border-b-2 outline-none cursor-pointer ${
        active 
          ? 'border-blue-600 text-blue-600 bg-blue-50/10' 
          : 'border-transparent text-slate-400 hover:text-slate-600'
      }`}
    >
      <Icon className="h-4.5 w-4.5" />
      {label}
    </button>
  );
}
