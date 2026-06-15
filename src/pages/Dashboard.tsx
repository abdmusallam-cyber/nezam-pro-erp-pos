import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../contexts/LanguageContext';
import { useErp } from '../contexts/ErpContext';
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  FileText, 
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { mockTransactions } from '../data/mockData';
import { cn } from '../lib/utils';

const data = [
  { name: 'Jan', revenue: 4000, expenses: 2400 },
  { name: 'Feb', revenue: 3000, expenses: 1398 },
  { name: 'Mar', revenue: 2000, expenses: 3800 },
  { name: 'Apr', revenue: 2780, expenses: 3908 },
  { name: 'May', revenue: 1890, expenses: 4800 },
  { name: 'Jun', revenue: 2390, expenses: 3800 },
  { name: 'Jul', revenue: 3490, expenses: 4300 },
];

const topProducts = [
  { name: 'Laptop Pro', nameAr: 'لابتوب برو', sales: 400 },
  { name: 'Wireless Mouse', nameAr: 'ماوس لاسلكي', sales: 300 },
  { name: 'Cotton T-Shirt', nameAr: 'تيشيرت قطن', sales: 200 },
  { name: 'Olive Oil', nameAr: 'زيت زيتون', sales: 150 },
];

export function Dashboard() {
  const { t, lang } = useLanguage();
  const { currencyCode } = useErp();
  const navigate = useNavigate();

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat(lang === 'ar' ? (currencyCode === 'EGP' ? 'ar-EG' : 'ar-SA') : 'en-US', {
      style: 'currency',
      currency: currencyCode,
    }).format(amount);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <h1 className="text-2xl font-bold text-slate-800">{t('dashboard')}</h1>
        <div className="flex gap-2">
          <button 
            type="button"
            onClick={() => navigate('/pos')}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium text-sm transition-all shadow-sm active:scale-95 cursor-pointer"
          >
            + {t('newInvoice')}
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard 
          title={t('totalRevenue')} 
          amount={45231.89} 
          trend="+20.1%" 
          isPositive={true}
          icon={DollarSign}
          format={formatCurrency}
        />
        <KPICard 
          title={t('totalExpenses')} 
          amount={12234.50} 
          trend="-4.2%" 
          isPositive={false}
          icon={TrendingDown}
          format={formatCurrency}
        />
        <KPICard 
          title={t('netProfit')} 
          amount={32997.39} 
          trend="+12.5%" 
          isPositive={true}
          icon={TrendingUp}
          format={formatCurrency}
        />
        <KPICard 
          title={t('invoicesToday')} 
          amount={145} 
          trend="+12" 
          isPositive={true}
          icon={FileText}
          format={(v) => v.toString()}
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white p-6 rounded-xl border border-slate-100 shadow-sm">
          <h2 className="text-lg font-semibold mb-6">{t('revenueVsExpenses')}</h2>
          <div className="h-[300px] w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorExp" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6b7280' }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6b7280' }} dx={-10} />
                <CartesianGrid vertical={false} stroke="#e5e7eb" strokeDasharray="3 3" />
                <Tooltip 
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  labelStyle={{ color: '#374151', fontWeight: 600, marginBottom: '4px' }}
                />
                <Area type="monotone" dataKey="revenue" stroke="#2563eb" strokeWidth={2} fillOpacity={1} fill="url(#colorRev)" />
                <Area type="monotone" dataKey="expenses" stroke="#ef4444" strokeWidth={2} fillOpacity={1} fill="url(#colorExp)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm">
          <h2 className="text-lg font-semibold mb-6">{t('topProducts')}</h2>
          <div className="h-[300px] w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topProducts} layout="vertical" margin={{ top: 0, right: 0, left: 20, bottom: 0 }}>
                <XAxis type="number" hide />
                <YAxis dataKey={lang === 'ar' ? 'nameAr' : 'name'} type="category" axisLine={false} tickLine={false} width={100} tick={{ fontSize: 12, fill: '#374151', textAnchor: 'end' }} />
                <Tooltip cursor={{ fill: '#f3f4f6' }} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                <Bar dataKey="sales" fill="#3b82f6" radius={[0, 4, 4, 0]} barSize={24} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 bg-white flex justify-between items-center">
          <h2 className="text-lg font-semibold">{t('recentTransactions')}</h2>
          <button 
            type="button"
            onClick={() => navigate('/sales')}
            className="text-sm text-blue-600 font-bold hover:underline cursor-pointer"
          >
            {lang === 'ar' ? 'عرض الكل' : 'View All'}
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left rtl:text-right text-slate-400">
            <thead className="text-xs text-slate-400 uppercase bg-slate-50 border-b border-slate-100">
              <tr>
                <th scope="col" className="px-6 py-4 font-semibold">{t('reference')}</th>
                <th scope="col" className="px-6 py-4 font-semibold">{t('date')}</th>
                <th scope="col" className="px-6 py-4 font-semibold">{t('amount')}</th>
                <th scope="col" className="px-6 py-4 font-semibold">{t('status')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {mockTransactions.map((tx) => (
                <tr key={tx.id} className="bg-white hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4 font-medium text-slate-800">{tx.reference}</td>
                  <td className="px-6 py-4 text-slate-500">
                    {new Date(tx.date).toLocaleDateString(lang === 'ar' ? 'ar-SA' : 'en-US', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </td>
                  <td className="px-6 py-4 font-medium text-slate-800">
                    {formatCurrency(tx.amount)}
                  </td>
                  <td className="px-6 py-4">
                    <span className={cn(
                      "text-xs font-medium px-2.5 py-1 rounded-full",
                      tx.status === 'paid' ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/20" : 
                      tx.status === 'unpaid' ? "bg-red-50 text-red-700 ring-1 ring-red-600/20" :
                      "bg-amber-50 text-amber-700 ring-1 ring-amber-600/20"
                    )}>
                      {tx.status.toUpperCase()}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function KPICard({ title, amount, trend, isPositive, icon: Icon, format }: any) {
  return (
    <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm relative overflow-hidden group hover:shadow-md transition-shadow">
      <div className="flex justify-between items-start mb-4">
        <div>
          <p className="text-sm font-medium text-slate-400 mb-1">{title}</p>
          <h3 className="text-2xl font-bold text-slate-800 tracking-tight">{format(amount)}</h3>
        </div>
        <div className="p-3 bg-blue-50 text-blue-600 rounded-xl group-hover:bg-blue-600 group-hover:text-white transition-colors duration-300">
          <Icon className="w-5 h-5" />
        </div>
      </div>
      <div className="flex items-center text-sm">
        <span className={cn(
          "flex items-center font-medium px-1.5 py-0.5 rounded-md",
          isPositive ? 'text-emerald-700 bg-emerald-50' : 'text-red-700 bg-red-50'
        )}>
          {isPositive ? <ArrowUpRight className="w-3.5 h-3.5 mr-1" /> : <ArrowDownRight className="w-3.5 h-3.5 mr-1" />}
          {trend}
        </span>
        <span className="text-slate-400 ml-2 text-xs">vs last month</span>
      </div>
    </div>
  );
}
