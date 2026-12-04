import { DataPanel, MetricGrid } from './ModulePrimitives'
import './StockReportPage.css'

function StockReportPage() {
  return (
    <div className="module-page stock-report-page">
      <MetricGrid items={[
        { label: 'Products tracked', value: '342', detail: 'Across all categories' },
        { label: 'Low stock', value: '14', detail: 'Reorder recommended' },
        { label: 'Out of stock', value: '6', detail: 'Currently unavailable' },
      ]} />
      <DataPanel
        title="Stock levels"
        description="Current inventory quantities and reorder thresholds"
        columns={['SKU', 'Product', 'Category', 'In stock', 'Reorder at', 'Status']}
        rows={[
          ['SKU-1042', 'Cotton shirt', 'Apparel', '8', '15', 'Low stock'],
          ['SKU-2088', 'Classic jeans', 'Apparel', '0', '10', 'Out of stock'],
          ['SKU-3014', 'Canvas bag', 'Accessories', '42', '12', 'In stock'],
          ['SKU-4091', 'Leather belt', 'Accessories', '6', '10', 'Low stock'],
        ]}
      />
    </div>
  )
}

export default StockReportPage
