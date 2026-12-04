import { ReportLinkGrid } from './ModulePrimitives'
import './ReportsPage.css'

function ReportsPage() {
  return (
    <div className="module-page reports-page">
      <section className="reports-intro">
        <div>
          <span>REPORT CENTER</span>
          <h2>Choose a report</h2>
          <p>Open a report to review stock, sales, or purchase activity.</p>
        </div>
      </section>
      <ReportLinkGrid items={[
        { label: 'Stock Report', to: '/reports/stock-report', description: 'On-hand quantity and reorder status' },
        { label: 'Sale Reports', to: '/reports/sale-reports', description: 'Sales totals and bill performance' },
        { label: 'Purchase Report', to: '/reports/purchase-report', description: 'Supplier spending and purchase activity' },
      ]} />
    </div>
  )
}

export default ReportsPage
