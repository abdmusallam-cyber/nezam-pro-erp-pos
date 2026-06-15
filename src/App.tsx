import React from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { LanguageProvider } from './contexts/LanguageContext';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { HrProvider } from './contexts/HrContext';
import { Layout } from './components/Layout';
import { HrDashboard } from './pages/hr/HrDashboard';
import { HrEmployees } from './pages/hr/HrEmployees';
import { HrStructure } from './pages/hr/HrStructure';
import { HrAttendance } from './pages/hr/HrAttendance';
import { HrLeaves } from './pages/hr/HrLeaves';
import { HrLoans } from './pages/hr/HrLoans';
import { HrAdjustments } from './pages/hr/HrAdjustments';
import { HrPayroll } from './pages/hr/HrPayroll';
import { HrReports } from './pages/hr/HrReports';
import { Login } from './pages/Login';
import { Dashboard } from './pages/Dashboard';
import { POS } from './pages/POS';
import { Sales } from './pages/Sales';
import { Purchases } from './pages/Purchases';
import { Accounting } from './pages/Accounting';
import { salesPagesConfig } from './data/salesPagesData';
import { purchasesPagesConfig } from './data/purchasesPagesData';
import { accountingPagesConfig } from './data/accountingPagesData';
import { warehousePagesConfig } from './data/warehousePagesData';
import { GenericDataPage } from './components/GenericDataPage';
import { ItemsPage } from './pages/warehouses/ItemsPage';
import { ItemForm } from './pages/warehouses/ItemForm';
import { StoresPage } from './pages/warehouses/StoresPage';
import { StoreForm } from './pages/warehouses/StoreForm';
import { StoreBalances } from './pages/warehouses/StoreBalances';
import { StockTransfersPage } from './pages/warehouses/StockTransfersPage';
import { StockTransferForm } from './pages/warehouses/StockTransferForm';
import { StockTransferRequestsPage } from './pages/warehouses/StockTransferRequestsPage';
import { StockTransferRequestForm } from './pages/warehouses/StockTransferRequestForm';
import { WarehouseDashboard } from './pages/warehouses/WarehouseDashboard';
import { StockMovementsPage } from './pages/warehouses/StockMovementsPage';
import { ItemsMapPage } from './pages/warehouses/ItemsMapPage';
import { UnitsPage } from './pages/warehouses/UnitsPage';
import { BulkEditPage } from './pages/warehouses/BulkEditPage';
import { OpeningCostPage } from './pages/warehouses/OpeningCostPage';
import { InventoryCountPage } from './pages/warehouses/InventoryCountPage';
import { CategoriesPage } from './pages/warehouses/CategoriesPage';
import { ActivationPage } from './pages/warehouses/ActivationPage';
import { ReorderLimitPage } from './pages/warehouses/ReorderLimitPage';
import { GoodsReceiptPage } from './pages/warehouses/GoodsReceiptPage';
import { SalesReturnsPage } from './pages/sales/SalesReturnsPage';
import { SalesOrdersPage } from './pages/sales/SalesOrdersPage';
import { SalesQuotesPage } from './pages/sales/SalesQuotesPage';
import { ReceiveTransferPage } from './pages/warehouses/ReceiveTransferPage';
import { GoodsIssuePage } from './pages/warehouses/GoodsIssuePage';
import { PurchaseReturnsPage } from './pages/warehouses/PurchaseReturnsPage';
import { OpeningBalancePage } from './pages/warehouses/OpeningBalancePage';
import { Reports } from './pages/Reports';
import { Customers } from './pages/Customers';
import SuppliersPage from './pages/purchases/SuppliersPage';
import {
  SectionSettings,
  PrintDesign,
  DefaultValues,
  AutomatedReports,
  EmailReports,
  SmsSettings,
  TafqeetSettings,
  ActivateModules
} from './pages/settings/SettingsPages';
import { UsersSettings } from './pages/settings/UsersSettings';
 
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const location = useLocation();
 
  if (!user) {
    return <Navigate to="/login" replace />;
  }
 
  // If logged in as cashier, restrict access strictly to /pos to secure standard routes
  if (user.role === 'cashier' && !location.pathname.startsWith('/pos')) {
    return <Navigate to="/pos" replace />;
  }
 
  return <>{children}</>;
}
 
