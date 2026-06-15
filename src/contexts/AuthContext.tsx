import React, { createContext, useContext, useState, useEffect } from 'react';

export interface AppUser {
  id: string;
  username: string;
  name: string;
  email: string;
  role: 'admin' | 'cashier';
  password?: string;
  // If cashier role, reference to their pos data
  cashierId?: string;
  posBranchId?: string;
  posBranchName?: string;
  permissions?: {
    openSaleScreen: boolean;
    createInvoice: boolean;
    deductStock: boolean;
    printInvoice: boolean;
    closeShift: boolean;
    deleteInvoices: boolean;
  };
}

interface AuthContextType {
  user: AppUser | null;
  usersList: AppUser[];
  login: (usernameOrEmail: string, passwordInput: string) => { success: boolean; message?: string };
  logout: () => void;
  addAdminUser: (u: Omit<AppUser, 'id' | 'role'> & { password?: string }) => { success: boolean; message?: string };
  updateAdminUser: (username: string, updatedFields: Partial<AppUser>) => void;
  deleteAdminUser: (username: string) => void;
  changeUserPassword: (username: string, oldPasswordInput: string, newPasswordInput: string) => { success: boolean; message?: string };
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const DEFAULT_ADMIN_KEY = 'erp_admin_users_v1';
const CURRENT_USER_KEY = 'erp_current_auth_user_v1';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [usersList, setUsersList] = useState<AppUser[]>([]);

  // Load from database (localStorage) on mount
  useEffect(() => {
    // Standard default Admin Account
    const defaultAdmins: AppUser[] = [
      {
        id: 'user-admin',
        username: 'admin',
        name: 'المدير العام (Admin)',
        email: 'admin@system.com',
        role: 'admin',
        password: 'admin123'
      }
    ];

    const savedAdmins = localStorage.getItem(DEFAULT_ADMIN_KEY);
    if (savedAdmins) {
      try {
        setUsersList(JSON.parse(savedAdmins));
      } catch (e) {
        setUsersList(defaultAdmins);
        localStorage.setItem(DEFAULT_ADMIN_KEY, JSON.stringify(defaultAdmins));
      }
    } else {
      setUsersList(defaultAdmins);
      localStorage.setItem(DEFAULT_ADMIN_KEY, JSON.stringify(defaultAdmins));
    }

    const activeUser = localStorage.getItem(CURRENT_USER_KEY);
    if (activeUser) {
      try {
        setUser(JSON.parse(activeUser));
      } catch (e) {
        setUser(null);
      }
    }
  }, []);

  const login = (usernameOrEmail: string, passwordInput: string) => {
    const term = usernameOrEmail.trim().toLowerCase();
    const pass = passwordInput;

    // 1. Check in configured Admin List
    const matchAdmin = usersList.find(
      u => (u.username.toLowerCase() === term || u.email.toLowerCase() === term) && u.role === 'admin'
    );

    if (matchAdmin) {
      if (matchAdmin.password === pass) {
        const sessionUser = { ...matchAdmin };
        delete sessionUser.password; // Do not leak password to session state
        setUser(sessionUser);
        localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(sessionUser));
        return { success: true };
      } else {
        return { success: false, message: 'كلمة المرور المدخلة غير صحيحة' };
      }
    }

    // 2. Check if it's a Cashier (linked POS terminal integration)
    // List of pre-configured cashiers we also permit to log in with a standard or custom password!
    // To provide a robust integration, let's look up cashiers list
    const fallbackCashiers = [
      { id: 'CSH-1', name: 'أحمد العتيبي', email: 'ahmed@system.com', phone: '0598887771', posBranchId: 'BR-1', posBranchName: 'نقاط بيع الإدارة الرئيسي' },
      { id: 'CSH-2', name: 'سارة الشمري', email: 'sara@system.com', phone: '0598887772', posBranchId: 'BR-2', posBranchName: 'نقطة بيع فرع الياسمين' },
      { id: 'CSH-3', name: 'عبدالرحمن مسلّم', email: 'abd@system.com', phone: '0598887773', posBranchId: 'BR-2', posBranchName: 'نقطة بيع فرع الياسمين' }
    ];

