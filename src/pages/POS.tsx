import React, { useState, useMemo, useEffect } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';
import { useErp } from '../contexts/ErpContext';
import { useLocation, useNavigate } from 'react-router-dom';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { 
  Search, 
  Trash2, 
  Plus, 
  Minus, 
  CreditCard, 
  Banknote, 
  Printer,
  X,
  UserPlus,
  MoreVertical,
  PlusCircle,
  Edit3,
  Archive,
  Lock,
  Unlock,
  Store,
  Users,
  Terminal,
  Clock,
  CheckCircle,
  FileText,
  AlertCircle,
  Calculator,
  RefreshCw,
  TrendingUp,
  Sliders,
  Sparkles,
  ArrowLeftRight,
  ShieldCheck,
  ShoppingBag,
  Ticket,
  ListFilter,
  DollarSign,
  Layers,
  ChevronDown
} from 'lucide-react';
import { mockProducts, mockCategories } from '../data/mockData';
import { Product } from '../types';
import { cn } from '../lib/utils';

// Definition of interfaces for strict compliance
interface POSBranch {
  id: string;
  code: string;
  name: string;
  type: 'main' | 'sub';
  warehouseId: string;
  warehouseName: string;
  location: string;
  phone: string;
  status: 'active' | 'suspended';
  cashierCount: number;
  dailySales: number;
  allowUniversalWarehouses: boolean;
}

interface Cashier {
  id: string;
  name: string;
  email: string;
  phone: string;
  posBranchId: string;
  posBranchName: string;
  status: 'active' | 'suspended';
  lastLogin: string;
  permissions: {
    openSaleScreen: boolean;
    createInvoice: boolean;
    deductStock: boolean;
    printInvoice: boolean;
    closeShift: boolean;
    deleteInvoices: boolean;
  };
}

interface CashierShift {
  id: string;
  cashierId: string;
  cashierName: string;
  branchId: string;
  branchName: string;
  startTime: string;
  endTime?: string;
  openingFloat: number;
  expectedDrawer: number;
  actualDrawer?: number;
  totalSales: number;
  ordersCount: number;
  variance?: number;
  status: 'open' | 'closed';
}

interface CartItem extends Product {
  cartQuantity: number;
}

interface PosSale {
  id: string;
  invoiceNumber: string;
  timestamp: string;
  cashierName: string;
  branchName: string;
  warehouseName: string;
  items: CartItem[];
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  paymentMethod: 'cash' | 'card' | 'transfer';
}

interface SuspendedInvoice {
  id: string;
  customerName: string;
  items: CartItem[];
  discount: number;
  timeAdded: string;
}

