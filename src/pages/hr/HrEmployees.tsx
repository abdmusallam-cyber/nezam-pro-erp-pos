import React, { useState } from 'react';
import { useHr, Employee } from '../../contexts/HrContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { cn } from '../../lib/utils';
import { 
  Plus, 
  Search, 
  User, 
  Edit2, 
  Trash2, 
  Archive, 
  Printer, 
  Upload, 
  FileText, 
  X, 
  Phone, 
  Mail, 
  MapPin, 
  CreditCard, 
  Calendar,
  Layers,
  Award
} from 'lucide-react';

export function HrEmployees() {
  const { lang, dir } = useLanguage();
  const { 
    employees, 
    branches, 
    departments, 
    positions, 
    currentRole,
    addEmployee, 
    editEmployee, 
    deleteEmployee, 
    archiveEmployee,
    addDocument,
    deleteDocument
  } = useHr();

  const [searchTerm, setSearchTerm] = useState('');
  const [filterBranch, setFilterBranch] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');

  // Modal States
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [selectedEmp, setSelectedEmp] = useState<Employee | null>(null);
  const [newDocName, setNewDocName] = useState('');

  // Form States
  const [formData, setFormData] = useState({
    name: '',
    nationalId: '',
    birthDate: '',
    gender: 'male' as 'male' | 'female',
    socialStatus: 'أعزب',
    phone: '',
    email: '',
    address: '',
    hireDate: new Date().toISOString().split('T')[0],
    branchId: 'BR-1',
    departmentId: 'DEPT-1',
    sectionId: '',
    positionId: 'POS-5',
    managerId: '',
    contractType: 'limited' as 'limited' | 'unlimited',
    contractStartDate: new Date().toISOString().split('T')[0],
    contractEndDate: '',
    basicSalary: 3500,
    allowances: 500,
    incentives: 0,
    insurance: 350,
    status: 'active' as Employee['status']
  });

  const [isEditMode, setIsEditMode] = useState(false);
  const [editId, setEditId] = useState('');

  // 1. Role-based view logic
  // Admin & HR Manager see all. Branch Manager sees only their branch. Employee sees ONLY themselves.
  let filteredEmployees = employees;
  
  if (currentRole === 'employee') {
    // Simulate current logged in employee as EMP-0002 for demonstration
    filteredEmployees = employees.filter(e => e.id === 'EMP-0002');
  } else if (currentRole === 'branch_manager') {
    // Assume branch manager is in BR-1
    filteredEmployees = employees.filter(e => e.branchId === 'BR-1');
  }

  // Apply filters
  filteredEmployees = filteredEmployees.filter(emp => {
    const matchesSearch = emp.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          emp.employeeCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          emp.nationalId.includes(searchTerm);
    const matchesBranch = filterBranch === 'all' || emp.branchId === filterBranch;
    const matchesStatus = filterStatus === 'all' || emp.status === filterStatus;
    
    return matchesSearch && matchesBranch && matchesStatus;
  });

  // Permission Checks
  const canEdit = currentRole === 'admin' || currentRole === 'hr_manager' || currentRole === 'payroll_officer';
  const canAdd = currentRole === 'admin' || currentRole === 'hr_manager';
  const canDelete = currentRole === 'admin';
  const canViewSalary = currentRole !== 'employee'; // Employee cannot see others, can see theirs on profile details.

  const handleOpenAdd = () => {
    setFormData({
      name: '',
      nationalId: '',
      birthDate: '1995-01-01',
      gender: 'male',
      socialStatus: 'أعزب',
      phone: '',
      email: '',
      address: '',
      hireDate: new Date().toISOString().split('T')[0],
      branchId: branches[0]?.id || 'BR-1',
      departmentId: departments[0]?.id || 'DEPT-1',
      sectionId: '',
      positionId: positions[0]?.id || 'POS-5',
      managerId: '',
      contractType: 'limited',
      contractStartDate: new Date().toISOString().split('T')[0],
      contractEndDate: '',
      basicSalary: 4000,
      allowances: 1000,
      incentives: 0,
      insurance: 400,
      status: 'active'
    });
    setIsEditMode(false);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (emp: Employee) => {
    setFormData({
      name: emp.name,
      nationalId: emp.nationalId,
      birthDate: emp.birthDate,
      gender: emp.gender,
      socialStatus: emp.socialStatus,
      phone: emp.phone,
      email: emp.email,
      address: emp.address,
      hireDate: emp.hireDate,
      branchId: emp.branchId,
      departmentId: emp.departmentId,
      sectionId: emp.sectionId || '',
      positionId: emp.positionId,
      managerId: emp.managerId || '',
      contractType: emp.contractType,
      contractStartDate: emp.contractStartDate,
      contractEndDate: emp.contractEndDate || '',
      basicSalary: emp.basicSalary,
      allowances: emp.allowances,
      incentives: emp.incentives,
      insurance: emp.insurance,
      status: emp.status
    });
    setEditId(emp.id);
    setIsEditMode(true);
    setIsFormOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.nationalId) {
      alert('يرجى ملء الحقول الإلزامية الاسم والرقم القومي!');
      return;
    }

    if (isEditMode) {
      editEmployee(editId, formData);
    } else {
      addEmployee(formData);
    }
    setIsFormOpen(false);
  };

  const handlePrint = (emp: Employee) => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const bName = branches.find(b => b.id === emp.branchId)?.name || '';
    const dName = departments.find(d => d.id === emp.departmentId)?.name || '';
    const pTitle = positions.find(p => p.id === emp.positionId)?.title || '';

    printWindow.document.write(`
      <html dir="rtl" lang="ar">
      <head>
        <title>ملف موظف - ${emp.name}</title>
        <style>
          body { font-family: 'Cairo', Tahoma, Arial, sans-serif; padding: 20px; color: #333; }
          .header { text-align: center; border-bottom: 3px double #333; padding-bottom: 15px; margin-bottom: 20px; }
          .title { font-size: 24px; font-weight: bold; margin: 0; color: #1e3a8a; }
          .meta { font-size: 14px; color: #666; margin-top: 5px; }
          .section { margin-bottom: 20px; }
          .section-title { font-size: 18px; font-weight: bold; border-bottom: 2px solid #1e3a8a; padding-bottom: 5px; margin-bottom: 10px; color: #1e3a8a; }
          .grid { display: grid; grid-template-cols: 1fr 1fr; gap: 10px; }
          .grid-3 { display: grid; grid-template-cols: 1fr 1fr 1fr; gap: 10px; }
          .field { font-size: 14px; margin-bottom: 5px; }
          .label { font-weight: bold; color: #475569; }
          .value { color: #0f172a; }
          .footer { text-align: center; font-size: 10px; color: #999; margin-top: 50px; border-top: 1px solid #ddd; padding-top: 10px; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1 class="title">نظام نظام ERP - بطاقة الموظف التعريفية</h1>
          <div class="meta">كود الموظف: ${emp.employeeCode} | تاريخ الطباعة: ${new Date().toLocaleDateString('ar-SA')}</div>
        </div>
        <div class="section">
          <div class="section-title">البيانات الشخصية والاتصال</div>
          <div class="grid">
            <div class="field"><span class="label">الاسم بالكامل: </span><span class="value">${emp.name}</span></div>
            <div class="field"><span class="label">الرقم القومي / الإقامة: </span><span class="value">${emp.nationalId}</span></div>
            <div class="field"><span class="label">تاريخ الميلاد: </span><span class="value">${emp.birthDate}</span></div>
            <div class="field"><span class="label">الجنس: </span><span class="value">${emp.gender === 'male' ? 'ذكر' : 'أنثى'}</span></div>
            <div class="field"><span class="label">الحالة الاجتماعية: </span><span class="value">${emp.socialStatus}</span></div>
            <div class="field"><span class="label">رقم الهاتف: </span><span class="value">${emp.phone}</span></div>
            <div class="field"><span class="label">البريد الإلكتروني: </span><span class="value">${emp.email}</span></div>
            <div class="field"><span class="label">العنوان الوطني: </span><span class="value">${emp.address}</span></div>
          </div>
        </div>
        <div class="section">
          <div class="section-title">المعلومات الوظيفية</div>
          <div class="grid">
            <div class="field"><span class="label">تاريخ التعيين: </span><span class="value">${emp.hireDate}</span></div>
            <div class="field"><span class="label">الفرع التابع له: </span><span class="value">${bName}</span></div>
            <div class="field"><span class="label">الإدارة / القسم: </span><span class="value">${dName}</span></div>
            <div class="field"><span class="label">الوظيفة / المسمى: </span><span class="value">${pTitle}</span></div>
            <div class="field"><span class="label">نوع العقد: </span><span class="value">${emp.contractType === 'limited' ? 'محدد المدة' : 'غير محدد المدة'}</span></div>
            <div class="field"><span class="label">تاريخ بداية العقد: </span><span class="value">${emp.contractStartDate}</span></div>
            <div class="field"><span class="label">تاريخ انتهاء العقد: </span><span class="value">${emp.contractEndDate || 'مستمر'}</span></div>
            <div class="field"><span class="label">الحالة الحالية: </span><span class="value">${
              emp.status === 'active' ? 'نشط بالدوام' :
              emp.status === 'leave' ? 'في إجازة' :
              emp.status === 'suspended' ? 'موقوف مؤقتاً' : 'مستقيل'
            }</span></div>
          </div>
        </div>
        <div class="section">
          <div class="section-title">التفاصيل المالية والراتب</div>
          <div class="grid-3">
            <div class="field"><span class="label">الراتب الأساسي: </span><span class="value">${emp.basicSalary.toLocaleString()} ر.س</span></div>
            <div class="field"><span class="label">البدلات الثابتة: </span><span class="value">${emp.allowances.toLocaleString()} ر.س</span></div>
            <div class="field"><span class="label">الحوافز الشهرية: </span><span class="value">${emp.incentives.toLocaleString()} ر.س</span></div>
            <div class="field"><span class="label">التأمينات الاجتماعية: </span><span class="value">${emp.insurance.toLocaleString()} ر.س</span></div>
            <div class="field"><span class="label">الرصيد المالي المتبقي للإجازات: </span><span class="value">${emp.leaveBalance} يوم</span></div>
          </div>
        </div>
        <div class="footer">
          نظام نِظام ERP للمؤسسات والأعمال التجارية والشريك التقني المعتمد.
        </div>
        <script>window.print();</script>
      </body>
      </html>
    `);
    printWindow.document.close();
  };

  const handleUploadDoc = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDocName || !selectedEmp) return;
    addDocument(selectedEmp.id, newDocName, '#');
    setNewDocName('');
    // Refresh select employee
    const updated = employees.find(e => e.id === selectedEmp.id);
    if (updated) setSelectedEmp(updated);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">إدارة الموظفين والملفات الشخصية</h1>
          <p className="text-sm text-slate-400 mt-1">عرض وتحديث بيانات الموظفين وعقودهم ورفع مستنداتهم الوظيفية المعززة.</p>
        </div>
        {canAdd && (
          <button 
            onClick={handleOpenAdd}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-lg font-bold text-sm transition-colors shadow-sm cursor-pointer"
          >
            <Plus className="h-4.5 w-4.5" />
            إضافة موظف جديد
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row gap-4 justify-between items-center bg-slate-50/20">
        <div className="relative w-full md:w-80">
          <Search className={cn("absolute top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400", dir === 'rtl' ? 'right-3' : 'left-3')} />
          <input 
            type="text" 
            placeholder="البحث بالاسم، كود الموظف، الهوية..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className={cn(
              "w-full bg-white border border-slate-300 rounded-lg py-2 text-xs outline-none focus:ring-2 focus:ring-blue-500/30 transition-shadow",
              dir === 'rtl' ? 'pl-3 pr-9' : 'pl-9 pr-3'
            )}
          />
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          <select 
            value={filterBranch} 
            onChange={(e) => setFilterBranch(e.target.value)}
            className="bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs font-bold text-slate-600 focus:ring-2 focus:ring-blue-500/30 outline-none cursor-pointer"
          >
            <option value="all">كل الفروع</option>
            {branches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
          </select>

          <select 
            value={filterStatus} 
            onChange={(e) => setFilterStatus(e.target.value)}
            className="bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs font-bold text-slate-600 focus:ring-2 focus:ring-blue-500/30 outline-none cursor-pointer"
          >
            <option value="all">كل الحالات الإدارية</option>
            <option value="active">نشط بالدوام</option>
            <option value="leave">في إجازة</option>
            <option value="suspended">موقوف مؤقتاً</option>
            <option value="resigned">مستقيل / مؤرشف</option>
          </select>
        </div>
      </div>

      {/* Employees Grid/List */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-right text-slate-500">
            <thead className="text-xs text-slate-500 uppercase bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-6 py-4 font-semibold text-slate-700 text-right whitespace-nowrap">الموظف والكود</th>
                <th className="px-6 py-4 font-semibold text-slate-700 text-right whitespace-nowrap">الوظيفة والفرع</th>
                <th className="px-6 py-4 font-semibold text-slate-700 text-right whitespace-nowrap">البريد والهاتف</th>
                {canViewSalary && <th className="px-6 py-4 font-semibold text-slate-700 text-right whitespace-nowrap">الراتب الأساسي</th>}
                <th className="px-6 py-4 font-semibold text-slate-700 text-right whitespace-nowrap">تاريخ التعيين</th>
                <th className="px-6 py-4 font-semibold text-slate-700 text-right whitespace-nowrap">الحالة</th>
                <th className="px-6 py-4 font-semibold text-slate-700 text-center whitespace-nowrap">الإجراءات والخيارات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-xs">
              {filteredEmployees.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-10 text-center text-slate-400 font-medium">لا يوجد موظفون مطابقون لشروط البحث.</td>
                </tr>
              ) : (
                filteredEmployees.map((emp) => {
                  const bName = branches.find(b => b.id === emp.branchId)?.name || 'مجهول';
                  const dName = departments.find(d => d.id === emp.departmentId)?.name || 'مجهول';
                  const pTitle = positions.find(p => p.id === emp.positionId)?.title || 'مجهول';

                  return (
                    <tr key={emp.id} className="bg-white hover:bg-slate-50/60 transition-colors">
                      <td className="px-6 py-4 font-medium text-slate-800 whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-blue-50 text-blue-700 font-extrabold flex items-center justify-center border border-blue-100 text-xs uppercase shadow-sm">
                            {emp.name.slice(0, 2)}
                          </div>
                          <div>
                            <p className="font-bold text-slate-800">{emp.name}</p>
                            <p className="text-slate-400 text-[10px] font-mono mt-0.5">{emp.employeeCode}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <p className="font-semibold text-slate-800">{pTitle}</p>
                        <p className="text-slate-400 text-[10px] mt-0.5">{bName} - {dName}</p>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <p className="text-slate-800 flex items-center gap-1 font-mono text-[11px]"><Phone className="h-3 w-3 text-slate-400" /> {emp.phone}</p>
                        <p className="text-slate-400 flex items-center gap-1 font-mono text-[10px] mt-0.5"><Mail className="h-3 w-3 text-slate-400" /> {emp.email}</p>
                      </td>
                      {canViewSalary && (
                        <td className="px-6 py-4 font-bold text-slate-800 whitespace-nowrap">
                          {(emp.basicSalary + emp.allowances).toLocaleString()} ر.س
                        </td>
                      )}
                      <td className="px-6 py-4 text-slate-400 font-mono whitespace-nowrap">{emp.hireDate}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-0.5 rounded-full font-bold text-[9px] ${
                          emp.status === 'active' ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/20' :
                          emp.status === 'leave' ? 'bg-amber-50 text-amber-700 ring-1 ring-amber-600/20' :
                          emp.status === 'suspended' ? 'bg-red-50 text-red-700 ring-1 ring-red-600/20' :
                          'bg-slate-50 text-slate-600 ring-1 ring-slate-600/10'
                        }`}>
                          {emp.status === 'active' ? 'نشط بالدوام' :
                           emp.status === 'leave' ? 'في إجازة' :
                           emp.status === 'suspended' ? 'موقوف مؤقتاً' : 'مستقيل'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <button 
                            onClick={() => { setSelectedEmp(emp); setIsProfileOpen(true); }}
                            className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-colors"
                            title="الملف الوظيفي ومرفقات المستندات"
                          >
                            <User className="h-4 w-4" />
                          </button>
                          {canEdit && (
                            <button 
                              onClick={() => handleOpenEdit(emp)}
                              className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-colors"
                              title="تعديل البيانات"
                            >
                              <Edit2 className="h-4 w-4" />
                            </button>
                          )}
                          <button 
                            onClick={() => handlePrint(emp)}
                            className="p-1.5 text-slate-400 hover:text-teal-600 hover:bg-teal-50 rounded-md transition-colors"
                            title="طباعة بطاقة الموظف التعريفية"
                          >
                            <Printer className="h-4 w-4" />
                          </button>
                          {canEdit && emp.status !== 'resigned' && (
                            <button 
                              onClick={() => { if(confirm('هل تريد أرشفة الموظف وتعديل حالته لمستقيل؟')) archiveEmployee(emp.id); }}
                              className="p-1.5 text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded-md transition-colors"
                              title="أرشفة وتصنيف مستقيل"
                            >
                              <Archive className="h-4 w-4" />
                            </button>
                          )}
                          {canDelete && (
                            <button 
                              onClick={() => deleteEmployee(emp.id)}
                              className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
                              title="حذف نهائي للموظف"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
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

      {/* Employee Add/Edit Modal */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm" dir={dir}>
          <div className="bg-white rounded-xl shadow-xl w-full max-w-3xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="flex justify-between items-center p-5 border-b border-slate-200 bg-slate-50/50">
              <h3 className="font-bold text-base text-slate-800">{isEditMode ? 'تعديل بيانات الموظف' : 'إضافة موظف جديد للمنشأة'}</h3>
              <button onClick={() => setIsFormOpen(false)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                <X className="h-5 w-5" />
              </button>
            </div>
            
            <form onSubmit={handleSave} className="p-6 overflow-y-auto space-y-6 text-slate-700 text-xs">
              
              {/* Personal Section */}
              <div>
                <h4 className="font-bold text-slate-800 border-b pb-2 mb-4 flex items-center gap-2"><User className="h-4 w-4 text-blue-600" /> أولاً: البيانات الشخصية والاتصال</h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block font-bold text-slate-600 mb-1">الاسم بالكامل (عربي) *</label>
                    <input 
                      type="text" 
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                      className="w-full bg-white border border-slate-300 rounded-lg py-2 px-3 text-xs outline-none focus:ring-2 focus:ring-blue-500/30"
                      placeholder="أحمد محمد سعيد"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-600 mb-1">الرقم القومي / الإقامة *</label>
                    <input 
                      type="text" 
                      required
                      maxLength={10}
                      value={formData.nationalId}
                      onChange={(e) => setFormData({...formData, nationalId: e.target.value})}
                      className="w-full bg-white border border-slate-300 rounded-lg py-2 px-3 text-xs outline-none focus:ring-2 focus:ring-blue-500/30 font-mono"
                      placeholder="10XXXXXXXX"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-600 mb-1">تاريخ الميلاد</label>
                    <input 
                      type="date" 
                      value={formData.birthDate}
                      onChange={(e) => setFormData({...formData, birthDate: e.target.value})}
                      className="w-full bg-white border border-slate-300 rounded-lg py-2 px-3 text-xs outline-none focus:ring-2 focus:ring-blue-500/30 font-mono"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-600 mb-1">الجنس</label>
                    <select 
                      value={formData.gender}
                      onChange={(e) => setFormData({...formData, gender: e.target.value as 'male' | 'female'})}
                      className="w-full bg-white border border-slate-300 rounded-lg py-2 px-3 text-xs outline-none focus:ring-2 focus:ring-blue-500/30 font-bold"
                    >
                      <option value="male">ذكر</option>
                      <option value="female">أنثى</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold text-slate-600 mb-1">الحالة الاجتماعية</label>
                    <select 
                      value={formData.socialStatus}
                      onChange={(e) => setFormData({...formData, socialStatus: e.target.value})}
                      className="w-full bg-white border border-slate-300 rounded-lg py-2 px-3 text-xs outline-none focus:ring-2 focus:ring-blue-500/30 font-bold"
                    >
                      <option value="أعزب">أعزب</option>
                      <option value="متزوج">متزوج</option>
                      <option value="مطلق">مطلق</option>
                      <option value="أرمل">أرمل</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold text-slate-600 mb-1">رقم الهاتف</label>
                    <input 
                      type="text" 
                      value={formData.phone}
                      onChange={(e) => setFormData({...formData, phone: e.target.value})}
                      className="w-full bg-white border border-slate-300 rounded-lg py-2 px-3 text-xs outline-none focus:ring-2 focus:ring-blue-500/30 font-mono"
                      placeholder="05XXXXXXXX"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block font-bold text-slate-600 mb-1">البريد الإلكتروني</label>
                    <input 
                      type="email" 
                      value={formData.email}
                      onChange={(e) => setFormData({...formData, email: e.target.value})}
                      className="w-full bg-white border border-slate-300 rounded-lg py-2 px-3 text-xs outline-none focus:ring-2 focus:ring-blue-500/30 font-mono"
                      placeholder="employee@system.com"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-600 mb-1">العنوان الوطني</label>
                    <input 
                      type="text" 
                      value={formData.address}
                      onChange={(e) => setFormData({...formData, address: e.target.value})}
                      className="w-full bg-white border border-slate-300 rounded-lg py-2 px-3 text-xs outline-none focus:ring-2 focus:ring-blue-500/30"
                      placeholder="الشارع، الحي، المدينة"
                    />
                  </div>
                </div>
              </div>

              {/* Job Info Section */}
              <div>
                <h4 className="font-bold text-slate-800 border-b pb-2 mb-4 flex items-center gap-2"><Layers className="h-4 w-4 text-amber-500" /> ثانياً: الهيكل الوظيفي والعقود</h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block font-bold text-slate-600 mb-1">الفرع التابع له</label>
                    <select 
                      value={formData.branchId}
                      onChange={(e) => setFormData({...formData, branchId: e.target.value})}
                      className="w-full bg-white border border-slate-300 rounded-lg py-2 px-3 text-xs outline-none focus:ring-2 focus:ring-blue-500/30 font-bold"
                    >
                      {branches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold text-slate-600 mb-1">الإدارة / القسم</label>
                    <select 
                      value={formData.departmentId}
                      onChange={(e) => setFormData({...formData, departmentId: e.target.value})}
                      className="w-full bg-white border border-slate-300 rounded-lg py-2 px-3 text-xs outline-none focus:ring-2 focus:ring-blue-500/30 font-bold"
                    >
                      {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold text-slate-600 mb-1">الوظيفة / المسمى الوظيفي</label>
                    <select 
                      value={formData.positionId}
                      onChange={(e) => setFormData({...formData, positionId: e.target.value})}
                      className="w-full bg-white border border-slate-300 rounded-lg py-2 px-3 text-xs outline-none focus:ring-2 focus:ring-blue-500/30 font-bold"
                    >
                      {positions.map(p => <option key={p.id} value={p.id}>{p.title}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold text-slate-600 mb-1">المدير المباشر</label>
                    <select 
                      value={formData.managerId}
                      onChange={(e) => setFormData({...formData, managerId: e.target.value})}
                      className="w-full bg-white border border-slate-300 rounded-lg py-2 px-3 text-xs outline-none focus:ring-2 focus:ring-blue-500/30 font-bold"
                    >
                      <option value="">لا يوجد مدير مباشر</option>
                      {employees.filter(e => e.id !== editId).map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold text-slate-600 mb-1">تاريخ التعيين</label>
                    <input 
                      type="date" 
                      value={formData.hireDate}
                      onChange={(e) => setFormData({...formData, hireDate: e.target.value})}
                      className="w-full bg-white border border-slate-300 rounded-lg py-2 px-3 text-xs outline-none focus:ring-2 focus:ring-blue-500/30 font-mono"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-600 mb-1">نوع العقد</label>
                    <select 
                      value={formData.contractType}
                      onChange={(e) => setFormData({...formData, contractType: e.target.value as 'limited' | 'unlimited'})}
                      className="w-full bg-white border border-slate-300 rounded-lg py-2 px-3 text-xs outline-none focus:ring-2 focus:ring-blue-500/30 font-bold"
                    >
                      <option value="limited">محدد المدة</option>
                      <option value="unlimited">غير محدد المدة</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold text-slate-600 mb-1">تاريخ بداية العقد</label>
                    <input 
                      type="date" 
                      value={formData.contractStartDate}
                      onChange={(e) => setFormData({...formData, contractStartDate: e.target.value})}
                      className="w-full bg-white border border-slate-300 rounded-lg py-2 px-3 text-xs outline-none focus:ring-2 focus:ring-blue-500/30 font-mono"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-600 mb-1">تاريخ انتهاء العقد</label>
                    <input 
                      type="date" 
                      disabled={formData.contractType === 'unlimited'}
                      value={formData.contractEndDate}
                      onChange={(e) => setFormData({...formData, contractEndDate: e.target.value})}
                      className="w-full bg-white border border-slate-300 rounded-lg py-2 px-3 text-xs outline-none focus:ring-2 focus:ring-blue-500/30 font-mono disabled:bg-slate-50 disabled:opacity-50"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-600 mb-1">الحالة الإدارية</label>
                    <select 
                      value={formData.status}
                      onChange={(e) => setFormData({...formData, status: e.target.value as Employee['status']})}
                      className="w-full bg-white border border-slate-300 rounded-lg py-2 px-3 text-xs outline-none focus:ring-2 focus:ring-blue-500/30 font-bold"
                    >
                      <option value="active">نشط بالدوام</option>
                      <option value="leave">في إجازة</option>
                      <option value="suspended">موقوف مؤقتاً</option>
                      <option value="resigned">مستقيل</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Financial Section */}
              <div>
                <h4 className="font-bold text-slate-800 border-b pb-2 mb-4 flex items-center gap-2"><Award className="h-4 w-4 text-emerald-500" /> ثالثاً: البيانات المالية والرواتب</h4>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                  <div>
                    <label className="block font-bold text-slate-600 mb-1">الراتب الأساسي (ريال) *</label>
                    <input 
                      type="number" 
                      required
                      value={formData.basicSalary}
                      onChange={(e) => setFormData({...formData, basicSalary: Number(e.target.value)})}
                      className="w-full bg-white border border-slate-300 rounded-lg py-2 px-3 text-xs outline-none focus:ring-2 focus:ring-blue-500/30 font-bold"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-600 mb-1">البدلات الثابتة (سكن/مواصلات)</label>
                    <input 
                      type="number" 
                      value={formData.allowances}
                      onChange={(e) => setFormData({...formData, allowances: Number(e.target.value)})}
                      className="w-full bg-white border border-slate-300 rounded-lg py-2 px-3 text-xs outline-none focus:ring-2 focus:ring-blue-500/30 font-bold"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-600 mb-1">حوافز شهرية أخرى</label>
                    <input 
                      type="number" 
                      value={formData.incentives}
                      onChange={(e) => setFormData({...formData, incentives: Number(e.target.value)})}
                      className="w-full bg-white border border-slate-300 rounded-lg py-2 px-3 text-xs outline-none focus:ring-2 focus:ring-blue-500/30 font-bold"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-600 mb-1">حصة التأمينات الاجتماعية (دائن)</label>
                    <input 
                      type="number" 
                      value={formData.insurance}
                      onChange={(e) => setFormData({...formData, insurance: Number(e.target.value)})}
                      className="w-full bg-white border border-slate-300 rounded-lg py-2 px-3 text-xs outline-none focus:ring-2 focus:ring-blue-500/30 font-bold"
                    />
                  </div>
                </div>
              </div>

            </form>

            <div className="p-4 border-t border-slate-200 flex justify-end gap-2 bg-slate-50">
              <button 
                type="button"
                onClick={() => setIsFormOpen(false)}
                className="px-4 py-2 font-bold text-slate-600 hover:bg-slate-200 bg-slate-100 rounded-lg transition-colors cursor-pointer"
              >
                إلغاء
              </button>
              <button 
                onClick={handleSave}
                className="px-5 py-2 font-bold text-white hover:bg-blue-700 bg-blue-600 rounded-lg transition-colors shadow-sm cursor-pointer"
              >
                حفظ البيانات
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Employee Profile & Document Center Drawer */}
      {isProfileOpen && selectedEmp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm" dir={dir}>
          <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[85vh]">
            <div className="flex justify-between items-center p-5 border-b border-slate-200 bg-slate-50/50">
              <h3 className="font-bold text-base text-slate-800">الملف الوظيفي ومركز المستندات للموظف</h3>
              <button onClick={() => setIsProfileOpen(false)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-6 text-slate-700 text-xs">
              <div className="flex items-center gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
                <div className="w-12 h-12 rounded-full bg-blue-600 text-white font-black flex items-center justify-center text-sm uppercase">
                  {selectedEmp.name.slice(0, 2)}
                </div>
                <div>
                  <h4 className="font-bold text-sm text-slate-800">{selectedEmp.name}</h4>
                  <p className="text-slate-400 text-[10px] font-mono mt-0.5">كود الموظف: {selectedEmp.employeeCode} | الهوية: {selectedEmp.nationalId}</p>
                </div>
              </div>

              {/* Data Display */}
              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 bg-slate-50/50 border border-slate-100 rounded-lg">
                  <span className="font-bold text-slate-500 block mb-1">الراتب والبدلات الإجمالية:</span>
                  <span className="font-bold text-slate-800 text-sm">{(selectedEmp.basicSalary + selectedEmp.allowances).toLocaleString()} ر.س</span>
                </div>
                <div className="p-3 bg-slate-50/50 border border-slate-100 rounded-lg">
                  <span className="font-bold text-slate-500 block mb-1">رصيد الإجازات المتبقي:</span>
                  <span className="font-bold text-amber-700 text-sm">{selectedEmp.leaveBalance} يوم</span>
                </div>
              </div>

              {/* Documents Upload Section */}
              <div>
                <h4 className="font-bold text-slate-800 border-b pb-2 mb-4 flex items-center gap-2"><FileText className="h-4 w-4 text-blue-600" /> مركز المستندات المرفقة (المساند)</h4>
                
                {canEdit && (
                  <form onSubmit={handleUploadDoc} className="flex gap-2 mb-4">
                    <input 
                      type="text"
                      required
                      placeholder="اسم المستند (مثال: صورة رخصة القيادة، عقد الإيجار)"
                      value={newDocName}
                      onChange={(e) => setNewDocName(e.target.value)}
                      className="flex-1 bg-white border border-slate-300 rounded-lg py-2 px-3 text-xs outline-none focus:ring-2 focus:ring-blue-500/30"
                    />
                    <button 
                      type="submit"
                      className="bg-blue-600 hover:bg-blue-700 text-white px-4 rounded-lg font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <Upload className="h-3.5 w-3.5" />
                      رفع محاكى
                    </button>
                  </form>
                )}

                <div className="border border-slate-200 rounded-lg divide-y divide-slate-100 max-h-48 overflow-y-auto">
                  {selectedEmp.documents.length === 0 ? (
                    <p className="text-center text-slate-400 py-6">لا توجد ملفات مرفوعة للموظف حالياً.</p>
                  ) : (
                    selectedEmp.documents.map(doc => (
                      <div key={doc.id} className="flex justify-between items-center p-3 hover:bg-slate-50">
                        <div className="flex items-center gap-2">
                          <FileText className="h-4 w-4 text-slate-400" />
                          <div>
                            <span className="font-semibold text-slate-800">{doc.name}</span>
                            <span className="text-[10px] text-slate-400 block font-mono mt-0.5">تاريخ الرفع: {doc.uploadDate}</span>
                          </div>
                        </div>
                        <div className="flex gap-1">
                          <a href={doc.url} className="text-blue-600 hover:underline font-bold px-2 py-1">عرض</a>
                          {canEdit && (
                            <button 
                              onClick={() => { if(confirm('هل تريد حذف المستند؟')) deleteDocument(selectedEmp.id, doc.id); }}
                              className="text-red-500 hover:text-red-700 font-bold px-2 py-1 cursor-pointer"
                            >
                              حذف
                            </button>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
            
            <div className="p-4 border-t border-slate-200 flex justify-end bg-slate-50">
              <button 
                onClick={() => setIsProfileOpen(false)}
                className="px-4 py-2 font-bold text-slate-700 hover:bg-slate-200 bg-slate-100 rounded-lg cursor-pointer"
              >
                إغلاق
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
