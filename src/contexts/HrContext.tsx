import React, { createContext, useContext, useState, useEffect } from 'react';
import { useErp } from './ErpContext';

// Interfaces
export interface EmployeeDocument {
  id: string;
  name: string;
  url: string;
  uploadDate: string;
}

export interface Employee {
  id: string;
  employeeCode: string;
  name: string;
  avatar?: string;
  nationalId: string;
  birthDate: string;
  gender: 'male' | 'female';
  socialStatus: string;
  phone: string;
  email: string;
  address: string;
  hireDate: string;
  branchId: string;
  departmentId: string;
  sectionId: string;
  positionId: string;
  managerId: string;
  contractType: 'limited' | 'unlimited';
  contractStartDate: string;
  contractEndDate: string;
  basicSalary: number;
  allowances: number; // Housing/Trans/etc.
  incentives: number;
  insurance: number; // Employee social security contribution
  status: 'active' | 'leave' | 'suspended' | 'resigned';
  leaveBalance: number;
  documents: EmployeeDocument[];
}

export interface Branch {
  id: string;
  code: string;
  name: string;
  status: 'active' | 'inactive';
}

export interface Department {
  id: string;
  branchId: string;
  name: string;
  managerId: string;
  status: 'active' | 'inactive';
}

export interface Section {
  id: string;
  departmentId: string;
  name: string;
  managerId: string;
  status: 'active' | 'inactive';
}

export interface Position {
  id: string;
  title: string;
  basicSalaryRange: string;
  status: 'active' | 'inactive';
}

export interface AttendanceRecord {
  id: string;
  employeeId: string;
  date: string;
  checkIn: string | null; // HH:MM
  checkOut: string | null; // HH:MM
  workHours: number;
  delayHours: number;
  overtimeHours: number;
  status: 'present' | 'absent' | 'leave' | 'holiday';
  checkInMethod: 'manual' | 'qr' | 'fingerprint' | null;
  checkOutMethod: 'manual' | 'qr' | 'fingerprint' | null;
}

export interface LeaveRequest {
  id: string;
  employeeId: string;
  leaveType: 'annual' | 'sick' | 'unpaid' | 'mission';
  startDate: string;
  endDate: string;
  days: number;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  approvedBy?: string;
  approvalDate?: string;
}

export interface LoanRequest {
  id: string;
  employeeId: string;
  amount: number;
  installments: number;
  monthlyDeduction: number;
  startDate: string;
  dueDate: string;
  paidAmount: number;
  status: 'pending' | 'approved' | 'rejected' | 'active' | 'paid';
}

export interface AdjustmentRecord {
  id: string;
  employeeId: string;
  type: 'reward' | 'incentive' | 'deduction' | 'penalty';
  amount: number;
  date: string;
  reason: string;
  status: 'pending' | 'approved' | 'applied';
}

export interface PayrollItem {
  employeeId: string;
  employeeCode: string;
  name: string;
  department: string;
  position: string;
  basicSalary: number;
  allowances: number;
  incentives: number;
  overtime: number;
  rewards: number;
  deductions: number;
  taxes: number;
  insurance: number;
  loans: number;
  penalties: number;
  totalAllowances: number;
  totalDeductions: number;
  netSalary: number;
}

export interface PayrollSheet {
  id: string;
  month: string; // YYYY-MM
  status: 'draft' | 'approved' | 'paid';
  createdDate: string;
  approvedDate?: string;
  paidDate?: string;
  items: PayrollItem[];
  journalEntryId?: string | null;
}

export type HrRole = 'admin' | 'hr_manager' | 'payroll_officer' | 'branch_manager' | 'employee';

interface HrContextType {
  employees: Employee[];
  branches: Branch[];
  departments: Department[];
  sections: Section[];
  positions: Position[];
  attendance: AttendanceRecord[];
  leaves: LeaveRequest[];
  loans: LoanRequest[];
  adjustments: AdjustmentRecord[];
  payrollSheets: PayrollSheet[];
  currentRole: HrRole;
  setCurrentRole: (role: HrRole) => void;

  // Employees CRUD
  addEmployee: (emp: Omit<Employee, 'id' | 'employeeCode' | 'leaveBalance' | 'documents'>) => void;
  editEmployee: (id: string, emp: Partial<Employee>) => void;
  deleteEmployee: (id: string) => void;
  archiveEmployee: (id: string) => void;
  addDocument: (employeeId: string, name: string, url: string) => void;
  deleteDocument: (employeeId: string, documentId: string) => void;

  // Org Structure CRUD
  addBranch: (b: Omit<Branch, 'id'>) => void;
  editBranch: (id: string, b: Partial<Branch>) => void;
  addDepartment: (d: Omit<Department, 'id'>) => void;
  editDepartment: (id: string, d: Partial<Department>) => void;
  addSection: (s: Omit<Section, 'id'>) => void;
  editSection: (id: string, s: Partial<Section>) => void;
  addPosition: (p: Omit<Position, 'id'>) => void;
  editPosition: (id: string, p: Partial<Position>) => void;