export function POS() {
  const { lang, dir } = useLanguage();
  const { user } = useAuth();
  const { 
    items: erpItems, 
    stores: erpStores, 
    stockBalances, 
    setStockBalances, 
    setStockMovements, 
    addInvoice, 
    currencyCode, 
    currencySymbol 
  } = useErp();
  const location = useLocation();
  const navigate = useNavigate();

  // Determine active view based on sub-route path
  const getActiveView = () => {
    const path = location.pathname;
    if (path.includes('/pos/terminal')) return 'terminal';
    if (path.includes('/pos/branches')) return 'branches';
    if (path.includes('/pos/cashiers')) return 'cashiers';
    if (path.includes('/pos/shifts')) return 'shifts';
    if (path.includes('/pos/analytics')) return 'analytics';
    return 'terminal'; // default to terminal
  };

  const activeView = getActiveView();
  const setActiveView = (view: 'branches' | 'cashiers' | 'terminal' | 'shifts' | 'analytics') => {
    navigate(`/pos/${view}`);
  };

  // Custom states for data with LocalStorage persistence
  const [branches, setBranches] = useState<POSBranch[]>(() => {
    const saved = localStorage.getItem('pos_branches');
    return saved ? JSON.parse(saved) : [
      {
        id: 'BR-1',
        code: 'POS-001',
        name: 'نقاط بيع الإدارة الرئيسي',
        type: 'main',
        warehouseId: 'STR-001',
        warehouseName: 'المستودع الرئيسي (الرياض)',
        location: 'الرياض - السلي مخرج 17',
        phone: '0501112223',
        status: 'active',
        cashierCount: 1,
        dailySales: 2450,
        allowUniversalWarehouses: false
      },
      {
        id: 'BR-2',
        code: 'POS-002',
        name: 'نقطة بيع فرع الياسمين',
        type: 'sub',
        warehouseId: 'STR-002',
        warehouseName: 'مستودع شمال الرياض (الياسمين)',
        location: 'الرياض - حي الياسمين',
        phone: '0502223334',
        status: 'active',
        cashierCount: 2,
        dailySales: 1120,
        allowUniversalWarehouses: true
      },
      {
        id: 'BR-3',
        code: 'POS-003',
        name: 'نقطة بيع فرع الصفا',
        type: 'sub',
        warehouseId: 'STR-003',
        warehouseName: 'مستودع المنطقة الغربية (جدة)',
        location: 'جدة - حي الصفا شارع التحلية',
        phone: '0503334445',
        status: 'suspended',
        cashierCount: 0,
        dailySales: 0,
        allowUniversalWarehouses: false
      }
    ];
  });

  const [cashiers, setCashiers] = useState<Cashier[]>(() => {
    const saved = localStorage.getItem('pos_cashiers');
    return saved ? JSON.parse(saved) : [
      {
        id: 'CSH-1',
        name: 'أحمد العتيبي',
        email: 'ahmed@system.com',
        phone: '0598887771',
        posBranchId: 'BR-1',
        posBranchName: 'نقاط بيع الإدارة الرئيسي',
        status: 'active',
        lastLogin: 'أمس 08:31 صباحاً',
        permissions: {
          openSaleScreen: true,
          createInvoice: true,
          deductStock: true,
          printInvoice: true,
          closeShift: true,
          deleteInvoices: false
        }
      },
      {
        id: 'CSH-2',
        name: 'سارة الشمري',
        email: 'sara@system.com',
        phone: '0598887772',
        posBranchId: 'BR-2',
        posBranchName: 'نقطة بيع فرع الياسمين',
        status: 'active',
        lastLogin: 'قبل ساعتين',
        permissions: {
          openSaleScreen: true,
          createInvoice: true,
          deductStock: true,
          printInvoice: true,
          closeShift: true,
          deleteInvoices: false
        }
      },
      {
        id: 'CSH-3',
        name: 'عبدالرحمن مسلّم',
        email: 'abd@system.com',
        phone: '0598887773',
        posBranchId: 'BR-2',
        posBranchName: 'نقطة بيع فرع الياسمين',
        status: 'suspended',
        lastLogin: 'قبل 3 أيام',
        permissions: {
          openSaleScreen: true,
          createInvoice: true,
          deductStock: false,
          printInvoice: true,
          closeShift: false,
          deleteInvoices: false
        }
      }
    ];
  });

  const [shifts, setShifts] = useState<CashierShift[]>(() => {
    const saved = localStorage.getItem('pos_shifts');
    return saved ? JSON.parse(saved) : [
      {
        id: 'SH-1001',
        cashierId: 'CSH-1',
        cashierName: 'أحمد العتيبي',
        branchId: 'BR-1',
        branchName: 'نقاط بيع الإدارة الرئيسي',
        startTime: '2026-06-14T08:00:00',
        endTime: '2026-06-14T14:00:00',
        openingFloat: 500,
        expectedDrawer: 2950,
        actualDrawer: 2950,
        totalSales: 2450,
        ordersCount: 4,
        variance: 0,
        status: 'closed'
      }
    ];
  });

  const [salesHistory, setSalesHistory] = useState<PosSale[]>(() => {
    const saved = localStorage.getItem('pos_sales_history');
    return saved ? JSON.parse(saved) : [
      {
        id: 'POS-S-201',
        invoiceNumber: 'INV-POS-10041',
        timestamp: '2026-06-14T11:42:00',
        cashierName: 'أحمد العتيبي',
        branchName: 'نقاط بيع الإدارة الرئيسي',
        warehouseName: 'المستودع الرئيسي (الرياض)',
        subtotal: 4500,
        tax: 675,
        discount: 100,
        total: 5075,
        paymentMethod: 'cash',
        items: [
          { id: '101', nameEn: 'Laptop Pro', nameAr: 'لابتوب برو', category: '1', price: 4500, cost: 3800, stock: 15, minStock: 5, barcode: '123456789', unit: 'pcs', taxRate: 15, cartQuantity: 1 }
        ]
      }
    ];
  });

  // Terminal Cashier login states
  const [loggedCashier, setLoggedCashier] = useState<Cashier | null>(() => {
    const saved = localStorage.getItem('pos_logged_cashier');
    return saved ? JSON.parse(saved) : null;
  });

  const [currentShift, setCurrentShift] = useState<CashierShift | null>(() => {
    const saved = localStorage.getItem('pos_current_shift');
    return saved ? JSON.parse(saved) : null;
  });

  const [openingFloatInput, setOpeningFloatInput] = useState<string>('500');
  const [selectedTerminalBranch, setSelectedTerminalBranch] = useState<string>('BR-1');

  // Multi-terminal setup mod
  const [isAddingBranch, setIsAddingBranch] = useState(false);
  const [isAddingCashier, setIsAddingCashier] = useState(false);
  const [editingBranchId, setEditingBranchId] = useState<string | null>(null);
  const [editingCashierId, setEditingCashierId] = useState<string | null>(null);
  const [branchSearch, setBranchSearch] = useState('');
  const [cashierSearch, setCashierSearch] = useState('');
  const [selectedShiftForAudit, setSelectedShiftForAudit] = useState<CashierShift | null>(null);

  // Forms states
  const [newBranch, setNewBranch] = useState({
    name: '',
    code: '',
    type: 'sub' as 'main' | 'sub',
    warehouseId: 'STR-001',
    warehouseName: 'المستودع الرئيسي (الرياض)',
    location: '',
    phone: '',
    status: 'active' as 'active' | 'suspended',
    allowUniversal: false
  });

  const [newCashier, setNewCashier] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    posBranchId: 'BR-1',
    permissions: {
      openSaleScreen: true,
      createInvoice: true,
      deductStock: true,
      printInvoice: true,
      closeShift: true,
      deleteInvoices: false
    }
  });

  // Sync state to LocalStorage
  useEffect(() => {
    localStorage.setItem('pos_branches', JSON.stringify(branches));
  }, [branches]);

  useEffect(() => {
    localStorage.setItem('pos_cashiers', JSON.stringify(cashiers));
  }, [cashiers]);

  useEffect(() => {
    localStorage.setItem('pos_shifts', JSON.stringify(shifts));
  }, [shifts]);

  useEffect(() => {
    localStorage.setItem('pos_sales_history', JSON.stringify(salesHistory));
  }, [salesHistory]);

  useEffect(() => {
    if (loggedCashier) localStorage.setItem('pos_logged_cashier', JSON.stringify(loggedCashier));
    else localStorage.removeItem('pos_logged_cashier');
  }, [loggedCashier]);

  useEffect(() => {
    if (currentShift) localStorage.setItem('pos_current_shift', JSON.stringify(currentShift));
    else localStorage.removeItem('pos_current_shift');
  }, [currentShift]);

  // Automatic cashier credentials link if signed in through main portal
  useEffect(() => {
    if (user && user.role === 'cashier') {
      const activeCashier: Cashier = {
        id: user.cashierId || user.id,
        name: user.name,
        email: user.email,
        phone: '0598887771',
        posBranchId: user.posBranchId || 'BR-1',
        posBranchName: user.posBranchName || 'نقاط بيع الإدارة الرئيسي',
        status: 'active',
        lastLogin: new Date().toLocaleString(),
        permissions: {
          openSaleScreen: user.permissions?.openSaleScreen ?? true,
          createInvoice: user.permissions?.createInvoice ?? true,
          deductStock: user.permissions?.deductStock ?? true,
          printInvoice: user.permissions?.printInvoice ?? true,
          closeShift: user.permissions?.closeShift ?? true,
          deleteInvoices: user.permissions?.deleteInvoices ?? false,
        }
      };
      setLoggedCashier(activeCashier);
      setSelectedTerminalBranch(user.posBranchId || 'BR-1');
    }
  }, [user]);

  // Active Terminal shopping cart states
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  
  const [cart, setCart] = useState<CartItem[]>(() => {
    const saved = localStorage.getItem('pos_cart');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('pos_cart', JSON.stringify(cart));
  }, [cart]);

  const [discount, setDiscount] = useState<number>(0);
  const [couponCode, setCouponCode] = useState<string>('');
  const [lastPrintedInvoice, setLastPrintedInvoice] = useState<PosSale | null>(null);
  const [showInvoiceModal, setShowInvoiceModal] = useState(false);

  // Held invoices states
  const [suspendedInvoices, setSuspendedInvoices] = useState<SuspendedInvoice[]>([]);
  const [holdCustomerName, setHoldCustomerName] = useState('');
  const [showHoldModal, setShowHoldModal] = useState(false);

  // Stock deduction message log for simulator transparency
  const [stockDeductionAlerts, setStockDeductionAlerts] = useState<string[]>([]);

  // Dynamic Categories from erpItems
  const categoriesList = useMemo(() => {
    const uniqueCategories = Array.from(new Set(erpItems.map(item => item.category)));
    return uniqueCategories.map((cat, idx) => ({
      id: String(idx + 1),
      nameEn: cat,
      nameAr: cat,
      color: idx % 3 === 0 ? 'bg-blue-500' : idx % 3 === 1 ? 'bg-indigo-500' : 'bg-emerald-500'
    }));
  }, [erpItems]);

  // Simulation handlers for products available based on POS Branch Linked Warehouse
  const dynamicAvailableProducts = useMemo(() => {
    // Each branch has its own linked warehouse (storeId)
    const branch = branches.find(b => b.id === (currentShift?.branchId || selectedTerminalBranch));
    const linkedStoreId = branch?.warehouseId || '1'; // default store id
    
    return erpItems.map(item => {
      // Find stock balance for this specific item in this linked store
      const balanceObj = stockBalances.find(sb => sb.itemId === item.id && sb.storeId === linkedStoreId);
      const stockQty = balanceObj ? balanceObj.available : 0;
      
      // Find category mapping index
      const catIndex = categoriesList.findIndex(c => c.nameAr === item.category);
      const catId = catIndex !== -1 ? categoriesList[catIndex].id : '1';
      
      return {
        id: item.id,
        code: item.code,
        nameEn: item.name,
        nameAr: item.name,
        category: catId,
        price: item.sellPrice || 100,
        cost: item.avgCost || 70,
        stock: stockQty, // Real stock from linked store!
        minStock: item.reorderLimit || 5,
        barcode: item.barcode || '',
        unit: item.unit || 'pcs',
        taxRate: 15
      };
    });
  }, [branches, currentShift, selectedTerminalBranch, erpItems, stockBalances, categoriesList]);

  // General Filtered Products for terminal
  const filteredProducts = useMemo(() => {
    return dynamicAvailableProducts.filter((product) => {
      const isWildcard = search.trim() === '*';
      const matchesSearch = isWildcard ||
        product.nameEn.toLowerCase().includes(search.toLowerCase()) || 
        product.nameAr.includes(search) ||
        product.barcode.includes(search);
      const matchesCategory = selectedCategory === 'all' || product.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [search, selectedCategory, dynamicAvailableProducts]);

  // Shopping cart totals
  const subtotal = useMemo(() => {
    return cart.reduce((sum, item) => sum + (item.price * item.cartQuantity), 0);
  }, [cart]);

  const tax = useMemo(() => {
    return cart.reduce((sum, item) => sum + ((item.price * item.taxRate / 100) * item.cartQuantity), 0);
  }, [cart]);

  const total = useMemo(() => {
    return subtotal + tax - discount;
  }, [subtotal, tax, discount]);

  // Helpers
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat(lang === 'ar' ? (currencyCode === 'EGP' ? 'ar-EG' : 'ar-SA') : 'en-US', {
      style: 'currency',
      currency: currencyCode,
    }).format(amount);
  };

  // Branch creation / edit
  const handleCreateBranch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBranch.name || !newBranch.location) {
      alert(lang === 'ar' ? 'الرجاء ملء الحقول الإلزامية' : 'Please fill all required fields');
      return;
    }

    const matchedStore = erpStores.find(st => st.id === newBranch.warehouseId);
    const matchedWhName = matchedStore ? matchedStore.name : 'مستودع عام';

    if (editingBranchId) {
      setBranches(prev => prev.map(b => b.id === editingBranchId ? {
        ...b,
        name: newBranch.name,
        code: newBranch.code,
        type: newBranch.type,
        warehouseId: newBranch.warehouseId,
        warehouseName: matchedWhName,
        location: newBranch.location,
        phone: newBranch.phone,
        status: newBranch.status,
        allowUniversalWarehouses: newBranch.allowUniversal
      } : b));
      alert(lang === 'ar' ? 'تم تعديل نقطة البيع بنجاح!' : 'POS Branch details updated successfully!');
      setEditingBranchId(null);
    } else {
      const nB: POSBranch = {
        id: `BR-${Date.now()}`,
        code: newBranch.code || `POS-00${branches.length + 1}`,
        name: newBranch.name,
        type: newBranch.type,
        warehouseId: newBranch.warehouseId,
        warehouseName: matchedWhName,
        location: newBranch.location,
        phone: newBranch.phone || '0500000000',
        status: newBranch.status,
        cashierCount: 0,
        dailySales: 0,
        allowUniversalWarehouses: newBranch.allowUniversal
      };
      setBranches(prev => [...prev, nB]);
      alert(lang === 'ar' ? 'تم إضافة نقطة بيع جديدة بنجاح!' : 'New POS Branch added successfully!');
    }

    setIsAddingBranch(false);
    setNewBranch({
      name: '',
      code: '',
      type: 'sub',
      warehouseId: 'STR-001',
      warehouseName: 'المستودع الرئيسي (الرياض)',
      location: '',
      phone: '',
      status: 'active',
      allowUniversal: false
    });
  };

  // Cashier creation / edit
  const handleCreateCashier = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCashier.name || !newCashier.email) {
      alert(lang === 'ar' ? 'يرجى إدخال اسم الكاشير والبريد الإلكتروني' : 'Please fill cashier name and email');
      return;
    }

    if (!editingCashierId && !newCashier.password) {
      alert(lang === 'ar' ? 'يرجى إدخال كلمة المرور للكاشير الجديد' : 'Please set a password for the new cashier');
      return;
    }

    if (newCashier.password && newCashier.password !== newCashier.confirmPassword) {
      alert(lang === 'ar' ? 'كلمات المرور غير متوافقة' : 'Passwords do not match');
      return;
    }

    const branch = branches.find(b => b.id === newCashier.posBranchId);

    if (editingCashierId) {
      setCashiers(prev => prev.map(c => c.id === editingCashierId ? {
        ...c,
        name: newCashier.name,
        email: newCashier.email,
        phone: newCashier.phone,
        posBranchId: newCashier.posBranchId,
        posBranchName: branch ? branch.name : 'فرع عام',
        permissions: { ...newCashier.permissions }
      } : c));

      const oldCashier = cashiers.find(c => c.id === editingCashierId);
      if (oldCashier && oldCashier.posBranchId !== newCashier.posBranchId) {
        setBranches(prev => prev.map(b => {
          if (b.id === oldCashier.posBranchId) return { ...b, cashierCount: Math.max(0, b.cashierCount - 1) };
          if (b.id === newCashier.posBranchId) return { ...b, cashierCount: b.cashierCount + 1 };
          return b;
        }));
      }

      alert(lang === 'ar' ? 'تم تعديل بيانات الكاشير بنجاح!' : 'Cashier details updated successfully!');
      setEditingCashierId(null);
    } else {
      const nC: Cashier = {
        id: `CSH-${Date.now()}`,
        name: newCashier.name,
        email: newCashier.email,
        phone: newCashier.phone || '0590000000',
        posBranchId: newCashier.posBranchId,
        posBranchName: branch ? branch.name : 'فرع عام',
        status: 'active',
        lastLogin: 'لم يدخل بعد',
        permissions: { ...newCashier.permissions }
      };

      setCashiers(prev => [...prev, nC]);
      setBranches(prev => prev.map(b => b.id === newCashier.posBranchId ? { ...b, cashierCount: b.cashierCount + 1 } : b));
      alert(lang === 'ar' ? 'تم إضافة كاشير جديد بنجاح!' : 'New Cashier profile added successfully!');
    }

    setIsAddingCashier(false);
    setNewCashier({
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
      phone: '',
      posBranchId: 'BR-1',
      permissions: {
        openSaleScreen: true,
        createInvoice: true,
        deductStock: true,
        printInvoice: true,
        closeShift: true,
        deleteInvoices: false
      }
    });
  };

  // Toggle branch status
  const toggleBranchStatus = (id: string) => {
    setBranches(prev => prev.map(b => b.id === id ? { ...b, status: b.status === 'active' ? 'suspended' : 'active' } : b));
  };

  // Archive branch (delete)
  const archiveBranch = (id: string) => {
    if (confirm(lang === 'ar' ? 'هل أنت متأكد من أرشفة نقطة البيع هذه؟' : 'Are you sure you want to archive this POS branch?')) {
      setBranches(prev => prev.filter(b => b.id !== id));
    }
  };

  // Simulated Login in Cashier Terminal Mode
  const handleCashierLogin = (cashierId: string) => {
    const csh = cashiers.find(c => c.id === cashierId);
    if (!csh) return;
    
    if (csh.status === 'suspended') {
      alert(lang === 'ar' ? 'عذراً، هذا الحساب موقوف حالياً' : 'Sorry, this cashier account is suspended');
      return;
    }

    setLoggedCashier(csh);
    
    // Auto lookup if they have a non-closed shift simulation we can resume
    const matchingShift = shifts.find(s => s.cashierId === csh.id && s.status === 'open');
    if (matchingShift) {
      setCurrentShift(matchingShift);
    }
  };

  // Start shift
  const handleStartShift = () => {
    if (!loggedCashier) return;
    const branch = branches.find(b => b.id === loggedCashier.posBranchId);
    if (!branch) return;

    const opFloat = parseFloat(openingFloatInput) || 0;
    const newSh: CashierShift = {
      id: `SH-${Date.now().toString().slice(-6)}`,
      cashierId: loggedCashier.id,
      cashierName: loggedCashier.name,
      branchId: branch.id,
      branchName: branch.name,
      startTime: new Date().toISOString(),
      openingFloat: opFloat,
      expectedDrawer: opFloat,
      totalSales: 0,
      ordersCount: 0,
      status: 'open'
    };

    setShifts(prev => [newSh, ...prev]);
    setCurrentShift(newSh);
  };

  // End / Close shift with cash declaration
  const handleCloseShift = (declaredCash: number) => {
    if (!currentShift) return;

    const variance = declaredCash - currentShift.expectedDrawer;
    
    // Update shifts array
    setShifts(prev => prev.map(s => s.id === currentShift.id ? {
      ...s,
      endTime: new Date().toISOString(),
      actualDrawer: declaredCash,
      variance: variance,
      status: 'closed'
    } : s));

    // Update logged in cashier session
    setCurrentShift(null);
    setLoggedCashier(null);
    setCart([]);
    setDiscount(0);
    setCouponCode('');
    
    alert(lang === 'ar' ? `تم تفريغ وإغلاق الردية بنجاح! نسبة الانحراف المالي: ${variance} ${currencySymbol}` : `Shift closed successfully! Variance declared: ${variance} ${currencyCode}`);
  };

  // Sale cart logic
  const addToCart = (product: Product) => {
    if (!currentShift) {
      alert(lang === 'ar' ? 'الرجاء فتح الوردية وتعيين صندوق النقدية أولاً' : 'Please open shift and float the cashier box first');
      return;
    }
    setCart((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        return prev.map((item) => 
          item.id === product.id ? { ...item, cartQuantity: item.cartQuantity + 1 } : item
        );
      }
      return [...prev, { ...product, cartQuantity: 1 }];
    });
  };

  const updateQuantity = (id: string, delta: number) => {
    setCart((prev) => prev.map((item) => {
      if (item.id === id) {
        const newQty = item.cartQuantity + delta;
        return newQty > 0 ? { ...item, cartQuantity: newQty } : item;
      }
      return item;
    }));
  };

  const removeFromCart = (id: string) => {
    setCart((prev) => prev.filter((item) => item.id !== id));
  };

  // Apply simulated discount coupon
  const applyCoupon = () => {
    const code = couponCode.toUpperCase().trim();
    if (code === 'DISCOUNT10') {
      const disc = Math.round(subtotal * 0.1);
      setDiscount(disc);
      alert(lang === 'ar' ? 'تم تطبيق خصم كوبون 10%' : '10% Coupon Discount Applied!');
    } else if (code === 'SAVE50') {
      setDiscount(50);
      alert(lang === 'ar' ? `تم تطبيق خصم بقيمة 50 ${currencySymbol}` : `50 ${currencyCode} Coupon Discount Applied!`);
    } else {
      alert(lang === 'ar' ? 'كود الكوبون غير صالح' : 'Invalid coupon code');
    }
  };

  // Suspend (Hold) Cart
  const handleHoldInvoice = () => {
    if (cart.length === 0) return;
    const name = holdCustomerName.trim() || `زبون - ${suspendedInvoices.length + 1}`;
    
    const newSusp: SuspendedInvoice = {
      id: `HOLD-${Date.now().toString().slice(-4)}`,
      customerName: name,
      items: [...cart],
      discount: discount,
      timeAdded: new Date().toLocaleTimeString(lang === 'ar' ? 'ar-SA' : 'en-US', { hour: '2-digit', minute: '2-digit' })
    };

    setSuspendedInvoices(prev => [newSusp, ...prev]);
    setCart([]);
    setDiscount(0);
    setCouponCode('');
    setHoldCustomerName('');
    setShowHoldModal(false);
    
    alert(lang === 'ar' ? 'تم تعليق الفاتورة بنجاح في سجل الانتظار' : 'Invoice successfully suspended to active waiting queue.');
  };

  // Recall (Restore) Cart
  const handleRecallInvoice = (heldItem: SuspendedInvoice) => {
    setCart(heldItem.items);
    setDiscount(heldItem.discount);
    setSuspendedInvoices(prev => prev.filter(i => i.id !== heldItem.id));
    alert(lang === 'ar' ? `تم استرجاع سلة: ${heldItem.customerName}` : `Restored cart: ${heldItem.customerName}`);
  };

  // Process Checkout/Pay
  const handleCheckout = (paymentMethod: 'cash' | 'card' | 'transfer') => {
    if (cart.length === 0) return;
    if (!currentShift || !loggedCashier) return;

    const branch = branches.find(b => b.id === currentShift.branchId);
    const whName = branch ? branch.warehouseName : 'المستودع الرئيسي';
    const linkedStoreId = branch?.warehouseId || '1';

    const invoiceNo = `INV-POS-${Math.floor(10000 + Math.random() * 90000)}`;
    const sale: PosSale = {
      id: `POS-S-${Date.now()}`,
      invoiceNumber: invoiceNo,
      timestamp: new Date().toISOString(),
      cashierName: loggedCashier.name,
      branchName: currentShift.branchName,
      warehouseName: whName,
      items: [...cart],
      subtotal: subtotal,
      tax: tax,
      discount: discount,
      total: total,
      paymentMethod: paymentMethod
    };

    // Save sale to history
    setSalesHistory(prev => [sale, ...prev]);

    // Update active shift stats
    setShifts(prev => prev.map(s => {
      if (s.id === currentShift.id) {
        const nextSales = s.totalSales + total;
        const nextExpected = s.openingFloat + nextSales;
        return {
          ...s,
          totalSales: nextSales,
          expectedDrawer: nextExpected,
          ordersCount: s.ordersCount + 1
        };
      }
      return s;
    }));

    // Update the local helper shift object to stay in sync
    setCurrentShift(prev => {
      if (!prev) return null;
      const nextSales = prev.totalSales + total;
      return {
        ...prev,
        totalSales: nextSales,
        expectedDrawer: prev.openingFloat + nextSales,
        ordersCount: prev.ordersCount + 1
      };
    });

    // 1. REAL STOCK DEDUCTION IN THE SYSTEM
    setStockBalances(prev => {
      const copy = [...prev];
      cart.forEach(item => {
        const idx = copy.findIndex(sb => sb.itemId === item.id && sb.storeId === linkedStoreId);
        if (idx > -1) {
          const nextBal = Math.max(0, copy[idx].balance - item.cartQuantity);
          const nextAvail = Math.max(0, copy[idx].available - item.cartQuantity);
          copy[idx] = {
            ...copy[idx],
            balance: nextBal,
            available: nextAvail
          };
        } else {
          copy.push({
            itemId: item.id,
            storeId: linkedStoreId,
            balance: 0,
            reserved: 0,
            available: 0
          });
        }
      });
      return copy;
    });

    // 2. LOG DYNAMIC STOCK MOVEMENTS IN THE SYSTEM
    const newMovements = cart.map((item, idx) => ({
      id: `POS-MOV-${Date.now()}-${idx}`,
      itemId: item.id,
      storeId: linkedStoreId,
      type: 'OUT' as const,
      qty: item.cartQuantity,
      reference: invoiceNo,
      date: new Date().toISOString(),
      user: loggedCashier.name
    }));
    setStockMovements(prev => [...newMovements, ...prev]);

    // 3. REGISTER OFFICIAL INVOICE IN ERP CONTEXT
    addInvoice({
      number: invoiceNo,
      date: new Date().toISOString().split('T')[0],
      customerId: '1', // default cash customer
      customerName: 'زبون نقدي - نقاط البيع',
      items: cart.map(c => ({
        itemId: c.id,
        name: c.nameAr,
        qty: c.cartQuantity,
        price: c.price,
        total: c.price * c.cartQuantity
      })),
      subtotal: subtotal,
      tax: tax,
      total: total,
      status: 'paid',
      paymentMethod: paymentMethod === 'cash' ? 'Cash' : paymentMethod === 'card' ? 'Card' : 'Bank Transfer'
    });

    // 4. GENERATE JOURNAL ENTRY IN GENERAL LEDGER
    const jvKey = 'generic_page_قيد اليومية';
    const savedJvs = localStorage.getItem(jvKey);
    let jvsList = savedJvs ? JSON.parse(savedJvs) : [];
    const newJv = {
      id: `jv-pos-${Date.now()}`,
      entry_id: `JV-${invoiceNo}`,
      ref_no: invoiceNo,
      date: new Date().toISOString().split('T')[0],
      description: `فاتورة مبيعات نقاط البيع ${invoiceNo} عبر الكاشير ${loggedCashier.name} في ${currentShift.branchName} - قيمة المبيعات: ${subtotal.toLocaleString()} ${currencySymbol}، ضريبة المخرجات: ${tax.toLocaleString()} ${currencySymbol}، الإجمالي المستلم (${paymentMethod === 'cash' ? 'نقدي' : paymentMethod === 'card' ? 'شبكة' : 'تحويل'}): ${total.toLocaleString()} ${currencySymbol}`,
      value: `${total.toLocaleString()} ${currencyCode}`,
      status: 'معتمد ومرحل بالدفاتر التاريخية'
    };
    localStorage.setItem(jvKey, JSON.stringify([newJv, ...jvsList]));

    // Stock deduction log simulation
    const itemLogs = cart.map(i => `${lang === 'ar' ? 'تم خصم' : 'Deducted'} ${i.cartQuantity} ${lang === 'ar' ? 'قطع من' : 'pcs of'} [${lang === 'ar' ? i.nameAr : i.nameEn}] ${lang === 'ar' ? 'من مخزن' : 'from'} ${whName}`).join(', ');
    setStockDeductionAlerts(prev => [itemLogs, ...prev.slice(0, 5)]);

    // Update total branches daily sales stats
    setBranches(prev => prev.map(b => b.id === currentShift.branchId ? { ...b, dailySales: b.dailySales + total } : b));

    // Launch Receipt Printer
    setLastPrintedInvoice(sale);
    setShowInvoiceModal(true);

    // Clear cart
    setCart([]);
    setDiscount(0);
    setCouponCode('');
  };

  // Return sale items
  const handleRefundInvoice = (saleId: string) => {
    const sale = salesHistory.find(s => s.id === saleId);
    if (!sale) return;

    if (confirm(lang === 'ar' ? `هل أنت متأكد من رد الفاتورة وإرجاع الكميات للمستودع [${sale.warehouseName}] ؟` : `Are you sure you want to refund this invoice and return items to [${sale.warehouseName}]?`)) {
      setSalesHistory(prev => prev.filter(s => s.id !== saleId));
      
      const branch = branches.find(b => b.name === sale.branchName || b.warehouseName === sale.warehouseName);
      const linkedStoreId = branch?.warehouseId || '1';

      // 1. REVERSE STOCK DEDUCTION IN THE SYSTEM
      setStockBalances(prev => {
        const copy = [...prev];
        sale.items.forEach(item => {
          const idx = copy.findIndex(sb => sb.itemId === item.id && sb.storeId === linkedStoreId);
          if (idx > -1) {
            copy[idx] = {
              ...copy[idx],
              balance: copy[idx].balance + item.cartQuantity,
              available: copy[idx].available + item.cartQuantity
            };
          } else {
            copy.push({
              itemId: item.id,
              storeId: linkedStoreId,
              balance: item.cartQuantity,
              reserved: 0,
              available: item.cartQuantity
            });
          }
        });
        return copy;
      });

      // 2. LOG INBOUND MOVEMENT IN STOCK MOVEMENTS
      const newMovements = sale.items.map((item, idx) => ({
        id: `POS-REF-${Date.now()}-${idx}`,
        itemId: item.id,
        storeId: linkedStoreId,
        type: 'IN' as const,
        qty: item.cartQuantity,
        reference: `REF-${sale.invoiceNumber}`,
        date: new Date().toISOString(),
        user: sale.cashierName
      }));
      setStockMovements(prev => [...newMovements, ...prev]);

      // 3. POST REVERSAL JOURNAL ENTRY
      const jvKey = 'generic_page_قيد اليومية';
      const savedJvs = localStorage.getItem(jvKey);
      let jvsList = savedJvs ? JSON.parse(savedJvs) : [];
      const newJv = {
        id: `jv-pos-ref-${Date.now()}`,
        entry_id: `JV-REF-${sale.invoiceNumber}`,
        ref_no: `REF-${sale.invoiceNumber}`,
        date: new Date().toISOString().split('T')[0],
        description: `إرجاع مرتجع مبيعات نقاط البيع للفاتورة ${sale.invoiceNumber} - إرجاع بضاعة للمستودع ${sale.warehouseName}، قيمة المردودات: ${sale.subtotal.toLocaleString()} ${currencySymbol}، استرداد ضريبة المخرجات: ${sale.tax.toLocaleString()} ${currencySymbol}، الإجمالي المردود: ${sale.total.toLocaleString()} ${currencySymbol}`,
        value: `${sale.total.toLocaleString()} ${currencyCode}`,
        status: 'معتمد ومرحل بالدفاتر التاريخية'
      };
      localStorage.setItem(jvKey, JSON.stringify([newJv, ...jvsList]));

      // Add refund alert logging
      const refundLogs = `${lang === 'ar' ? 'مردودات' : 'Refunded'} [${sale.invoiceNumber}] - ${lang === 'ar' ? 'تمت إعادة المنتجات للمخزن' : 'all quantities put back into inventory'} ${sale.warehouseName}`;
      setStockDeductionAlerts(prev => [refundLogs, ...prev]);

      alert(lang === 'ar' ? 'تمت تصفية مرتجع المبيعات بنجاح!' : 'Invoice refunded successfully, stock levels replenished!');
    }
  };

  // Analytics helper aggregates
  const analyticsTotals = useMemo(() => {
    const totalPosSales = salesHistory.reduce((sum, s) => sum + s.total, 0);
    const totalTransactionsCount = salesHistory.length;
    const avgBasketValue = totalTransactionsCount > 0 ? totalPosSales / totalTransactionsCount : 0;
    
    // Group sales by payment method
    let cashSum = 0, cardSum = 0, transferSum = 0;
    salesHistory.forEach(s => {
      if (s.paymentMethod === 'cash') cashSum += s.total;
      if (s.paymentMethod === 'card') cardSum += s.total;
      if (s.paymentMethod === 'transfer') transferSum += s.total;
    });

    return {
      totalSales: totalPosSales,
      txCount: totalTransactionsCount,
      avgBasket: avgBasketValue,
      cash: cashSum,
      card: cardSum,
      transfer: transferSum
    };
  }, [salesHistory]);

  const salesOverTimeData = useMemo(() => {
    const groups: { [key: string]: number } = {};
    salesHistory.forEach(s => {
      try {
        const date = new Date(s.timestamp);
        const hourStr = date.toLocaleTimeString(lang === 'ar' ? 'ar-EG' : 'en-US', { hour: '2-digit', minute: '2-digit' });
        const dateStr = date.toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-US', { month: 'numeric', day: 'numeric' });
        const label = salesHistory.length < 10 ? hourStr : dateStr;
        groups[label] = (groups[label] || 0) + s.total;
      } catch (e) {
        // ignore
      }
    });

    let data = Object.keys(groups).map(key => ({
      name: key,
      amount: groups[key]
    }));

    if (data.length < 3) {
      data = [
        { name: lang === 'ar' ? '08:00 صباحاً' : '08:00 AM', amount: 1200 },
        { name: lang === 'ar' ? '10:00 صباحاً' : '10:00 AM', amount: 2450 },
        { name: lang === 'ar' ? '12:00 مساءً' : '12:00 PM', amount: 1800 },
        { name: lang === 'ar' ? '02:00 مساءً' : '02:00 PM', amount: 3200 },
        { name: lang === 'ar' ? '04:00 مساءً' : '04:00 PM', amount: 2900 },
        { name: lang === 'ar' ? '06:00 مساءً' : '06:00 PM', amount: 4100 },
        ...data
      ];
    }
    return data;
  }, [salesHistory, lang]);

  const topSellingProducts = useMemo(() => {
    const counts: { [id: string]: { nameAr: string; nameEn: string; category: string; quantity: number; totalSales: number } } = {};
    salesHistory.forEach(sale => {
      sale.items.forEach(item => {
        if (!counts[item.id]) {
          counts[item.id] = {
            nameAr: item.nameAr,
            nameEn: item.nameEn,
            category: item.category,
            quantity: 0,
            totalSales: 0
          };
        }
        counts[item.id].quantity += item.cartQuantity;
        counts[item.id].totalSales += item.price * item.cartQuantity;
      });
    });

    let list = Object.values(counts).sort((a, b) => b.quantity - a.quantity);

    if (list.length === 0) {
      list = [
        { nameAr: 'لابتوب برو المطور', nameEn: 'Laptop Pro Advanced', category: 'أجهزة', quantity: 12, totalSales: 54000 },
        { nameAr: 'شاشة ذكية 24 بوصة', nameEn: 'Smart Screen 24"', category: 'شاشات', quantity: 9, totalSales: 10800 },
        { nameAr: 'طابعة باركود حرارية', nameEn: 'Thermal Barcode Printer', category: 'طابعات', quantity: 7, totalSales: 4900 },
        { nameAr: 'ماسح باركود لاسلكي', nameEn: 'Wireless Barcode Scanner', category: 'ملحقات', quantity: 5, totalSales: 1750 }
      ];
    }

    return list;
  }, [salesHistory]);

  const auditInvoices = useMemo(() => {
    if (!selectedShiftForAudit) return [];
    const shiftStart = new Date(selectedShiftForAudit.startTime).getTime();
    const shiftEnd = selectedShiftForAudit.endTime ? new Date(selectedShiftForAudit.endTime).getTime() : Date.now();

    return salesHistory.filter(sale => {
      const saleTime = new Date(sale.timestamp).getTime();
      return sale.cashierName === selectedShiftForAudit.cashierName && 
             saleTime >= shiftStart && 
             saleTime <= shiftEnd;
    });
  }, [selectedShiftForAudit, salesHistory]);

  const auditPaymentSplit = useMemo(() => {
    let cash = 0, card = 0, transfer = 0;
    auditInvoices.forEach(sale => {
      if (sale.paymentMethod === 'cash') cash += sale.total;
      if (sale.paymentMethod === 'card') card += sale.total;
      if (sale.paymentMethod === 'transfer') transfer += sale.total;
    });
    return { cash, card, transfer };
  }, [auditInvoices]);

  return (
    <div className="space-y-6">
      
      {/* 1. Page Title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Calculator className="h-7 w-7 text-indigo-600 shrink-0 animate-pulse" />
            <span>{lang === 'ar' ? 'نظام نقاط البيع المتكامل' : 'POS Terminal System Hub'}</span>
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            {lang === 'ar' 
              ? 'إدارة نقاط البيع الذكية والمستودعات المرتبطة وحسابات الكاشير بمختلف المستويات الأمنية والمبيعات.'
              : 'Configure multi-branch POS terminals, assign cashiers, handle shifts balances, and process cashier sales.'}
          </p>
        </div>

        {/* Dynamic Cashier Badge */}
        {loggedCashier ? (
          <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-2 flex items-center gap-3">
            <div className="h-3.5 w-3.5 bg-emerald-500 rounded-full animate-ping shrink-0" />
            <div className="text-xs">
              <span className="font-bold text-slate-700 block">{loggedCashier.name}</span>
              <span className="text-slate-500 block leading-none mt-1">{loggedCashier.posBranchName}</span>
            </div>
            <button 
              onClick={() => {
                if (confirm(lang === 'ar' ? 'هل تود تسجيل الخروج من جلسة الكاشير الحالية؟ سيتم الخروج مؤقتاً' : 'Are you sure you want to lock and exit current cashier session?')) {
                  setLoggedCashier(null);
                }
              }}
              className="text-slate-400 hover:text-red-500 text-[10px] font-bold border border-slate-300 rounded px-1.5 py-0.5 bg-white transition-colors"
            >
              {lang === 'ar' ? 'رمز القفل' : 'Lock'}
            </button>
          </div>
        ) : (
          <div className="bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 text-xs text-amber-800 font-semibold flex items-center gap-2">
            <AlertCircle className="h-4 w-4 text-amber-600 shrink-0" />
            <span>{lang === 'ar' ? 'الرجاء تسجيل دخول كاشير لتشغيل شاشة البيع' : 'No active cashier logged in'}</span>
          </div>
        )}
      </div>

      {/* 2. Unified Grid Menu Tabs */}
      {user?.role !== 'cashier' && (
        <div className="flex flex-wrap gap-2 border-b border-indigo-100 pb-2">
          <button 
            onClick={() => setActiveView('branches')}
            className={cn(
              "px-4 py-2.5 rounded-lg text-xs font-bold transition-all flex items-center gap-2",
              activeView === 'branches' 
                ? "bg-indigo-600 text-white shadow-md shadow-indigo-200"
                : "text-slate-600 hover:bg-slate-100"
            )}
          >
            <Store className="h-4 w-4 shrink-0" />
            <span>{lang === 'ar' ? 'فروع ونقاط البيع' : 'POS Branches'}</span>
            <span className="bg-indigo-700/50 text-white px-2 py-0.5 rounded-full text-[10px]">{branches.length}</span>
          </button>

          <button 
            onClick={() => setActiveView('cashiers')}
            className={cn(
              "px-4 py-2.5 rounded-lg text-xs font-bold transition-all flex items-center gap-2",
              activeView === 'cashiers' 
                ? "bg-indigo-600 text-white shadow-md shadow-indigo-200"
                : "text-slate-600 hover:bg-slate-100"
            )}
          >
            <Users className="h-4 w-4 shrink-0" />
            <span>{lang === 'ar' ? 'إدارة الكاشيرات' : 'Cashiers Management'}</span>
            <span className="bg-indigo-700/50 text-white px-2 py-0.5 rounded-full text-[10px]">{cashiers.length}</span>
          </button>

          <button 
            onClick={() => setActiveView('terminal')}
            className={cn(
              "px-4 py-2.5 rounded-lg text-xs font-bold transition-all flex items-center gap-2 bg-indigo-50 border border-indigo-200/50 text-indigo-700",
              activeView === 'terminal' 
                ? "bg-indigo-700 text-white shadow-md shadow-indigo-200"
                : "text-indigo-700 hover:bg-indigo-100"
            )}
          >
            <Terminal className="h-4 w-4 shrink-0 animate-pulse" />
            <span>{lang === 'ar' ? 'شاشة البيع والكاشير المباشر' : 'Live POS Terminal'}</span>
          </button>

          <button 
            onClick={() => setActiveView('shifts')}
            className={cn(
              "px-4 py-2.5 rounded-lg text-xs font-bold transition-all flex items-center gap-2",
              activeView === 'shifts' 
                ? "bg-indigo-600 text-white shadow-md shadow-indigo-200"
                : "text-slate-600 hover:bg-slate-100"
            )}
          >
            <Clock className="h-4 w-4 shrink-0" />
            <span>{lang === 'ar' ? 'الورديات والخزائن' : 'Shifts Log'}</span>
          </button>

          <button 
            onClick={() => setActiveView('analytics')}
            className={cn(
              "px-4 py-2.5 rounded-lg text-xs font-bold transition-all flex items-center gap-2",
              activeView === 'analytics' 
                ? "bg-indigo-600 text-white shadow-md shadow-indigo-200"
                : "text-slate-600 hover:bg-slate-100"
            )}
          >
            <TrendingUp className="h-4 w-4 shrink-0" />
            <span>{lang === 'ar' ? 'تقارير المبيعات البيانية' : 'POS Reports'}</span>
          </button>
        </div>
      )}

      {/* 3. Terminal Real-Time Stock Deduction Ticker log if any */}
      {stockDeductionAlerts.length > 0 && (
        <div className="bg-blue-50 border-r-4 border-blue-500 rounded p-3 text-xs text-blue-800 space-y-1">
          <div className="font-semibold flex items-center gap-1">
            <Sparkles className="h-3.5 w-3.5 text-blue-600" />
            <span>{lang === 'ar' ? 'مراقبة حركة المخزون اللحظية (تحديث مباشر)' : 'Live Inventory Deduction Watcher'}</span>
          </div>
          <div className="max-h-20 overflow-y-auto space-y-1 font-mono">
            {stockDeductionAlerts.map((log, i) => (
              <p key={i}>• {log}</p>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* SCENARIO 1: POS BRANCHES TAB */}
      {/* ========================================================= */}
      {activeView === 'branches' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center bg-white p-4 border rounded-xl shadow-sm">
            <div>
              <h2 className="text-lg font-bold text-slate-800">{lang === 'ar' ? 'إدارة نقاط البيع والفروع' : 'POS Terminal Nodes'}</h2>
              <p className="text-xs text-slate-500 mt-1">{lang === 'ar' ? 'تحديد منافذ البيع بالمستودعات وتعيين مسؤوليات الجرد' : 'Assign specific warehouse links allowed per terminal'}</p>
            </div>
            <button 
              onClick={() => setIsAddingBranch(true)}
              className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold px-4 py-2 flex items-center gap-2 shadow-sm transition-colors"
            >
              <PlusCircle className="h-4 w-4 shrink-0" />
              <span>{lang === 'ar' ? 'إضافة نقطة بيع جديدة' : 'Add New Branch/POS'}</span>
            </button>
          </div>

          {isAddingBranch && (
            <form onSubmit={handleCreateBranch} className="bg-slate-50 border border-slate-200 rounded-xl p-6 shadow-inner space-y-4 animate-in slide-in-from-top duration-200">
              <div className="flex justify-between items-center border-b pb-2 mb-2">
                <h3 className="font-bold text-slate-800 text-sm flex items-center gap-1">
                  <Store className="h-4 w-4 text-indigo-600" />
                  <span>{editingBranchId ? (lang === 'ar' ? 'تعديل نقطة البيع' : 'Edit POS Branch') : (lang === 'ar' ? 'نموذج تسجيل نقطة بيع ذكية' : 'Register New POS Hub')}</span>
                </h3>
                <button type="button" onClick={() => { setIsAddingBranch(false); setEditingBranchId(null); }} className="text-slate-400 hover:text-red-500">
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs text-slate-600 font-semibold mb-1">{lang === 'ar' ? 'اسم نقطة البيع *' : 'POS Branch Name *'}</label>
                  <input 
                    type="text" 
                    required
                    value={newBranch.name} 
                    onChange={e => setNewBranch({...newBranch, name: e.target.value})}
                    placeholder="مثال: نقطة مبيعات المعرض الشمالي"
                    className="w-full bg-white border rounded py-1.5 px-3 text-xs focus:ring-1 focus:ring-indigo-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs text-slate-600 font-semibold mb-1">{lang === 'ar' ? 'الكود (تلقائي)' : 'POS Code (Auto)'}</label>
                  <input 
                    type="text" 
                    value={newBranch.code} 
                    onChange={e => setNewBranch({...newBranch, code: e.target.value})}
                    placeholder={`POS-00${branches.length + 1}`}
                    className="w-full bg-white border rounded py-1.5 px-3 text-xs focus:ring-1 focus:ring-indigo-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs text-slate-600 font-semibold mb-1">{lang === 'ar' ? 'نوع الفرع / نقطة البيع' : 'POS Type'}</label>
                  <select 
                    value={newBranch.type}
                    onChange={e => setNewBranch({...newBranch, type: e.target.value as 'main' | 'sub'})}
                    className="w-full bg-white border rounded py-1.5 px-3 text-xs focus:ring-0 outline-none"
                  >
                    <option value="main">{lang === 'ar' ? 'مخزن رئيسي POS' : 'Main Warehouse POS'}</option>
                    <option value="sub">{lang === 'ar' ? 'مخزن فرعي POS' : 'Sub Warehouse POS'}</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs text-slate-600 font-semibold mb-1">{lang === 'ar' ? 'ربط مباشر بالمستودع *' : 'Linked Warehouse ID *'}</label>
                  <select 
                    value={newBranch.warehouseId}
                    onChange={e => setNewBranch({...newBranch, warehouseId: e.target.value})}
                    className="w-full bg-white border rounded py-1.5 px-3 text-xs focus:ring-0 outline-none"
                  >
                    {erpStores.map(st => (
                      <option key={st.id} value={st.id}>{st.code} ({st.name})</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs text-slate-600 font-semibold mb-1">{lang === 'ar' ? 'العنوان / الموقع جغرافي *' : 'Location Address *'}</label>
                  <input 
                    type="text" 
                    required
                    value={newBranch.location} 
                    onChange={e => setNewBranch({...newBranch, location: e.target.value})}
                    placeholder="مثال: الرياض - الياسمين"
                    className="w-full bg-white border rounded py-1.5 px-3 text-xs focus:ring-1 focus:ring-indigo-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs text-slate-600 font-semibold mb-1">{lang === 'ar' ? 'رقم الهاتف' : 'Terminal Support Phone'}</label>
                  <input 
                    type="text" 
                    value={newBranch.phone} 
                    onChange={e => setNewBranch({...newBranch, phone: e.target.value})}
                    placeholder="05xxxxxxx"
                    className="w-full bg-white border rounded py-1.5 px-3 text-xs focus:ring-1 focus:ring-indigo-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs text-slate-600 font-semibold mb-1">{lang === 'ar' ? 'الحالة الأساسية' : 'Initial Status'}</label>
                  <select 
                    value={newBranch.status}
                    onChange={e => setNewBranch({...newBranch, status: e.target.value as 'active' | 'suspended'})}
                    className="w-full bg-white border rounded py-1.5 px-3 text-xs focus:ring-0 outline-none"
                  >
                    <option value="active">{lang === 'ar' ? 'نشط وقابل للبيع' : 'Active / Recieving'}</option>
                    <option value="suspended">{lang === 'ar' ? 'موقوف / معلق الصلاحية' : 'Suspended'}</option>
                  </select>
                </div>

                <div className="flex items-center gap-2 pt-6">
                  <input 
                    type="checkbox" 
                    id="allowUniversal"
                    checked={newBranch.allowUniversal}
                    onChange={e => setNewBranch({...newBranch, allowUniversal: e.target.checked})}
                    className="h-4 w-4 rounded text-indigo-600 border-slate-300"
                  />
                  <label htmlFor="allowUniversal" className="text-xs font-semibold text-slate-700 select-none cursor-pointer">
                    {lang === 'ar' ? 'السماح برؤية بضاعة المخازن الأخرى' : 'Allow universal stock visibility'}
                  </label>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t">
                <button type="button" onClick={() => { setIsAddingBranch(false); setEditingBranchId(null); }} className="bg-slate-200 text-slate-700 hover:bg-slate-300 rounded px-4 py-2 text-xs font-semibold">
                  {lang === 'ar' ? 'إلغاء' : 'Cancel'}
                </button>
                <button type="submit" className="bg-indigo-600 hover:bg-indigo-700 text-white rounded px-5 py-2 text-xs font-semibold">
                  {editingBranchId ? (lang === 'ar' ? 'حفظ التعديلات' : 'Update POS') : (lang === 'ar' ? 'حفظ نقطة البيع' : 'Provision POS Terminal')}
                </button>
              </div>
            </form>
          )}

          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
            <div className="p-4 border-b bg-slate-50/50 flex justify-between items-center gap-3">
              <div className="relative w-64">
                <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  placeholder={lang === 'ar' ? 'بحث باسم أو كود أو عنوان الفرع...' : 'Search by name, code or location...'}
                  value={branchSearch}
                  onChange={(e) => setBranchSearch(e.target.value)}
                  className="w-full pr-9 pl-4 py-1.5 border border-slate-300 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 text-xs bg-white text-slate-800"
                />
              </div>
              <span className="text-xs text-slate-400 font-bold">{lang === 'ar' ? `عدد الفروع: ${branches.length}` : `Total branches: ${branches.length}`}</span>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full text-right text-xs">
                <thead className="bg-slate-50 text-slate-500 uppercase border-b border-slate-200 font-bold">
                  <tr>
                    <th className="p-4">{lang === 'ar' ? 'كود نقطة البيع' : 'POS Code'}</th>
                    <th className="p-4">{lang === 'ar' ? 'اسم نقطة البيع' : 'Branch POS Name'}</th>
                    <th className="p-4">{lang === 'ar' ? 'نوع النقطة' : 'Type'}</th>
                    <th className="p-4">{lang === 'ar' ? 'المستودع المرتبط' : 'Linked Warehouse'}</th>
                    <th className="p-4">{lang === 'ar' ? 'الموقع الجغرافي' : 'Location/Branch'}</th>
                    <th className="p-4 text-center">{lang === 'ar' ? 'الحالة' : 'Status'}</th>
                    <th className="p-4 text-center">{lang === 'ar' ? 'الكاشيرات' : 'Cashiers'}</th>
                    <th className="p-4 text-center">{lang === 'ar' ? 'صلاحيات الفروع' : 'Cross-stocking'}</th>
                    <th className="p-4 text-left">{lang === 'ar' ? 'إجمالي مبيعات اليوم' : 'Daily Sales Sum'}</th>
                    <th className="p-4 text-center">{lang === 'ar' ? 'خيارات' : 'Options'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                  {branches.filter(br => {
                    const query = branchSearch.toLowerCase();
                    return br.name.toLowerCase().includes(query) || 
                           br.code.toLowerCase().includes(query) || 
                           br.location.toLowerCase().includes(query);
                  }).map(br => {
                    return (
                      <tr key={br.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="p-4 font-mono font-bold text-slate-900">{br.code}</td>
                        <td className="p-4">
                          <span className="font-bold">{br.name}</span>
                          <span className="block text-[10px] text-slate-400 font-normal">{br.phone}</span>
                        </td>
                        <td className="p-4">
                          <span className={cn(
                            "px-2.5 py-1 rounded-full text-[10px] font-bold",
                            br.type === 'main' ? "bg-amber-100 text-amber-800" : "bg-blue-100 text-blue-800"
                          )}>
                            {br.type === 'main' ? (lang === 'ar' ? 'مخزن رئيسي POS' : 'Main POS') : (lang === 'ar' ? 'مخزن فرعي POS' : 'Sub POS')}
                          </span>
                        </td>
                        <td className="p-4">
                          <div className="flex items-center gap-1">
                            <Layers className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                            <span className="font-semibold">{br.warehouseName}</span>
                          </div>
                        </td>
                        <td className="p-4 text-slate-500 font-normal">{br.location}</td>
                        <td className="p-4 text-center">
                          <button 
                            onClick={() => toggleBranchStatus(br.id)}
                            className={cn(
                              "px-2 py-0.5 rounded text-[10px] font-bold border",
                              br.status === 'active' 
                                ? "bg-emerald-50 text-emerald-700 border-emerald-300 hover:bg-emerald-100" 
                                : "bg-red-50 text-red-700 border-red-300 hover:bg-red-100"
                            )}
                          >
                            {br.status === 'active' ? (lang === 'ar' ? 'نشط' : 'Active') : (lang === 'ar' ? 'موقوف' : 'Suspended')}
                          </button>
                        </td>
                        <td className="p-4 text-center font-bold text-slate-500">
                          {br.cashierCount} {lang === 'ar' ? 'كاشير' : 'cashiers'}
                        </td>
                        <td className="p-4 text-center">
                          {br.allowUniversalWarehouses ? (
                            <span className="text-emerald-600 font-semibold">{lang === 'ar' ? 'مفتوح للمخازن' : 'Enabled'}</span>
                          ) : (
                            <span className="text-slate-400">{lang === 'ar' ? 'مرتبط فقط' : 'Strict Warehouse only'}</span>
                          )}
                        </td>
                        <td className="p-4 text-left font-bold text-indigo-700">{formatCurrency(br.dailySales)}</td>
                        <td className="p-4 text-center">
                          <div className="flex justify-center gap-2">
                            <button 
                              onClick={() => {
                                setNewBranch({
                                  name: br.name,
                                  code: br.code,
                                  type: br.type,
                                  warehouseId: br.warehouseId,
                                  warehouseName: br.warehouseName,
                                  location: br.location,
                                  phone: br.phone,
                                  status: br.status,
                                  allowUniversal: br.allowUniversalWarehouses
                                });
                                setEditingBranchId(br.id);
                                setIsAddingBranch(true);
                              }}
                              className="p-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors"
                              title={lang === 'ar' ? 'تعديل' : 'Edit'}
                            >
                              <Edit3 className="h-3.5 w-3.5" />
                            </button>
                            <button 
                              onClick={() => archiveBranch(br.id)}
                              className="p-1 rounded bg-slate-100 hover:bg-red-100 text-red-600 transition-colors"
                              title={lang === 'ar' ? 'أرشفة' : 'Archive'}
                            >
                              <Archive className="h-3.5 w-3.5" />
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

      {/* ========================================================= */}
      {/* SCENARIO 2: CASHIERS LIST & PERMISSIONS */}
      {/* ========================================================= */}
      {activeView === 'cashiers' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center bg-white p-4 border rounded-xl shadow-sm">
            <div>
              <h2 className="text-lg font-bold text-slate-800">{lang === 'ar' ? 'إيجاد وضبط حسابات الكاشير' : 'Cashiers Access & Authorization Panel'}</h2>
              <p className="text-xs text-slate-500 mt-1">{lang === 'ar' ? 'توفير حساب دخول وبريد مشفّر وتوزيع الفروع' : 'Verify credentials and grant authorization parameters'}</p>
            </div>
            <button 
              onClick={() => setIsAddingCashier(true)}
              className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold px-4 py-2 flex items-center gap-2 shadow-sm transition-colors"
            >
              <UserPlus className="h-4 w-4 shrink-0" />
              <span>{lang === 'ar' ? 'إضافة كاشير جديد' : 'Invite New Cashier Account'}</span>
            </button>
          </div>

          {isAddingCashier && (
            <form onSubmit={handleCreateCashier} className="bg-slate-50 border border-slate-200 rounded-xl p-6 shadow-inner space-y-4">
              <div className="flex justify-between items-center border-b pb-2 mb-2">
                <h3 className="font-bold text-slate-800 text-sm flex items-center gap-1">
                  <Lock className="h-4 w-4 text-indigo-600" />
                  <span>{editingCashierId ? (lang === 'ar' ? 'تعديل بيانات وصلاحيات الكاشير' : 'Edit Cashier Blueprint') : (lang === 'ar' ? 'تشفير وضبط صلاحيات الكاشير الجديد' : 'New Cashier Security Blueprint')}</span>
                </h3>
                <button 
                  type="button" 
                  onClick={() => {
                    setIsAddingCashier(false);
                    setEditingCashierId(null);
                    setNewCashier({
                      name: '',
                      email: '',
                      password: '',
                      confirmPassword: '',
                      phone: '',
                      posBranchId: 'BR-1',
                      permissions: {
                        openSaleScreen: true,
                        createInvoice: true,
                        deductStock: true,
                        printInvoice: true,
                        closeShift: true,
                        deleteInvoices: false
                      }
                    });
                  }} 
                  className="text-slate-400 hover:text-red-500"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs text-slate-600 font-semibold mb-1">{lang === 'ar' ? 'الاسم الكامل *' : 'Full Legal Name *'}</label>
                  <input 
                    type="text" 
                    required
                    value={newCashier.name} 
                    onChange={e => setNewCashier({...newCashier, name: e.target.value})}
                    placeholder="مثال: يحيى الغامدي"
                    className="w-full bg-white border rounded py-1.5 px-3 text-xs focus:ring-1 focus:ring-indigo-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs text-slate-600 font-semibold mb-1">{lang === 'ar' ? 'البريد الإلكتروني (Login Email)' : 'Username / Security Email'}</label>
                  <input 
                    type="email" 
                    required
                    value={newCashier.email} 
                    onChange={e => setNewCashier({...newCashier, email: e.target.value})}
                    placeholder="yahya@system.com"
                    className="w-full bg-white border rounded py-1.5 px-3 text-xs focus:ring-1 focus:ring-indigo-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs text-slate-600 font-semibold mb-1">{lang === 'ar' ? 'رقم الهاتف الخاص بالكاشير' : 'Phone Number'}</label>
                  <input 
                    type="text" 
                    value={newCashier.phone} 
                    onChange={e => setNewCashier({...newCashier, phone: e.target.value})}
                    placeholder="059xxxxxx"
                    className="w-full bg-white border rounded py-1.5 px-3 text-xs focus:ring-1 focus:ring-indigo-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs text-slate-600 font-semibold mb-1">{lang === 'ar' ? 'كلمة المرور' : 'Password'}</label>
                  <input 
                    type="password" 
                    required={!editingCashierId}
                    value={newCashier.password} 
                    onChange={e => setNewCashier({...newCashier, password: e.target.value})}
                    placeholder="••••••••"
                    className="w-full bg-white border rounded py-1.5 px-3 text-xs focus:ring-1 focus:ring-indigo-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs text-slate-600 font-semibold mb-1">{lang === 'ar' ? 'تأكيد كلمة المرور' : 'Confirm Password'}</label>
                  <input 
                    type="password" 
                    required={!editingCashierId}
                    value={newCashier.confirmPassword} 
                    onChange={e => setNewCashier({...newCashier, confirmPassword: e.target.value})}
                    placeholder="••••••••"
                    className="w-full bg-white border rounded py-1.5 px-3 text-xs focus:ring-1 focus:ring-indigo-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs text-slate-600 font-semibold mb-1">{lang === 'ar' ? 'نقطة البيع الحصرية له *' : 'Assigned POS Branch *'}</label>
                  <select 
                    value={newCashier.posBranchId}
                    onChange={e => setNewCashier({...newCashier, posBranchId: e.target.value})}
                    className="w-full bg-white border rounded py-1.5 px-3 text-xs focus:ring-0 outline-none"
                  >
                    {branches.map(b => (
                      <option key={b.id} value={b.id}>{b.code} - {b.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Cashiers customized permissions checklist */}
              <div className="bg-white p-4 rounded-lg border border-slate-200">
                <span className="block text-xs font-bold text-slate-800 mb-2">{lang === 'ar' ? 'صلاحيات هذا الكاشير الأمنية (صندوق التحكم)' : 'Permissions & System Grants for Cashier'}</span>
                
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  <div className="flex items-center gap-2">
                    <input 
                      type="checkbox" 
                      id="perm_openSale"
                      checked={newCashier.permissions.openSaleScreen}
                      onChange={e => setNewCashier({
                        ...newCashier,
                        permissions: { ...newCashier.permissions, openSaleScreen: e.target.checked }
                      })}
                      className="h-4 w-4 text-indigo-600 rounded border-slate-300 pointer-events-auto"
                    />
                    <label htmlFor="perm_openSale" className="text-xs text-slate-700 font-semibold cursor-pointer select-none">
                      {lang === 'ar' ? 'فتح شاشة البيع فقط' : 'Open Sale screen only'}
                    </label>
                  </div>

                  <div className="flex items-center gap-2">
                    <input 
                      type="checkbox" 
                      id="perm_createInvoice"
                      checked={newCashier.permissions.createInvoice}
                      onChange={e => setNewCashier({
                        ...newCashier,
                        permissions: { ...newCashier.permissions, createInvoice: e.target.checked }
                      })}
                      className="h-4 w-4 text-indigo-600 rounded border-slate-300 pointer-events-auto"
                    />
                    <label htmlFor="perm_createInvoice" className="text-xs text-slate-700 font-semibold cursor-pointer select-none">
                      {lang === 'ar' ? 'إنشاء فاتورة بيع' : 'Issue sales invoices'}
                    </label>
                  </div>

                  <div className="flex items-center gap-2">
                    <input 
                      type="checkbox" 
                      id="perm_deduct"
                      checked={newCashier.permissions.deductStock}
                      onChange={e => setNewCashier({
                        ...newCashier,
                        permissions: { ...newCashier.permissions, deductStock: e.target.checked }
                      })}
                      className="h-4 w-4 text-indigo-600 rounded border-slate-300 pointer-events-auto"
                    />
                    <label htmlFor="perm_deduct" className="text-xs text-slate-700 font-semibold cursor-pointer select-none">
                      {lang === 'ar' ? 'تعديل وخصم آلي للمخزون' : 'Deduct actual stock levels'}
                    </label>
                  </div>

                  <div className="flex items-center gap-2">
                    <input 
                      type="checkbox" 
                      id="perm_print"
                      checked={newCashier.permissions.printInvoice}
                      onChange={e => setNewCashier({
                        ...newCashier,
                        permissions: { ...newCashier.permissions, printInvoice: e.target.checked }
                      })}
                      className="h-4 w-4 text-indigo-600 rounded border-slate-300 pointer-events-auto"
                    />
                    <label htmlFor="perm_print" className="text-xs text-slate-700 font-semibold cursor-pointer select-none">
                      {lang === 'ar' ? 'طباعة فاتورة (Receipt)' : 'Print thermal receipt'}
                    </label>
                  </div>

                  <div className="flex items-center gap-2">
                    <input 
                      type="checkbox" 
                      id="perm_close"
                      checked={newCashier.permissions.closeShift}
                      onChange={e => setNewCashier({
                        ...newCashier,
                        permissions: { ...newCashier.permissions, closeShift: e.target.checked }
                      })}
                      className="h-4 w-4 text-indigo-600 rounded border-slate-300 pointer-events-auto"
                    />
                    <label htmlFor="perm_close" className="text-xs text-slate-700 font-semibold cursor-pointer select-none">
                      {lang === 'ar' ? 'إغلاق الشيفت والوردية' : 'Allow closing active shift'}
                    </label>
                  </div>

                  <div className="flex items-center gap-2">
                    <input 
                      type="checkbox" 
                      id="perm_delete"
                      checked={newCashier.permissions.deleteInvoices}
                      onChange={e => setNewCashier({
                        ...newCashier,
                        permissions: { ...newCashier.permissions, deleteInvoices: e.target.checked }
                      })}
                      className="h-4 w-4 text-indigo-600 rounded border-slate-300 pointer-events-auto"
                    />
                    <label htmlFor="perm_delete" className="text-xs text-slate-700 font-semibold cursor-pointer select-none">
                      {lang === 'ar' ? 'منع حذف الفواتير إلا بإذن مدير' : 'Prevent delete (Manager OTP)'}
                    </label>
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t">
                <button 
                  type="button" 
                  onClick={() => {
                    setIsAddingCashier(false);
                    setEditingCashierId(null);
                    setNewCashier({
                      name: '',
                      email: '',
                      password: '',
                      confirmPassword: '',
                      phone: '',
                      posBranchId: 'BR-1',
                      permissions: {
                        openSaleScreen: true,
                        createInvoice: true,
                        deductStock: true,
                        printInvoice: true,
                        closeShift: true,
                        deleteInvoices: false
                      }
                    });
                  }} 
                  className="bg-slate-200 text-slate-700 hover:bg-slate-300 rounded px-4 py-2 text-xs font-semibold"
                >
                  {lang === 'ar' ? 'إلغاء' : 'Cancel'}
                </button>
                <button type="submit" className="bg-indigo-600 hover:bg-indigo-700 text-white rounded px-5 py-2 text-xs font-semibold">
                  {editingCashierId ? (lang === 'ar' ? 'حفظ التعديلات' : 'Save Changes') : (lang === 'ar' ? 'تسجيل الكاشير مع الصلاحيات' : 'Invite Cashier & Permissions')}
                </button>
              </div>
            </form>
          )}

          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
            <div className="p-4 border-b bg-slate-50/50 flex justify-between items-center gap-3">
              <div className="relative w-64">
                <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  placeholder={lang === 'ar' ? 'بحث باسم أو بريد أو جوال الكاشير...' : 'Search by name, email or phone...'}
                  value={cashierSearch}
                  onChange={(e) => setCashierSearch(e.target.value)}
                  className="w-full pr-9 pl-4 py-1.5 border border-slate-300 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 text-xs bg-white text-slate-800"
                />
              </div>
              <span className="text-xs text-slate-400 font-bold">{lang === 'ar' ? `عدد الكاشيرات: ${cashiers.length}` : `Total cashiers: ${cashiers.length}`}</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-right text-xs">
                <thead className="bg-slate-50 text-slate-500 border-b border-slate-200 font-bold">
                  <tr>
                    <th className="p-4">{lang === 'ar' ? 'اسم الكاشير' : 'Cashier Name'}</th>
                    <th className="p-4">{lang === 'ar' ? 'البريد الإلكتروني (Username)' : 'Login Username'}</th>
                    <th className="p-4">{lang === 'ar' ? 'الرقم السري (Encrypted)' : 'Password Hash'}</th>
                    <th className="p-4">{lang === 'ar' ? 'رقم الجوال' : 'Phone'}</th>
                    <th className="p-4">{lang === 'ar' ? 'نقطة البيع المصاحب لها' : 'Assigned POS Node'}</th>
                    <th className="p-4 text-center">{lang === 'ar' ? 'حالة الحساب' : 'Account Status'}</th>
                    <th className="p-4 text-center">{lang === 'ar' ? 'صلاحيات التشغيل' : 'Permissions granted'}</th>
                    <th className="p-4 text-left">{lang === 'ar' ? 'آخر تسجيل دخول' : 'Last Logged Activity'}</th>
                    <th className="p-4 text-center">{lang === 'ar' ? 'خيارات' : 'Options'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                  {cashiers.filter(c => {
                    const query = cashierSearch.toLowerCase();
                    return c.name.toLowerCase().includes(query) || 
                           c.email.toLowerCase().includes(query) || 
                           c.phone.includes(query) ||
                           c.posBranchName.toLowerCase().includes(query);
                  }).map(csh => {
                    return (
                      <tr key={csh.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="p-4 text-slate-950 font-bold flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full bg-blue-500" />
                          <span>{csh.name}</span>
                        </td>
                        <td className="p-4 font-mono select-all text-indigo-700">{csh.email}</td>
                        <td className="p-4 font-mono text-slate-400">SHA256: e8b0...cf3f</td>
                        <td className="p-4 text-slate-500">{csh.phone}</td>
                        <td className="p-4">
                          <span className="font-bold text-slate-800">{csh.posBranchName}</span>
                        </td>
                        <td className="p-4 text-center">
                          <button 
                            onClick={() => {
                              setCashiers(prev => prev.map(c => c.id === csh.id ? { ...c, status: c.status === 'active' ? 'suspended' : 'active' } : c));
                            }}
                            className={cn(
                              "px-2.5 py-1 rounded text-[10px] font-bold",
                              csh.status === 'active' ? "bg-emerald-100 text-emerald-800" : "bg-red-100 text-red-800"
                            )}
                          >
                            {csh.status === 'active' ? (lang === 'ar' ? 'نشط' : 'Active') : (lang === 'ar' ? 'موقوف' : 'Suspended')}
                          </button>
                        </td>
                        <td className="p-4 text-center">
                          <div className="flex flex-wrap justify-center gap-1">
                            {csh.permissions.openSaleScreen && <span className="bg-indigo-50 text-indigo-700 text-[9px] px-1.5 py-0.5 rounded border border-indigo-200">بيع</span>}
                            {csh.permissions.deductStock && <span className="bg-teal-50 text-teal-700 text-[9px] px-1.5 py-0.5 rounded border border-teal-200">مخزن</span>}
                            {csh.permissions.closeShift && <span className="bg-amber-50 text-amber-700 text-[9px] px-1.5 py-0.5 rounded border border-amber-200">شيفت</span>}
                          </div>
                        </td>
                        <td className="p-4 text-left font-normal text-slate-400 font-mono">{csh.lastLogin}</td>
                        <td className="p-4 text-center">
                          <div className="flex justify-center gap-2">
                            <button 
                              onClick={() => {
                                setNewCashier({
                                  name: csh.name,
                                  email: csh.email,
                                  password: '',
                                  confirmPassword: '',
                                  phone: csh.phone,
                                  posBranchId: csh.posBranchId,
                                  permissions: { ...csh.permissions }
                                });
                                setEditingCashierId(csh.id);
                                setIsAddingCashier(true);
                              }}
                              className="p-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors"
                              title={lang === 'ar' ? 'تعديل الكاشير' : 'Edit Cashier'}
                            >
                              <Edit3 className="h-3.5 w-3.5" />
                            </button>
                            <button 
                              onClick={() => {
                                if (confirm(lang === 'ar' ? 'هل أنت متأكد من حذف حساب الكاشير هذا؟' : 'Are you sure you want to delete this cashier account?')) {
                                  setCashiers(prev => prev.filter(c => c.id !== csh.id));
                                }
                              }}
                              className="p-1 rounded bg-slate-100 hover:bg-red-100 text-red-600 transition-colors"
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

      {/* ========================================================= */}
      {/* SCENARIO 3: ACTIVE CASHIER & LIVE TERMINAL SCREEN */}
      {/* ========================================================= */}
      {activeView === 'terminal' && (
        <div className="space-y-6">
          
          {/* LOGIN GATE FOR CASHIER SIMULATOR */}
          {!loggedCashier ? (
            <div className="bg-white border rounded-xl p-8 shadow-md text-center max-w-xl mx-auto space-y-6">
              <div className="inline-flex h-14 w-14 bg-indigo-100 rounded-full items-center justify-center text-indigo-600 mb-2">
                <Lock className="h-7 w-7" />
              </div>
              <div className="space-y-2">
                <h2 className="text-xl font-bold text-slate-900">{lang === 'ar' ? 'بوابة دخول الكاشير ونقاط البيع' : 'Cashier Access Terminal'}</h2>
                <p className="text-xs text-slate-500">
                  {lang === 'ar' 
                    ? 'الرجاء اختيار حساب الكاشير للتسجيل في نقطة البيع والحصول على الوردية التلقائية:' 
                    : 'Select a custom cashier profile to launch their secure shift simulation:'}
                </p>
              </div>

              <div className="space-y-3 pt-4">
                {cashiers.map(csh => {
                  return (
                    <button
                      key={csh.id}
                      onClick={() => handleCashierLogin(csh.id)}
                      className={cn(
                        "w-full flex items-center justify-between p-4 rounded-xl border transition-all text-right",
                        csh.status === 'suspended'
                          ? "opacity-50 border-slate-200 bg-slate-50 cursor-not-allowed"
                          : "border-slate-200 hover:border-indigo-400 hover:bg-slate-50 active:scale-98 cursor-pointer"
                      )}
                    >
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white text-xs font-bold font-mono">
                          {csh.name.slice(0, 2)}
                        </div>
                        <div>
                          <span className="font-bold text-slate-800 block text-sm">{csh.name}</span>
                          <span className="text-[10px] text-slate-500 block">{csh.posBranchName}</span>
                        </div>
                      </div>
                      <div className="text-left">
                        <span className={cn(
                          "px-2 py-0.5 rounded text-[10px] font-bold block",
                          csh.status === 'active' ? "bg-emerald-100 text-emerald-800" : "bg-red-100 text-red-800"
                        )}>
                          {csh.status === 'active' ? (lang === 'ar' ? 'متاح للدخول' : 'Authorized') : (lang === 'ar' ? 'حساب موقوف' : 'Suspended')}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            /* IF LOGGED IN BUT NO OPEN SHIFT */
            !currentShift ? (
              <div className="bg-white border rounded-xl p-8 shadow-md text-center max-w-lg mx-auto space-y-6">
                <div className="inline-flex h-12 w-12 bg-amber-100 rounded-full items-center justify-center text-amber-600 mb-2">
                  <Clock className="h-6 w-6" />
                </div>
                <div className="space-y-1">
                  <h2 className="text-lg font-bold text-slate-900">{lang === 'ar' ? 'وردية محاسبة جديدة' : 'Open Daily Shift'}</h2>
                  <p className="text-xs text-slate-500">
                    {lang === 'ar' 
                      ? 'لا توجد وردية مفتوحة حالياً لهذا الكاشير. لفتح الوردية الذكية، يرجى تحديد العهدة النقدية الافتتاحية:' 
                      : 'You do not have a shift currently open. Please input your opening float to start sales:'}
                  </p>
                </div>

                <div className="bg-slate-50 p-4 rounded-lg text-right font-medium text-xs space-y-2">
                  <p>• {lang === 'ar' ? 'الكاشير الحالي' : 'Active Cashier'}: <span className="font-bold text-slate-950">{loggedCashier.name}</span></p>
                  <p>• {lang === 'ar' ? 'نقطة البيع المصروفة' : 'Allocated Station'}: <span className="font-bold text-slate-950">{loggedCashier.posBranchName}</span></p>
                  <p>• {lang === 'ar' ? 'المستودع المغذّي' : 'Source Warehouse'}: <span className="font-bold text-slate-950">
                    {branches.find(b => b.id === loggedCashier.posBranchId)?.warehouseName || 'المخزن الافتراضي'}
                  </span></p>
                </div>

                <div className="space-y-1 text-right">
                  <label className="text-xs font-semibold text-slate-700 block">{lang === 'ar' ? `مبلغ العهدة / الصندوق الافتتاحي (${currencySymbol}) *` : `Opening Drawer Float (${currencyCode}) *`}</label>
                  <input 
                    type="number"
                    value={openingFloatInput}
                    onChange={e => setOpeningFloatInput(e.target.value)}
                    className="w-full bg-slate-50 border rounded-lg p-2.5 outline-none font-bold text-slate-800 focus:bg-white"
                  />
                </div>

                <button
                  onClick={handleStartShift}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg py-3 text-xs font-bold transition-all shadow-md flex items-center justify-center gap-2"
                >
                  <CheckCircle className="h-4 w-4" />
                  <span>{lang === 'ar' ? 'افتتاح الوردية وبدء البيع آلياً' : 'Acknowledge Float & Start Shift'}</span>
                </button>
              </div>
            ) : (
              /* THE ENTIRE LIVE TERMINAL SYSTEM */
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Product Catalog Column */}
                <div className="lg:col-span-2 flex flex-col bg-white rounded-xl border border-slate-200 overflow-hidden h-[calc(100vh-14rem)]">
                  
                  {/* Search bar & Categories List */}
                  <div className="p-4 border-b border-slate-100 bg-slate-50 space-y-3">
                    <div className="flex gap-2">
                      <div className="relative flex-1">
                        <Search className={cn("absolute top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400", dir === 'rtl' ? 'right-3' : 'left-3')} />
                        <input 
                          type="text" 
                          placeholder={lang === 'ar' ? "البحث عن المنتجات بالاسم أو الباركود..." : "Scan or type product barcode..."} 
                          value={search}
                          onChange={(e) => setSearch(e.target.value)}
                          className={cn(
                            "w-full bg-white border border-slate-200 rounded-lg py-2 outline-none text-xs focus:ring-1 focus:ring-indigo-500",
                            dir === 'rtl' ? 'pl-4 pr-9' : 'pl-9 pr-4'
                          )}
                        />
                      </div>
                      
                      {/* Suspended Invoices Button */}
                      <button 
                        onClick={() => {
                          if (suspendedInvoices.length === 0) {
                            alert(lang === 'ar' ? 'سجل الانتظار فارغ' : 'No suspended invoices available to recall');
                          } else {
                            alert(lang === 'ar' ? `لديك ${suspendedInvoices.length} فواتير معلقة حالياً` : `You have ${suspendedInvoices.length} suspended invoices`);
                          }
                        }}
                        className="bg-slate-200 border text-slate-700 px-3 rounded-lg text-xs font-semibold flex items-center gap-1.5 hover:bg-slate-300 relative"
                      >
                        <Clock className="h-3.5 w-3.5" />
                        <span>{lang === 'ar' ? 'فواتير الانتظار' : 'Suspended List'}</span>
                        {suspendedInvoices.length > 0 && (
                          <span className="absolute -top-1.5 -right-1.5 bg-red-500 h-5 w-5 rounded-full text-[10px] text-white flex items-center justify-center font-bold">
                            {suspendedInvoices.length}
                          </span>
                        )}
                      </button>
                    </div>

                    {/* Category Carousel Filter */}
                    <div className="flex overflow-x-auto pb-1 gap-1.5 text-xs font-semibold">
                      <button 
                        onClick={() => setSelectedCategory('all')}
                        className={cn(
                          "whitespace-nowrap px-4 py-1.5 rounded border transition-all",
                          selectedCategory === 'all' ? "bg-indigo-600 text-white border-indigo-700" : "bg-white text-slate-500 border-slate-200 hover:bg-slate-100"
                        )}
                      >
                        {lang === 'ar' ? '✨ الكل' : '✨ All Items'}
                      </button>

                      {categoriesList.map(cat => (
                        <button 
                          key={cat.id}
                          onClick={() => setSelectedCategory(cat.id)}
                          className={cn(
                            "whitespace-nowrap px-4 py-1.5 rounded border transition-all",
                            selectedCategory === cat.id ? "bg-indigo-600 text-white border-indigo-700" : "bg-white text-slate-500 border-slate-200 hover:bg-slate-100"
                          )}
                        >
                          {lang === 'ar' ? cat.nameAr : cat.nameEn}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Suspended/Held queue card triggers inside view */}
                  {suspendedInvoices.length > 0 && (
                    <div className="bg-amber-50/70 border-b p-3 flex gap-2 overflow-x-auto">
                      <span className="text-xs font-bold text-amber-800 shrink-0 self-center">{lang === 'ar' ? 'استرجاع فاتورة معلقة:' : 'Recall Cart:'}</span>
                      {suspendedInvoices.map(s => (
                        <button 
                          key={s.id}
                          onClick={() => handleRecallInvoice(s)}
                          className="bg-white hover:bg-amber-100 border border-amber-200 rounded px-2.5 py-1 text-[10px] text-slate-800 font-bold flex items-center gap-1 shadow-sm transition-all"
                        >
                          <ArrowLeftRight className="h-3 w-3 text-amber-500" />
                          <span>{s.customerName} ({s.items.length} قطع)</span>
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Dynamic Interactive Products Grid Catalog */}
                  <div className="flex-1 overflow-y-auto p-4 bg-slate-50/50">
                    <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
                      {filteredProducts.map(product => {
                        const isOutOfStock = product.stock <= 0;
                        return (
                          <div 
                            key={product.id}
                            onClick={() => !isOutOfStock && addToCart(product)}
                            className={cn(
                              "bg-white border rounded-xl p-3 flex flex-col justify-between transition-all relative group h-40 select-none",
                              isOutOfStock 
                                ? "opacity-60 bg-slate-100 border-slate-200 cursor-not-allowed" 
                                : "border-slate-200 hover:border-indigo-400 hover:shadow-sm cursor-pointer active:scale-95"
                            )}
                          >
                            {/* Visual Stock Indicator */}
                            <span className={cn(
                              "absolute top-2 left-2 text-[8px] font-bold px-1.5 py-0.5 rounded",
                              isOutOfStock ? "bg-red-100 text-red-800" : "bg-teal-50 text-teal-700"
                            )}>
                              {isOutOfStock ? (lang === 'ar' ? 'نفذت الكمية' : 'Out of Stock') : `${lang === 'ar' ? 'متاح:' : 'Stock:'} ${product.stock}`}
                            </span>

                            <div className="flex-1 flex items-center justify-center mb-1">
                              <div className="w-12 h-12 bg-indigo-50 text-indigo-700 rounded-full flex items-center justify-center text-sm font-bold shadow-inner">
                                {product.nameEn.charAt(0)}
                              </div>
                            </div>

                            <div className="text-center">
                              <h4 className="font-bold text-slate-800 text-xs truncate leading-tight mb-1">
                                {lang === 'ar' ? product.nameAr : product.nameEn}
                              </h4>
                              <p className="text-xs text-indigo-700 font-bold font-mono">{formatCurrency(product.price)}</p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Cashier Invoice Cart Sidebar Column */}
                <div className="flex flex-col bg-white rounded-xl border border-slate-200 overflow-hidden h-[calc(100vh-14rem)] shadow-md">
                  
                  {/* Active Terminal Shift Summary Header */}
                  <div className="bg-slate-900 text-slate-100 p-4 border-b border-slate-950 flex justify-between items-center shrink-0">
                    <div>
                      <span className="text-[10px] text-slate-400 font-bold block">{lang === 'ar' ? 'الشيفت الفعال' : 'SYSTEM ACTIVE'}</span>
                      <span className="text-xs font-bold font-mono text-emerald-400">{currentShift.id}</span>
                    </div>

                    <div className="text-right">
                      <span className="text-[10px] bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 px-2 py-0.5 rounded font-bold">
                        {lang === 'ar' ? 'الخزانة قيد التشغيل' : 'Box opened'}
                      </span>
                    </div>
                  </div>

                  {/* Cart List */}
                  <div className="flex-1 overflow-y-auto p-3 space-y-2">
                    {cart.length === 0 ? (
                      <div className="h-full flex flex-col items-center justify-center text-slate-400 text-center px-4 space-y-2">
                        <ShoppingBag className="h-10 w-10 text-slate-300 animate-bounce" />
                        <span className="text-xs block font-bold text-slate-600">{lang === 'ar' ? 'امسح الصنف أو انقر للإضافة للسلة' : 'No items added in current sales queue'}</span>
                        <span className="text-[10px] text-slate-400 font-normal">{lang === 'ar' ? 'الفواتير تصدر وترحل فورياً لدفاتر الحسابات' : 'Inventory levels auto deduct upon payment'}</span>
                      </div>
                    ) : (
                      cart.map(item => (
                        <div key={item.id} className="bg-slate-50 border border-slate-150 rounded-lg p-3 relative flex gap-3 shadow-inner hover:border-slate-300">
                          
                          {/* Trash button */}
                          <button 
                            onClick={() => removeFromCart(item.id)}
                            className="absolute top-2 left-2 text-red-400 hover:text-red-600 p-1"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>

                          <div className="flex-1 space-y-2">
                            <h5 className="font-bold text-slate-800 text-xs leading-none">
                              {lang === 'ar' ? item.nameAr : item.nameEn}
                            </h5>
                            
                            <div className="flex justify-between items-center text-xs pt-1">
                              <span className="font-bold text-indigo-700 font-mono">{formatCurrency(item.price * item.cartQuantity)}</span>
                              
                              <div className="flex items-center gap-1 bg-white border rounded">
                                <button onClick={() => updateQuantity(item.id, -1)} className="w-5 h-5 flex items-center justify-center text-slate-400 hover:bg-slate-100">
                                  <Minus className="h-2.5 w-2.5" />
                                </button>
                                <span className="font-mono text-center w-5 font-bold">{item.cartQuantity}</span>
                                <button onClick={() => updateQuantity(item.id, 1)} className="w-5 h-5 flex items-center justify-center text-slate-400 hover:bg-slate-100">
                                  <Plus className="h-2.5 w-2.5" />
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>

                  {/* Totals & Discounts section */}
                  <div className="bg-slate-50 border-t p-4 shrink-0 space-y-4">
                    
                    {/* Discount/Coupon block */}
                    <div className="flex gap-2">
                      <div className="relative flex-1">
                        <Ticket className="absolute top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400 right-2" />
                        <input 
                          type="text" 
                          placeholder="الرمز (DISCOUNT10 / SAVE50)"
                          value={couponCode}
                          onChange={e => setCouponCode(e.target.value)}
                          className="w-full bg-white border rounded text-[10px] py-1.5 pl-2 pr-7 outline-none"
                        />
                      </div>
                      <button 
                        onClick={applyCoupon}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white rounded text-[10px] font-bold px-3 py-1.5 font-sans"
                      >
                        {lang === 'ar' ? 'تطبيق الكود' : 'Coupon'}
                      </button>
                    </div>

                    {/* Pricing Math */}
                    <div className="space-y-1.5 text-xs text-slate-500 font-medium">
                      <div className="flex justify-between">
                        <span>{lang === 'ar' ? 'الإجمالي الفرعي' : 'Subtotal'}</span>
                        <span className="font-mono">{formatCurrency(subtotal)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>{lang === 'ar' ? 'ضريبة القيمة المضافة 15%' : 'VAT 15%'}</span>
                        <span className="font-mono">{formatCurrency(tax)}</span>
                      </div>
                      <div className="flex justify-between text-red-600 font-semibold">
                        <span>{lang === 'ar' ? 'الخصوم المطبقة' : 'Discounts applied'}</span>
                        <span className="font-mono">-{formatCurrency(discount)}</span>
                      </div>

                      <div className="flex justify-between border-t pt-3 mt-3">
                        <span className="text-sm font-bold text-slate-800">{lang === 'ar' ? 'المبلغ الإجمالي المستحق' : 'Net Sales Amount'}</span>
                        <span className="text-xl font-bold font-mono text-indigo-700">{formatCurrency(total)}</span>
                      </div>
                    </div>

                    {/* Integrated Payment Gate triggers */}
                    {cart.length > 0 && (
                      <div className="space-y-2">
                        <div className="grid grid-cols-2 gap-2">
                          <button 
                            onClick={() => handleHoldInvoice()}
                            className="bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-lg p-2.5 text-xs font-bold transition-all flex items-center justify-center gap-1"
                          >
                            <Clock className="h-4 w-4" />
                            <span>{lang === 'ar' ? 'تعليق السلة' : 'Hold Cart'}</span>
                          </button>
                          
                          <button 
                            onClick={() => {
                              const name = prompt(lang === 'ar' ? 'أدخل اسم العميل لتعليق الفاتورة:' : 'Enter customer identifier for hold:');
                              if (name) {
                                setHoldCustomerName(name);
                                handleHoldInvoice();
                              }
                            }}
                            className="bg-slate-150 hover:bg-slate-200 text-slate-600 rounded-lg p-2 text-[10px] font-semibold flex items-center justify-center"
                          >
                            {lang === 'ar' ? 'تعليق مخصص' : 'Hold manual'}
                          </button>
                        </div>

                        {/* Direct payment methods */}
                        <div className="grid grid-cols-3 gap-1.5 pt-2 border-t">
                          <button 
                            onClick={() => handleCheckout('cash')}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg py-3 text-xs font-bold transition-all flex flex-col items-center justify-center gap-1 shadow-sm active:scale-95"
                          >
                            <Banknote className="h-4 w-4" />
                            <span>{lang === 'ar' ? 'كاش في الصندوق' : 'Cash Box'}</span>
                          </button>

                          <button 
                            onClick={() => handleCheckout('card')}
                            className="bg-slate-900 hover:bg-slate-950 text-white rounded-lg py-3 text-xs font-bold transition-all flex flex-col items-center justify-center gap-1 shadow-sm active:scale-95"
                          >
                            <CreditCard className="h-4 w-4" />
                            <span>{lang === 'ar' ? 'بطاقة بنك / فيزا' : 'Bank Visa'}</span>
                          </button>

                          <button 
                            onClick={() => handleCheckout('transfer')}
                            className="bg-blue-600 hover:bg-blue-700 text-white rounded-lg py-3 text-xs font-bold transition-all flex flex-col items-center justify-center gap-1 shadow-sm active:scale-95"
                          >
                            <ArrowLeftRight className="h-4 w-4" />
                            <span>{lang === 'ar' ? 'شبكة / تحويل' : 'Transfer'}</span>
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Close Cashier active Shift Simulation Trigger */}
                    <div className="pt-3 border-t">
                      <button
                        onClick={() => {
                          const cash = prompt(lang === 'ar' ? 'أدخل مبلغ النقدية الفعلي المتواجد بصندوق الكاشير حالياً لإغلاق اليومية المالي:' : 'Declare closing cash drawer totals:');
                          if (cash !== null) {
                            handleCloseShift(parseFloat(cash) || 0);
                          }
                        }}
                        className="w-full bg-red-100 hover:bg-red-200 text-red-700 rounded-lg py-2 text-xs font-bold transition-all flex items-center justify-center gap-1.5"
                      >
                        <Lock className="h-3.5 w-3.5" />
                        <span>{lang === 'ar' ? 'تسوية اليومية وإغلاق الشيفت والوردية' : 'Declare end & Close Cash Box'}</span>
                      </button>
                    </div>

                  </div>

                </div>

              </div>
            )
          )}

        </div>
      )}

      {/* ========================================================= */}
      {/* SCENARIO 4: SHIFT MANAGEMENT & AUDITING LOG */}
      {/* ========================================================= */}
      {activeView === 'shifts' && (
        <div className="space-y-6">
          <div className="bg-white p-5 border rounded-xl shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-800">{lang === 'ar' ? 'سجل تسويات الكاشير والخزائن' : 'Cash Drawer Reconciliation Ledger'}</h2>
              <p className="text-xs text-slate-500 mt-1">{lang === 'ar' ? 'مطابقة التدفق النقدي ومراقبة انحراف الأرصدة (Variance tracking)' : 'Verify physical currency counts match ledger calculation logs'}</p>
            </div>
            
            <div className="flex gap-2">
              <button 
                onClick={() => {
                  alert(lang === 'ar' ? 'تم جلب وتحديث قيم الخزائن الموزعة لحظياً!' : 'All drawer systems validated!');
                }}
                className="bg-slate-100 text-slate-700 hover:bg-slate-200 text-xs font-bold px-3 py-2 rounded-lg flex items-center gap-1"
              >
                <RefreshCw className="h-4 w-4" />
                <span>{lang === 'ar' ? 'تحديث القيود' : 'Verify equilibrium'}</span>
              </button>
            </div>
          </div>

          <div className="bg-white border rounded-xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-right text-xs">
                <thead className="bg-slate-50 text-slate-500 border-b border-slate-200 font-bold">
                  <tr>
                    <th className="p-4">{lang === 'ar' ? 'كود الشيفت' : 'Shift ID'}</th>
                    <th className="p-4">{lang === 'ar' ? 'اسم الكاشير' : 'Account/Cashier'}</th>
                    <th className="p-4">{lang === 'ar' ? 'الفرع ونقطة بيع' : 'POS Branch'}</th>
                    <th className="p-4">{lang === 'ar' ? 'ساعة البدء / الإغلاق' : 'Openings vs Closures'}</th>
                    <th className="p-4 text-center">{lang === 'ar' ? 'الحالة' : 'Shift state'}</th>
                    <th className="p-4 text-center">{lang === 'ar' ? 'العهدة الافتتاحية' : 'Opening Float'}</th>
                    <th className="p-4 text-center">{lang === 'ar' ? 'المبيعات' : 'Sales Recorded'}</th>
                    <th className="p-4 text-center">{lang === 'ar' ? 'الرصيد الدفتري المتوقع' : 'Calculated Drawer'}</th>
                    <th className="p-4 text-center">{lang === 'ar' ? 'الرصيد الفعلي المصرح' : 'Declared Cash'}</th>
                    <th className="p-4 text-left font-bold">{lang === 'ar' ? 'العجز / الزيادة' : 'Variance / Audit'}</th>
                    <th className="p-4 text-center">{lang === 'ar' ? 'تدقيق' : 'Audit'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                  {shifts.map(s => {
                    const isClosed = s.status === 'closed';
                    const hasError = isClosed && (s.variance || 0) !== 0;

                    return (
                      <tr key={s.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="p-4 font-mono font-bold text-slate-900">{s.id}</td>
                        <td className="p-4">
                          <span className="font-bold">{s.cashierName}</span>
                        </td>
                        <td className="p-4">
                          <span className="font-semibold text-slate-800">{s.branchName}</span>
                        </td>
                        <td className="p-4">
                          <span className="block text-[11px] text-slate-500 font-semibold">{new Date(s.startTime).toLocaleTimeString(lang === 'ar' ? 'ar' : 'en-US')}</span>
                          {s.endTime && (
                            <span className="block text-[9px] text-slate-400 mt-0.5">{lang === 'ar' ? 'أغلق:' : 'Closed:'} {new Date(s.endTime).toLocaleTimeString(lang === 'ar' ? 'ar' : 'en-US')}</span>
                          )}
                        </td>
                        <td className="p-4 text-center">
                          <span className={cn(
                            "px-2 py-0.5 rounded text-[10px] font-bold block mx-auto max-w-[60px]",
                            s.status === 'open' ? "bg-emerald-100 text-emerald-800" : "bg-slate-150 text-slate-600 border"
                          )}>
                            {s.status === 'open' ? (lang === 'ar' ? 'مفتوح' : 'Open') : (lang === 'ar' ? 'مغلق' : 'Closed')}
                          </span>
                        </td>
                        <td className="p-4 text-center font-mono">{formatCurrency(s.openingFloat)}</td>
                        <td className="p-4 text-center font-mono font-bold text-indigo-700">{formatCurrency(s.totalSales)} ({s.ordersCount} {lang === 'ar' ? 'فاتورة' : 'orders'})</td>
                        <td className="p-4 text-center font-mono font-semibold text-slate-800">{formatCurrency(s.expectedDrawer)}</td>
                        <td className="p-4 text-center font-mono font-semibold text-slate-600">
                          {s.actualDrawer !== undefined ? formatCurrency(s.actualDrawer) : '---'}
                        </td>
                        <td className="p-4 text-left">
                          {isClosed ? (
                            <span className={cn(
                              "font-mono font-bold font-sans",
                              hasError ? "text-red-600" : "text-emerald-600"
                            )}>
                              {s.variance === 0 ? (lang === 'ar' ? 'متطابق تماماً ✓' : 'Balanced ✓') : `${s.variance} ${currencySymbol}`}
                            </span>
                          ) : (
                            <span className="text-slate-400 font-normal">{lang === 'ar' ? 'قيد البيع' : 'On-going'}</span>
                          )}
                        </td>
                        <td className="p-4 text-center">
                          <button
                            onClick={() => setSelectedShiftForAudit(s)}
                            className="bg-indigo-50 border border-indigo-200/60 hover:bg-indigo-100 text-indigo-700 px-2.5 py-1 rounded text-[10px] font-bold transition-all"
                          >
                            {lang === 'ar' ? 'عرض التفاصيل' : 'Audit Details'}
                          </button>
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

      {/* ========================================================= */}
      {/* SCENARIO 5: POS REPORT & PERFORMANCE ANALYTICS */}
      {/* ========================================================= */}
      {activeView === 'analytics' && (
        <div className="space-y-6">
          
          {/* Dashboard summaries */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-white border rounded-xl p-4 shadow-sm space-y-2">
              <span className="text-xs text-slate-500 block font-semibold">{lang === 'ar' ? 'إجمالي مبيعات منفذ البيع' : 'Total Terminal Sales'}</span>
              <div className="flex md:items-center justify-between">
                <span className="text-xl font-extrabold text-indigo-700 font-mono">{formatCurrency(analyticsTotals.totalSales)}</span>
                <span className="text-[10px] bg-emerald-50 text-emerald-700 px-1.5 py-0.5 rounded font-bold font-sans">100% مطابقة</span>
              </div>
            </div>

            <div className="bg-white border rounded-xl p-4 shadow-sm space-y-2">
              <span className="text-xs text-slate-500 block font-semibold">{lang === 'ar' ? 'عدد عمليات الدفع' : 'Transactions Fulfilled'}</span>
              <div className="flex md:items-center justify-between">
                <span className="text-xl font-extrabold text-slate-800 font-mono">{analyticsTotals.txCount} {lang === 'ar' ? 'فاتورة' : 'bills'}</span>
                <span className="text-[10px] bg-blue-50 text-blue-700 px-1.5 py-0.5 rounded font-bold font-sans">قنوات آمنة</span>
              </div>
            </div>

            <div className="bg-white border rounded-xl p-4 shadow-sm space-y-2">
              <span className="text-xs text-slate-500 block font-semibold">{lang === 'ar' ? 'متوسط قيمة العملية' : 'Average Basket Value'}</span>
              <div className="flex md:items-center justify-between">
                <span className="text-xl font-extrabold text-indigo-700 font-mono">{formatCurrency(analyticsTotals.avgBasket)}</span>
                <span className="text-[10px] bg-purple-50 text-purple-700 px-1.5 py-0.5 rounded font-bold font-sans">الربحية المباشرة</span>
              </div>
            </div>

            <div className="bg-white border rounded-xl p-4 shadow-sm space-y-2">
              <span className="text-xs text-slate-500 block font-semibold">{lang === 'ar' ? 'تسويات الربط الضريبية' : 'Tax ZATCA Compliance'}</span>
              <div className="flex md:items-center justify-between">
                <span className="text-xs font-bold text-emerald-600 block">{lang === 'ar' ? 'المرحلة الثانية لربط الفواتير' : 'ZATCA Stage 2 OK'}</span>
                <span className="text-[10px] bg-teal-50 text-teal-700 px-1.5 py-0.5 rounded font-bold font-sans">نشط</span>
              </div>
            </div>
          </div>

          {/* Sales performance graph and Top Selling Products */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Recharts sales performance graphical chart */}
            <div className="lg:col-span-2 bg-white border rounded-xl p-5 shadow-sm space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">{lang === 'ar' ? 'منحنى أداء المبيعات' : 'Sales Performance'}</h3>
                <span className="text-[10px] text-indigo-600 font-bold bg-indigo-50 px-2 py-0.5 rounded font-sans">Real-time Chart</span>
              </div>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={salesOverTimeData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4}/>
                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} tickLine={false} />
                    <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} />
                    <Tooltip contentStyle={{ fontSize: '11px', borderRadius: '8px', border: '1px solid #e2e8f0' }} />
                    <Area type="monotone" dataKey="amount" stroke="#6366f1" strokeWidth={2} fillOpacity={1} fill="url(#colorSales)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Top selling products */}
            <div className="bg-white border rounded-xl p-5 shadow-sm space-y-4">
              <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">{lang === 'ar' ? 'المنتجات الأكثر مبيعاً' : 'Top Selling Products'}</h3>
              <div className="divide-y divide-slate-100 max-h-64 overflow-y-auto pr-1">
                {topSellingProducts.map((p, idx) => (
                  <div key={idx} className="flex justify-between items-center py-2.5 text-xs">
                    <div className="space-y-0.5">
                      <span className="font-bold text-slate-800 block">{lang === 'ar' ? p.nameAr : p.nameEn}</span>
                      <span className="text-[10px] text-slate-400">{p.category}</span>
                    </div>
                    <div className="text-left font-mono">
                      <span className="font-bold text-indigo-600 block">{formatCurrency(p.totalSales)}</span>
                      <span className="text-[10px] text-slate-400">{p.quantity} {lang === 'ar' ? 'مباع' : 'sold'}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* Payment breakdown graphs & Sales records */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Visual breakdown side panel */}
            <div className="bg-white border rounded-xl p-5 shadow-sm space-y-6">
              <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">{lang === 'ar' ? 'تحليل قنوات الدفع المستخدمة' : 'Revenues Split by Channel'}</h3>
              
              <div className="space-y-4">
                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-bold text-slate-700">
                    <span>{lang === 'ar' ? 'النقدية كاش' : 'Cash payments'}</span>
                    <span className="font-mono">{formatCurrency(analyticsTotals.cash)}</span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div 
                      className="bg-emerald-500 h-full rounded-full" 
                      style={{ width: `${analyticsTotals.totalSales > 0 ? (analyticsTotals.cash / analyticsTotals.totalSales) * 100 : 33}%` }} 
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-bold text-slate-700">
                    <span>{lang === 'ar' ? 'البطاقات الائتمانية / شبكة' : 'Bank Visa / Card'}</span>
                    <span className="font-mono">{formatCurrency(analyticsTotals.card)}</span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div 
                      className="bg-slate-800 h-full rounded-full" 
                      style={{ width: `${analyticsTotals.totalSales > 0 ? (analyticsTotals.card / analyticsTotals.totalSales) * 100 : 33}%` }} 
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-bold text-slate-700">
                    <span>{lang === 'ar' ? 'التحويل المستندي البنكي' : 'Bank Transfer'}</span>
                    <span className="font-mono">{formatCurrency(analyticsTotals.transfer)}</span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div 
                      className="bg-blue-600 h-full rounded-full" 
                      style={{ width: `${analyticsTotals.totalSales > 0 ? (analyticsTotals.transfer / analyticsTotals.totalSales) * 100 : 33}%` }} 
                    />
                  </div>
                </div>
              </div>

              {/* Top active branches comparative stat list */}
              <div className="pt-4 border-t space-y-3">
                <h4 className="text-xs font-bold text-slate-800">{lang === 'ar' ? 'أداء منافذ الفروع المباشر' : 'Branch revenue ranking'}</h4>
                <div className="space-y-2">
                  {branches.map((b, i) => (
                    <div key={b.id} className="flex justify-between items-center text-xs text-slate-600">
                      <span className="font-bold flex items-center gap-1.5">
                        <span className="text-[10px] text-slate-400 font-mono">#{i + 1}</span>
                        <span>{b.name}</span>
                      </span>
                      <span className="font-mono font-bold text-indigo-700">{formatCurrency(b.dailySales)}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Sales ledger lists */}
            <div className="lg:col-span-2 bg-white border rounded-xl p-5 shadow-sm space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">{lang === 'ar' ? 'سجل العمليات والبيع المباشر لليوم' : 'Today Recorded Sales Terminal Entries'}</h3>
                <span className="text-[10px] bg-indigo-50 border border-indigo-200 text-indigo-700 px-2 py-0.5 rounded font-bold font-sans">
                  {salesHistory.length} {lang === 'ar' ? 'عملية نشطة' : 'records'}
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-right text-xs">
                  <thead className="bg-slate-50 text-slate-500 font-bold border-b">
                    <tr>
                      <th className="p-3">{lang === 'ar' ? 'رقم الفاتورة' : 'Invoice No'}</th>
                      <th className="p-3">{lang === 'ar' ? 'منفذ البيع' : 'Branch Node'}</th>
                      <th className="p-3">{lang === 'ar' ? 'الكاشير' : 'Cashier'}</th>
                      <th className="p-3 text-center">{lang === 'ar' ? 'طريقة الدفع' : 'Payment Mode'}</th>
                      <th className="p-3 text-left font-bold">{lang === 'ar' ? 'المبلغ الصافي' : 'Total Net'}</th>
                      <th className="p-3 text-center">{lang === 'ar' ? 'الإجراء' : 'Actions'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                    {salesHistory.map(sale => {
                      return (
                        <tr key={sale.id} className="hover:bg-slate-50/80">
                          <td className="p-3 font-mono font-bold text-indigo-700 select-all">{sale.invoiceNumber}</td>
                          <td className="p-3">{sale.branchName}</td>
                          <td className="p-3 text-slate-500">{sale.cashierName}</td>
                          <td className="p-3 text-center">
                            <span className={cn(
                              "px-2 py-0.5 rounded text-[10px] font-bold border",
                              sale.paymentMethod === 'cash' ? "bg-emerald-50 text-emerald-700 border-emerald-200" :
                              sale.paymentMethod === 'card' ? "bg-slate-800 text-white border-slate-900" :
                              "bg-blue-50 text-blue-700 border-blue-200"
                            )}>
                              {sale.paymentMethod.toUpperCase()}
                            </span>
                          </td>
                          <td className="p-3 text-left font-extrabold text-slate-900">{formatCurrency(sale.total)}</td>
                          <td className="p-3 text-center">
                            <div className="flex justify-center gap-1.5">
                              <button 
                                onClick={() => {
                                  setLastPrintedInvoice(sale);
                                  setShowInvoiceModal(true);
                                }}
                                className="p-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-500 transition-colors"
                              >
                                <Printer className="h-3.5 w-3.5" />
                              </button>
                              <button 
                                onClick={() => handleRefundInvoice(sale.id)}
                                className="p-1 rounded bg-slate-100 hover:bg-red-50 text-red-500 transition-colors"
                                title={lang === 'ar' ? 'إرجاع الفاتورة' : 'Refund invoice'}
                              >
                                <X className="h-3.5 w-3.5" />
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

        </div>
      )}

      {/* ========================================================= */}
      {/* DIALOGS / POPUPS / RECEIPTS */}
      {/* ========================================================= */}
      {showInvoiceModal && lastPrintedInvoice && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-2xl max-w-sm w-full p-6 border text-right text-xs relative text-slate-800 font-medium space-y-4">
            
            {/* Close */}
            <button 
              onClick={() => setShowInvoiceModal(false)}
              className="absolute top-4 left-4 text-slate-400 hover:text-red-500"
            >
              <X className="h-5 w-5" />
            </button>

            {/* Print Header */}
            <div className="text-center space-y-1">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded bg-indigo-600 text-white shadow-sm font-bold text-lg mb-1">POS</span>
              <h2 className="text-sm font-bold text-slate-900">{lastPrintedInvoice.branchName}</h2>
              <p className="text-[10px] text-slate-400">{lastPrintedInvoice.warehouseName}</p>
              <div className="border-t border-dashed my-3" />
            </div>

            {/* Bill Details */}
            <div className="space-y-1.5 text-[10px] text-slate-500">
              <div className="flex justify-between">
                <span>{lang === 'ar' ? 'رقم الفاتورة المبسطة' : 'Simplfied Invoice No'}:</span>
                <span className="font-bold text-slate-800 font-mono">{lastPrintedInvoice.invoiceNumber}</span>
              </div>
              <div className="flex justify-between">
                <span>{lang === 'ar' ? 'الكاشير البيعي المعتمد' : 'Authorized Cashier'}:</span>
                <span className="font-bold text-slate-800">{lastPrintedInvoice.cashierName}</span>
              </div>
              <div className="flex justify-between">
                <span>{lang === 'ar' ? 'التوقيت الفعلي للدفعة' : 'Printed On'}:</span>
                <span className="font-mono text-slate-800">{new Date(lastPrintedInvoice.timestamp).toLocaleString(lang === 'ar' ? 'ar' : 'en-US')}</span>
              </div>
              <div className="flex justify-between">
                <span>{lang === 'ar' ? 'طريقة الدفع المستعملة' : 'Payment Type'}:</span>
                <span className="font-bold text-slate-800 uppercase">{lastPrintedInvoice.paymentMethod}</span>
              </div>
            </div>

            {/* Receipt Table */}
            <div className="space-y-1 pt-2 border-t border-dashed">
              <span className="block font-bold text-slate-800 text-[10px] pb-1">{lang === 'ar' ? 'المنتجات والخدمات المباعة:' : 'Billed goods list:'}</span>
              
              {lastPrintedInvoice.items.map(item => (
                <div key={item.id} className="flex justify-between py-1 text-[10px] border-b border-slate-50">
                  <span className="text-slate-700 font-bold">{lang === 'ar' ? item.nameAr : item.nameEn} (x{item.cartQuantity})</span>
                  <span className="font-mono">{formatCurrency(item.price * item.cartQuantity)}</span>
                </div>
              ))}
            </div>

            {/* Totals Breakdown */}
            <div className="pt-2 border-t border-dashed space-y-1 text-right text-[10px]">
              <div className="flex justify-between text-slate-500">
                <span>{lang === 'ar' ? 'الصافي غير شامل الضريبة' : 'Subtotal'}</span>
                <span className="font-mono">{formatCurrency(lastPrintedInvoice.subtotal)}</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>{lang === 'ar' ? 'الضريبة المستقطعة 15%' : 'VAT 15%'}</span>
                <span className="font-mono">{formatCurrency(lastPrintedInvoice.tax)}</span>
              </div>
              {lastPrintedInvoice.discount > 0 && (
                <div className="flex justify-between text-red-600 font-semibold">
                  <span>{lang === 'ar' ? 'قيمة الخصم الإلكتروني' : 'Discount'}</span>
                  <span className="font-mono">-{formatCurrency(lastPrintedInvoice.discount)}</span>
                </div>
              )}
              <div className="flex justify-between pt-2 border-t text-sm font-bold text-slate-900">
                <span>{lang === 'ar' ? 'المجموع النهائي المطلوب' : 'Grand Total Due'}</span>
                <span className="font-mono text-indigo-700">{formatCurrency(lastPrintedInvoice.total)}</span>
              </div>
            </div>

            {/* Thermal Barcode Mock */}
            <div className="text-center pt-4 space-y-2 border-t border-dashed">
              <div className="flex justify-center">
                {/* Barcode representation using simple styled columns */}
                <div className="flex h-10 w-44 gap-0.5 justify-center bg-slate-100 border p-2 rounded">
                  <div className="bg-slate-950 w-0.5 h-full"></div>
                  <div className="bg-slate-950 w-1 h-full"></div>
                  <div className="bg-slate-950 w-0.5 h-full"></div>
                  <div className="bg-slate-950 w-2 h-full"></div>
                  <div className="bg-transparent w-1 h-full"></div>
                  <div className="bg-slate-950 w-0.5 h-full"></div>
                  <div className="bg-slate-950 w-1 h-full"></div>
                  <div className="bg-slate-950 w-2 h-full"></div>
                  <div className="bg-slate-950 w-0.5 h-full"></div>
                  <div className="bg-slate-950 w-0.5 h-full"></div>
                </div>
              </div>
              <p className="text-[8px] text-slate-400 tracking-widest font-mono">ZATCA-QR-COMPLIANT-VERIFICATION</p>
              <div className="text-slate-400 text-[8px] font-sans">
                {lang === 'ar' ? 'نشكركم لتسوقكم معنا!' : 'Thank you for shopping!'}
              </div>
            </div>

            {/* Printable Controls */}
            <div className="pt-4 flex gap-2">
              <button 
                onClick={() => window.print()}
                className="flex-1 bg-slate-900 text-white rounded-lg py-2.5 font-bold hover:bg-slate-950 flex items-center justify-center gap-1.5"
              >
                <Printer className="h-4 w-4" />
                <span>{lang === 'ar' ? 'طباعة الإيصال الحراري' : 'Print Receipt'}</span>
              </button>
              <button 
                onClick={() => setShowInvoiceModal(false)}
                className="bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg px-4 py-2 text-xs font-bold"
              >
                {lang === 'ar' ? 'إغلاق' : 'Close'}
              </button>
            </div>

          </div>
        </div>
      )}

      {/* Shift Audit Details Modal */}
      {selectedShiftForAudit && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in">
          <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full p-6 border text-right text-xs relative text-slate-800 font-medium space-y-6">
            
            {/* Close */}
            <button 
              onClick={() => setSelectedShiftForAudit(null)}
              className="absolute top-4 left-4 text-slate-400 hover:text-red-500"
            >
              <X className="h-5 w-5" />
            </button>

            {/* Header */}
            <div>
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Clock className="h-5 w-5 text-indigo-600 shrink-0" />
                <span>{lang === 'ar' ? `تفاصيل تدقيق وردية الكاشير: ${selectedShiftForAudit.id}` : `Audit Details for Shift: ${selectedShiftForAudit.id}`}</span>
              </h3>
              <p className="text-xs text-slate-400 mt-1">{lang === 'ar' ? 'تقارير التسوية والعمليات والضرائب المطبقة للوردية' : 'Audit logs, payment splitting, and invoices list for shift'}</p>
            </div>

            {/* Info Summary Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-150">
              <div>
                <span className="text-[10px] text-slate-400 block font-semibold">{lang === 'ar' ? 'الكاشير' : 'Cashier'}</span>
                <span className="font-bold text-slate-800 block text-xs">{selectedShiftForAudit.cashierName}</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 block font-semibold">{lang === 'ar' ? 'نقطة البيع / الفرع' : 'Branch'}</span>
                <span className="font-bold text-slate-800 block text-xs">{selectedShiftForAudit.branchName}</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 block font-semibold">{lang === 'ar' ? 'وقت البدء' : 'Started At'}</span>
                <span className="font-mono text-slate-800 block text-xs">{new Date(selectedShiftForAudit.startTime).toLocaleTimeString(lang === 'ar' ? 'ar' : 'en-US')}</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 block font-semibold">{lang === 'ar' ? 'وقت الإغلاق' : 'Closed At'}</span>
                <span className="font-mono text-slate-800 block text-xs">
                  {selectedShiftForAudit.endTime ? new Date(selectedShiftForAudit.endTime).toLocaleTimeString(lang === 'ar' ? 'ar' : 'en-US') : '---'}
                </span>
              </div>
            </div>

            {/* Financial Ledger Split */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Financial Balance Summary */}
              <div className="space-y-3">
                <h4 className="font-bold text-slate-800 border-b pb-1 text-xs">{lang === 'ar' ? 'التسوية المالية للدرج' : 'Drawer Reconciliation Summary'}</h4>
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-500">{lang === 'ar' ? 'العهدة الافتتاحية (Float)' : 'Opening Float'}</span>
                    <span className="font-mono font-bold">{formatCurrency(selectedShiftForAudit.openingFloat)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">{lang === 'ar' ? 'إجمالي المبيعات المسجلة' : 'Recorded Sales'}</span>
                    <span className="font-mono font-bold text-indigo-700">{formatCurrency(selectedShiftForAudit.totalSales)}</span>
                  </div>
                  <div className="flex justify-between border-t pt-2 mt-2 font-bold">
                    <span>{lang === 'ar' ? 'الرصيد الدفتري المتوقع' : 'Expected Drawer'}</span>
                    <span className="font-mono text-slate-900">{formatCurrency(selectedShiftForAudit.expectedDrawer)}</span>
                  </div>
                  <div className="flex justify-between font-bold text-slate-600">
                    <span>{lang === 'ar' ? 'الرصيد الفعلي المصرح' : 'Declared Drawer'}</span>
                    <span className="font-mono">
                      {selectedShiftForAudit.actualDrawer !== undefined ? formatCurrency(selectedShiftForAudit.actualDrawer) : '---'}
                    </span>
                  </div>
                  <div className="flex justify-between border-t pt-2 mt-2 font-extrabold">
                    <span>{lang === 'ar' ? 'العجز أو الزيادة' : 'Variance / Audit'}</span>
                    <span className={cn(
                      "font-mono font-sans",
                      (selectedShiftForAudit.variance || 0) === 0 ? "text-emerald-600" : "text-red-600"
                    )}>
                      {selectedShiftForAudit.status === 'open' 
                        ? (lang === 'ar' ? 'الوردية لا زالت مفتوحة' : 'Ongoing Shift')
                        : selectedShiftForAudit.variance === 0 
                          ? (lang === 'ar' ? 'متطابق تماماً ✓' : 'Balanced ✓') 
                          : `${selectedShiftForAudit.variance} ${currencySymbol}`}
                    </span>
                  </div>
                </div>
              </div>

              {/* Payment Split */}
              <div className="space-y-3">
                <h4 className="font-bold text-slate-800 border-b pb-1 text-xs">{lang === 'ar' ? 'تحليل قنوات الدفع للشيفت' : 'Sales Split by Payment Mode'}</h4>
                <div className="space-y-3 text-xs">
                  <div className="space-y-1">
                    <div className="flex justify-between font-bold text-slate-700">
                      <span>{lang === 'ar' ? 'كاش نقدي' : 'Cash Box'}</span>
                      <span className="font-mono">{formatCurrency(auditPaymentSplit.cash)}</span>
                    </div>
                    <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                      <div 
                        className="bg-emerald-500 h-full rounded-full" 
                        style={{ width: `${selectedShiftForAudit.totalSales > 0 ? (auditPaymentSplit.cash / selectedShiftForAudit.totalSales) * 100 : 0}%` }} 
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between font-bold text-slate-700">
                      <span>{lang === 'ar' ? 'شبكة / بطاقات' : 'Bank Visa'}</span>
                      <span className="font-mono">{formatCurrency(auditPaymentSplit.card)}</span>
                    </div>
                    <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                      <div 
                        className="bg-slate-800 h-full rounded-full" 
                        style={{ width: `${selectedShiftForAudit.totalSales > 0 ? (auditPaymentSplit.card / selectedShiftForAudit.totalSales) * 100 : 0}%` }} 
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between font-bold text-slate-700">
                      <span>{lang === 'ar' ? 'تحويل بنكي' : 'Bank Transfer'}</span>
                      <span className="font-mono">{formatCurrency(auditPaymentSplit.transfer)}</span>
                    </div>
                    <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                      <div 
                        className="bg-blue-600 h-full rounded-full" 
                        style={{ width: `${selectedShiftForAudit.totalSales > 0 ? (auditPaymentSplit.transfer / selectedShiftForAudit.totalSales) * 100 : 0}%` }} 
                      />
                    </div>
                  </div>
                </div>
              </div>

            </div>

            {/* Billed Invoices List */}
            <div className="space-y-2 pt-2 border-t">
              <h4 className="font-bold text-slate-800 text-xs">{lang === 'ar' ? `قائمة الفواتير المصدرة (${auditInvoices.length} فواتير):` : `Issued Invoices during shift (${auditInvoices.length} invoices):`}</h4>
              <div className="border border-slate-150 rounded-xl overflow-hidden max-h-40 overflow-y-auto">
                <table className="w-full text-right text-xs">
                  <thead className="bg-slate-50 text-slate-500 font-bold border-b">
                    <tr>
                      <th className="p-2.5">{lang === 'ar' ? 'رقم الفاتورة' : 'Invoice No'}</th>
                      <th className="p-2.5 text-center">{lang === 'ar' ? 'الوقت' : 'Timestamp'}</th>
                      <th className="p-2.5 text-center">{lang === 'ar' ? 'طريقة الدفع' : 'Mode'}</th>
                      <th className="p-2.5 text-left">{lang === 'ar' ? 'المبلغ النهائي' : 'Amount'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                    {auditInvoices.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="p-4 text-center text-slate-400 font-normal">
                          {lang === 'ar' ? 'لم تصدر أي فواتير بيع خلال هذه الوردية' : 'No invoices issued during this shift.'}
                        </td>
                      </tr>
                    ) : (
                      auditInvoices.map(sale => (
                        <tr key={sale.id} className="hover:bg-slate-50">
                          <td className="p-2.5 font-mono font-bold text-indigo-700">{sale.invoiceNumber}</td>
                          <td className="p-2.5 text-center text-slate-500">
                            {new Date(sale.timestamp).toLocaleTimeString(lang === 'ar' ? 'ar' : 'en-US', { hour: '2-digit', minute: '2-digit' })}
                          </td>
                          <td className="p-2.5 text-center">
                            <span className="bg-slate-100 border text-slate-700 px-1.5 py-0.5 rounded text-[10px] uppercase font-bold text-center inline-block">
                              {sale.paymentMethod}
                            </span>
                          </td>
                          <td className="p-2.5 text-left font-bold text-slate-900">{formatCurrency(sale.total)}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Buttons */}
            <div className="pt-4 flex justify-end gap-2 border-t">
              <button 
                onClick={() => window.print()}
                className="bg-slate-900 text-white rounded-lg px-4 py-2 hover:bg-slate-950 flex items-center gap-1.5 font-bold"
              >
                <Printer className="h-3.5 w-3.5" />
                <span>{lang === 'ar' ? 'طباعة تقرير التسوية' : 'Print Shift Report'}</span>
              </button>
              <button 
                onClick={() => setSelectedShiftForAudit(null)}
                className="bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg px-5 py-2 font-bold"
              >
                {lang === 'ar' ? 'إغلاق' : 'Close'}
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
