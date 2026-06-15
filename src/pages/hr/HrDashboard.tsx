import React from 'react';
import { useHr, HrRole } from '../../contexts/HrContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { 
  Users, 
  Calendar, 
  Clock, 
  Wallet, 
  TrendingUp, 
  ArrowUpRight, 
  ShieldAlert,
  Sliders,
  DollarSign,
  Briefcase
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

export function HrDashboard() {
  const { lang } = useLanguage();
  const { 
    employees, 
    attendance, 
    leaves, 
    loans, 
    adjustments, 
    payrollSheets,
    currentRole, 
    setCurrentRole 
  } = useHr();

  // 1. Role configurations and descriptions
  const rolesInfo: Record<HrRole, { name: string; desc: string; color: string }> = {
    admin: { name: 'مدير النظام (Admin)', desc: 'صلاحيات كاملة وغير مقيدة في جميع أجزاء النظام', color: 'bg-red-500 text-white' },
    hr_manager: { name: 'مدير الموارد البشرية', desc: 'إدارة شؤون الموظفين، الهيكل التنظيمي، الإجازات، والتقارير', color: 'bg-blue-600 text-white' },
    payroll_officer: { name: 'مسؤول الرواتب', desc: 'إدارة مسيرات الرواتب، السلف، الجزاءات والمكافآت، والصرف المالي', color: 'bg-emerald-600 text-white' },
    branch_manager: { name: 'مدير الفرع', desc: 'عرض الموظفين وتسجيل حضور وانصراف فرعه فقط', color: 'bg-amber-500 text-white' },
    employee: { name: 'الموظف', desc: 'عرض البيانات الشخصية، وتقديم طلبات الإجازات والسلف الفردية', color: 'bg-slate-500 text-white' }
  };

  // 2. Compute metrics
  const activeEmployees = employees.filter(e => e.status === 'active');
  const totalEmployeesCount = employees.length;
  
  // Daily attendance stats
  const todayStr = new Date().toISOString().split('T')[0];
  const todayAttendance = attendance.filter(a => a.date === todayStr);
  const presentToday = todayAttendance.filter(a => a.status === 'present').length;
  const absentToday = todayAttendance.filter(a => a.status === 'absent').length;
  const onLeaveToday = todayAttendance.filter(a => a.status === 'leave').length;
  
  // Current active leaves
  const activeLeavesCount = leaves.filter(l => l.status === 'approved' && todayStr >= l.startDate && todayStr <= l.endDate).length;

  // Monthly Payroll (last generated or mock sum)
  const lastPayroll = payrollSheets[0];
  const monthlyPayrollCost = lastPayroll 
    ? lastPayroll.items.reduce((sum, item) => sum + item.netSalary, 0)
    : employees.reduce((sum, item) => sum + item.basicSalary + item.allowances, 0);

  // Loans
  const activeLoansSum = loans.filter(l => l.status === 'active').reduce((sum, l) => sum + (l.amount - l.paidAmount), 0);

  // Deductions sum
  const activeDeductionsSum = adjustments
    .filter(a => a.type === 'penalty' || a.type === 'deduction')
    .reduce((sum, a) => sum + a.amount, 0);

  // 3. Prepare Chart Data
  // Distribution by Branch
  const branchDataMap = employees.reduce((acc, emp) => {
    const branchName = emp.branchId === 'BR-1' ? 'فرع الرياض' : emp.branchId === 'BR-2' ? 'فرع جدة' : 'فرع الدمام';
    acc[branchName] = (acc[branchName] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const branchChartData = Object.keys(branchDataMap).map(key => ({
    name: key,
    value: branchDataMap[key]
  }));

  // Cost by Department
  const deptDataMap = employees.reduce((acc, emp) => {
    const deptName = emp.departmentId === 'DEPT-1' ? 'الإدارة العامة' : emp.departmentId === 'DEPT-2' ? 'المالية' : 'المبيعات';
    acc[deptName] = (acc[deptName] || 0) + emp.basicSalary + emp.allowances;
    return acc;
  }, {} as Record<string, number>);

  const deptChartData = Object.keys(deptDataMap).map(key => ({
    name: key,
    cost: deptDataMap[key]
  }));

  const COLORS = ['#2563eb', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

  return (
    <div className="space-y-6 pb-10">
      {/* Simulation Banner */}
      <div className="bg-slate-900 text-slate-100 p-4 rounded-xl border border-slate-800 shadow-lg flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-3">
          <Sliders className="h-8 w-8 text-blue-400 shrink-0" />
          <div>
            <h4 className="font-bold text-sm">محاكي صلاحيات الموارد البشرية والرواتب</h4>
            <p className="text-xs text-slate-400 mt-0.5">
              يمكنك التبديل بين الأدوار المختلفة أدناه لمعاينة مرونة الواجهات والقيود وصلاحيات العرض والإجراءات تلقائياً.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 w-full md:w-auto">
          <select 
            value={currentRole} 
            onChange={(e) => setCurrentRole(e.target.value as HrRole)}
            className="bg-slate-800 border border-slate-700 text-white rounded-lg px-3 py-2 text-xs font-bold focus:ring-2 focus:ring-blue-500 outline-none w-full md:w-56 cursor-pointer"
          >
            {Object.keys(rolesInfo).map((roleKey) => (
              <option key={roleKey} value={roleKey}>
                {rolesInfo[roleKey as HrRole].name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className={`p-3 rounded-lg text-xs font-medium border flex items-center gap-2 ${currentRole === 'employee' ? 'bg-slate-100 border-slate-300 text-slate-700' : 'bg-blue-50 border-blue-200 text-blue-700'}`}>
        <ShieldAlert className="h-4 w-4" />
        <span>الدور النشط حالياً: <strong>{rolesInfo[currentRole].name}</strong> - {rolesInfo[currentRole].desc}</span>
      </div>

      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">لوحة تحكم الموارد البشرية والرواتب</h1>
          <p className="text-sm text-slate-400 mt-1">متابعة إحصائيات الموظفين، الحضور والانصراف، السلف، والرواتب المعتمدة والمنفذة.</p>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard 
          title="إجمالي الموظفين" 
          value={totalEmployeesCount} 
          subtitle={`النشطون: ${activeEmployees.length}`} 
          icon={Users} 
          color="blue"
        />
        <KPICard 
          title="الحضور اليومي" 
          value={`${presentToday}/${totalEmployeesCount}`} 
          subtitle={`الغياب: ${absentToday} | الإجازات: ${onLeaveToday}`} 
          icon={Clock} 
          color="emerald"
        />
        <KPICard 
          title="مسير الرواتب الشهري" 
          value={`${monthlyPayrollCost.toLocaleString()} ر.س`} 
          subtitle="مستحقات الموظفين الحالية" 
          icon={Wallet} 
          color="amber"
        />
        <KPICard 
          title="رصيد السلف والقروض" 
          value={`${activeLoansSum.toLocaleString()} ر.س`} 
          subtitle={`الخصومات الجارية: ${activeDeductionsSum.toLocaleString()} ر.س`} 
          icon={DollarSign} 
          color="purple"
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <h3 className="text-base font-bold text-slate-700 mb-6">تكلفة الرواتب الشهرية والعمالة حسب الإدارات</h3>
          <div className="h-[280px] w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={deptChartData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <Tooltip cursor={{ fill: '#f8fafc' }} contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0' }} />
                <Bar dataKey="cost" fill="#2563eb" radius={[4, 4, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-700 mb-4">توزيع القوى العاملة حسب الفروع</h3>
          </div>
          <div className="h-[220px] w-full flex items-center justify-center" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={branchChartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {branchChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-3 gap-2 text-center text-xs mt-2 border-t border-slate-100 pt-3">
            {branchChartData.map((entry, idx) => (
              <div key={entry.name}>
                <span className="inline-block w-2.5 h-2.5 rounded-full mr-1" style={{ backgroundColor: COLORS[idx % COLORS.length] }}></span>
                <p className="text-slate-500 font-semibold truncate">{entry.name}</p>
                <p className="font-bold text-slate-800 mt-0.5">{entry.value} موظف</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick Actions & Short Lists */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Attendance Summary */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex justify-between items-center mb-4">
            <h4 className="font-bold text-slate-700 flex items-center gap-2 text-sm">
              <Clock className="h-4 w-4 text-blue-500" />
              حالة الحضور والانصراف اليوم ({todayStr})
            </h4>
          </div>
          <div className="space-y-3">
            {employees.slice(0, 3).map(emp => {
              const att = todayAttendance.find(a => a.employeeId === emp.id);
              return (
                <div key={emp.id} className="flex justify-between items-center p-2 hover:bg-slate-50 rounded-lg text-xs transition-colors">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 font-extrabold flex items-center justify-center uppercase">
                      {emp.name.slice(0, 2)}
                    </div>
                    <div>
                      <p className="font-bold text-slate-800">{emp.name}</p>
                      <p className="text-slate-400 text-[10px]">{emp.employeeCode}</p>
                    </div>
                  </div>
                  <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                    att?.status === 'present' ? 'bg-emerald-100 text-emerald-800' :
                    att?.status === 'absent' ? 'bg-red-100 text-red-800' :
                    att?.status === 'leave' ? 'bg-amber-100 text-amber-800' :
                    'bg-slate-100 text-slate-500'
                  }`}>
                    {att?.status === 'present' ? `حاضر (${att.checkIn || 'بلا دخول'})` :
                     att?.status === 'absent' ? 'غائب' :
                     att?.status === 'leave' ? 'إجازة رسمية' :
                     'لم يسجل'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Leaves Pending Approvals */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex justify-between items-center mb-4">
            <h4 className="font-bold text-slate-700 flex items-center gap-2 text-sm">
              <Calendar className="h-4 w-4 text-amber-500" />
              طلبات الإجازات المعلقة والمستحقة
            </h4>
          </div>
          <div className="space-y-3">
            {leaves.filter(l => l.status === 'pending').length === 0 ? (
              <p className="text-center text-slate-400 text-xs py-8">لا توجد طلبات إجازة معلقة بحاجة لاعتماد حالياً</p>
            ) : (
              leaves.filter(l => l.status === 'pending').slice(0, 3).map(req => {
                const emp = employees.find(e => e.id === req.employeeId);
                return (
                  <div key={req.id} className="flex justify-between items-center p-2 hover:bg-slate-50 rounded-lg text-xs transition-colors">
                    <div>
                      <p className="font-bold text-slate-800">{emp?.name || 'موظف مجهول'}</p>
                      <p className="text-slate-400 text-[10px]">{req.leaveType === 'annual' ? 'إجازة سنوية' : req.leaveType === 'sick' ? 'إجازة مرضية' : 'إجازة بدون راتب'} - {req.days} أيام</p>
                    </div>
                    <span className="bg-amber-50 text-amber-700 px-2 py-0.5 rounded border border-amber-200 text-[10px] font-bold">بانتظار الموافقة</span>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function KPICard({ title, value, subtitle, icon: Icon, color }: any) {
  const colorMap: Record<string, string> = {
    blue: 'bg-blue-50 text-blue-600 border-blue-100',
    emerald: 'bg-emerald-50 text-emerald-600 border-emerald-100',
    amber: 'bg-amber-50 text-amber-600 border-amber-100',
    purple: 'bg-purple-50 text-purple-600 border-purple-100'
  };

  return (
    <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between hover:shadow-md transition-shadow">
      <div className="space-y-1">
        <p className="text-xs text-slate-400 font-semibold">{title}</p>
        <p className="text-xl font-black text-slate-800">{value}</p>
        <p className="text-[10px] text-slate-400">{subtitle}</p>
      </div>
      <div className={`p-3 rounded-lg border ${colorMap[color] || 'bg-slate-50 text-slate-600'}`}>
        <Icon className="h-5 w-5" />
      </div>
    </div>
  );
}
