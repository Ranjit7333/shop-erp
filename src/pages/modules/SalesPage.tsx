import { DataPanel, MetricGrid } from './ModulePrimitives'
import './SalesPage.css'

function SalesPage() {
  return (
    <div className="module-page sales-page">
      <MetricGrid items={[
        { label: 'Sales today', value: '₹28,450', detail: '18 completed bills' },
        { label: 'This month', value: '₹1,84,320', detail: '12.8% above last month' },
        { label: 'Pending payments', value: '₹8,740', detail: '4 bills to follow up' },
      ]} />
      <DataPanel
        title="Recent sales"
        description="Latest sale bills recorded in the store"
        columns={['Bill number', 'Customer', 'Date', 'Amount', 'Status']}
        rows={[
          ['SB-2508', 'Olivia Martin', 'Today, 10:42', '₹4,250', 'Paid'],
          ['SB-2507', 'Noah Williams', 'Today, 10:18', '₹1,890', 'Paid'],
          ['SB-2506', 'Ava Johnson', 'Today, 09:56', '₹3,120', 'Pending'],
          ['SB-2505', 'Mia Davis', 'Yesterday, 17:20', '₹2,760', 'Paid'],
        ]}
      />
    </div>
  )
}

export default SalesPage
