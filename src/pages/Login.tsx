import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { Shield, Lock, User, AlertCircle, RefreshCw, Key, HelpCircle, Eye, EyeOff } from 'lucide-react';

export function Login() {
  const { login, user } = useAuth();
  const { lang, dir, toggleLang } = useLanguage();
  const navigate = useNavigate();
  
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showPass, setShowPass] = useState(false);
  const [activeTab, setActiveTab ] = useState<'admin' | 'cashier'>('admin');

  // Automatically redirect if already authenticated
  useEffect(() => {
    if (user) {
      if (user.role === 'cashier') {
        navigate('/pos', { replace: true });
      } else {
        navigate('/', { replace: true });
      }
    }
  }, [user, navigate]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password) {
      setErrorMsg(lang === 'ar' ? 'الرجاء إدخال اسم المستخدم وكلمة المرور' : 'Please input username and password');
      return;
    }

    setLoading(true);
    setErrorMsg(null);

    // Simulate short transition for high-quality professional flow state
    setTimeout(() => {
      const res = login(username, password);
      setLoading(false);
      if (!res.success) {
        setErrorMsg(res.message || (lang === 'ar' ? 'بيانات الدخول خاطئة' : 'Invalid credentials'));
      }
    }, 600);
  };

  const fillQuickCredentials = (user: string, pass: string) => {
    setUsername(user);
    setPassword(pass);
    setErrorMsg(null);
  };

  return (
    <div 
      className="min-h-screen w-full flex flex-col justify-between bg-slate-900 text-slate-100 font-sans selection:bg-blue-600 selection:text-white" 
      dir={dir}
    >
      {/* Upper header */}
      <header className="p-6 flex justify-between items-center bg-slate-950/40 border-b border-slate-800/60 backdrop-blur">
        <div className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded bg-blue-600 text-white font-extrabold shadow-md shadow-blue-900/40">
            N
          </span>
          <span className="text-xl font-bold tracking-tight text-white flex items-center gap-1.5">
            <span className="text-blue-500">NEZAM</span>
            <span className="text-slate-400 font-light">Pro</span>
          </span>
        </div>

        <button 
          onClick={toggleLang}
          className="rounded-lg px-3 py-1.5 text-xs font-bold text-slate-300 hover:text-white hover:bg-slate-800 transition border border-slate-800"
        >
          {lang === 'ar' ? 'English (EN)' : 'العربية (AR)'}
        </button>
      </header>

      {/* Main card */}
      <main className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-slate-950/60 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden backdrop-blur-xl">
          
          {/* Top Banner Accent */}
          <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-indigo-800 p-6 text-center relative overflow-hidden">
            <div className="absolute inset-0 bg-grid-pattern opacity-10" />
            <Shield className="h-12 w-12 text-blue-200 mx-auto drop-shadow mb-2 animate-pulse" />
            <h2 className="text-lg font-bold text-white tracking-wide">
              {lang === 'ar' ? 'بوابة الدخول الموحدة للموظفين والمسؤولين' : 'Unified Secure Gateway Access'}
            </h2>
            <p className="text-xs text-blue-200/80 mt-1">
              {lang === 'ar' ? 'نظام إدارة موارد المؤسسة المتكامل ونقاط البيع' : 'Integrated ERP & Live POS Terminal Management'}
            </p>
          </div>

          <div className="p-6 sm:p-8 space-y-6">
            
            {/* Nav Tabs */}
            <div className="grid grid-cols-2 p-1 bg-slate-900 rounded-lg border border-slate-800/80">
              <button
                type="button"
                onClick={() => {
                  setActiveTab('admin');
                  setUsername('');
                  setPassword('');
                  setErrorMsg(null);
                }}
                className={`py-2 text-xs font-bold rounded-md transition-all ${
                  activeTab === 'admin' 
                    ? 'bg-blue-600 text-white shadow-sm' 
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {lang === 'ar' ? 'دخول المسؤول العام (Admin)' : 'Administrator Mode'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('cashier');
                  setUsername('');
                  setPassword('');
                  setErrorMsg(null);
                }}
                className={`py-2 text-xs font-bold rounded-md transition-all ${
                  activeTab === 'cashier' 
                    ? 'bg-blue-600 text-white shadow-sm' 
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {lang === 'ar' ? 'شاشة الكاشير المباشر (Cashier)' : 'Cashier Terminal Log'}
              </button>
            </div>

            {/* Error Message */}
            {errorMsg && (
              <div className="bg-red-950/60 border border-red-800/60 text-red-200 px-4 py-3 rounded-lg text-xs flex items-start gap-2.5 animate-shake">
                <AlertCircle className="h-4 w-4 text-red-400 shrink-0 mt-0.5" />
                <span className="leading-relaxed">{errorMsg}</span>
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-300 block">
                  {activeTab === 'admin' 
                    ? (lang === 'ar' ? 'اسم المستخدم أو البريد الإلكتروني' : 'Admin Username or Email')
                    : (lang === 'ar' ? 'رقم الكاشير أو بريد الكاشير المعتمد' : 'Cashier Authorized Email')
                  }
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 pointer-events-none">
                    <User className="h-4 w-4" />
                  </span>
                  <input
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder={
                      activeTab === 'admin' 
                        ? (lang === 'ar' ? 'ادخل: admin' : 'E.g. admin')
                        : (lang === 'ar' ? 'مثال: ahmed@system.com' : 'E.g. ahmed@system.com')
                    }
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg pr-10 pl-3 py-2.5 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition-all text-center"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between items-center text-xs">
                  <label className="font-bold text-slate-300 block">
                    {lang === 'ar' ? 'رمز المرور للتشفير' : 'Security Password'}
                  </label>
                  <span className="text-slate-500 font-normal select-none">
                    {activeTab === 'cashier' && (lang === 'ar' ? 'كلمات الكاشير مغسولة ومحفوظة' : 'Deducted from POS table')}
                  </span>
                </div>
                <div className="relative">
                  <span className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 pointer-events-none">
                    <Lock className="h-4 w-4" />
                  </span>
                  <input
                    type={showPass ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={
                      activeTab === 'admin' 
                        ? (lang === 'ar' ? 'ادخل: admin123' : 'E.g. admin123')
                        : (lang === 'ar' ? 'رمز الكاشير الافتراضي: 123123' : 'Default pin: 123123')
                    }
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg pr-10 pl-10 py-2.5 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition-all text-center"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass(!showPass)}
                    className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400 hover:text-slate-200 transition-colors"
                  >
                    {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 active:transform scale-[0.99] text-white py-3 rounded-lg text-xs font-bold transition flex justify-center items-center gap-2 shadow-lg shadow-blue-950/50 cursor-pointer disabled:opacity-50"
              >
                {loading ? (
                  <RefreshCw className="h-4 w-4 animate-spin text-white" />
                ) : (
                  <>
                    <Key className="h-4 w-4 shrink-0" />
                    <span>{lang === 'ar' ? 'تحقق ودخول آمن' : 'Authenticate & Sign In'}</span>
                  </>
                )}
              </button>
            </form>

            {/* Quick-Click Evaluation Badge helper */}
            <div className="bg-slate-900/60 p-4 border border-slate-800/60 rounded-xl space-y-2.5">
              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
                <HelpCircle className="h-3 w-3 text-blue-400" />
                <span>{lang === 'ar' ? 'بيانات معتمدة للتجربة السريعة:' : 'Quick Demo Credentials:'}</span>
              </div>
              
              {activeTab === 'admin' ? (
                <div onClick={() => fillQuickCredentials('admin', 'admin123')} className="bg-slate-950 hover:bg-slate-800 rounded p-2 text-[11px] font-mono flex justify-between items-center cursor-pointer transition select-none">
                  <span className="text-blue-400 font-bold">Admin Account</span>
                  <span className="text-slate-300">User: admin / Pass: admin123</span>
                </div>
              ) : (
                <div className="space-y-1">
                  <div onClick={() => fillQuickCredentials('ahmed@system.com', '123123')} className="bg-slate-950 hover:bg-slate-800 rounded p-1.5 text-[10px] font-mono flex justify-between items-center cursor-pointer transition select-none">
                    <span className="text-amber-400">Cashier أحمد</span>
                    <span className="text-slate-400">ahmed@system.com / 123123</span>
                  </div>
                  <div onClick={() => fillQuickCredentials('sara@system.com', '123123')} className="bg-slate-950 hover:bg-slate-800 rounded p-1.5 text-[10px] font-mono flex justify-between items-center cursor-pointer transition select-none">
                    <span className="text-amber-400">Cashier سارة</span>
                    <span className="text-slate-400">sara@system.com / 123123</span>
                  </div>
                </div>
              )}
            </div>

          </div>

          <div className="bg-slate-950 p-4 border-t border-slate-900/40 text-center text-[10px] text-slate-500">
            {lang === 'ar' ? 'تشفير الاتصال محمي بنظام AES-256' : 'AES-256 Encryption active. Authorized use only.'}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="p-4 text-center text-xs text-slate-500 border-t border-slate-900/40">
        <div>&copy; 2026 NEZAM Pro ERP systems inc. All rights reserved.</div>
      </footer>
    </div>
  );
}
