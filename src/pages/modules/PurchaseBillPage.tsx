import { useState } from 'react'
import type { FormEvent, HTMLInputTypeAttribute, ReactNode } from 'react'
import './PurchaseBillPage.css'

function todayInputValue() {
  const date = new Date()
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

function money(value: number) {
  return `₹${value.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

interface PurchaseBillFieldProps {
  label: string
  type?: HTMLInputTypeAttribute
  placeholder?: string
  options?: string[]
  defaultValue?: string
  readOnly?: boolean
  disabled?: boolean
  value?: string
  onChange?: (value: string) => void
  className?: string
}

function PurchaseBillField({
  label,
  type = 'text',
  placeholder,
  options,
  defaultValue,
  readOnly = false,
  disabled = false,
  value,
  onChange,
  className = '',
}: PurchaseBillFieldProps) {
  const id = `purchase-bill-${label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`

  return (
    <label className={`purchase-bill-field ${className}`} htmlFor={id}>
      <span>{label}</span>
      {options ? (
        <select
          id={id}
          disabled={disabled}
          {...(value !== undefined ? { value } : { defaultValue: defaultValue ?? '' })}
          onChange={(event) => onChange?.(event.currentTarget.value)}
        >
          <option value="">{placeholder ?? `Select ${label.toLowerCase()}`}</option>
          {options.map((option) => <option key={option} value={option}>{option}</option>)}
        </select>
      ) : (
        <input
          id={id}
          type={type}
          placeholder={placeholder}
          disabled={disabled}
          {...(value !== undefined ? { value } : { defaultValue })}
          readOnly={readOnly}
          onChange={(event) => onChange?.(event.currentTarget.value)}
        />
      )}
    </label>
  )
}

function PurchaseBillSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="purchase-bill-section">
      <h2 className="purchase-bill-section-title">{title}</h2>
      {children}
    </section>
  )
}

interface PurchaseItem {
  id: number
  product: string
  batch: string
  expiry: string
  quantity: number
  rate: number
  discount: number
  discountLabel: string
  amount: number
}

interface PurchaseBillAddress {
  vendor: string
  address: string
  district: string
  state: string
  country: string
  pin: string
  gstNo: string
}

const VENDORS = ['Northstar Wholesale', 'Urban Threads Supply', 'Meridian Goods']
const PRODUCTS = ['Cotton shirt', 'Classic jeans', 'Canvas bag']

function PurchaseBillBrowse() {
  const [fromDate, setFromDate] = useState(todayInputValue)
  const [toDate, setToDate] = useState(todayInputValue)
  const [vendor, setVendor] = useState('')
  const [search, setSearch] = useState('')
  const [message, setMessage] = useState('')

  return (
    <section className="purchase-bill-browse" aria-label="Browse purchase bills">
      <form
        className="purchase-bill-browse-filters"
        onSubmit={(event) => {
          event.preventDefault()
          setMessage('Saved bill browsing will be available when the purchase API is connected.')
        }}
      >
        <fieldset className="purchase-bill-date-range">
          <legend>Date Range</legend>
          <div>
            <label>
              <span className="purchase-bill-visually-hidden">From date</span>
              <input aria-label="From date" type="date" value={fromDate} onChange={(event) => setFromDate(event.currentTarget.value)} />
            </label>
            <span aria-hidden="true">–</span>
            <label>
              <span className="purchase-bill-visually-hidden">To date</span>
              <input aria-label="To date" type="date" value={toDate} onChange={(event) => setToDate(event.currentTarget.value)} />
            </label>
          </div>
        </fieldset>
        <PurchaseBillField
          label="Vendor"
          placeholder="All vendors"
          options={VENDORS}
          value={vendor}
          onChange={setVendor}
        />
        <button type="submit" className="purchase-bill-button">Search</button>
      </form>

      <div className="purchase-bill-browse-toolbar">
        <label className="purchase-bill-table-search">
          <input value={search} onChange={(event) => setSearch(event.currentTarget.value)} placeholder="Search" />
        </label>
      </div>

      <div className="purchase-bill-table-wrap">
        <table className="purchase-bill-table purchase-bill-browse-table">
          <thead>
            <tr>
              {['Action', 'Doc No / Date', 'Tally Status', 'Vendor', 'Vehicle No', 'Amount', 'Discount', 'Net Amount'].map((column) => (
                <th scope="col" key={column}>{column}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              <td colSpan={8} className="purchase-bill-empty-row">No saved bills found.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <footer className="purchase-bill-browse-footer">
        <span>{message || 'Showing 0 to 0 of 0 entries'}</span>
        <div aria-label="Table pagination">
          <button type="button" disabled aria-label="Previous page">‹</button>
          <button type="button" disabled aria-label="Next page">›</button>
          <select aria-label="Rows per page" defaultValue="100">
            <option>25</option>
            <option>50</option>
            <option>100</option>
          </select>
        </div>
      </footer>
    </section>
  )
}

function PurchaseBillPage() {
  const [activeTab, setActiveTab] = useState<'browse' | 'create'>('browse')
  const [message, setMessage] = useState('')
  const [product, setProduct] = useState('')
  const [quantity, setQuantity] = useState('')
  const [rate, setRate] = useState('')
  const [discount, setDiscount] = useState('')
  const [discountType, setDiscountType] = useState('')
  const [items, setItems] = useState<PurchaseItem[]>([])
  const [nextItemId, setNextItemId] = useState(0)
  const [batch, setBatch] = useState('')
  const [expiry, setExpiry] = useState('')
  const [billingAddress, setBillingAddress] = useState<PurchaseBillAddress>({
    vendor: '',
    address: '',
    district: '',
    state: '',
    country: 'India',
    pin: '',
    gstNo: '',
  })
  const [shippingAddress, setShippingAddress] = useState<PurchaseBillAddress>({
    vendor: '',
    address: '',
    district: '',
    state: '',
    country: 'India',
    pin: '',
    gstNo: '',
  })
  const [copyBillingToShipping, setCopyBillingToShipping] = useState(false)

  const totalAmount = items.reduce((total, item) => total + item.amount, 0)
  const totalDiscount = items.reduce((total, item) => total + item.discount, 0)
  const netAmount = totalAmount - totalDiscount
  const draftAmount = Number(quantity || 0) * Number(rate || 0)
  const draftDiscount = discountType === '%'
    ? draftAmount * Number(discount || 0) / 100
    : Number(discount || 0)

  const updateBillingAddress = (field: keyof PurchaseBillAddress, value: string) => {
    const updatedAddress = { ...billingAddress, [field]: value }
    setBillingAddress(updatedAddress)
    if (copyBillingToShipping) setShippingAddress(updatedAddress)
  }

  const handleCopyBillingChange = (checked: boolean) => {
    setCopyBillingToShipping(checked)
    if (checked) setShippingAddress(billingAddress)
  }

  const addItem = () => {
    const parsedQuantity = Number(quantity)
    const parsedRate = Number(rate)
    const parsedDiscount = Number(discount || 0)

    if (!product) {
      setMessage('Select a product before adding it to the bill.')
      return
    }
    if (!Number.isFinite(parsedQuantity) || parsedQuantity <= 0) {
      setMessage('Enter a quantity greater than zero.')
      return
    }
    if (!Number.isFinite(parsedRate) || parsedRate < 0) {
      setMessage('Enter a valid product rate.')
      return
    }
    if (!Number.isFinite(parsedDiscount) || parsedDiscount < 0) {
      setMessage('Discount must be zero or greater.')
      return
    }

    const amount = Math.round(parsedQuantity * parsedRate * 100) / 100
    if (discountType === '%' && parsedDiscount > 100) {
      setMessage('Discount percentage cannot exceed 100%.')
      return
    }
    const discountAmount = Math.round((discountType === '%' ? amount * parsedDiscount / 100 : parsedDiscount) * 100) / 100
    if (discountAmount > amount) {
      setMessage('Discount cannot exceed the product amount.')
      return
    }

    setItems((current) => [...current, {
      id: nextItemId,
      product,
      batch,
      expiry,
      quantity: parsedQuantity,
      rate: parsedRate,
      discount: discountAmount,
      discountLabel: discountType === '%' ? `${parsedDiscount}% / ${money(discountAmount)}` : money(discountAmount),
      amount,
    }])
    setNextItemId((id) => id + 1)
    setProduct('')
    setQuantity('')
    setRate('')
    setDiscount('')
    setDiscountType('')
    setBatch('')
    setExpiry('')
    setMessage('')
  }

  const handleSave = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!items.length) {
      setMessage('Add at least one product before saving the bill.')
      return
    }
    setMessage('Saving is not connected yet. Connect the purchase API to save this bill.')
  }

  return (
    <div className="module-page purchase-bill-page">
      <div className="purchase-bill-panel">
        <div className="purchase-bill-tabs" role="tablist" aria-label="Purchase bill views">
          {([
            ['browse', 'Browse'],
            ['create', 'Create'],
          ] as const).map(([tab, label]) => (
            <button
              type="button"
              key={tab}
              id={`purchase-bill-${tab}-tab`}
              role="tab"
              aria-selected={activeTab === tab}
              aria-controls="purchase-bill-tab-panel"
              className={activeTab === tab ? 'is-active' : ''}
              onClick={() => setActiveTab(tab)}
            >
              {label}
            </button>
          ))}
        </div>

        <div id="purchase-bill-tab-panel" className="purchase-bill-tab-panel" role="tabpanel" aria-labelledby={`purchase-bill-${activeTab}-tab`}>
          <div hidden={activeTab !== 'browse'}>
            <PurchaseBillBrowse />
          </div>

          <div hidden={activeTab !== 'create'}>
            <form className="purchase-bill-form" onSubmit={handleSave}>
              <div className="purchase-bill-document-grid">
                <PurchaseBillField label="Document Date" type="date" defaultValue={todayInputValue()} />
                <PurchaseBillField label="Document No" placeholder="Auto-generated" readOnly />
              </div>

              <div className="purchase-bill-address-columns">
                <PurchaseBillSection title="Billing To">
                  <PurchaseBillField label="Billing Vendor" placeholder="Select vendor" options={VENDORS} value={billingAddress.vendor} onChange={(value) => updateBillingAddress('vendor', value)} />
                  <PurchaseBillField label="Billing Address" placeholder="Vendor billing address" value={billingAddress.address} onChange={(value) => updateBillingAddress('address', value)} />
                  <div className="purchase-bill-three-grid">
                    <PurchaseBillField label="Billing District" placeholder="District" value={billingAddress.district} onChange={(value) => updateBillingAddress('district', value)} />
                    <PurchaseBillField label="Billing State" placeholder="State" value={billingAddress.state} onChange={(value) => updateBillingAddress('state', value)} />
                    <PurchaseBillField label="Billing Country" placeholder="Country" value={billingAddress.country} onChange={(value) => updateBillingAddress('country', value)} />
                  </div>
                  <div className="purchase-bill-two-grid">
                    <PurchaseBillField label="Billing PIN" placeholder="PIN code" value={billingAddress.pin} onChange={(value) => updateBillingAddress('pin', value)} />
                    <PurchaseBillField label="Billing GST No" placeholder="GST number" value={billingAddress.gstNo} onChange={(value) => updateBillingAddress('gstNo', value)} />
                  </div>
                </PurchaseBillSection>
                <PurchaseBillSection title="Shipped To">
                  <label className="purchase-bill-copy-checkbox">
                    <input
                      type="checkbox"
                      checked={copyBillingToShipping}
                      onChange={(event) => handleCopyBillingChange(event.currentTarget.checked)}
                    />
                    <span>Copy billing details</span>
                  </label>
                  <PurchaseBillField label="Shipping Vendor" placeholder="Select vendor" options={VENDORS} value={shippingAddress.vendor} onChange={(value) => setShippingAddress((address) => ({ ...address, vendor: value }))} disabled={copyBillingToShipping} />
                  <PurchaseBillField label="Shipping Address" placeholder="Shipping address" value={shippingAddress.address} onChange={(value) => setShippingAddress((address) => ({ ...address, address: value }))} disabled={copyBillingToShipping} />
                  <div className="purchase-bill-three-grid">
                    <PurchaseBillField label="Shipping District" placeholder="District" value={shippingAddress.district} onChange={(value) => setShippingAddress((address) => ({ ...address, district: value }))} disabled={copyBillingToShipping} />
                    <PurchaseBillField label="Shipping State" placeholder="State" value={shippingAddress.state} onChange={(value) => setShippingAddress((address) => ({ ...address, state: value }))} disabled={copyBillingToShipping} />
                    <PurchaseBillField label="Shipping Country" placeholder="Country" value={shippingAddress.country} onChange={(value) => setShippingAddress((address) => ({ ...address, country: value }))} disabled={copyBillingToShipping} />
                  </div>
                  <div className="purchase-bill-two-grid">
                    <PurchaseBillField label="Shipping PIN" placeholder="PIN code" value={shippingAddress.pin} onChange={(value) => setShippingAddress((address) => ({ ...address, pin: value }))} disabled={copyBillingToShipping} />
                    <PurchaseBillField label="Shipping GST No" placeholder="GST number" value={shippingAddress.gstNo} onChange={(value) => setShippingAddress((address) => ({ ...address, gstNo: value }))} disabled={copyBillingToShipping} />
                  </div>
                </PurchaseBillSection>
              </div>

              <PurchaseBillSection title="Vendor Details">
                <div className="purchase-bill-two-grid">
                  <PurchaseBillField label="Vendor" placeholder="Select vendor" options={VENDORS} />
                  <PurchaseBillField label="Bill From" placeholder="Select bill from" options={['Head office', 'Warehouse']} />
                </div>
                <PurchaseBillField label="Vendor Bank" placeholder="Select vendor bank" options={['Select vendor bank', 'Primary account']} />
              </PurchaseBillSection>

              <PurchaseBillSection title="Shipped From">
                <div className="purchase-bill-two-grid">
                  <PurchaseBillField label="Ship From Vendor" placeholder="Select vendor" options={VENDORS} />
                  <PurchaseBillField label="Ship From" placeholder="Select ship from" options={['Main warehouse', 'Branch warehouse']} />
                </div>
              </PurchaseBillSection>

              <PurchaseBillSection title="Product Details">
                <div className="purchase-bill-product-grid purchase-bill-product-identifiers">
                  <PurchaseBillField label="Product" placeholder="Select product" options={PRODUCTS} value={product} onChange={setProduct} />
                  <PurchaseBillField label="Batch No." placeholder="Batch number" value={batch} onChange={setBatch} />
                  <PurchaseBillField label="Expiry Date" type="date" value={expiry} onChange={setExpiry} />
                </div>
                <div className="purchase-bill-product-grid purchase-bill-product-grid-bottom">
                  <PurchaseBillField label="Qty" type="number" placeholder="0" value={quantity} onChange={setQuantity} />
                  <PurchaseBillField label="Rate" type="number" placeholder="0.00" value={rate} onChange={setRate} />
                  <PurchaseBillField label="Amount" value={quantity && rate ? money(Number(quantity) * Number(rate)) : ''} placeholder="0.00" readOnly />
                  <PurchaseBillField label="Discount Type" placeholder="Select" options={['Amount', '%']} value={discountType} onChange={(value) => { setDiscountType(value); setDiscount('') }} />
                  <PurchaseBillField label={discountType === '%' ? 'Discount %' : 'Discount Amount'} type="number" placeholder="0.00" value={discount} onChange={setDiscount} />
                  <PurchaseBillField label="Taxable Amount" value={quantity && rate ? money(Math.max(0, draftAmount - draftDiscount)) : ''} placeholder="0.00" readOnly />
                  <PurchaseBillField label="GST %" placeholder="Select tax category" options={['0%', '5%', '12%', '18%', '28%']} />
                  <PurchaseBillField label="IGST Amount" placeholder="0.00" readOnly />
                </div>
                <div className="purchase-bill-product-grid">
                  <PurchaseBillField label="CGST Amount" placeholder="0.00" readOnly />
                  <PurchaseBillField label="SGST Amount" placeholder="0.00" readOnly />
                  <PurchaseBillField label="Gross Amount" value={quantity && rate ? money(draftAmount - draftDiscount) : ''} placeholder="0.00" readOnly />
                  <PurchaseBillField label="Stock Point/Godown" placeholder="Select stock point" options={['Main warehouse', 'Branch warehouse']} />
                </div>
                <div className="purchase-bill-product-grid purchase-bill-product-actions">
                  <button type="button" className="purchase-bill-button purchase-bill-add-button" onClick={addItem}>Add product</button>
                </div>

                <div className="purchase-bill-table-wrap">
                  <table className="purchase-bill-table purchase-bill-items-table">
                    <thead>
                      <tr>
                        {['Sl No', 'Product', 'Batch No.', 'Expiry Date', 'Rate', 'Qty', 'Amount', 'Discount % / Amount', 'Taxable Amt.', 'CGST Amt.', 'SGST Amt.', 'IGST Amt.', 'Action'].map((column) => (
                          <th scope="col" key={column}>{column}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {items.length ? items.map((item, index) => (
                        <tr key={item.id}>
                          <td>{index + 1}</td>
                          <td>{item.product}</td>
                          <td>{item.batch || '—'}</td>
                          <td>{item.expiry || '—'}</td>
                          <td>{money(item.rate)}</td>
                          <td>{item.quantity}</td>
                          <td>{money(item.amount)}</td>
                          <td>{item.discountLabel}</td>
                          <td>{money(item.amount - item.discount)}</td>
                          <td>{money(0)}</td>
                          <td>{money(0)}</td>
                          <td>{money(0)}</td>
                          <td><button type="button" className="purchase-bill-remove-button" aria-label={`Remove ${item.product}`} onClick={() => setItems((current) => current.filter((entry) => entry.id !== item.id))}>×</button></td>
                        </tr>
                      )) : (
                        <tr><td colSpan={13} className="purchase-bill-empty-row">No products added to this bill.</td></tr>
                      )}
                    </tbody>
                    <tfoot>
                      <tr><td colSpan={6}>Total</td><td>{money(totalAmount)}</td><td>{money(totalDiscount)}</td><td>{money(totalAmount - totalDiscount)}</td><td>{money(0)}</td><td>{money(0)}</td><td>{money(0)}</td><td /></tr>
                    </tfoot>
                  </table>
                </div>

                <div className="purchase-bill-totals">
                  {[
                    ['A) Amount', money(totalAmount)],
                    ['B) Discount Amount', money(totalDiscount)],
                    ['C) Taxable Amount (A-B)', money(totalAmount - totalDiscount)],
                    ['D) CGST Amount', money(0)],
                    ['E) SGST Amount', money(0)],
                    ['F) IGST Amount', money(0)],
                    ['G) Gross Amount (C+D+E+F)', money(totalAmount - totalDiscount)],
                    ['H) Round Off', money(0)],
                    ['I) Net Amount', money(netAmount)],
                  ].map(([label, amount]) => (
                    <div className="purchase-bill-total-line" key={label}><span>{label}</span><strong>{amount}</strong></div>
                  ))}
                </div>
              </PurchaseBillSection>

              <footer className="purchase-bill-form-footer">
                {message && <p role="status">{message}</p>}
                <button type="submit" className="purchase-bill-button">Save</button>
              </footer>
            </form>
          </div>

        </div>
      </div>
    </div>
  )
}

export default PurchaseBillPage
