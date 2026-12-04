import { FormField } from './ModulePrimitives'
import './PurchaseBillPage.css'

function PurchaseBillPage() {
  return (
    <div className="module-page purchase-bill-page">
      <div className="module-form-panel">
        <section className="module-form-card">
          <h2>Purchase bill details</h2>
          <p>Record an invoice received from a supplier.</p>
          <div className="module-form-grid">
            <FormField label="Supplier invoice number" placeholder="Enter invoice number" />
            <FormField label="Bill date" type="date" />
            <FormField label="Supplier" placeholder="Choose a supplier" options={['Northstar Wholesale', 'Urban Threads Supply', 'Meridian Goods']} />
            <FormField label="Product" placeholder="Choose a product" options={['Cotton shirt', 'Classic jeans', 'Canvas bag']} />
            <FormField label="Quantity" type="number" placeholder="1" />
            <FormField label="Unit cost" type="number" placeholder="0.00" />
          </div>
        </section>
        <aside className="module-total-card">
          <h2>Bill summary</h2>
          <p>Totals preview</p>
          <div className="module-total-line"><span>Subtotal</span><strong>₹0.00</strong></div>
          <div className="module-total-line"><span>Tax</span><strong>₹0.00</strong></div>
          <div className="module-total-line"><span>Other charges</span><strong>₹0.00</strong></div>
          <div className="module-total-line grand-total"><span>Total</span><strong>₹0.00</strong></div>
        </aside>
      </div>
      <section className="purchase-bill-note">
        <strong>Bill items</strong>
        <span>Products and stock quantities will appear here when the purchase workflow is connected.</span>
      </section>
    </div>
  )
}

export default PurchaseBillPage