  // Attendance
  logCheckIn: (employeeId: string, time: string, method: 'manual' | 'qr' | 'fingerprint') => void;
  logCheckOut: (employeeId: string, time: string, method: 'manual' | 'qr' | 'fingerprint') => void;
  logManualAttendance: (employeeId: string, date: string, checkIn: string | null, checkOut: string | null, status: AttendanceRecord['status']) => void;

  // Leaves
  applyLeave: (l: Omit<LeaveRequest, 'id' | 'status'>) => void;
  approveLeave: (id: string, approver: string) => void;
  rejectLeave: (id: string) => void;

  // Loans
  applyLoan: (loan: Omit<LoanRequest, 'id' | 'paidAmount' | 'status'>) => void;
  approveLoan: (id: string) => void;
  rejectLoan: (id: string) => void;

  // Adjustments
  addAdjustment: (adj: Omit<AdjustmentRecord, 'id' | 'status'>) => void;
  approveAdjustment: (id: string) => void;

  // Payroll
  generatePayroll: (month: string) => void;
  approvePayroll: (id: string) => void;
  payPayroll: (id: string, sourceAccount: string) => void;
  deletePayroll: (id: string) => void;
}

const HrContext = createContext<HrContextType | undefined>(undefined);

export function HrProvider({ children }: { children: React.ReactNode }) {
  const { currencyCode, currencySymbol } = useErp();
  // Current active role for simulation
  const [currentRole, setCurrentRole] = useState<HrRole>(() => {
    const saved = localStorage.getItem('hr_current_role');
    return (saved as HrRole) || 'admin';
  });

  // 1. Branches State
  const [branches, setBranches] = useState<Branch[]>(() => {
    const saved = localStorage.getItem('hr_branches');
    if (saved) return JSON.parse(saved);
    return [
      { id: 'BR-1', code: 'BR-RUH', name: 'فرع الرياض الرئيسي', status: 'active' },
      { id: 'BR-2', code: 'BR-JED', name: 'فرع جدة الغربي', status: 'active' },
      { id: 'BR-3', code: 'BR-DMM', name: 'فرع الدمام الشرقي', status: 'active' }
    ];
  });

  // 2. Departments State
  const [departments, setDepartments] = useState<Department[]>(() => {
    const saved = localStorage.getItem('hr_departments');
    if (saved) return JSON.parse(saved);
    return [
      { id: 'DEPT-1', branchId: 'BR-1', name: 'الإدارة العامة والتشغيل', managerId: 'EMP-0001', status: 'active' },
      { id: 'DEPT-2', branchId: 'BR-1', name: 'إدارة المالية والحسابات', managerId: 'EMP-0002', status: 'active' },
      { id: 'DEPT-3', branchId: 'BR-1', name: 'إدارة المبيعات والتسويق', managerId: 'EMP-0003', status: 'active' }
    ];
  });

  // 3. Sections State
  const [sections, setSections] = useState<Section[]>(() => {
    const saved = localStorage.getItem('hr_sections');
    if (saved) return JSON.parse(saved);
    return [
      { id: 'SEC-1', departmentId: 'DEPT-2', name: 'قسم المراجعة والتدقيق المالي', managerId: 'EMP-0002', status: 'active' },
      { id: 'SEC-2', departmentId: 'DEPT-3', name: 'قسم تسويق منتجات التجزئة', managerId: 'EMP-0003', status: 'active' }
    ];
  });

  // 4. Positions State
  const [positions, setPositions] = useState<Position[]>(() => {
    const saved = localStorage.getItem('hr_positions');
    if (saved) return JSON.parse(saved);
    return [
      { id: 'POS-1', title: 'المدير التنفيذي', basicSalaryRange: '15000 - 30000', status: 'active' },
      { id: 'POS-2', title: 'مدير مالي رئيسي', basicSalaryRange: '12000 - 20000', status: 'active' },
      { id: 'POS-3', title: 'مدير تسويق ومبيعات', basicSalaryRange: '8000 - 15000', status: 'active' },
      { id: 'POS-4', title: 'محاسب عام أول', basicSalaryRange: '5000 - 8000', status: 'active' },
      { id: 'POS-5', title: 'أخصائي مبيعات كاشير', basicSalaryRange: '3500 - 5000', status: 'active' }
    ];
  });

  // 5. Employees State
  const [employees, setEmployees] = useState<Employee[]>(() => {
    const saved = localStorage.getItem('hr_employees');
    if (saved) return JSON.parse(saved);
    return [
      {
        id: 'EMP-0001',
        employeeCode: 'EMP-0001',
        name: 'عبد الرحمن الشثري',
        avatar: '',
        nationalId: '1023456789',
        birthDate: '1985-05-12',
        gender: 'male',
        socialStatus: 'متزوج',
        phone: '0501234567',
        email: 'ceo@nezam.com',
        address: 'الرياض - حي النخيل',
        hireDate: '2020-01-01',
        branchId: 'BR-1',
        departmentId: 'DEPT-1',
        sectionId: '',
        positionId: 'POS-1',
        managerId: '',
        contractType: 'unlimited',
        contractStartDate: '2020-01-01',
        contractEndDate: '',
        basicSalary: 25000,
        allowances: 5000,
        incentives: 2000,
        insurance: 2500,
        status: 'active',
        leaveBalance: 30,
        documents: [
          { id: 'doc-1', name: 'الهوية الوطنية المعمدة.pdf', url: '#', uploadDate: '2026-06-10' }
        ]
      },
      {
        id: 'EMP-0002',
        employeeCode: 'EMP-0002',
        name: 'سليمان خالد المحاسب',
        avatar: '',
        nationalId: '1034567890',
        birthDate: '1990-09-21',
        gender: 'male',
        socialStatus: 'متزوج',
        phone: '0502345678',
        email: 'finance@nezam.com',
        address: 'الرياض - حي الملقا',
        hireDate: '2021-03-15',
        branchId: 'BR-1',
        departmentId: 'DEPT-2',
        sectionId: 'SEC-1',
        positionId: 'POS-2',
        managerId: 'EMP-0001',
        contractType: 'unlimited',
        contractStartDate: '2021-03-15',
        contractEndDate: '',
        basicSalary: 14000,
        allowances: 3000,
        incentives: 1000,
        insurance: 1400,
        status: 'active',
        leaveBalance: 25,
        documents: []
      },
      {
        id: 'EMP-0003',
        employeeCode: 'EMP-0003',
        name: 'صالح فهد السديري',
        avatar: '',
        nationalId: '1045678901',
        birthDate: '1992-11-04',
        gender: 'male',
        socialStatus: 'أعزب',
        phone: '0503456789',
        email: 'sales@nezam.com',
        address: 'الرياض - حي الياسمين',
        hireDate: '2022-06-01',
        branchId: 'BR-1',
        departmentId: 'DEPT-3',
        sectionId: 'SEC-2',
        positionId: 'POS-3',
        managerId: 'EMP-0001',
        contractType: 'limited',
        contractStartDate: '2022-06-01',
        contractEndDate: '2027-06-01',
        basicSalary: 9500,
        allowances: 2000,
        incentives: 1500,
        insurance: 950,
        status: 'active',
        leaveBalance: 21,
        documents: []
      }
    ];
  });

  // 6. Attendance State
  const [attendance, setAttendance] = useState<AttendanceRecord[]>(() => {
    const saved = localStorage.getItem('hr_attendance');
    if (saved) return JSON.parse(saved);
    const today = new Date().toISOString().split('T')[0];
    return [
      {
        id: 'att-1',
        employeeId: 'EMP-0001',
        date: today,
        checkIn: '08:45',
        checkOut: '17:15',
        workHours: 8.5,
        delayHours: 0,
        overtimeHours: 0.25,
        status: 'present',
        checkInMethod: 'fingerprint',
        checkOutMethod: 'fingerprint'
      },
      {
        id: 'att-2',
        employeeId: 'EMP-0002',
        date: today,
        checkIn: '09:20',
        checkOut: null,
        workHours: 0,
        delayHours: 0.33, // 20 minutes delay
        overtimeHours: 0,
        status: 'present',
        checkInMethod: 'qr',
        checkOutMethod: null
      }
    ];
  });

  // 7. Leaves State
  const [leaves, setLeaves] = useState<LeaveRequest[]>(() => {
    const saved = localStorage.getItem('hr_leaves');
    if (saved) return JSON.parse(saved);
    return [
      {
        id: 'lv-1',
        employeeId: 'EMP-0003',
        leaveType: 'annual',
        startDate: '2026-06-20',
        endDate: '2026-06-25',
        days: 5,
        reason: 'إجازة سنوية للسفر والاستجمام',
        status: 'approved',
        approvedBy: 'عبد الرحمن الشثري',
        approvalDate: '2026-06-12'
      }
    ];
  });

  // 8. Loans State
  const [loans, setLoans] = useState<LoanRequest[]>(() => {
    const saved = localStorage.getItem('hr_loans');
    if (saved) return JSON.parse(saved);
    return [
      {
        id: 'loan-1',
        employeeId: 'EMP-0002',
        amount: 6000,
        installments: 3,
        monthlyDeduction: 2000,
        startDate: '2026-06-01',
        dueDate: '2026-09-01',
        paidAmount: 2000,
        status: 'active'
      }
    ];
  });

  // 9. Adjustments State
  const [adjustments, setAdjustments] = useState<AdjustmentRecord[]>(() => {
    const saved = localStorage.getItem('hr_adjustments');
    if (saved) return JSON.parse(saved);
    return [
      {
        id: 'adj-1',
        employeeId: 'EMP-0003',
        type: 'reward',
        amount: 500,
        date: '2026-06-14',
        reason: 'مكافأة تميز في مبيعات نهاية الأسبوع',
        status: 'approved'
      },
      {
        id: 'adj-2',
        employeeId: 'EMP-0002',
        type: 'penalty',
        amount: 350,
        date: '2026-06-10',
        reason: 'خصم بسبب غياب غير مبرر نصف يوم',
        status: 'approved'
      }
    ];
  });

  // 10. Payroll Sheets State
  const [payrollSheets, setPayrollSheets] = useState<PayrollSheet[]>(() => {
    const saved = localStorage.getItem('hr_payroll_sheets');
    if (saved) return JSON.parse(saved);
    return [];
  });

  // Sync state to localStorage
  useEffect(() => {
    localStorage.setItem('hr_current_role', currentRole);
  }, [currentRole]);

  useEffect(() => {
    localStorage.setItem('hr_branches', JSON.stringify(branches));
  }, [branches]);

  useEffect(() => {
    localStorage.setItem('hr_departments', JSON.stringify(departments));
  }, [departments]);

  useEffect(() => {
    localStorage.setItem('hr_sections', JSON.stringify(sections));
  }, [sections]);

  useEffect(() => {
    localStorage.setItem('hr_positions', JSON.stringify(positions));
  }, [positions]);

  useEffect(() => {
    localStorage.setItem('hr_employees', JSON.stringify(employees));
  }, [employees]);

  useEffect(() => {
    localStorage.setItem('hr_attendance', JSON.stringify(attendance));
  }, [attendance]);

  useEffect(() => {
    localStorage.setItem('hr_leaves', JSON.stringify(leaves));
  }, [leaves]);

  useEffect(() => {
    localStorage.setItem('hr_loans', JSON.stringify(loans));
  }, [loans]);

  useEffect(() => {
    localStorage.setItem('hr_adjustments', JSON.stringify(adjustments));
  }, [adjustments]);

  useEffect(() => {
    localStorage.setItem('hr_payroll_sheets', JSON.stringify(payrollSheets));
  }, [payrollSheets]);

  // --- EMPLOYEES CRUD ---
  const addEmployee = (empData: Omit<Employee, 'id' | 'employeeCode' | 'leaveBalance' | 'documents'>) => {
    const nextSeq = employees.length + 1;
    const employeeCode = `EMP-${nextSeq.toString().padStart(4, '0')}`;
    const newEmp: Employee = {
      ...empData,
      id: employeeCode,
      employeeCode,
      leaveBalance: 30, // Default leave balance
      documents: []
    };
    setEmployees(prev => [newEmp, ...prev]);
  };

  const editEmployee = (id: string, empData: Partial<Employee>) => {
    setEmployees(prev => prev.map(e => e.id === id ? { ...e, ...empData } : e));
  };

  const deleteEmployee = (id: string) => {
    if (confirm('هل أنت متأكد من حذف الموظف نهائياً؟')) {
      setEmployees(prev => prev.filter(e => e.id !== id));
    }
  };

  const archiveEmployee = (id: string) => {
    setEmployees(prev => prev.map(e => e.id === id ? { ...e, status: 'resigned' } : e));
  };

  const addDocument = (employeeId: string, name: string, url: string) => {
    const newDoc: EmployeeDocument = {
      id: `doc-${Date.now()}`,
      name,
      url: url || '#',
      uploadDate: new Date().toISOString().split('T')[0]
    };
    setEmployees(prev => prev.map(e => {
      if (e.id === employeeId) {
        return { ...e, documents: [...e.documents, newDoc] };
      }
      return e;
    }));
  };

  const deleteDocument = (employeeId: string, documentId: string) => {
    setEmployees(prev => prev.map(e => {
      if (e.id === employeeId) {
        return { ...e, documents: e.documents.filter(d => d.id !== documentId) };
      }
      return e;
    }));
  };

  // --- ORG STRUCTURE CRUD ---
  const addBranch = (b: Omit<Branch, 'id'>) => {
    const id = `BR-${branches.length + 1}`;
    setBranches(prev => [...prev, { ...b, id }]);
  };

  const editBranch = (id: string, b: Partial<Branch>) => {
    setBranches(prev => prev.map(x => x.id === id ? { ...x, ...b } : x));
  };

  const addDepartment = (d: Omit<Department, 'id'>) => {
    const id = `DEPT-${departments.length + 1}`;
    setDepartments(prev => [...prev, { ...d, id }]);
  };

  const editDepartment = (id: string, d: Partial<Department>) => {
    setDepartments(prev => prev.map(x => x.id === id ? { ...x, ...d } : x));
  };

  const addSection = (s: Omit<Section, 'id'>) => {
    const id = `SEC-${sections.length + 1}`;
    setSections(prev => [...prev, { ...s, id }]);
  };

  const editSection = (id: string, s: Partial<Section>) => {
    setSections(prev => prev.map(x => x.id === id ? { ...x, ...s } : x));
  };

  const addPosition = (p: Omit<Position, 'id'>) => {
    const id = `POS-${positions.length + 1}`;
    setPositions(prev => [...prev, { ...p, id }]);
  };

  const editPosition = (id: string, p: Partial<Position>) => {
    setPositions(prev => prev.map(x => x.id === id ? { ...x, ...p } : x));
  };

  // --- ATTENDANCE ---
  const logCheckIn = (employeeId: string, time: string, method: 'manual' | 'qr' | 'fingerprint') => {
    const today = new Date().toISOString().split('T')[0];
    
    // Check if record already exists
    const existingIdx = attendance.findIndex(a => a.employeeId === employeeId && a.date === today);
    
    // official shift start is 09:00
    const [h, m] = time.split(':').map(Number);
    const checkInMins = h * 60 + m;
    const officialStartMins = 9 * 60; // 09:00 AM
    const delayMins = Math.max(0, checkInMins - officialStartMins);
    const delayHours = Number((delayMins / 60).toFixed(2));

    if (existingIdx > -1) {
      // update
      setAttendance(prev => {
        const copy = [...prev];
        copy[existingIdx] = {
          ...copy[existingIdx],
          checkIn: time,
          delayHours,
          status: 'present',
          checkInMethod: method
        };
        return copy;
      });
    } else {
      // create
      const newRec: AttendanceRecord = {
        id: `att-${Date.now()}`,
        employeeId,
        date: today,
        checkIn: time,
        checkOut: null,
        workHours: 0,
        delayHours,
        overtimeHours: 0,
        status: 'present',
        checkInMethod: method,
        checkOutMethod: null
      };
      setAttendance(prev => [newRec, ...prev]);
    }
  };

  const logCheckOut = (employeeId: string, time: string, method: 'manual' | 'qr' | 'fingerprint') => {
    const today = new Date().toISOString().split('T')[0];
    const existingIdx = attendance.findIndex(a => a.employeeId === employeeId && a.date === today);

    if (existingIdx === -1) {
      alert('لم يتم تسجيل الدخول اليوم لهذا الموظف أولاً!');
      return;
    }

    const rec = attendance[existingIdx];
    if (!rec.checkIn) {
      alert('لم يتم تسجيل الدخول اليوم لهذا الموظف أولاً!');
      return;
    }

    // Work hours calculation
    const [inH, inM] = rec.checkIn.split(':').map(Number);
    const [outH, outM] = time.split(':').map(Number);
    const checkInMins = inH * 60 + inM;
    const checkOutMins = outH * 60 + outM;
    const workedMins = Math.max(0, checkOutMins - checkInMins);
    const workHours = Number((workedMins / 60).toFixed(2));

    // Overtime calculation: if checkout is after 17:00 (5:00 PM)
    const officialEndMins = 17 * 60;
    const otMins = Math.max(0, checkOutMins - officialEndMins);
    const overtimeHours = Number((otMins / 60).toFixed(2));

    setAttendance(prev => {
      const copy = [...prev];
      copy[existingIdx] = {
        ...copy[existingIdx],
        checkOut: time,
        workHours,
        overtimeHours,
        checkOutMethod: method
      };
      return copy;
    });
  };

  const logManualAttendance = (
    employeeId: string,
    date: string,
    checkIn: string | null,
    checkOut: string | null,
    status: AttendanceRecord['status']
  ) => {
    // Calculate delay and work hours if values provided
    let delayHours = 0;
    let workHours = 0;
    let overtimeHours = 0;

    if (status === 'present' && checkIn) {
      const [h, m] = checkIn.split(':').map(Number);
      const checkInMins = h * 60 + m;
      const officialStartMins = 9 * 60; // 09:00 AM
      const delayMins = Math.max(0, checkInMins - officialStartMins);
      delayHours = Number((delayMins / 60).toFixed(2));

      if (checkOut) {
        const [outH, outM] = checkOut.split(':').map(Number);
        const checkOutMins = outH * 60 + outM;
        const workedMins = Math.max(0, checkOutMins - checkInMins);
        workHours = Number((workedMins / 60).toFixed(2));

        const officialEndMins = 17 * 60;
        const otMins = Math.max(0, checkOutMins - officialEndMins);
        overtimeHours = Number((otMins / 60).toFixed(2));
      }
    }

    const existingIdx = attendance.findIndex(a => a.employeeId === employeeId && a.date === date);

    if (existingIdx > -1) {
      setAttendance(prev => {
        const copy = [...prev];
        copy[existingIdx] = {
          ...copy[existingIdx],
          checkIn,
          checkOut,
          status,
          delayHours,
          workHours,
          overtimeHours,
          checkInMethod: checkIn ? 'manual' : null,
          checkOutMethod: checkOut ? 'manual' : null
        };
        return copy;
      });
    } else {
      const newRec: AttendanceRecord = {
        id: `att-${Date.now()}`,
        employeeId,
        date,
        checkIn,
        checkOut,
        workHours,
        delayHours,
        overtimeHours,
        status,
        checkInMethod: checkIn ? 'manual' : null,
        checkOutMethod: checkOut ? 'manual' : null
      };
      setAttendance(prev => [newRec, ...prev]);
    }
  };

  // --- LEAVES ---
  const applyLeave = (leaveData: Omit<LeaveRequest, 'id' | 'status'>) => {
    const newReq: LeaveRequest = {
      ...leaveData,
      id: `lv-${Date.now()}`,
      status: 'pending'
    };
    setLeaves(prev => [newReq, ...prev]);
  };

  const approveLeave = (id: string, approver: string) => {
    const leaveReq = leaves.find(l => l.id === id);
    if (!leaveReq) return;

    // Deduct leave days from employee balance
    setEmployees(prevEmps => prevEmps.map(emp => {
      if (emp.id === leaveReq.employeeId) {
        // deduct from balance
        return {
          ...emp,
          leaveBalance: Math.max(0, emp.leaveBalance - leaveReq.days),
          status: 'leave' // Temp change status to leave
        };
      }
      return emp;
    }));

    setLeaves(prev => prev.map(l => {
      if (l.id === id) {
        return {
          ...l,
          status: 'approved',
          approvedBy: approver,
          approvalDate: new Date().toISOString().split('T')[0]
        };
      }
      return l;
    }));

    // Auto-create attendance record as "leave" for the leave duration
    let cur = new Date(leaveReq.startDate);
    const end = new Date(leaveReq.endDate);
    const attendanceLogs: AttendanceRecord[] = [];

    while (cur <= end) {
      const dateStr = cur.toISOString().split('T')[0];
      attendanceLogs.push({
        id: `att-lv-${Date.now()}-${cur.getTime()}`,
        employeeId: leaveReq.employeeId,
        date: dateStr,
        checkIn: null,
        checkOut: null,
        workHours: 0,
        delayHours: 0,
        overtimeHours: 0,
        status: 'leave',
        checkInMethod: null,
        checkOutMethod: null
      });
      cur.setDate(cur.getDate() + 1);
    }

    setAttendance(prev => [...attendanceLogs, ...prev]);
  };

  const rejectLeave = (id: string) => {
    setLeaves(prev => prev.map(l => l.id === id ? { ...l, status: 'rejected' } : l));
  };

  // --- LOANS ---
  const applyLoan = (loanData: Omit<LoanRequest, 'id' | 'paidAmount' | 'status'>) => {
    const newLoan: LoanRequest = {
      ...loanData,
      id: `loan-${Date.now()}`,
      paidAmount: 0,
      status: 'pending'
    };
    setLoans(prev => [newLoan, ...prev]);
  };

  const approveLoan = (id: string) => {
    setLoans(prev => prev.map(l => l.id === id ? { ...l, status: 'active' } : l));
  };

  const rejectLoan = (id: string) => {
    setLoans(prev => prev.map(l => l.id === id ? { ...l, status: 'rejected' } : l));
  };

  // --- ADJUSTMENTS ---
  const addAdjustment = (adjData: Omit<AdjustmentRecord, 'id' | 'status'>) => {
    const newAdj: AdjustmentRecord = {
      ...adjData,
      id: `adj-${Date.now()}`,
      status: 'pending'
    };
    setAdjustments(prev => [newAdj, ...prev]);
  };

  const approveAdjustment = (id: string) => {
    setAdjustments(prev => prev.map(a => a.id === id ? { ...a, status: 'approved' } : a));
  };

  // --- PAYROLL REGISTER & INTEGRATION ---
  const generatePayroll = (month: string) => {
    // 1. Calculate values for all active employees
    const payrollItems: PayrollItem[] = employees
      .filter(e => e.status !== 'resigned')
      .map(emp => {
        const basic = emp.basicSalary;
        const allowances = emp.allowances;
        const incentives = emp.incentives;

        // Calculate OT from attendance
        // OT pay = hourly rate * overtimeHours * 1.5
        // Hourly rate = BasicSalary / 30 / 8
        const hourlyRate = (basic / 30 / 8);
        const empAttendance = attendance.filter(a => a.employeeId === emp.id && a.date.startsWith(month));
        
        const totalOtHours = empAttendance.reduce((sum, a) => sum + (a.overtimeHours || 0), 0);
        const overtimePay = Number((totalOtHours * hourlyRate * 1.5).toFixed(2));

        // Delay / Absence deductions
        const totalDelayHours = empAttendance.reduce((sum, a) => sum + (a.delayHours || 0), 0);
        const delayDeduction = Number((totalDelayHours * hourlyRate).toFixed(2));

        const absentDays = empAttendance.filter(a => a.status === 'absent').length;
        const absenceDeduction = Number((absentDays * (basic / 30)).toFixed(2));

        const totalDeductionsHours = delayDeduction + absenceDeduction;

        // Approved adjustments (rewards / penalties) for this month
        const empAdjs = adjustments.filter(
          a => a.employeeId === emp.id && a.status === 'approved' && a.date.startsWith(month)
        );
        const rewards = empAdjs.filter(a => a.type === 'reward' || a.type === 'incentive').reduce((s, a) => s + a.amount, 0);
        const penalties = empAdjs.filter(a => a.type === 'deduction' || a.type === 'penalty').reduce((s, a) => s + a.amount, 0);

        // Loan installment deduction if active
        const activeLoan = loans.find(l => l.employeeId === emp.id && l.status === 'active');
        const loanInstallment = activeLoan ? activeLoan.monthlyDeduction : 0;

        // Social security & taxes
        const insurance = emp.insurance; // social security
        const taxes = Number((basic * 0.05).toFixed(2)); // flat 5% simulated income tax/VAT/withholding

        // Computations
        const totalAllowances = basic + allowances + incentives + overtimePay + rewards;
        const totalDeductions = Number((insurance + taxes + totalDeductionsHours + loanInstallment + penalties).toFixed(2));
        const netSalary = Math.max(0, Number((totalAllowances - totalDeductions).toFixed(2)));

        const deptName = departments.find(d => d.id === emp.departmentId)?.name || 'غير محدد';
        const posTitle = positions.find(p => p.id === emp.positionId)?.title || 'غير محدد';

        return {
          employeeId: emp.id,
          employeeCode: emp.employeeCode,
          name: emp.name,
          department: deptName,
          position: posTitle,
          basicSalary: basic,
          allowances: allowances,
          incentives: incentives,
          overtime: overtimePay,
          rewards,
          deductions: totalDeductionsHours,
          taxes,
          insurance,
          loans: loanInstallment,
          penalties,
          totalAllowances,
          totalDeductions,
          netSalary
        };
      });

    // Check if payroll sheet already exists for this month
    const existingSheet = payrollSheets.find(p => p.month === month);
    if (existingSheet) {
      if (existingSheet.status !== 'draft') {
        alert('مسير الرواتب لهذا الشهر معتمد أو مدفوع بالفعل ولا يمكن إعادة توليده!');
        return;
      }
      // Overwrite
      setPayrollSheets(prev => prev.map(p => p.month === month ? {
        ...p,
        items: payrollItems,
        createdDate: new Date().toISOString().split('T')[0]
      } : p));
    } else {
      // Create new
      const newSheet: PayrollSheet = {
        id: `PAY-${month}-${Date.now().toString().slice(-4)}`,
        month,
        status: 'draft',
        createdDate: new Date().toISOString().split('T')[0],
        items: payrollItems
      };
      setPayrollSheets(prev => [newSheet, ...prev]);
    }
  };

  const approvePayroll = (id: string) => {
    setPayrollSheets(prev => prev.map(p => {
      if (p.id === id) {
        return {
          ...p,
          status: 'approved',
          approvedDate: new Date().toISOString().split('T')[0]
        };
      }
      return p;
    }));
  };

  const payPayroll = (id: string, sourceAccount: string) => {
    const sheet = payrollSheets.find(p => p.id === id);
    if (!sheet) return;

    if (sheet.status === 'paid') {
      alert('هذا المسير مدفوع بالفعل!');
      return;
    }

    const netSalarySum = sheet.items.reduce((sum, item) => sum + item.netSalary, 0);
    const totalAllowancesSum = sheet.items.reduce((sum, item) => sum + item.totalAllowances, 0);
    const totalDeductionsSum = sheet.items.reduce((sum, item) => sum + item.totalDeductions, 0);

    // 1. Post Journal Entry to localstorage accounting list (`generic_page_قيد اليومية`)
    const jvKey = 'generic_page_قيد اليومية';
    const savedJvs = localStorage.getItem(jvKey);
    let jvsList = savedJvs ? JSON.parse(savedJvs) : [
      { id: '1', entry_id: 'JV-2026-0089', ref_no: 'REF-8877', date: '2026-06-10', description: 'إثبات مصروف الإيجار السنوي الدوري لفرع جدة لشهر يونيو واستحقاقه للمستلِم المالي', value: '18,000 SAR', status: 'معتمد ومرحل بالدفاتر التاريخية' }
    ];

    const jvId = `JV-PAY-${sheet.month}`;
    const newJv = {
      id: `jv-${Date.now()}`,
      entry_id: jvId,
      ref_no: sheet.id,
      date: new Date().toISOString().split('T')[0],
      description: `قيد صرف رواتب الموظفين لشهر ${sheet.month} - إجمالي مستحقات: ${totalAllowancesSum.toLocaleString()} ${currencySymbol}، استقطاعات: ${totalDeductionsSum.toLocaleString()} ${currencySymbol}، صافي مدفوع: ${netSalarySum.toLocaleString()} ${currencySymbol}`,
      value: `${netSalarySum.toLocaleString()} ${currencyCode}`,
      status: 'معتمد ومرحل بالدفاتر التاريخية'
    };

    jvsList = [newJv, ...jvsList];
    localStorage.setItem(jvKey, JSON.stringify(jvsList));

    // 2. Post Cash Voucher to localstorage cash list (`generic_page_استلام وصرف النقدية والدفع`)
    const cashKey = 'generic_page_استلام وصرف النقدية والدفع';
    const savedVouchers = localStorage.getItem(cashKey);
    let vouchersList = savedVouchers ? JSON.parse(savedVouchers) : [
      { id: '1', voucher_no: 'VCH-RP-1001', type: 'سند قبض واستلام نقدية', recipient: 'مؤسسة الرياض للتوريد والتعقيد الرقمي', date: '2026-06-12', amount: '22,400 SAR', payment_method: 'تحويل مصرفية سريع لبنك الراجحي', status: 'معتمد ومرحل بالكامل' }
    ];

    const vchNo = `VCH-PAY-${sheet.month}`;
    const newVch = {
      id: `vch-${Date.now()}`,
      voucher_no: vchNo,
      type: 'سند صرف نقدي',
      recipient: `مسير رواتب الموظفين لشهر ${sheet.month}`,
      date: new Date().toISOString().split('T')[0],
      amount: `${netSalarySum.toLocaleString()} ${currencyCode}`,
      payment_method: sourceAccount || 'نقد من صندوق فرع الرياض',
      status: 'معتمد ومرحل بالكامل'
    };

    vouchersList = [newVch, ...vouchersList];
    localStorage.setItem(cashKey, JSON.stringify(vouchersList));

    // 3. Mark sheet as paid
    setPayrollSheets(prev => prev.map(p => {
      if (p.id === id) {
        return {
          ...p,
          status: 'paid',
          paidDate: new Date().toISOString().split('T')[0],
          journalEntryId: jvId
        };
      }
      return p;
    }));

    // 4. Update adjustments state to applied
    const appliedEmpIds = sheet.items.map(i => i.employeeId);
    setAdjustments(prev => prev.map(a => {
      if (appliedEmpIds.includes(a.employeeId) && a.status === 'approved' && a.date.startsWith(sheet.month)) {
        return { ...a, status: 'applied' };
      }
      return a;
    }));

    // 5. Update active loan balances
    setLoans(prevLoans => prevLoans.map(loan => {
      const item = sheet.items.find(i => i.employeeId === loan.employeeId);
      if (item && loan.status === 'active' && item.loans > 0) {
        const nextPaid = loan.paidAmount + item.loans;
        return {
          ...loan,
          paidAmount: nextPaid,
          status: nextPaid >= loan.amount ? 'paid' : 'active'
        };
      }
      return loan;
    }));

    alert(`تم صرف المسير بنجاح! تم إنشاء القيد اليومي المالي برقم ${jvId} وسند صرف النقدية برقم ${vchNo} وتم ترحيل الحسابات وتحديث أرصدة الخزينة العامة.`);
  };

  const deletePayroll = (id: string) => {
    const sheet = payrollSheets.find(p => p.id === id);
    if (sheet && sheet.status === 'paid') {
      alert('لا يمكن حذف مسير رواتب تم صرفه وتثبيت قيوده المالية بالفعل!');
      return;
    }
    setPayrollSheets(prev => prev.filter(p => p.id !== id));
  };

  return (
    <HrContext.Provider value={{
      employees,
      branches,
      departments,
      sections,
      positions,
      attendance,
      leaves,
      loans,
      adjustments,
      payrollSheets,
      currentRole,
      setCurrentRole,

      addEmployee,
      editEmployee,
      deleteEmployee,
      archiveEmployee,
      addDocument,
      deleteDocument,

      addBranch,
      editBranch,
      addDepartment,
      editDepartment,
      addSection,
      editSection,
      addPosition,
      editPosition,

      logCheckIn,
      logCheckOut,
      logManualAttendance,

      applyLeave,
      approveLeave,
      rejectLeave,

      applyLoan,
      approveLoan,
      rejectLoan,

      addAdjustment,
      approveAdjustment,

      generatePayroll,
      approvePayroll,
      payPayroll,
      deletePayroll
    }}>
      {children}
    </HrContext.Provider>
  );
}

export const useHr = () => {
  const context = useContext(HrContext);
  if (!context) throw new Error('useHr must be used within HrProvider');
  return context;
};
