import { useEffect, useId, useRef, useState } from 'react'
import type { FormEvent, HTMLInputTypeAttribute, KeyboardEvent, ReactNode } from 'react'
import './PurchaseReturnPage.css'

function todayInputValue() {
  const date = new Date()
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

function formatCurrency(value: number) {
  return `₹${value.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

interface ReturnFieldProps {
  label: string
  type?: HTMLInputTypeAttribute
  placeholder?: string
  options?: string[]
  value?: string
  defaultValue?: string
  readOnly?: boolean
  disabled?: boolean
  required?: boolean
  onChange?: (value: string) => void
}

interface PurchaseReturnSearchableSelectProps {
  id: string
  label: string
  options: string[]
  value?: string
  defaultValue?: string
  placeholder?: string
  disabled?: boolean
  required?: boolean
  className?: string
  onChange?: (value: string) => void
}

function PurchaseReturnSearchableSelect({
  id,
  label,
  options,
  value,
  defaultValue,
  placeholder,
  disabled = false,
  required = false,
  className = '',
  onChange,
}: PurchaseReturnSearchableSelectProps) {
  const initialValue = value ?? defaultValue ?? ''
  const [selectedValue, setSelectedValue] = useState(initialValue)
  const [query, setQuery] = useState(initialValue)
  const [isOpen, setIsOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(0)
  const containerRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const listId = `${id}-options`
  const currentValue = value ?? selectedValue
  const filteredOptions = options.filter((option) => option.toLowerCase().includes(query.trim().toLowerCase()))

  useEffect(() => {
    if (!isOpen && query === currentValue) return
    if (!isOpen && currentValue !== selectedValue) {
      setSelectedValue(currentValue)
      setQuery(currentValue)
    }
  }, [currentValue, isOpen, query, selectedValue])

  useEffect(() => {
    const handlePointerDown = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) setIsOpen(false)
    }

    document.addEventListener('pointerdown', handlePointerDown)
    return () => document.removeEventListener('pointerdown', handlePointerDown)
  }, [])

  const selectOption = (option: string) => {
    setSelectedValue(option)
    setQuery(option)
    setIsOpen(false)
    inputRef.current?.setCustomValidity('')
    onChange?.(option)
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setIsOpen(true)
      setActiveIndex((index) => Math.min(index + 1, Math.max(filteredOptions.length - 1, 0)))
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setIsOpen(true)
      setActiveIndex((index) => Math.max(index - 1, 0))
    } else if (event.key === 'Enter' && isOpen) {
      event.preventDefault()
      const option = filteredOptions[activeIndex]
      if (option) selectOption(option)
    } else if (event.key === 'Escape') {
      setQuery(currentValue)
      setIsOpen(false)
      event.currentTarget.setCustomValidity('')
    }
  }

  return (
    <div className={`purchase-return-searchable-select ${className}`} ref={containerRef}>
      <input
        ref={inputRef}
        id={id}
        type="text"
        role="combobox"
        aria-label={label}
        aria-autocomplete="list"
        aria-expanded={isOpen}
        aria-controls={listId}
        aria-activedescendant={isOpen && filteredOptions[activeIndex] ? `${listId}-${activeIndex}` : undefined}
        autoComplete="off"
        disabled={disabled}
        required={required}
        value={query}
        placeholder={placeholder ?? `Select ${label.toLowerCase()}`}
        onFocus={() => {
          setQuery(currentValue)
          setActiveIndex(0)
          setIsOpen(true)
        }}
        onBlur={(event) => {
          setIsOpen(false)
          const validValue = options.some((option) => option.toLowerCase() === query.trim().toLowerCase())
          event.currentTarget.setCustomValidity(validValue || !query ? '' : `Choose a valid ${label.toLowerCase()}.`)
        }}
        onChange={(event) => {
          const nextQuery = event.currentTarget.value
          const match = options.find((option) => option.toLowerCase() === nextQuery.trim().toLowerCase())
          setQuery(nextQuery)
          setActiveIndex(0)
          setIsOpen(true)
          event.currentTarget.setCustomValidity(match || !nextQuery ? '' : `Choose a valid ${label.toLowerCase()}.`)
          if (match) selectOption(match)
          else {
            setSelectedValue('')
            onChange?.('')
          }
        }}
        onKeyDown={handleKeyDown}
      />
      <button
        type="button"
        className="purchase-return-select-toggle"
        tabIndex={-1}
        aria-label={`Show ${label} options`}
        aria-expanded={isOpen}
        disabled={disabled}
        onMouseDown={(event) => event.preventDefault()}
        onClick={() => {
          if (isOpen) {
            setIsOpen(false)
            setQuery(currentValue)
            inputRef.current?.setCustomValidity('')
          } else {
            inputRef.current?.focus()
            setQuery('')
            setActiveIndex(0)
            setIsOpen(true)
          }
        }}
      >
        <span aria-hidden="true" />
      </button>
      {isOpen && !disabled && (
        <ul id={listId} className="purchase-return-searchable-options" role="listbox" aria-label={`${label} options`}>
          {filteredOptions.length ? filteredOptions.map((option, index) => (
            <li
              id={`${listId}-${index}`}
              key={option}
              role="option"
              aria-selected={option === currentValue}
              className={index === activeIndex ? 'is-active' : ''}
              onMouseDown={(event) => event.preventDefault()}
              onMouseEnter={() => setActiveIndex(index)}
              onClick={() => selectOption(option)}
            >
              {option}
            </li>
          )) : (
            <li className="purchase-return-no-options" role="presentation">No matching options</li>
          )}
        </ul>
      )}
    </div>
  )
}

function ReturnField({
  label,
  type = 'text',
  placeholder,
  options,
  value,
  defaultValue,
  readOnly = false,
  disabled = false,
  required = false,
  onChange,
}: ReturnFieldProps) {
  const id = useId()

  return (
    <div className="purchase-return-field">
      <label htmlFor={id}>
        <span>{label}{required && <b aria-hidden="true"> *</b>}</span>
      </label>
      {options ? (
        <PurchaseReturnSearchableSelect
          id={id}
          label={label}
          options={options}
          value={value}
          defaultValue={defaultValue}
          placeholder={placeholder}
          disabled={disabled}
          required={required}
          onChange={onChange}
        />
      ) : (
        <input
          id={id}
          type={type}
          placeholder={placeholder}
          readOnly={readOnly}
          disabled={disabled}
          required={required}
          step={type === 'number' ? 'any' : undefined}
          {...(value !== undefined ? { value } : { defaultValue })}
          onChange={(event) => onChange?.(event.currentTarget.value)}
        />
      )}
    </div>
  )
}

function ReturnSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="purchase-return-section">
      <h2>{title}</h2>
      {children}
    </section>
  )
}

interface PurchaseReturnItem {
  id: number
  product: string
  batch: string
  quantity: number
  alternateQuantity: number
  rate: number
  amount: number
}

interface PurchaseReturnBrowseColumn {
  id: string
  label: string
}

const VENDORS = ['Northstar Wholesale', 'Urban Threads Supply', 'Meridian Goods']
const PRODUCTS: Record<string, number> = {
  'Cotton shirt': 1200,
  'Classic jeans': 1800,
  'Canvas bag': 850,
}
const PRODUCT_BATCHES: Record<string, string[]> = {
  'Cotton shirt': ['CS-BATCH-001', 'CS-BATCH-002'],
  'Classic jeans': ['CJ-BATCH-001', 'CJ-BATCH-002'],
  'Canvas bag': ['CB-BATCH-001', 'CB-BATCH-002'],
}
const BROWSE_COLUMNS: PurchaseReturnBrowseColumn[] = [
  { id: 'action', label: 'Action' },
  { id: 'document', label: 'Doc No / Date' },
  { id: 'vendor', label: 'Vendor' },
  { id: 'amount', label: 'Amount' },
  { id: 'discount', label: 'Discount Amt.' },
  { id: 'taxable', label: 'Taxable Amt.' },
  { id: 'igst', label: 'IGST Amt.' },
  { id: 'cgst', label: 'CGST Amt.' },
  { id: 'sgst', label: 'SGST Amt.' },
  { id: 'net', label: 'Net Amt.' },
]

function PurchaseReturnBrowse() {
  const [fromDate, setFromDate] = useState(todayInputValue)
  const [toDate, setToDate] = useState(todayInputValue)
  const [search, setSearch] = useState('')
  const [pageSize, setPageSize] = useState('100')

  return (
    <section className="purchase-return-browse" aria-label="Browse purchase returns">
      <form className="purchase-return-filters" onSubmit={(event) => event.preventDefault()}>
        <fieldset className="purchase-return-date-range">
          <legend>Date Range</legend>
          <div>
            <label>
              <span className="purchase-return-visually-hidden">From date</span>
              <input aria-label="From date" type="date" value={fromDate} onChange={(event) => setFromDate(event.currentTarget.value)} />
            </label>
            <span aria-hidden="true">-</span>
            <label>
              <span className="purchase-return-visually-hidden">To date</span>
              <input aria-label="To date" type="date" value={toDate} onChange={(event) => setToDate(event.currentTarget.value)} />
            </label>
          </div>
        </fieldset>
        <button type="submit" className="purchase-return-button">
          <svg viewBox="0 0 20 20" aria-hidden="true" focusable="false">
            <circle cx="8.5" cy="8.5" r="5.5" />
            <path d="m12.5 12.5 4 4" />
          </svg>
          Search
        </button>
      </form>

      <div className="purchase-return-browse-toolbar">
        <label className="purchase-return-table-search">
          <span className="purchase-return-visually-hidden">Search purchase returns</span>
          <input type="search" value={search} onChange={(event) => setSearch(event.currentTarget.value)} placeholder="Search" />
        </label>
      </div>

      <div className="purchase-return-table-wrap">
        <table className="purchase-return-table purchase-return-browse-table">
          <thead>
            <tr>{BROWSE_COLUMNS.map((column) => <th scope="col" key={column.id}>{column.label}</th>)}</tr>
          </thead>
          <tbody>
            <tr><td className="purchase-return-empty-row" colSpan={BROWSE_COLUMNS.length}>No Data found.</td></tr>
          </tbody>
        </table>
      </div>

      <footer className="purchase-return-browse-footer">
        <span>Showing 0 to 0 of 0 entries</span>
        <div className="purchase-return-pagination" aria-label="Table pagination">
          <button type="button" disabled aria-label="First page">«</button>
          <button type="button" disabled aria-label="Previous page">‹</button>
          <button type="button" disabled aria-label="Next page">›</button>
          <button type="button" disabled aria-label="Last page">»</button>
          <PurchaseReturnSearchableSelect
            id="purchase-return-page-size"
            label="Rows per page"
            options={['25', '50', '100']}
            value={pageSize}
            onChange={setPageSize}
            className="purchase-return-page-size"
          />
        </div>
      </footer>
    </section>
  )
}

function PurchaseReturnBatchDialog({
  batches,
  selectedBatch,
  onSelect,
  onClose,
  onConfirm,
}: {
  batches: string[]
  selectedBatch: string
  onSelect: (batch: string) => void
  onClose: () => void
  onConfirm: () => void
}) {
  return (
    <div className="purchase-return-dialog-backdrop" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose()
    }}>
      <section className="purchase-return-batch-dialog" role="dialog" aria-modal="true" aria-labelledby="purchase-return-batch-title">
        <header>
          <h2 id="purchase-return-batch-title">Select Batch/Serial No.</h2>
          <button type="button" aria-label="Close batch selection" onClick={onClose}>×</button>
        </header>
        <fieldset>
          <legend>Available batches</legend>
          {batches.map((batch) => (
            <label key={batch}>
              <input type="radio" name="purchase-return-batch" checked={selectedBatch === batch} onChange={() => onSelect(batch)} />
              <span>{batch}</span>
            </label>
          ))}
        </fieldset>
        <footer>
          <button type="button" className="purchase-return-secondary-button" onClick={onClose}>Cancel</button>
          <button type="button" className="purchase-return-button" disabled={!selectedBatch} onClick={onConfirm}>Select</button>
        </footer>
      </section>
    </div>
  )
}

function PurchaseReturnPage() {
  const [activeTab, setActiveTab] = useState<'browse' | 'create'>('browse')
  const [returnDate, setReturnDate] = useState(todayInputValue)
  const [againstBill, setAgainstBill] = useState('Without Bill')
  const [product, setProduct] = useState('')
  const [quantity, setQuantity] = useState('')
  const [alternateQuantity, setAlternateQuantity] = useState('')
  const [rate, setRate] = useState('')
  const [batch, setBatch] = useState('')
  const [batchDialogOpen, setBatchDialogOpen] = useState(false)
  const [selectedBatch, setSelectedBatch] = useState('')
  const [items, setItems] = useState<PurchaseReturnItem[]>([])
  const [nextItemId, setNextItemId] = useState(1)
  const [message, setMessage] = useState('')

  const amount = items.reduce((total, item) => total + item.amount, 0)
  const roundedOff = Math.round(amount) - amount
  const netAmount = amount + roundedOff

  const clearProductEntry = () => {
    setProduct('')
    setQuantity('')
    setAlternateQuantity('')
    setRate('')
    setBatch('')
    setSelectedBatch('')
    setMessage('')
  }

  const selectProduct = (value: string) => {
    setProduct(value)
    setRate(value ? String(PRODUCTS[value]) : '')
    setBatch('')
    setSelectedBatch('')
  }

  const addItem = () => {
    const parsedQuantity = Number(quantity)
    const parsedRate = Number(rate)
    const parsedAlternateQuantity = Number(alternateQuantity || 0)

    if (!product) {
      setMessage('Select a product before adding it to the return.')
      return
    }
    if (!Number.isFinite(parsedQuantity) || parsedQuantity <= 0) {
      setMessage('Enter a return quantity greater than zero.')
      return
    }
    if (!Number.isFinite(parsedRate) || parsedRate < 0) {
      setMessage('Enter a valid product rate.')
      return
    }

    const itemAmount = Math.round((parsedQuantity * parsedRate + Number.EPSILON) * 100) / 100
    setItems((current) => [...current, {
      id: nextItemId,
      product,
      batch,
      quantity: parsedQuantity,
      alternateQuantity: parsedAlternateQuantity,
      rate: parsedRate,
      amount: itemAmount,
    }])
    setNextItemId((id) => id + 1)
    clearProductEntry()
  }

  const handleSave = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!items.length) {
      setMessage('Add at least one product before saving the return.')
      return
    }
    setMessage('Return details are ready. Connect the purchase API to save this return.')
  }

  return (
    <div className="module-page purchase-return-page">
      <div className="purchase-return-panel">
        <div className="purchase-return-tabs" role="tablist" aria-label="Purchase return views">
          {([
            ['browse', 'Browse'],
            ['create', 'Create'],
          ] as const).map(([tab, label]) => (
            <button
              type="button"
              role="tab"
              id={`purchase-return-${tab}-tab`}
              aria-selected={activeTab === tab}
              aria-controls="purchase-return-tab-panel"
              className={activeTab === tab ? 'is-active' : ''}
              key={tab}
              onClick={() => setActiveTab(tab)}
            >
              {label}
            </button>
          ))}
        </div>

        <div id="purchase-return-tab-panel" className="purchase-return-tab-panel" role="tabpanel" aria-labelledby={`purchase-return-${activeTab}-tab`}>
          <div hidden={activeTab !== 'browse'}>
            <PurchaseReturnBrowse />
          </div>

          <div hidden={activeTab !== 'create'}>
            <form className="purchase-return-form" onSubmit={handleSave}>
              <div className="purchase-return-primary-grid">
                <ReturnField label="Return Date" type="date" value={returnDate} onChange={setReturnDate} required />
                <ReturnField label="Vendor" placeholder="Select Vendor" options={VENDORS} required />
                <ReturnField label="Bill" value={againstBill} options={['Without Bill', 'With Bill']} onChange={setAgainstBill} />
                <ReturnField label="Bill No." placeholder="Select Bill No." options={['PB-0658', 'PB-0649', 'PB-0641']} disabled={againstBill === 'Without Bill'} />
                <ReturnField label="Return Type" defaultValue="With Stock" options={['With Stock', 'Without Stock']} />
                <ReturnField label="GST Type" defaultValue="All" options={['All', 'GST', 'Non-GST']} />
              </div>

              <ReturnSection title="Billing Details">
                <div className="purchase-return-address-grid">
                  <ReturnField label="Billing Address" placeholder="Select billing address" options={['Bhadreswar Rice Mill', 'Vendor Address']} />
                  <ReturnField label="Billing Details" value="-" readOnly />
                  <ReturnField label="Billing GST" value="-" readOnly />
                  <ReturnField label="Bill From Cost Center" placeholder="Select cost center" options={['Main Cost Center', 'Branch Cost Center']} />
                  <ReturnField label="Bill Details" value="-" readOnly />
                  <ReturnField label="Bill GST" value="-" readOnly />
                </div>
              </ReturnSection>

              <ReturnSection title="Return Address Details">
                <div className="purchase-return-address-grid">
                  <ReturnField label="Return To Address" placeholder="Select return to address" options={['Main Store', 'Vendor Address']} required />
                  <ReturnField label="To Address Details" value="-" readOnly />
                  <ReturnField label="To Address GST" value="-" readOnly />
                  <ReturnField label="Return From Cost Center" defaultValue="Bhadreswar Rice Mill" options={['Bhadreswar Rice Mill', 'Main Cost Center']} required />
                  <ReturnField label="Return From Location/Godown" placeholder="Select return location/godown" options={['Main Warehouse', 'Store Room']} />
                  <ReturnField label="Remarks" placeholder="Remarks" />
                </div>
              </ReturnSection>

              <ReturnSection title="Product Details">
                <div className="purchase-return-product-entry">
                  <ReturnField
                    label="Product"
                    placeholder="Select product"
                    options={Object.keys(PRODUCTS)}
                    value={product}
                    onChange={selectProduct}
                    required
                  />
                  <ReturnField label="Qty" type="number" placeholder="0" value={quantity} onChange={setQuantity} required />
                  <ReturnField label="Alt Qty" type="number" placeholder="0" value={alternateQuantity} onChange={setAlternateQuantity} />
                  <ReturnField label="Rate" type="number" placeholder="0.00" value={rate} onChange={setRate} required />
                  <button type="button" className="purchase-return-batch-button" disabled={!product} onClick={() => setBatchDialogOpen(true)}>
                    {batch || 'Select Batch/Serial No.'}
                  </button>
                  <button type="button" className="purchase-return-clear-button" onClick={clearProductEntry}>Clear</button>
                </div>

                <div className="purchase-return-table-wrap">
                  <table className="purchase-return-table purchase-return-items-table">
                    <thead>
                      <tr>
                        {['Product', 'Batch/Serial No.', 'Return Qty', 'Return Alt Qty', 'Rate', 'Amount', 'Disc. Amt.', 'Taxable Amt.', 'CGST Amt.', 'SGST Amt.', 'IGST Amt.', 'Gross Amt.', 'Adjustment Amt.', 'Net Amt.', 'Action'].map((column) => (
                          <th scope="col" key={column}>{column}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {items.length ? items.map((item) => (
                        <tr key={item.id}>
                          <td>{item.product}</td>
                          <td>{item.batch || '-'}</td>
                          <td>{item.quantity}</td>
                          <td>{item.alternateQuantity || '-'}</td>
                          <td>{formatCurrency(item.rate)}</td>
                          <td>{formatCurrency(item.amount)}</td>
                          <td>{formatCurrency(0)}</td>
                          <td>{formatCurrency(item.amount)}</td>
                          <td>{formatCurrency(0)}</td>
                          <td>{formatCurrency(0)}</td>
                          <td>{formatCurrency(0)}</td>
                          <td>{formatCurrency(item.amount)}</td>
                          <td>{formatCurrency(0)}</td>
                          <td>{formatCurrency(item.amount)}</td>
                          <td><button type="button" className="purchase-return-remove-button" aria-label={`Remove ${item.product}`} onClick={() => setItems((current) => current.filter((entry) => entry.id !== item.id))}>×</button></td>
                        </tr>
                      )) : (
                        <tr><td className="purchase-return-empty-row" colSpan={15}>No return products added.</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </ReturnSection>

              <div className="purchase-return-totals" aria-label="Purchase return totals">
                {[
                  ['A) Amount', formatCurrency(amount)],
                  ['E) SGST Amount', formatCurrency(0)],
                  ['I) Adjustment Amount', formatCurrency(0)],
                  ['M) Rounded Off', formatCurrency(roundedOff)],
                  ['B) Discount Amount Total', formatCurrency(0)],
                  ['F) IGST Amount', formatCurrency(0)],
                  ['J) Total Amount (H-I)', formatCurrency(netAmount)],
                  ['N) Bill Amount', formatCurrency(netAmount)],
                  ['C) Taxable Amount (A-B)', formatCurrency(amount)],
                  ['G) CESS Amount', formatCurrency(0)],
                  ['K) Ledger Adj. Amount', formatCurrency(0)],
                  ['D) CGST Amount', formatCurrency(0)],
                  ['H) Gross Amount (C+D+E+F+G)', formatCurrency(amount)],
                  ['L) Net Amount', formatCurrency(netAmount)],
                ].map(([label, total]) => (
                  <div className="purchase-return-total-line" key={label}>
                    <span>{label}</span>
                    <strong>{total}</strong>
                  </div>
                ))}
              </div>

              <footer className="purchase-return-form-footer">
                {message && <p role="status">{message}</p>}
                <button type="submit" className="purchase-return-button">Save</button>
              </footer>
            </form>
          </div>
        </div>
      </div>

      {batchDialogOpen && product && (
        <PurchaseReturnBatchDialog
          batches={PRODUCT_BATCHES[product] ?? []}
          selectedBatch={selectedBatch}
          onSelect={setSelectedBatch}
          onClose={() => setBatchDialogOpen(false)}
          onConfirm={() => {
            setBatch(selectedBatch)
            setBatchDialogOpen(false)
          }}
        />
      )}
    </div>
  )
}

export default PurchaseReturnPage