    const matchCsh = fallbackCashiers.find(c => c.email.toLowerCase() === term || c.phone === term);
    if (matchCsh) {
      // Allow cashiers with password input "123123" or "admin123"
      if (pass === '123123' || pass === 'admin123' || pass === 'cashier123') {
        const cashierSession: AppUser = {
          id: matchCsh.id,
          username: matchCsh.email.split('@')[0],
          name: matchCsh.name,
          email: matchCsh.email,
          role: 'cashier',
          cashierId: matchCsh.id,
          posBranchId: matchCsh.posBranchId,
          posBranchName: matchCsh.posBranchName,
          permissions: {
            openSaleScreen: true,
            createInvoice: true,
            deductStock: matchCsh.id !== 'CSH-3', // match POS.tsx permissions state
            printInvoice: true,
            closeShift: matchCsh.id !== 'CSH-3',
            deleteInvoices: false
          }
        };
        setUser(cashierSession);
        localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(cashierSession));
        return { success: true };
      } else {
        return { success: false, message: 'كلمة مرور الكاشير المُدخلة غير صحيحة (افتراضي: 123123)' };
      }
    }

    return { success: false, message: 'اسم المستخدم أو البريد الإلكتروني غير مسجل في النظام' };
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem(CURRENT_USER_KEY);
  };

  const addAdminUser = (u: Omit<AppUser, 'id' | 'role'> & { password?: string }) => {
    if (usersList.some(user => user.username.toLowerCase() === u.username.toLowerCase() || user.email.toLowerCase() === u.email.toLowerCase())) {
      return { success: false, message: 'اسم المستخدم أو البريد هذا مسجل بالفعل' };
    }

    const newUser: AppUser = {
      ...u,
      id: `admin-${Date.now()}`,
      role: 'admin',
      password: u.password || 'admin123'
    };

    const nextList = [...usersList, newUser];
    setUsersList(nextList);
    localStorage.setItem(DEFAULT_ADMIN_KEY, JSON.stringify(nextList));
    return { success: true };
  };

  const updateAdminUser = (username: string, updatedFields: Partial<AppUser>) => {
    const nextList = usersList.map(u => {
      if (u.username === username) {
        return { ...u, ...updatedFields };
      }
      return u;
    });
    setUsersList(nextList);
    localStorage.setItem(DEFAULT_ADMIN_KEY, JSON.stringify(nextList));

    // Update current session if matching
    if (user && user.username === username) {
      const nextSession = { ...user, ...updatedFields };
      delete nextSession.password;
      setUser(nextSession);
      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(nextSession));
    }
  };

  const deleteAdminUser = (username: string) => {
    if (username === 'admin') {
      alert('لا يمكنك حذف الحساب الرئيسي للمسؤول العام!');
      return;
    }
    const nextList = usersList.filter(u => u.username !== username);
    setUsersList(nextList);
    localStorage.setItem(DEFAULT_ADMIN_KEY, JSON.stringify(nextList));
  };

  const changeUserPassword = (username: string, oldPasswordInput: string, newPasswordInput: string) => {
    const match = usersList.find(u => u.username === username);
    if (!match) {
      return { success: false, message: 'المستخدم غير موجود' };
    }

    if (match.password !== oldPasswordInput) {
      return { success: false, message: 'كلمة المرور القديمة المدخلة خاطئة' };
    }

    updateAdminUser(username, { password: newPasswordInput });
    return { success: true };
  };

  return (
    <AuthContext.Provider value={{
      user,
      usersList,
      login,
      logout,
      addAdminUser,
      updateAdminUser,
      deleteAdminUser,
      changeUserPassword
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return context;
}
