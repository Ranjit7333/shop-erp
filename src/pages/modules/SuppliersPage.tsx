import { DataPanel, MetricGrid } from './ModulePrimitives'
import './SuppliersPage.css'

function SuppliersPage() {
  return (
    <div className="module-page suppliers-page">
      <MetricGrid items={[
        { label: 'Active suppliers', value: '28', detail: 'Available for purchase orders' },
        { label: 'Bills due', value: '5', detail: 'Payments to review' },
        { label: 'Outstanding', value: '₹18,250', detail: 'Across open supplier bills' },
      ]} />
      <DataPanel
        title="Supplier directory"
        description="Supplier contact and account overview"
        columns={['Supplier', 'Contact', 'Phone', 'Open bills', 'Balance']}
        rows={[
          ['Northstar Wholesale', 'Rohan Mehta', '+91 98765 11001', '2', '₹8,450'],
          ['Urban Threads Supply', 'Anika Shah', '+91 98765 11002', '1', '₹4,800'],
          ['Meridian Goods', 'Kabir Rao', '+91 98765 11003', '2', '₹5,000'],
        ]}
      />
    </div>
  )
}

export default SuppliersPage
