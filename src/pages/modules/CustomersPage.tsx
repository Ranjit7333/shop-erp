import { DataPanel, MetricGrid } from './ModulePrimitives'
import './CustomersPage.css'

function CustomersPage() {
  return (
    <div className="module-page customers-page">
      <MetricGrid items={[
        { label: 'Total customers', value: '1,286', detail: 'All registered customers' },
        { label: 'New this month', value: '84', detail: '6.5% growth' },
        { label: 'Repeat customers', value: '62%', detail: 'Returned for another purchase' },
      ]} />
      <DataPanel
        title="Customer directory"
        description="Customer contact and purchase activity"
        columns={['Customer', 'Email', 'Phone', 'Last purchase', 'Total spent']}
        rows={[
          ['Olivia Martin', 'olivia@example.com', '+91 98765 43210', 'Today', '₹18,450'],
          ['Noah Williams', 'noah@example.com', '+91 98765 12430', 'Today', '₹12,870'],
          ['Ava Johnson', 'ava@example.com', '+91 98765 90876', 'Yesterday', '₹9,620'],
          ['Mia Davis', 'mia@example.com', '+91 98765 77654', 'Dec 02', '₹7,340'],
        ]}
      />
    </div>
  )
}

export default CustomersPage
