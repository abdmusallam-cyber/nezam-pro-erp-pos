import React, { useState, useEffect, useRef } from 'react';
import { Search, Filter, X, Calendar } from 'lucide-react';
import { cn } from '../lib/utils';
import { useLanguage } from '../contexts/LanguageContext';

export interface AdvancedFilterSchema {
  key: string;
  label: string;
  type: 'text' | 'select' | 'date-range';
  options?: string[];
}

interface EnterpriseSearchProps<T> {
  data: T[];
  onFiltered: (filtered: T[]) => void;
  searchFields: Array<keyof T>;
  placeholder?: string;
  advancedSchema?: AdvancedFilterSchema[];
}

export function EnterpriseSearch<T extends Record<string, any>>({
  data,
  onFiltered,
  searchFields,
  placeholder = 'بحث واستعلام...',
  advancedSchema = []
}: EnterpriseSearchProps<T>) {
  const { dir, t } = useLanguage();
  const [query, setQuery] = useState('');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [advFilters, setAdvFilters] = useState<Record<string, string>>({});
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const inputRef = useRef<HTMLInputElement>(null);

  // Catch Ctrl + F shortcut
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'f') {
        e.preventDefault();
        if (inputRef.current) {
          inputRef.current.focus();
        }
        setShowAdvanced(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Filter application logic
  useEffect(() => {
    let result = [...data];

    // Standard & Wildcard query search
    if (query && query !== '*') {
      const q = query.trim().toLowerCase();

      // Wildcard rules
      const endsWithWildcard = q.endsWith('*');
      const startsWithWildcard = q.startsWith('*');

      result = result.filter(item => {
        return searchFields.some(field => {
          const val = String(item[field] || '').toLowerCase();
          if (!val) return false;

          if (startsWithWildcard && endsWithWildcard && q.length > 2) {
            // *ABC* -> contains ABC
            const inner = q.slice(1, -1);
            return val.includes(inner);
          } else if (endsWithWildcard && q.length > 1) {
            // ABC* -> starts with ABC
            const prefix = q.slice(0, -1);
            return val.startsWith(prefix);
          } else if (startsWithWildcard && q.length > 1) {
            // *ABC -> ends with ABC
            const suffix = q.slice(1);
            return val.endsWith(suffix);
          } else {
            // normal -> substring search
            return val.includes(q);
          }
        });
      });
    }

    // Advanced Schema Filter checks
    if (advancedSchema && advancedSchema.length > 0) {
      Object.entries(advFilters).forEach(([key, filterVal]) => {
        if (!filterVal) return;
        const lowerVal = String(filterVal).toLowerCase();

        result = result.filter(item => {
          const itemVal = String(item[key] || '').toLowerCase();
          return itemVal.includes(lowerVal);
        });
      });

      // Special Date Range search filtering if defined in schema
      if (startDate || endDate) {
        const dateKey = advancedSchema.find(s => s.type === 'date-range')?.key || 'date';
        result = result.filter(item => {
          const itemDateStr = item[dateKey];
          if (!itemDateStr) return true;
          const itemDate = new Date(itemDateStr);
          if (startDate) {
            const start = new Date(startDate);
            if (itemDate < start) return false;
          }
          if (endDate) {
            const end = new Date(endDate);
            // End of the day
            end.setHours(23, 59, 59, 999);
            if (itemDate > end) return false;
          }
          return true;
        });
      }
    }

    onFiltered(result);
  }, [data, query, advFilters, startDate, endDate, searchFields, advancedSchema, onFiltered]);

  const clearFilters = () => {
    setQuery('');
    setAdvFilters({});
    setStartDate('');
    setEndDate('');
  };

  const hasActiveFilters = query !== '' || Object.values(advFilters).some(v => v !== '') || startDate !== '' || endDate !== '';

  return (
    <div className="w-full space-y-3">
      {/* Search Input Bar */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className={cn("absolute top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400", dir === 'rtl' ? 'right-3' : 'left-3')} />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={placeholder}
            className={cn(
              "w-full bg-white border border-slate-300 rounded-lg py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-500 shadow-sm transition-all",
              dir === 'rtl' ? 'pl-4 pr-10' : 'pl-10 pr-4'
            )}
            title="Ctrl+F يفتح البحث المتقدم"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className={cn("absolute top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5", dir === 'rtl' ? 'left-3' : 'right-3')}
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {advancedSchema.length > 0 && (
          <button
            onClick={() => setShowAdvanced(!showAdvanced)}
            className={cn(
              "flex items-center gap-1.5 px-4 py-2 bg-white border border-slate-300 rounded-lg text-sm font-medium transition-colors hover:bg-slate-50",
              showAdvanced ? "border-blue-500 text-blue-600 bg-blue-50/10" : "text-slate-700"
            )}
          >
            <Filter className="h-4 w-4" />
            <span className="hidden sm:inline">بحث متقدم</span>
          </button>
        )}

        {hasActiveFilters && (
          <button
            onClick={clearFilters}
            className="px-3 py-2 text-red-600 hover:text-red-700 text-xs font-medium bg-red-50 hover:bg-red-100 rounded-lg transition-colors border border-red-200"
          >
            إعادة ضبط
          </button>
        )}
      </div>

      {/* Advanced Search Collapsible Panel */}
      {showAdvanced && advancedSchema.length > 0 && (
        <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 animate-fade-in shadow-inner">
          {advancedSchema.map(field => {
            if (field.type === 'select') {
              return (
                <div key={field.key} className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-600">{field.label}</label>
                  <select
                    value={advFilters[field.key] || ''}
                    onChange={(e) => setAdvFilters(prev => ({ ...prev, [field.key]: e.target.value }))}
                    className="w-full bg-white border border-slate-300 rounded-lg py-1.5 px-3 text-sm outline-none focus:border-blue-500"
                  >
                    <option value="">الكل</option>
                    {field.options?.map(opt => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                </div>
              );
            }

            if (field.type === 'date-range') {
              return (
                <div key={field.key} className="sm:col-span-2 grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-slate-600">من تاريخ</label>
                    <div className="relative">
                      <input
                        type="date"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        className="w-full bg-white border border-slate-300 rounded-lg py-1.5 px-3 text-sm outline-none focus:border-blue-500"
                      />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-slate-600">إلى تاريخ</label>
                    <div className="relative">
                      <input
                        type="date"
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                        className="w-full bg-white border border-slate-300 rounded-lg py-1.5 px-3 text-sm outline-none focus:border-blue-500"
                      />
                    </div>
                  </div>
                </div>
              );
            }

            return (
              <div key={field.key} className="space-y-1">
                <label className="block text-xs font-semibold text-slate-600">{field.label}</label>
                <input
                  type="text"
                  value={advFilters[field.key] || ''}
                  onChange={(e) => setAdvFilters(prev => ({ ...prev, [field.key]: e.target.value }))}
                  placeholder={`ابحث بـ ${field.label}...`}
                  className="w-full bg-white border border-slate-300 rounded-lg py-1.5 px-3 text-sm outline-none focus:border-blue-500"
                />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
