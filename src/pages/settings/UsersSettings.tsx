import React, { useState } from 'react';
import { useAuth, AppUser } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { SettingsLayout } from './SettingsPages';
import { 
  UserPlus, 
  Trash2, 
  Key, 
  ShieldCheck, 
  Edit3, 
  X, 
  CheckCircle2, 
  AlertCircle,
  Users,
  Lock,
  Mail,
  User,
  Eye,
  EyeOff,
  Save
} from 'lucide-react';

export function UsersSettings() {
  const { user, usersList, addAdminUser, updateAdminUser, deleteAdminUser, changeUserPassword } = useAuth();
  const { lang } = useLanguage();

  const [activeTab, setActiveTab ] = useState<'profile' | 'catalog'>('profile');

  // Change Password state
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [pwdMsg, setPwdMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Admin user creator / modifier state
  const [isAdding, setIsAdding] = useState(false);
  const [editingUsername, setEditingUsername] = useState<string | null>(null);
  
  const [adminForm, setAdminForm] = useState({
    username: '',
    name: '',
    email: '',
    password: ''
  });
  const [formError, setFormError] = useState<string | null>(null);

  const handlePasswordChange = (e: React.FormEvent) => {
    e.preventDefault();
    setPwdMsg(null);

    if (!oldPassword || !newPassword || !confirmPassword) {
      setPwdMsg({
        type: 'error',
        text: lang === 'ar' ? 'يرجى ملء جميع الخانات' : 'Please fill all inputs'
      });
      return;
    }

    if (newPassword !== confirmPassword) {
      setPwdMsg({
        type: 'error',
        text: lang === 'ar' ? 'كلمات المرور الجديدة غير متطابقة' : 'Passwords do not match'
      });
      return;
    }

    if (!user) return;
    const res = changeUserPassword(user.username, oldPassword, newPassword);
    if (res.success) {
      setPwdMsg({
        type: 'success',
        text: lang === 'ar' ? 'تم تغيير كلمة المرور للمسؤول بنجاح!' : 'Password changed successfully!'
      });
      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } else {
      setPwdMsg({
        type: 'error',
        text: res.message || ''
      });
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!adminForm.username.trim() || !adminForm.name.trim() || !adminForm.email.trim()) {
      setFormError(lang === 'ar' ? 'الرجاء ملء كل الحقول الإلزامية' : 'Please fill required inputs');
      return;
    }

    if (editingUsername) {
      // Update existing admin
      updateAdminUser(editingUsername, {
        name: adminForm.name,
        email: adminForm.email,
        ...(adminForm.password ? { password: adminForm.password } : {})
      });
      
      setIsAdding(false);
      setEditingUsername(null);
      resetForm();
    } else {
      // New admin user
      if (!adminForm.password) {
        setFormError(lang === 'ar' ? 'يرجى إدخال كلمة مرور للمستخدم الجديد' : 'Password is required for new administrator');
        return;
      }
      
      const res = addAdminUser({
        username: adminForm.username,
        name: adminForm.name,
        email: adminForm.email,
        password: adminForm.password
      });

      if (res.success) {
        setIsAdding(false);
        resetForm();
      } else {
        setFormError(res.message || '');
      }
    }
  };

  const handleEditClick = (adm: AppUser) => {
    setEditingUsername(adm.username);
    setAdminForm({
      username: adm.username,
      name: adm.name,
      email: adm.email,
      password: '' // empty means keep unchanged
    });
    setIsAdding(true);
  };

  const handleDeleteClick = (username: string) => {
    if (confirm(lang === 'ar' ? `هل أنت متأكد من حذف الحساب الإداري [${username}]؟` : `Are you sure you want to delete administrator [${username}]?`)) {
      deleteAdminUser(username);
    }
  };

  const resetForm = () => {
    setAdminForm({
      username: '',
      name: '',
      email: '',
      password: ''
    });
    setFormError(null);
  };

  return (
    <SettingsLayout activeTab="users">
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 relative pt-1 text-slate-700">
        <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-blue-600 to-indigo-650 rounded-t-xl" />
        <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <Users className="h-6 w-6 text-indigo-600 shrink-0" />
            <span>{lang === 'ar' ? 'إدارة المستخدمين وضبط الحسابات' : 'Users & Authentication Manager'}</span>
          </h1>
          <div className="flex items-center gap-2 mt-2 text-xs text-slate-500 font-medium">
            <span>{lang === 'ar' ? 'الإعدادات' : 'Settings'}</span> / <span>{lang === 'ar' ? 'المستخدمين والمدراء' : 'Users & Admins'}</span>
          </div>
        </div>

        {user?.role === 'admin' && (
          <div className="flex p-0.5 bg-slate-100 border border-slate-200 rounded-lg mt-3 md:mt-0 text-[11px] font-bold">
            <button 
              onClick={() => { setActiveTab('profile'); setIsAdding(false); }}
              className={`px-4 py-1.5 rounded-md transition-all ${activeTab === 'profile' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
            >
              {lang === 'ar' ? 'تعديل كلمة المرور الخاصة بي' : 'My Personal Password'}
            </button>
            <button 
              onClick={() => { setActiveTab('catalog'); }}
              className={`px-4 py-1.5 rounded-md transition-all ${activeTab === 'catalog' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
            >
              {lang === 'ar' ? 'إدارة المسؤولين (Admins)' : 'Admin Access Center'}
            </button>
          </div>
        )}
      </div>

      {/* Profile/Password Tab */}
      {activeTab === 'profile' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="bg-white border rounded-xl p-6 shadow-sm space-y-4 lg:col-span-1">
            <div className="flex items-center gap-3 border-b pb-3 text-slate-800 font-bold">
              <div className="h-10 w-10 flex items-center justify-center rounded-full bg-indigo-50 font-mono text-indigo-700">
                {user?.username.slice(0, 2).toUpperCase()}
              </div>
              <div>
                <span className="block">{user?.name}</span>
                <span className="block text-xs font-medium text-slate-400 font-mono mt-0.5">{user?.email}</span>
              </div>
            </div>

            <div className="space-y-2 text-xs font-semibold text-slate-600">
              <div className="flex justify-between p-1 border-b border-dashed">
                <span>{lang === 'ar' ? 'الدور الوظيفي:' : 'Security Role:'}</span>
                <span className="text-indigo-600 font-bold uppercase">{user?.role}</span>
              </div>
              <div className="flex justify-between p-1 border-b border-dashed">
                <span>{lang === 'ar' ? 'مستوى الحماية:' : 'System Access:'}</span>
                <span className="text-indigo-600 font-bold">
                  {user?.role === 'admin' ? (lang === 'ar' ? 'صلاحيات كاملة للمنشأة' : 'Full Admin Permissions') : (lang === 'ar' ? 'شاشات مخصصة للكاشير' : 'POS Cashier Module Only')}
                </span>
              </div>
              <div className="bg-indigo-50 p-2.5 rounded-lg border border-indigo-100 text-[10px] leading-relaxed font-normal text-indigo-800">
                {lang === 'ar' 
                  ? 'يرجى الحفاظ على سرية معلومات الإدارة العامة وتجنب ترك الجهاز دون مراقبة أثناء تسجيل الدخول.'
                  : 'Maintain complete physical security. Do not share admin credentials with team members or third parties.'}
              </div>
            </div>
          </div>

          <div className="bg-white border rounded-xl shadow-sm p-6 lg:col-span-2">
            <h2 className="font-bold text-slate-800 text-sm flex items-center gap-2 border-b pb-3 mb-4">
              <Key className="h-4.5 w-4.5 text-indigo-600" />
              <span>{lang === 'ar' ? 'تعديل وتحديث كلمة مرور المسؤول العام' : 'Modify Active Password'}</span>
            </h2>

            {pwdMsg && (
              <div className={`p-4 rounded-lg border text-xs flex items-center gap-3 mb-4 leading-relaxed ${pwdMsg.type === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-red-50 border-red-200 text-red-800'}`}>
                {pwdMsg.type === 'success' ? <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" /> : <AlertCircle className="h-4 w-4 text-red-600 shrink-0" />}
                <span>{pwdMsg.text}</span>
              </div>
            )}

            <form onSubmit={handlePasswordChange} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600">{lang === 'ar' ? 'كلمة المرور القديمة / الحالية *' : 'Current Password *'}</label>
                  <input
                    type="password"
                    required
                    value={oldPassword}
                    onChange={(e) => setOldPassword(e.target.value)}
                    placeholder="E.g. admin123"
                    className="w-full bg-white border rounded py-1.5 px-3 text-xs focus:ring-1 focus:ring-indigo-500 outline-none font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600">{lang === 'ar' ? 'كلمة المرور الجديدة *' : 'New Security Password *'}</label>
                  <input
                    type="password"
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="E.g. new_pass_99"
                    className="w-full bg-white border rounded py-1.5 px-3 text-xs focus:ring-1 focus:ring-indigo-500 outline-none font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600">{lang === 'ar' ? 'تأكيد كلمة المرور الجديدة *' : 'Confirm New Password *'}</label>
                  <input
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="E.g. new_pass_99"
                    className="w-full bg-white border rounded py-1.5 px-3 text-xs focus:ring-1 focus:ring-indigo-500 outline-none font-mono"
                  />
                </div>
              </div>

              <div className="flex justify-end pt-3">
                <button
                  type="submit"
                  className="bg-indigo-600 hover:bg-indigo-700 text-white rounded px-5 py-2 text-xs font-bold transition flex items-center gap-1.5"
                >
                  <Save className="h-3.5 w-3.5" />
                  <span>{lang === 'ar' ? 'تحديث كلمة المرور' : 'Save New Password'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Administrators Catalog / Add and Manage admins */}
      {activeTab === 'catalog' && (
        <div className="space-y-6">
          <div className="bg-white border rounded-xl shadow-sm p-4 flex justify-between items-center bg-slate-50/50">
            <div>
              <h2 className="text-sm font-bold text-slate-800">{lang === 'ar' ? 'قائمة حسابات المسؤولين المسجلين' : 'Authorized Control Personnel'}</h2>
              <p className="text-xs text-slate-400 font-medium mt-1">
                {lang === 'ar' ? 'يمكنك إضافة عدد غير محدود من المدراء وتعديل صلاحياتهم أو كلمات مرورهم.' : 'Create administrative accounts or update core settings.'}
              </p>
            </div>
            
            {!isAdding && (
              <button
                onClick={() => { resetForm(); setIsAdding(true); }}
                className="bg-indigo-600 hover:bg-indigo-700 text-white rounded text-xs px-3.5 py-1.5 font-bold flex items-center gap-1.5 transition-colors"
              >
                <UserPlus className="h-3.5 w-3.5" />
                <span>{lang === 'ar' ? 'إضافة مسؤول جديد' : 'New Administrator'}</span>
              </button>
            )}
          </div>

          {/* Form */}
          {isAdding && (
            <form onSubmit={handleFormSubmit} className="bg-slate-50 border border-slate-200 rounded-xl p-5 shadow-inner space-y-4">
              <div className="flex justify-between items-center border-b pb-2 mb-2">
                <h3 className="font-bold text-slate-800 text-xs flex items-center gap-1.5">
                  <ShieldCheck className="h-4.5 w-4.5 text-indigo-600" />
                  <span>{editingUsername ? (lang === 'ar' ? `تعديل المسؤول [ ${editingUsername} ]` : `Edit Administrator [ ${editingUsername} ]`) : (lang === 'ar' ? 'إضافة مسؤول جديد بامتيازات متبصرة' : 'Create New Administrator Profiles')}</span>
                </h3>
                <button type="button" onClick={() => { setIsAdding(false); setEditingUsername(null); resetForm(); }} className="text-slate-400 hover:text-red-500">
                  <X className="h-4.5 w-4.5 font-bold" />
                </button>
              </div>

              {formError && (
                <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded-lg text-xs font-semibold">
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">{lang === 'ar' ? 'اسم المستخدم (User login ID) *' : 'Unique Username *'}</label>
                  <input
                    type="text"
                    required
                    disabled={!!editingUsername}
                    value={adminForm.username}
                    onChange={(e) => setAdminForm({ ...adminForm, username: e.target.value })}
                    placeholder="E.g. admin_saad"
                    className="w-full bg-white border rounded py-1.5 px-3 text-xs focus:ring-1 focus:ring-indigo-500 outline-none disabled:bg-slate-100 disabled:text-slate-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">{lang === 'ar' ? 'الاسم الكامل للمستخدم *' : 'Full Name *'}</label>
                  <input
                    type="text"
                    required
                    value={adminForm.name}
                    onChange={(e) => setAdminForm({ ...adminForm, name: e.target.value })}
                    placeholder="E.g. سعد العبدالله"
                    className="w-full bg-white border rounded py-1.5 px-3 text-xs focus:ring-1 focus:ring-indigo-500 outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">{lang === 'ar' ? 'البريد الإلكتروني المعتمد *' : 'Authorized Email *'}</label>
                  <input
                    type="email"
                    required
                    value={adminForm.email}
                    onChange={(e) => setAdminForm({ ...adminForm, email: e.target.value })}
                    placeholder="saad@system.com"
                    className="w-full bg-white border rounded py-1.5 px-3 text-xs focus:ring-1 focus:ring-indigo-500 outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">
                    {editingUsername ? (lang === 'ar' ? 'كلمة المرور (اتركها فارغة لإبقائها)' : 'Password (empty to keep unchanged)') : (lang === 'ar' ? 'رمز الدخول وكلمة المرور *' : 'Password *')}
                  </label>
                  <input
                    type="password"
                    required={!editingUsername}
                    value={adminForm.password}
                    onChange={(e) => setAdminForm({ ...adminForm, password: e.target.value })}
                    placeholder="••••••••"
                    className="w-full bg-white border rounded py-1.5 px-3 text-xs focus:ring-1 focus:ring-indigo-500 outline-none font-mono"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t mt-2">
                <button type="button" onClick={() => { setIsAdding(false); setEditingUsername(null); resetForm(); }} className="bg-slate-200 text-slate-700 hover:bg-slate-300 rounded px-4 py-1.5 text-xs font-semibold">
                  {lang === 'ar' ? 'إلغاء' : 'Cancel'}
                </button>
                <button type="submit" className="bg-indigo-600 hover:bg-indigo-700 text-white rounded px-5 py-1.5 text-xs font-bold">
                  {lang === 'ar' ? 'حفظ الحساب' : 'Commit Admin Account'}
                </button>
              </div>
            </form>
          )}

          {/* List */}
          <div className="bg-white border rounded-xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-right text-xs">
                <thead className="bg-slate-50 text-slate-500 uppercase font-bold border-b">
                  <tr>
                    <th className="p-4">{lang === 'ar' ? 'المعرّف / اسم المستخدم' : 'Username'}</th>
                    <th className="p-4">{lang === 'ar' ? 'اسم المسؤول' : 'Full Name'}</th>
                    <th className="p-4">{lang === 'ar' ? 'البريد للإشعارات' : 'Email Address'}</th>
                    <th className="p-4 text-center">{lang === 'ar' ? 'المستوى الأمني' : 'Role'}</th>
                    <th className="p-4 text-center">{lang === 'ar' ? 'خيارات وتعديل' : 'Actions'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                  {usersList.map((adm) => {
                    return (
                      <tr key={adm.username} className="hover:bg-slate-50 transition-colors">
                        <td className="p-4 font-mono font-bold text-indigo-700">@{adm.username}</td>
                        <td className="p-4 font-semibold">{adm.name}</td>
                        <td className="p-4 text-slate-500 font-mono">{adm.email}</td>
                        <td className="p-4 text-center">
                          <span className="bg-indigo-50 border border-indigo-200/60 rounded px-2.5 py-0.5 text-[10px] font-mono text-indigo-700 uppercase font-bold">
                            {adm.role}
                          </span>
                        </td>
                        <td className="p-4 text-center">
                          <div className="flex justify-center gap-3">
                            <button
                              onClick={() => handleEditClick(adm)}
                              className="p-1.5 rounded bg-slate-100 hover:bg-indigo-50 text-indigo-600 transition"
                              title={lang === 'ar' ? 'تعديل' : 'Edit'}
                            >
                              <Edit3 className="h-3.5 w-3.5" />
                            </button>
                            <button
                              onClick={() => handleDeleteClick(adm.username)}
                              disabled={adm.username === 'admin'}
                              className="p-1.5 rounded bg-slate-100 hover:bg-red-50 text-red-600 transition disabled:opacity-40"
                              title={lang === 'ar' ? 'حذف' : 'Delete'}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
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
      )}
      </div>
    </SettingsLayout>
  );
}
