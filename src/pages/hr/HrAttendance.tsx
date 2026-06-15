import React, { useState } from 'react';
import { useHr, AttendanceRecord } from '../../contexts/HrContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { 
  Clock, 
  Check, 
  X, 
  QrCode, 
  Fingerprint, 
  Calendar, 
  AlertTriangle, 
  User, 
  Briefcase,
  Sliders,
  Plus
} from 'lucide-react';

export function HrAttendance() {
  const { lang, dir } = useLanguage();
  const { 
    employees, 
    attendance, 
    currentRole,
    logCheckIn, 
    logCheckOut,
    logManualAttendance 
  } = useHr();

  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState('');
  const [manualTime, setManualTime] = useState('09:00');
  const [logType, setLogType] = useState<'in' | 'out'>('in');
  const [logMethod, setLogMethod] = useState<'manual' | 'qr' | 'fingerprint'>('manual');

  // Simulation state
  const [scannerStatus, setScannerStatus] = useState<'idle' | 'scanning' | 'success'>('idle');
  const [scannedEmpName, setScannedEmpName] = useState('');

  // Manual correction modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [correctionForm, setCorrectionForm] = useState({
    employeeId: '',
    date: new Date().toISOString().split('T')[0],
    checkIn: '09:00',
    checkOut: '17:00',
    status: 'present' as AttendanceRecord['status']
  });

  // Permissions check
  const isEmployee = currentRole === 'employee';
  const canModify = currentRole === 'admin' || currentRole === 'hr_manager';

  // Filter list of attendance for the selected date
  // Employee can only see their own attendance
  let dailyLogs = attendance.filter(a => a.date === selectedDate);
  if (isEmployee) {
    dailyLogs = dailyLogs.filter(a => a.employeeId === 'EMP-0002'); // Mock employee user
  }

  // Handle simulated biometric scan (fingerprint or QR)
  const triggerSimulation = (method: 'qr' | 'fingerprint', empId: string) => {
    if (!empId) {
      alert('يرجى اختيار الموظف أولاً لتشغيل المحاكي!');
      return;
    }
    
    const emp = employees.find(e => e.id === empId);
    if (!emp) return;

    setScannerStatus('scanning');
    setScannedEmpName(emp.name);

    setTimeout(() => {
      // Get current hours and minutes
      const now = new Date();
      const timeStr = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
      
      // Check if employee checked in today
      const today = now.toISOString().split('T')[0];
      const hasCheckedIn = attendance.some(a => a.employeeId === empId && a.date === today && a.checkIn);

      if (!hasCheckedIn) {
        logCheckIn(empId, timeStr, method);
      } else {
        logCheckOut(empId, timeStr, method);
      }

      setScannerStatus('success');
      setTimeout(() => setScannerStatus('idle'), 2500);
    }, 1200);
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEmployeeId) {
      alert('يرجى اختيار الموظف!');
      return;
    }

    if (logType === 'in') {
      logCheckIn(selectedEmployeeId, manualTime, logMethod);
      alert('تم تسجيل الحضور بنجاح!');
    } else {
      logCheckOut(selectedEmployeeId, manualTime, logMethod);
      alert('تم تسجيل الانصراف بنجاح!');
    }
  };

  const handleCorrectionSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!correctionForm.employeeId) {
      alert('يرجى تحديد الموظف!');
      return;
    }
    logManualAttendance(
      correctionForm.employeeId,
      correctionForm.date,
      correctionForm.status === 'present' ? correctionForm.checkIn : null,
      correctionForm.status === 'present' ? correctionForm.checkOut : null,
      correctionForm.status
    );
    setIsModalOpen(false);
    alert('تم تعديل سجل التحضير بنجاح.');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">نظام تسجيل الحضور والانصراف</h1>
          <p className="text-sm text-slate-400 mt-1">تتبع الدوام اليومي للموظفين واحتساب الغيابات، التأخيرات، والعمل الإضافي تلقائياً.</p>
        </div>
        {canModify && (
          <button 
            onClick={() => {
              setCorrectionForm({
                employeeId: employees[0]?.id || '',
                date: selectedDate,
                checkIn: '09:00',
                checkOut: '17:00',
                status: 'present'
              });
              setIsModalOpen(true);
            }}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-lg font-bold text-sm cursor-pointer"
          >
            <Plus className="h-4.5 w-4.5" />
            تعديل/تحضير يدوي للماضي
          </button>
        )}
      </div>

      {/* Main Grid: Logging Simulators & List */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Biometric/QR Simulators (Hidden for basic Employees) */}
        {!isEmployee && (
          <div className="lg:col-span-1 space-y-6">
            
            {/* Quick Simulation Box */}
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4">
              <h3 className="font-bold text-sm text-slate-700 flex items-center gap-2"><Sliders className="h-4.5 w-4.5 text-blue-600" /> لوحة محاكاة الأجهزة الذكية</h3>
              
              <div>
                <label className="block font-semibold text-slate-500 mb-1.5 text-xs">1. اختر الموظف للتجربة:</label>
                <select
                  value={selectedEmployeeId}
                  onChange={(e) => setSelectedEmployeeId(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-lg py-2 px-3 text-xs outline-none focus:ring-2 focus:ring-blue-500/30 font-bold"
                >
                  <option value="">اختر الموظف...</option>
                  {employees.map(e => <option key={e.id} value={e.id}>{e.name} ({e.employeeCode})</option>)}
                </select>
              </div>

              {/* Devices Grid */}
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => triggerSimulation('fingerprint', selectedEmployeeId)}
                  className="p-4 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl flex flex-col items-center justify-center text-center gap-2 transition-all active:scale-95 group cursor-pointer"
                >
                  <Fingerprint className="h-8 w-8 text-rose-500 group-hover:scale-110 transition-transform" />
                  <span className="font-bold text-slate-700 text-[10px]">محاكي جهاز البصمة</span>
                </button>

                <button
                  type="button"
                  onClick={() => triggerSimulation('qr', selectedEmployeeId)}
                  className="p-4 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl flex flex-col items-center justify-center text-center gap-2 transition-all active:scale-95 group cursor-pointer"
                >
                  <QrCode className="h-8 w-8 text-blue-500 group-hover:scale-110 transition-transform" />
                  <span className="font-bold text-slate-700 text-[10px]">محاكي رمز الـ QR</span>
                </button>
              </div>

              {/* Simulator feedback */}
              {scannerStatus !== 'idle' && (
                <div className={`p-4 rounded-xl border text-center text-xs font-bold transition-all ${
                  scannerStatus === 'scanning' ? 'bg-amber-50 border-amber-200 text-amber-800' : 'bg-emerald-50 border-emerald-200 text-emerald-800'
                }`}>
                  {scannerStatus === 'scanning' ? (
                    <div className="flex flex-col items-center gap-2">
                      <div className="animate-spin rounded-full h-5 w-5 border-2 border-amber-600 border-t-transparent"></div>
                      <span>جاري محاكاة قراءة الجهاز للموظف {scannedEmpName}...</span>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center gap-1">
                      <Check className="h-6 w-6 text-emerald-600" />
                      <span>تم تسجيل الحركة للموظف {scannedEmpName} بنجاح!</span>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Manual Admin Form */}
            {canModify && (
              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4">
                <h3 className="font-bold text-sm text-slate-700 flex items-center gap-2"><Clock className="h-4.5 w-4.5 text-emerald-600" /> تسجيل مباشر (الحضور الفوري)</h3>
                
                <form onSubmit={handleManualSubmit} className="space-y-3">
                  <div>
                    <label className="block font-semibold text-slate-500 mb-1 text-xs">نوع السجل</label>
                    <select
                      value={logType}
                      onChange={(e) => setLogType(e.target.value as 'in' | 'out')}
                      className="w-full bg-white border border-slate-300 rounded-lg py-2 px-3 text-xs outline-none focus:ring-2 focus:ring-blue-500/30 font-bold"
                    >
                      <option value="in">تسجيل حضور دخول</option>
                      <option value="out">تسجيل انصراف خروج</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-500 mb-1 text-xs">الوقت (ساعة:دقيقة)</label>
                    <input 
                      type="time" 
                      required
                      value={manualTime}
                      onChange={(e) => setManualTime(e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded-lg py-2 px-3 text-xs outline-none focus:ring-2 focus:ring-blue-500/30 font-mono"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-500 mb-1 text-xs">طريقة الحضور</label>
                    <select
                      value={logMethod}
                      onChange={(e) => setLogMethod(e.target.value as any)}
                      className="w-full bg-white border border-slate-300 rounded-lg py-2 px-3 text-xs outline-none focus:ring-2 focus:ring-blue-500/30 font-bold"
                    >
                      <option value="manual">تسجيل يدوي من الإدارة</option>
                      <option value="qr">بوابة الـ QR Code</option>
                      <option value="fingerprint">جهاز بصمة الأصبع</option>
                    </select>
                  </div>

                  <button 
                    type="submit"
                    className="w-full bg-slate-800 hover:bg-slate-900 text-white rounded-lg py-2 font-bold text-xs shadow-sm transition-colors cursor-pointer"
                  >
                    تسجيل الحركة الآن
                  </button>
                </form>
              </div>
            )}
          </div>
        )}

        {/* Right Column (Wide): Daily Logs */}
        <div className={isEmployee ? "lg:col-span-3 space-y-4" : "lg:col-span-2 space-y-4"}>
          
          {/* Day Selector */}
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex justify-between items-center bg-slate-50/20">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-slate-500" />
              <span className="font-bold text-slate-700 text-xs">اليوم المعروض:</span>
            </div>
            <input 
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="bg-white border border-slate-300 rounded-lg py-1.5 px-3 text-xs outline-none focus:ring-2 focus:ring-blue-500/30 font-mono font-bold"
            />
          </div>

          {/* Logs Table */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-4 border-b bg-slate-50/40">
              <h4 className="font-bold text-slate-700 text-xs">سجل الحركات ليوم {selectedDate}</h4>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-right text-slate-500">
                <thead className="text-xs text-slate-500 bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="px-5 py-3.5 font-semibold text-slate-600 whitespace-nowrap">الموظف</th>
                    <th className="px-5 py-3.5 font-semibold text-slate-600 whitespace-nowrap">الدخول</th>
                    <th className="px-5 py-3.5 font-semibold text-slate-600 whitespace-nowrap">الخروج</th>
                    <th className="px-5 py-3.5 font-semibold text-slate-600 whitespace-nowrap">التأخير</th>
                    <th className="px-5 py-3.5 font-semibold text-slate-600 whitespace-nowrap">الإضافي</th>
                    <th className="px-5 py-3.5 font-semibold text-slate-600 whitespace-nowrap">ساعات العمل</th>
                    <th className="px-5 py-3.5 font-semibold text-slate-600 whitespace-nowrap">الحالة</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-xs">
                  {dailyLogs.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-5 py-8 text-center text-slate-400 font-medium">لا توجد حركات حضور مسجلة لهذا اليوم.</td>
                    </tr>
                  ) : (
                    dailyLogs.map((log) => {
                      const emp = employees.find(e => e.id === log.employeeId);
                      return (
                        <tr key={log.id} className="hover:bg-slate-50/70">
                          <td className="px-5 py-3.5 font-bold text-slate-800 whitespace-nowrap">
                            <p>{emp?.name || 'موظف مجهول'}</p>
                            <p className="text-slate-400 text-[10px] font-mono mt-0.5">{emp?.employeeCode}</p>
                          </td>
                          <td className="px-5 py-3.5 whitespace-nowrap font-mono">
                            {log.checkIn ? (
                              <div>
                                <p className="font-bold text-slate-800">{log.checkIn}</p>
                                <p className="text-slate-400 text-[9px] font-bold">({log.checkInMethod === 'fingerprint' ? 'بصمة' : log.checkInMethod === 'qr' ? 'QR' : 'يدوي'})</p>
                              </div>
                            ) : '-'}
                          </td>
                          <td className="px-5 py-3.5 whitespace-nowrap font-mono">
                            {log.checkOut ? (
                              <div>
                                <p className="font-bold text-slate-800">{log.checkOut}</p>
                                <p className="text-slate-400 text-[9px] font-bold">({log.checkOutMethod === 'fingerprint' ? 'بصمة' : log.checkOutMethod === 'qr' ? 'QR' : 'يدوي'})</p>
                              </div>
                            ) : '-'}
                          </td>
                          <td className="px-5 py-3.5 whitespace-nowrap text-red-600 font-bold font-mono">
                            {log.delayHours > 0 ? `${log.delayHours} ساعة` : '-'}
                          </td>
                          <td className="px-5 py-3.5 whitespace-nowrap text-blue-600 font-bold font-mono">
                            {log.overtimeHours > 0 ? `${log.overtimeHours} ساعة` : '-'}
                          </td>
                          <td className="px-5 py-3.5 whitespace-nowrap font-bold text-slate-600 font-mono">
                            {log.workHours > 0 ? `${log.workHours} ساعة` : '-'}
                          </td>
                          <td className="px-5 py-3.5 whitespace-nowrap">
                            <span className={`px-2 py-0.5 rounded-full font-bold text-[9px] ${
                              log.status === 'present' ? 'bg-emerald-100 text-emerald-800' :
                              log.status === 'absent' ? 'bg-red-100 text-red-800' :
                              'bg-amber-100 text-amber-800'
                            }`}>
                              {log.status === 'present' ? 'دوام طبيعي' :
                               log.status === 'absent' ? 'غائب اليوم' :
                               log.status === 'leave' ? 'إجازة رسمية' : 'مأمورية عمل'}
                            </span>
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
      </div>

      {/* Manual Correction Dialog */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm" dir={dir}>
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden flex flex-col">
            <div className="flex justify-between items-center p-5 border-b border-slate-200 bg-slate-50/50">
              <h3 className="font-bold text-base text-slate-800">تسجيل وتعديل حضور يدوي (للإدارة)</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCorrectionSave} className="p-5 space-y-4 text-slate-700 text-xs">
              <div>
                <label className="block font-bold text-slate-600 mb-1">اختر الموظف *</label>
                <select
                  value={correctionForm.employeeId}
                  onChange={(e) => setCorrectionForm({...correctionForm, employeeId: e.target.value})}
                  className="w-full bg-white border border-slate-300 rounded-lg py-2 px-3 text-xs outline-none focus:ring-2 focus:ring-blue-500/30 font-bold"
                  required
                >
                  <option value="">اختر موظفاً...</option>
                  {employees.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-600 mb-1">التاريخ *</label>
                  <input 
                    type="date"
                    required
                    value={correctionForm.date}
                    onChange={(e) => setCorrectionForm({...correctionForm, date: e.target.value})}
                    className="w-full bg-white border border-slate-300 rounded-lg py-2 px-3 text-xs outline-none focus:ring-2 focus:ring-blue-500/30 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-600 mb-1">الحالة *</label>
                  <select
                    value={correctionForm.status}
                    onChange={(e) => setCorrectionForm({...correctionForm, status: e.target.value as any})}
                    className="w-full bg-white border border-slate-300 rounded-lg py-2 px-3 text-xs outline-none focus:ring-2 focus:ring-blue-500/30 font-bold"
                  >
                    <option value="present">حاضر</option>
                    <option value="absent">غائب</option>
                    <option value="leave">إجازة</option>
                  </select>
                </div>
              </div>

              {correctionForm.status === 'present' && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-600 mb-1">وقت الدخول</label>
                    <input 
                      type="time"
                      value={correctionForm.checkIn}
                      onChange={(e) => setCorrectionForm({...correctionForm, checkIn: e.target.value})}
                      className="w-full bg-white border border-slate-300 rounded-lg py-2 px-3 text-xs outline-none focus:ring-2 focus:ring-blue-500/30 font-mono"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-600 mb-1">وقت الخروج</label>
                    <input 
                      type="time"
                      value={correctionForm.checkOut}
                      onChange={(e) => setCorrectionForm({...correctionForm, checkOut: e.target.value})}
                      className="w-full bg-white border border-slate-300 rounded-lg py-2 px-3 text-xs outline-none focus:ring-2 focus:ring-blue-500/30 font-mono"
                    />
                  </div>
                </div>
              )}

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
                  حفظ السجل
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
