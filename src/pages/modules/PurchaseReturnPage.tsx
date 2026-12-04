import { DataPanel, MetricGrid } from './ModulePrimitives'
import './PurchaseReturnPage.css'

function PurchaseReturnPage() {
  return (
    <div className="module-page purchase-return-page">
      <MetricGrid items={[
        { label: 'Returns this month', value: '4', detail: '1 awaiting supplier response' },
        { label: 'Return value', value: '₹5,680', detail: 'Across returned stock' },
      ]} />
      <DataPanel
        title="Purchase returns"
        description="Items returned to suppliers"
        columns={['Return number', 'Purchase bill', 'Supplier', 'Date', 'Amount', 'Status']}
        rows={[
          ['PR-0214', 'PB-0658', 'Meridian Goods', 'Today, 08:55', '₹1,240', 'Requested'],
          ['PR-0213', 'PB-0649', 'Northstar Wholesale', 'Dec 02, 13:15', '₹2,100', 'Approved'],
          ['PR-0212', 'PB-0641', 'Urban Threads Supply', 'Nov 28, 16:40', '₹2,340', 'Completed'],
        ]}
      />
    </div>
  )
}

export default PurchaseReturnPage
