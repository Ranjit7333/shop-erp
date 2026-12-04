import { DataPanel, MetricGrid } from './ModulePrimitives'
import './SaleReportsPage.css'

function SaleReportsPage() {
  return (
    <div className="module-page sale-reports-page">
      <MetricGrid items={[
        { label: 'Gross sales', value: '₹1,84,320', detail: 'Current month' },
        { label: 'Bills issued', value: '128', detail: 'This month' },
        { label: 'Average bill', value: '₹1,440', detail: 'Per completed sale' },
      ]} />
      <DataPanel
        title="Sales by period"
        description="Summary of recent sales activity"
        columns={['Period', 'Bills', 'Gross sales', 'Returns', 'Net sales']}
        rows={[
          ['Dec 01 – Dec 04', '32', '₹48,620', '₹1,250', '₹47,370'],
          ['Nov 24 – Nov 30', '41', '₹61,840', '₹2,100', '₹59,740'],
          ['Nov 17 – Nov 23', '35', '₹49,230', '₹840', '₹48,390'],
          ['Nov 10 – Nov 16', '29', '₹42,810', '₹1,480', '₹41,330'],
        ]}
      />
    </div>
  )
}

export default SaleReportsPage
