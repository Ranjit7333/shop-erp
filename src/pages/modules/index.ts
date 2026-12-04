import type { ComponentType } from 'react'
import CustomersPage from './CustomersPage'
import PurchaseBillPage from './PurchaseBillPage'
import PurchaseReportPage from './PurchaseReportPage'
import PurchaseReturnPage from './PurchaseReturnPage'
import PurchasesPage from './PurchasesPage'
import ReportsPage from './ReportsPage'
import SaleBillPage from './SaleBillPage'
import SaleReportsPage from './SaleReportsPage'
import SaleReturnPage from './SaleReturnPage'
import SalesPage from './SalesPage'
import StockReportPage from './StockReportPage'
import SuppliersPage from './SuppliersPage'

export const MODULE_PAGES: Record<string, ComponentType> = {
  Sales: SalesPage,
  'Sale Bill': SaleBillPage,
  'Sale Return': SaleReturnPage,
  Purchases: PurchasesPage,
  'Purchase Bill': PurchaseBillPage,
  'Purchase Return': PurchaseReturnPage,
  Customers: CustomersPage,
  Suppliers: SuppliersPage,
  Reports: ReportsPage,
  'Stock Report': StockReportPage,
  'Sale Reports': SaleReportsPage,
  'Purchase Report': PurchaseReportPage,
}
