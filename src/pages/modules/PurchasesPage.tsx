import { DataPanel, MetricGrid } from './ModulePrimitives'
import './PurchasesPage.css'

function PurchasesPage() {
  return (
    <div className="module-page purchases-page">
      <MetricGrid items={[
        { label: 'Purchases this month', value: '₹96,780', detail: 'From 14 supplier bills' },
        { label: 'Unpaid bills', value: '₹18,250', detail: '5 supplier payments due' },
        { label: 'Items received', value: '426', detail: 'Across 9 deliveries' },
      ]} />
      <DataPanel
        title="Recent purchases"
        description="Latest bills received from suppliers"
        columns={['Bill number', 'Supplier', 'Date', 'Amount', 'Status']}
        rows={[
          ['PB-0671', 'Northstar Wholesale', 'Today, 09:30', '₹12,450', 'Received'],
          ['PB-0670', 'Urban Threads Supply', 'Yesterday, 16:15', '₹8,920', 'Pending'],
          ['PB-0669', 'Meridian Goods', 'Dec 02, 12:05', '₹18,760', 'Received'],
          ['PB-0668', 'Northstar Wholesale', 'Dec 01, 10:45', '₹6,340', 'Received'],
        ]}
      />
    </div>
  )
}

export default PurchasesPage
