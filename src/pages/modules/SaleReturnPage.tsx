import { DataPanel, MetricGrid } from './ModulePrimitives'
import './SaleReturnPage.css'

function SaleReturnPage() {
  return (
    <div className="module-page sale-return-page">
      <MetricGrid items={[
        { label: 'Returns this month', value: '12', detail: '3 awaiting inspection' },
        { label: 'Refund value', value: '₹8,460', detail: 'Across returned items' },
      ]} />
      <DataPanel
        title="Sale returns"
        description="Returned items and their refund status"
        columns={['Return number', 'Original bill', 'Customer', 'Date', 'Refund', 'Status']}
        rows={[
          ['SR-1082', 'SB-2491', 'Ava Johnson', 'Today, 09:40', '₹1,250', 'Review'],
          ['SR-1081', 'SB-2478', 'Mia Davis', 'Yesterday, 15:10', '₹840', 'Refunded'],
          ['SR-1080', 'SB-2462', 'Noah Williams', 'Dec 01, 11:35', '₹2,100', 'Refunded'],
        ]}
      />
    </div>
  )
}

export default SaleReturnPage
