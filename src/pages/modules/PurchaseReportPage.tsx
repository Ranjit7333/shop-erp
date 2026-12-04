import { DataPanel, MetricGrid } from './ModulePrimitives'
import './PurchaseReportPage.css'

function PurchaseReportPage() {
  return (
    <div className="module-page purchase-report-page">
      <MetricGrid items={[
        { label: 'Purchase value', value: '₹96,780', detail: 'Current month' },
        { label: 'Bills received', value: '14', detail: 'From active suppliers' },
        { label: 'Returns', value: '₹5,680', detail: 'This month' },
      ]} />
      <DataPanel
        title="Purchases by supplier"
        description="Recent supplier purchase totals"
        columns={['Supplier', 'Bills', 'Purchase value', 'Returns', 'Net amount']}
        rows={[
          ['Northstar Wholesale', '5', '₹38,420', '₹2,100', '₹36,320'],
          ['Urban Threads Supply', '4', '₹27,860', '₹2,340', '₹25,520'],
          ['Meridian Goods', '5', '₹30,500', '₹1,240', '₹29,260'],
        ]}
      />
    </div>
  )
}

export default PurchaseReportPage