export default function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <HrProvider>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
            <Route index element={<Dashboard />} />
            <Route path="pos">
              <Route index element={<POS />} />
              <Route path="terminal" element={<POS />} />
              <Route path="branches" element={<POS />} />
              <Route path="cashiers" element={<POS />} />
              <Route path="shifts" element={<POS />} />
              <Route path="analytics" element={<POS />} />
            </Route>
            <Route path="sales">
              <Route index element={<Sales />} />
              <Route path="returns" element={<SalesReturnsPage />} />
              <Route path="orders" element={<SalesOrdersPage />} />
              <Route path="quotes" element={<SalesQuotesPage />} />
              <Route path="customers-data" element={<Customers />} />
              {salesPagesConfig
                .filter(page => !['returns', 'orders', 'quotes', 'customers-data'].includes(page.path))
                .map((page) => {
                  const routeProps: any = {
                    path: page.path,
                    element: <GenericDataPage {...page} />
                  };
                  return (
                    <Route 
                      key={page.path} 
                      {...routeProps} 
                    />
                  );
                })}
            </Route>
            <Route path="purchases">
              <Route index element={<Purchases />} />
              <Route path="purchase-returns" element={<PurchaseReturnsPage />} />
              <Route path="suppliers-data" element={<SuppliersPage />} />
              {purchasesPagesConfig
                .filter(page => !['purchase-returns', 'suppliers-data'].includes(page.path))
                .map((page) => {
                  const routeProps: any = {
                    path: page.path,
                    element: <GenericDataPage {...page} />
                  };
                  return (
                    <Route 
                      key={page.path} 
                      {...routeProps} 
                    />
                  );
                })}
            </Route>
            <Route path="accounting">
              <Route index element={<Accounting />} />
              {accountingPagesConfig.map((page) => {
                const routeProps: any = {
                  path: page.path,
                  element: <GenericDataPage {...page} />
                };
                return (
                  <Route 
                    key={page.path} 
                    {...routeProps} 
                  />
                );
              })}
            </Route>
            <Route path="warehouses">
              <Route index element={<WarehouseDashboard />} />
              <Route path="items">
                <Route index element={<ItemsPage />} />
                <Route path="new" element={<ItemForm />} />
              </Route>
              <Route path="stores">
                <Route index element={<StoresPage />} />
                <Route path="new" element={<StoreForm />} />
                <Route path=":id" element={<StoreBalances />} />
              </Route>
              <Route path="transfer">
                <Route index element={<StockTransfersPage />} />
                <Route path="new" element={<StockTransferForm />} />
              </Route>
              <Route path="transfer-request">
                <Route index element={<StockTransferRequestsPage />} />
                <Route path="new" element={<StockTransferRequestForm />} />
              </Route>
              <Route path="reports/item-card" element={<StockMovementsPage />} />
              <Route path="items-map" element={<ItemsMapPage />} />
              <Route path="units" element={<UnitsPage />} />
              <Route path="bulk-edit" element={<BulkEditPage />} />
              <Route path="opening-cost" element={<OpeningCostPage />} />
              <Route path="inventory-count" element={<InventoryCountPage />} />
              <Route path="categories" element={<CategoriesPage />} />
              <Route path="activation" element={<ActivationPage />} />
              <Route path="reorder-limit" element={<ReorderLimitPage />} />
              <Route path="receipt" element={<GoodsReceiptPage />} />
              <Route path="sales-returns" element={<SalesReturnsPage />} />
              <Route path="receive-transfer" element={<ReceiveTransferPage />} />
              <Route path="issue" element={<GoodsIssuePage />} />
              <Route path="purchase-returns" element={<PurchaseReturnsPage />} />
              <Route path="opening-balance" element={<OpeningBalancePage />} />
              {warehousePagesConfig
                .filter(p => !['items', 'stores', 'items-map', 'units', 'bulk-edit', 'opening-cost', 'inventory-count', 'categories', 'activation', 'reorder-limit', 'transfer', 'transfer-request', 'reports/item-card', 'receipt', 'sales-returns', 'receive-transfer', 'issue', 'purchase-returns', 'opening-balance'].includes(p.path))
                .map((page) => {
                  const routeProps: any = {
                    path: page.path,
                    element: <GenericDataPage {...page} />
                  };
                  return (
                    <Route 
                      key={page.path} 
                      {...routeProps} 
                    />
                  );
                })
              }
            </Route>
            {/* Settings Routes */}
            <Route path="settings">
              <Route index element={<Navigate to="sections" replace />} />
              <Route path="sections" element={<SectionSettings />} />
              <Route path="print" element={<PrintDesign />} />
              <Route path="defaults" element={<DefaultValues />} />
              <Route path="auto-reports" element={<AutomatedReports />} />
              <Route path="email" element={<EmailReports />} />
              <Route path="sms" element={<SmsSettings />} />
              <Route path="tafqeet" element={<TafqeetSettings />} />
              <Route path="modules" element={<ActivateModules />} />
              <Route path="users" element={<UsersSettings />} />
            </Route>
            <Route path="hr">
              <Route index element={<HrDashboard />} />
              <Route path="employees" element={<HrEmployees />} />
              <Route path="structure" element={<HrStructure />} />
              <Route path="attendance" element={<HrAttendance />} />
              <Route path="leaves" element={<HrLeaves />} />
              <Route path="loans" element={<HrLoans />} />
              <Route path="adjustments" element={<HrAdjustments />} />
              <Route path="payroll" element={<HrPayroll />} />
              <Route path="reports" element={<HrReports />} />
            </Route>
            <Route path="customers" element={<Customers />} />
            <Route path="reports" element={<Reports />} />
            <Route path="*" element={<div className="p-8 text-center text-slate-400">Under Construction</div>} />
          </Route>
        </Routes>
        </HrProvider>
      </AuthProvider>
    </LanguageProvider>
  );
}
